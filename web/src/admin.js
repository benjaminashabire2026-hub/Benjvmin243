import "./admin.css";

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
  ["settings","⚙","Platform settings","Branding, integrations and preferences"]
];
const status = "Integration required";
const app = document.querySelector("#admin-app");
let active = "overview";
let query = "";

const esc = value => String(value ?? "").replace(/[&<>"']/g, c => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const nav = () => modules.map(([id,icon,title,sub]) => `<button class="nav-item ${active===id?"selected":""}" data-page="${id}"><span>${icon}</span><span><b>${title}</b><small>${sub}</small></span></button>`).join("");
const card = (title,desc,tag=status) => `<article class="module-card"><div class="card-top"><b>${title}</b><span class="state">${tag}</span></div><p>${desc}</p><small>Secure data service and permissions must be connected before live operations.</small></article>`;
const link = (href,label) => `<a class="out-link" href="${href}" target="_blank" rel="noopener noreferrer">${label} ↗</a>`;

function shell(){
  app.innerHTML = `
    <div class="admin-layout">
      <aside class="admin-sidebar">
        <a class="brand" href="/"><span class="brand-symbol">243</span><span><b>BENJVMIN243</b><small>TECH · ADMINISTRATION</small></span></a>
        <div class="side-label">CONTROL CENTRE</div>
        <nav>${nav()}</nav>
        <div class="sidebar-bottom"><span class="online-dot"></span> BETA CONTROL PLANE<small>Owner-controlled · Free-first</small></div>
      </aside>
      <main class="admin-main">
        <header class="topbar"><div><small>BENJVMIN243 TECH / ADMIN</small><b>${modules.find(x=>x[0]===active)[2]}</b></div><div class="top-actions"><span class="preview-tag">PREVIEW MODE</span><a href="/">Open ECOCAUSAL ↗</a></div></header>
        <section class="content">
          <div class="security-banner"><span>!</span><div><b>Administrator authentication is not connected yet.</b><p>This dashboard is a functional interface preview. Live user records, payments, permissions and production controls remain locked until Supabase authentication, database policies and server-side admin authorization are deployed. No fake records are shown.</p></div></div>
          ${pageContent()}
          <footer>BENJVMIN243 TECH · PROJECT 243BENJVMIN 2036 <span>Think · Visualize · Build · Verify</span></footer>
        </section>
      </main>
    </div>`;
  app.querySelectorAll("[data-page]").forEach(button=>button.addEventListener("click",()=>{active=button.dataset.page;shell()}));
  const search=app.querySelector("#module-search");
  if(search) search.addEventListener("input",()=>{query=search.value;renderModuleList()});
  const refresh=app.querySelector("#refresh-status");
  if(refresh) refresh.addEventListener("click",()=>{refresh.textContent="Status refresh requires protected admin API";refresh.disabled=true});
}
function pageContent(){
  if(active==="overview") return overview();
  if(active==="projects") return projects();
  if(active==="approvals") return approvals();
  if(active==="security") return security();
  if(active==="settings") return settings();
  if(active==="users") return users();
  if(active==="academics") return academics();
  if(active==="community") return community();
  if(active==="marketplace") return marketplace();
  if(active==="builder") return builder();
  if(active==="research") return research();
  return "";
}
function overview(){return `
  <div class="page-heading"><div><span class="eyebrow">COMMAND OVERVIEW</span><h1>Administrator <i>dashboard.</i></h1><p>One control plane for your projects, people, learning, research and digital services.</p></div><button id="refresh-status" class="button secondary">Refresh system status</button></div>
  <div class="stat-grid">
    <div class="stat"><small>CONNECTED ADMIN SERVICES</small><b>0 / 11</b><span>Secure integrations not deployed</span></div>
    <div class="stat"><small>LIVE USER DIRECTORY</small><b>Not connected</b><span>No user data is fabricated</span></div>
    <div class="stat"><small>PAYMENT PROCESSING</small><b>Not connected</b><span>No transactions are being processed</span></div>
    <div class="stat"><small>PRODUCTION CONTROLS</small><b>Approval-gated</b><span>Deployment and spending safeguards</span></div>
  </div>
  <div class="section-title"><div><h2>Platform modules</h2><p>All requested administration areas in one navigation system.</p></div><span>11 MODULES</span></div>
  <div class="module-grid">
    ${card("User administration","Account registration, profiles, roles, permissions, status, access history and account recovery.")}
    ${card("Projects and deployments","Project registry, GitHub repositories, Vercel deployments, release history and access visibility.")}
    ${card("Academic management","Course catalogue, student enrolment, learning resources, timed quizzes, results and progress.")}
    ${card("Community and communication","Groups, direct messages, announcements, notifications and moderation tools.")}
    ${card("Marketplace and payments","Products, purchases, entitlements, payment references, verification and UGX 2,000 workflow.")}
    ${card("AI Builder and command centre","Prompt-to-plan workflows, project generation, test reports, approval gates and deployment controls.")}
    ${card("Research and experiments","Scientific projects, experiment records, literature, datasets, reports and export controls.")}
    ${card("Security and governance","Role-based access, audit logs, session controls, privacy requests and incident review.")}
  </div>
  <div class="section-title"><div><h2>Connected project</h2><p>Known project in the current repository.</p></div><span>REPOSITORY LINKED</span></div>
  <div class="project-row"><div class="project-icon">E</div><div><b>ECOCAUSAL AI</b><small>Scientific intelligence · Botany · Biochemistry · Environment</small><span class="project-state">Existing research MVP</span></div><div class="project-links">${link("https://github.com/benjaminashabire2026-hub/Benjvmin243","GitHub")}${link("https://ecocausal-research-intelligence.vercel.app","Vercel")}</div></div>
  <div class="callout"><b>Implementation boundary</b><p>The interface is now organised. Real multi-user administration requires a verified owner identity, Supabase Auth, PostgreSQL tables with row-level security, server-side role checks and protected API endpoints. Browser-only role flags are not accepted as security.</p></div>
  `}
function projects(){return `<div class="page-heading"><div><span class="eyebrow">PORTFOLIO CONTROL</span><h1>Projects & <i>deployments.</i></h1><p>Manage the complete BENJVMIN243 project portfolio from one place.</p></div></div><div class="project-row"><div class="project-icon">E</div><div><b>ECOCAUSAL AI</b><small>Current repository · feature/ecocausal-research-mvp</small><span class="project-state">Research MVP deployed; admin integration pending</span></div><div class="project-links">${link("https://github.com/benjaminashabire2026-hub/Benjvmin243","GitHub")}${link("https://ecocausal-research-intelligence.vercel.app","Vercel")}</div></div><div class="section-title"><div><h2>Portfolio controls</h2><p>Registry and deployment APIs are not connected to this dashboard.</p></div></div><div class="module-grid">${card("Project registry","Create, edit, archive and categorise all portfolio projects.")}${card("Deployment manager","Inspect build status, logs, preview URLs, production releases and rollback eligibility.")}${card("Access policies","Set public, private, member-only and administrator-only visibility.")}${card("Version history","Track releases, changelogs, environment status and approval records.")}</div>`}
function users(){return sectionPage("PEOPLE & ACCESS","Users & <i>roles.</i>","Central directory for account lifecycle and permission management.",["Email, Google and GitHub sign-in providers","ChatGPT-account sign-in feasibility review (not assumed available as OAuth)","WhatsApp-number sign-in feasibility and SMS cost review","Profiles, role assignment and account status","Admin, moderator, educator, researcher and member roles","Suspension, recovery, consent and data-export workflows"])}
function academics(){return sectionPage("LEARNING MANAGEMENT","Academic <i>management.</i>","Manage the learning ecosystem and participant progress.",["Course catalogue and modules","Student enrolment and access permissions","Learning files, notes and embedded learning resources","Timed quizzes, question banks and assessment settings","Scores, progress, completion and exports","Educator and course-administrator permissions"])}
function community(){return sectionPage("COMMUNITY OPERATIONS","Community & <i>messaging.</i>","Manage member communication and community safety.",["Direct messaging and group conversations","Announcements and notifications","Community groups and membership","Moderation reports and member restrictions","WhatsApp sharing links and communication preferences","Notification delivery and opt-in controls"])}
function marketplace(){return sectionPage("COMMERCE & ENTITLEMENTS","Marketplace & <i>payments.</i>","Manage offers, orders, verification and access entitlements.",["Product and service catalogue","Purchases, order history and receipts","UGX 2,000 payment workflow previously requested","Manual payment-reference verification queue","Automatic entitlement after verified payment","Refund and reconciliation records; no live gateway connected"])}
function builder(){return sectionPage("SUPERVISED AUTOMATION","AI <i>Builder.</i>","A supervised builder that cannot deploy or spend without approval.",["Prompt → plan → build → test → owner approval → deploy","Project scaffolding and task tracking","Test evidence and deployment previews","Version control and release notes","Approval required for production, spending and sensitive changes","Provider-neutral hybrid AI; free-first and no TinyFish"])}
function research(){return sectionPage("SCIENTIFIC WORKSPACE","Research <i>management.</i>","Connect ECOCAUSAL scientific work with the wider platform.",["Botany, biochemistry, ecology and environmental projects","Experiment records, datasets and reproducibility metadata","Literature retrieval and evidence-linked reports","Image-analysis and camera-consent records","Researcher collaboration and institution workspaces","Export, retention and deletion controls"])}
function security(){return `<div class="page-heading"><div><span class="eyebrow">SECURITY & GOVERNANCE</span><h1>Security & <i>audit.</i></h1><p>Security controls must be enforced by the backend, not just hidden in the interface.</p></div></div><div class="module-grid">${card("Authentication","Verified owner sign-in, MFA options, session revocation and account recovery.")}${card("Role-based access control","Server-verified roles and least-privilege permissions with Supabase RLS.")}${card("Audit trail","Append-only records for role changes, payment verification, exports and administrative actions.")}${card("Privacy operations","Consent, data export, deletion requests, retention schedules and camera/cloud processing controls.")}${card("Secrets and integrations","Server-side API keys, environment separation and secret rotation.")}${card("Threat monitoring","Rate limits, suspicious activity review, failed-login monitoring and incident response.")}</div><div class="callout warning"><b>Security status: not production-ready for administration</b><p>Do not expose this dashboard as an operational admin console until authentication and authorization are connected and tested.</p></div>`}
function approvals(){return `<div class="page-heading"><div><span class="eyebrow">OWNER CONTROL</span><h1>Approval <i>centre.</i></h1><p>High-impact actions are deliberately approval-gated.</p></div></div><div class="module-grid">${card("Production deployment","Require owner review of diff, build checks and deployment target before release.")}${card("Spending and subscriptions","Block paid infrastructure, API upgrades and recurring charges without explicit approval.")}${card("Sensitive account changes","Require re-authentication and confirmation for role escalation, deletion and exports.")}${card("Payment verification","Record reviewer, evidence, amount, currency and final entitlement decision.")}</div><div class="empty-state"><b>No live approval queue connected.</b><p>Pending requests will appear here after the authenticated workflow is implemented.</p></div>`}
function settings(){return sectionPage("PLATFORM CONFIGURATION","Platform <i>settings.</i>","Centralise branding, service connections and operational preferences.",["BENJVMIN243 TECH identity, rainbow brand accents and footer watermark","Public modules and protected private areas","Free-first service configuration and usage limits","Supabase, GitHub and Vercel connection status","Hybrid AI provider routing and per-request cloud consent","Regional settings, data retention and export preferences"])}
function sectionPage(kicker,title,desc,items){return `<div class="page-heading"><div><span class="eyebrow">${kicker}</span><h1>${title}</h1><p>${desc}</p></div></div><div class="feature-list">${items.map((x,i)=>`<div class="feature-row"><span>${String(i+1).padStart(2,"0")}</span><b>${esc(x)}</b><em>${status}</em></div>`).join("")}</div><div class="callout"><b>What this means</b><p>The module is represented in the administrator interface and its requirements are recorded. It is not yet connected to live user, payment or academic records. The next implementation layer is the secured database and API.</p></div>`}
function renderModuleList(){const list=app.querySelector(".admin-sidebar nav");if(!list)return;const filtered=modules.filter(x=>(x[2]+" "+x[3]).toLowerCase().includes(query.toLowerCase()));list.innerHTML=filtered.map(([id,icon,title,sub])=>`<button class="nav-item ${active===id?"selected":""}" data-page="${id}"><span>${icon}</span><span><b>${title}</b><small>${sub}</small></span></button>`).join("");list.querySelectorAll("[data-page]").forEach(b=>b.onclick=()=>{active=b.dataset.page;shell()})}
shell();
