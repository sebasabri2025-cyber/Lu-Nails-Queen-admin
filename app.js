/* =========================================================
   1. CONFIGURACIÓN GENERAL (editá el WhatsApp acá)
   ========================================================= */
let WHATSAPP_NUMBER = "5492262670016";

// encodeURI codifica tildes y espacios en nombres de archivos locales
const path = (folder, file) => encodeURI(`${folder}/${file}`);

// Imágenes fijas del encabezado y de la pestaña Estudio
const logoImg = document.getElementById("logo-img");
const studioWorkImg = document.getElementById("studio-work-img");
const studioTipsImg = document.getElementById("studio-tips-img");
if (logoImg) logoImg.src = path("fotos", "lu-nails-queen-logo.jpeg");

/* =========================================================
   2. LISTADO DE FOTOS Y VIDEOS (respaldo local)
   ========================================================= */
let ITEMS = [];
let galleryState = "loading";

/* =========================================================
   2.1. CONTENIDO REMOTO (SUPABASE)
   ========================================================= */
const DEFAULT_CATS = ["Todos", "Soft Gel", "Semipermanente y Nail Art", "Crecimiento", "Videos"];
let CATS = [...DEFAULT_CATS];
let REMOTE_CATEGORIES = [];
let currentCat = "Todos";
let LU_SUPABASE_CLIENT = null;

function ensureSupabaseClient() {
  if (LU_SUPABASE_CLIENT) return LU_SUPABASE_CLIENT;
  if (!window.LU_SUPABASE_READY || !window.supabase?.createClient) return null;
  LU_SUPABASE_CLIENT = window.supabase.createClient(
    window.LU_SUPABASE_CONFIG.url,
    window.LU_SUPABASE_CONFIG.anonKey
  );
  return LU_SUPABASE_CLIENT;
}

function escapeHtmlPublic(value = "") {
  return String(value).replace(/[&<>'"]/g, (c) => ({
    "&": "&amp;",
    "<": "&lt;",
    ">": "&gt;",
    "'": "&#39;",
    '"': "&quot;"
  }[c]));
}

function resolveCategoryName(item) {
  if (item.category_id && REMOTE_CATEGORIES.length) {
    const found = REMOTE_CATEGORIES.find((c) => String(c.id) === String(item.category_id));
    if (found?.name) return found.name;
  }
  return item.cat || "";
}

async function loadRemoteCategories() {
  const client = ensureSupabaseClient();
  if (!client) return;
  try {
    const { data, error } = await client
      .from("gallery_categories")
      .select("id,name,sort_order")
      .order("sort_order", { ascending: true })
      .order("name", { ascending: true });
    if (error || !data?.length) return;
    REMOTE_CATEGORIES = data;
    const names = data.map((c) => c.name).filter(Boolean);
    CATS = ["Todos", ...new Set(names)];
    if (!CATS.includes(currentCat)) currentCat = "Todos";
  } catch (error) {
    console.warn("No se pudieron cargar las categorías remotas.", error);
  }
}

function safeRemoteMediaUrl(value) {
  if (typeof value !== "string" || !value) return "";
  try {
    const url = new URL(value);
    return url.protocol === "https:" && !url.username && !url.password ? url.href : "";
  } catch { return ""; }
}
async function loadRemoteGallery() {
  ITEMS = []; viewerList = ITEMS; closeViewer();
  galleryState = "loading"; drawGallery(); drawGrowth();
  const client = ensureSupabaseClient();
  try {
    if (!client) throw new Error("Sin conexión");
    const { data, error } = await client.from("gallery_items")
      .select("id,type,cat,category_id,tag,title,desc,alt,public_url,thumb_url,sort_order")
      .eq("published", true).order("sort_order", { ascending: true });
    if (error || !Array.isArray(data)) throw new Error("Catálogo no disponible");
    ITEMS = data.filter(item => item && ["image","video"].includes(item.type) && safeRemoteMediaUrl(item.public_url)).map(item => {
      const cat = resolveCategoryName(item);
      return { type:item.type, cat, category_id:item.category_id, tag:item.tag || cat, title:item.title, desc:item.desc, alt:item.alt,
        public_url:safeRemoteMediaUrl(item.public_url), thumb_url:safeRemoteMediaUrl(item.thumb_url) };
    });
    viewerList = ITEMS; galleryState = "ready";
  } catch (error) {
    ITEMS = []; viewerList = ITEMS; galleryState = "error";
    console.warn("No se pudo cargar la galería remota.", error);
  } finally { drawGallery(); drawGrowth(); }
}
async function loadRemoteServices() {
  const gridMain = document.getElementById("services-grid-public");
  const gridRetiros = document.getElementById("retiros-grid-public");
  const select = document.getElementById("book-service");
  const client = ensureSupabaseClient();
  if (!client) return;

  try {
    const { data, error } = await client
      .from("services")
      .select("id,name,short_label,description,price,price_text,currency,sort_order")
      .eq("published", true)
      .order("sort_order", { ascending: true });

    if (error || !data?.length) return;

    const formatPrice = (s) =>
      s.price_text ||
      (s.price == null
        ? "Consultar"
        : new Intl.NumberFormat("es-AR", {
            style: "currency",
            currency: s.currency || "ARS",
            maximumFractionDigits: 0,
          }).format(s.price));

    const buildCardHtml = (s, isRetiro = false) => {
      const price = formatPrice(s);
      const tagHtml = s.short_label
        ? `<span class="tag">${escapeHtmlPublic(s.short_label)}</span>`
        : "";
      const btnClass = isRetiro ? "btn ghost sm" : "btn primary sm";
      const btnLabel = isRetiro ? "Consultar" : "Pedir turno";
      return `<article class="service-card">
        ${tagHtml}
        <h3>${escapeHtmlPublic(s.name)}</h3>
        <p>${escapeHtmlPublic(s.description || "")}</p>
        <div class="service-foot"><strong>${escapeHtmlPublic(price)}</strong><button type="button" class="${btnClass}" data-book="${escapeHtmlPublic(s.name)}">${btnLabel}</button></div>
      </article>`;
    };

    const mainServices = [];
    const retiroServices = [];
    data.forEach((s) => {
      const haystack = `${s.name || ""} ${s.short_label || ""}`.toLowerCase();
      if (haystack.includes("retiro")) {
        retiroServices.push(s);
      } else {
        mainServices.push(s);
      }
    });

    if (gridMain && mainServices.length) {
      gridMain.innerHTML = mainServices.map((s) => buildCardHtml(s, false)).join("");
    }

    if (gridRetiros && retiroServices.length) {
      gridRetiros.innerHTML = retiroServices.map((s) => buildCardHtml(s, true)).join("");
    }

    if (select) {
      const currentVal = select.value;
      const serviceOptions = data.map((s) => ({
        value: s.name,
        label: `${s.name} (${formatPrice(s)})`,
      }));
      const extraOptions = [
        { value: "Retiro y renovación", label: "Retiro y renovación" },
        { value: "Consulta de diseño", label: "Consulta de diseño" },
      ];
      const seen = new Set();
      const allOptions = [...serviceOptions, ...extraOptions].filter((o) => {
        const key = o.value.toLowerCase();
        if (seen.has(key)) return false;
        seen.add(key);
        return true;
      });

      select.innerHTML = allOptions
        .map((o) => `<option value="${escapeHtmlPublic(o.value)}">${escapeHtmlPublic(o.label)}</option>`)
        .join("");

      if (allOptions.some((o) => o.value === currentVal)) {
        select.value = currentVal;
      }
    }

    const ldScript = document.querySelector('script[type="application/ld+json"]');
    if (ldScript && mainServices.length) {
      try {
        const schema = JSON.parse(ldScript.textContent);
        if (schema.hasOfferCatalog) {
          schema.hasOfferCatalog.itemListElement = mainServices.map((s) => {
            const numericPrice = s.price != null
              ? String(s.price)
              : String(s.price_text || "").replace(/\D/g, "");
            return {
              "@type": "Offer",
              name: s.name,
              ...(numericPrice ? { price: numericPrice, priceCurrency: s.currency || "ARS" } : {}),
            };
          });
          ldScript.textContent = JSON.stringify(schema);
        }
      } catch (e) {
        console.warn("No se pudo actualizar JSON-LD:", e);
      }
    }
  } catch (error) {
    console.warn("No se pudieron cargar los servicios remotos.", error);
  }
}

async function loadRemoteStudio() {
  const media = document.getElementById("studio-public-media");
  const client = ensureSupabaseClient();
  if (!media) return;
  media.textContent = "Cargando contenido del Estudio…";
  try {
    if (!client) throw new Error("Sin conexión");
    const { data, error } = await client
      .from("studio_items")
      .select("id,type,title,description,alt,public_url,thumb_url,sort_order")
      .eq("published", true)
      .order("sort_order", { ascending: true });
    if (error || !Array.isArray(data)) throw new Error("Estudio no disponible");
    const valid = data.filter(item => item && ["image","video"].includes(item.type) && safeRemoteMediaUrl(item.public_url)).map(item => ({...item,public_url:safeRemoteMediaUrl(item.public_url),thumb_url:safeRemoteMediaUrl(item.thumb_url)}));
    if (!valid.length) { media.textContent = "No hay contenido publicado del Estudio."; return; }
    media.innerHTML = valid.map((item) => {
      const altText = escapeHtmlPublic(item.alt || item.title || "");
      const titleHtml = item.title
        ? `<h3>${escapeHtmlPublic(item.title)}</h3>`
        : "";
      const descHtml = item.description
        ? `<p>${escapeHtmlPublic(item.description)}</p>`
        : "";

      if (item.type === "video") {
        return `<figure class="studio-item-card">
          <video src="${escapeHtmlPublic(item.public_url || "")}" controls playsinline preload="${item.thumb_url ? "none" : "metadata"}"${item.thumb_url ? ` poster="${escapeHtmlPublic(item.thumb_url)}"` : ""} aria-label="${altText}"></video>
          <figcaption class="studio-item-caption">${titleHtml}${descHtml}</figcaption>
        </figure>`;
      }

      const thumb = item.thumb_url || item.public_url || "";
      const srcsetAttr = item.thumb_url && item.public_url
        ? ` srcset="${escapeHtmlPublic(item.thumb_url)} 480w, ${escapeHtmlPublic(item.public_url)} 1280w" sizes="(max-width: 600px) 100vw, 420px"`
        : "";
      return `<figure class="studio-item-card">
        <img src="${escapeHtmlPublic(thumb)}"${srcsetAttr} alt="${altText}" loading="lazy" decoding="async">
        <figcaption class="studio-item-caption">${titleHtml}${descHtml}</figcaption>
      </figure>`;
    }).join("");
  } catch (error) {
    media.textContent = "No se pudo cargar el contenido del Estudio. Intentá más tarde.";
    console.warn("No se pudo cargar el contenido del Estudio.", error);
  }
}

async function loadRemoteSettings() {
  const client = ensureSupabaseClient();
  if (!client) return;
  try {
    const { data, error } = await client.from("site_settings").select("key,value");
    if (error) return;
    const m = Object.fromEntries((data || []).map((x) => [x.key, x.value]));
    const s = m.studio || {};
    const title = document.querySelector("#panel-estudio h2");
    const copy = document.querySelector("#panel-estudio .studio-copy");
    if (title && s.title) title.textContent = s.title;
    if (copy && s.text) {
      const paragraphs = copy.querySelectorAll("p");
      if (paragraphs[0]) paragraphs[0].textContent = s.text;
      if (paragraphs[1] && s.address) {
        paragraphs[1].innerHTML = `Encontranos en <strong>${escapeHtmlPublic(s.address)}</strong>.`;
      }
    }

    const rawHours =
      m.hours?.text ||
      m.hours?.hours ||
      m.schedule?.text ||
      m.schedule?.hours ||
      m.horarios?.text ||
      s.hours ||
      (typeof m.hours === "string" ? m.hours : "") ||
      (typeof m.schedule === "string" ? m.schedule : "");
    const hoursText = String(rawHours || "").trim();
    ["studio-hours-text", "booking-hours-text"].forEach((id) => {
      const el = document.getElementById(id);
      if (!el) return;
      if (hoursText) {
        el.innerHTML = `<strong>Horarios de atención:</strong> ${escapeHtmlPublic(hoursText)}`;
        el.hidden = false;
      } else {
        el.hidden = true;
      }
    });

    if (m.contact?.whatsapp) {
      WHATSAPP_NUMBER = String(m.contact.whatsapp).replace(/\D/g, "") || WHATSAPP_NUMBER;
    }
    const ann = m.announcement || {};
    const promo = m.promotion || {};
    const notice = document.getElementById("site-announcement");
    if (notice && ann.enabled && ann.text) {
      notice.textContent = ann.text;
      notice.hidden = false;
    }
    const promotion = document.getElementById("site-promotion");
    if (promotion && promo.enabled && (promo.title || promo.text)) {
      promotion.innerHTML = `<strong>${escapeHtmlPublic(promo.title || "Promoción")}</strong> ${escapeHtmlPublic(promo.text || "")}`;
      promotion.hidden = false;
    }
  } catch (error) {
    console.warn("No se pudo cargar la configuración remota.", error);
  }
}

async function loadApprovedReviews() {
  const list = document.getElementById("reviews-list-public");
  const client = ensureSupabaseClient();
  if (!list || !client) return;
  try {
    const { data, error } = await client
      .from("reviews")
      .select("name,rating,comment,created_at")
      .eq("status", "approved")
      .order("created_at", { ascending: false });
    if (error) throw error;
    if (!data?.length) {
      list.innerHTML = `<div class="review-empty-public">Todavía no hay reseñas publicadas. ¡Sé la primera en compartir tu experiencia! 💕</div>`;
      return;
    }
    list.innerHTML = data.map((r) => `<article class="public-review-card">
      <div class="public-stars" aria-label="${r.rating} de 5 estrellas">${"★".repeat(r.rating)}${"☆".repeat(5 - r.rating)}</div>
      <p>“${escapeHtmlPublic(r.comment)}”</p>
      <strong>— ${escapeHtmlPublic(r.name)}</strong>
    </article>`).join("");
  } catch (error) {
    console.warn("No se pudieron cargar las reseñas.", error);
  }
}

async function initRemoteContent() {
  await Promise.all([
    loadRemoteCategories(),
    loadRemoteServices(),
    loadRemoteStudio(),
    loadRemoteSettings(),
    loadApprovedReviews(),
  ]);
  await loadRemoteGallery();
  drawFilters();
  drawGallery();
  drawGrowth();
  const photoCount = ITEMS.filter((i) => i.type === "image").length;
  const videoCount = ITEMS.filter((i) => i.type === "video").length;
  const summary = document.getElementById("summary");
  if (summary) summary.textContent = galleryState === "ready" ? `${photoCount} fotos y ${videoCount} videos` : "Galería temporalmente no disponible";
}

/* =========================================================
   3. NAVEGACIÓN ENTRE PESTAÑAS Y BOTONES DE TURNO
   ========================================================= */
function openTab(tabName) {
  const tabBtns = document.querySelectorAll(".tab-btn");
  const panels = document.querySelectorAll(".panel");
  tabBtns.forEach((btn) => {
    const isActive = btn.dataset.tab === tabName;
    btn.classList.toggle("active", isActive);
    btn.setAttribute("aria-selected", String(isActive));
  });
  panels.forEach((panel) => {
    panel.classList.toggle("active", panel.id === `panel-${tabName}`);
  });
  window.scrollTo({ top: 0, behavior: "smooth" });
}

function goToBooking(serviceName = "", designTitle = "") {
  openTab("turnos");
  const serviceSelect = document.getElementById("book-service");
  const designInput = document.getElementById("book-design");

  if (serviceSelect && serviceName) {
    const cleanService = serviceName.trim();
    const matched = Array.from(serviceSelect.options).find(
      (opt) => opt.value.toLowerCase() === cleanService.toLowerCase()
    );
    if (matched) {
      serviceSelect.value = matched.value;
    } else {
      const opt = document.createElement("option");
      opt.value = cleanService;
      opt.textContent = cleanService;
      serviceSelect.appendChild(opt);
      serviceSelect.value = cleanService;
    }
  }

  if (designInput && designTitle) {
    designInput.value = designTitle.trim();
  }
}

document.addEventListener("click", (e) => {
  const tabBtn = e.target.closest(".tab-btn[data-tab]");
  if (tabBtn) {
    openTab(tabBtn.dataset.tab);
    return;
  }

  const jumpBtn = e.target.closest("[data-tab-jump]");
  if (jumpBtn) {
    e.preventDefault();
    openTab(jumpBtn.dataset.tabJump);
    return;
  }

  const bookBtn = e.target.closest("[data-book]");
  if (bookBtn) {
    e.preventDefault();
    goToBooking(bookBtn.dataset.book);
    return;
  }

  if (e.target.closest("#viewer-to-book")) {
    e.preventDefault();
    const item = viewerList[viewerIdx];
    closeViewer();
    goToBooking("", item?.title || "");
  }
});
/* =========================================================
   4. FILTROS, GALERÍA Y VISOR MULTIMEDIA
   ========================================================= */
let viewerList = ITEMS;
let viewerIdx = 0;

const filtersEl = document.getElementById("filters");
const galleryEl = document.getElementById("gallery");
const growthEl = document.getElementById("growth");
const viewer = document.getElementById("viewer");
const viewerStage = document.getElementById("viewer-stage");
const viewerTag = document.getElementById("viewer-tag");
const viewerTitle = document.getElementById("viewer-title");
const viewerDesc = document.getElementById("viewer-desc");

function getMediaSrc(item) { return safeRemoteMediaUrl(item.public_url); }

function drawFilters() {
  if (!filtersEl) return;
  filtersEl.innerHTML = CATS.map((cat) => {
    const active = cat === currentCat ? " active" : "";
    return `<button type="button" class="filter-chip${active}" data-cat="${escapeHtmlPublic(cat)}">${escapeHtmlPublic(cat)}</button>`;
  }).join("");

  filtersEl.querySelectorAll("[data-cat]").forEach((btn) => {
    btn.addEventListener("click", () => {
      currentCat = btn.dataset.cat;
      drawFilters();
      drawGallery();
    });
  });
}

function buildCardElement(item, list, index) {
  const card = document.createElement("article");
  card.className = "card";

  const mediaWrap = document.createElement("div");
  mediaWrap.className = "card-media";

  const fullSrc = getMediaSrc(item);
  if (item.type === "video") {
    if (item.thumb_url) {
      const poster = document.createElement("img");
      poster.src = item.thumb_url;
      poster.alt = item.alt || item.title || "Video";
      poster.loading = "lazy";
      poster.decoding = "async";
      mediaWrap.appendChild(poster);
    } else {
      const video = document.createElement("video");
      video.src = fullSrc;
      video.muted = true;
      video.playsInline = true;
      video.preload = "metadata";
      mediaWrap.appendChild(video);
    }

    const badge = document.createElement("span");
    badge.className = "video-badge";
    badge.textContent = "▶ Video";
    mediaWrap.appendChild(badge);
  } else {
    const img = document.createElement("img");
    img.src = item.thumb_url || fullSrc;
    img.alt = item.alt || `${item.title} — Lu Nails Queen Necochea`;
    img.loading = "lazy";
    img.decoding = "async";
    mediaWrap.appendChild(img);
  }

  mediaWrap.addEventListener("click", () => openViewer(list, index));
  card.appendChild(mediaWrap);

  const body = document.createElement("div");
  body.className = "card-body";

  if (item.tag) {
    const tag = document.createElement("span");
    tag.className = "tag";
    tag.textContent = item.tag;
    body.appendChild(tag);
  }

  const h3 = document.createElement("h3");
  h3.textContent = item.title || "";
  body.appendChild(h3);

  if (item.desc) {
    const p = document.createElement("p");
    p.textContent = item.desc;
    body.appendChild(p);
  }

  card.appendChild(body);
  return card;
}

function drawGallery() {
  if (!galleryEl) return;
  const filtered = currentCat === "Todos"
    ? ITEMS
    : ITEMS.filter((i) => (i.cat || "").toLowerCase() === currentCat.toLowerCase());

  galleryEl.innerHTML = "";
  if (galleryState !== "ready") {
    galleryEl.textContent = galleryState === "loading" ? "Cargando galería…" : "No se pudo cargar la galería. Intentá más tarde.";
    return;
  }
  if (!filtered.length) {
    galleryEl.innerHTML = `<p class="sub">No hay trabajos publicados en esta categoría por el momento.</p>`;
    return;
  }

  filtered.forEach((item, idx) => {
    galleryEl.appendChild(buildCardElement(item, filtered, idx));
  });
}

function drawGrowth() {
  if (!growthEl) return;
  const growthItems = ITEMS.filter((i) => (i.cat || "").toLowerCase() === "crecimiento");
  growthEl.innerHTML = "";
  growthItems.forEach((item, idx) => {
    growthEl.appendChild(buildCardElement(item, growthItems, idx));
  });
}

function renderViewerItem() {
  const item = viewerList[viewerIdx];
  if (!item || !viewerStage) return;

  viewerStage.innerHTML = "";
  const src = getMediaSrc(item);
  if (item.type === "video") {
    const video = document.createElement("video");
    video.src = src;
    video.controls = true;
    video.autoplay = true;
    video.playsInline = true;
    viewerStage.appendChild(video);
  } else {
    const img = document.createElement("img");
    img.src = src;
    img.alt = item.alt || item.title || "";
    viewerStage.appendChild(img);
  }

  if (viewerTag) viewerTag.textContent = item.tag || item.cat || "";
  if (viewerTitle) viewerTitle.textContent = item.title || "";
  if (viewerDesc) viewerDesc.textContent = item.desc || "";
}

function openViewer(list, idx) {
  viewerList = list;
  viewerIdx = idx;
  renderViewerItem();
  if (viewer) {
    viewer.classList.add("open");
    viewer.setAttribute("aria-hidden", "false");
  }
}

function closeViewer() {
  if (!viewer) return;
  viewer.classList.remove("open");
  viewer.setAttribute("aria-hidden", "true");
  if (viewerStage) viewerStage.innerHTML = "";
}

document.getElementById("viewer-close")?.addEventListener("click", closeViewer);
document.getElementById("viewer-prev")?.addEventListener("click", () => {
  if (!viewerList.length) return;
  viewerIdx = (viewerIdx - 1 + viewerList.length) % viewerList.length;
  renderViewerItem();
});
document.getElementById("viewer-next")?.addEventListener("click", () => {
  if (!viewerList.length) return;
  viewerIdx = (viewerIdx + 1) % viewerList.length;
  renderViewerItem();
});
viewer?.addEventListener("click", (e) => {
  if (e.target === viewer) closeViewer();
});
document.addEventListener("keydown", (e) => {
  if (!viewer?.classList.contains("open")) return;
  if (e.key === "Escape") closeViewer();
  if (e.key === "ArrowLeft") document.getElementById("viewer-prev")?.click();
  if (e.key === "ArrowRight") document.getElementById("viewer-next")?.click();
});

/* =========================================================
   5. FORMULARIO DE TURNOS (WHATSAPP Y COPIAR MENSAJE)
   ========================================================= */
function buildWhatsAppMessage() {
  const name = (document.getElementById("book-name")?.value || "").trim();
  const service = (document.getElementById("book-service")?.value || "").trim();
  const day = (document.getElementById("book-day")?.value || "").trim();
  const design = (document.getElementById("book-design")?.value || "").trim();
  const notes = (document.getElementById("book-notes")?.value || "").trim();

  const lines = [
    `Hola Lu! Soy ${name || "una clienta"} y me gustaría pedir un turno en Lu Nails Queen.`,
    service ? `• Servicio: ${service}` : "",
    day ? `• Día / preferencia: ${day}` : "",
    design ? `• Diseño / referencia: ${design}` : "",
    notes ? `• Notas: ${notes}` : "",
  ].filter(Boolean);

  return lines.join("\n");
}

function showStatusMessage(el, text, isError = false) {
  if (!el) return;
  el.textContent = text;
  el.style.color = isError ? "#b42318" : "";
  el.scrollIntoView({ behavior: "smooth", block: "nearest" });
}

const bookingForm = document.getElementById("booking-form");
const bookingStatus = document.getElementById("booking-status");
const copyMsgBtn = document.getElementById("copy-msg");

if (bookingForm) {
  bookingForm.addEventListener("submit", (e) => {
    e.preventDefault();
    const nameInput = document.getElementById("book-name");
    if (nameInput && !nameInput.value.trim()) {
      showStatusMessage(bookingStatus, "Por favor escribí tu nombre para continuar.", true);
      nameInput.focus();
      return;
    }

    const msg = buildWhatsAppMessage();
    const waUrl = `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(msg)}`;
    showStatusMessage(bookingStatus, "Abriendo WhatsApp con tu consulta lista...");
    window.open(waUrl, "_blank", "noopener,noreferrer");
  });
}

if (copyMsgBtn) {
  copyMsgBtn.addEventListener("click", async () => {
    const msg = buildWhatsAppMessage();
    try {
      await navigator.clipboard.writeText(msg);
      showStatusMessage(bookingStatus, "¡Mensaje copiado! Ya podés pegarlo en WhatsApp o Instagram.");
    } catch {
      showStatusMessage(bookingStatus, "No se pudo copiar automáticamente. Mantené presionado para copiar el texto.", true);
    }
  });
}

/* =========================================================
   6. ENVÍO DE RESEÑAS PÚBLICAS
   ========================================================= */
const reviewFormPublic = document.getElementById("review-form-public");
const reviewSubmitStatus = document.getElementById("review-submit-status");

if (reviewFormPublic) {
  reviewFormPublic.addEventListener("submit", async (e) => {
    e.preventDefault();
    const client = ensureSupabaseClient();
    const clientName = (document.getElementById("review-client-name")?.value || "").trim();
    const rating = Number(document.getElementById("review-client-rating")?.value || 5);
    const comment = (document.getElementById("review-client-comment")?.value || "").trim();

    if (!clientName || !comment) {
      showStatusMessage(reviewSubmitStatus, "Completá tu nombre y tu comentario antes de enviar.", true);
      return;
    }
    if (!client) {
      showStatusMessage(reviewSubmitStatus, "No se pudo conectar en este momento. Intentá más tarde.", true);
      return;
    }

    const submitBtn = reviewFormPublic.querySelector('button[type="submit"]');
    if (submitBtn) submitBtn.disabled = true;
    showStatusMessage(reviewSubmitStatus, "Enviando reseña...");

    const { error } = await client.from("reviews").insert([
      {
        name: clientName,
        rating,
        comment,
        status: "pending",
      },
    ]);

    if (submitBtn) submitBtn.disabled = false;

    if (error) {
      showStatusMessage(reviewSubmitStatus, "No se pudo enviar la reseña. Intentá nuevamente en unos segundos.", true);
      return;
    }

    reviewFormPublic.reset();
    showStatusMessage(reviewSubmitStatus, "¡Gracias por tu opinión! Tu reseña fue enviada y se publicará una vez revisada.");
  });
}

/* =========================================================
   7. ARRANQUE INICIAL
   ========================================================= */
drawFilters();
drawGallery();
drawGrowth();
initRemoteContent();
