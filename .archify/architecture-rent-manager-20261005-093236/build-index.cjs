const fs=require('node:fs');
const path=require('node:path');
const crypto=require('node:crypto');
const base='.archify/architecture-rent-manager-20261005-093236';
const diagrams=JSON.parse(fs.readFileSync(`${base}/diagrams.json`));
const escape=s=>s.replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;');
const css=`:root{color-scheme:light dark;--bg:#f4f4fa;--panel:#fff;--text:#20213b;--muted:#595b74;--line:#dadae9;--accent:#5745c8}*{box-sizing:border-box}body{margin:0;background:var(--bg);color:var(--text);font:16px/1.65 system-ui,sans-serif}main{max-width:1160px;margin:0 auto;padding:50px 28px 80px}a{color:var(--accent);text-underline-offset:3px}h1{font-size:clamp(30px,4vw,44px);line-height:1.2;margin:16px 0}h2{font-size:24px;margin:38px 0 14px}h3{font-size:18px;margin:18px 0 8px}p{max-width:94ch}.eyebrow{letter-spacing:.12em;font-size:12px;font-weight:700;color:var(--accent);text-transform:uppercase}.lead{font-size:19px;color:var(--muted);max-width:80ch}.grid{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:16px;margin:28px 0}.tile,.panel{padding:22px;background:var(--panel);border:1px solid var(--line);border-radius:14px}.tile{display:block;text-decoration:none;color:var(--text);transition:border-color .15s}.tile:hover,.tile:focus-visible{border-color:var(--accent);outline:2px solid var(--accent);outline-offset:2px}.tile h3{margin:8px 0;line-height:1.4}.tile p{font-size:14px;color:var(--muted);margin:0}.badge{font-size:11px;letter-spacing:.08em;text-transform:uppercase;color:var(--accent)}.links{display:flex;flex-wrap:wrap;gap:12px 24px;margin:24px 0}.flow{font-size:17px;line-height:1.8}code{font: .87em ui-monospace,Consolas,monospace;background:color-mix(in srgb,var(--accent) 7%,var(--panel));padding:2px 4px;border-radius:4px;overflow-wrap:anywhere}table{width:100%;border-collapse:collapse;font-size:14px;display:block;overflow:auto}th,td{border:1px solid var(--line);padding:10px 12px;text-align:left;vertical-align:top}th{background:var(--panel)}ul,ol{padding-left:24px}li{margin:8px 0}.muted{color:var(--muted);font-size:14px}nav{margin-bottom:25px}@media(max-width:900px){.grid{grid-template-columns:repeat(2,minmax(0,1fr))}}@media(max-width:600px){.grid{grid-template-columns:1fr}main{padding:28px 18px 60px}}@media(prefers-color-scheme:dark){:root{--bg:#111322;--panel:#1c1f33;--text:#eeeeff;--muted:#b5b8d1;--line:#373c59;--accent:#b0a3ff}}`;
const shell=(title,body)=>`<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${escape(title)}</title><style>${css}</style></head><body><main>${body}</main></body></html>`;
const descriptions=[
 'Entries, module dependencies, browser transport, middleware, MongoDB, files, Stripe and SMTP.',
 'Dashboard, Properties, RoomManager, TenantPage, RentManager and landlord history; local state and API adapters.',
 'Tenant residence/payment UI, history, maintenance, account settings, session and state ownership.',
 'Actual middleware → router → controller → Mongoose paths; CRUD, billing, portal and error handling.',
 'Account security, receipts, Connect, webhooks, maintenance and private file metadata/bytes.',
 'Credentials, User.login, bcrypt lookup/comparison, seven-day JWT, browser cookie and role redirect.',
 'Startup session check, automatic cookie attachment, account/version checks and logout semantics.',
 'Transactional tenant creation, room claim, schedule generation, invitation signup and archival.',
 'Pending checkout, Connect destination, signature verification, idempotent fulfillment and reconciliation.',
 'Seven collections, ObjectId references, cardinalities, uniqueness, embedded documents and historical snapshots.',
 'Property list read path, room edit write path, response state updates and dashboard summary semantics.',
 'Asynchronous SMTP link, hidden reset hash, expiry, atomic consumption and previous-session revocation.'
];
const receipts=diagrams.map(d=>{
 const r=JSON.parse(fs.readFileSync(`${d.folder}/${d.slug}.finalize-summary.json`));
 if(!r.ok||Object.values(r.gates).some(g=>g!=='pass')||r.diagnostics.length)throw new Error(`Incomplete diagram ${d.slug}`);
 const digest=crypto.createHash('sha256').update(fs.readFileSync(d.output)).digest('hex');
 if(digest!==r.artifact.sha256)throw new Error(`Changed artifact ${d.slug}`);
 return {slug:d.slug,title:d.title,diagram_type:d.type,output:path.resolve(d.output),validation:'9/9 showcase, 0 errors, 0 warnings',specification_sha256:r.specification.sha256,artifact_sha256:r.artifact.sha256,gates:r.gates,browser_evidence:'passed',visual_review:'not_requested',receipt:r.evidence.receipt,browser_receipt:r.evidence.browserCheckReceipt};
});
fs.writeFileSync(`${base}/VALIDATION.json`,JSON.stringify({diagramCount:receipts.length,allPassed:true,sourceSnapshot:JSON.parse(fs.readFileSync(`${base}/source-manifest.json`)).snapshotRevision,diagrams:receipts},null,2));
const tiles=diagrams.map((d,i)=>`<a class="tile" href="${d.slug}/${d.slug}.html"><span class="badge">${String(i+1).padStart(2,'0')} · ${d.type} · checked</span><h3>${escape(d.title.replace(/^.*?: /,''))}</h3><p>${descriptions[i]}</p></a>`).join('');
fs.writeFileSync(`${base}/index.html`,shell('Rently — source-backed architecture',`
<p class="eyebrow">Rent Manager · current working source · 5 October 2026</p>
<h1>How Rently actually works</h1><p class="lead">Twelve focused Archify diagrams, traced through the real React client, Express handlers, Mongoose models and external integrations.</p>
<div class="links"><a href="reading-guide.html">Read the architecture &amp; 15-file study guide</a><a href="api-routes.html">Complete endpoint matrix</a><a href="SOURCE-INVENTORY.md">Source inventory</a><a href="VALIDATION.json">Validation receipts</a></div>
<div class="panel"><strong>Main runtime path</strong><p class="flow">React screen + hooks → API wrapper / fetch with cookies → Express middleware → route → controller + selected helpers → Mongoose / MongoDB → JSON response → React state → rendered components.</p><p class="muted">This is a web application. Controllers perform business logic and direct data access; no Android, ViewModel, service or repository layers were invented.</p></div>
<div class="grid">${tiles}</div>
<div class="panel"><h2 style="margin-top:0">Start reading the code</h2><p>Begin with <code>frontend/src/main.jsx</code> and <code>App.jsx</code>, then <code>AuthProvider.jsx</code> and <code>api/client.js</code>. Follow <code>backend/app.js</code>, <code>authMiddlewear.js</code> and <code>authController.js</code> into <code>model/user.js</code>. Next trace <code>RoomManager.jsx</code> through property/tenant controllers, <code>rentSchedule.js</code>, <code>rentController.js</code> and the payment/fulfillment path.</p><p><a href="reading-guide.html">The guide provides all 15 links, screen/API/data mapping, complete entity references and runtime qualifications.</a></p></div>
<h2>Evidence and checks</h2><p class="muted">All 12 specifications passed source checks and all 9 showcase artifact checks with zero errors/warnings. Automated Chromium checks passed across the required desktop sizes and light/dark themes. Screenshot review is recorded separately if performed. Live application/provider tests were not run for this documentation change.</p><p class="muted">Many source files are uncommitted. Evidence is pinned to the included local source snapshot, not to the original GitHub HEAD. The application's Git index and source files remain unchanged. Secrets, uploads, dependencies and generated builds were excluded. <a href="source-manifest.json">Snapshot manifest</a> · <a href="READING-GUIDE.md">Markdown guide</a></p>`));
function inline(s){return escape(s).replace(/`([^`]+)`/g,'<code>$1</code>').replace(/\*\*([^*]+)\*\*/g,'<strong>$1</strong>').replace(/\[([^\]]+)\]\(([^)]+)\)/g,'<a href="$2">$1</a>');}
function markdown(markdown){
 const lines=markdown.split(/\r?\n/);let html='',list=null;
 const endList=()=>{if(list){html+=`</${list}>`;list=null;}};
 for(let i=0;i<lines.length;i++){
  const line=lines[i];
  if(!line.trim()){endList();continue;}
  if(line.startsWith('|')&&lines[i+1]?.startsWith('|---')){
   endList();const cells=l=>l.slice(1,l.lastIndexOf('|')).split('|').map(c=>c.trim());
   html+='<table><thead><tr>'+cells(line).map(c=>`<th>${inline(c)}</th>`).join('')+'</tr></thead><tbody>';i++;
   while(lines[i+1]?.startsWith('|')){i++;html+='<tr>'+cells(lines[i]).map(c=>`<td>${inline(c)}</td>`).join('')+'</tr>';}
   html+='</tbody></table>';continue;
  }
  const heading=line.match(/^(#{1,6}) (.*)/);if(heading){endList();html+=`<h${heading[1].length}>${inline(heading[2])}</h${heading[1].length}>`;continue;}
  const bullet=line.match(/^(?:- |\d+\. )(.*)/);if(bullet){const tag=line.startsWith('- ')?'ul':'ol';if(list!==tag){endList();list=tag;html+=`<${tag}>`;}html+=`<li>${inline(bullet[1])}</li>`;continue;}
  endList();html+=`<p>${inline(line)}</p>`;
 }
 endList();return html;
}
for(const [source,target,title] of [['READING-GUIDE.md','reading-guide.html','Rently — architecture reading guide'],['API-ROUTES.md','api-routes.html','Rently — all backend endpoints']]){
 fs.writeFileSync(`${base}/${target}`,shell(title,`<nav><a href="index.html">← Architecture index</a> · <a href="reading-guide.html">Reading guide</a> · <a href="api-routes.html">Endpoint matrix</a></nav>`+markdown(fs.readFileSync(`${base}/${source}`,'utf8'))));
}
console.log(JSON.stringify({index:path.resolve(base,'index.html'),diagrams:receipts.length,allPassed:true}));
