# 가상 피팅 서비스

나노바나나 API를 활용한 AI 기반 가상 피팅 웹 서비스입니다.

## 기능

- 사람 사진에 의류(아우터, 상의, 하의, 신발)를 가상으로 입혀볼 수 있습니다
- 드래그 앤 드롭으로 간편한 이미지 업로드
- 실시간 처리 상태 표시
- 결과 이미지 다운로드

## 기술 스택

### Frontend
- React 18 (TypeScript)
- React Dropzone (파일 업로드)
- Axios (HTTP 클라이언트)

### Backend
- NestJS (TypeScript)
- Multer (파일 업로드 처리)
- Axios (나노바나나 API 통신)

### Python Service (선택사항)
- Flask (이미지 전처리)
- OpenCV (배경 제거)
- Pillow (이미지 처리)

## 설치 및 실행

### 1. Backend 설정

```bash
cd backend

# 의존성 설치
npm install

# 환경 변수 설정
cp .env.example .env
# .env 파일에서 NANOVANA_API_KEY 설정

# 개발 서버 실행
npm run start:dev
```

Backend는 http://localhost:4000 에서 실행됩니다.

### 2. Frontend 설정

```bash
cd frontend

# 의존성 설치
npm install

# 환경 변수 설정
cp .env.example .env

# 개발 서버 실행
npm start
```

Frontend는 http://localhost:3000 에서 실행됩니다.

### 3. Python Service 설정 (선택사항)

```bash
cd python-service

# 가상환경 생성
python -m venv venv
source venv/bin/activate  # Windows: venv\Scripts\activate

# 의존성 설치
pip install -r requirements.txt

# 서버 실행
python app.py
```

Python 서비스는 http://localhost:5000 에서 실행됩니다.

## API 엔드포인트

### Backend API

#### POST /api/fitting/virtual-try-on
가상 피팅 요청

**Request (multipart/form-data):**
- `images[person]`: 사람 사진
- `images[outer]`: 아우터 사진
- `images[top]`: 상의 사진
- `images[bottom]`: 하의 사진
- `images[shoes]`: 신발 사진

**Response:**
```json
{
  "success": true,
  "imageUrl": "https://...",
  "message": "가상 피팅이 완료되었습니다"
}
```

### Python Service API (선택사항)

#### POST /preprocess
이미지 전처리 (리사이징, 정규화)

#### POST /remove-background
배경 제거

#### POST /enhance
이미지 품질 향상

## 나노바나나 API 설정

1. 나노바나나 웹사이트에서 API 키 발급
2. Backend의 `.env` 파일에 API 키 설정:
   ```
   NANOVANA_API_KEY=your_api_key_here
   NANOVANA_API_URL=https://api.nanovana.com
   ```

## 프로젝트 구조

```
virtual-fitting-service/
├── backend/                # NestJS Backend
│   ├── src/
│   │   ├── fitting/       # 가상 피팅 모듈
│   │   ├── app.module.ts
│   │   └── main.ts
│   ├── package.json
│   └── tsconfig.json
│
├── frontend/              # React Frontend
│   ├── src/
│   │   ├── components/   # React 컴포넌트
│   │   ├── App.tsx
│   │   └── index.tsx
│   ├── public/
│   ├── package.json
│   └── tsconfig.json
│
└── python-service/        # Python 이미지 처리 서비스
    ├── app.py
    └── requirements.txt
```

## 주요 기능 설명

### 순차적 의류 합성
1. 기본 사람 사진에 상의 합성
2. 상의가 입혀진 이미지에 하의 합성
3. 하의까지 입혀진 이미지에 아우터 합성
4. 마지막으로 신발 합성

각 단계마다 나노바나나 API를 호출하여 자연스러운 합성 결과를 생성합니다.

### 이미지 전처리 (Python Service)
- 이미지 크기 조정 및 정규화
- 배경 제거 (선택사항)
- 이미지 품질 향상 (선택사항)

## 개발 참고사항

### CORS 설정
Backend에서 Frontend 도메인을 허용하도록 CORS가 설정되어 있습니다.

### 파일 업로드 제한
- 최대 5개의 이미지 파일
- 지원 포맷: JPEG, PNG, WEBP

### 타임아웃 설정
- Frontend: 120초 (2분)
- Backend API 호출: 60초

## 라이선스

MIT License

## 문의

문제가 발생하거나 개선 사항이 있다면 이슈를 등록해주세요.
