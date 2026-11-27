# Kakao 웹 검색 API Backend

Kakao Developers API를 이용하여 주제를 검색하고 결과를 링크로 반환하는 Node.js Express 백엔드 서버입니다.

## 기능

- ✅ Kakao 웹 검색 API를 통한 웹 검색
- ✅ 주제별 검색 결과 반환 (제목, 링크, 설명, 작성 날짜)
- ✅ 페이지네이션 지원
- ✅ 정렬 옵션 (최신순, 정확도순)
- ✅ 에러 핸들링 및 검증
- ✅ 환경 변수를 통한 보안 설정

## 설치 및 실행

### 1. 의존성 설치
```bash
npm install
```

### 2. 환경 변수 설정
`.env` 파일에 Kakao API 키를 설정합니다:
```
KAKAO_API_KEY=your_kakao_api_key_here
PORT=3000
```

**Kakao API 키 얻기:**
- [Kakao Developers](https://developers.kakao.com/)에 가입
- 애플리케이션 생성
- REST API 키 복사

### 3. 서버 실행
```bash
npm start
```

서버가 `http://localhost:3000`에서 실행됩니다.

## API Endpoint

### 1. 웹 검색 (GET)
```
GET /search?query={검색어}&size={결과개수}&page={페이지}&sort={정렬방식}
```

**쿼리 파라미터:**
- `query` (필수): 검색할 주제
- `size` (선택): 한 페이지당 결과 개수 (기본값: 10, 최대: 50)
- `page` (선택): 페이지 번호 (기본값: 1, 최대: 50)
- `sort` (선택): 정렬 방식
  - `accuracy`: 정확도순 (기본값)
  - `recency`: 최신순

**예제:**
```bash
# 기본 검색
curl "http://localhost:3000/search?query=제주%20여행"

# 최신순으로 5개 결과
curl "http://localhost:3000/search?query=제주%20여행&size=5&sort=recency"

# 2번째 페이지, 20개 결과
curl "http://localhost:3000/search?query=제주%20여행&page=2&size=20"
```

**응답:**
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

**응답 필드:**
- `query`: 검색한 주제
- `page`: 현재 페이지 번호
- `pageSize`: 한 페이지당 결과 개수
- `count`: 현재 페이지의 결과 개수
- `totalCount`: 전체 검색 결과 개수
- `isEnd`: 마지막 페이지 여부
- `results`: 검색 결과 배열

### 2. 헬스 체크 (GET)
```
GET /health
```

**응답:**
```json
{
  "status": "OK"
}
```

## 사용 예제

### JavaScript/Fetch API
```javascript
async function searchWeb(query, options = {}) {
  const params = new URLSearchParams({
    query,
    size: options.size || 10,
    page: options.page || 1,
    sort: options.sort || 'accuracy'
  });
  
  const response = await fetch(`http://localhost:3000/search?${params}`);
  const data = await response.json();
  
  if (response.ok) {
    console.log(`총 ${data.totalCount}개 중 ${data.count}개 결과`);
    data.results.forEach(result => {
      console.log(`${result.title}\n링크: ${result.link}\n`);
    });
  } else {
    console.error(data.error);
  }
}

// 사용
searchWeb('제주 여행', { size: 5, sort: 'recency' });
```

### Python
```python
import requests

def search_web(query, size=10, page=1, sort='accuracy'):
    url = "http://localhost:3000/search"
    params = {
        "query": query,
        "size": size,
        "page": page,
        "sort": sort
    }
    
    response = requests.get(url, params=params)
    data = response.json()
    
    if response.status_code == 200:
        print(f"총 {data['totalCount']}개 중 {data['count']}개 결과")
        for result in data['results']:
            print(f"{result['title']}\n링크: {result['link']}\n")
    else:
        print(f"오류: {data['error']}")

# 사용
search_web('제주 여행', size=5, sort='recency')
```

### cURL
```bash
# 기본 검색
curl "http://localhost:3000/search?query=제주%20여행"

# JSON 포맷팅하여 출력
curl -s "http://localhost:3000/search?query=제주%20여행" | json_pp

# 최신순 정렬, 5개 결과
curl "http://localhost:3000/search?query=제주%20여행&size=5&sort=recency"
```

## 프로젝트 구조

```
.
├── server.js          # 메인 서버 파일
├── package.json       # 프로젝트 설정
├── package-lock.json  # 의존성 잠금 파일
├── .env              # 환경 변수 (로컬만 사용, git에 포함 안 함)
├── .gitignore        # Git 무시 목록
└── README.md         # 이 파일
```

## 에러 처리

| 상태 코드 | 설명 | 예제 응답 |
|---------|------|---------|
| 400 | query 파라미터가 없을 때 | `{"error": "query 파라미터가 필요합니다"}` |
| 401 | API 키가 유효하지 않을 때 | `{"error": "인증 실패: 유효하지 않은 API 키입니다"}` |
| 500 | 서버 오류 또는 API 호출 실패 | `{"error": "검색 중 오류가 발생했습니다", "message": "..."}` |

## 주의사항

### 보안
- ⚠️ `.env` 파일을 `.gitignore`에 추가하여 API 키를 노출하지 마세요
- 프로덕션 환경에서는 환경 변수를 안전하게 관리하세요
- 민감한 정보를 절대 소스 코드에 하드코딩하지 마세요

### API 사용 제한
- Kakao API는 월별 호출 제한이 있으니 [Kakao Developers](https://developers.kakao.com/)에서 확인하세요
- 무료 플랜은 일일 호출 제한이 있을 수 있습니다

### 환경 설정
- Node.js v14 이상이 필요합니다
- npm 또는 yarn을 사용하여 의존성을 관리합니다

## 의존성

| 패키지 | 버전 | 설명 |
|--------|------|------|
| express | 최신 | 웹 서버 프레임워크 |
| axios | 최신 | HTTP 클라이언트 |
| dotenv | 최신 | 환경 변수 관리 |

## 기여

이 프로젝트를 개선하고 싶다면 Pull Request를 보내주세요!

## 라이센스

ISC

