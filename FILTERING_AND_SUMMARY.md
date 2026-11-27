# 🎓 고등학생용 필터링 & Gemini 요약 기능

## 새로운 기능 개요

**v2.0.0** 에서 추가된 기능:
- ✅ 고등학생 수준에 맞는 콘텐츠 필터링
- ✅ Gemini AI를 사용한 자동 요약
- ✅ 과목별 관련성 필터링
- ✅ 신뢰할 수 있는 교육 사이트만 표시

## 📚 사용 방법

### 기본 사용법

```bash
GET /search/filtered?query=검색어&school=학년&subject=과목
```

### 파라미터

| 파라미터 | 타입 | 설명 | 예제 |
|---------|------|------|------|
| `query` | string | 검색할 주제 (필수) | `뉴스`, `수학 미분` |
| `school` | string | 학년 (기본값: 고등학생) | `1학년`, `2학년`, `3학년` |
| `subject` | string | 과목 (선택) | `수학`, `영어`, `국어`, `과학`, `사회`, `역사` |
| `size` | number | 결과 개수 (기본값: 10, 최대: 50) | `5`, `20` |
| `page` | number | 페이지 번호 (기본값: 1) | `1`, `2` |

## 🔍 사용 예제

### 예제 1: 수학 뉴스 검색
```bash
curl "http://localhost:3000/search/filtered?query=뉴스&school=고등학생&subject=수학"
```

### 예제 2: 영어 관련 검색 (5개 결과)
```bash
curl "http://localhost:3000/search/filtered?query=grammar&school=1학년&subject=영어&size=5"
```

### 예제 3: 역사 관련 검색
```bash
curl "http://localhost:3000/search/filtered?query=근대사&school=3학년&subject=역사"
```

### JavaScript/Fetch API
```javascript
async function searchForHighSchool(query, subject = '수학', school = '고등학생') {
  const params = new URLSearchParams({
    query,
    school,
    subject,
    size: 5
  });

  const response = await fetch(
    `http://localhost:3000/search/filtered?${params}`
  );
  const data = await response.json();

  console.log(`검색어: ${data.query}`);
  console.log(`과목: ${data.subject}`);
  console.log(`필터링된 결과: ${data.count}개\n`);

  data.results.forEach((item, index) => {
    console.log(`${index + 1}. ${item.title}`);
    console.log(`   요약: ${item.summary}`);
    console.log(`   링크: ${item.link}\n`);
  });
}

// 사용
searchForHighSchool('뉴스', '수학');
```

### Python
```python
import requests

def search_for_high_school(query, subject='수학', school='고등학생', size=5):
    params = {
        'query': query,
        'school': school,
        'subject': subject,
        'size': size
    }

    response = requests.get(
        'http://localhost:3000/search/filtered',
        params=params
    )
    data = response.json()

    print(f"검색어: {data['query']}")
    print(f"과목: {data['subject']}")
    print(f"필터링된 결과: {data['count']}개\n")

    for i, item in enumerate(data['results'], 1):
        print(f"{i}. {item['title']}")
        print(f"   요약: {item['summary']}")
        print(f"   링크: {item['link']}\n")

# 사용
search_for_high_school('뉴스', '수학')
```

## 📊 응답 형식

### 성공 응답 (200)
```json
{
  "query": "뉴스",
  "school": "고등학생",
  "subject": "수학",
  "page": 1,
  "pageSize": 10,
  "count": 5,
  "original_total_count": 1234567,
  "is_filtered": true,
  "results": [
    {
      "title": "웹 페이지 제목",
      "link": "https://example.com",
      "description": "원본 설명 텍스트",
      "summary": "Gemini AI가 생성한 고등학생 수준의 요약",
      "gemini_error": null,
      "datetime": "2026-11-28T12:00:00.000+09:00"
    }
  ],
  "info": "고등학생 수준에 맞는 수학 콘텐츠만 필터링되었습니다"
}
```

### 에러 응답 (400/401/500)
```json
{
  "error": "에러 메시지",
  "message": "상세 설명"
}
```

## 🔧 필터링 규칙

### 1️⃣ 신뢰할 수 있는 도메인
다음 사이트들의 콘텐츠만 표시됩니다:
- 📺 YouTube
- 📖 Wikipedia / Namu Wiki
- 🏫 Khan Academy
- 🎓 edX, Coursera
- 📰 Naver, Tistory
- 🧮 GitHub Pages

### 2️⃣ 성인/부적절한 콘텐츠 제외
다음 키워드가 포함된 콘텐츠는 자동으로 제외됩니다:
- `adult`, `야동`, `19`, `성인`, `도박`
- `alcohol`, `술`, `담배`, `nude`, `xxx`, `porn`

### 3️⃣ 과목 관련성 필터링
선택한 과목의 주요 키워드만 포함된 콘텐츠를 표시합니다.

**과목별 주요 키워드:**

| 과목 | 키워드 |
|------|--------|
| **수학** | 수학, 산수, 미적분, 확률, 통계, 방정식, 함수 |
| **영어** | 영어, 문법, grammar, 단어, 발음 |
| **국어** | 국어, 문학, 문법, 작문, 독해 |
| **과학** | 과학, 물리, 화학, 생물, 지구 |
| **역사** | 역사, 사건, 인물, 왕조, 전쟁 |
| **사회** | 사회, 지리, 정치, 경제, 문화 |

## 🤖 Gemini AI 요약 기능

### 요약의 특징
1. **고등학생 수준의 언어** - 복잡한 용어는 쉽게 설명
2. **간결한 형식** - 100-150 단어로 요약
3. **핵심 개념 정리** - 중요한 내용만 선별
4. **이해하기 쉬운 구성** - 단계별 설명

### 요약이 필요한 이유
원본 텍스트는 긴 HTML 태그와 광고 텍스트가 섞여 있을 수 있습니다.
Gemini AI는 이를 정제하고 고등학생이 이해하기 쉬운 형태로 변환합니다.

## ⚙️ 필요한 환경 변수 설정

### Gemini API 키 얻기

1. [Google AI Studio](https://makersuite.google.com/app/apikey)에 접속
2. "Create API Key" 클릭
3. 키 복사

### .env 파일에 추가
```
GEMINI_API_KEY=your_gemini_api_key_here
```

### Vercel에 환경 변수 추가
```
GEMINI_API_KEY=your_gemini_api_key_here
```

## 📈 성능 고려사항

⚠️ **주의:**
- 각 결과마다 Gemini API 호출이 발생합니다
- 10개 결과 = 10번의 API 호출
- Gemini API에는 사용 제한(rate limit)이 있습니다
- 무료 플랜은 분당 60요청 제한

**최적화 팁:**
```bash
# 결과 개수를 줄여서 사용
curl "http://localhost:3000/search/filtered?query=수학&size=3"
```

## 🔀 기존 엔드포인트와의 차이

### `/search` (기존)
- 모든 웹 검색 결과 반환
- 필터링 없음
- 요약 없음
- 빠른 응답

### `/search/filtered` (새로운)
- 고등학생 수준만 필터링
- 과목별 관련성 필터링
- Gemini AI 요약 포함
- 느린 응답 (API 호출로 인해)

## 🚀 배포 시 주의사항

### Vercel 배포
```json
// vercel.json
{
  "env": {
    "KAKAO_API_KEY": "@kakao_api_key",
    "GEMINI_API_KEY": "@gemini_api_key"
  }
}
```

### GitHub에 커밋 전
- `.env` 파일을 `.gitignore`에 추가 (이미 설정됨)
- API 키를 절대 소스 코드에 포함시키지 않기

## ❓ FAQ

### Q: Gemini API 키 없이 사용할 수 있나요?
**A:** 네, 가능합니다. API 키가 없으면 원본 description이 반환됩니다.

### Q: 요약이 항상 정확한가요?
**A:** Gemini는 AI 모델이므로 100% 정확하지 않을 수 있습니다. 중요한 정보는 원본 링크에서 확인하세요.

### Q: 과목을 여러 개 선택할 수 있나요?
**A:** 현재는 과목 1개만 지원합니다. 향후 업데이트에서 여러 과목 지원 예정입니다.

### Q: 응답이 너무 느려요
**A:** Gemini AI 요약이 추가되어 응답 시간이 증가합니다. 결과 개수(`size`)를 줄여보세요.

## 📚 관련 문서

- [README.md](./README.md) - 기본 API 문서
- [DEPLOYMENT.md](./DEPLOYMENT.md) - Vercel 배포 가이드
- [Google Generative AI 문서](https://ai.google.dev/)
- [Kakao Developers API](https://developers.kakao.com/docs)
