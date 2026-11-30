// TICKETFLOW API 자동 테스트
// 사용법: npm test                         (로컬 http://localhost:3001)
//        BASE_URL=https://xxx.onrender.com npm test   (배포 서버)
// 이 스크립트는 직접 만든 테스트 공연만 수정·삭제합니다.
require('dotenv').config();
const BASE = (process.env.BASE_URL || `http://localhost:${process.env.PORT || 3001}`).replace(/\/$/, '');
const KEY = process.env.ADMIN_API_KEY;
if (!KEY) { console.error('ADMIN_API_KEY 환경 변수가 필요합니다.'); process.exit(1); }

let passed = 0, failed = 0;
async function call(method, path, { body, key, raw } = {}) {
  const headers = {};
  if (key) headers['x-admin-key'] = key;
  if (body !== undefined || raw !== undefined) headers['Content-Type'] = 'application/json';
  const res = await fetch(BASE + path, { method, headers, body: raw ?? (body !== undefined ? JSON.stringify(body) : undefined) });
  let json = null;
  try { json = await res.json(); } catch {}
  return { status: res.status, json };
}
async function check(name, expected, promise) {
  const r = await promise;
  const ok = r.status === expected;
  ok ? passed++ : failed++;
  console.log(`${ok ? '✅' : '❌'} [${r.status}${ok ? '' : ` 기대값 ${expected}`}] ${name}`, ok ? '' : JSON.stringify(r.json));
  return r;
}

(async () => {
  console.log(`테스트 대상: ${BASE}\n`);
  const stamp = Date.now();
  const show = { title: `[테스트] 자동 테스트 공연 ${stamp}`, venue: '테스트 공연장', starts_at: '2026-12-25T19:00:00+09:00', price: 30000 };

  await check('서버 상태 확인 GET /', 200, call('GET', '/'));
  const list = await check('공연 목록 조회', 200, call('GET', '/performances'));
  console.log(`   → 현재 공연 수: ${Array.isArray(list.json) ? list.json.length : '?'}`);

  console.log('\n--- 등록(POST) ---');
  await check('관리자 키 없이 등록 → 401', 401, call('POST', '/performances', { body: show }));
  await check('틀린 관리자 키로 등록 → 401', 401, call('POST', '/performances', { body: show, key: 'wrong-key' }));
  await check('필수값(title) 누락 → 400', 400, call('POST', '/performances', { body: { ...show, title: undefined }, key: KEY }));
  await check('price가 문자열 → 400', 400, call('POST', '/performances', { body: { ...show, price: '30000' }, key: KEY }));
  await check('price가 음수 → 400', 400, call('POST', '/performances', { body: { ...show, price: -1 }, key: KEY }));
  await check('잘못된 날짜 → 400', 400, call('POST', '/performances', { body: { ...show, starts_at: '어제' }, key: KEY }));
  await check('JSON 형식 오류 → 400', 400, call('POST', '/performances', { raw: '{"title":', key: KEY }));
  const created = await check('정상 등록 → 201', 201, call('POST', '/performances', { body: show, key: KEY }));
  const id = created.json?.performance?.id;
  if (!id) { console.log('\n등록 실패로 이후 테스트를 중단합니다.'); process.exit(1); }
  console.log(`   → 생성된 테스트 공연 ID: ${id}`);
  await check('같은 공연 중복 등록 → 409', 409, call('POST', '/performances', { body: show, key: KEY }));

  console.log('\n--- 상세 조회(선택 과제) ---');
  await check('생성한 공연 상세 조회 → 200', 200, call('GET', `/performances/${id}`));
  await check('존재하지 않는 ID → 404', 404, call('GET', '/performances/999999999'));
  await check('숫자가 아닌 ID → 400', 400, call('GET', '/performances/abc'));

  console.log('\n--- 수정(PATCH) ---');
  await check('관리자 키 없이 수정 → 401', 401, call('PATCH', `/performances/${id}`, { body: { price: 40000 } }));
  await check('허용되지 않은 필드 수정 → 400', 400, call('PATCH', `/performances/${id}`, { body: { id: 1 }, key: KEY }));
  await check('빈 수정 내용 → 400', 400, call('PATCH', `/performances/${id}`, { body: {}, key: KEY }));
  const updated = await check('정상 수정 → 200', 200, call('PATCH', `/performances/${id}`, { body: { title: `${show.title} (수정됨)`, price: 40000 }, key: KEY }));
  console.log(`   → 수정 결과: ${updated.json?.performance?.title} / ${updated.json?.performance?.price}원`);
  await check('존재하지 않는 ID 수정 → 404', 404, call('PATCH', '/performances/999999999', { body: { price: 1 }, key: KEY }));

  console.log('\n--- 삭제(DELETE) ---');
  await check('관리자 키 없이 삭제 → 401', 401, call('DELETE', `/performances/${id}`));
  await check('존재하지 않는 ID 삭제 → 404', 404, call('DELETE', '/performances/999999999', { key: KEY }));
  await check('테스트 공연 삭제 → 200', 200, call('DELETE', `/performances/${id}`, { key: KEY }));
  await check('삭제된 공연 조회 → 404', 404, call('GET', `/performances/${id}`));
  await check('없는 API 경로 → 404', 404, call('GET', '/nope'));

  console.log(`\n결과: ${passed}개 통과, ${failed}개 실패`);
  process.exit(failed ? 1 : 0);
})().catch(e => { console.error('테스트 실행 오류:', e.message); process.exit(1); });
