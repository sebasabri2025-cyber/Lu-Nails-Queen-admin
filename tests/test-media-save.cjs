// Run: node tests/test-media-save.cjs (no network, no DB).
const fs=require("node:fs"),path=require("node:path"),assert=require("node:assert/strict");
const c=fs.readFileSync(path.join(__dirname,"../admin.js"),"utf8");
const fn=c.slice(c.indexOf("  async function saveMedia("),c.indexOf('  for(const name of ["gallery","studio"])'));
const factory=new Function("window","db","upload","setStatus","$",fn+";return saveMedia;");
(async()=>{
 const cases={cancel:["prepare","preview"],"prepare-error":["prepare"],"upload-error":["prepare","preview","upload"],"second-upload-error":["prepare","preview","upload","upload"],"database-error":["prepare","preview","upload","upload","update","eq:id","eq:updated_at","db-result"],"zero-row":["prepare","preview","upload","upload","update","eq:id","eq:updated_at","db-result"],success:["prepare","preview","upload","upload","update","eq:id","eq:updated_at","db-result","close","refresh"],"edit-no-file":["update","eq:id","eq:updated_at","db-result","close","refresh"],"type-mismatch":[],"double-submit":[]};
 for(const [scenario,expected] of Object.entries(cases)){
  const log=[];const control={disabled:false};const form={dataset:{},querySelectorAll:()=>[control],closest:()=>({close:()=>log.push("close")})};
  if(scenario==="double-submit")form.dataset.saving="true";
  const p={file:{},thumb:{size:100},originalBytes:1000,finalBytes:500,totalBytes:600};
  const w={LUVariants:{prepare:async()=>{log.push("prepare");if(scenario==="prepare-error")throw Error("decode");return p}},LUPreview:{confirmPrepared:async()=>{log.push("preview");return scenario!=="cancel"}},LUMedia:{sizeText:String}};
  const q={eq:k=>{log.push("eq:"+k);return q},is:k=>{log.push("is:"+k);return q},select:()=>q,single:async()=>{log.push("db-result");return scenario==="database-error"?{error:{message:"db"}}:scenario==="zero-row"?{data:null}:{data:{id:"x"}}}};
  const db={from:()=>({update:()=>{log.push("update");return q},insert:()=>{log.push("insert");return q}})};
  let uploads=0;const upload=async()=>{log.push("upload");uploads++;if(scenario==="upload-error"||scenario==="second-upload-error"&&uploads===2)throw Error("storage");return {path:"path"+uploads,url:"url"+uploads}};
  const file=["edit-no-file","type-mismatch"].includes(scenario)?null:{};
  const payload={title:"foto",type:scenario==="type-mismatch"?"video":"image"};
  await factory(w,db,upload,()=>{},()=>({}))({form,status:{},bucket:"gallery",table:"gallery_items",items:[{id:"x",type:"image",updated_at:"old"}],id:"x",file,payload,refresh:async()=>log.push("refresh"),label:"Galería"});
  assert.deepEqual(log,expected,scenario);assert.equal(control.disabled,false);
  if(scenario!=="double-submit")assert.equal(form.dataset.saving,undefined);
  if(scenario==="success"){assert.equal(payload.storage_path,"path1");assert.equal(payload.thumb_path,"path2")}
  console.log("OK",scenario);
 }
})().catch(e=>{console.error(e);process.exitCode=1});
