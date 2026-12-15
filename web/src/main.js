import "./style.css";
const KEY="ecocausal.research.v1", app=document.querySelector("#app");
const state={tab:"workspace",saved:readSaved(),result:null};
function readSaved(){try{return JSON.parse(localStorage.getItem(KEY)||"[]")}catch{return[]}}
function persist(){localStorage.setItem(KEY,JSON.stringify(state.saved))}
function esc(v){return String(v??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]))}
function n(v){const x=Number(v);return Number.isFinite(x)?x:NaN}
function f(v,d=4){return Number.isFinite(v)?Number(v).toLocaleString(undefined,{maximumFractionDigits:d}):"—"}
function rowStandard(id,c,a){return '<tr><td><input data-k="id" value="'+esc(id)+'"></td><td><input data-k="x" type="number" step="any" value="'+esc(c)+'"></td><td><input data-k="y" type="number" step="any" value="'+esc(a)+'"></td><td><button class="remove">×</button></td></tr>'}
function rowSample(id,reads){return '<tr><td><input data-k="id" value="'+esc(id)+'"></td><td><input data-k="reads" value="'+esc(reads)+'" placeholder="0.321, 0.325, 0.319"></td><td><button class="remove">×</button></td></tr>'}
function tableRows(sel){return Array.from(document.querySelectorAll(sel+" tr")).map(tr=>{const o={};tr.querySelectorAll("[data-k]").forEach(x=>o[x.dataset.k]=x.value.trim());return o})}
function shell(){
 app.innerHTML='<div class="layout"><aside class="side"><div class="brand"><img src="/brand.svg"><div><b>ECOCAUSAL AI</b><small>SCIENTIFIC INTELLIGENCE</small></div></div><div class="tag">RESEARCH WORKSPACE</div><nav><button data-tab="workspace">▦ &nbsp; Research workspace</button><button data-tab="assistant">✳ &nbsp; Scientific assistant</button><button data-tab="library">◫ &nbsp; Experiment library</button></nav><div class="sidefoot"><b><i></i> Local-first beta</b><small>Experiments are saved in this browser.</small><p>A BENJVMIN243 TECH INNOVATION<br><span>Evidence before confidence.</span></p></div></aside><main><header><span>ECOCAUSAL <em>/</em> '+state.tab.toUpperCase()+'</span><label>BETA · 0.1</label></header><section id="view"></section></main></div>';
 app.querySelectorAll("[data-tab]").forEach(b=>b.onclick=()=>{state.tab=b.dataset.tab;shell()});
 if(state.tab==="workspace")workspace();else if(state.tab==="assistant")assistant();else library();
}
function workspace(){
 const v=document.querySelector("#view");
 v.innerHTML='<div class="hero"><div><small>BOTANY · BIOCHEMISTRY · DATA SCIENCE</small><h1>Research, with <i>evidence.</i></h1><p>Convert laboratory measurements into traceable calculations, interpretable results and reproducible reports.</p></div><div class="hero-mark">243<span>✳</span></div></div><div class="metrics"><div><small>EXPERIMENTS SAVED</small><b>'+state.saved.length+'</b><span>On this device</span></div><div><small>CALCULATION ENGINE</small><b>Ready</b><span>Calibration + statistics</span></div><div><small>AI ASSISTANT</small><b id="ai-status">Checking</b><span>Protected backend</span></div></div><div class="section"><div><h2>New biochemical analysis</h2><p>Build a standard curve and quantify unknown samples.</p></div><span>01 / EXPERIMENT</span></div><form id="experiment" class="panel"><div class="grid"><label class="wide">Experiment title<input name="title" required value="Total phenolic content — guava peel"></label><label>Botanical source<input name="species" value="Psidium guajava"></label><label>Plant tissue<input name="tissue" value="Fruit peel"></label><label>Assay<select name="assay"><option>Total phenolic content (TPC)</option><option>Total flavonoid content (TFC)</option><option>Protein concentration</option><option>Reducing sugar</option><option>Pigment quantification</option><option>Other spectrophotometric assay</option></select></label><label>Wavelength (nm)<input name="wavelength" type="number" min="1" max="2000" value="765" required></label><label>Blank absorbance<input name="blank" type="number" step="any" value="0"></label><label>Dilution factor<input name="dilution" type="number" min="0.000001" step="any" value="1" required></label><label class="wide">Method / extraction notes<textarea name="method" rows="2">Record the actual extraction and assay protocol before interpreting results.</textarea></label></div><div class="data"><div class="datahead"><div><small>CALIBRATION</small><h3>Standard curve</h3><p>Concentration and measured absorbance for each standard.</p></div><button type="button" class="light" id="add-standard">＋ Add standard</button></div><div class="tablewrap"><table><thead><tr><th>Standard</th><th>Concentration</th><th>Absorbance</th><th></th></tr></thead><tbody id="standards">'+rowStandard("S1","0","0")+rowStandard("S2","20","0.145")+rowStandard("S3","40","0.291")+rowStandard("S4","60","0.438")+rowStandard("S5","80","0.584")+rowStandard("S6","100","0.731")+'</tbody></table></div><small class="hint">Reported concentration uses the same unit as your standards, e.g. mg/L GAE.</small></div><div class="data"><div class="datahead"><div><small>UNKNOWN SAMPLES</small><h3>Sample readings</h3><p>Enter replicate absorbance readings separated by commas.</p></div><button type="button" class="light" id="add-sample">＋ Add sample</button></div><div class="tablewrap"><table><thead><tr><th>Sample ID</th><th>Absorbance replicates</th><th></th></tr></thead><tbody id="samples">'+rowSample("GUAVA-01","0.392, 0.401, 0.397")+rowSample("GUAVA-02","0.512, 0.506, 0.519")+'</tbody></table></div></div><div class="formfoot"><span>✓ Numerical calculations run locally; AI does not generate the numbers.</span><button class="primary" type="submit">Calculate & analyse ↗</button></div></form><div id="results"></div><p class="disclaimer">Research support software. Verify assay chemistry, instrument settings, calibration range and laboratory methods independently.</p>';
 document.querySelector("#add-standard").onclick=()=>document.querySelector("#standards").insertAdjacentHTML("beforeend",rowStandard("S"+(document.querySelectorAll("#standards tr").length+1),"",""));
 document.querySelector("#add-sample").onclick=()=>document.querySelector("#samples").insertAdjacentHTML("beforeend",rowSample("SAMPLE-"+(document.querySelectorAll("#samples tr").length+1),""));
 v.addEventListener("click",ev=>{const b=ev.target.closest(".remove");if(b&&b.closest("tr"))b.closest("tr").remove()});
 document.querySelector("#experiment").onsubmit=calculate;
 statusCheck();
}
function regression(p){
 const mx=p.reduce((s,a)=>s+a.x,0)/p.length,my=p.reduce((s,a)=>s+a.y,0)/p.length;
 const xx=p.reduce((s,a)=>s+(a.x-mx)**2,0), yy=p.reduce((s,a)=>s+(a.y-my)**2,0);
 if(p.length<2||xx===0)throw Error("Enter at least two standards with different concentrations.");
 const slope=p.reduce((s,a)=>s+(a.x-mx)*(a.y-my),0)/xx;
 if(Math.abs(slope)<1e-12)throw Error("Calibration slope is zero or too small.");
 const intercept=my-slope*mx,r2=yy===0?1:1-p.reduce((s,a)=>s+(a.y-(slope*a.x+intercept))**2,0)/yy;
 return{slope,intercept,r2};
}
function mean(a){return a.reduce((s,x)=>s+x,0)/a.length}
function sd(a){if(a.length<2)return 0;const m=mean(a);return Math.sqrt(a.reduce((s,x)=>s+(x-m)**2,0)/(a.length-1))}
function error(msg){document.querySelector("#results").innerHTML='<div class="alert"><b>Check your data</b><p>'+esc(msg)+'</p></div>'}
function calculate(ev){
 ev.preventDefault();const fd=new FormData(ev.currentTarget),blank=n(fd.get("blank")),dil=n(fd.get("dilution"));
 if(!Number.isFinite(blank)||!Number.isFinite(dil)||dil<=0)return error("Enter a valid blank absorbance and a dilution factor greater than zero.");
 const standards=tableRows("#standards").map(x=>({id:x.id,x:n(x.x),y:n(x.y)-blank})).filter(x=>x.id&&Number.isFinite(x.x)&&Number.isFinite(x.y));
 if(standards.length<2)return error("At least two valid standards are required.");
 let model;try{model=regression(standards)}catch(e){return error(e.message)}
 const results=[];
 for(const s of tableRows("#samples")){
  const reads=(s.reads||"").split(",").map(x=>x.trim()).filter(Boolean).map(Number);
  if(!s.id||!reads.length||reads.some(x=>!Number.isFinite(x)))return error("Check sample IDs and numeric replicate readings.");
  const corrected=reads.map(x=>x-blank),avg=mean(corrected);
  const concentration=((avg-model.intercept)/model.slope)*dil,minAbs=Math.min(...standards.map(a=>a.y)),maxAbs=Math.max(...standards.map(a=>a.y));results.push({id:s.id,n:reads.length,mean:avg,sd:sd(corrected),concentration,sdConc:sd(corrected)/Math.abs(model.slope)*dil,cv:avg===0?null:sd(corrected)/Math.abs(avg)*100,outOfRange:avg<minAbs||avg>maxAbs,negative:concentration<0});
 }
 if(!results.length)return error("Add at least one sample.");
 const e={id:Date.now().toString(),createdAt:new Date().toISOString(),title:fd.get("title"),species:fd.get("species"),tissue:fd.get("tissue"),assay:fd.get("assay"),wavelength:n(fd.get("wavelength")),blank,dilution:dil,method:fd.get("method"),standards,model,results};
 state.result=e;showResults(e);
}
function showResults(e){
 const r=document.querySelector("#results"),rows=e.results.map(x=>'<tr><td><b>'+esc(x.id)+'</b></td><td>'+x.n+'</td><td>'+f(x.mean,5)+'</td><td>'+f(x.concentration,4)+'</td><td>'+f(x.sdConc,4)+'</td><td>'+(x.cv===null?"—":f(x.cv,2)+"%")+'</td><td><span class="qc '+(x.negative||x.outOfRange?"warn":"ok")+'">'+(x.negative?"NEGATIVE":x.outOfRange?"OUT OF RANGE":"IN RANGE")+'</span></td></tr>').join("")
 r.innerHTML='<div class="section resulthead"><div><h2>Analysis results</h2><p>Derived from entered standards and sample replicates.</p></div><span>02 / RESULTS</span></div><div class="resultmetrics"><div><small>CALIBRATION EQUATION</small><b>y = '+f(e.model.slope,6)+'x '+(e.model.intercept<0?"−":"+")+' '+f(Math.abs(e.model.intercept),5)+'</b><span>Blank-corrected absorbance</span></div><div><small>R-SQUARED</small><b>'+f(e.model.r2,5)+'</b><span>Linearity indicator only</span></div><div><small>STANDARDS</small><b>'+e.standards.length+'</b><span>Points included</span></div></div><div class="panel"><div class="datahead"><div><small>QUANTITATIVE OUTPUT</small><h3>Sample concentrations</h3><p>C = ((mean corrected absorbance − intercept) / slope) × dilution.</p></div><div><button class="light" id="save">Save experiment</button> <button class="primary small" id="csv">Export CSV</button></div></div><div class="tablewrap"><table><thead><tr><th>Sample</th><th>n</th><th>Mean absorbance</th><th>Concentration</th><th>SD</th><th>CV</th><th>QC</th></tr></thead><tbody>'+rows+'</tbody></table></div><div class="chartbox"><b>Calibration curve</b><small>Standards and fitted regression line</small><canvas id="plot" width="900" height="260"></canvas></div><div class="notice"><b>Interpretation boundary</b><p>R² alone does not establish assay validity. Inspect residuals, calibration range, replicate quality, matrix effects and assay-specific requirements. Negative or out-of-range concentrations require investigation.</p></div></div>';
 document.querySelector("#save").onclick=()=>{if(!state.saved.some(x=>x.id===e.id)){state.saved.unshift(e);persist()}document.querySelector("#save").textContent="Saved ✓"};
 document.querySelector("#csv").onclick=()=>csv(e);plot(e);
}
function plot(e){
 const c=document.querySelector("#plot");if(!c)return;const x=c.getContext("2d"),w=c.width,h=c.height,p={l:65,r:20,t:18,b:42},xs=e.standards.map(a=>a.x),ys=e.standards.map(a=>a.y),xmin=Math.min(0,...xs),xmax=Math.max(...xs)*1.08||1,ymin=Math.min(0,...ys),ymax=Math.max(...ys)*1.12||1;
 const X=v=>p.l+(v-xmin)/(xmax-xmin)*(w-p.l-p.r),Y=v=>h-p.b-(v-ymin)/(ymax-ymin)*(h-p.t-p.b);
 x.clearRect(0,0,w,h);x.font="12px Arial";x.fillStyle="#71847b";x.strokeStyle="#e3ece6";
 for(let i=0;i<=4;i++){let y=p.t+i*(h-p.t-p.b)/4;x.beginPath();x.moveTo(p.l,y);x.lineTo(w-p.r,y);x.stroke();x.fillText(f(ymax-(ymax-ymin)*i/4,2),8,y+4)}
 x.strokeStyle="#9aaba2";x.beginPath();x.moveTo(p.l,p.t);x.lineTo(p.l,h-p.b);x.lineTo(w-p.r,h-p.b);x.stroke();
 x.fillText("Concentration",w/2-25,h-8);x.save();x.translate(15,h/2+25);x.rotate(-Math.PI/2);x.fillText("Corrected absorbance",0,0);x.restore();
 x.strokeStyle="#23865f";x.lineWidth=3;x.beginPath();x.moveTo(X(xmin),Y(e.model.slope*xmin+e.model.intercept));x.lineTo(X(xmax),Y(e.model.slope*xmax+e.model.intercept));x.stroke();
 x.fillStyle="#d29b37";e.standards.forEach(a=>{x.beginPath();x.arc(X(a.x),Y(a.y),6,0,Math.PI*2);x.fill()});
}
function csv(e){
 const rows=[["Experiment",e.title],["Species",e.species],["Tissue",e.tissue],["Assay",e.assay],["Wavelength_nm",e.wavelength],["Blank_absorbance",e.blank],["Dilution_factor",e.dilution],[],["Sample","Replicates","Mean_absorbance","Concentration","SD_concentration","CV_percent","QC"],...e.results.map(x=>[x.id,x.n,x.mean,x.concentration,x.sdConc,x.cv??"",x.negative?"NEGATIVE":x.outOfRange?"OUT_OF_RANGE":"IN_RANGE"])];
 const text=rows.map(r=>r.map(v=>'"'+String(v??"").replace(/"/g,'""')+'"').join(",")).join("\n");download(text,"ecocausal-results.csv","text/csv");
}
function download(data,name,type){const u=URL.createObjectURL(new Blob([data],{type})),a=document.createElement("a");a.href=u;a.download=name;a.click();URL.revokeObjectURL(u)}
function library(){
 const v=document.querySelector("#view");v.innerHTML='<div class="hero"><div><small>YOUR SCIENTIFIC RECORDS</small><h1>Experiment <i>library.</i></h1><p>Records saved in this browser for the current beta.</p></div><div class="hero-mark">LIB<span>◫</span></div></div><div class="library-actions"><button class="light" id="backup">Export all experiments (.json)</button><label class="light import-label">Import backup<input id="import-backup" type="file" accept=".json,application/json"></label></div><div class="library">'+(state.saved.length?state.saved.map(e=>'<article><div class="libicon">⌁</div><div><b>'+esc(e.title)+'</b><small>'+esc(e.species)+' · '+esc(e.assay)+'</small><small>'+new Date(e.createdAt).toLocaleString()+' · '+e.results.length+' samples · R² '+f(e.model.r2,4)+'</small></div><button class="light" data-open="'+e.id+'">Open</button><button class="remove" data-del="'+e.id+'">×</button></article>').join(""):'<div class="empty"><h3>No experiments saved</h3><p>Run an analysis and select Save experiment.</p><button class="primary" id="start">Start experiment</button></div>')+'</div>';
 const start=document.querySelector("#start");if(start)start.onclick=()=>{state.tab="workspace";shell()};const backup=document.querySelector("#backup");if(backup)backup.onclick=()=>download(JSON.stringify(state.saved,null,2),"ecocausal-experiments-backup.json","application/json");const importer=document.querySelector("#import-backup");if(importer)importer.onchange=async()=>{try{const parsed=JSON.parse(await importer.files[0].text());if(!Array.isArray(parsed))throw Error("Backup must contain an experiment array.");const map=new Map(state.saved.map(x=>[x.id,x]));parsed.filter(x=>x&&typeof x==="object"&&x.title&&Array.isArray(x.results)&&x.model).forEach(x=>map.set(x.id||String(Date.now()+Math.random()),x));state.saved=Array.from(map.values());persist();library()}catch(e){alert("Backup import failed: "+e.message)}finally{importer.value=""}};
 v.querySelectorAll("[data-open]").forEach(b=>b.onclick=()=>{const e=state.saved.find(x=>x.id===b.dataset.open);state.tab="workspace";shell();showResults(e)});
 v.querySelectorAll("[data-del]").forEach(b=>b.onclick=()=>{if(confirm("Delete this saved experiment?")){state.saved=state.saved.filter(x=>x.id!==b.dataset.del);persist();library()}});
}
function assistant(){
 const v=document.querySelector("#view");v.innerHTML='<div class="hero"><div><small>HYBRID SCIENTIFIC REASONING</small><h1>Ask the <i>scientist.</i></h1><p>Research synthesis, botanical reasoning, biochemical interpretation and causal study design.</p></div><div class="hero-mark">AI<span>✳</span></div></div><div class="assistant"><div class="panel"><small>SCIENTIFIC ASSISTANT</small><h2>What are you investigating?</h2><p>AI requests go through the protected ECOCAUSAL server.</p><div id="assistant-status" class="notice"><b>Checking provider readiness…</b></div><label>Scientific domain<select id="domain"><option>Botany and plant physiology</option><option>Biochemistry and molecular biology</option><option>Plant biochemistry and phytochemistry</option><option>Ecology and environmental science</option><option>Experimental design and statistics</option></select></label><label>Your question<textarea id="question" rows="7" placeholder="Example: How could extraction solvent polarity influence measured total phenolic content in guava peel? Propose controls."></textarea></label><label class="consent"><input id="cloud-consent" type="checkbox"> I consent to sending this question or selected image to Gemini if local AI is unavailable.</label><label>Botanical / laboratory image<input id="vision-file" type="file" accept="image/jpeg,image/png,image/webp" capture="environment"></label><button class="light" id="vision" type="button">Analyse image ↗</button> <button class="primary" id="ask">Ask ECOCAUSAL ↗</button> <button class="light" id="papers">Find literature</button><div id="answer" class="answer"><b>Evidence-led answers</b><p>Responses should separate established findings, mechanisms, hypotheses and unknowns.</p></div></div><aside class="sidecard"><b>Scientific integrity</b><p>AI interpretations are not experimental results. Inspect primary literature and verify recommendations with appropriate methods.</p><hr><b>Available workflows</b><ul><li>Research questions</li><li>Literature retrieval</li><li>Experimental design</li><li>Biochemical interpretation</li><li>Causal assessment</li></ul><small>API keys are never stored in this browser.</small></aside></div>';
 document.querySelector("#ask").onclick=()=>ask("chat");document.querySelector("#papers").onclick=()=>ask("synthesize");document.querySelector("#vision").onclick=analyzeVision;statusCheck();
}
async function analyzeVision(){
 const file=document.querySelector("#vision-file").files[0],out=document.querySelector("#answer"),button=document.querySelector("#vision");
 if(!file){out.innerHTML="<b>Select an image or take a photograph first.</b>";return}
 if(!["image/jpeg","image/png","image/webp"].includes(file.type)){out.innerHTML="<b>Use a JPEG, PNG or WEBP image.</b>";return}
 button.disabled=true;out.textContent="Preparing image for scientific analysis…";
 try{
  let blob=file;
  if(typeof createImageBitmap==="function"){
   const bitmap=await createImageBitmap(file),scale=Math.min(1,1600/Math.max(bitmap.width,bitmap.height));
   const canvas=document.createElement("canvas");canvas.width=Math.max(1,Math.round(bitmap.width*scale));canvas.height=Math.max(1,Math.round(bitmap.height*scale));
   canvas.getContext("2d").drawImage(bitmap,0,0,canvas.width,canvas.height);bitmap.close();
   blob=await new Promise((resolve,reject)=>canvas.toBlob(b=>b?resolve(b):reject(Error("Image compression failed")),"image/jpeg",0.82));
  }
  const dataUrl=await new Promise((resolve,reject)=>{const reader=new FileReader();reader.onload=()=>resolve(reader.result);reader.onerror=()=>reject(Error("Could not read image"));reader.readAsDataURL(blob)});
  const question=document.querySelector("#question").value.trim()||"Describe visible botanical or laboratory features, possible interpretations, and uncertainties.";
  const response=await fetch("/api/assistant?task=vision",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({imageBase64:String(dataUrl).split(",")[1],mediaType:"image/jpeg",question,cloudConsent:document.querySelector("#cloud-consent").checked})});
  const data=await response.json();if(!response.ok)throw Error(data.detail||data.error||"Image analysis unavailable");
  out.innerHTML="<b>ECOCAUSAL IMAGE ANALYSIS · "+esc(data.mode||"vision")+"</b><p>"+esc(data.answer||"No interpretation returned").replace(/\n/g,"<br>")+"</p><small class='hint'>"+esc(data.evidence_status||"Visual interpretation only. Verify independently.")+"</small>";
 }catch(e){out.innerHTML='<div class="alert"><b>Image analysis unavailable</b><p>'+esc(e.message)+'</p><small>Cloud processing is only used when you explicitly consent and the Gemini key is configured.</small></div>'}
 finally{button.disabled=false}
}
async function ask(task){
 const q=document.querySelector("#question").value.trim(),domain=document.querySelector("#domain").value,out=document.querySelector("#answer"),buttons=[document.querySelector("#ask"),document.querySelector("#papers")];
 if(!q){out.innerHTML="<b>Enter a research question first.</b>";return}buttons.forEach(b=>b.disabled=true);out.textContent="Retrieving evidence and reasoning…";
 try{const r=await fetch("/api/assistant?task="+task,{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({message:q,query:q,domain,limit:6,cloudConsent:task==="chat" && document.querySelector("#cloud-consent").checked})}),d=await r.json();if(!r.ok)throw Error(d.error||d.detail||"Assistant unavailable");let html="<b>ECOCAUSAL RESPONSE · "+esc(d.mode||"research")+"</b><p>"+esc(d.answer||d.analysis||"No response").replace(/\n/g,"<br>")+"</p>";
 if(Array.isArray(d.sources))html+='<div class="sources"><b>Retrieved literature</b>'+d.sources.map(s=>'<a target="_blank" rel="noopener" href="'+esc(s.source_url||"#")+'">'+esc(s.title||"Untitled")+" · "+esc(s.year||"year unavailable")+' ↗</a>').join("")+"</div>";
 out.innerHTML=html+'<small class="hint">'+esc(d.evidence_status||"Inspect original sources before relying on conclusions.")+"</small>";
 }catch(e){out.innerHTML='<div class="alert"><b>AI service unavailable</b><p>'+esc(e.message)+'</p><small>Configure the protected backend environment. Local biochemical calculations remain available.</small></div>'}
 finally{buttons.forEach(b=>b.disabled=false)}
}
async function statusCheck(){
 const el=document.querySelector("#ai-status"),note=document.querySelector("#assistant-status");if(!el&&!note)return;
 try{
  const r=await fetch("/api/assistant?task=status"),d=await r.json();
  if(el)el.textContent=d.ready?"AI ready":d.configured?"Provider needed":"Not configured";
  if(note){
   if(d.local_configured)note.innerHTML="<b>Local AI ready.</b><p>Ollama is configured for this backend. Cloud processing remains optional.</p>";
   else if(d.cloud_configured)note.innerHTML="<b>Gemini cloud AI ready.</b><p>Cloud requests and image uploads are sent only after you enable the consent checkbox.</p>";
   else if(d.configured)note.innerHTML='<b>Backend connected; model provider still needs a key.</b><p>Add a Gemini API key to the protected Vercel backend environment, or run the local Ollama backend.</p><a href="https://aistudio.google.com/app/apikey" target="_blank" rel="noopener">Create a Gemini API key ↗</a>';
   else note.innerHTML="<b>Scientific API is not reachable.</b><p>Local calculations and literature lookup may be unavailable until the backend connection is restored.</p>";
  }
 }catch{if(el)el.textContent="Unavailable";if(note)note.innerHTML="<b>Provider status unavailable.</b><p>Check the protected API deployment.</p>"}
}
shell();
