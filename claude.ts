export async function claudeJson(system: string, prompt: string): Promise<any> {
  const key = process.env.ANTHROPIC_API_KEY;
  const model = process.env.CLAUDE_MODEL;
  if (!key || !model) throw new Error("Set ANTHROPIC_API_KEY and CLAUDE_MODEL. A Claude.ai subscription is not an API key.");
  const r = await fetch("https://api.anthropic.com/v1/messages", {
    method: "POST",
    headers: {
      "content-type":"application/json",
      "x-api-key":key,
      "anthropic-version":process.env.ANTHROPIC_VERSION || "2023-06-01"
    },
    body: JSON.stringify({
      model, max_tokens: 6000, temperature: 0.7,
      system: system + "\\nReturn only valid JSON. Do not wrap in markdown fences.",
      messages:[{role:"user",content:prompt}]
    })
  });
  if (!r.ok) throw new Error(`Claude API error ${r.status}: ${await r.text()}`);
  const data:any=await r.json();
  const content=(data.content||[]).filter((x:any)=>x.type==="text").map((x:any)=>x.text).join("\\n");
  const cleaned=content.replace(/^```(?:json)?\\s*/i,"").replace(/\\s*```$/,"").trim();
  try { return JSON.parse(cleaned); } catch { throw new Error("Claude did not return valid JSON: "+content.slice(0,1200)); }
}
