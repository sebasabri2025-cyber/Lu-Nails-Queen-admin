/* Lu Nails Queen - preparación local de multimedia. No realiza escrituras. */
(() => {
"use strict";
function dimensions(w,h,max=1600){if(!Number.isSafeInteger(w)||!Number.isSafeInteger(h)||w<1||h<1||w*h>40000000)throw new Error("Imagen demasiado grande o inválida (máximo 40 megapíxeles).");const s=Math.min(1,max/Math.max(w,h));return [Math.max(1,Math.round(w*s)),Math.max(1,Math.round(h*s))]}

function validate(file,type){if(!file||!Number.isSafeInteger(file.size)||file.size<=0)throw new Error("Elegí un archivo válido.");if(type==="image"){if(!["image/jpeg","image/png","image/webp"].includes(file.type))throw new Error("Usá una foto JPG, PNG o WebP.");if(file.size>25*1024*1024)throw new Error("La foto supera los 25 MiB.");}else if(type==="video"){if(!["video/mp4","video/webm"].includes(file.type))throw new Error("Usá un video MP4 o WebM.");if(file.size>50*1024*1024)throw new Error("El video supera los 50 MiB.");}else throw new Error("Tipo no admitido.");}

function choose(original,encoded,originalWidth,originalHeight,max=1600){if(!encoded||encoded.type!=="image/webp"||!encoded.size)throw new Error("El navegador no pudo generar WebP. No se subió la foto.");const result=Math.max(originalWidth,originalHeight)<=max&&original.size<=encoded.size?original:encoded;if(result.size>4*1024*1024)throw new Error("La imagen optimizada supera 4 MiB.");return result}

async function prepare(file,type){validate(file,type);if(type==="video")return {file,originalBytes:file.size,finalBytes:file.size,optimized:false};let bitmap;try{bitmap=await createImageBitmap(file,{imageOrientation:"from-image"});const [w,h]=dimensions(bitmap.width,bitmap.height);const canvas=document.createElement("canvas");canvas.width=w;canvas.height=h;try{const ctx=canvas.getContext("2d");if(!ctx)throw new Error("No se pudo preparar la foto.");ctx.drawImage(bitmap,0,0,w,h);const blob=await new Promise(resolve=>canvas.toBlob(resolve,"image/webp",0.82));const chosen=choose(file,blob,bitmap.width,bitmap.height);const output=chosen===file?file:new File([chosen],(file.name.replace(/\.[^.]+$/,"")||"foto")+".webp",{type:"image/webp"});return {file:output,originalBytes:file.size,finalBytes:output.size,optimized:output!==file,width:w,height:h};}finally{canvas.width=0;canvas.height=0;}}finally{bitmap?.close();}}

function sizeText(n){return n<1024?`${n} B`:n<1048576?`${(n/1024).toFixed(1)} KiB`:`${(n/1048576).toFixed(2)} MiB`}
window.LUMedia=Object.freeze({dimensions,validate,choose,prepare,sizeText});
})();
