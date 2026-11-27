# Vercel 배포 가이드

이 가이드는 Kakao 웹 검색 API Backend를 Vercel에 배포하는 방법을 설명합니다.

## 사전 준비

1. **Kakao Developers 계정**
   - [Kakao Developers](https://developers.kakao.com/)에 가입
   - 애플리케이션 생성
   - REST API 키 복사

2. **GitHub 계정**
   - 코드를 GitHub에 푸시

3. **Vercel 계정**
   - [Vercel](https://vercel.com)에 가입 (GitHub으로 가입 권장)

## 배포 단계

### 1단계: GitHub에 푸시

```bash
# 로컬 git 저장소 초기화 (아직 하지 않은 경우)
git init
git add .
git commit -m "Initial commit"

# GitHub에 원격 저장소 생성 후
git remote add origin https://github.com/username/api.git
git branch -M main
git push -u origin main
```

### 2단계: Vercel에 연결

1. [Vercel](https://vercel.com)에 로그인
2. "Add New..." 클릭 → "Project" 선택
3. GitHub 저장소 선택
4. 프로젝트 설정 진행

### 3단계: 환경 변수 설정

Vercel 대시보드에서:

1. 프로젝트 선택
2. "Settings" → "Environment Variables" 클릭
3. 아래 환경 변수 추가:

```
KAKAO_API_KEY = your_kakao_api_key_here
```

### 4단계: 배포

환경 변수 설정 후 자동으로 배포가 시작됩니다.

배포가 완료되면 Vercel에서 제공하는 URL로 API에 접근할 수 있습니다.

## 배포 후 테스트

배포 URL을 받은 후 다음과 같이 테스트합니다:

```bash
# 헬스 체크
curl "https://your-vercel-domain.vercel.app/health"

# 검색 API
curl "https://your-vercel-domain.vercel.app/search?query=제주%20여행"

# 루트
curl "https://your-vercel-domain.vercel.app/"
```

## 프로덕션 환경에서의 주의사항

### 보안
- ⚠️ **절대 API 키를 소스 코드에 하드코딩하지 마세요**
- Vercel의 Environment Variables를 반드시 사용하세요
- `.env` 파일을 `.gitignore`에 추가하여 Git에 커밋되지 않도록 하세요

### CORS (Cross-Origin Resource Sharing)
프론트엔드에서 API를 호출할 경우 CORS 설정이 필요할 수 있습니다.

CORS를 활성화하려면 `server.js`에 다음을 추가합니다:

```javascript
const cors = require('cors');

// CORS 설정
app.use(cors());

// 또는 특정 도메인만 허용
app.use(cors({
  origin: ['https://your-frontend-domain.com'],
  credentials: true
}));
```

그리고 `package.json`에 `cors` 패키지를 추가합니다:
```bash
npm install cors
```

### API 레이트 제한
Kakao API는 월별 호출 제한이 있습니다. [Kakao Developers](https://developers.kakao.com/)에서 다음을 확인하세요:
- 일일 호출 제한
- 월별 호출 제한
- 현재 사용량

필요시 API 사용량 모니터링을 추가할 수 있습니다.

## 배포 후 모니터링

Vercel 대시보드에서:

1. **Logs** 탭에서 실시간 로그 확인
2. **Analytics** 탭에서 성능 모니터링
3. **Deployments** 탭에서 배포 이력 관리

## 트러블슈팅

### 환경 변수가 적용되지 않음
- Vercel 대시보드에서 환경 변수 추가 후 재배포 필요
- "Redeploy" 버튼 클릭

### API 호출 실패
- Kakao API 키 확인
- Vercel 로그에서 오류 메시지 확인
- API 호출 제한 확인

### 403/401 오류
- Kakao API 키가 유효한지 확인
- API 키가 웹 검색 API를 허용하는지 확인
- Kakao Developers 콘솔에서 애플리케이션 설정 확인

## 커스텀 도메인 연결

Vercel에서 커스텀 도메인을 연결하려면:

1. Vercel 프로젝트 → Settings → Domains
2. 도메인 추가
3. DNS 레코드 설정 (Vercel에서 제공하는 대로)

## 배포 자동화

GitHub에 푸시하면 자동으로 배포됩니다:
- `main` 브랜치 푸시 → 프로덕션 배포
- Pull Request 생성 → 프리뷰 배포

## 추가 리소스

- [Vercel 문서](https://vercel.com/docs)
- [Node.js 배포 가이드](https://vercel.com/docs/concepts/nodejs)
- [환경 변수 관리](https://vercel.com/docs/concepts/projects/environment-variables)
- [Kakao Developers API 문서](https://developers.kakao.com/docs)
