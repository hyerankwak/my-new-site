import {cpSync,mkdirSync,readdirSync,readFileSync,writeFileSync} from 'node:fs';
import {resolve,basename,extname} from 'node:path';
const root=process.cwd(),out=resolve(root,'_site');
const excluded=new Set(['_site','scripts','logs','tmp','drafts','data','node_modules','cloudflare-worker','tools']);
mkdirSync(out,{recursive:true});
for(const entry of readdirSync(root,{withFileTypes:true})){if(entry.name.startsWith('.')||excluded.has(entry.name))continue;if(entry.isFile()&&entry.name!=='CNAME'&&!['.html','.xml','.txt','.ico','.webmanifest','.css','.js'].includes(extname(entry.name)))continue;cpSync(resolve(root,entry.name),resolve(out,entry.name),{recursive:true,filter:src=>!basename(src).startsWith('.')});}
mkdirSync(resolve(out,'data'),{recursive:true});
cpSync(resolve(root,'data/toypoppo-publication-status.json'),resolve(out,'data/toypoppo-publication-status.json'));
console.log('Staged public site without stored drafts, keys or tracking records.');

// Add consent-based analytics during staging so future scheduled articles inherit it.
function addAnalytics(dir){for(const entry of readdirSync(dir,{withFileTypes:true})){const file=resolve(dir,entry.name);if(entry.isDirectory())addAnalytics(file);else if(entry.name.endsWith('.html')&&entry.name!=='analytics-privacy.html'){let html=readFileSync(file,'utf8');if(!html.includes('/assets/site-analytics.js')){html=html.replace(/<head([^>]*)>/i,'<head$1><script src="/assets/site-analytics.js" defer></script>');writeFileSync(file,html);}}}}
addAnalytics(out);
