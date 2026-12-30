import {readFileSync,appendFileSync} from 'node:fs';
import {fileURLToPath} from 'node:url';
import {dirname,resolve} from 'node:path';
const root=resolve(dirname(fileURLToPath(import.meta.url)),'..');
const plan=JSON.parse(readFileSync(resolve(root,'.publication/affiliate-reserve.json'),'utf8'));
const now=new Date();
if(process.env.GITHUB_EVENT_NAME==='schedule'&&now.getUTCHours()!==0){console.log('Daily reserve check runs at 09:10 KST; the existing publisher continues on every scheduled run.');process.exit(0);}
if(plan.version!==1||plan.sites.length!==8)throw Error('Eight-site publication reserve manifest is required');
const allowed=new Set(['taiwanroute.co.kr','jhrtrip.com','mysingaporetrip.co.kr','thai-route-travel.rururubs.chatgpt.site','viettrip.co.kr','toypoppo.kr','mopick.co.kr','wedding-guide.co.kr']);
const esc=s=>s.replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;');
const rows=await Promise.all(plan.sites.map(async site=>{
 const entries=site.articles.slice().sort((a,b)=>Date.parse(a.at)-Date.parse(b.at));
 if(!entries.length||entries.some(x=>!Number.isFinite(Date.parse(x.at))||!allowed.has(new URL(x.url).hostname)||!/^\/(guides|articles|blog|buying-notes|visit-notes)\//.test(new URL(x.url).pathname)))throw Error('Invalid article-only manifest: '+site.name);
 const pending=entries.filter(x=>Date.parse(x.at)>now.getTime());const last=entries.at(-1).at;const hoursRemaining=(Date.parse(last)-now.getTime())/3600000;
 // Allow the existing GitHub queue time to complete deployment and verification.
 const due=entries.filter(x=>Date.parse(x.at)<=now.getTime()-45*60000).at(-1);
 let publishedStatus=due?'unverified':'No release older than the deployment grace period';
 if(due){
  for(let i=0;i<2;i++){
   try{const r=await fetch(due.url,{redirect:'manual',signal:AbortSignal.timeout(20000)});const text=await r.text();publishedStatus=r.status===200&&(text.includes(due.title)||text.includes(esc(due.title)))?'ok':'HTTP/title mismatch: '+r.status;if(publishedStatus==='ok')break;}catch(e){publishedStatus='Request failed: '+e.name;}
   if(i===0)await new Promise(r=>setTimeout(r,2000));
  }
 }
 return {site:site.name,pending:pending.length,lastScheduledAt:last,reserveHours:Math.floor(hoursRemaining),needsReplenishment:hoursRemaining<72,publishedCheck:publishedStatus,checkedUrl:due?.url??null,ok:hoursRemaining>=72&&(!due||publishedStatus==='ok')};
}));
const result={checkedAt:now.toISOString(),aiCalls:0,minimumReserveHours:72,rows};console.log(JSON.stringify(result,null,2));
if(process.env.GITHUB_STEP_SUMMARY){appendFileSync(process.env.GITHUB_STEP_SUMMARY,'\n## Affiliate publication reserve\n\n| Site | Scheduled remaining | Last slot | Result |\n|---|---:|---|---|\n'+rows.map(x=>`| ${x.site} | ${x.pending} | ${x.lastScheduledAt} | ${x.ok?'OK':x.needsReplenishment?'REPLENISH NOW':x.publishedCheck} |`).join('\n')+'\n\nThis check makes no AI calls and runs after publication so an alert cannot block a due article.\n');}
for(const row of rows.filter(x=>!x.ok))console.error(`::error::${row.site}: ${row.needsReplenishment?'Less than 72 hours of stored manuscripts remain. Replenishment is required.':row.publishedCheck}`);
process.exitCode=rows.every(x=>x.ok)?0:1;
