const supabase = require('../lib/supabase');
const fields = ['title','venue','starts_at','price'];
const validId = id => /^[1-9]\d*$/.test(id) && BigInt(id) <= 9223372036854775807n;
const bad = (res, error) => res.status(400).json({error});
const missing = res => res.status(404).json({error:'공연을 찾을 수 없습니다.'});
function validate(body, partial = false) {
  if (!body || typeof body !== 'object' || Array.isArray(body)) throw new Error('JSON 객체를 입력해 주세요.');
  const keys = Object.keys(body);
  if (!keys.length) throw new Error('공연 정보를 입력해 주세요.');
  const unknown = keys.filter(k => !fields.includes(k));
  if (unknown.length) throw new Error(`허용되지 않은 필드입니다: ${unknown.join(', ')} (허용: ${fields.join(', ')})`);
  const result = {};
  for (const field of fields) {
    if (!Object.hasOwn(body, field)) {
      if (!partial) throw new Error(`${field} 필수값이 누락되었습니다.`);
      continue;
    }
    const value = body[field];
    if (field === 'price') {
      if (!Number.isInteger(value) || value < 0 || value > 2147483647) throw new Error('price는 0 이상의 유효한 정수여야 합니다.');
    } else {
      if (typeof value !== 'string' || !value.trim()) throw new Error(`${field} 값을 확인해 주세요.`);
      if (field === 'starts_at' && !Number.isFinite(Date.parse(value))) throw new Error('유효한 날짜를 입력해 주세요.');
    }
    result[field] = typeof value === 'string' ? value.trim() : value;
  }
  return result;
}
// 같은 제목·장소·시작 시간의 공연이 이미 있으면 409(충돌)
async function findDuplicate(values, excludeId) {
  let query = supabase.from('performances').select('id')
    .eq('title', values.title).eq('venue', values.venue)
    .eq('starts_at', new Date(values.starts_at).toISOString()).limit(1);
  if (excludeId) query = query.neq('id', excludeId);
  const {data,error} = await query;
  if (error) throw error;
  return data.length > 0;
}
const conflict = res => res.status(409).json({error:'같은 제목·장소·시간의 공연이 이미 등록되어 있습니다.'});
// 과제 1: 목록 조회
async function getPerformances(req,res,next) {
  try {
    const {data,error} = await supabase.from('performances').select('*').order('id',{ascending:true});
    if (error) throw error;
    return res.json(data || []);
  } catch(error) { next(error); }
}
// 과제 2: 등록
async function createPerformance(req,res,next) {
  let values;
  try { values = validate(req.body); } catch(error) { return bad(res,error.message); }
  try {
    if (await findDuplicate(values)) return conflict(res);
    const {data,error} = await supabase.from('performances').insert(values).select().single();
    if (error) throw error;
    return res.status(201).json({message:'공연 등록 완료',performance:data});
  } catch(error) { next(error); }
}
// 과제 3: 수정
async function updatePerformance(req,res,next) {
  const {id} = req.params;
  if (!validId(id)) return bad(res,'공연 ID는 양의 정수여야 합니다.');
  let values;
  try { values = validate(req.body,true); } catch(error) { return bad(res,error.message); }
  try {
    const {data:current,error:findError} = await supabase.from('performances').select('*').eq('id',id).maybeSingle();
    if (findError) throw findError;
    if (!current) return missing(res);
    if (await findDuplicate({...current, ...values}, id)) return conflict(res);
    const {data,error} = await supabase.from('performances').update(values).eq('id',id).select().maybeSingle();
    if (error) throw error;
    if (!data) return missing(res);
    return res.json({message:'공연 수정 완료',performance:data});
  } catch(error) { next(error); }
}
// 과제 4: 삭제
async function deletePerformance(req,res,next) {
  const {id} = req.params;
  if (!validId(id)) return bad(res,'공연 ID는 양의 정수여야 합니다.');
  try {
    const {data,error} = await supabase.from('performances').delete().eq('id',id).select().maybeSingle();
    if (error) throw error;
    if (!data) return missing(res);
    return res.json({message:'공연 삭제 완료'});
  } catch(error) { next(error); }
}
// 선택 1: 상세 조회
async function getPerformance(req,res,next) {
  const {id} = req.params;
  if (!validId(id)) return bad(res,'공연 ID는 양의 정수여야 합니다.');
  try {
    const {data,error} = await supabase.from('performances').select('*').eq('id',id).maybeSingle();
    if (error) throw error;
    if (!data) return missing(res);
    return res.json(data);
  } catch(error) { next(error); }
}
module.exports = {getPerformances,createPerformance,updatePerformance,deletePerformance,getPerformance};
