# 빠른 시작 가이드

## 1. 환경 설정

### Backend 환경 변수
```bash
cd backend
cp .env.example .env
```

`.env` 파일을 열고 나노바나나 API 키를 설정하세요:
```
NANOVANA_API_KEY=your_actual_api_key_here
NANOVANA_API_URL=https://api.nanovana.com
PORT=4000
```

### Frontend 환경 변수
```bash
cd frontend
cp .env.example .env
```

## 2. 개발 환경 실행

### 방법 1: 개별 실행

**터미널 1 - Backend:**
```bash
cd backend
npm install
npm run start:dev
```

**터미널 2 - Frontend:**
```bash
cd frontend
npm install
npm start
```

**터미널 3 - Python Service (선택사항):**
```bash
cd python-service
python -m venv venv
source venv/bin/activate  # Windows: venv\Scripts\activate
pip install -r requirements.txt
python app.py
```

### 방법 2: Docker Compose 사용

```bash
# 루트 디렉토리에서
docker-compose up --build
```

## 3. 접속

- Frontend: http://localhost:3000
- Backend API: http://localhost:4000
- Python Service: http://localhost:5000 (선택사항)

## 4. 사용 방법

1. 브라우저에서 http://localhost:3000 접속
2. 각 카테고리별로 이미지 업로드:
   - 사람 사진 (전신 사진 권장)
   - 아우터 (재킷, 코트 등)
   - 상의 (셔츠, 티셔츠 등)
   - 하의 (바지, 치마 등)
   - 신발
3. "가상 피팅 시작" 버튼 클릭
4. 처리 완료 후 결과 확인 및 다운로드

## 5. 주의사항

### 나노바나나 API
- 실제 API 키가 필요합니다
- API 문서를 확인하여 정확한 엔드포인트와 파라미터를 설정하세요
- 현재 코드는 예시이며, 실제 API 스펙에 맞게 수정이 필요할 수 있습니다

### 이미지 권장사항
- 사람 사진: 전신이 나온 깔끔한 배경의 사진
- 의류 사진: 정면에서 촬영한 평평한 의류 사진
- 해상도: 최소 512x512 이상 권장
- 포맷: JPEG, PNG

### 성능
- 처리 시간은 이미지 크기와 API 응답 시간에 따라 달라집니다
- 일반적으로 30초 ~ 2분 정도 소요됩니다

## 6. 트러블슈팅

### CORS 오류
- Backend의 CORS 설정을 확인하세요
- Frontend 주소가 허용 목록에 있는지 확인하세요

### API 오류
- 나노바나나 API 키가 올바른지 확인하세요
- API 엔드포인트가 정확한지 확인하세요
- 네트워크 연결을 확인하세요

### 파일 업로드 오류
- 파일 크기 제한을 확인하세요
- 지원되는 이미지 포맷인지 확인하세요

## 7. 추가 개발

### Python Service 통합
Backend에서 Python Service를 호출하려면:

```typescript
// fitting.service.ts에 추가
async preprocessImage(file: Express.Multer.File): Promise<Buffer> {
  const formData = new FormData();
  formData.append('image', file.buffer, file.originalname);

  const response = await axios.post(
    'http://localhost:5000/preprocess',
    formData,
    { headers: formData.getHeaders() }
  );

  return Buffer.from(response.data.image, 'base64');
}
```

### 추가 기능 아이디어
- 사용자 인증 및 히스토리 저장
- 다중 의류 조합 추천
- SNS 공유 기능
- 모바일 앱 개발

## 8. 배포

### Vercel (Frontend)
```bash
cd frontend
vercel
```

### Heroku (Backend)
```bash
cd backend
heroku create
git push heroku main
```

### AWS, GCP, Azure 등
Docker 이미지를 빌드하여 배포하세요.
