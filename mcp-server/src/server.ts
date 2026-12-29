import express,{Request,Response} from "express";
import path from "node:path";
import {McpServer} from "@modelcontextprotocol/sdk/server/mcp.js";
import {StreamableHTTPServerTransport} from "@modelcontextprotocol/sdk/server/streamableHttp.js";
import {z} from "zod";
import {claudeJson} from "./claude.js";
import {makeImage,makeVoice} from "./assets.js";
import {renderAnimation} from "./render.js";

const STORY=`You are a writer for short, family-friendly Indonesian blocky 3D game animation. Return JSON only:
{"title":string,"duration_seconds":number,"characters":[{"name":string,"appearance":string}],"story":string,"narration":string}.
Use an immediate hook, escalation, climax and clear ending. Aim for requested duration.`;
const SCENES=`Convert story into a structured animation plan. Return JSON only:
{"title":string,"duration_seconds":number,"scenes":[{"scene":number,"duration_seconds":number,"action":string,"camera":string,"environment":string,"mood":string}]}.
4-8 scenes. Keep same character appearance throughout. This renderer currently interprets a procedural city/wall/hero animation, so describe a city, wall, character and dramatic crack/reveal.`;
function createServer(){
 const server=new McpServer({name:"roblox-story-video",version:"3.0.0"});
 const out=(x:unknown)=>({content:[{type:"text" as const,text:JSON.stringify(x,null,2)}]});
 server.tool("create_story","Use Claude API to write a short Indonesian story for blocky 3D animation.",{idea:z.string().min(5),duration_seconds:z.number().int().min(15).max(90).default(35)},async({idea,duration_seconds})=>out(await claudeJson(STORY,JSON.stringify({idea,duration_seconds,style:"cinematic blocky 3D game animation"}))));
 server.tool("plan_scenes","Use Claude API to turn the story into a structured 3D animation plan.",{story_json:z.string().min(10)},async({story_json})=>out(await claudeJson(SCENES,story_json)));
 server.tool("generate_image","Generate a 9:16 visual reference/keyframe with OpenAI Images.",{prompt:z.string().min(10),aspect_ratio:z.enum(["9:16","16:9","1:1"]).default("9:16")},async({prompt,aspect_ratio})=>out(await makeImage(prompt,aspect_ratio)));
 server.tool("generate_voice","Generate Indonesian narration audio using ElevenLabs.",{text:z.string().min(5),voice_id:z.string().optional()},async({text,voice_id})=>out(await makeVoice(text,voice_id)));
 server.tool("render_animation","Render a procedural blocky 3D animation with Three.js, then add optional ElevenLabs audio and subtitles. Requires Playwright Chromium and FFmpeg.",{scene_plan_json:z.string().min(10),voice_url:z.string().url().optional(),subtitle_text:z.string().default("")},async({scene_plan_json,voice_url,subtitle_text})=>{
   let plan:any;try{plan=JSON.parse(scene_plan_json);}catch{throw new Error("scene_plan_json must be valid JSON.");}
   return out(await renderAnimation(plan,voice_url,subtitle_text));
 });
 server.tool("workflow_help","Show the supported production pipeline and renderer limitations.",{},async()=>out({
  sequence:["create_story","plan_scenes","generate_image (optional visual reference)","generate_voice","render_animation"],
  rendering:"Procedural Three.js blocky city/wall/hero animation. The starter does not execute arbitrary Claude-generated JavaScript.",
  limits:"First renderer is a reusable template, not a full cinematic character animation system. Extend scene types, rigged characters, physics, and per-shot cameras for closer reference matching."
 }));
 return server;
}
const app=express();app.disable("x-powered-by");app.use(express.json({limit:"2mb",inflate:false}));
const output=path.resolve(process.env.OUTPUT_DIR||"./output");
app.use("/files",express.static(output,{maxAge:"1h"}));
app.get("/health",(_q,r)=>r.json({ok:true,version:"3.0.0"}));
function auth(q:Request,r:Response){const token=process.env.MCP_BEARER_TOKEN;if(!token){r.status(503).json({error:"MCP_BEARER_TOKEN missing"});return false;}if(q.header("authorization")!==`Bearer ${token}`){r.status(401).json({error:"Unauthorized"});return false;}return true;}
app.post("/mcp",async(q,r)=>{if(!auth(q,r))return;const s=createServer(),t=new StreamableHTTPServerTransport({sessionIdGenerator:undefined,enableJsonResponse:true});try{await s.connect(t);await t.handleRequest(q,r,q.body);}catch(e){console.error(e);if(!r.headersSent)r.status(500).json({error:"MCP request failed"});}finally{r.on("close",()=>{void t.close();void s.close();});}});
app.get("/mcp",(_q,r)=>r.status(405).json({error:"POST only"}));
app.listen(Number(process.env.PORT||3000),"0.0.0.0",()=>console.log("Remote Roblox MCP listening"));
