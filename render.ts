import fs from "node:fs/promises";
import path from "node:path";
import os from "node:os";
import {spawn} from "node:child_process";
import {chromium} from "playwright";
import {buildSceneHtml} from "./scene-html.js";
import {saveAsset} from "./assets.js";

function run(bin:string,args:string[]){return new Promise<void>((resolve,reject)=>{const p=spawn(bin,args,{stdio:"pipe"});let err="";p.stderr.on("data",d=>err+=d.toString());p.on("error",reject);p.on("close",c=>c===0?resolve():reject(new Error(`${bin} failed: ${err}`)));});}
export async function renderAnimation(plan:any, voiceUrl?:string, subtitleText="") {
  const duration=Math.max(8,Math.min(90,Number(plan.duration_seconds)||35));
  const fps=24, frames=Math.ceil(duration*fps), temp=await fs.mkdtemp(path.join(os.tmpdir(),"roblox-render-"));
  const html=path.join(temp,"scene.html");await fs.writeFile(html,buildSceneHtml({...plan,duration_seconds:duration}));
  const browser=await chromium.launch({headless:true,args:["--no-sandbox","--use-gl=swiftshader"]});
  try{
    const page=await browser.newPage({viewport:{width:720,height:1280},deviceScaleFactor:1});
    await page.goto("file://"+html,{waitUntil:"load"});
    await page.waitForFunction("window.__READY === true",{timeout:60000});
    for(let i=0;i<frames;i++){
      const t=i/fps;
      await page.evaluate((time:number)=>(window as any).renderAt(time),t);
      await page.screenshot({path:path.join(temp,`frame-${String(i).padStart(6,"0")}.png`)});
    }
  } finally {await browser.close();}
  const out=path.join(temp,"animation.mp4");
  const ffmpeg=process.env.FFMPEG_PATH||"ffmpeg";
  await run(ffmpeg,["-y","-framerate",String(fps),"-i",path.join(temp,"frame-%06d.png"),"-c:v","libx264","-pix_fmt","yuv420p","-vf","scale=720:1280",out]);
  let current=out;
  if(voiceUrl){
    const audio=path.join(temp,"voice.mp3");const r=await fetch(voiceUrl);if(!r.ok)throw new Error("Could not download narration audio.");await fs.writeFile(audio,Buffer.from(await r.arrayBuffer()));
    const mixed=path.join(temp,"mixed.mp4");
    await run(ffmpeg,["-y","-i",current,"-i",audio,"-map","0:v:0","-map","1:a:0","-c:v","copy","-c:a","aac","-shortest",mixed]);current=mixed;
  }
  if(subtitleText.trim()){
    const srt=path.join(temp,"captions.srt");
    const lines=subtitleText.split(/(?<=[.!?])\\s+|\\n/).map((s:string)=>s.trim()).filter(Boolean);
    const stamp=(v:number)=>{const ms=Math.round(v*1000),h=Math.floor(ms/3600000),m=Math.floor(ms%3600000/60000),s=Math.floor(ms%60000/1000),x=ms%1000;return `${String(h).padStart(2,"0")}:${String(m).padStart(2,"0")}:${String(s).padStart(2,"0")},${String(x).padStart(3,"0")}`;};
    await fs.writeFile(srt,lines.map((line:string,i:number)=>`${i+1}\\n${stamp(i*duration/lines.length)} --> ${stamp((i+1)*duration/lines.length)}\\n${line}\\n`).join("\\n"));
    const burned=path.join(temp,"captioned.mp4"),escaped=srt.replace(/\\\\/g,"/").replace(/:/g,"\\\\:");
    await run(ffmpeg,["-y","-i",current,"-vf",`subtitles='${escaped}':force_style='FontName=Arial,FontSize=18,Outline=2,Shadow=1,Alignment=2,MarginV=80'`,"-c:v","libx264","-pix_fmt","yuv420p","-c:a","aac",burned]);current=burned;
  }
  const bytes=await fs.readFile(current);return {...await saveAsset(bytes,"mp4"),duration_seconds:duration,fps,resolution:"720x1280",renderer:"Three.js procedural 3D scene"};
}
