// Vercel serverless function: the site's own AI service. Visitors never need a key.
// Keys live ONLY in Vercel environment variables:
//   GEMINI_API_KEY      (required)  primary provider
//   ANTHROPIC_API_KEY   (optional)  backup provider used if Gemini is busy or out of quota
//   DAILY_LIMIT         (optional)  requests per visitor per day, default 20
//   GLOBAL_DAILY_LIMIT  (optional)  requests for the whole site per day, default 3000 (protects your bill)
//   UPSTASH_REDIS_REST_URL / UPSTASH_REDIS_REST_TOKEN (optional) makes the limits reliable across servers
const GEMINI_MODELS = ["gemini-3.8-flash", "gemini-3.6-flash", "gemini-2.5-flash"];
const CLAUDE_MODEL = "claude-haiku-5-5";
const PER_VISITOR = Number(process.env.DAILY_LIMIT || 20);
const GLOBAL = Number(process.env.GLOBAL_DAILY_LIMIT || 3000);
const MAX_OUT = 6000;
const mem = new Map();

async function bump(key, limit) {
  const U = process.env.UPSTASH_REDIS_REST_URL, T = process.env.UPSTASH_REDIS_REST_TOKEN;
  if (U && T) {
    try {
      const h = { Authorization: "Bearer " + T };
      const n = (await (await fetch(U + "/incr/" + encodeURIComponent(key), { headers: h })).json()).result;
      if (n === 1) await fetch(U + "/expire/" + encodeURIComponent(key) + "/90000", { headers: h });
      return n > limit;
    } catch (e) { /* fall back to memory */ }
  }
  const n = (mem.get(key) || 0) + 1;
  mem.set(key, n);
  if (mem.size > 5000) mem.clear();
  return n > limit;
}

const textOf = (j) =>
  ((j.candidates && j.candidates[0] && j.candidates[0].content && j.candidates[0].content.parts) || [])
    .map((x) => x.text || "").join("");

async function viaGemini(prompt, images) {
  if (!process.env.GEMINI_API_KEY) return { skip: true };
  const parts = [...images.map((i) => ({ inline_data: { mime_type: i.mime, data: i.data } })), { text: prompt }];
  for (const m of GEMINI_MODELS) {
    const r = await fetch("https://generativelanguage.googleapis.com/v1beta/models/" + m + ":generateContent", {
      method: "POST",
      headers: { "content-type": "application/json", "x-goog-api-key": process.env.GEMINI_API_KEY },
      body: JSON.stringify({ contents: [{ parts }], generationConfig: { maxOutputTokens: MAX_OUT } }),
    });
    if (r.status === 404) continue;
    if (!r.ok) return { fail: r.status };
    const text = textOf(await r.json());
    return text ? { text } : { fail: 502 };
  }
  return { fail: 404 };
}

async function viaClaude(prompt, images) {
  if (!process.env.ANTHROPIC_API_KEY) return { skip: true };
  const content = [
    ...images.map((i) => ({ type: "image", source: { type: "base64", media_type: i.mime, data: i.data } })),
    { type: "text", text: prompt },
  ];
  const r = await fetch("https://api.anthropic.com/v1/messages", {
    method: "POST",
    headers: { "content-type": "application/json", "x-api-key": process.env.ANTHROPIC_API_KEY, "anthropic-version": "2023-06-01" },
    body: JSON.stringify({ model: CLAUDE_MODEL, max_tokens: MAX_OUT, messages: [{ role: "user", content }] }),
  });
  if (!r.ok) return { fail: r.status };
  const j = await r.json();
  const text = (j.content || []).map((x) => x.text || "").join("");
  return text ? { text } : { fail: 502 };
}

module.exports = async (req, res) => {
  const send = (s, o) => { res.status(s).setHeader("Cache-Control", "no-store"); res.json(o); };
  if (req.method !== "POST") return send(405, { error: "Not allowed" });
  try {
    if (new URL(req.headers.origin || "").host !== req.headers.host) return send(403, { error: "Not allowed" });
  } catch (e) { return send(403, { error: "Not allowed" }); }
  if (!process.env.GEMINI_API_KEY && !process.env.ANTHROPIC_API_KEY) return send(500, { error: "AI is not set up yet" });

  const b = req.body && typeof req.body === "object" ? req.body : {};
  const prompt = String(b.prompt || "");
  if (!prompt || prompt.length > 8000) return send(400, { error: "Prompt missing or too long" });
  const images = (Array.isArray(b.images) ? b.images : []).filter(
    (i) => i && /^image\/(png|jpe?g|webp)$/.test(i.mime) && typeof i.data === "string" && i.data.length < 4e6
  ).slice(0, 2);

  const ip = String(req.headers["x-real-ip"] || req.headers["x-vercel-forwarded-for"] || req.headers["x-forwarded-for"] || "unknown").split(",")[0].trim();
  const day = new Date().toISOString().slice(0, 10);
  if (await bump("g:" + day, GLOBAL)) return send(429, { error: "Today’s free AI quota for everyone is used up. Please try again tomorrow." });
  if (await bump("r:" + ip + ":" + day, PER_VISITOR)) return send(429, { error: "Daily free limit reached. Try again tomorrow." });

  let out = await viaGemini(prompt, images);
  if (!out.text) {
    const backup = await viaClaude(prompt, images);
    if (backup.text) out = backup;
    else if (out.skip) out = backup;
  }
  if (out.text) return send(200, { text: out.text });
  if (out.fail === 429) return send(429, { error: "The AI is busy right now. Try again in a minute." });
  return send(502, { error: "The AI service had a problem. Please try again." });
};
