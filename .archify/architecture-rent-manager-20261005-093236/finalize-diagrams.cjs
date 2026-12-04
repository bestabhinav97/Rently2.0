const fs = require('node:fs');
const cp = require('node:child_process');
const base = '.archify/architecture-rent-manager-20261005-093236';
const all = JSON.parse(fs.readFileSync(`${base}/diagrams.json`));
const selected = process.argv.slice(2);
const diagrams = selected.length ? all.filter(d=>selected.includes(d.slug)) : all;
async function run(d) {
  const p = `${d.folder}/candidate.json`;
  const candidate = JSON.parse(fs.readFileSync(p,'utf8').replace(/^\uFEFF/,''));
  for (const n of candidate.components || candidate.participants) for (const s of n.sources || []) {
    const count=fs.readFileSync(`${base}/source-snapshot/${s.path}`,'utf8').replace(/\r?\n$/,'').split(/\r?\n/).length;
    if (s.end_line>count) s.end_line=count;
  }
  fs.writeFileSync(p,JSON.stringify(candidate,null,2));
  const args = ['C:/Users/besta/.agents/skills/archify/bin/archify.mjs','finalize',d.type,p,d.output,'--repo-root',`${base}/source-snapshot`,'--quality','showcase','--json'];
  if(process.env.ARCHIFY_REVIEW) args.push('--out-dir',`${d.folder}/${process.env.ARCHIFY_REVIEW}`);
  const result = await new Promise(resolve=> {
    const proc=cp.spawn(process.execPath,args,{windowsHide:true}); let stdout='',stderr='';
    proc.stdout.on('data',b=>stdout+=b);proc.stderr.on('data',b=>stderr+=b);
    proc.on('close',code=>resolve({code,stdout,stderr}));
  });
  fs.writeFileSync(`${d.folder}/last-run.json`,JSON.stringify(result,null,2));
  let receipt;try{receipt=JSON.parse(result.stdout);}catch{}
  console.log(JSON.stringify({slug:d.slug,code:result.code,status:receipt?.status,gates:receipt?.gates,diagnostics:receipt?.diagnostics,review:receipt?.visualReviewRecommendation,layout:receipt?.layoutReviewRecommendation,update:receipt?.update,stderr:result.stderr||undefined}));
}
(async()=>{for(let i=0;i<diagrams.length;i+=2)await Promise.all(diagrams.slice(i,i+2).map(run));})();
