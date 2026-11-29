export default function handler(req, res) {
  const origin = req.headers.origin || "";
  const host = req.headers["x-forwarded-host"] || req.headers.host || "";
  if (origin) {
    try {
      if (new URL(origin).host !== host) return res.status(403).json({ error: "This site is not allowed to use the map config." });
    } catch {
      return res.status(403).json({ error: "This site is not allowed to use the map config." });
    }
  }
  if (req.method !== "GET") {
    res.setHeader("Allow", "GET");
    return res.status(405).json({ error: "Use GET for this endpoint." });
  }
  res.setHeader("Cache-Control", "public, max-age=300, s-maxage=300");
  return res.status(200).json({ cartoApiKey: process.env.CARTO_API_KEY || "" });
}
