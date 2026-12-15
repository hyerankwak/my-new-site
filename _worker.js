const fairNotes = [
  {slug:'cheongnyangni-venue-quote-dec19', date:'2026-12-15', title:'청량리 롯데 웨딩박람회에서 예식장 두 곳의 견적을 같은 조건으로 받는 법', place:'청량리 롯데백화점 특별행사장', tracking:'https://www.replyalba.com/pt/xjdYXuZUBc', source:'https://www.replyalba.com/intros/wedcrowd_cnn/', intro:'12월 19~20일 청량리 행사에서 예식장을 비교하려면 날짜, 예상 하객 수, 원하는 시간대를 먼저 적어 가세요. 토요일 점심 견적과 일요일 저녁 견적을 나란히 놓으면 장소 차이와 시간대 차이를 구분하기 어렵습니다.', heading:'식대와 대관 조건을 한 장에 적으세요', body:'예상 인원 칸 옆에 업체가 견적에 적용한 인원을 별도로 적습니다. 식사 비용과 대관 비용, 필수 항목과 선택 항목을 나누고 두 견적에 같은 서비스가 들어 있는지 물어보세요. 예를 들어 한 곳만 꽃 장식이 포함됐다면 총액 아래에 그 차이를 적어 두면 됩니다.', takeaway:'현장에서 바로 결정하기 어렵다면 견적이 적용되는 날짜와 다시 문의할 창구를 받아 두세요. 신청 화면에서 방문일과 장소를 확인하고, 개별 예식장의 빈 날짜나 혜택은 해당 업체에 확인하세요.'},
  {slug:'cheongju-photo-package-dec19', date:'2026-12-16', title:'청주 지웰시티몰 웨딩박람회 방문 전, 스드메 견적에서 원본·드레스 옵션 묻기', place:'청주 지웰시티몰2 특별행사장', tracking:'https://replyalba.com/pt/SFIpvc8KbQ', source:'https://replyalba.com/intros/wedcrowd_cjgw/', intro:'12월 19~20일 청주 행사에서 스튜디오·드레스·메이크업을 함께 상담하려면 원하는 최종 결과물을 먼저 적어 보세요. 촬영 자체에 드는 금액과 사진 파일이나 앨범을 받는 데 필요한 금액이 한 줄로 설명되지 않을 수 있습니다.', heading:'결제 전 촬영 결과물과 추가 선택지를 나눠 보세요', body:'원본 파일, 보정본 수, 앨범 페이지, 드레스 피팅 및 의상 변경, 메이크업 적용 인원을 항목별로 적으세요. 추가 비용이 있는 경우 어떤 상황에서 발생하는지 묻고 선택하지 않아도 되는 항목을 표시합니다. 두 업체의 패키지 명칭이 비슷해도 포함 범위가 일치하는지 다시 확인하세요.', takeaway:'당일 계약을 권유받으면 안내받은 조건을 서면으로 받을 수 있는지 물어보세요. 촬영 날짜 변경과 취소 조건을 따로 기록하면 가족과 검토할 때 도움이 됩니다. 초대 신청과 업체 계약은 각각 결정할 수 있습니다.'}
];
const escapeNote = text => text.replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('"','&quot;');
async function fairNoteResponse(request,env,now=Date.now()){
  const url = new URL(request.url);
  const prefix = '/visit-notes/';
  const open = fairNotes.filter(n => Date.parse(n.date+'T10:00:00+09:00')<=now && now<Date.parse('2026-12-21T00:00:00+09:00'));
  if(url.pathname.startsWith(prefix)){
    const note=open.find(n=>url.pathname===prefix+n.slug);
    const headers={'content-type':'text/html; charset=utf-8','cache-control':'no-store'};
    if(!note)return new Response('현재 공개 중인 행사 가이드가 없습니다.',{status:404,headers});
    const n=Object.fromEntries(Object.entries(note).map(([k,v])=>[k,escapeNote(v)]));
    return new Response(`<!doctype html><html lang="ko"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${n.title}</title><meta name="description" content="${n.intro}"><link rel="canonical" href="https://wedding-guide.co.kr${url.pathname}"></head><body style="max-width:46rem;margin:auto;padding:1.5rem;font:1.05rem/1.85 system-ui"><a href="/">웨딩 가이드</a><article><h1>${n.title}</h1><p>${n.intro}</p><p>장소 · ${n.place}</p><h2>${n.heading}</h2><p>${n.body}</p><h2>상담을 마치기 전에</h2><p>${n.takeaway}</p><p>이 사이트는 제휴 링크를 통한 유효한 신청에 대해 수수료를 받을 수 있습니다.</p><p><a href="${n.tracking}" rel="sponsored nofollow noopener">행사 일정과 초대 신청 조건 확인</a></p><small>일정 확인 · 2026년 12월 14일, <a href="${n.source}">행사 신청처 안내</a></small></article></body></html>`,{headers});
  }
  if(!['/','/sitemap.xml'].includes(url.pathname))return null;
  const asset=await env.ASSETS.fetch(request);
  if(asset.status!==200)return asset;
  const out=new Response(asset.body,asset);out.headers.set('Cache-Control','no-store');
  out.headers.delete('ETag');out.headers.delete('Content-Length');
  if(url.pathname==='/sitemap.xml'){
    if (!open.length) return out;
    const urls=open.map(n=>'<url><loc>https://wedding-guide.co.kr'+prefix+n.slug+'</loc></url>').join('');
    return new Response((await out.text()).replace('</urlset>',urls+'</urlset>'),out);
  }
  const links=open.map(n=>'<li><a href="'+prefix+n.slug+'">'+escapeNote(n.title)+'</a></li>').join('');
  const today = new Date(now + 9 * 60 * 60 * 1000).toISOString().slice(0,10);
  return new HTMLRewriter()
    .on('[data-event-end]', {element(card) {
      if (card.getAttribute('data-event-end') < today) card.remove();
    }})
    .on('#fair-results-count', {element(count) {
      if (today > '2026-12-20') count.setInnerContent('현재 확인된 일정이 없습니다.');
    }})
    .on('main', {element(main) {
      if (open.length) main.append('<section class="section"><h2>이번 주 박람회 상담 준비</h2><ul>'+links+'</ul></section>',{html:true});
    }}).transform(out);
}
export default {
  async fetch(request, env) {
    const url = new URL(request.url);

    if (url.hostname === "www.wedding-guide.co.kr") {
      url.hostname = "wedding-guide.co.kr";
      return Response.redirect(url.toString(), 301);
    }

    const noteResponse = await fairNoteResponse(request,env);
    if(noteResponse)return noteResponse;

    if (["/data/fairs.json", "/data/wedding-publication-status.json"].includes(url.pathname)) {
      return env.ASSETS.fetch(request);
    }

    if (/^\/(?:data|logs|scripts|tests|tools)(?:\/|$)/.test(url.pathname)) {
      return new Response("Not found", {
        status: 404,
        headers: { "Content-Type": "text/plain; charset=utf-8" },
      });
    }

    const response = await env.ASSETS.fetch(request);
    if (response.status !== 404 || /\.[a-z0-9]+$/i.test(url.pathname)) {
      return response;
    }

    const htmlUrl = new URL(url);
    htmlUrl.pathname = `${url.pathname.replace(/\/$/, "")}.html`;
    const htmlRequest = new Request(htmlUrl.toString(), request);
    const htmlResponse = await env.ASSETS.fetch(htmlRequest);

    return htmlResponse.status === 404 ? response : htmlResponse;
  },
};
