# 프로젝트 구조 및 배포 체크리스트

## 📁 최종 프로젝트 구조

```
api/
├── server.js              # Express 서버 메인 파일
├── package.json           # 프로젝트 설정 및 의존성
├── package-lock.json      # 의존성 버전 잠금
├── vercel.json            # Vercel 배포 설정
├── .env                   # 환경 변수 (로컬만 사용, Git에 포함 안 함)
├── .gitignore             # Git 무시 목록
├── README.md              # API 문서
├── DEPLOYMENT.md          # Vercel 배포 가이드
├── node_modules/          # 의존성 (Git에 포함 안 함)
└── CHECKLIST.md           # 이 파일
```

## ✅ Vercel 배포 체크리스트

### 준비 단계
- [ ] GitHub 계정 생성
- [ ] Vercel 계정 생성 (GitHub 로그인 권장)
- [ ] Kakao Developers에서 REST API 키 발급

### 코드 준비
- [x] Express 서버 구현 완료
- [x] CORS 설정 완료
- [x] 환경 변수 관리 (dotenv) 완료
- [x] vercel.json 설정 완료
- [x] .gitignore 작성 완료

### GitHub 준비
- [ ] 로컬 Git 저장소 초기화
  ```bash
  git init
  ```

- [ ] GitHub에 푸시
  ```bash
  git add .
  git commit -m "Initial commit: Kakao 웹 검색 API Backend"
  git remote add origin https://github.com/YOUR_USERNAME/api.git
  git branch -M main
  git push -u origin main
  ```

### Vercel 배포
- [ ] Vercel 대시보드에서 새 프로젝트 생성
- [ ] GitHub 저장소 선택
- [ ] 환경 변수 설정:
  - `KAKAO_API_KEY`: your_kakao_api_key_here
- [ ] 배포 대기 (자동 배포 시작)
- [ ] 배포 완료 확인

### 배포 후 검증
- [ ] 배포 URL 복사
- [ ] 헬스 체크 테스트:
  ```bash
  curl https://your-domain.vercel.app/health
  ```

- [ ] 검색 API 테스트:
  ```bash
  curl "https://your-domain.vercel.app/search?query=test"
  ```

## 📝 주요 Endpoints

| Endpoint | Method | 설명 | 예제 |
|----------|--------|------|------|
| `/` | GET | API 정보 | `GET /` |
| `/health` | GET | 헬스 체크 | `GET /health` |
| `/search` | GET | 웹 검색 | `GET /search?query=검색어&size=10&page=1&sort=accuracy` |

## 🔑 환경 변수

Vercel에 설정해야 할 환경 변수:

```
KAKAO_API_KEY=your_kakao_api_key_here
```

## 📦 의존성

| 패키지 | 버전 | 용도 |
|--------|------|------|
| express | 5.3.0 | 웹 서버 프레임워크 |
| axios | 1.21.1 | HTTP 클라이언트 |
| cors | 2.8.5 | CORS 지원 |
| dotenv | 18.0.10 | 환경 변수 관리 |

## 🚀 배포 후 작업

### 1. 커스텀 도메인 (선택사항)
```
Vercel Dashboard → Settings → Domains → Add Domain
```

### 2. 모니터링
```
Vercel Dashboard → Logs (실시간 로그)
Vercel Dashboard → Analytics (성능 분석)
```

### 3. 자동 배포 설정
- GitHub에 푸시 → 자동으로 Vercel 배포
- Pull Request 생성 → 프리뷰 배포 (자동)

## 🔒 보안 체크리스트

- [x] API 키를 환경 변수로 관리
- [x] .env 파일을 .gitignore에 추가
- [x] CORS 설정으로 프론트엔드 호출 허용
- [ ] Vercel에 환경 변수 추가 (배포 시 필요)
- [ ] API 키 접근 권한 확인 (Kakao Developers)
- [ ] 프로덕션 환경에서 HTTPS 사용 확인 (Vercel 자동)

## 🐛 트러블슈팅

### 문제: 403/401 오류
**해결책:**
1. Kakao API 키 확인
2. Vercel 환경 변수 확인
3. API 키가 웹 검색 API를 허용하는지 확인
4. Vercel 로그에서 오류 메시지 확인

### 문제: 환경 변수가 적용되지 않음
**해결책:**
1. Vercel에 환경 변수 추가 확인
2. "Redeploy" 버튼으로 재배포
3. 환경 변수명 오타 확인

### 문제: CORS 오류
**해결책:**
1. CORS 미들웨어 활성화 확인 (이미 설정됨)
2. 프론트엔드 요청 출처 확인
3. 필요시 특정 도메인만 허용하도록 수정

## 📚 참고 자료

- [Vercel 공식 문서](https://vercel.com/docs)
- [Express.js 가이드](https://expressjs.com/)
- [Kakao Developers API](https://developers.kakao.com/docs)
- [Node.js 배포 베스트 프랙티스](https://nodejs.org/en/docs/guides/nodejs-on-windows/)

## 🎉 완료!

모든 설정이 완료되었습니다. 이제 GitHub에 코드를 푸시하고 Vercel에 배포하면 됩니다!

```bash
# 최종 커밋 및 푸시
git add .
git commit -m "Add Vercel deployment configuration"
git push origin main
```

Vercel이 자동으로 배포를 시작할 것입니다. 🚀
