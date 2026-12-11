(() => {
  "use strict";
  const configured = window.LU_SUPABASE_READY;
  const $ = (s) => document.querySelector(s);
  const $$ = (s) => [...document.querySelectorAll(s)];
  let db = null, currentUser = null;
  let gallery = [], categories = [], services = [], studio = [], reviews = [], profiles = [];
  let reviewFilter = "all";

  const setStatus = (el, msg, type = "") => { if (!el) return; el.textContent = msg || ""; el.className = `status${type ? ` ${type}` : ""}`; };
  const esc = (v = "") => String(v).replace(/[&<>'"]/g, c => ({"&":"&amp;","<":"&lt;",">":"&gt;","'":"&#39;",'"':"&quot;"}[c]));
  const slug = (v = "") => String(v).normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().replace(/[^a-z0-9]+/g,"-").replace(/^-+|-+$/g,"");
  const seoName = (title, ext) => `${slug(title) || "lu-nails-queen"}-necochea-${crypto.randomUUID().slice(0,8)}.${ext}`;
  const extOf = (file) => (file.name.split(".").pop() || (file.type.includes("video") ? "mp4" : "jpg")).toLowerCase();

  if (configured) db = window.supabase.createClient(window.LU_SUPABASE_CONFIG.url, window.LU_SUPABASE_CONFIG.anonKey);

  function showLogin(){ $("#admin-view").classList.add("hidden"); $("#login-view").classList.remove("hidden"); }
  function showAdmin(){ $("#login-view").classList.add("hidden"); $("#admin-view").classList.remove("hidden"); }

  async function requireAdmin(){
    if(!db){ showLogin(); setStatus($("#login-status"),"Falta configurar Supabase.","error"); return; }
    const {data,error}=await db.auth.getUser();
    if(error || !data.user){ showLogin(); return; }
    const {data:profile}=await db.from("profiles").select("role").eq("id",data.user.id).maybeSingle();
    if(!profile || profile.role !== "admin") { await db.auth.signOut(); showLogin(); setStatus($("#login-status"),"Este usuario no tiene permiso de administrador.","error"); return; }
    currentUser=data.user; showAdmin(); await loadAll();
  }

  async function loadAll(){
    await Promise.all([loadCategories(),loadGallery(),loadServices(),loadStudio(),loadReviews(),loadProfiles(),loadSettings()]);
  }

  async function loadCategories(){
    const {data,error}=await db.from("gallery_categories").select("*").order("sort_order",{ascending:true}).order("name");
    if(error) return setStatus($("#global-status"),`Categorías: ${error.message}`,"error");
    categories=data||[]; renderCategories(); fillCategorySelect();
  }
  function fillCategorySelect(){
    const s=$("#gallery-cat"); s.innerHTML=categories.map(c=>`<option value="${esc(c.id)}">${esc(c.name)}</option>`).join("");
  }
  function renderCategories(){
    const el=$("#category-list");
    el.innerHTML=categories.length?categories.map((c,i)=>`<div class="category-row"><span class="pill">${esc(c.name)}</span><div class="card-actions"><button class="btn ghost small" data-cat-up="${c.id}" ${i===0?'disabled':''}>↑</button><button class="btn ghost small" data-cat-down="${c.id}" ${i===categories.length-1?'disabled':''}>↓</button><button class="btn ghost small" data-cat-edit="${c.id}">Editar</button><button class="btn danger small" data-cat-delete="${c.id}">Eliminar</button></div></div>`).join(""):`<div class="review-empty">Todavía no hay categorías.</div>`;
  }
  async function reorder(table, arr, id, direction){
    const i=arr.findIndex(x=>x.id===id), j=i+direction; if(i<0||j<0||j>=arr.length)return;
    const a=arr[i],b=arr[j];
    await db.from(table).update({sort_order:b.sort_order,updated_at:new Date().toISOString()}).eq("id",a.id);
    await db.from(table).update({sort_order:a.sort_order,updated_at:new Date().toISOString()}).eq("id",b.id);
    await (table==="gallery_categories"?loadCategories():table==="gallery_items"?loadGallery():table==="services"?loadServices():loadStudio());
  }

  async function loadGallery(){
    const {data,error}=await db.from("gallery_items").select("*,gallery_categories(name)").order("sort_order",{ascending:true}).order("created_at",{ascending:false});
    if(error)return setStatus($("#global-status"),`Galería: ${error.message}`,"error"); gallery=data||[]; renderGallery();
  }
  function renderGallery(){
    const el=$("#gallery-list");
    if(!gallery.length){el.innerHTML=`<div class="review-empty">Todavía no hay contenido. Lucía puede empezar a cargarlo.</div>`;return;}
    el.innerHTML=gallery.map((x,i)=>{const media=x.type==="video"&&!x.thumb_url?`<video src="${esc(x.public_url||"")}" muted preload="metadata"></video>`:`<img src="${esc(x.thumb_url||x.public_url||"")}" alt="${esc(x.alt||x.title)}" loading="lazy">`;return `<article class="gallery-card"><div class="gallery-thumb">${media}</div><div class="gallery-info"><span class="pill">${esc(x.gallery_categories?.name||x.cat)}</span><h3>${esc(x.title)}</h3><p>${esc(x.desc)}</p><p><small>${x.published?'Publicado':'Oculto'}</small></p></div><div class="card-actions"><button class="btn ghost small" data-gallery-up="${x.id}" ${i===0?'disabled':''}>↑</button><button class="btn ghost small" data-gallery-down="${x.id}" ${i===gallery.length-1?'disabled':''}>↓</button><button class="btn ghost small" data-gallery-edit="${x.id}">Editar</button><button class="btn ghost small" data-gallery-toggle="${x.id}">${x.published?'Ocultar':'Publicar'}</button><button class="btn danger small" data-gallery-delete="${x.id}">Eliminar</button></div></article>`}).join("");
  }

  async function upload(bucket,file,title){
    const extension=({"image/jpeg":"jpg","image/png":"png","image/webp":"webp","video/mp4":"mp4","video/webm":"webm"})[file.type]||extOf(file);
    const path=`${new Date().getFullYear()}/${seoName(title,extension)}`;
    const {error}=await db.storage.from(bucket).upload(path,file,{upsert:false,contentType:file.type||undefined});
    if(error)throw error; const {data}=db.storage.from(bucket).getPublicUrl(path); return {path,url:data.publicUrl};
  }

  // Preserve both old and newly uploaded files until a separate, verified cleanup.
  // A network failure can occur after the database has already committed.
  async function saveMedia({form,status,bucket,table,items,id,file,payload,refresh,label}) {
    if(form.dataset.saving==="true")return;
    form.dataset.saving="true";
    const controls=[...form.querySelectorAll("button,input,select,textarea")].map(el=>[el,el.disabled]);
    controls.forEach(([el])=>el.disabled=true);
    let uploadAttempted=false, summary="";
    try {
      const old=id?items.find(x=>x.id===id):null;
      if(id&&!old)throw new Error("El contenido cambió. Cerrá y actualizá la lista.");
      if(!file&&(!old||payload.type!==old.type))throw new Error("Elegí un archivo para el tipo de contenido.");
      if(!payload.title)throw new Error("Escribí un título.");
      if(file){
        setStatus(status,"Preparando archivo en este dispositivo…");
        const p=await window.LUVariants.prepare(file,payload.type);
        summary=payload.type==="image"?"Foto: "+window.LUMedia.sizeText(p.originalBytes)+" → "+window.LUMedia.sizeText(p.finalBytes):"Video original (sin compresión): "+window.LUMedia.sizeText(p.finalBytes);
        summary+=" + miniatura/portada "+window.LUMedia.sizeText(p.thumb.size)+" (total "+window.LUMedia.sizeText(p.totalBytes)+").";
        setStatus(status,"Archivo preparado. Confirmá la vista previa.");
        if(!await window.LUPreview.confirmPrepared(p,payload.type)){
          setStatus(status,"Preparación descartada. No se subió ningún archivo.");return;
        }
        setStatus(status,summary+" Subiendo…");
        uploadAttempted=true;
        const u=await upload(bucket,p.file,payload.title);
        const t=await upload(bucket,p.thumb,payload.title+"-miniatura");
        payload.storage_path=u.path;payload.public_url=u.url;payload.thumb_path=t.path;payload.thumb_url=t.url;
      }
      let q;
      if(id){
        q=db.from(table).update(payload).eq("id",id);
        q=old.updated_at==null?q.is("updated_at",null):q.eq("updated_at",old.updated_at);
      }else{
        q=db.from(table).insert({...payload,published:true,sort_order:items.length});
      }
      const r=await q.select("id").single();
      if(r.error||!r.data?.id)throw new Error(r.error?.message||"No se confirmó el guardado. Actualizá antes de reintentar.");
      form.closest("dialog").close();
      await refresh();
      setStatus($("#global-status"),label+" actualizado."+ (summary?" "+summary:""),"ok");
    } catch(err) {
      setStatus(status,(err?.message||"No se pudo guardar.")+(uploadAttempted?" No se borró el archivo anterior; verificá la lista antes de reintentar.":""),"error");
    } finally {
      controls.forEach(([el,disabled])=>el.disabled=disabled);
      delete form.dataset.saving;
    }
  }
  for(const name of ["gallery","studio"]){
    const dialog=$("#"+name+"-dialog");
    dialog.addEventListener("cancel",e=>{if($("#"+name+"-form").dataset.saving==="true")e.preventDefault();});
  }

  function openGallery(item=null){
    $("#gallery-dialog-title").textContent=item?"Editar contenido":"Nuevo contenido";
    $("#gallery-id").value=item?.id||""; $("#gallery-type").value=item?.type||"image"; fillCategorySelect(); $("#gallery-cat").value=item?.category_id||categories[0]?.id||"";
    $("#gallery-tag").value=item?.tag||""; $("#gallery-title").value=item?.title||""; $("#gallery-desc").value=item?.desc||""; $("#gallery-alt").value=item?.alt||autoAlt(item?.title||""); $("#gallery-file").value="";
    $("#gallery-file-help").textContent=item?"Dejalo vacío para conservar el archivo actual.":"Elegí una imagen o video."; $("#gallery-dialog").showModal();
  }
  const autoAlt=t=>t?`${t} en uñas en Necochea`:"";
  $("#gallery-title").addEventListener("input",()=>{if(!$("#gallery-id").value||!$("#gallery-alt").value)$("#gallery-alt").value=autoAlt($("#gallery-title").value.trim())});
  $("#gallery-form").addEventListener("submit",async e=>{
    e.preventDefault();
    const id=$("#gallery-id").value,file=$("#gallery-file").files[0],cat=categories.find(c=>c.id===$("#gallery-cat").value);
    if(!cat){setStatus($("#gallery-status"),"Elegí una categoría válida.","error");return;}
    const payload={type:$("#gallery-type").value,category_id:cat.id,cat:cat.name,tag:$("#gallery-tag").value.trim(),title:$("#gallery-title").value.trim(),desc:$("#gallery-desc").value.trim(),alt:autoAlt($("#gallery-title").value.trim()),updated_at:new Date().toISOString()};
    await saveMedia({form:e.currentTarget,status:$("#gallery-status"),bucket:"gallery",table:"gallery_items",items:gallery,id,file,payload,refresh:loadGallery,label:"Galería"});
  });

  async function loadServices(){const {data,error}=await db.from("services").select("*").order("sort_order").order("created_at");if(error)return setStatus($("#global-status"),`Servicios: ${error.message}`,"error");services=data||[];renderServices()}
  function renderServices(){const el=$("#services-list");el.innerHTML=services.length?services.map((s,i)=>`<article class="service-admin-card"><div><span class="pill">${esc(s.short_label||'Servicio')}</span><h3>${esc(s.name)}</h3><p>${esc(s.description)}</p><strong>${esc(s.price_text||formatPrice(s.price,s.currency))}</strong><p><small>${s.published?'Publicado':'Oculto'}</small></p></div><div class="card-actions"><button class="btn ghost small" data-service-up="${s.id}" ${i===0?'disabled':''}>↑</button><button class="btn ghost small" data-service-down="${s.id}" ${i===services.length-1?'disabled':''}>↓</button><button class="btn ghost small" data-service-edit="${s.id}">Editar</button><button class="btn ghost small" data-service-toggle="${s.id}">${s.published?'Ocultar':'Publicar'}</button><button class="btn danger small" data-service-delete="${s.id}">Eliminar</button></div></article>`).join(""):`<div class="review-empty">No hay servicios cargados.</div>`}
  function formatPrice(n,c="ARS"){if(n==null)return"Consultar";return new Intl.NumberFormat('es-AR',{style:'currency',currency:c,maximumFractionDigits:0}).format(n)}
  function openService(s=null){$("#service-dialog-title").textContent=s?"Editar servicio":"Nuevo servicio";$("#service-id").value=s?.id||"";$("#service-name").value=s?.name||"";$("#service-label").value=s?.short_label||"";$("#service-desc").value=s?.description||"";$("#service-price").value=s?.price??"";$("#service-price-text").value=s?.price_text||"";$("#service-published").value=String(s?.published??true);$("#service-dialog").showModal()}
  $("#service-form").addEventListener("submit",async e=>{e.preventDefault();const st=$("#service-status"),id=$("#service-id").value;try{const payload={name:$("#service-name").value.trim(),short_label:$("#service-label").value.trim(),description:$("#service-desc").value.trim(),price:$("#service-price").value?Number($("#service-price").value):null,price_text:$("#service-price-text").value.trim()||null,published:$("#service-published").value==='true',updated_at:new Date().toISOString()};const r=id?await db.from("services").update(payload).eq("id",id):await db.from("services").insert({...payload,sort_order:services.length});if(r.error)throw r.error;$("#service-dialog").close();await loadServices();setStatus($("#global-status"),"Servicios actualizados.","ok")}catch(err){setStatus(st,err.message,"error")}});

  async function loadStudio(){const {data,error}=await db.from("studio_items").select("*").order("sort_order").order("created_at");if(error)return setStatus($("#global-status"),`Estudio: ${error.message}`,"error");studio=data||[];renderStudio()}
  function renderStudio(){const el=$("#studio-list");el.innerHTML=studio.length?studio.map((x,i)=>{const media=x.type==='video'&&!x.thumb_url?`<video src="${esc(x.public_url||'')}" muted preload="metadata"></video>`:`<img src="${esc(x.thumb_url||x.public_url||'')}" alt="${esc(x.alt||x.title)}" loading="lazy">`;return `<article class="gallery-card"><div class="gallery-thumb">${media}</div><div class="gallery-info"><span class="pill">${esc(x.type)}</span><h3>${esc(x.title)}</h3><p>${esc(x.description)}</p><p><small>${x.published?'Publicado':'Oculto'}</small></p></div><div class="card-actions"><button class="btn ghost small" data-studio-up="${x.id}" ${i===0?'disabled':''}>↑</button><button class="btn ghost small" data-studio-down="${x.id}" ${i===studio.length-1?'disabled':''}>↓</button><button class="btn ghost small" data-studio-edit="${x.id}">Editar</button><button class="btn ghost small" data-studio-toggle="${x.id}">${x.published?'Ocultar':'Publicar'}</button><button class="btn danger small" data-studio-delete="${x.id}">Eliminar</button></div></article>`}).join(""):`<div class="review-empty">No hay contenido del Estudio.</div>`}
  function openStudio(x=null){$("#studio-dialog-title").textContent=x?"Editar contenido":"Nuevo contenido";$("#studio-id").value=x?.id||"";$("#studio-type").value=x?.type||"image";$("#studio-item-title").value=x?.title||"";$("#studio-item-desc").value=x?.description||"";$("#studio-item-alt").value=x?.alt||autoAlt(x?.title||"");$("#studio-file").value="";$("#studio-dialog").showModal()}
  $("#studio-item-title").addEventListener("input",()=>$("#studio-item-alt").value=autoAlt($("#studio-item-title").value.trim()));
  $("#studio-form").addEventListener("submit",async e=>{
    e.preventDefault();
    const id=$("#studio-id").value,file=$("#studio-file").files[0];
    const payload={type:$("#studio-type").value,title:$("#studio-item-title").value.trim(),description:$("#studio-item-desc").value.trim(),alt:autoAlt($("#studio-item-title").value.trim()),updated_at:new Date().toISOString()};
    await saveMedia({form:e.currentTarget,status:$("#studio-status"),bucket:"studio",table:"studio_items",items:studio,id,file,payload,refresh:loadStudio,label:"Estudio"});
  });

  async function loadSettings(){const {data,error}=await db.from("site_settings").select("key,value");if(error)return setStatus($("#global-status"),`Configuración: ${error.message}`,"error");const m=Object.fromEntries((data||[]).map(x=>[x.key,x.value]));const c=m.contact||{},h=m.hours||{},a=m.announcement||{},p=m.promotion||{},s=m.studio||{};$("#set-whatsapp").value=c.whatsapp||"";$("#set-instagram").value=c.instagram||"";Object.keys(h).forEach(k=>{const el=$("#set-${k}");if(el)el.value=h[k]||""});$("#set-announcement-enabled").value=String(Boolean(a.enabled));$("#set-announcement-text").value=a.text||"";$("#set-promotion-enabled").value=String(Boolean(p.enabled));$("#set-promotion-title").value=p.title||"";$("#set-promotion-text").value=p.text||"";$("#set-promotion-until").value=p.until||"";$("#studio-title").value=s.title||"";$("#studio-address").value=s.address||"";$("#studio-text").value=s.text||""}
  async function saveSetting(key,value){const r=await db.from("site_settings").upsert({key,value,updated_at:new Date().toISOString()});if(r.error)throw r.error}
  $("#business-settings-form").addEventListener("submit",async e=>{e.preventDefault();try{await saveSetting('contact',{whatsapp:$("#set-whatsapp").value.trim(),instagram:$("#set-instagram").value.trim(),address:$("#studio-address").value.trim()});await saveSetting('hours',Object.fromEntries(['monday','tuesday','wednesday','thursday','friday','saturday','sunday'].map(k=>[k,$(`#set-${k}`).value.trim()])));await saveSetting('announcement',{enabled:$("#set-announcement-enabled").value==='true',text:$("#set-announcement-text").value.trim()});await saveSetting('promotion',{enabled:$("#set-promotion-enabled").value==='true',title:$("#set-promotion-title").value.trim(),text:$("#set-promotion-text").value.trim(),until:$("#set-promotion-until").value});setStatus($("#business-settings-status"),"Configuración guardada.","ok")}catch(err){setStatus($("#business-settings-status"),err.message,"error")}});
  $("#studio-settings-form").addEventListener("submit",async e=>{e.preventDefault();try{await saveSetting('studio',{title:$("#studio-title").value.trim(),text:$("#studio-text").value.trim(),address:$("#studio-address").value.trim()});setStatus($("#studio-settings-status"),"Presentación guardada.","ok")}catch(err){setStatus($("#studio-settings-status"),err.message,"error")}});

  async function loadReviews(){const {data,error}=await db.from("reviews").select("*").order("created_at",{ascending:false});if(error)return setStatus($("#global-status"),`Reseñas: ${error.message}`,"error");reviews=data||[];renderReviews()}
  function renderReviews(){const list=reviews.filter(r=>reviewFilter==='all'||r.status===reviewFilter),el=$("#reviews-list");el.innerHTML=list.length?list.map(r=>`<article class="review-card"><div class="review-top"><div><h3>${esc(r.name)}</h3><div class="stars">${'★'.repeat(r.rating)}${'☆'.repeat(5-r.rating)}</div></div><span class="review-status">${esc(r.status)}</span></div><p>${esc(r.comment)}</p><div class="card-actions"><button class="btn ghost small" data-review-edit="${r.id}">Editar</button>${r.status!=='approved'?`<button class="btn primary small" data-review-approve="${r.id}">Publicar</button>`:''}<button class="btn danger small" data-review-delete="${r.id}">Eliminar</button></div></article>`).join(""):`<div class="review-empty">No hay reseñas en este estado.</div>`}
  function openReview(r){$("#review-id").value=r.id;$("#review-name").value=r.name;$("#review-rating").value=r.rating;$("#review-comment").value=r.comment;$("#review-status-select").value=r.status;$("#review-dialog").showModal()}
  $("#review-form").addEventListener("submit",async e=>{e.preventDefault();const r=await db.from("reviews").update({name:$("#review-name").value.trim(),rating:Number($("#review-rating").value),comment:$("#review-comment").value.trim(),status:$("#review-status-select").value,updated_at:new Date().toISOString()}).eq("id",$("#review-id").value);if(r.error)return setStatus($("#review-status"),r.error.message,"error");$("#review-dialog").close();await loadReviews()});

  async function loadProfiles(){const {data,error}=await db.from("profiles").select("id,full_name,email,role,created_at").order("created_at");if(error)return setStatus($("#global-status"),`Usuarios: ${error.message}`,"error");profiles=data||[];$("#users-list").innerHTML=profiles.length?profiles.map(p=>`<article class="user-card"><div class="review-top"><div><h3>${esc(p.full_name||'Sin nombre')}</h3><p>${esc(p.email||'')}</p></div><span class="pill">${esc(p.role)}</span></div><div class="card-actions"><select data-role-user="${p.id}"><option value="editor" ${p.role==='editor'?'selected':''}>Editor</option><option value="admin" ${p.role==='admin'?'selected':''}>Administrador</option></select><button class="btn ghost small" data-save-role="${p.id}">Guardar</button></div></article>`).join(""):`<div class="review-empty">No hay usuarios.</div>`}

  $("#login-form").addEventListener("submit",async e=>{e.preventDefault();setStatus($("#login-status"),"Ingresando…");if(!db)return;const r=await db.auth.signInWithPassword({email:$("#login-email").value.trim(),password:$("#login-password").value});if(r.error)return setStatus($("#login-status"),r.error.message,"error");await requireAdmin()});
  $("#logout-btn").addEventListener("click",async()=>{await db?.auth.signOut();currentUser=null;showLogin()});
  $$(".admin-tab").forEach(b=>b.addEventListener("click",()=>{$$(".admin-tab").forEach(x=>x.classList.remove('active'));$$(".admin-section").forEach(x=>x.classList.remove('active'));b.classList.add('active');$("#"+b.dataset.section).classList.add('active')}));
  $$("[data-close-dialog]").forEach(b=>b.addEventListener("click",()=>$("#"+b.dataset.closeDialog).close()));
  $("#new-gallery-btn").addEventListener("click",()=>openGallery());$("#new-category-btn").addEventListener("click",()=>{$("#category-dialog-title").textContent="Nueva categoría";$("#category-id").value="";$("#category-name").value="";$("#category-dialog").showModal()});$("#new-service-btn").addEventListener("click",()=>openService());$("#new-studio-btn").addEventListener("click",()=>openStudio());
  $("#import-studio-btn")?.addEventListener("click", importLegacyStudio);
  async function importLegacyStudio(){
    if(!confirm("Se copiarán las 2 fotos actuales de Estudio a Supabase. Los archivos originales no se borran. ¿Continuar?")) return;
    const files=[
      {file:"lu-nails-queen-manicuria-necochea.jpeg",title:"Lu Nails Queen trabajando en su estudio de manicuría en Necochea",desc:"Espacio de trabajo de Lu Nails Queen en Necochea."},
      {file:"aplicacion-tips-soft-gel.jpeg",title:"Aplicación de tips Soft Gel",desc:"Aplicación de tips Soft Gel en el estudio."}
    ];
    try{for(const item of files){const existing=studio.find(x=>x.title===item.title);if(existing)continue;const response=await fetch(new URL(`fotos/${encodeURIComponent(item.file)}`,document.baseURI));if(!response.ok)throw new Error(`No se pudo leer ${item.file}`);const blob=await response.blob();const file=new File([blob],item.file,{type:blob.type||"image/jpeg"});const u=await upload("studio",file,item.title);const r=await db.from("studio_items").insert({type:"image",title:item.title,description:item.desc,alt:autoAlt(item.title),storage_path:u.path,public_url:u.url,published:true,sort_order:studio.length});if(r.error)throw r.error;await loadStudio();setStatus($("#global-status"),"Fotos actuales del Estudio importadas.","ok")} }catch(err){setStatus($("#global-status"),err.message,"error")}}


  $("#category-form").addEventListener("submit",async e=>{e.preventDefault();const id=$("#category-id").value,name=$("#category-name").value.trim();try{const r=id?await db.from("gallery_categories").update({name,updated_at:new Date().toISOString()}).eq("id",id):await db.from("gallery_categories").insert({name,sort_order:categories.length});if(r.error)throw r.error;$("#category-dialog").close();await loadCategories();await loadGallery();setStatus($("#global-status"),"Categorías actualizadas.","ok")}catch(err){setStatus($("#category-status"),err.message,"error")}});
  $("#category-list").addEventListener("click",async e=>{const up=e.target.closest('[data-cat-up]'),down=e.target.closest('[data-cat-down]'),edit=e.target.closest('[data-cat-edit]'),del=e.target.closest('[data-cat-delete]');if(up)return reorder('gallery_categories',categories,up.dataset.catUp,-1);if(down)return reorder('gallery_categories',categories,down.dataset.catDown,1);if(edit){const c=categories.find(x=>x.id===edit.dataset.catEdit);$("#category-dialog-title").textContent="Editar categoría";$("#category-id").value=c.id;$("#category-name").value=c.name;$("#category-dialog").showModal()}if(del){const id=del.dataset.catDelete;const used=gallery.some(x=>x.category_id===id);if(used)return setStatus($("#global-status"),"No se puede eliminar: la categoría tiene contenido asociado. Reasigná ese contenido primero.","error");if(!confirm('¿Eliminar esta categoría?'))return;const r=await db.from('gallery_categories').delete().eq('id',id);if(r.error)return setStatus($("#global-status"),r.error.message,'error');await loadCategories()}});
  $("#gallery-list").addEventListener("click",async e=>{const up=e.target.closest('[data-gallery-up]'),down=e.target.closest('[data-gallery-down]'),edit=e.target.closest('[data-gallery-edit]'),toggle=e.target.closest('[data-gallery-toggle]'),del=e.target.closest('[data-gallery-delete]');if(up)return reorder('gallery_items',gallery,up.dataset.galleryUp,-1);if(down)return reorder('gallery_items',gallery,down.dataset.galleryDown,1);if(edit)return openGallery(gallery.find(x=>x.id===edit.dataset.galleryEdit));if(toggle){const x=gallery.find(i=>i.id===toggle.dataset.galleryToggle);const r=await db.from('gallery_items').update({published:!x.published,updated_at:new Date().toISOString()}).eq('id',x.id);if(r.error)return setStatus($("#global-status"),r.error.message,'error');await loadGallery()}if(del){if(!confirm('¿Eliminar este contenido?'))return;const x=gallery.find(i=>i.id===del.dataset.galleryDelete);if(x?.storage_path)await db.storage.from('gallery').remove([x.storage_path]);const r=await db.from('gallery_items').delete().eq('id',x.id);if(r.error)return setStatus($("#global-status"),r.error.message,'error');await loadGallery()}});
  $("#services-list").addEventListener("click",async e=>{const up=e.target.closest('[data-service-up]'),down=e.target.closest('[data-service-down]'),edit=e.target.closest('[data-service-edit]'),toggle=e.target.closest('[data-service-toggle]'),del=e.target.closest('[data-service-delete]');if(up)return reorder('services',services,up.dataset.serviceUp,-1);if(down)return reorder('services',services,down.dataset.serviceDown,1);if(edit)return openService(services.find(x=>x.id===edit.dataset.serviceEdit));if(toggle){const x=services.find(i=>i.id===toggle.dataset.serviceToggle);const r=await db.from('services').update({published:!x.published,updated_at:new Date().toISOString()}).eq('id',x.id);if(r.error)return setStatus($("#global-status"),r.error.message,'error');await loadServices()}if(del){if(!confirm('¿Eliminar este servicio?'))return;const r=await db.from('services').delete().eq('id',del.dataset.serviceDelete);if(r.error)return setStatus($("#global-status"),r.error.message,'error');await loadServices()}});
  $("#studio-list").addEventListener("click",async e=>{const up=e.target.closest('[data-studio-up]'),down=e.target.closest('[data-studio-down]'),edit=e.target.closest('[data-studio-edit]'),toggle=e.target.closest('[data-studio-toggle]'),del=e.target.closest('[data-studio-delete]');if(up)return reorder('studio_items',studio,up.dataset.studioUp,-1);if(down)return reorder('studio_items',studio,down.dataset.studioDown,1);if(edit)return openStudio(studio.find(x=>x.id===edit.dataset.studioEdit));if(toggle){const x=studio.find(i=>i.id===toggle.dataset.studioToggle);const r=await db.from('studio_items').update({published:!x.published,updated_at:new Date().toISOString()}).eq('id',x.id);if(r.error)return setStatus($("#global-status"),r.error.message,'error');await loadStudio()}if(del){if(!confirm('¿Eliminar este contenido del Estudio?'))return;const x=studio.find(i=>i.id===del.dataset.studioDelete);if(x?.storage_path)await db.storage.from('studio').remove([x.storage_path]);const r=await db.from('studio_items').delete().eq('id',x.id);if(r.error)return setStatus($("#global-status"),r.error.message,'error');await loadStudio()}});
  $$("[data-review-filter]").forEach(b=>b.addEventListener('click',()=>{reviewFilter=b.dataset.reviewFilter;$$('[data-review-filter]').forEach(x=>x.classList.remove('active'));b.classList.add('active');renderReviews()}));
  $("#reviews-list").addEventListener("click",async e=>{const edit=e.target.closest('[data-review-edit]'),ap=e.target.closest('[data-review-approve]'),del=e.target.closest('[data-review-delete]');if(edit)return openReview(reviews.find(r=>r.id===edit.dataset.reviewEdit));if(ap){const r=await db.from('reviews').update({status:'approved',updated_at:new Date().toISOString()}).eq('id',ap.dataset.reviewApprove);if(r.error)return setStatus($("#global-status"),r.error.message,'error');await loadReviews()}if(del){if(!confirm('¿Eliminar esta reseña?'))return;const r=await db.from('reviews').delete().eq('id',del.dataset.reviewDelete);if(r.error)return setStatus($("#global-status"),r.error.message,'error');await loadReviews()}});
  $("#new-user-form").addEventListener("submit",async e=>{e.preventDefault();const st=$("#user-create-status");const secondary=window.supabase.createClient(window.LU_SUPABASE_CONFIG.url,window.LU_SUPABASE_CONFIG.anonKey,{auth:{persistSession:false,storageKey:'lu-nails-user-creation'}});const r=await secondary.auth.signUp({email:$("#new-user-email").value.trim(),password:$("#new-user-password").value,options:{data:{full_name:$("#new-user-name").value.trim()}}});if(r.error)return setStatus(st,r.error.message,'error');$("#new-user-form").reset();setStatus(st,'Usuario creado. Si está activa la confirmación por email, deberá confirmar su correo.','ok');await loadProfiles()});
  $("#users-list").addEventListener("click",async e=>{const b=e.target.closest('[data-save-role]');if(!b)return;const id=b.dataset.saveRole,role=$(`[data-role-user="${CSS.escape(id)}"]`).value;if(id===currentUser?.id&&role!=='admin')return setStatus($("#global-status"),'No podés quitarte tu propio permiso de administrador desde acá.','error');const r=await db.from('profiles').update({role,updated_at:new Date().toISOString()}).eq('id',id);if(r.error)return setStatus($("#global-status"),r.error.message,'error');await loadProfiles()});

  db?.auth.onAuthStateChange(() => {});
  requireAdmin();
})();
