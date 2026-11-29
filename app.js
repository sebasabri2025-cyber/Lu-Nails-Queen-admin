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

function escapeHtmlPublic(value = "") {
  return String(value).replace(/[&<>'"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", "'": "&#39;", '"': "&quot;" }[c]));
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

                     
