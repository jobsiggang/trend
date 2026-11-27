# 🤖 Gemini API 키 얻기

## 단계별 가이드

### 1단계: Google AI Studio 접속
1. [https://makersuite.google.com/app/apikey](https://makersuite.google.com/app/apikey)로 이동
2. Google 계정으로 로그인

### 2단계: API 키 생성
1. **"Create API Key"** 클릭
2. 다이얼로그에서 **"Create API key in new project"** 선택
3. 자동으로 프로젝트가 생성되고 API 키가 발급됨

### 3단계: API 키 복사
```
AIzaSyD...  (긴 문자열)
```

### 4단계: .env 파일에 추가
```bash
# .env 파일
GEMINI_API_KEY=AIzaSyD...복사한_키...
```

### 5단계: 로컬에서 테스트
```bash
npm start
```

## ✅ 무료 플랜 한계

| 항목 | 한계 |
|------|------|
| 월별 요청 | 무제한 |
| 분당 요청 | 60개 (Rate Limit) |
| 동시 요청 | 1개 |
| 텍스트 입력 크기 | 최대 32,768 토큰 |

## 🚀 Vercel 배포 시 설정

### 환경 변수 추가
1. Vercel 대시보드 → 프로젝트 선택
2. **Settings** → **Environment Variables**
3. 아래 변수 추가:

```
Key: GEMINI_API_KEY
Value: AIzaSyD...복사한_키...
```

4. **Save** 클릭
5. **Redeploy** 클릭

## 🧪 API 키 테스트

### 로컬에서 테스트
```bash
# 서버 시작
npm start

# 다른 터미널에서 테스트
curl "http://localhost:3000/search/filtered?query=수학&subject=수학&size=1"
```

응답에서 `summary` 필드가 있으면 성공입니다.

### 오류 처리
응답의 `gemini_error` 필드에 오류가 있으면:
- API 키 확인
- 환경 변수 재로드 (서버 재시작)
- Gemini API 사용량 확인

## 📊 사용량 모니터링

### Google AI Studio에서 확인
1. [https://makersuite.google.com/](https://makersuite.google.com/)로 이동
2. 프로젝트 선택
3. **API Keys** 메뉴에서 사용량 확인

### 사용량 초과 시
- 무료 플랜은 월별 무제한이지만 분당 60개 요청 제한
- 대량 요청이 필요하면 유료 플랜으로 업그레이드

## 🔒 보안 주의사항

⚠️ **API 키 노출 주의:**
- `.env` 파일을 `.gitignore`에 추가 (이미 설정됨)
- GitHub에 절대 푸시하지 않기
- Vercel의 Environment Variables만 사용

✅ **안전한 관리:**
- 로컬 개발: `.env` 파일
- Vercel 배포: Vercel 환경 변수
- 프로덕션: API 키 로테이션 주기적으로

## 💡 더 알아보기

- [Google AI Studio](https://makersuite.google.com/)
- [Gemini API 문서](https://ai.google.dev/)
- [Rate Limiting 정보](https://ai.google.dev/guide/safety_governance)
