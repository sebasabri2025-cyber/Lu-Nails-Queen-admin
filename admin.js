(() => {
  "use strict";

  const configured = window.LU_SUPABASE_READY;
  const $ = (sel) => document.querySelector(sel);
  const $$ = (sel) => [...document.querySelectorAll(sel)];
  let supabase = null;
  let currentUser = null;
  let galleryItems = [];
  let reviews = [];
  let profiles = [];
  let reviewFilter = "all";

  const setStatus = (el, msg, type = "") => {
    el.textContent = msg || "";
    el.className = `status${type ? ` ${type}` : ""}`;
  };

  if (configured) {
    supabase = window.supabase.createClient(
      window.LU_SUPABASE_CONFIG.url,
      window.LU_SUPABASE_CONFIG.anonKey
    );
  }

  function showAdmin() {
    $("#login-view").classList.add("hidden");
    $("#admin-view").classList.remove("hidden");
  }

  function showLogin() {
    $("#admin-view").classList.add("hidden");
    $("#login-view").classList.remove("hidden");
  }

  async function requireAdmin() {
    if (!supabase) {
      setStatus($("#login-status"), "Falta configurar Supabase. En el siguiente paso conectamos este panel con tu proyecto.", "error");
      return;
    }
    const { data, error } = await supabase.auth.getUser();
    if (error || !data.user) {
      showLogin();
      return;
    }
    currentUser = data.user;
    showAdmin();
    await loadAll();
  }

  async function loadAll() {
    await Promise.all([loadGallery(), loadReviews(), loadProfiles()]);
  }

  async function loadGallery() {
    const { data, error } = await supabase.from("gallery_items").select("*").order("sort_order", { ascending: true }).order("created_at", { ascending: false });
    if (error) return setStatus($("#global-status"), `No se pudo cargar la galería: ${error.message}`, "error");
    galleryItems = data || [];
    renderGallery();
  }

  function renderGallery() {
    const el = $("#gallery-list");
    if (!galleryItems.length) {
      el.innerHTML = `<div class="review-empty">Todavía no hay contenido en la galería.</div>`;
      return;
    }
    el.innerHTML = galleryItems.map((item) => {
      const media = item.type === "video"
        ? `<video src="${escapeAttr(item.public_url || "")}" muted preload="metadata"></video>`
        : `<img src="${escapeAttr(item.public_url || "")}" alt="${escapeAttr(item.alt || item.title)}" loading="lazy">`;
      return `<article class="gallery-card">
        <div class="gallery-thumb">${media}</div>
        <div class="gallery-info">
          <span class="pill">${escapeHtml(item.cat)}</span>
          <h3>${escapeHtml(item.title)}</h3>
          <p>${escapeHtml(item.desc)}</p>
          <p><small>${item.published ? "Visible en la web" : "Oculto"}</small></p>
        </div>
        <div class="card-actions">
          <button class="btn ghost small" data-edit-gallery="${item.id}">Editar</button>
          <button class="btn ghost small" data-toggle-gallery="${item.id}">${item.published ? "Ocultar" : "Publicar"}</button>
          <button class="btn danger small" data-delete-gallery="${item.id}">Eliminar</button>
        </div>
      </article>`;
    }).join("");
  }

  async function loadReviews() {
    const { data, error } = await supabase.from("reviews").select("*").order("created_at", { ascending: false });
    if (error) return setStatus($("#global-status"), `No se pudieron cargar las reseñas: ${error.message}`, "error");
    reviews = data || [];
    renderReviews();
  }

  function renderReviews() {
    const list = reviews.filter((r) => reviewFilter === "all" || r.status === reviewFilter);
    const el = $("#reviews-list");
    if (!list.length) {
      el.innerHTML = `<div class="review-empty">No hay reseñas en este estado.</div>`;
      return;
    }
    el.innerHTML = list.map((r) => `<article class="review-card">
      <div class="review-top">
        <div>
          <h3>${escapeHtml(r.name)}</h3>
          <div class="stars">${"★".repeat(r.rating)}${"☆".repeat(5-r.rating)}</div>
        </div>
        <span class="review-status">${statusLabel(r.status)}</span>
      </div>
      <p>${escapeHtml(r.comment)}</p>
      <div class="card-actions" style="margin-top:10px">
        <button class="btn ghost small" data-edit-review="${r.id}">Editar</button>
        ${r.status !== "approved" ? `<button class="btn primary small" data-approve-review="${r.id}">Publicar</button>` : ""}
        <button class="btn danger small" data-delete-review="${r.id}">Eliminar</button>
      </div>
    </article>`).join("");
  }

  async function loadProfiles() {
    const { data, error } = await supabase.from("profiles").select("id, full_name, email, role, created_at").order("created_at", { ascending: true });
    if (error) return setStatus($("#global-status"), `No se pudieron cargar los usuarios: ${error.message}`, "error");
    profiles = data || [];
    renderProfiles();
  }

  function renderProfiles() {
    const el = $("#users-list");
    if (!profiles.length) {
      el.innerHTML = `<div class="review-empty">No hay usuarios cargados.</div>`;
      return;
    }
    el.innerHTML = profiles.map((p) => `<article class="user-card">
      <div class="review-top">
        <div><h3>${escapeHtml(p.full_name || "Sin nombre")}</h3><p>${escapeHtml(p.email || "")}</p></div>
        <span class="pill">${escapeHtml(p.role)}</span>
      </div>
      <div class="card-actions" style="margin-top:10px">
        <select data-role-user="${p.id}" aria-label="Rol de ${escapeAttr(p.full_name || p.email || "usuario")}">
          <option value="editor" ${p.role === "editor" ? "selected" : ""}>Editor</option>
          <option value="admin" ${p.role === "admin" ? "selected" : ""}>Administrador</option>
        </select>
        <button class="btn ghost small" data-save-role="${p.id}">Guardar rol</button>
      </div>
    </article>`).join("");
  }

  function statusLabel(status) {
    return ({ pending: "Pendiente", approved: "Publicada", rejected: "Rechazada" })[status] || status;
  }

  function escapeHtml(value = "") {
    return String(value).replace(/[&<>'"]/g, (c) => ({ "&":"&amp;", "<":"&lt;", ">":"&gt;", "'":"&#39;", '"':"&quot;" }[c]));
  }
  const escapeAttr = escapeHtml;

  $("#login-form").addEventListener("submit", async (e) => {
    e.preventDefault();
    const status = $("#login-status");
    if (!supabase) return setStatus(status, "Primero hay que conectar el proyecto de Supabase.", "error");
    setStatus(status, "Ingresando…");
    const { error } = await supabase.auth.signInWithPassword({ email: $("#login-email").value.trim(), password: $("#login-password").value });
    if (error) return setStatus(status, error.message, "error");
    await requireAdmin();
  });

  $("#logout-btn").addEventListener("click", async () => {
    if (supabase) await supabase.auth.signOut();
    currentUser = null;
    showLogin();
  });

  $$(".admin-tab").forEach((btn) => btn.addEventListener("click", () => {
    $$(".admin-tab").forEach((b) => b.classList.remove("active"));
    $$(".admin-section").forEach((s) => s.classList.remove("active"));
    btn.classList.add("active");
    $("#" + btn.dataset.section).classList.add("active");
  }));

  $("#new-gallery-btn").addEventListener("click", () => openGalleryDialog());

  function openGalleryDialog(item = null) {
    $("#gallery-dialog-title").textContent = item ? "Editar contenido" : "Nuevo contenido";
    $("#gallery-id").value = item?.id || "";
    $("#gallery-type").value = item?.type || "image";
    $("#gallery-cat").value = item?.cat || "Soft Gel";
    $("#gallery-tag").value = item?.tag || "";
    $("#gallery-title").value = item?.title || "";
    $("#gallery-desc").value = item?.desc || "";
    $("#gallery-alt").value = item?.alt || "";
    $("#gallery-file").value = "";
    $("#gallery-file-help").textContent = item ? "Dejalo vacío para conservar el archivo actual." : "Elegí una imagen o video.";
    $("#gallery-dialog").showModal();
  }

  $("#gallery-form").addEventListener("submit", async (e) => {
    e.preventDefault();
    const status = $("#gallery-status");
    setStatus(status, "Guardando…");
    const id = $("#gallery-id").value;
    const file = $("#gallery-file").files[0];
    const payload = {
      type: $("#gallery-type").value,
      cat: $("#gallery-cat").value,
      tag: $("#gallery-tag").value.trim(),
      title: $("#gallery-title").value.trim(),
      desc: $("#gallery-desc").value.trim(),
      alt: $("#gallery-alt").value.trim(),
      updated_at: new Date().toISOString()
    };
    try {
      if (file) {
        const safeName = file.name.toLowerCase().replace(/[^a-z0-9._-]+/g, "-");
        const path = `${crypto.randomUUID()}-${safeName}`;
        const { error: uploadError } = await supabase.storage.from("gallery").upload(path, file, { upsert: false, contentType: file.type || undefined });
        if (uploadError) throw uploadError;
        const { data: publicData } = supabase.storage.from("gallery").getPublicUrl(path);
        payload.storage_path = path;
        payload.public_url = publicData.publicUrl;
      }
      if (id) {
        const { error } = await supabase.from("gallery_items").update(payload).eq("id", id);
        if (error) throw error;
      } else {
        payload.published = true;
        payload.sort_order = galleryItems.length;
        const { error } = await supabase.from("gallery_items").insert(payload);
        if (error) throw error;
      }
      $("#gallery-dialog").close();
      await loadGallery();
      setStatus($("#global-status"), "Galería actualizada.", "ok");
    } catch (err) {
      setStatus(status, err.message || "No se pudo guardar.", "error");
    }
  });

  $("#gallery-list").addEventListener("click", async (e) => {
    const edit = e.target.closest("[data-edit-gallery]");
    const toggle = e.target.closest("[data-toggle-gallery]");
    const del = e.target.closest("[data-delete-gallery]");
    if (edit) openGalleryDialog(galleryItems.find((i) => i.id === edit.dataset.editGallery));
    if (toggle) {
      const item = galleryItems.find((i) => i.id === toggle.dataset.toggleGallery);
      if (!item) return;
      const { error } = await supabase.from("gallery_items").update({ published: !item.published, updated_at: new Date().toISOString() }).eq("id", item.id);
      if (error) return setStatus($("#global-status"), error.message, "error");
      await loadGallery();
    }
    if (del) {
      if (!confirm("¿Eliminar este contenido de la galería?")) return;
      const item = galleryItems.find((i) => i.id === del.dataset.deleteGallery);
      if (!item) return;
      if (item.storage_path) await supabase.storage.from("gallery").remove([item.storage_path]);
      const { error } = await supabase.from("gallery_items").delete().eq("id", item.id);
      if (error) return setStatus($("#global-status"), error.message, "error");
      await loadGallery();
    }
  });

  $$("[data-close-dialog]").forEach((btn) => btn.addEventListener("click", () => $("#" + btn.dataset.closeDialog).close()));

  $$("[data-review-filter]").forEach((btn) => btn.addEventListener("click", () => {
    reviewFilter = btn.dataset.reviewFilter;
    $$("[data-review-filter]").forEach((b) => b.classList.remove("active"));
    btn.classList.add("active");
    renderReviews();
  }));

  $("#reviews-list").addEventListener("click", async (e) => {
    const edit = e.target.closest("[data-edit-review]");
    const approve = e.target.closest("[data-approve-review]");
    const del = e.target.closest("[data-delete-review]");
    if (edit) openReviewDialog(reviews.find((r) => r.id === edit.dataset.editReview));
    if (approve) await updateReviewStatus(approve.dataset.approveReview, "approved");
    if (del) {
      if (!confirm("¿Eliminar esta reseña?")) return;
      const { error } = await supabase.from("reviews").delete().eq("id", del.dataset.deleteReview);
      if (error) return setStatus($("#global-status"), error.message, "error");
      await loadReviews();
    }
  });

  async function updateReviewStatus(id, status) {
    const { error } = await supabase.from("reviews").update({ status, updated_at: new Date().toISOString() }).eq("id", id);
    if (error) return setStatus($("#global-status"), error.message, "error");
    await loadReviews();
  }

  function openReviewDialog(item) {
    if (!item) return;
    $("#review-id").value = item.id;
    $("#review-name").value = item.name;
    $("#review-rating").value = String(item.rating);
    $("#review-comment").value = item.comment;
    $("#review-status-select").value = item.status;
    $("#review-dialog").showModal();
  }

  $("#review-form").addEventListener("submit", async (e) => {
    e.preventDefault();
    const id = $("#review-id").value;
    const { error } = await supabase.from("reviews").update({
      name: $("#review-name").value.trim(),
      rating: Number($("#review-rating").value),
      comment: $("#review-comment").value.trim(),
      status: $("#review-status-select").value,
      updated_at: new Date().toISOString()
    }).eq("id", id);
    if (error) return setStatus($("#review-status"), error.message, "error");
    $("#review-dialog").close();
    await loadReviews();
  });

  $("#new-user-form").addEventListener("submit", async (e) => {
    e.preventDefault();
    const status = $("#user-create-status");
    if (!supabase) return setStatus(status, "Primero hay que conectar Supabase.", "error");
    setStatus(status, "Creando usuario…");
    const secondary = window.supabase.createClient(window.LU_SUPABASE_CONFIG.url, window.LU_SUPABASE_CONFIG.anonKey, { auth: { persistSession: false, storageKey: "lu-nails-user-creation" } });
    const email = $("#new-user-email").value.trim();
    const password = $("#new-user-password").value;
    const fullName = $("#new-user-name").value.trim();
    const { data, error } = await secondary.auth.signUp({ email, password, options: { data: { full_name: fullName } } });
    if (error) return setStatus(status, error.message, "error");
    if (data.user) {
      setStatus(status, "Usuario creado. Si está activa la confirmación por email, deberá confirmar su correo.", "ok");
      $("#new-user-form").reset();
      await loadProfiles();
    }
  });

  $("#users-list").addEventListener("click", async (e) => {
    const save = e.target.closest("[data-save-role]");
    if (!save) return;
    const id = save.dataset.saveRole;
    const role = $(`[data-role-user="${CSS.escape(id)}"]`).value;
    if (id === currentUser?.id && role !== "admin") return setStatus($("#global-status"), "No podés quitarte tu propio permiso de administrador desde acá.", "error");
    const { error } = await supabase.from("profiles").update({ role }).eq("id", id);
    if (error) return setStatus($("#global-status"), error.message, "error");
    await loadProfiles();
  });

  supabase?.auth.onAuthStateChange(() => requireAdmin());
  requireAdmin();
})();
