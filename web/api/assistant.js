export const config = { api: { bodyParser: { sizeLimit: "4mb" } } };

export default async function handler(req, res) {
  res.setHeader("Cache-Control", "no-store");
  const base = (process.env.ECOCAUSAL_BACKEND_URL || "").replace(/\/+$/, "");
  const token = process.env.ECOCAUSAL_API_TOKEN || "";
  const auth = { Authorization: "Bearer " + token };
  if (req.method === "GET" && req.query.task === "status") {
    if (!base || !token) return res.status(200).json({ configured: false, ready: false });
    try {
      const response = await fetch(base + "/v1/providers", { headers: auth });
      const data = await response.json();
      if (!response.ok) return res.status(200).json({ configured: false, ready: false });
      return res.status(200).json({ ...data, configured: true, ready: Boolean(data.local_configured || data.cloud_configured), research_available: true });
    } catch {
      return res.status(200).json({ configured: false, ready: false });
    }
  }
  if (req.method !== "POST") return res.status(405).json({ error: "Method not allowed." });
  if (!base || !token) return res.status(503).json({ error: "The protected scientific AI backend is not connected yet." });
  const task = String(req.query.task || "chat");
  const routes = { chat: "/v1/chat", research: "/v1/research", causal: "/v1/causal-analysis" };
  const body = req.body || {};
  if (task === "synthesize") {
    const q = encodeURIComponent(String(body.query || "").slice(0, 500));
    if (!q) return res.status(400).json({ error: "A research query is required." });
    try {
      const response = await fetch(base + "/v1/research?q=" + q + "&limit=6", { headers: auth });
      const data = await response.json();
      if (!response.ok) return res.status(response.status).json(data);
      return res.status(200).json({
        analysis: "Retrieved " + (data.count || 0) + " literature records from Europe PMC. Inspect the original sources before relying on their findings.",
        sources: data.results || [],
        evidence_status: "Literature retrieval only; no independent synthesis has been performed.",
        mode: "evidence-retrieval"
      });
    } catch {
      return res.status(502).json({ error: "The literature service could not be reached." });
    }
  }
  if (task === "vision") {
    const imageBase64 = String(body.imageBase64 || "");
    const mediaType = String(body.mediaType || "");
    if (!imageBase64 || !["image/jpeg", "image/png", "image/webp"].includes(mediaType)) {
      return res.status(400).json({ error: "Select a JPEG, PNG or WEBP image." });
    }
    if (imageBase64.length > 5_000_000) return res.status(413).json({ error: "Image is too large after compression. Use a smaller image." });
    try {
      const bytes = Buffer.from(imageBase64, "base64");
      const form = new FormData();
      form.append("image", new Blob([bytes], { type: mediaType }), "ecocausal-image." + (mediaType === "image/png" ? "png" : mediaType === "image/webp" ? "webp" : "jpg"));
      form.append("question", String(body.question || "Describe visible botanical or biochemical evidence and uncertainties.").slice(0, 3000));
      form.append("allow_cloud_fallback", body.cloudConsent === true ? "true" : "false");
      const response = await fetch(base + "/v1/vision/analyze", { method: "POST", headers: auth, body: form });
      const data = await response.json();
      return res.status(response.status).json(data);
    } catch {
      return res.status(502).json({ error: "The image-analysis service could not be reached." });
    }
  }
  const path = routes[task];
  if (!path) return res.status(400).json({ error: "Unsupported scientific task." });
  if (task === "chat") body.allow_cloud_fallback = body.cloudConsent === true;
  delete body.cloudConsent;
  try {
    const response = await fetch(base + path, {
      method: "POST",
      headers: { "Content-Type": "application/json", ...auth },
      body: JSON.stringify(body)
    });
    const data = await response.json();
    return res.status(response.status).json(data);
  } catch {
    return res.status(502).json({ error: "The scientific AI backend could not be reached." });
  }
}
