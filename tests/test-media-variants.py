"""Synthetic Chromium checks. Requires Python Playwright, Chromium and ffmpeg."""
from pathlib import Path
import base64, os, subprocess, tempfile
from playwright.sync_api import sync_playwright
ROOT = Path(__file__).resolve().parents[1]
with tempfile.TemporaryDirectory() as tmp:
    video = Path(tmp) / "fixture.webm"
    subprocess.run(["ffmpeg","-hide_banner","-loglevel","error","-f","lavfi","-i","testsrc2=size=640x360:rate=10","-t","1","-c:v","libvpx-vp9","-pix_fmt","yuv420p","-y",str(video)],check=True)
    with sync_playwright() as p:
        b=p.chromium.launch(executable_path=os.environ.get("CHROMIUM_PATH") or None,args=["--no-sandbox"])
        page=b.new_page()
        page.goto("about:blank")
        for f in ("media-optimize.js","media-variants.js"):
            page.add_script_tag(path=str(ROOT/f))
        print(page.evaluate("""async()=>{const c=document.createElement('canvas');c.width=2200;c.height=1400;const ctx=c.getContext('2d');let d=ctx.createImageData(c.width,c.height);let seed=7;for(let i=0;i<d.data.length;i+=4){seed=(seed*1664525+1013904223)>>>0;d.data[i]=seed>>>24;d.data[i+1]=seed>>>16;d.data[i+2]=seed>>>8;d.data[i+3]=255}ctx.putImageData(d,0,0);const blob=await new Promise(r=>c.toBlob(r,'image/png'));const f=new File([blob],'photo.png',{type:'image/png'});const r=await LUVariants.prepare(f,'image');const a=await createImageBitmap(r.file),t=await createImageBitmap(r.thumb);if(a.width!==1600||a.height!==1018||t.width!==480||t.height!==305||r.totalBytes>=f.size)throw Error('photo');return {original:f.size,main:r.file.size,thumbnail:r.thumb.size,dimensions:[a.width,a.height,t.width,t.height]}}"""))
        v=base64.b64encode(video.read_bytes()).decode()
        print(page.evaluate("""async(data)=>{const f=new File([Uint8Array.from(atob(data),c=>c.charCodeAt(0))],'fixture.webm',{type:'video/webm'});const r=await LUVariants.prepare(f,'video');const t=await createImageBitmap(r.thumb);if(r.file!==f||t.width!==480||t.height!==270)throw Error('video');return {video:f.size,poster:r.thumb.size,width:t.width,height:t.height}}""",v))
        print(page.evaluate("""async()=>{const c=document.createElement('canvas');c.width=64;c.height=32;const b=await new Promise(r=>c.toBlob(r,'image/png'));const r=await LUVariants.prepare(new File([b],'tiny.png',{type:'image/png'}),'image');const t=await createImageBitmap(r.thumb);if(t.width!==64||t.height!==32)throw Error('upscale');for(const [type,mime] of [['image','image/png'],['video','video/webm']]){let failed=false;try{await LUVariants.prepare(new File(['bad'],'bad',{type:mime}),type)}catch{failed=true}if(!failed)throw Error('invalid accepted')}return 'small photo and two corrupt files: PASS'}"""))
        b.close()
