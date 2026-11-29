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
if (studioWorkImg) studioWorkImg.src = path("fotos", "lu-nails-queen-manicuria-necochea.jpeg");
if (studioTipsImg) studioTipsImg.src = path("fotos", "aplicacion-tips-soft-gel.jpeg");

/* =========================================================
   2. LISTADO DE FOTOS Y VIDEOS (respaldo local)
   ========================================================= */
let ITEMS = [
  {"type": "image", "cat": "Soft Gel", "tag": "Soft Gel • Carey", "file": "soft-gel-stiletto-carey-nude-dorado.jpeg", "title": "Stiletto carey y nude con detalles dorados", "desc": "Francesa carey, base nude y microperlas doradas.", "alt": "Uñas Soft Gel stiletto carey y nude con detalles dorados"},
  {"type": "image", "cat": "Soft Gel", "tag": "Soft Gel • Stiletto", "file": "soft-gel-stiletto-carey-azul.jpeg", "title": "Stiletto carey con borde azul eléctrico", "desc": "Contraste de carey con punta francesa azul.", "alt": "Uñas Soft Gel stiletto carey con francesa azul eléctrica"},
  {"type": "image", "cat": "Soft Gel", "tag": "Soft Gel • Almendra", "file": "soft-gel-almendra-coral-francesa-negra.jpeg", "title": "Almendra coral con francesa negra y strass", "desc": "Base coral, punta negra y strass.", "alt": "Uñas Soft Gel almendra coral con francesa negra y strass"},
  {"type": "image", "cat": "Soft Gel", "tag": "Soft Gel • Cat Eye", "file": "soft-gel-efecto-ojo-de-gato.jpeg", "title": "Efecto ojo de gato tornasolado", "desc": "Destellos cat-eye en tonos lila y rosado.", "alt": "Uñas Soft Gel con efecto ojo de gato en tonos lila y rosado"},
  {"type": "image", "cat": "Soft Gel", "tag": "Soft Gel • Cuadradas", "file": "soft-gel-cuadradas-francesitas-monos.jpeg", "title": "Cuadradas francesitas con moños", "desc": "Francesa blanca y dijes de moños con perla.", "alt": "Uñas Soft Gel cuadradas con francesitas blancas y dijes de moños"},
  {"type": "image", "cat": "Soft Gel", "tag": "Soft Gel • Dijes", "file": "soft-gel-cuadradas-francesitas-mono-detalle.jpeg", "title": "Cuadradas francesitas — detalle de moño", "desc": "Acabado brillante con dije de moño.", "alt": "Detalle de uñas Soft Gel cuadradas con francesita y dije de moño"},
  {"type": "image", "cat": "Soft Gel", "tag": "Soft Gel • Blooming", "file": "soft-gel-stiletto-blooming-strass.jpeg", "title": "Stiletto efecto blooming y strass", "desc": "Verde agua marmolado con técnica blooming y strass.", "alt": "Uñas Soft Gel stiletto con efecto blooming y strass"},
  {"type": "image", "cat": "Soft Gel", "tag": "Soft Gel • Proceso", "file": "aplicacion-tips-soft-gel.jpeg", "title": "Aplicación de tips Soft Gel", "desc": "Colocación de tips en proceso.", "alt": "Aplicación de tips Soft Gel en proceso de manicura"},
  {"type": "image", "cat": "Semipermanente y Nail Art", "tag": "Semipermanente", "file": "semipermanente-negro-unas-cortas.jpeg", "title": "Cuadradas cortas en negro pleno", "desc": "Esmaltado negro brillante y prolijo.", "alt": "Esmaltado semipermanente negro brillante en uñas cortas cuadradas"},
  {"type": "image", "cat": "Semipermanente y Nail Art", "tag": "Nail Art • 3D", "file": "nail-art-francesa-estrellas-3d.jpeg", "title": "Vía láctea, francesa, estrellas y 3D", "desc": "Francesa blanca, destellos dorados y relieve.", "alt": "Nail Art con francesa blanca, estrellas, destellos dorados y relieve 3D"},
  {"type": "image", "cat": "Semipermanente y Nail Art", "tag": "Nail Art • Floral", "file": "nail-art-francesita-flor-rosa.jpeg", "title": "Francesita fina y florcita rosa", "desc": "Base lechosa con detalle floral.", "alt": "Nail Art con francesita fina y flor rosa sobre base lechosa"},
  {"type": "image", "cat": "Semipermanente y Nail Art", "tag": "Nail Art", "file": "nail-art-rojo-blanco-negro-lunares.jpeg", "title": "Rojo, blanco y negro con lunares", "desc": "Diseño temático con lunares.", "alt": "Nail Art rojo, blanco y negro con diseño de lunares"},
  {"type": "image", "cat": "Semipermanente y Nail Art", "tag": "Nail Art • Glitter", "file": "nail-art-rosa-glitter.jpeg", "title": "Rosa con uña acento en glitter", "desc": "Tono rosa combinado con brillo.", "alt": "Nail Art rosa con uña de acento en glitter"},
  {"type": "image", "cat": "Semipermanente y Nail Art", "tag": "Acabado • Perlado", "file": "semipermanente-acabado-perlado.jpeg", "title": "Acabado perlado suave", "desc": "Brillo nacarado sutil en formato corto.", "alt": "Esmaltado semipermanente con acabado perlado suave en uñas cortas"},
  {"type": "image", "cat": "Semipermanente y Nail Art", "tag": "Nail Art • Gatitos", "file": "nail-art-gatitos.jpeg", "title": "Nail Art de gatitos", "desc": "Gatitos en distintos tonos sobre base natural.", "alt": "Nail Art de gatitos sobre base natural"},
  {"type": "image", "cat": "Crecimiento", "tag": "3 semanas", "file": "soft-gel-crecimiento-3-semanas-francesa-lila.jpeg", "title": "3 semanas de crecimiento — francesa y lila", "desc": "Retención a las 3 semanas.", "alt": "Crecimiento de Soft Gel a las 3 semanas con diseño francés y lila"},
  {"type": "image", "cat": "Crecimiento", "tag": "3 semanas", "file": "soft-gel-crecimiento-3-semanas-almendra.jpeg", "title": "3 semanas de crecimiento — almendra", "desc": "Crecimiento de 3 semanas sin desprendimientos.", "alt": "Crecimiento de Soft Gel a las 3 semanas en uñas forma almendra"},
  {"type": "image", "cat": "Crecimiento", "tag": "1 mes", "file": "soft-gel-crecimiento-1-mes-dorado.jpeg", "title": "1 mes de crecimiento en Soft Gel", "desc": "Diseño con destellos dorados al mes.", "alt": "Soft Gel con 1 mes de crecimiento y destellos dorados"},
  {"type": "image", "cat": "Crecimiento", "tag": "Más de 1 mes", "file": "soft-gel-crecimiento-mas-de-1-mes-rojo.jpeg", "title": "Más de 1 mes de crecimiento — rojo", "desc": "Stiletto rojo con más de 1 mes de crecimiento.", "alt": "Soft Gel stiletto rojo con más de 1 mes de crecimiento"},
  {"type": "image", "cat": "Crecimiento", "tag": "Más de 1 mes", "file": "soft-gel-crecimiento-mas-de-1-mes-francesa.jpeg", "title": "Más de 1 mes de crecimiento — francesa", "desc": "Retención prolongada con apliques intactos.", "alt": "Soft Gel con más de 1 mes de crecimiento y diseño francés"},
  {"type": "image", "cat": "Crecimiento", "tag": "2 meses", "file": "soft-gel-crecimiento-2-meses.jpeg", "title": "2 meses de crecimiento en Soft Gel", "desc": "Estructura firme a los 2 meses.", "alt": "Soft Gel con registro de 2 meses de crecimiento"},
  {"type": "video", "cat": "Videos", "tag": "Video", "file": "soft-gel-antes-despues-carey-azul.mp4", "title": "Antes y después — Carey y borde azul", "desc": "De uña natural y extensión al diseño final."},
  {"type": "video", "cat": "Videos", "tag": "Video", "file": "soft-gel-crecimiento-3-semanas.mp4", "title": "3 semanas de crecimiento en Soft Gel", "desc": "Video del crecimiento a las 3 semanas."},
  {"type": "video", "cat": "Videos", "tag": "Video", "file": "francesita-blanca-microperlas.mp4", "title": "Francesa blanca y microperlas", "desc": "Primer plano en uñas cuadradas."},
  {"type": "video", "cat": "Videos", "tag": "Video", "file": "nail-art-carey-marron-dorado.mp4", "title": "Carey, marrón y detalles dorados", "desc": "Detalle de diseño en stiletto."},
  {"type": "video", "cat": "Videos", "tag": "Video", "file": "stiletto-rojo-ojo-de-gato.mp4", "title": "Stiletto rojo ojo de gato", "desc": "Reflejos cat-eye en rojo."},
  {"type": "video", "cat": "Videos", "tag": "Video", "file": "almendra-coral-francesa-negra-strass.mp4", "title": "Almendra coral, francesa negra y strass", "desc": "Primer plano con brillos y punta negra."},
  {"type": "video", "cat": "Videos", "tag": "Video", "file": "francesa-blanca-strass.mp4", "title": "Francesa blanca y strass", "desc": "Acabado con destellos en cada uña."}
];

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

async function loadRemoteGallery() {
  const client = ensureSupabaseClient();
  if (!client) return;
  try {
    const { data, error } = await client
      .from("gallery_items")
      .select("id,type,cat,category_id,tag,file:storage_path,title,desc,alt,public_url,sort_order")
      .eq("published", true)
      .order("sort_order", { ascending: true });
    if (error || !data) return;
    if (!data.length) {
      ITEMS = [];
      viewerList = ITEMS;
      return;
    }
    ITEMS = data.map((item) => {
      const resolvedCat = resolveCategoryName(item);
      return {
        type: item.type,
        cat: resolvedCat,
        category_id: item.category_id,
        tag: item.tag || resolvedCat,
        file: item.file || "",
        title: item.title,
        desc: item.desc,
        alt: item.alt,
        public_url: item.public_url
      };
    });
    viewerList = ITEMS;
  } catch (error) {
    console.warn("No se pudo cargar la galería remota. Se usa el contenido local.", error);
  }
}

async function loadRemoteServices() {
  const grid = document.getElementById("services-grid-public");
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

    if (grid) {
      grid.innerHTML = data.map((s) => {
        const price = s.price_text || (s.price == null
          ? "Consultar"
          : new Intl.NumberFormat("es-AR", { style: "currency", currency: s.currency || "ARS", maximumFractionDigits: 0 }).format(s.price));
        return `<article class="service-card">
          <span class="tag">${escapeHtmlPublic(s.short_label || "Servicio")}</span>
          <h3>${escapeHtmlPublic(s.name)}</h3>
          <p>${escapeHtmlPublic(s.description)}</p>
          <div class="service-foot"><strong>${escapeHtmlPublic(price)}</strong><button type="button" class="btn primary sm" data-book="${escapeHtmlPublic(s.name)}">Pedir turno</button></div>
        </article>`;
      }).join("");
      grid.querySelectorAll("[data-book]").forEach((btn) => {
        btn.addEventListener("click", () => goToBooking(btn.dataset.book));
      });
    }

    if (select) {
      const currentVal = select.value;
      const baseOptions = data.map((s) => s.name);
      const extraOptions = ["Retiro y renovación", "Consulta de diseño"];
      const allOptions = [...new Set([...baseOptions, ...extraOptions])];
      select.innerHTML = allOptions
        .map((name) => `<option value="${escapeHtmlPublic(name)}">${escapeHtmlPublic(name)}</option>`)
        .join("");
      if (allOptions.includes(currentVal)) select.value = currentVal;
    }
  } catch (error) {
    console.warn("No se pudieron cargar los servicios remotos.", error);
  }
}
/* === FIN PARTE 1 === */
async function loadRemoteStudio() {
  const media = document.getElementById("studio-public-media");
  const client = ensureSupabaseClient();
  if (!media || !client) return;
  try {
    const { data, error } = await client
      .from("studio_items")
      .select("id,type,title,description,alt,public_url,sort_order")
      .eq("published", true)
      .order("sort_order", { ascending: true });
    if (error || !data?.length) return;
    media.innerHTML = data.map((item) => item.type === "video"
      ? `<video src="${escapeHtmlPublic(item.public_url || "")}" controls playsinline preload="metadata" aria-label="${escapeHtmlPublic(item.alt || item.title)}"></video>`
      : `<img src="${escapeHtmlPublic(item.public_url || "")}" alt="${escapeHtmlPublic(item.alt || item.title)}" loading="lazy" decoding="async">`
    ).join("");
  } catch (error) {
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

function escapeHtmlPublic(value = "") {
  return String(value).replace(/[&<>'"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", "'": "&#39;", '"': "&quot;" }[c]));
}

async function initRemoteContent() {
  await loadRemoteCategories();
  await loadRemoteGallery();
  await loadRemoteServices();
  await loadRemoteStudio();
  await loadRemoteSettings();
  drawFilters();
  drawGallery();
  drawGrowth();
  await loadApprovedReviews();
  const photoCount = ITEMS.filter((i) => i.type === "image").length;
  const videoCount = ITEMS.filter((i) => i.type === "video").length;
  const summary = document.getElementById("summary");
  if (summary) summary.textContent = `${photoCount} fotos y ${videoCount} videos`;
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
    const exists = Array.from(serviceSelect.options).some(
      (opt) => opt.value.toLowerCase() === cleanService.toLowerCase()
    );
    if (!exists) {
      const opt = document.createElement("option");
      opt.value = cleanService;
      opt.textContent = cleanService;
      serviceSelect.appendChild(opt);
    } else {
      const matched = Array.from(serviceSelect.options).find(
        (opt) => opt.value.toLowerCase() === cleanService.toLowerCase()
      );
      if (matched) serviceSelect.value = matched.value;
    }
    if (!exists) serviceSelect.value = cleanService;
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
   4. FILTROS Y RENDERIZADO DE TARJETAS
   ========================================================= */
let viewerList = ITEMS;
let viewerIdx = 0;

const filtersEl = document.getElementById("filters");
const galleryEl = document.getElementById("gallery");
const growthEl = document.getElementById("growth");
const viewer = document.getElementById("viewer");
const viewerStage = document.getElementById("viewer-stage");

function cardNode(item, list, idx) {
  const folder = item.type === "video" ? "videos" : "fotos";
  const url = item.public_url || path(folder, item.file);

  const card = document.createElement("article");
  card.className = "card";
  card.tabIndex = 0;
  card.setAttribute("role", "button");
  card.setAttribute("aria-label", `Ver ${item.title || "trabajo"}`);
  card.addEventListener("click", () => openViewer(list, idx));
  card.addEventListener("keydown", (e) => {
    if (e.key === "Enter" || e.key === " ") {
      e.preventDefault();
      openViewer(list, idx);
    }
  });

  const thumb = document.createElement("div");
  thumb.className = "thumb";

  if (item.type === "video") {
    const video = document.createElement("video");
    video.src = url;
    video.preload = "metadata";
    video.muted = true;
    video.playsInline = true;
    thumb.appendChild(video);

    const badge = document.createElement("span");
    badge.className = "badge";
    badge.textContent = "VIDEO";
    thumb.appendChild(badge);
  } else {
    const img = document.createElement("img");
    img.src = url;
    img.alt = item.alt || item.title || "";
    img.loading = "lazy";
    img.decoding = "async";
    thumb.appendChild(img);
  }

  const body = document.createElement("div");
  body.className = "card-body";
  body.innerHTML = `
    <span class="card-cat">${escapeHtmlPublic(item.tag || item.cat || "")}</span>
    <h3 class="card-title">${escapeHtmlPublic(item.title || "")}</h3>
    <p class="card-desc">${escapeHtmlPublic(item.desc || "")}</p>
  `;

  card.append(thumb, body);
  return card;
}

function drawFilters() {
  if (!filtersEl) return;
  filtersEl.innerHTML = "";
  CATS.forEach((cat) => {
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = `filter-btn${currentCat === cat ? " active" : ""}`;
    btn.textContent = cat;
    btn.addEventListener("click", () => {
      currentCat = cat;
      drawFilters();
      drawGallery();
    });
    filtersEl.appendChild(btn);
  });
}

function drawGallery() {
  if (!galleryEl) return;
  galleryEl.innerHTML = "";
  const list = currentCat === "Todos"
    ? ITEMS
    : ITEMS.filter((item) => resolveCategoryName(item) === currentCat);
  list.forEach((item, idx) => galleryEl.appendChild(cardNode(item, list, idx)));
}

function drawGrowth() {
  if (!growthEl) return;
  growthEl.innerHTML = "";
  const growthCat = REMOTE_CATEGORIES.find((c) => /crecimiento/i.test(c.name))?.name || "Crecimiento";
  const list = ITEMS.filter((item) => resolveCategoryName(item).toLowerCase() === growthCat.toLowerCase());
  list.forEach((item, idx) => growthEl.appendChild(cardNode(item, list, idx)));
}



document.getElementById("viewer-close")?.addEventListener("click", closeViewer);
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
   6. ENVÍO Y CARGA DE RESEÑAS PÚBLICAS
   ========================================================= */
const reviewFormPublic = document.getElementById("review-form-public");
const reviewSubmitStatus = document.getElementById("review-submit-status");

if (reviewFormPublic) {
  reviewFormPublic.addEventListener("submit", async (e) => {
    e.preventDefault();
    const clientName = (document.getElementById("review-client-name")?.value || "").trim();
    const rating = Number(document.getElementById("review-client-rating")?.value || 5);
    const comment = (document.getElementById("review-client-comment")?.value || "").trim();

    if (!clientName || !comment) {
      showStatusMessage(reviewSubmitStatus, "Completá tu nombre y tu comentario antes de enviar.", true);
      return;
    }

    const submitBtn = reviewFormPublic.querySelector('button[type="submit"]');
    if (submitBtn) submitBtn.disabled = true;
    showStatusMessage(reviewSubmitStatus, "Enviando reseña...");

    const { error } = await sb.from("reviews").insert([
      {
        client_name: clientName,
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
   7. INICIALIZACIÓN
   ========================================================= */
drawFilters();
drawGallery();
drawGrowth();
initRemoteContent();
   
