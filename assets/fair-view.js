const esc = value => String(value ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
export const regionNames = {seoul:'서울',gyeonggi:'경기',incheon:'인천',busan:'부산',daegu:'대구',daejeon:'대전',gwangju:'광주',ulsan:'울산',sejong:'세종',chungcheong:'충청',jeolla:'전라',gangwon:'강원',gyeongsang:'경상',jeju:'제주'};
export function activeFairs(catalog, today, region='전국') {
  return catalog.filter(f => f.status === 'active' && /^\d{4}-\d{2}-\d{2}$/.test(f.endDate || '') && f.endDate >= today && (region === '전국' || f.region === region)).sort((a,b) => a.startDate.localeCompare(b.startDate) || a.title.localeCompare(b.title,'ko'));
}
export function card(f, placement='schedule') {
  const url='/'+f.detailUrl.replace(/\.html$/,'');
  return `<article class="fair-card" data-event-end="${esc(f.endDate)}"><div class="fair-body"><div class="fair-meta"><span class="pill">${esc(f.region)}</span><span class="pill">${esc(f.startDate)} 시작</span></div><h3><a class="fair-title-link" href="${esc(url)}">${esc(f.title)}</a></h3><ul class="fair-details"><li><strong>일정</strong><span>${esc(f.date)}</span></li><li><strong>장소</strong><span>${esc(f.place)}</span></li></ul><p>신청처 확인 ${esc(f.lastChecked)} · 접수 가능 여부는 신청 화면에서 다시 확인하세요.</p><a class="fair-detail-link" href="${esc(url)}">장소·방문 준비 확인</a><a class="fair-cta" href="${esc(f.link)}" target="_blank" rel="sponsored nofollow noopener" data-affiliate-placement="${esc(placement)}" data-affiliate-item="${esc(url)}">${esc(f.region)} 행사 날짜·초대 신청</a></div></article>`;
}
export function summary(region, fairs) {
  const date=fairs.length ? fairs.map(f=>f.lastChecked).sort().at(-1) : '';
  return `<p class="fair-live-summary">${esc(region)} 일정 ${fairs.length}개${date ? ' · 신청처 확인 '+esc(date) : ''}. 일정·장소를 먼저 비교하고 방문할 행사의 초대를 신청하세요. 유효한 신청에 대해 제휴 수수료를 받을 수 있습니다.</p>`;
}
export function regionNav() {
  return `<nav class="fair-region-links" aria-label="지역별 박람회 일정">${[['seoul','서울'],['gyeonggi','경기'],['incheon','인천'],['daejeon','대전'],['chungcheong','충청'],['gangwon','강원'],['busan','부산']].map(([slug,name])=>`<a href="/region/${slug}">${name} 일정</a>`).join('')}</nav>`;
}
export function detailSummary(f) {
  return `<strong>${esc(f.date)} · ${esc(f.place)}</strong><p>신청처 확인 ${esc(f.lastChecked)}. 신청 화면에서 방문 날짜와 접수 가능 여부를 확인한 뒤 진행하세요. 유효한 신청에 대해 제휴 수수료를 받을 수 있습니다.</p><a class="fair-cta" href="${esc(f.link)}" target="_blank" rel="sponsored nofollow noopener" data-affiliate-placement="detail-summary" data-affiliate-item="/${esc(f.detailUrl.replace(/\.html$/,''))}">행사 날짜·초대 신청</a><a class="fair-detail-link" href="/region/${Object.keys(regionNames).find(k=>regionNames[k]===f.region)||'seoul'}#fairs">${esc(f.region)} 다른 일정 비교</a>`;
}
