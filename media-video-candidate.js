/* Experimental: not loaded by admin.html. Always retains the original. */
(() => {
"use strict";
function selectCandidate(originalBytes,candidateBytes,sourceTracks,outputTracks,verified){
 return verified===true&&Number.isSafeInteger(originalBytes)&&Number.isSafeInteger(candidateBytes)&&candidateBytes>0&&candidateBytes<originalBytes*0.9&&Number.isInteger(sourceTracks)&&sourceTracks>=1&&outputTracks===sourceTracks;
}
async function encodeCandidate(file){
 LUMedia.validate(file,"video");
 const video=document.createElement("video"),canvas=document.createElement("canvas");
 const original={file,optimized:false,reason:"Se conservó el original; compresión experimental no disponible."};
 if(typeof video.captureStream!=="function"||typeof canvas.captureStream!=="function"||typeof MediaRecorder==="undefined"||!MediaRecorder.isTypeSupported("video/webm;codecs=vp8,opus")||document.hidden)return original;
 let url,source,scaled,recorder,frame,timer,watch,visibilityHandler;
 const load=()=>new Promise((resolve,reject)=>{const t=setTimeout(()=>reject(Error("Tiempo de lectura agotado")),12000);video.addEventListener("loadeddata",()=>{clearTimeout(t);resolve()},{once:true});video.addEventListener("error",()=>{clearTimeout(t);reject(Error("Video inválido"))},{once:true})});
 try{
   url=URL.createObjectURL(file);video.muted=true;video.playsInline=true;video.preload="auto";const ready=load();video.src=url;video.load();await ready;
   if(!Number.isFinite(video.duration)||video.duration<=0||video.duration>60)return {...original,reason:"Duración fuera del rango experimental (hasta 60 s)."};
   source=video.captureStream();
   const audio=source.getAudioTracks();
   if(audio.length!==1||audio[0].readyState!=="live")return {...original,reason:"No se pudo comprobar una pista de audio de origen."};
   const [w,h]=LUMedia.dimensions(video.videoWidth,video.videoHeight,1280);const factor=Math.min(1,720/h);
   canvas.width=Math.max(2,Math.floor(w*factor/2)*2);canvas.height=Math.max(2,Math.floor(h*factor/2)*2);
   const ctx=canvas.getContext("2d");if(!ctx)return original;
   ctx.drawImage(video,0,0,canvas.width,canvas.height);
   scaled=canvas.captureStream(24);const combined=new MediaStream([...scaled.getVideoTracks(),...audio]);
   recorder=new MediaRecorder(combined,{mimeType:"video/webm;codecs=vp8,opus",videoBitsPerSecond:1500000,audioBitsPerSecond:96000});
   const chunks=[];let bytes=0;
   const encoded=new Promise((resolve,reject)=>{
     const abort=reason=>{reject(Error(reason));if(recorder.state!=="inactive")recorder.stop()};
     recorder.ondataavailable=e=>{if(e.data.size){bytes+=e.data.size;if(bytes>=file.size){abort("No reduce el peso");return}chunks.push(e.data)}};
     recorder.onerror=()=>abort("Error de codificación");
     recorder.onstop=()=>resolve(new Blob(chunks,{type:"video/webm"}));
     video.addEventListener("ended",()=>{if(recorder.state==="recording")recorder.stop()},{once:true});
     video.addEventListener("error",()=>abort("Error de reproducción"),{once:true});
     visibilityHandler=()=>{if(document.hidden)abort("La pestaña quedó en segundo plano")};document.addEventListener("visibilitychange",visibilityHandler);
     timer=setTimeout(()=>abort("Tiempo de codificación agotado"),(video.duration+15)*1000);
     watch=setInterval(()=>{if(audio[0].readyState!=="live"&&!video.ended)abort("Se perdió la pista de audio")},250);
   });
   // Attach a rejection handler before playback so abort cannot produce an unhandled promise.
   encoded.catch(()=>{});
   const draw=()=>{if(video.ended)return;ctx.drawImage(video,0,0,canvas.width,canvas.height);frame=requestAnimationFrame(draw)};
   recorder.start(500);draw();await video.play();const blob=await encoded;
   if(blob.size===0||blob.size>=file.size*0.9)return {...original,reason:"El ahorro no alcanza el 10 %."};
   // Candidate only; audio presence, duration and audible content need independent verification.
   return {...original,candidate:new File([blob],"video-candidato.webm",{type:"video/webm"}),candidateWidth:canvas.width,candidateHeight:canvas.height,sourceAudioTracks:audio.length,reason:"Candidato generado; no usar automáticamente hasta validar audio y duración."};
 }catch(e){return {...original,reason:"No se pudo generar un candidato compatible."}}
 finally{clearTimeout(timer);clearInterval(watch);if(visibilityHandler)document.removeEventListener("visibilitychange",visibilityHandler);if(frame)cancelAnimationFrame(frame);if(recorder&&recorder.state!=="inactive")recorder.stop();video.pause();source?.getTracks().forEach(t=>t.stop());scaled?.getTracks().forEach(t=>t.stop());video.removeAttribute("src");video.load();if(url)URL.revokeObjectURL(url);canvas.width=0;canvas.height=0}
}
window.LUVideoCandidate=Object.freeze({selectCandidate,encodeCandidate});
})();
