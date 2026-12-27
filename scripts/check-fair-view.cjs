const fs=require('node:fs'),assert=require('node:assert/strict');
(async()=>{
 const source=fs.readFileSync(require('node:path').join(__dirname,'../assets/fair-view.js'),'utf8');
 const {activeFairs,card}=await import('data:text/javascript;base64,'+Buffer.from(source).toString('base64'));
 const fairs=JSON.parse(fs.readFileSync(require('node:path').join(__dirname,'../data/fairs.json'),'utf8'));
 const today=activeFairs(fairs,'2026-12-27');assert.equal(today.length,17);
 const tomorrow=activeFairs(fairs,'2026-12-28');assert.equal(tomorrow.length,9);assert(tomorrow.every(f=>f.startDate.startsWith('2027')));
 assert.equal(activeFairs(fairs,'2027-02-01').length,0);
 assert.equal(activeFairs(fairs,'2026-12-27','경기').length,7);
 assert(!activeFairs([{...today[0],status:'held'}],'2026-12-27').length);
 for(const f of today){const html=card(f);assert(html.includes(f.link));assert(html.includes('/'+f.detailUrl.replace(/\.html$/,'')));assert(html.includes('sponsored nofollow noopener'));}
 assert(card({...today[0],title:'<script>test</script>'}).includes('&lt;script&gt;'));
 console.log('Passed: date rollover, regional filtering, held events, original links, escaping');
})().catch(e=>{console.error(e);process.exitCode=1});
