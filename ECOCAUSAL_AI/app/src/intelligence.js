import { Camera, CameraResultType, CameraSource } from "@capacitor/camera";
import { Capacitor } from "@capacitor/core";

const DB = "ecocausal-photo-v1";
const STORE = "photos";
const META = "ecocausal-intelligence-v1";
const ENDPOINT_KEY = "ecocausal-cloud-endpoint-v1";
const DEFAULT_ENDPOINT = "https://ecocausal-ai-intelligence-api.vercel.app/api/plant-analysis";
const MAX_INPUT_BYTES = 15 * 1024 * 1024;
let photoId = null;
let previewUrl = null;
let busy = false;

const endpoint = () => (localStorage.getItem(ENDPOINT_KEY) || DEFAULT_ENDPOINT).trim();
const records = () => {
  try { const value = JSON.parse(localStorage.getItem(META) || "[]"); return Array.isArray(value) ? value : []; }
  catch { return []; }
};
const notify = message => {
  const el = document.querySelector("#toast");
  if (!el) return;
  el.textContent = message;
  el.classList.add("show");
  setTimeout(() => el.classList.remove("show"), 3000);
};
const esc = value => String(value ?? "").replace(/[&<>"']/g, c => ({
  "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;"
}[c]));

function openDb() {
  return new Promise((resolve, reject) => {
    const request = indexedDB.open(DB, 1);
    request.onupgradeneeded = () => {
      if (!request.result.objectStoreNames.contains(STORE)) request.result.createObjectStore(STORE);
    };
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error || new Error("Local image storage could not be opened."));
  });
}
async function putPhoto(id, blob) {
  const db = await openDb();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(STORE, "readwrite");
    tx.objectStore(STORE).put(blob, id);
    tx.oncomplete = () => { db.close(); resolve(); };
    tx.onerror = () => { db.close(); reject(tx.error || new Error("Image could not be saved locally.")); };
    tx.onabort = () => { db.close(); reject(tx.error || new Error("Image save was cancelled.")); };
  });
}
async function getPhoto(id) {
  if (!id) return null;
  const db = await openDb();
  return new Promise((resolve, reject) => {
    const request = db.transaction(STORE).objectStore(STORE).get(id);
    request.onsuccess = () => { const value = request.result || null; db.close(); resolve(value); };
    request.onerror = () => { db.close(); reject(request.error || new Error("Could not retrieve the selected image.")); };
  });
}
async function deletePhoto(id) {
  const db = await openDb();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(STORE, "readwrite");
    tx.objectStore(STORE).delete(id);
    tx.oncomplete = () => { db.close(); resolve(); };
    tx.onerror = () => { db.close(); reject(tx.error); };
  });
}

export function intelligencePage() {
  const rows = records().slice().reverse();
  const history = rows.length
    ? '<div class="image-record-list">' + rows.map(record =>
      '<article class="image-record"><div class="record-thumb" data-thumb-id="' + esc(record.id) + '">🌿</div>' +
      '<div class="record-info"><b>' + esc(record.species || record.plantId || "Unidentified sample") + '</b>' +
      '<small>' + esc(record.part) + ' · ' + esc(record.concern) + ' · ' + new Date(record.createdAt).toLocaleString() + '</small>' +
      '<p>' + esc(record.context || "No field context supplied") + '</p></div>' +
      '<button class="delete-btn" data-delete-image="' + esc(record.id) + '">Delete</button></article>'
    ).join("") + '</div>'
    : '<div class="empty-state"><span>📷</span><b>No image records yet</b><p>Saved images and field context will appear here.</p></div>';

  return '<section class="page-head"><div><div class="eyebrow">CAMERA · COMPUTER VISION · SCIENTIFIC REASONING</div>' +
    '<h1>Plant intelligence</h1><p>A guided plant-image workflow combining image-quality checks, transparent local measurements and AI-assisted differential reasoning.</p></div></section>' +
    '<div class="intelligence-grid"><section class="panel"><div class="panel-head"><div><h2>1. Capture specimen</h2><p>Take a photograph or choose an existing image.</p></div><span class="panel-icon">📷</span></div>' +
    '<div class="camera-actions"><button class="primary" id="camera-capture">📷 Open camera</button>' +
    '<label class="subtle-btn upload-label" for="plant-image-file">Choose image</label>' +
    '<input id="plant-image-file" type="file" accept="image/jpeg,image/png,image/webp,image/heic,image/heif" capture="environment" hidden></div>' +
    '<div class="image-preview" id="image-preview"><div class="preview-empty">Your selected plant image will appear here.</div></div>' +
    '<div id="capture-status" class="tiny muted" aria-live="polite">No image selected. Use good natural light and include the affected and healthy tissue.</div>' +
    '<div class="form-grid intelligence-form"><label>Plant / sample ID<input id="image-plant-id" placeholder="e.g. tomato-01"></label>' +
    '<label>Species (if known)<input id="image-species" placeholder="e.g. Solanum lycopersicum"></label>' +
    '<label>Plant part<select id="image-part"><option>Leaf</option><option>Stem</option><option>Root</option><option>Flower</option><option>Fruit</option><option>Whole plant</option><option>Other</option></select></label>' +
    '<label>Observed concern<select id="image-concern"><option>General observation</option><option>Yellowing</option><option>Wilting</option><option>Spots or lesions</option><option>Necrosis / browning</option><option>Deformation</option><option>Insect damage</option><option>Growth change</option><option>Unknown / investigate</option></select></label>' +
    '<label class="full">Field context<textarea id="image-context" rows="3" placeholder="Recent rainfall, irrigation, soil moisture, fertilizer, pesticide use, symptom age and spread…"></textarea></label></div>' +
    '<div class="form-footer"><span class="muted tiny">Original image stays on this device.</span><button class="primary" id="save-image" disabled>Save specimen record</button></div></section>' +

    '<section class="panel"><div class="panel-head"><div><h2>2. Analyse specimen</h2><p>Local screening plus optional Gemini vision reasoning.</p></div><span class="panel-icon">⌁</span></div>' +
    '<div id="analysis-result" class="analysis-result"><div class="empty-state"><span>⌕</span><b>Awaiting specimen</b><p>Capture or select a plant image to begin.</p></div></div>' +
    '<button class="primary wide" id="analyse-image" disabled>Run local image screening</button>' +
    '<div class="scientific-note"><b>Scientific boundary</b><p>Pixel measurements are descriptive image features. They are not validated disease, pest or nutrient diagnoses and cannot establish causation.</p></div>' +
    '<div class="cloud-box"><div class="eyebrow">AI RESEARCH ASSISTANT</div><h3>Advanced plant-image reasoning</h3>' +
    '<p>Gemini vision evaluates visible evidence, considers alternative explanations, identifies uncertainty and proposes discriminating follow-up tests. The server holds the API key; it is not embedded in this app.</p>' +
    '<div class="camera-actions"><button class="subtle-btn" id="check-ai-service">Check AI service</button><span id="ai-status" class="tiny muted" aria-live="polite">Not checked</span></div>' +
    '<button class="primary wide" id="cloud-analyse" disabled>Run AI scientific analysis</button>' +
    '<p class="tiny muted">The image is uploaded only after this button is pressed. Do not upload confidential or unpublished images to a free-tier service; provider data-use terms may apply.</p>' +
    '<div id="cloud-result" class="cloud-result" aria-live="polite">AI report will appear here.</div></div></section></div>' +
    '<section class="panel records-panel"><div class="panel-head"><div><h2>Specimen records</h2><p>' + rows.length + ' saved image record(s)</p></div></div>' + history + '</section>';
}

function imageToJpeg(blob) {
  return new Promise((resolve, reject) => {
    const decode = typeof createImageBitmap === "function"
      ? createImageBitmap(blob).then(bitmap => ({ width: bitmap.width, height: bitmap.height, draw: (ctx, w, h) => ctx.drawImage(bitmap, 0, 0, w, h), close: () => bitmap.close?.() }))
      : new Promise((ok, no) => {
        const url = URL.createObjectURL(blob);
        const image = new Image();
        image.onload = () => ok({ width: image.naturalWidth, height: image.naturalHeight, draw: (ctx, w, h) => ctx.drawImage(image, 0, 0, w, h), close: () => URL.revokeObjectURL(url) });
        image.onerror = () => { URL.revokeObjectURL(url); no(new Error("This image format could not be decoded. Try a JPEG or PNG photo.")); };
        image.src = url;
      });
    decode.then(source => {
      try {
        if (!source.width || !source.height) throw new Error("The selected image has invalid dimensions.");
        const scale = Math.min(1, 1600 / Math.max(source.width, source.height));
        const canvas = document.createElement("canvas");
        canvas.width = Math.max(1, Math.round(source.width * scale));
        canvas.height = Math.max(1, Math.round(source.height * scale));
        const ctx = canvas.getContext("2d", { alpha: false });
        if (!ctx) throw new Error("Image processing is unavailable on this device.");
        ctx.fillStyle = "#ffffff";
        ctx.fillRect(0, 0, canvas.width, canvas.height);
        source.draw(ctx, canvas.width, canvas.height);
        source.close();
        canvas.toBlob(result => result ? resolve({ blob: result, width: canvas.width, height: canvas.height }) : reject(new Error("Image compression failed. Please choose another photo.")), "image/jpeg", 0.88);
      } catch (error) { source.close(); reject(error); }
    }).catch(reject);
  });
}

async function acceptImage(file) {
  if (!file) return;
  if (!String(file.type || "").startsWith("image/")) {
    notify("The selected file is not a supported image.");
    return;
  }
  if (file.size > MAX_INPUT_BYTES) {
    notify("Choose an image smaller than 15 MB.");
    return;
  }
  const status = document.querySelector("#capture-status");
  status.textContent = "Preparing image securely on this device…";
  try {
    const prepared = await imageToJpeg(file);
    const jpeg = prepared.blob;
    const id = crypto.randomUUID();
    await putPhoto(id, jpeg);
    photoId = id;
    if (previewUrl) URL.revokeObjectURL(previewUrl);
    previewUrl = URL.createObjectURL(jpeg);
    document.querySelector("#image-preview").innerHTML = '<img src="' + previewUrl + '" alt="Selected plant specimen photograph">';
    document.querySelector("#save-image").disabled = false;
    document.querySelector("#analyse-image").disabled = false;
    document.querySelector("#cloud-analyse").disabled = false;
    document.querySelector("#analysis-result").innerHTML = '<div class="empty-state"><span>✓</span><b>Image ready</b><p>Run local screening first, then request AI analysis for a deeper report.</p></div>';
    document.querySelector("#cloud-result").textContent = "Ready. The image has not been uploaded.";
    status.textContent = "Image prepared · " + prepared.width + " × " + prepared.height + " pixels · stored locally.";
  } catch (error) {
    status.textContent = "Image preparation failed: " + error.message;
    notify(error.message);
  }
}

async function openCamera() {
  const input = document.querySelector("#plant-image-file");
  const status = document.querySelector("#capture-status");
  if (busy) return;
  if (!Capacitor.isNativePlatform()) {
    input.click();
    return;
  }
  status.textContent = "Requesting camera permission…";
  try {
    await Camera.requestPermissions({ permissions: ["camera", "photos"] });
    const photo = await Camera.getPhoto({
      quality: 92,
      width: 1800,
      allowEditing: false,
      correctOrientation: true,
      saveToGallery: false,
      resultType: CameraResultType.Uri,
      source: CameraSource.Camera
    });
    if (!photo?.webPath) throw new Error("The camera returned no readable image.");
    const response = await fetch(photo.webPath);
    if (!response.ok) throw new Error("Could not read the captured photo.");
    const blob = await response.blob();
    await acceptImage(new File([blob], "ecocausal-capture.jpg", { type: blob.type || "image/jpeg" }));
  } catch (error) {
    if (/cancel|user cancelled|user canceled/i.test(String(error?.message || error))) {
      status.textContent = "Camera capture cancelled.";
      return;
    }
    status.textContent = "Native camera unavailable. Opening Android image/camera picker…";
    notify("Camera permission or capture failed. Use the Android picker as a fallback.");
    input.click();
  }
}

async function calculateImageFeatures(blob) {
  const bitmap = await createImageBitmap(blob);
  const width = 256;
  const height = Math.max(1, Math.round(width * bitmap.height / bitmap.width));
  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = Math.min(256, height);
  const ctx = canvas.getContext("2d", { willReadFrequently: true });
  if (!ctx) { bitmap.close?.(); throw new Error("Canvas analysis is not supported."); }
  ctx.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
  bitmap.close?.();
  const pixels = ctx.getImageData(0, 0, canvas.width, canvas.height).data;
  let green = 0, yellow = 0, brown = 0, plantLike = 0, luminance = 0, saturationSum = 0, n = 0;
  for (let i = 0; i < pixels.length; i += 4) {
    const r = pixels[i], g = pixels[i + 1], b = pixels[i + 2];
    const max = Math.max(r, g, b), min = Math.min(r, g, b);
    const saturation = max ? (max - min) / max : 0;
    const lum = 0.2126 * r + 0.7152 * g + 0.0722 * b;
    luminance += lum; saturationSum += saturation; n++;
    const isGreen = g > r * 1.08 && g > b * 1.04 && saturation > 0.16 && g > 35;
    const isYellow = r > 85 && g > 65 && r > b * 1.18 && g > b * 1.12 && Math.abs(r - g) < 100 && saturation > 0.18;
    const isBrown = r > g * 1.12 && g > b * 1.12 && r < 190 && g < 155 && saturation > 0.18;
    if (isGreen) green++;
    if (isYellow) yellow++;
    if (isBrown) brown++;
    if (isGreen || isYellow || isBrown) plantLike++;
  }
  const brightness = luminance / Math.max(1, n);
  return {
    green: green / Math.max(1, n) * 100,
    yellow: yellow / Math.max(1, n) * 100,
    brown: brown / Math.max(1, n) * 100,
    colourCandidate: plantLike / Math.max(1, n) * 100,
    brightness,
    meanSaturation: saturationSum / Math.max(1, n)
  };
}

function renderLocalReport(metrics) {
  const observations = [];
  if (metrics.brightness < 45) observations.push("The image is very dark; colour classification may be unreliable.");
  else if (metrics.brightness > 225) observations.push("The image is very bright; highlights may obscure tissue detail.");
  else observations.push("Mean image brightness is within a usable screening range.");
  if (metrics.colourCandidate < 8) observations.push("Few pixels match the broad green/yellow/brown colour masks. The frame may contain substantial background or a non-leaf plant part.");
  if (metrics.yellow > 8) observations.push("Yellow-like pixels are present. Possible explanations include chlorosis, natural senescence, tissue age, lighting or background colour.");
  if (metrics.brown > 5) observations.push("Brown-like pixels are present. Possible explanations include necrosis, senescence, physical injury, desiccation or soil/background pixels.");
  if (metrics.green > 0 && metrics.yellow < 3 && metrics.brown < 3) observations.push("The simple colour screen found little yellow/brown signal. This does not exclude disease, pests or physiological stress.");
  const item = (label, value) => '<div><b>' + value.toFixed(1) + '%</b><small>' + label + '</small></div>';
  const list = observations.map(text => "<li>" + esc(text) + "</li>").join("");
  document.querySelector("#analysis-result").innerHTML =
    '<div class="metric-grid">' + item("Green-like pixels", metrics.green) + item("Yellow-like pixels", metrics.yellow) + item("Brown-like pixels", metrics.brown) + '</div>' +
    '<h3>Measured image properties</h3><ul><li>Mean brightness: ' + metrics.brightness.toFixed(1) + ' / 255.</li>' +
    '<li>Mean saturation: ' + (metrics.meanSaturation * 100).toFixed(1) + '%.</li>' +
    '<li>Broad colour-candidate fraction: ' + metrics.colourCandidate.toFixed(1) + '%.</li></ul>' +
    '<h3>Screening observations</h3><ul>' + list + '</ul>' +
    '<div class="scientific-note"><b>Interpretation</b><p>These are image-level colour proxies, not a segmented plant mask or validated pathology model. Background, cultivar, leaf age, camera processing and illumination can change the values.</p></div>';
  return metrics;
}

function reportToText(value) {
  if (typeof value === "string") {
    try { value = JSON.parse(value); } catch { return value; }
  }
  if (!value || typeof value !== "object") return String(value ?? "No analysis returned.");
  const lines = [];
  const add = (heading, val) => {
    if (val == null || val === "") return;
    lines.push(heading.toUpperCase());
    if (Array.isArray(val)) {
      val.forEach(item => {
        if (typeof item === "string") lines.push("• " + item);
        else if (item && typeof item === "object") {
          const title = item.hypothesis || item.name || item.observation || item.method || "Finding";
          lines.push("• " + title);
          Object.entries(item).filter(([key, v]) => !["hypothesis", "name", "observation", "method"].includes(key) && v != null)
            .forEach(([key, v]) => lines.push("  " + key.replace(/_/g, " ") + ": " + (Array.isArray(v) ? v.join("; ") : typeof v === "object" ? JSON.stringify(v) : v)));
        }
      });
    } else if (typeof val === "object") {
      Object.entries(val).forEach(([key, v]) => lines.push(key.replace(/_/g, " ") + ": " + (typeof v === "object" ? JSON.stringify(v) : v)));
    } else lines.push(String(val));
    lines.push("");
  };
  add("Executive summary", value.summary);
  add("Visible observations", value.visible_observations);
  add("Differential hypotheses", value.competing_hypotheses || value.hypotheses);
  add("Recommended verification", value.recommended_checks || value.next_steps);
  add("Causal interpretation", value.causal_interpretation);
  add("Image quality", value.image_quality);
  add("Safety and limitations", value.safety_note);
  return lines.join("\n").trim() || JSON.stringify(value, null, 2);
}

async function checkAiService() {
  const status = document.querySelector("#ai-status");
  const output = document.querySelector("#cloud-result");
  status.textContent = "Checking…";
  try {
    const response = await fetch(endpoint(), { method: "GET", headers: { Accept: "application/json" }, cache: "no-store" });
    const data = await response.json().catch(() => ({}));
    if (!response.ok) throw new Error(data.error || ("HTTP " + response.status));
    if (data.status !== "configured") throw new Error("Server is reachable but the AI provider key is not configured.");
    status.textContent = "Connected · " + (data.model || "Gemini");
    output.textContent = "AI service is online. Provider: " + (data.provider || "Gemini") + ". Model: " + (data.model || "configured model") + ". Choose a specimen and run AI scientific analysis.";
  } catch (error) {
    status.textContent = "Connection failed";
    output.textContent = "AI connection check failed: " + error.message + ". Local image screening remains available.";
  }
}

async function runAiAnalysis() {
  const button = document.querySelector("#cloud-analyse");
  const output = document.querySelector("#cloud-result");
  if (!photoId || busy) return;
  busy = true;
  button.disabled = true;
  button.textContent = "Analysing specimen…";
  output.textContent = "Preparing the image and sending it to the secure ECOCAUSAL AI service. This may take several seconds…";
  try {
    const blob = await getPhoto(photoId);
    if (!blob) throw new Error("The selected specimen image is missing. Capture or select it again.");
    const base64 = await new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => resolve(String(reader.result).split(",")[1] || "");
      reader.onerror = () => reject(reader.error || new Error("Could not encode the image."));
      reader.readAsDataURL(blob);
    });
    if (!base64) throw new Error("Image encoding returned empty data.");
    const payload = {
      image_base64: base64,
      mime_type: blob.type || "image/jpeg",
      context: {
        species: document.querySelector("#image-species").value.trim(),
        plant_id: document.querySelector("#image-plant-id").value.trim(),
        plant_part: document.querySelector("#image-part").value,
        visible_concern: document.querySelector("#image-concern").value,
        field_context: document.querySelector("#image-context").value.trim()
      }
    };
    const response = await fetch(endpoint(), {
      method: "POST",
      headers: { "Content-Type": "application/json", Accept: "application/json" },
      body: JSON.stringify(payload),
      cache: "no-store"
    });
    const data = await response.json().catch(() => ({ error: "The AI server returned a non-JSON response." }));
    if (!response.ok) {
      const message = data.error || ("AI service returned HTTP " + response.status);
      if (response.status === 429) throw new Error(message + " Wait before trying again; do not repeatedly resubmit.");
      if (response.status === 413) throw new Error(message + " Choose a smaller or clearer photograph.");
      throw new Error(message);
    }
    output.textContent = reportToText(data.analysis || data);
  } catch (error) {
    output.textContent = "AI analysis could not be completed: " + error.message + "\n\nYour specimen image remains stored locally. Check the AI connection and try again later.";
  } finally {
    busy = false;
    button.disabled = !photoId;
    button.textContent = "Run AI scientific analysis";
  }
}

export function initIntelligence() {
  if (!document.querySelector("#plant-image-file")) return;
  const input = document.querySelector("#plant-image-file");
  document.querySelector("#camera-capture").onclick = openCamera;
  input.onchange = event => {
    const file = event.target.files?.[0];
    if (file) acceptImage(file);
    event.target.value = "";
  };
  document.querySelector("#analyse-image").onclick = async () => {
    const button = document.querySelector("#analyse-image");
    if (!photoId || busy) return;
    button.disabled = true;
    button.textContent = "Screening image…";
    try { renderLocalReport(await calculateImageFeatures(await getPhoto(photoId))); }
    catch (error) { document.querySelector("#analysis-result").textContent = "Local screening failed: " + error.message; }
    finally { button.disabled = !photoId; button.textContent = "Run local image screening"; }
  };
  document.querySelector("#cloud-analyse").onclick = runAiAnalysis;
  document.querySelector("#check-ai-service").onclick = checkAiService;
  document.querySelector("#save-image").onclick = () => {
    if (!photoId) return;
    const all = records();
    if (all.some(record => record.id === photoId)) return notify("This specimen is already saved.");
    all.push({
      id: photoId,
      plantId: document.querySelector("#image-plant-id").value.trim(),
      species: document.querySelector("#image-species").value.trim(),
      part: document.querySelector("#image-part").value,
      concern: document.querySelector("#image-concern").value,
      context: document.querySelector("#image-context").value.trim(),
      createdAt: new Date().toISOString()
    });
    localStorage.setItem(META, JSON.stringify(all));
    notify("Specimen record saved on this device.");
    document.querySelector("#app").dispatchEvent(new CustomEvent("ecocausal-refresh"));
  };
  document.querySelectorAll("[data-thumb-id]").forEach(async element => {
    try {
      const blob = await getPhoto(element.dataset.thumbId);
      if (blob) element.innerHTML = '<img src="' + URL.createObjectURL(blob) + '" alt="Saved specimen">';
    } catch { /* Keep the placeholder if a record has no local image. */ }
  });
  document.querySelectorAll("[data-delete-image]").forEach(element => {
    element.onclick = async () => {
      const id = element.dataset.deleteImage;
      try { await deletePhoto(id); } catch (error) { notify("Could not delete image: " + error.message); return; }
      localStorage.setItem(META, JSON.stringify(records().filter(record => record.id !== id)));
      notify("Specimen record deleted.");
      document.querySelector("#app").dispatchEvent(new CustomEvent("ecocausal-refresh"));
    };
  });
  document.querySelector("#ai-status").textContent = "Ready to connect";
}
