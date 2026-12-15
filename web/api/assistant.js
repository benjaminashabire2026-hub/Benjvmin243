export default async function handler(req, res) {
  res.setHeader("Cache-Control", "no-store");
  const base = (process.env.ECOCAUSAL_BACKEND_URL || "").replace(/\/+$/, "");
  const token = process.env.ECOCAUSAL_API_TOKEN || "";
  if (req.method === "GET" && req.query.task === "status") {
    return res.status(200).json({ configured: Boolean(base && token) });
  }
  if (req.method !== "POST") return res.status(405).json({ error: "Method not allowed." });
  if (!base || !token) {
    return res.status(503).json({ error: "The protected scientific AI backend is not connected yet. Numerical analysis and local experiment records are available." });
  }
  const task = String(req.query.task || "chat");
  const routes = {
    chat: "/v1/chat",
    research: "/v1/research",
    causal: "/v1/causal-analysis"
  };
  if (task === "synthesize") {
    const body = req.body || {};
    const q = encodeURIComponent(String(body.query || "").slice(0, 500));
    if (!q) return res.status(400).json({ error: "A research query is required." });
    try {
      const response = await fetch(base + "/v1/research?q=" + q + "&limit=6", {
        headers: { Authorization: "Bearer " + token }
      });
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
  const path = routes[task];
  if (!path) return res.status(400).json({ error: "Unsupported scientific task." });
  const body = { ...(req.body || {}) };
  if (task === "chat") {
    body.allow_cloud_fallback = body.cloudConsent === true;
    delete body.cloudConsent;
  }
  try {
    const response = await fetch(base + path, {
      method: "POST",
      headers: { "Content-Type": "application/json", Authorization: "Bearer " + token },
      body: JSON.stringify(body)
    });
    const data = await response.json();
    return res.status(response.status).json(data);
  } catch {
    return res.status(502).json({ error: "The scientific AI backend could not be reached." });
  }
}
