// Vercel Node.js serverless function. Keep provider credentials on the server.
const MAX_IMAGE_CHARS = 4_200_000;
const ALLOWED_MIME = new Set(["image/jpeg", "image/png", "image/webp"]);

const recentRequests = new Map();

async function handler(req, res) {
  res.setHeader("Cache-Control", "no-store");
  if (req.method !== "POST") {
    res.setHeader("Allow", "POST");
    return res.status(405).json({ error: "Method not allowed." });
  }
  const forwarded = req.headers["x-forwarded-for"];
  const clientKey = (Array.isArray(forwarded) ? forwarded[0] : String(forwarded || "unknown").split(",")[0]).trim().slice(0, 80);
  const now = Date.now();
  const recent = (recentRequests.get(clientKey) || []).filter(time => now - time < 10 * 60 * 1000);
  if (recent.length >= 12) return res.status(429).json({ error: "Too many analysis requests. Please wait a few minutes and try again." });
  recent.push(now); recentRequests.set(clientKey, recent);
  if (recentRequests.size > 500) {
    for (const [key, times] of recentRequests) if (!times.length || now - times[times.length - 1] > 10 * 60 * 1000) recentRequests.delete(key);
  }
  if (!process.env.GEMINI_API_KEY) {
    return res.status(503).json({ error: "AI analysis is not configured yet. The food journal is still available." });
  }
  try {
    const body = req.body || {};
    if (typeof body.image !== "string" || body.image.length > MAX_IMAGE_CHARS) {
      return res.status(400).json({ error: "Please choose a smaller food photo and try again." });
    }
    const match = body.image.match(/^data:(image\/(?:jpeg|png|webp));base64,([A-Za-z0-9+/]+=*)$/);
    if (!match || !ALLOWED_MIME.has(match[1])) {
      return res.status(400).json({ error: "Use a JPG, PNG or WEBP food photo." });
    }
    const mimeType = match[1];
    const imageData = match[2];
    const mealName = typeof body.mealName === "string" ? body.mealName.slice(0, 90) : "";
    const model = process.env.GEMINI_MODEL || "gemini-3.5-flash";
    const prompt = [
      "You are an image-description assistant for a food journal.",
      "Look only at visible evidence in the provided food photo.",
      "Return a short description, up to three possible food names, visible components, and uncertainties.",
      "If the food cannot be identified confidently, say so and return an empty or low-confidence candidate list.",
      "Do not infer hidden ingredients, recipe, exact portion size, calories, nutrients, food safety, or allergens.",
      "Do not state that a food is safe for anyone. Do not treat the user's meal name as proof; use it only as optional context.",
      "Confidence bands are qualitative and uncalibrated. Use only high, medium, or low.",
      mealName ? "User-provided meal name for context (unverified): " + mealName : ""
    ].filter(Boolean).join("\n");
    const schema = {
      type: "OBJECT",
      properties: {
        description: { type: "STRING" },
        foodCandidates: {
          type: "ARRAY", items: {
            type: "OBJECT",
            properties: {
              name: { type: "STRING" },
              confidenceBand: { type: "STRING", enum: ["high", "medium", "low"] },
              reason: { type: "STRING" }
            },
            required: ["name", "confidenceBand", "reason"]
          }
        },
        visibleComponents: { type: "ARRAY", items: { type: "STRING" } },
        uncertainties: { type: "ARRAY", items: { type: "STRING" } },
        safetyNote: { type: "STRING" }
      },
      required: ["description", "foodCandidates", "visibleComponents", "uncertainties", "safetyNote"]
    };
    const upstream = await fetch("https://generativelanguage.googleapis.com/v1beta/models/" + encodeURIComponent(model) + ":generateContent", {
      method: "POST",
      headers: { "Content-Type": "application/json", "x-goog-api-key": process.env.GEMINI_API_KEY },
      body: JSON.stringify({
        contents: [{ role: "user", parts: [{ text: prompt }, { inlineData: { mimeType, data: imageData } }] }],
        generationConfig: { responseMimeType: "application/json", responseSchema: schema, temperature: 0.2, maxOutputTokens: 700 }
      })
    });
    if (!upstream.ok) {
      const detail = await upstream.json().catch(() => ({}));
      console.error("Gemini request failed:", upstream.status, detail.error?.status || detail.error?.message || "provider error");
      return res.status(502).json({ error: "The AI provider could not analyse this image. Please try again later." });
    }
    const result = await upstream.json();
    const text = result.candidates?.[0]?.content?.parts?.map(part => part.text || "").join("").trim();
    if (!text) return res.status(502).json({ error: "The AI provider returned no usable analysis." });
    let analysis;
    try { analysis = JSON.parse(text); }
    catch { return res.status(502).json({ error: "The AI provider returned an unreadable result. Please try again." }); }
    if (!analysis || !Array.isArray(analysis.foodCandidates) || !Array.isArray(analysis.visibleComponents) || !Array.isArray(analysis.uncertainties)) {
      return res.status(502).json({ error: "The AI provider returned an incomplete result." });
    }
    analysis.foodCandidates = analysis.foodCandidates.slice(0, 3).map(item => ({
      name: String(item.name || "").slice(0, 100),
      confidenceBand: ["high", "medium", "low"].includes(item.confidenceBand) ? item.confidenceBand : "low",
      reason: String(item.reason || "").slice(0, 240)
    }));
    analysis.visibleComponents = analysis.visibleComponents.slice(0, 8).map(value => String(value).slice(0, 100));
    analysis.uncertainties = analysis.uncertainties.slice(0, 8).map(value => String(value).slice(0, 180));
    analysis.description = String(analysis.description || "").slice(0, 400);
    analysis.safetyNote = "Visual AI suggestions are not ingredient verification, nutrition measurements, or allergy checks. Never use them to decide whether food is safe to eat.";
    return res.status(200).json({ analysis });
  } catch (error) {
    console.error("Meal Scan analysis error:", error?.message || "unknown error");
    return res.status(500).json({ error: "Something went wrong while analysing the photo. Please try again." });
  }
}

handler.config = { api: { bodyParser: { sizeLimit: "5mb" } } };
module.exports = handler;
