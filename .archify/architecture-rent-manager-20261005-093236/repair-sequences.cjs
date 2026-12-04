const fs = require('node:fs');
const base='.archify/architecture-rent-manager-20261005-093236';
const diagrams=JSON.parse(fs.readFileSync(`${base}/diagrams.json`));
for(const d of diagrams.filter(d=>d.type==='sequence')) {
 const p=`${d.folder}/candidate.json`, data=JSON.parse(fs.readFileSync(p));
 const local=data.messages.filter(m=>m.from===m.to);
 // The current Archify sequence renderer rejects self-message geometry.
 // Preserve local operations as owner-labeled notes/cards, not fake remote calls.
 for(const m of local) {
   const index=data.messages.indexOf(m);
   const next=data.messages.slice(index+1).find(n=>n.from===m.from && n.from!==n.to);
   const prev=data.messages.slice(0,index).reverse().find(n=>n.to===m.from && n.from!==n.to);
   const target=next||prev;
   if(target) target.note=[m.label,target.note].filter(Boolean).join('; ');
 }
 data.messages=data.messages.filter(m=>m.from!==m.to);
 data.messages.forEach((m,i)=>m.y=170+i*78);
 data.meta.viewBox[1]=Math.max(650,data.messages.at(-1).y+140);
 data.cards.push({dot:'slate',title:'Local work within participants',items:local.map(m=>`${data.participants.find(p=>p.id===m.from).label}: ${m.label}`)});
 fs.writeFileSync(p,JSON.stringify(data,null,2));
}
