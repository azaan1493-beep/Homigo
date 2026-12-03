// Abroad Buddy API: the phone app sends a chat here, this server asks Claude.
// Keeping the API key on the server means it is never shipped inside the app.
import http from "node:http";
import Anthropic from "@anthropic-ai/sdk";
import { BUDDIES, systemPrompt } from "./buddies.js";

const PORT = Number(process.env.PORT || 8787);
const client = new Anthropic(); // reads ANTHROPIC_API_KEY (or an `ant auth login` profile)

function send(res, status, body) {
  res.writeHead(status, {
    "Content-Type": "application/json",
    "Access-Control-Allow-Origin": "*",
    "Access-Control-Allow-Headers": "Content-Type",
  });
  res.end(JSON.stringify(body));
}

function readJson(req) {
  return new Promise((resolve, reject) => {
    let data = "";
    req.on("data", (c) => {
      data += c;
      if (data.length > 200_000) reject(new Error("too large"));
    });
    req.on("end", () => {
      try { resolve(JSON.parse(data || "{}")); } catch (e) { reject(e); }
    });
  });
}

async function chat({ country, city, messages }) {
  if (!BUDDIES[country]) throw Object.assign(new Error("Unknown country"), { status: 400 });
  // Keep only the last 20 turns, alternating user/assistant, ending on the user.
  const history = (Array.isArray(messages) ? messages : [])
    .filter((m) => (m.role === "user" || m.role === "assistant") && typeof m.content === "string" && m.content.trim())
    .slice(-20)
    .map((m) => ({ role: m.role, content: m.content.slice(0, 4000) }));
  while (history.length && history[0].role !== "user") history.shift();
  if (!history.length || history.at(-1).role !== "user") {
    throw Object.assign(new Error("Last message must be from the user"), { status: 400 });
  }

  const response = await client.beta.messages.create({
    model: "claude-opus-5-5",
    max_tokens: 16000,
    output_config: { effort: "low" }, // chat: fast, short replies
    betas: ["server-side-fallback-2026-07-01"],
    fallbacks: "default", // if the main model declines, another model answers
    system: [{ type: "text", text: systemPrompt(country, city?.trim()), cache_control: { type: "ephemeral" } }],
    messages: history,
  });

  if (response.stop_reason === "refusal") {
    return { reply: "Sorry, I can't help with that one. Try asking another way?" };
  }
  const reply = response.content
    .filter((b) => b.type === "text")
    .map((b) => b.text)
    .join("")
    .trim();
  return { reply: reply || "Hmm, I lost my train of thought. Ask me again?" };
}

http
  .createServer(async (req, res) => {
    if (req.method === "OPTIONS") return send(res, 204, {});
    if (req.method === "GET" && req.url === "/health") return send(res, 200, { ok: true });
    if (req.method !== "POST" || req.url !== "/chat") return send(res, 404, { error: "Not found" });
    try {
      const body = await readJson(req);
      send(res, 200, await chat(body));
    } catch (err) {
      if (err instanceof Anthropic.RateLimitError) return send(res, 429, { error: "Too many requests. Try again in a minute." });
      if (err instanceof Anthropic.AuthenticationError) return send(res, 500, { error: "Server API key is missing or invalid." });
      if (err instanceof Anthropic.APIConnectionError) return send(res, 502, { error: "Couldn't reach Claude. Try again." });
      if (err instanceof Anthropic.APIError) return send(res, 502, { error: "Claude returned an error. Try again." });
      console.error(err);
      send(res, err.status || 500, { error: err.message || "Server error" });
    }
  })
  .listen(PORT, () => console.log(`Abroad Buddy server on http://localhost:${PORT}`));
