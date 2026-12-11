/* Vista previa local. Sin acceso a red ni almacenamiento remoto. */
(() => {
"use strict";
function describe(p,type,format) {
  const original=p.originalBytes, main=p.finalBytes, thumb=p.thumb.size, total=p.totalBytes;
  if(![original,main,thumb,total].every(n=>Number.isSafeInteger(n)&&n>0)||total!==main+thumb)throw Error("Tamaños de archivo inválidos.");
  const saving=(original-total)*100/original;
  return {kind:type==="image"?"Fotografía":"Video",original:format(original),main:format(main),thumb:format(thumb),total:format(total),change:saving>=0?`${saving.toFixed(1)} % menos que el original`:`${(-saving).toFixed(1)} % más que el original`,note:type==="video"?(p.optimized?"Video preparado; comprobá que se escucha correctamente.":"Video original sin compresión; se añade una portada."):"La foto y la miniatura se guardarán juntas."};
}
async function confirmPrepared(p,type) {
  const d=describe(p,type,LUMedia.sizeText);
  const dialog=document.createElement("dialog");dialog.className="modal";
  dialog.setAttribute("aria-label","Vista previa del archivo");
  const root=document.createElement("div");root.className="modal-card";
  const title=document.createElement("h2");title.textContent="Vista previa antes de subir";root.append(title);
  const stats=document.createElement("p");stats.textContent=`${d.kind}: original ${d.original}; archivo ${d.main}; miniatura ${d.thumb}; total ${d.total}. ${d.change}. ${d.note}`;root.append(stats);
  const urls=[];const urlFor=f=>{const u=URL.createObjectURL(f);urls.push(u);return u};
  const buttons=document.createElement("div");buttons.className="modal-actions";
  const cancel=document.createElement("button");cancel.type="button";cancel.className="btn ghost";cancel.textContent="Volver sin subir";
  const accept=document.createElement("button");accept.type="button";accept.className="btn primary";accept.textContent="Confirmar y subir";
  buttons.append(cancel,accept);
  try{
    const media=document.createElement(type==="video"?"video":"img");
    media.src=urlFor(p.file);media.style.maxWidth="100%";media.style.maxHeight="35vh";media.style.objectFit="contain";
    if(type==="video"){media.controls=true;media.playsInline=true;media.preload="metadata"}else{media.alt="Vista previa de la fotografía preparada"}
    const caption=document.createElement("p");caption.textContent="Miniatura o portada:";
    const thumb=document.createElement("img");thumb.src=urlFor(p.thumb);thumb.alt="Vista previa de la miniatura";thumb.style.maxWidth="160px";thumb.style.maxHeight="18vh";thumb.style.objectFit="contain";
    root.append(media,caption,thumb,buttons);dialog.append(root);document.body.append(dialog);
    return await new Promise((resolve,reject)=>{
      let settled=false;
      const finish=answer=>{if(settled)return;settled=true;resolve(answer)};
      cancel.addEventListener("click",()=>{finish(false);dialog.close()});
      accept.addEventListener("click",()=>{finish(true);dialog.close()});
      dialog.addEventListener("cancel",e=>{e.preventDefault();finish(false);dialog.close()});
      dialog.addEventListener("close",()=>finish(false));
      try{dialog.showModal();cancel.focus()}catch(e){reject(e)}
    });
  }finally{dialog.querySelector("video")?.pause();dialog.remove();urls.forEach(u=>URL.revokeObjectURL(u))}
}
window.LUPreview=Object.freeze({describe,confirmPrepared});
})();
