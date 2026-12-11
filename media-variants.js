/* Local variants: no network, no writes. */
(() => {
  "use strict";
  async function thumbnail(source,width,height) {
    const [w,h]=LUMedia.dimensions(width,height,480);
    const c=document.createElement("canvas");c.width=w;c.height=h;
    try {
      const ctx=c.getContext("2d");if(!ctx)throw Error("No se pudo crear la miniatura.");
      ctx.drawImage(source,0,0,w,h);
      const b=await new Promise(resolve=>c.toBlob(resolve,"image/webp",0.72));
      if(!b||b.type!=="image/webp"||!b.size||b.size>512*1024)throw Error("Miniatura WebP inválida.");
      return new File([b],"miniatura.webp",{type:b.type});
    }finally{c.width=0;c.height=0;}
  }
  async function poster(file) {
    const video=document.createElement("video");const url=URL.createObjectURL(file);
    video.muted=true;video.playsInline=true;video.preload="auto";
    try {
      await new Promise((resolve,reject)=>{
        const done=(err)=>{clearTimeout(timer);video.removeEventListener("loadeddata",ready);video.removeEventListener("error",failed);err?reject(err):resolve();};
        const ready=()=>done();const failed=()=>done(Error("No se pudo decodificar el video."));
        const timer=setTimeout(()=>done(Error("El video tardó demasiado en abrir.")),15000);
        video.addEventListener("loadeddata",ready);video.addEventListener("error",failed);video.src=url;video.load();
      });
      if(!Number.isFinite(video.duration)||video.duration<=0)throw Error("Duración de video inválida.");
      return await thumbnail(video,video.videoWidth,video.videoHeight);
    }finally{video.pause();video.removeAttribute("src");video.load();URL.revokeObjectURL(url);}
  }
  async function prepare(file,type) {
    const p=await LUMedia.prepare(file,type);let thumb;
    if(type==="image"){
      const b=await createImageBitmap(p.file,{imageOrientation:"from-image"});
      try{thumb=await thumbnail(b,b.width,b.height);}finally{b.close();}
    }else{thumb=await poster(p.file);}
    return {...p,thumb,totalBytes:p.finalBytes+thumb.size};
  }
  window.LUVariants=Object.freeze({prepare,thumbnail,poster});
})();
