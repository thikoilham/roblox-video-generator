import fs from "node:fs/promises";
import path from "node:path";
import crypto from "node:crypto";

export async function saveAsset(buffer:Buffer, ext:string) {
  const dir=path.resolve(process.env.OUTPUT_DIR||"./output");
  await fs.mkdir(dir,{recursive:true});
  const name=`${Date.now()}-${crypto.randomUUID()}.${ext}`;
  const file=path.join(dir,name);
  await fs.writeFile(file,buffer);
  const base=process.env.PUBLIC_BASE_URL?.replace(/\\/+$/,"");
  if(!base) throw new Error("Set PUBLIC_BASE_URL to serve generated assets to Claude.");
  return {file,url:`${base}/files/${name}`};
}

export async function makeImage(prompt:string, ratio:string) {
  const key=process.env.OPENAI_API_KEY;
  if(!key) throw new Error("Set OPENAI_API_KEY.");
  const size=ratio==="9:16"?"1024x1536":ratio==="16:9"?"1536x1024":"1024x1024";
  const r=await fetch("https://api.openai.com/v1/images/generations",{
    method:"POST",headers:{"content-type":"application/json",authorization:`Bearer ${key}`},
    body:JSON.stringify({model:process.env.OPENAI_IMAGE_MODEL||"gpt-image-1",prompt,size,quality:process.env.OPENAI_IMAGE_QUALITY||"medium",output_format:"png",n:1})
  });
  if(!r.ok) throw new Error(`OpenAI image error ${r.status}: ${await r.text()}`);
  const data:any=await r.json(), b64=data.data?.[0]?.b64_json;
  if(!b64) throw new Error("OpenAI Images response missing b64_json.");
  return saveAsset(Buffer.from(b64,"base64"),"png");
}

export async function makeVoice(text:string, voiceId?:string) {
  const key=process.env.ELEVENLABS_API_KEY, voice=voiceId||process.env.ELEVENLABS_VOICE_ID;
  if(!key||!voice) throw new Error("Set ELEVENLABS_API_KEY and ELEVENLABS_VOICE_ID.");
  const model=process.env.ELEVENLABS_MODEL_ID||"eleven_multilingual_v2";
  const r=await fetch(`https://api.elevenlabs.io/v1/text-to-speech/${encodeURIComponent(voice)}?output_format=mp3_44100_128`,{
    method:"POST",headers:{"xi-api-key":key,"content-type":"application/json","accept":"audio/mpeg"},
    body:JSON.stringify({text,model_id:model})
  });
  if(!r.ok) throw new Error(`ElevenLabs error ${r.status}: ${await r.text()}`);
  return saveAsset(Buffer.from(await r.arrayBuffer()),"mp3");
}
