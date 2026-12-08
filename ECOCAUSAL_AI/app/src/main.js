import "./style.css";
import { intelligencePage, initIntelligence } from "./intelligence.js";

const KEY = "ecocausal-ai-v01";
const initial = { observations: [], variables: [], edges: [], study: { title: "", species: "", site: "", protocol: "" } };
let state = load();
let active = "overview";

function load() {
  try { return { ...structuredClone(initial), ...JSON.parse(localStorage.getItem(KEY) || "{}") }; }
  catch { return structuredClone(initial); }
}
function save() { localStorage.setItem(KEY, JSON.stringify(state)); render(); }
function esc(value = "") {
  return String(value).replace(/[&<>"']/g, c => ({ "&":"&amp;", "<":"&lt;", ">":"&gt;", '"':"&quot;", "'":"&#39;" }[c]));
}
function dateLabel(value) {
  if (!value) return "Not recorded";
  const d = new Date(value);
  return Number.isNaN(d.getTime()) ? value : d.toLocaleString();
}
function icon(name) {
  const paths = {
    leaf: '<path d="M20 4c-8 0-14 4-14 11a5 5 0 0 0 5 5c7 0 11-6 9-16Z"/><path d="M4 21c4-6 8-9 14-13"/>',
    grid: '<rect x="3" y="3" width="7" height="7" rx="1"/><rect x="14" y="3" width="7" height="7" rx="1"/><rect x="3" y="14" width="7" height="7" rx="1"/><rect x="14" y="14" width="7" height="7" rx="1"/>',
    flask: '<path d="M9 3h6M10 3v7l-5 8a2 2 0 0 0 2 3h10a2 2 0 0 0 2-3l-5-8V3"/><path d="M8 15h8"/>',
    network: '<circle cx="12" cy="5" r="2.5"/><circle cx="5" cy="18" r="2.5"/><circle cx="19" cy="18" r="2.5"/><path d="m10.7 7.2-4.4 8.6m7-8.6 4.4 8.6M7.5 18h9"/>',
    book: '<path d="M4 5.5A2.5 2.5 0 0 1 6.5 3H20v17H6.5A2.5 2.5 0 0 0 4 22Z"/><path d="M4 5.5V19a3 3 0 0 1 3-3h13"/>',
    download: '<path d="M12 3v12m-5-5 5 5 5-5"/><path d="M4 17v4h16v-4"/>',
    plus: '<path d="M12 5v14M5 12h14"/>',
    check: '<path d="m5 12 4 4L19 6"/>',
    arrow: '<path d="M5 12h14m-6-6 6 6-6 6"/>',
    menu: '<path d="M4 6h16M4 12h16M4 18h16"/>',
    close: '<path d="m6 6 12 12M18 6 6 18"/>'
  };
  return '<svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">' + (paths[name] || "") + "</svg>";
}
const nav = [
  ["overview", "Overview", "grid"],
  ["observations", "Observations", "flask"],
  ["intelligence", "Plant intelligence", "leaf"],
  ["causal", "Causal map", "network"],
  ["study", "Study setup", "book"]
];
function header() {
  return `<header class="topbar">
    <button class="brand" data-page="overview" aria-label="ECOCAUSAL AI home">
      <span class="brand-mark">${icon("leaf")}</span>
      <span><strong>ECOCAUSAL <i>AI</i></strong><small>BENJVMIN243 RESEARCH LAB</small></span>
    </button>
    <div class="top-actions"><span class="offline"><b></b> Local workspace</span><button class="icon-btn" id="export-btn" title="Export research data">${icon("download")}</button></div>
  </header>`;
}
function sidebar() {
  return `<aside class="sidebar"><div class="side-label">WORKSPACE</div>${nav.map(([id,label,ico]) => `<button class="nav-link ${active===id?"active":""}" data-page="${id}">${icon(ico)}<span>${label}</span></button>`).join("")}
  <div class="side-bottom"><div class="mini-brand"><span class="rainbow-line"></span><b>Think scientifically.</b><small>Trace evidence. Test causes.</small></div><span class="version">ECOCAUSAL AI · v0.2</span></div></aside>`;
}
function overview() {
  const obs = state.observations.length;
  const vars = new Set(state.observations.map(x => x.variable)).size;
  return `<section class="page-head"><div><div class="eyebrow">RESEARCH WORKSPACE</div><h1>Plant intelligence, <em>grounded in evidence.</em></h1><p>Organise observations, document biological assumptions and prepare rigorous causal investigations.</p></div><button class="primary" data-page="observations">${icon("plus")} Add observation</button></section>
  <section class="welcome-panel"><div class="welcome-copy"><span class="pill">SCIENTIFIC WORKSPACE</span><h2>${esc(state.study.title || "Your research starts here.")}</h2><p>${state.study.species ? esc(state.study.species) + " · " : ""}${state.study.site ? esc(state.study.site) : "Set up a study, then record plant and environmental measurements."}</p><button class="text-button" data-page="study">Configure study ${icon("arrow")}</button></div><div class="welcome-graphic"><div class="orbit orbit-a"></div><div class="orbit orbit-b"></div><div class="plant-graphic">${icon("leaf")}</div><span class="dot dot-a"></span><span class="dot dot-b"></span></div></section>
  <div class="section-row"><div><div class="eyebrow">YOUR DATA</div><h2>Research snapshot</h2></div><span class="muted">Stored on this device</span></div>
  <div class="stat-grid">
    <article class="stat-card"><span class="stat-icon green">${icon("flask")}</span><small>Observations</small><strong>${obs}</strong><span class="stat-note">Recorded measurements</span></article>
    <article class="stat-card"><span class="stat-icon blue">${icon("network")}</span><small>Proposed relationships</small><strong>${state.edges.length}</strong><span class="stat-note">Documented causal hypotheses</span></article>
    <article class="stat-card"><span class="stat-icon amber">${icon("book")}</span><small>Variables captured</small><strong>${vars}</strong><span class="stat-note">Distinct measured variables</span></article>
  </div>
  <div class="section-row"><div><div class="eyebrow">GET STARTED</div><h2>Research workflow</h2></div></div>
  <div class="workflow-grid">
    <button class="workflow-card" data-page="study"><span class="step">01</span><span class="workflow-icon">${icon("book")}</span><b>Define your study</b><small>Species, site, protocol and study context.</small><span class="card-arrow">${icon("arrow")}</span></button>
    <button class="workflow-card" data-page="observations"><span class="step">02</span><span class="workflow-icon">${icon("flask")}</span><b>Record observations</b><small>Enter measurements with units and provenance.</small><span class="card-arrow">${icon("arrow")}</span></button>
    <button class="workflow-card" data-page="causal"><span class="step">03</span><span class="workflow-icon">${icon("network")}</span><b>Map causal hypotheses</b><small>Describe proposed mechanisms and evidence.</small><span class="card-arrow">${icon("arrow")}</span></button>
  </div>
  <div class="notice"><span class="notice-mark">i</span><div><b>Scientific integrity is built in.</b><p>A causal diagram records assumptions; it does not prove them. ECOCAUSAL AI currently stores and validates research records. It does not yet estimate biological causal effects.</p></div></div>`;
}
function observationsPage() {
  const rows = [...state.observations].reverse();
  return `<section class="page-head"><div><div class="eyebrow">FIELD NOTEBOOK</div><h1>Observations</h1><p>Record plant and environmental measurements with traceable context.</p></div></section>
  <div class="content-grid">
    <section class="panel form-panel"><div class="panel-head"><div><h2>New observation</h2><p>All fields marked * are required.</p></div><span class="panel-icon">${icon("plus")}</span></div>
      <form id="observation-form" class="form-grid">
        <label>Variable name *<input name="variable" required placeholder="e.g. soil_moisture" pattern="[A-Za-z][A-Za-z0-9_ -]*" /></label>
        <label>Measured value *<input name="value" required type="number" step="any" placeholder="e.g. 24.5" /></label>
        <label>Unit *<input name="unit" required placeholder="e.g. %, cm, °C" /></label>
        <label>Observation date & time *<input name="observedAt" required type="datetime-local" /></label>
        <label>Plant / sample ID *<input name="plantId" required placeholder="e.g. maize-01" /></label>
        <label>Plot / location ID *<input name="plotId" required placeholder="e.g. plot-A" /></label>
        <label class="full">Measurement method *<input name="method" required placeholder="Instrument, protocol or method used" /></label>
        <label class="full">Source reference *<input name="source" required placeholder="Field notebook page, dataset ID or file reference" /></label>
        <div class="form-footer full"><span class="muted tiny">Values are saved locally on this device.</span><button class="primary" type="submit">${icon("check")} Save observation</button></div>
      </form>
    </section>
    <section class="panel"><div class="panel-head"><div><h2>Recorded data</h2><p>${rows.length} observation(s)</p></div><button class="subtle-btn" id="export-csv">Export CSV</button></div>
      ${rows.length ? `<div class="table-wrap"><table><thead><tr><th>Variable</th><th>Value</th><th>Sample</th><th>Date</th><th></th></tr></thead><tbody>${rows.map(o=>`<tr><td><b>${esc(o.variable)}</b><small>${esc(o.method)}</small></td><td>${esc(o.value)} ${esc(o.unit)}</td><td>${esc(o.plantId)}<small>${esc(o.plotId)}</small></td><td>${esc(dateLabel(o.observedAt))}</td><td><button class="delete-btn" data-delete-observation="${esc(o.id)}" aria-label="Delete observation">×</button></td></tr>`).join("")}</tbody></table></div>` : emptyState("No observations recorded yet.","Add your first measurement using the form.")}</section>
  </div>`;
}
function emptyState(title, desc) {
  return `<div class="empty-state"><span>${icon("flask")}</span><b>${title}</b><p>${desc}</p></div>`;
}
function causalPage() {
  const vars = [...new Set([...state.observations.map(x=>x.variable), ...state.variables])].sort();
  return `<section class="page-head"><div><div class="eyebrow">BIOLOGICAL KNOWLEDGE</div><h1>Causal map</h1><p>Document proposed relationships between variables and the evidence behind each assumption.</p></div></section>
  <div class="notice warning"><span class="notice-mark">!</span><div><b>Hypotheses are not causal proof.</b><p>Only add a directed edge when you can explain its scientific rationale. Record the evidence status honestly; a DAG cannot establish direction or remove confounding by itself.</p></div></div>
  <div class="content-grid causal-grid">
    <section class="panel"><div class="panel-head"><div><h2>Add a proposed relationship</h2><p>Connect variables in a hypothesised direction.</p></div><span class="panel-icon">${icon("network")}</span></div>
      <form id="edge-form" class="form-grid">
        <label>Cause / exposure *<input name="source" required list="variable-options" placeholder="e.g. soil_moisture" /></label>
        <label>Effect / outcome *<input name="target" required list="variable-options" placeholder="e.g. stomatal_conductance" /></label>
        <datalist id="variable-options">${vars.map(v=>`<option value="${esc(v)}"></option>`).join("")}</datalist>
        <label class="full">Scientific rationale *<textarea name="rationale" required rows="3" placeholder="Explain the biological process or mechanism proposed."></textarea></label>
        <label class="full">Evidence status *<select name="status"><option value="hypothesis">Hypothesis — not yet tested</option><option value="supported">Supported by relevant evidence</option><option value="established">Established mechanism (cite evidence in rationale)</option><option value="unverified">Unverified / uncertain</option></select></label>
        <div class="form-footer full"><span class="muted tiny">Cycles and self-links are rejected.</span><button class="primary" type="submit">${icon("plus")} Add relationship</button></div>
      </form>
    </section>
    <section class="panel"><div class="panel-head"><div><h2>Proposed causal structure</h2><p>${state.edges.length} relationship(s) documented</p></div></div>
      ${state.edges.length ? `<div class="edge-list">${state.edges.map((e,i)=>`<article class="edge-item"><div class="edge-flow"><span>${esc(e.source)}</span><b>→</b><span>${esc(e.target)}</span></div><p>${esc(e.rationale)}</p><div class="edge-meta"><span class="status ${e.status}">${esc(e.status)}</span><small>${dateLabel(e.createdAt)}</small><button class="delete-btn" data-delete-edge="${i}">Remove</button></div></article>`).join("")}</div>` : emptyState("No relationships mapped.","Add a scientifically reasoned relationship to begin your causal map.")}</section>
  </div>`;
}
function studyPage() {
  return `<section class="page-head"><div><div class="eyebrow">RESEARCH CONTEXT</div><h1>Study setup</h1><p>Define the context needed to interpret observations and compare studies.</p></div></section>
  <section class="panel study-panel"><div class="panel-head"><div><h2>Study metadata</h2><p>These details will be included in your exported research record.</p></div><span class="panel-icon">${icon("book")}</span></div>
  <form id="study-form" class="form-grid">
    <label class="full">Study title *<input name="title" required value="${esc(state.study.title)}" placeholder="e.g. Maize response to soil water availability" /></label>
    <label>Plant species *<input name="species" required value="${esc(state.study.species)}" placeholder="e.g. Zea mays" /></label>
    <label>Study site *<input name="site" required value="${esc(state.study.site)}" placeholder="Location, district, country" /></label>
    <label class="full">Study protocol / methods *<textarea name="protocol" required rows="4" placeholder="Describe sampling, treatments, replication and measurement schedule.">${esc(state.study.protocol)}</textarea></label>
    <div class="form-footer full"><span class="muted tiny">Complete study metadata before interpreting results.</span><button class="primary" type="submit">${icon("check")} Save study details</button></div>
  </form></section>
  <div class="notice"><span class="notice-mark">i</span><div><b>Data ownership and privacy</b><p>Research records remain in this browser's local storage until you export or clear them. This version does not sync data to a server or create cloud backups. Export regularly and protect your device.</p></div></div>`;
}
function render() {
  const pages = { overview, observations: observationsPage, intelligence: intelligencePage, causal: causalPage, study: studyPage };
  document.querySelector("#app").innerHTML = header() + `<div class="shell">` + sidebar() + `<main class="main">${(pages[active] || overview)()}</main></div><footer class="mobile-nav">${nav.map(([id,label,ico])=>`<button class="${active===id?"active":""}" data-page="${id}">${icon(ico)}<small>${label}</small></button>`).join("")}</footer><div id="toast" class="toast" role="status"></div>`;
  if (active === "intelligence") initIntelligence();
}
function toast(message) {
  const el = document.querySelector("#toast");
  if (!el) return;
  el.textContent = message;
  el.classList.add("show");
  setTimeout(() => el.classList.remove("show"), 2600);
}
async function exportJSON() {
  try {
    const metadata = JSON.parse(localStorage.getItem("ecocausal-intelligence-v1") || "[]");
    const db = await new Promise((resolve, reject) => {
      const request = indexedDB.open("ecocausal-photo-v1", 1);
      request.onupgradeneeded = () => request.result.createObjectStore("photos");
      request.onsuccess = () => resolve(request.result);
      request.onerror = () => reject(request.error);
    });
    const photos = await Promise.all(metadata.map(async record => {
      const blob = await new Promise((resolve, reject) => {
        const request = db.transaction("photos").objectStore("photos").get(record.id);
        request.onsuccess = () => resolve(request.result || null);
        request.onerror = () => reject(request.error);
      });
      if (!blob) return { ...record, imageDataUrl: null };
      const imageDataUrl = await new Promise((resolve, reject) => {
        const reader = new FileReader();
        reader.onload = () => resolve(reader.result);
        reader.onerror = () => reject(reader.error);
        reader.readAsDataURL(blob);
      });
      return { ...record, imageDataUrl };
    }));
    db.close();
    const backup = { app: "ECOCAUSAL AI", version: "0.2.0", exportedAt: new Date().toISOString(), study: state.study, observations: state.observations, causalHypotheses: state.edges, plantImages: photos };
    downloadBlob(new Blob([JSON.stringify(backup, null, 2)], {type:"application/json"}), "ecocausal-research-backup.json");
    toast("Research data and image backups exported.");
  } catch (error) { toast("Export failed: " + error.message); }
}
function downloadBlob(blob, name) {
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url; a.download = name; a.click();
  URL.revokeObjectURL(url);
}
function exportCSV() {
  const fields = ["id","variable","value","unit","observedAt","plantId","plotId","method","source"];
  const quote = v => '"' + String(v ?? "").replace(/"/g, '""') + '"';
  const csv = [fields.join(","), ...state.observations.map(o=>fields.map(f=>quote(o[f])).join(","))].join("\n");
  downloadBlob(new Blob([csv], {type:"text/csv;charset=utf-8"}), "ecocausal-observations.csv");
}
function wouldCreateCycle(source, target) {
  const graph = new Map();
  for (const e of state.edges) {
    if (!graph.has(e.source)) graph.set(e.source, []);
    graph.get(e.source).push(e.target);
  }
  const stack = [target], seen = new Set();
  while (stack.length) {
    const node = stack.pop();
    if (node === source) return true;
    if (seen.has(node)) continue;
    seen.add(node);
    stack.push(...(graph.get(node) || []));
  }
  return false;
}
document.addEventListener("click", event => {
  const page = event.target.closest("[data-page]");
  if (page) { active = page.dataset.page; render(); window.scrollTo({top:0,behavior:"smooth"}); return; }
  if (event.target.closest("#export-btn")) { exportJSON(); toast("Research backup exported."); return; }
  const delObs = event.target.closest("[data-delete-observation]");
  if (delObs) { state.observations = state.observations.filter(o=>o.id!==delObs.dataset.deleteObservation); save(); toast("Observation removed."); return; }
  const delEdge = event.target.closest("[data-delete-edge]");
  if (delEdge) { state.edges.splice(Number(delEdge.dataset.deleteEdge),1); save(); toast("Relationship removed."); return; }
  if (event.target.closest("#export-csv")) { exportCSV(); toast("CSV exported."); }
});
document.addEventListener("submit", event => {
  event.preventDefault();
  const form = event.target;
  const data = Object.fromEntries(new FormData(form).entries());
  if (form.id === "study-form") {
    state.study = data; save(); toast("Study details saved.");
  } else if (form.id === "observation-form") {
    const value = Number(data.value);
    if (!Number.isFinite(value)) { toast("Enter a valid finite number."); return; }
    state.observations.push({...data, value, id: crypto.randomUUID(), observedAt: new Date(data.observedAt).toISOString()});
    save(); toast("Observation saved to this device.");
  } else if (form.id === "edge-form") {
    const source = data.source.trim(), target = data.target.trim();
    if (source === target) { toast("A variable cannot cause itself in this graph."); return; }
    if (wouldCreateCycle(source,target)) { toast("This link would create a cycle. Check the direction."); return; }
    if (state.edges.some(e=>e.source===source && e.target===target)) { toast("This relationship already exists."); return; }
    state.edges.push({...data, source, target, id:crypto.randomUUID(), createdAt:new Date().toISOString()});
    state.variables = [...new Set([...state.variables,source,target])];
    save(); toast("Hypothesised relationship recorded.");
  }
});
if ("serviceWorker" in navigator && location.protocol !== "file:") {
  window.addEventListener("load", () => navigator.serviceWorker.register("./sw.js").catch(()=>{}));
}
render();
document.querySelector("#app").addEventListener("ecocausal-refresh", () => render());
