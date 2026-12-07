const MRBUNNY_CHAT_URL = "https://mrbunnyai-koushiktummepalli.vercel.app/api/chat";

export default async function handler(req, res) {
  const origin = req.headers.origin || "";
  const host = req.headers["x-forwarded-host"] || req.headers.host || "";
  if (origin) {
    try {
      if (new URL(origin).host !== host) return res.status(403).json({ error: "This site is not allowed to use the chat." });
    } catch {
      return res.status(403).json({ error: "This site is not allowed to use the chat." });
    }
  }
  if (req.method !== "POST") {
    res.setHeader("Allow", "POST");
    return res.status(405).json({ error: "Use POST for this endpoint." });
  }
  const authorization = String(req.headers.authorization || "");
  const token = authorization.replace(/^Bearer\s+/i, "").trim();
  if (!token || token.length > 5000) return res.status(401).json({ error: "Sign in with Google before chatting." });
  let body = req.body;
  if (typeof body === "string") {
    try { body = JSON.parse(body); }
    catch { return res.status(400).json({ error: "That message could not be read." }); }
  }
  const messages = body && Array.isArray(body.messages) ? body.messages : [];
  if (messages.length < 1 || messages.length > 24) return res.status(400).json({ error: "Send a chat with 1 to 24 messages." });
  let total = 0;
  const safeMessages = [];
  for (const item of messages) {
    if (!item || !["user", "assistant"].includes(item.role) || typeof item.content !== "string") {
      return res.status(400).json({ error: "One of those messages is not valid." });
    }
    const content = item.content.trim();
    if (!content || content.length > 8000) return res.status(413).json({ error: "A message is too long. Shorten it and try again." });
    total += content.length;
    if (total > 24000) return res.status(413).json({ error: "This conversation is too long. Start a new chat or shorten it." });
    safeMessages.push({ role: item.role, content });
  }
  if (safeMessages.at(-1)?.role !== "user") return res.status(400).json({ error: "The latest message should be yours." });
  const lastMessage = safeMessages.at(-1);
  lastMessage.content = `I'm using Nova Maps, a map app with place search, directions, traffic, EV charging, saved places, and several map styles. Answer questions about those features when relevant. My question: ${lastMessage.content}`;
  try {
    const upstream = await fetch(MRBUNNY_CHAT_URL, {
      method: "POST",
      headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
      body: JSON.stringify({
        messages: safeMessages,
        ...(body?.novaMapsContext && typeof body.novaMapsContext === "object" ? { novaMapsContext: body.novaMapsContext } : {})
      }),
      signal: AbortSignal.timeout(30000)
    });
    const result = await upstream.json().catch(() => ({}));
    res.setHeader("Cache-Control", "no-store");
    return res.status(upstream.status).json(result);
  } catch {
    return res.status(502).json({ error: "MrBunny couldn't reach its chat service. Try again shortly." });
  }
}
