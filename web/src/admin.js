import "./admin.css";

const SUPABASE_URL = "https://hwslyepdwhtgqdbvkzbo.supabase.co";
const SUPABASE_PUBLISHABLE_KEY = "sb_publishable_cYWtdW9Fpvwxar7xqD3QPA_5t7kLksy";
const modules = [
 ["overview","▦","Overview","Platform status and pending work"],
 ["users","♙","Users & roles","Accounts, profiles and permissions"],
 ["projects","⌘","Projects & deployments","Projects, releases and access"],
 ["academics","▤","Academics","Courses, enrolments and assessments"],
 ["community","◎","Community","Groups, messages and notifications"],
 ["marketplace","◇","Marketplace & payments","Offers, orders and payment verification"],
 ["builder","✳","AI Builder","Prompt → plan → build → test → approval"],
 ["research","⌕","Research workspace","Experiments, literature and reports"],
 ["security","⬡","Security & audit","Policies, sessions and audit history"],
 ["approvals","✓","Approval centre","Sensitive actions awaiting owner approval"],
 ["ai-tutor","✧","AI Tutor & messaging","Tutor sessions, WhatsApp workflows and AI access"],\n ["content","▧","Content studio","Study guides, video, media and learning assets"],\n ["scholarships","◎","Scholarships & admissions","Opportunities, applications and deadlines"],\n ["events","◷","Events & bookings","Events, packages, bookings and service providers"],\n ["mobile","▣","Mobile apps & releases","Android builds, beta channels and updates"],\n ["app-suite","⌘","BENJVMIN243 app suite","All projects, hubs and connected products"],\n ["settings","⚙","Platform settings","Branding, integrations and preferences"]
];
const app=document.querySelector("#admin-app");
let active="overview",client=null,user=null,counts={},rows={};
const esc=v=>String(v??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const link=(href,label)=>'<a class="out-link" href="'+href+'" target="_blank" rel="noopener noreferrer">'+label+' ↗</a>';
const tableMap={users:["profiles","display_name,phone,created_at"],projects:["platform_projects","name,category,visibility,status,deployment_url,created_at"],academics:["courses","title,slug,status,created_at"],community:["community_groups","name,visibility,created_at"],marketplace:["orders","amount_minor,currency,status,payment_reference,created_at"],research:["research_projects","title,discipline,status,created_at"],approvals:["approval_requests","action_type,status,target_type,created_at"],security:["audit_logs","action,resource_type,resource_id,created_at"]};
function nav(){return modules.map(([id,icon,title,sub])=>'<button class="nav-item '+(active===id?"selected":"")+'" data-page="'+id+'"><span>'+icon+'</span><span><b>'+title+'</b><small>'+sub+'</small></span></button>').join("")}
function render(){
 app.innerHTML='<div class="admin-layout"><aside class="admin-sidebar"><a class="brand" href="/"><span class="brand-symbol">243</span><span><b>BENJVMIN243</b><small>TECH · ADMINISTRATION</small></span></a><div class="side-label">CONTROL CENTRE</div><nav>'+nav()+'</nav><div class="sidebar-bottom"><span class="online-dot"></span> AUTHENTICATED ADMIN<small>'+esc(user?.email)+'</small><button id="signout" class="signout">Sign out ↗</button></div></aside><main class="admin-main"><header class="topbar"><div><small>BENJVMIN243 TECH / ADMIN</small><b>'+modules.find(x=>x[0]===active)[2]+'</b></div><div class="top-actions"><span class="preview-tag">BETA · OWNER CONTROL</span><a href="/">Open ECOCAUSAL ↗</a></div></header><section class="content">'+pageContent()+'</section></main></div>';
 app.querySelectorAll("[data-page]").forEach(b=>b.addEventListener("click",()=>{active=b.dataset.page;render();if(tableMap[active])loadTable()}));
 app.querySelector("#signout").onclick=async()=>{await client.auth.signOut();user=null;loginScreen()};
 const refresh=app.querySelector("#refresh-status");if(refresh)refresh.onclick=loadOverview;
 const reload=app.querySelector("#reload-table");if(reload)reload.onclick=loadTable;
}
function pageContent(){
 if(active==="overview")return overview();
 if(tableMap[active])return dataPage(active);
 if(active==="builder")return section("SUPERVISED AUTOMATION","AI <i>Builder.</i>","Prompt → plan → build → test → owner approval → deploy.",["Project scaffolding and task tracking","Test evidence and deployment previews","Version control and release notes","Production deployments and spending require owner approval","Hybrid AI, free-first; no TinyFish"]);
 if(active==="ai-tutor")return section("AI LEARNING SERVICES","AI Tutor & <i>messaging.</i>","Manage the AI Tutor and communication services you have planned.",["AI Tutor sessions and learning history","WhatsApp bot integration and opt-in messaging","Provider routing, usage limits and consent records","Human escalation and moderation","AI service health and error monitoring"]);\n if(active==="content")return section("DIGITAL CONTENT","Content <i>studio.</i>","Manage study content and media assets across your applications.",["Biochemistry and Botany study chapters and notes","SEM2 Reader learning modules and resources","Embedded videos, timed trivia and quizzes","Explainer videos, posters and branded graphics","Asset review, publishing and version history"]);\n if(active==="scholarships")return section("EDUCATION OPPORTUNITIES","Scholarships & <i>admissions.</i>","Track scholarship opportunities and application progress.",["Opportunity records, eligibility and official source links","Application status, deadlines and document checklist","Funding coverage and living-cost verification","Country, institution and programme tracking","Reminders and evidence-based eligibility notes"]);\n if(active==="events")return section("EVENT OPERATIONS","Events & <i>bookings.</i>","Manage the event-planning and service-booking platform concept.",["Event packages, budgets and service providers","MC and social-media booking requests","Client enquiries, availability and booking status","Invoices, deposits and payment reconciliation","Event calendar and customer communication"]);\n if(active==="mobile")return section("MOBILE RELEASE MANAGEMENT","Mobile apps & <i>releases.</i>","Track Android apps, APK builds, beta releases and updates.",["ECOCAUSAL AI Android app and camera integration","Signed APK/AAB build records and release notes","Beta channels, version checks and update status","Permissions, privacy disclosures and crash reports","Release approval and rollback history"]);\n if(active==="app-suite")return section("PROJECT PORTFOLIO","BENJVMIN243 <i>app suite.</i>","One registry for the products and concepts developed across your projects.",["BENJVMIN243 Super Hub and Universe243","ECOCAUSAL AI — scientific and environmental intelligence","SEM2 Reader — Biochemistry and Botany","AI Tutor and WhatsApp learning assistant","Timed quiz platform and learning assessments","Environmental research and experiment workspace","Event-planning, booking and digital-service concepts"]);\n if(active==="settings")return section("PLATFORM CONFIGURATION","Platform <i>settings.</i>","Branding, service connections and operational preferences.",["BENJVMIN243 TECH identity and rainbow accents","Public and private module visibility","Free-first service configuration","Supabase, GitHub and Vercel integrations","Hybrid AI and explicit cloud consent"]);
 return section("SECURITY & GOVERNANCE","Security & <i>governance.</i>","Protected controls and evidence-based administrative operations.",["Server-verified administrator role from Supabase app_metadata","RLS enforcement on all platform tables","Audit logging for sensitive changes","Session revocation and MFA readiness","Privacy, retention and data export controls"]);
}
function overview(){return '<div class="page-heading"><div><span class="eyebrow">COMMAND OVERVIEW</span><h1>Administrator <i>dashboard.</i></h1><p>Authenticated control centre for projects, people, learning, research and digital services.</p></div><button id="refresh-status" class="button secondary">Refresh live data ↻</button></div><div class="stat-grid">'+stat("REGISTERED PROFILES",counts.profiles)+stat("PROJECTS",counts.platform_projects)+stat("COURSES",counts.courses)+stat("PENDING APPROVALS",counts.approvals)+'</div><div class="section-title"><div><h2>Platform modules</h2><p>Live records appear after the schema has been installed.</p></div><span>11 MODULES</span></div><div class="module-grid">'+card("Users & roles","Profiles, account administration and access governance.")+card("Projects & deployments","Portfolio, GitHub repositories, releases and visibility.")+card("Academic management","Courses, enrolments, resources, timed quizzes and progress.")+card("Community","Groups, messages, announcements and moderation.")+card("Marketplace & payments","Products, UGX payments, order verification and entitlements.")+card("AI Builder","Supervised project generation, testing and approval gates.")+card("Research workspace","Botany, biochemistry, ecology, experiments and reports.")+card("Security & audit","RLS, audit trail, access policies and privacy.")+'</div><div class="callout"><b>Current administrator</b><p>'+esc(user.email)+' · Role: '+esc(user.app_metadata?.role||"unassigned")+'. Administrative access is granted from trusted Supabase app_metadata, never user-editable profile metadata.</p></div><footer>BENJVMIN243 TECH · PROJECT 243BENJVMIN 2036 <span>Think · Visualize · Build · Verify</span></footer>'}
function stat(label,value){return '<div class="stat"><small>'+label+'</small><b>'+(value===undefined?"—":Number(value).toLocaleString())+'</b><span>Live database count</span></div>'}
function card(title,desc){return '<article class="module-card"><div class="card-top"><b>'+title+'</b><span class="state">BETA</span></div><p>'+desc+'</p><small>Protected by administrator authentication and database policies.</small></article>'}
function section(k,t,d,items){return '<div class="page-heading"><div><span class="eyebrow">'+k+'</span><h1>'+t+'</h1><p>'+d+'</p></div></div><div class="feature-list">'+items.map((x,i)=>'<div class="feature-row"><span>'+String(i+1).padStart(2,"0")+'</span><b>'+esc(x)+'</b><em>Configuration required</em></div>').join("")+'</div><div class="callout"><b>Security note</b><p>Only server-enforced roles and RLS can authorize real administrative actions. This page does not trust client-side role toggles.</p></div>'}
function dataPage(key){const [table,fields]=tableMap[key];const data=rows[table]||[];return '<div class="page-heading"><div><span class="eyebrow">LIVE DATABASE · '+table.toUpperCase()+'</span><h1>'+modules.find(x=>x[0]===key)[2]+'</h1><p>Authenticated records from the platform database. Administrative write actions are being staged separately.</p></div><button id="reload-table" class="button secondary">Refresh records ↻</button></div><div class="panel table-panel">'+(data.length?'<div class="tablewrap"><table><thead><tr>'+fields.split(",").map(f=>'<th>'+esc(f.replaceAll("_"," "))+'</th>').join("")+'</tr></thead><tbody>'+data.map(row=>'<tr>'+fields.split(",").map(f=>'<td>'+esc(row[f]??"—")+'</td>').join("")+'</tr>').join("")+'</tbody></table></div>':'<div class="empty-state"><b>No records available.</b><p>The table may be empty or the platform schema has not yet been installed.</p></div>')+'</div>'}
async function loadOverview(){
 const tables=["profiles","platform_projects","courses","approval_requests"];
 const names=["profiles","platform_projects","courses","approvals"];
 const results=await Promise.all(tables.map(t=>client.from(t).select("*",{count:"exact",head:true})));
 const failed=results.find(x=>x.error);
 if(failed){notice("Database schema is not ready: "+failed.error.message);return}
 counts=Object.fromEntries(names.map((n,i)=>[n,results[i].count??0]));render();
}
async function loadTable(){
 const [table,fields]=tableMap[active];
 const {data,error}=await client.from(table).select(fields).order("created_at",{ascending:false}).limit(100);
 if(error){notice("Could not load "+table+": "+error.message);return}
 rows[table]=data||[];render();
}
function notice(message){const old=app.querySelector(".notice-inline");if(old)old.remove();const el=document.createElement("div");el.className="notice-inline";el.textContent=message;app.querySelector(".content").prepend(el)}
function loginScreen(message=""){app.innerHTML='<main class="login-wrap"><section class="login-card"><div class="brand login-brand"><span class="brand-symbol">243</span><span><b>BENJVMIN243</b><small>TECH · ADMINISTRATION</small></span></div><span class="eyebrow">RESTRICTED CONTROL CENTRE</span><h1>Administrator <i>sign in.</i></h1><p>Use your authorised platform administrator email and password.</p><form id="login-form"><label>Email address<input name="email" type="email" autocomplete="username" required placeholder="admin@example.com"></label><label>Password<input name="password" type="password" autocomplete="current-password" required></label><button class="primary" type="submit">Sign in securely ↗</button><div id="login-error" class="login-error">'+esc(message)+'</div></form><small class="login-foot">Access is checked against Supabase Auth app_metadata. A regular member account cannot enter this dashboard.</small></section></main>';
 const form=app.querySelector("#login-form");form.onsubmit=async ev=>{ev.preventDefault();const fd=new FormData(form),button=form.querySelector("button");button.disabled=true;button.textContent="Verifying…";const {data,error}=await client.auth.signInWithPassword({email:fd.get("email"),password:fd.get("password")});button.disabled=false;button.textContent="Sign in securely ↗";if(error){app.querySelector("#login-error").textContent=error.message;return}await authorize(data.user)};
}
async function authorize(candidate){
 const {data,error}=await client.auth.getUser();if(error||!data.user){loginScreen("Authentication could not be verified.");return}
 const role=data.user.app_metadata?.role;
 if(!["owner","admin"].includes(role)){await client.auth.signOut();loginScreen("Access denied. This account has no trusted administrator role.");return}
 user=data.user;active="overview";render();await loadOverview();
}
async function boot(){
 app.innerHTML='<div class="boot">BENJVMIN243 · VERIFYING ADMIN SESSION…</div>';
 try{
  const {createClient}=await import(/* @vite-ignore */ "https://esm.sh/@supabase/supabase-js@2");
  client=createClient(SUPABASE_URL,SUPABASE_PUBLISHABLE_KEY,{auth:{persistSession:true,autoRefreshToken:true,detectSessionInUrl:true}});
  const {data:{session}}=await client.auth.getSession();
  if(session)await authorize(session.user);else loginScreen();
  client.auth.onAuthStateChange((_event,session)=>{if(!session){user=null;loginScreen()}});
 }catch(error){loginScreen("Supabase client could not load. Check network access and refresh.");}
}
boot();
