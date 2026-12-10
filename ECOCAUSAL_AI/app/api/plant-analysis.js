const MODEL = "gemini-3.5-flash-lite";
const MAX_IMAGE_BASE64 = 3_800_000;
const WINDOW_MS = 60_000;
const LIMIT_PER_WINDOW = 8;
const buckets = globalThis.__ecocausalRateBuckets || (globalThis.__ecocausalRateBuckets = new Map());

function cors(res) {
  res.setHeader("Access-Control-Allow-Origin", "*");
  res.setHeader("Access-Control-Allow-Methods", "GET, POST, OPTIONS");
  res.setHeader("Access-Control-Allow-Headers", "Content-Type");
  res.setHeader("Cache-Control", "no-store");
}

function reply(res, status, body) {
  return res.status(status).json(body);
}

function rateLimit(req) {
  const forwarded = req.headers["x-forwarded-for"];
  const ip = (Array.isArray(forwarded) ? forwarded[0] : forwarded?.split(",")[0]) || "unknown";
  const now = Date.now();
  const previous = buckets.get(ip);
  if (!previous || now - previous.start >= WINDOW_MS) {
    buckets.set(ip, { start: now, count: 1 });
    return true;
  }
  previous.count += 1;
  return previous.count <= LIMIT_PER_WINDOW;
}

function clean(value, max = 500) {
  return typeof value === "string" ? value.trim().slice(0, max) : "";
}

export default async function handler(req, res) {
  cors(res);
  if (req.method === "OPTIONS") return res.status(204).end();

  // Public health check: reports configuration state, never exposes the API key.
  if (req.method === "GET") {
    return reply(res, 200, {
      service: "ECOCAUSAL AI plant analysis",
      status: process.env.GEMINI_API_KEY ? "configured" : "configuration_required",
      provider: "Google Gemini",
      model: MODEL,
      methods: ["POST"],
      image_types: ["image/jpeg", "image/png", "image/webp"],
      max_image_base64_chars: MAX_IMAGE_BASE64
    });
  }

  if (req.method !== "POST") return reply(res, 405, { error: "Method not allowed." });
  if (!process.env.GEMINI_API_KEY) return reply(res, 503, { error: "AI service is not configured. The server administrator must set GEMINI_API_KEY for Production." });
  if (!rateLimit(req)) return reply(res, 429, { error: "Temporary request limit reached. Wait one minute and try again." });

  try {
    const body = typeof req.body === "string" ? JSON.parse(req.body) : req.body;
    const image = body?.image_base64;
    const mime = body?.mime_type;
    const context = body?.context || {};
    if (typeof image !== "string" || image.length < 100 || image.length > MAX_IMAGE_BASE64) {
      return reply(res, 400, { error: "Image is missing or exceeds the 2.8 MB image limit." });
    }
    if (!["image/jpeg", "image/png", "image/webp"].includes(mime)) {
      return reply(res, 415, { error: "Only JPEG, PNG and WebP images are supported." });
    }
    if (!/^[A-Za-z0-9+/]+={0,2}$/.test(image)) {
      return reply(res, 400, { error: "Image encoding is invalid." });
    }

    const scientificPrompt = `You are ECOCAUSAL AI, a plant-science research assistant. Analyse the supplied plant photograph and metadata. This is a screening interpretation, not a diagnosis.

SCIENTIFIC RULES:
1. Separate directly visible evidence from interpretation. Do not claim to identify a pathogen, nutrient deficiency, or causal mechanism from an image alone.
2. If the image is unclear, poorly lit, not a plant, or lacks diagnostic features, say so explicitly.
3. Give multiple plausible competing hypotheses, including non-disease explanations such as normal senescence, mechanical injury, water stress, lighting, cultivar and leaf age where relevant.
4. Do not invent measurements, species, pathogens, prevalence, citations or certainty.
5. Distinguish association, prediction, causal estimation and mechanistic explanation. A photograph alone cannot establish causation.
6. Recommend practical discriminating observations or measurements, prioritising low-cost field/lab checks.
7. Use cautious confidence labels (low, moderate, high) for image interpretation only; explain what limits confidence.
8. If species is unknown, do not guess a precise species.

FIELD CONTEXT:
Species: ${clean(context.species,160) || "not supplied"}
Sample ID: ${clean(context.plant_id,100) || "not supplied"}
Plant part: ${clean(context.plant_part,80) || "not supplied"}
User-described concern: ${clean(context.visible_concern,120) || "not supplied"}
Field context: ${clean(context.field_context,1200) || "not supplied"}

Return ONLY valid JSON with this exact shape:
{
 "summary": "short plain-language interpretation",
 "visible_observations": ["only things actually visible"],
 "competing_hypotheses": [
   {"hypothesis":"possible explanation","supporting_observations":["..."],"what_would_weaken_it":["..."],"confidence":"low|moderate|high"}
 ],
 "recommended_checks": [
   {"check":"measurement or observation","why":"how it distinguishes hypotheses","method":"practical method"}
 ],
 "causal_interpretation": {"status":"not_established","reason":"why this image cannot establish cause"},
 "image_quality": {"rating":"poor|usable|good","limitations":["..."]},
 "safety_note": "not a substitute for laboratory confirmation or expert diagnosis"
}
Include 2-4 hypotheses where evidence permits and 2-5 checks. Never force a list when evidence is inadequate.`;

    const requestBody = JSON.stringify({
      contents: [{ parts: [{ inline_data: { mime_type: mime, data: image } }, { text: scientificPrompt }] }],
      generationConfig: { responseMimeType: "application/json", temperature: 0.2, maxOutputTokens: 1800 }
    });

    let upstream;
    let upstreamData = {};
    // Retry once on transient provider capacity errors; never retry quota/authentication failures.
    for (let attempt = 0; attempt < 2; attempt++) {
      upstream = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${MODEL}:generateContent`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "x-goog-api-key": process.env.GEMINI_API_KEY
        },
        body: requestBody,
        signal: AbortSignal.timeout(22_000)
      });
      upstreamData = await upstream.json().catch(() => ({}));
      if (upstream.ok || upstream.status !== 503 || attempt === 1) break;
      await new Promise(resolve => setTimeout(resolve, 700));
    }

    if (!upstream.ok) {
      const status = upstream.status === 429 ? 429 : upstream.status === 503 ? 503 : 502;
      const message = upstream.status === 429
        ? "Gemini rate limit or free-tier quota reached. Wait and retry; no paid upgrade has been enabled."
        : upstream.status === 503
          ? "Gemini is temporarily overloaded. Please retry in a minute."
          : (upstreamData?.error?.message || "The model provider rejected the request.");
      return reply(res, status, { error: message, provider_status: upstream.status });
    }

    const output = upstreamData?.candidates?.[0]?.content?.parts?.map(p => p.text || "").join("").trim();
    if (!output) return reply(res, 502, { error: "The AI provider returned no analysis. Please retry." });
    let analysis;
    try { analysis = JSON.parse(output); }
    catch { return reply(res, 502, { error: "The AI provider returned an invalid structured response. Please retry." }); }
    return reply(res, 200, { provider: "Google Gemini", model: MODEL, generated_at: new Date().toISOString(), analysis });
  } catch (error) {
    const message = error?.name === "TimeoutError"
      ? "The AI request timed out. Please retry with a smaller image."
      : "The analysis service could not complete the request.";
    return reply(res, 500, { error: message });
  }
}
