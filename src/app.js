require('dotenv').config();
const express = require('express');
const cors = require('cors');
const app = express();
app.use(cors());
app.use(express.json());
app.get('/',(req,res)=>res.json({message:'TICKETFLOW 서버 실행 중!'}));
app.use('/performances',require('./routes/performanceRoutes'));
app.use((req,res)=>res.status(404).json({error:'API 경로를 찾을 수 없습니다.'}));
app.use((err,req,res,next)=>{
  console.error(err.code || err.type || 'SERVER_ERROR');
  let status = err.status || 500;
  let message = status >= 500 ? '서버에서 오류가 발생했습니다.' : '입력한 데이터를 확인해 주세요.';
  if (err.code === '23503') {status=409;message='연결된 데이터가 있어 처리할 수 없습니다.';}
  else if (['23502','23514','22P02','22007','22008','22003'].includes(err.code)) {status=400;message='입력한 데이터를 확인해 주세요.';}
  else if (err.code === '23505') {status=409;message='이미 존재하는 데이터입니다.';}
  res.status(status).json({error:message});
});
const PORT = process.env.PORT || 3001;
app.listen(PORT,'0.0.0.0',()=>console.log(`서버 실행: http://localhost:${PORT}`));
