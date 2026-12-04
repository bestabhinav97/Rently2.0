const fs=require('node:fs'),path=require('node:path'),crypto=require('node:crypto');
const base='.archify/architecture-rent-manager-20261005-093236';
const manifest=JSON.parse(fs.readFileSync(`${base}/source-manifest.json`));
const changed=manifest.files.filter(f=>crypto.createHash('sha256').update(fs.readFileSync(f.path)).digest('hex')!==f.sha256);
if(changed.length)throw Error('Source changed: '+JSON.stringify(changed));
let links=0;
for(const f of ['index.html','reading-guide.html','api-routes.html']) {
 for(const match of fs.readFileSync(`${base}/${f}`,'utf8').matchAll(/href="([^"]+)"/g)) {
  if(/^(https?:|#)/.test(match[1]))continue;
  if(!fs.existsSync(path.resolve(base,match[1])))throw Error(f+': broken '+match[1]);
  links++;
 }
}
const validation=JSON.parse(fs.readFileSync(`${base}/VALIDATION.json`));
for(const d of validation.diagrams) {
 const r=JSON.parse(fs.readFileSync(d.receipt));
 const checks=r.stages.deliver.receipt.validation;
 if(!r.ok || checks.checksPassed!==9 || checks.errors || checks.warnings)throw Error(d.slug);
 if(crypto.createHash('sha256').update(fs.readFileSync(d.output)).digest('hex')!==d.artifact_sha256)throw Error('Changed artifact '+d.slug);
}
const results={sourceFilesUnchanged:manifest.files.length,localLinksVerified:links,diagramsValidated:validation.diagrams.length};
fs.writeFileSync(`${base}/HANDOFF-CHECK.json`,JSON.stringify(results,null,2));
console.log(JSON.stringify(results));
