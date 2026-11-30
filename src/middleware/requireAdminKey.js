module.exports = function requireAdminKey(req,res,next) {
  const key = process.env.ADMIN_API_KEY;
  if (!key) return res.status(503).json({error:'관리자 API 키가 설정되지 않았습니다.'});
  if (req.get('x-admin-key') !== key) return res.status(401).json({error:'올바른 API 키가 필요합니다.'});
  next();
};
