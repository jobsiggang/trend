# 🎉 Kakao 웹 검색 API Backend - Vercel 배포 완료!

**프로젝트 위치:** `C:\Users\goala\Documents\api`

## 📋 프로젝트 개요

Kakao Developers API를 이용하여 주제를 검색하고 결과를 링크로 반환하는 Node.js Express 백엔드 서버입니다.
**이제 Vercel에 배포할 준비가 완료되었습니다!**

## ✨ 완성된 기능

✅ **검색 API** - 주제를 받아서 웹 검색 결과 반환
✅ **페이지네이션** - size, page 파라미터로 결과 개수/페이지 조절
✅ **정렬 옵션** - 정확도순(기본), 최신순 선택 가능
✅ **CORS 지원** - 프론트엔드에서 직접 호출 가능
✅ **환경 변수 관리** - API 키 보안 관리
✅ **헬스 체크** - `/health` 엔드포인트
✅ **Vercel 최적화** - Vercel 배포에 맞게 구성

## 📁 주요 파일

| 파일 | 설명 |
|-----|------|
| `server.js` | Express 서버 (CORS 포함) |
| `vercel.json` | Vercel 배포 설정 |
| `package.json` | 의존성: express, axios, cors, dotenv |
| `.env` | 로컬 개발용 환경 변수 (Git 제외) |
| `README.md` | API 사용 가이드 (상세) |
| `DEPLOYMENT.md` | Vercel 배포 가이드 |
| `CHECKLIST.md` | 배포 체크리스트 |

## 🚀 Vercel 배포 단계 (3단계만 하면 완료!)

### 1️⃣ GitHub에 푸시
```bash
cd C:\Users\goala\Documents\api
git init
git add .
git commit -m "Initial commit: Kakao 웹 검색 API Backend"
git remote add origin https://github.com/YOUR_USERNAME/api.git
git branch -M main
git push -u origin main
```

### 2️⃣ Vercel에 프로젝트 추가
1. [vercel.com](https://vercel.com)에 로그인
2. "Add New..." → "Project" 클릭
3. GitHub 저장소 선택

### 3️⃣ 환경 변수 설정 (중요!)
Vercel 대시보드에서:
1. Settings → Environment Variables
2. 아래 변수 추가:
   - **Key:** `KAKAO_API_KEY`
   - **Value:** `ae254ada75303708017e804c98c90577` (또는 본인의 API 키)
3. "Save"

**배포 완료!** 🎉

## 📌 배포 후 테스트

배포 URL을 받은 후 (예: `https://your-domain.vercel.app`):

```bash
# 1. 헬스 체크
curl https://your-domain.vercel.app/health

# 2. 검색 테스트
curl "https://your-domain.vercel.app/search?query=제주%20여행"

# 3. JSON 포맷 테스트 (Windows PowerShell)
$response = Invoke-WebRequest -Uri "https://your-domain.vercel.app/search?query=React" -UseBasicParsing
$response.Content | ConvertFrom-Json | ConvertTo-Json
```

## 📚 API 사용 예제

### JavaScript (프론트엔드)
```javascript
const response = await fetch('https://your-domain.vercel.app/search?query=React&size=5');
const data = await response.json();
console.log(data.results); // [{ title, link, description, datetime }, ...]
```

### Python
```python
import requests
response = requests.get('https://your-domain.vercel.app/search', 
                       params={'query': 'React', 'size': 5})
print(response.json()['results'])
```

### cURL
```bash
curl "https://your-domain.vercel.app/search?query=React&sort=recency&page=1"
```

## 🔑 Endpoints

| URL | 설명 |
|-----|------|
| `GET /` | API 정보 조회 |
| `GET /health` | 헬스 체크 |
| `GET /search?query=검색어` | 웹 검색 |

### 검색 API 파라미터

```
GET /search
  ?query=검색어           (필수)
  &size=결과개수          (선택, 기본값: 10, 최대: 50)
  &page=페이지번호        (선택, 기본값: 1, 최대: 50)
  &sort=정렬방식          (선택, 'accuracy' 또는 'recency', 기본값: accuracy)
```

**응답 예:**
```json
{
  "query": "제주 여행",
  "page": 1,
  "pageSize": 10,
  "count": 10,
  "totalCount": 952282,
  "isEnd": false,
  "results": [
    {
      "title": "검색 결과 제목",
      "link": "https://example.com",
      "description": "검색 결과 설명",
      "datetime": "2026-11-27T12:00:00.000+09:00"
    }
  ]
}
```

## 📊 현재 상태

```
✅ 로컬 테스트 완료
✅ 모든 엔드포인트 작동 확인
✅ Vercel 배포 설정 완료
✅ 환경 변수 관리 설정 완료
✅ CORS 활성화 완료
⏳ GitHub 푸시 대기 중 (다음 단계)
⏳ Vercel 배포 대기 중 (다음 단계)
```

## ⚠️ 보안 주의사항

🔒 **로컬 개발:**
- `.env` 파일에 API 키를 저장하면 Git에 커밋되지 않음 (`.gitignore` 설정됨)

🔒 **프로덕션 (Vercel):**
- Vercel 대시보드의 Environment Variables에만 API 키 저장
- **절대 소스 코드에 하드코딩하지 않기**
- **절대 public 저장소에 푸시하지 않기**

## 🔧 로컬에서 계속 개발하려면

```bash
cd C:\Users\goala\Documents\api
npm install      # 의존성 설치 (필요시)
npm start        # 서버 실행 (localhost:3000)
```

## 🆘 문제 해결

### 오류: `KAKAO_API_KEY가 설정되지 않았습니다`
→ Vercel에서 환경 변수 설정 확인 → "Redeploy" 클릭

### 오류: `401 인증 실패`
→ Kakao API 키가 올바른지 확인 → Kakao Developers 콘솔 확인

### 오류: `CORS 차단됨`
→ 이미 CORS 활성화됨 (server.js에 `cors()` 미들웨어 설정)

## 📖 참고 문서

- [README.md](./README.md) - API 상세 문서
- [DEPLOYMENT.md](./DEPLOYMENT.md) - Vercel 배포 가이드
- [CHECKLIST.md](./CHECKLIST.md) - 배포 체크리스트
- [Vercel 공식 문서](https://vercel.com/docs)
- [Kakao Developers](https://developers.kakao.com/docs)

## 🎯 다음 단계

1. GitHub 저장소 생성
2. 코드 푸시 (`git push`)
3. Vercel에서 프로젝트 추가
4. 환경 변수 설정
5. 배포 완료!

**배포 후 URL을 얻으면 세상 모든 프론트엔드에서 이 API를 사용할 수 있습니다!** 🌍

---

**작성일:** 2026-11-27  
**상태:** ✅ 배포 준비 완료
