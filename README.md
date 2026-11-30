# TICKETFLOW API 서버

## 실행
Node.js 22 이상 사용. 기존 Supabase performances 테이블이 없을 때만 setup.sql을 SQL Editor에서 실행합니다.

```sh
npm install
cp .env.example .env
node -e "console.log(require('crypto').randomBytes(24).toString('hex'))"
```
.env에 Supabase URL, 서버 전용 키, 생성한 관리자 키를 입력하고 `npm run dev`를 실행합니다.

## 테스트
Postman에서 TICKETFLOW.postman_collection.json을 Import하고 컬렉션 변수 adminKey를 로컬 비밀값으로 설정합니다. GET → POST → PATCH → DELETE 순서로 실행합니다. POST 성공 시 실제 ID가 자동 저장됩니다. 삭제는 새로 만든 테스트 공연만 대상으로 합니다. Supabase Table Editor에서 각 변경을 확인합니다. 키가 보이지 않게 캡처하세요.

## 배포
GitHub에 새 빈 저장소를 만든 뒤 .env 및 비밀값이 포함되지 않았는지 확인하고 코드를 push합니다. Render Web Service에서 해당 저장소를 선택하고 Build Command `npm install`, Start Command `npm start`를 지정합니다. 환경 변수 SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY, ADMIN_API_KEY를 등록합니다. PORT는 Render가 설정합니다. 배포 후 Postman baseUrl을 실제 Render 주소로 변경해 다시 테스트합니다.

## 제출
성명, GitHub URL, Supabase URL, Render URL 및 과제에서 요구하는 7개 캡처를 제출합니다. 평가 후 배포 서비스를 중지 또는 삭제합니다.

선택 1 상세 조회 포함. 선택 2~4는 기존 좌석/예약 스키마 및 RPC 정의가 없어 미구현입니다. 실제 Supabase 연결 및 Render 배포는 계정에서 확인해야 합니다.
