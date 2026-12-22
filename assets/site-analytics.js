(()=>{
 const host="wedding-guide.co.kr";
 if(location.hostname!==host&&location.hostname!=='www.'+host)return;
 if(navigator.doNotTrack==='1'||navigator.globalPrivacyControl===true)return;
 const key='site-analytics-consent-v1';
 let choice;try{choice=localStorage.getItem(key)}catch{}
 let started=false;
 function start(){
  if(started)return;started=true;
  window.dataLayer=window.dataLayer||[];
  window.gtag=window.gtag||function(){window.dataLayer.push(arguments)};
  const safe=new URL(location.origin+location.pathname);
  const query=new URLSearchParams(location.search);
  for(const name of ['utm_source','utm_medium','utm_campaign','utm_content','utm_term'])if(query.has(name))safe.searchParams.set(name,query.get(name));
  let referrer='';try{const ref=new URL(document.referrer);referrer=ref.origin+ref.pathname}catch{}
  document.addEventListener('click',e=>{
    const link=e.target.closest?.('a[href]');if(!link)return;
    let u;try{u=new URL(link.href,location.href)}catch{return}
    const host=u.hostname.toLowerCase();let partner='';
    for(const [domain,name] of [['replyalba.com','replyalba'],['myrealtrip.com','myrealtrip'],['myrealt.rip','myrealtrip'],['coupang.com','coupang'],['trip.com','tripcom']])if(host===domain||host.endsWith('.'+domain)){partner=name;break}
    if(!partner)return;
    if(partner==='replyalba'&&!u.pathname.startsWith('/pt/'))return;
    gtag('event','affiliate_click',{partner,link_domain:host,placement:link.dataset.affiliatePlacement||'article',content_id:link.dataset.affiliateItem||location.pathname,page_location:location.origin+location.pathname,transport_type:'beacon'});
  },true);
  gtag('js',new Date());
  gtag('config','G-8Y5SQ2W54C',{allow_google_signals:false,allow_ad_personalization_signals:false,page_location:safe.href,page_referrer:referrer});
  const script=document.createElement('script');script.async=true;script.src='https://www.googletagmanager.com/gtag/js?id=G-8Y5SQ2W54C';document.head.append(script);
 }
 if(choice==='accepted'){start();return}if(choice==='declined')return;
 function show(){
  const box=document.createElement('section');box.setAttribute('aria-label','방문 통계 선택');
  box.style.cssText='position:fixed;bottom:16px;left:16px;right:16px;max-width:520px;padding:18px;background:#fff;color:#172033;border:1px solid #ccd3de;border-radius:14px;box-shadow:0 5px 25px #0002;z-index:99999;font:14px/1.6 system-ui,sans-serif';
  const text=document.createElement('p');text.textContent='방문 통계를 허용하시겠어요? Google Analytics의 쿠키로 방문자 수와 유입 경로를 측정합니다. 선택하지 않아도 사이트를 이용할 수 있어요.';text.style.margin='0 0 12px';box.append(text);
  const link=document.createElement('a');link.href='/privacy-policy.html#analytics';link.textContent='통계 이용 안내';link.style.cssText='display:inline-block;margin-right:12px;color:#235db2';box.append(link);
  for(const [label,value]of [['허용','accepted'],['거절','declined']]){const button=document.createElement('button');button.type='button';button.textContent=label;button.style.cssText='min-height:44px;padding:8px 16px;margin:3px;border:1px solid #bbc8dc;border-radius:8px;background:#f0f5ff;color:#17345a;font:inherit;cursor:pointer';button.onclick=()=>{try{localStorage.setItem(key,value)}catch{}box.remove();if(value==='accepted')start()};box.append(button)}
  document.body.append(box);
 }
 if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',show,{once:true});else show();
})();
