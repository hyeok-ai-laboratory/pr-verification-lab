import {readFileSync} from 'node:fs';
import {risk,confirmed} from '../lib/policy.mjs';
const env=process.env;
const event=JSON.parse(readFileSync(env.GITHUB_EVENT_PATH));
const n=event.workflow_run?.pull_requests?.[0]?.number??event.issue?.number;
if(!Number.isSafeInteger(n)) throw Error("No attached PR");
const api=async(path,body)=>{
  const res=await fetch('https://api.github.com/repos/'+env.GITHUB_REPOSITORY+'/'+path,{
    headers:{Authorization:'Bearer '+env.GH_TOKEN,'Content-Type':'application/json'},
    method:body?'POST':'GET', body:body?JSON.stringify(body):undefined
  });
  if(!res.ok) throw Error('GitHub API '+res.status);
  return res.json();
};
const pr=await api('pulls/'+n);
if(pr.state!=='open'||pr.base.ref!=='main') process.exit(0);
const sha=pr.head.sha;
const status=(state,description)=>api('statuses/'+sha,{state,description,context:'L5 / Author policy'});
await status('pending','Checking latest PR state');
const files=await api('pulls/'+n+'/files?per_page=100');
if(files.length!==pr.changed_files) throw Error('Incomplete file list');
const level=risk(files.flatMap(f=>[f.filename,f.previous_filename].filter(Boolean)));
const comments=await api('issues/'+n+'/comments?per_page=100');
const checklist=['변경 영향 확인','복구 방법 확인'].every(item=>(pr.body??'').split(/\r?\n/).includes('- [x] '+item));
const ready=confirmed(level,sha,pr.user.login,comments)&&(level!=='HIGH'||checklist);
const current=await api('pulls/'+n);
if(current.head.sha!==sha||current.updated_at!==pr.updated_at) throw Error('PR changed during evaluation');
await status(ready?'success':'pending',level+(ready?' verified':' needs author confirmation'+(level==='HIGH'?' and checklist':'')));
console.log(level,ready?'confirmed':'waiting');
