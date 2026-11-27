# 🔑 Gemini 키워드 추출 기능

## 새로운 엔드포인트

### `/search/keywords` - 핵심 키워드 추출 검색

웹페이지에서 Gemini AI를 사용하여 **핵심 용어들만 추출**하고 반환합니다. 웹 링크 대신 개념 중심으로 결과를 제시합니다.

## 사용 방법

```bash
GET /search/keywords?query=검색어&school=고등학생&subject=수학&size=5
```

### 파라미터

| 파라미터 | 타입 | 필수 | 설명 | 예제 |
|---------|------|------|------|------|
| `query` | string | ✅ | 검색할 주제 | `미분`, `원소`, `일제강점기` |
| `school` | string | ❌ | 학년 (기본값: 고등학생) | `1학년`, `2학년`, `3학년` |
| `subject` | string | ❌ | 과목 | `수학`, `과학`, `영어`, `국어`, `역사`, `사회` |
| `size` | number | ❌ | 결과 개수 (기본값: 10, 최대: 50) | `5`, `10` |
| `page` | number | ❌ | 페이지 번호 (기본값: 1) | `1`, `2` |

## 사용 예제

### 예제 1: 수학 미분 키워드 추출
```bash
curl "http://localhost:3000/search/keywords?query=미분&subject=수학&size=5"
```

### 예제 2: 과학 원소 관련 키워드
```bash
curl "http://localhost:3000/search/keywords?query=화학원소&school=2학년&subject=과학"
```

### 예제 3: 역사 일제강점기
```bash
curl "http://localhost:3000/search/keywords?query=일제강점기&subject=역사&size=3"
```

### JavaScript/Fetch API
```javascript
async function searchKeywords(query, subject = '수학', size = 5) {
  const params = new URLSearchParams({
    query,
    subject,
    size,
    school: '고등학생'
  });

  const response = await fetch(
    `http://localhost:3000/search/keywords?${params}`
  );
  const data = await response.json();

  console.log(`검색어: ${data.query}`);
  console.log(`과목: ${data.subject}`);
  console.log(`필터링된 결과: ${data.count}개\n`);

  data.results.forEach((item, index) => {
    console.log(`${index + 1}. ${item.title}`);
    console.log(`   📚 카테고리: ${item.category}`);
    console.log(`   📊 난이도: ${item.difficulty}`);
    console.log(`   🔑 키워드: ${item.keywords.join(', ')}`);
    console.log(`   ⭐ 신뢰도: ${item.trustScore}/100\n`);
  });
}

// 사용
searchKeywords('미분', '수학', 5);
```

### Python
```python
import requests

def search_keywords(query, subject='수학', size=5, school='고등학생'):
    params = {
        'query': query,
        'subject': subject,
        'size': size,
        'school': school
    }

    response = requests.get(
        'http://localhost:3000/search/keywords',
        params=params
    )
    data = response.json()

    print(f"검색어: {data['query']}")
    print(f"과목: {data['subject']}")
    print(f"필터링된 결과: {data['count']}개\n")

    for i, item in enumerate(data['results'], 1):
        print(f"{i}. {item['title']}")
        print(f"   📚 카테고리: {item['category']}")
        print(f"   📊 난이도: {item['difficulty']}")
        print(f"   🔑 키워드: {', '.join(item['keywords'])}")
        print(f"   ⭐ 신뢰도: {item['trustScore']}/100\n")

# 사용
search_keywords('미분', '수학', 5)
```

## 응답 형식

### 성공 응답 (200)
```json
{
  "query": "미분",
  "school": "고등학생",
  "subject": "수학",
  "page": 1,
  "pageSize": 5,
  "count": 5,
  "original_count": 1234567,
  "filtered_count": 5,
  "is_filtered": true,
  "results": [
    {
      "title": "웹페이지 제목",
      "link": "https://example.com",
      "description": "페이지 내용 미리보기...",
      "keywords": [
        "미분",
        "도함수 (derivative)",
        "극한 (limit)",
        "연속성 (continuity)",
        "접선의 기울기",
        "변화율",
        "미분계수",
        "미적분학의 기본정리"
      ],
      "category": "고등수학",
      "difficulty": "medium",
      "trustScore": 85,
      "extract_error": null,
      "datetime": "2026-11-28T12:00:00.000+09:00"
    }
  ],
  "info": "부적절한 콘텐츠를 제거하고 각 페이지에서 핵심 키워드를 추출했습니다."
}
```

## 응답 필드 설명

| 필드 | 설명 |
|-----|------|
| `title` | 웹페이지 제목 |
| `link` | 웹페이지 URL |
| `description` | 페이지 내용 미리보기 (300자) |
| `keywords` | 추출된 핵심 용어 배열 |
| `category` | Gemini가 판단한 주제 카테고리 |
| `difficulty` | 고등학생 수준의 난이도 (easy/medium/hard) |
| `trustScore` | 콘텐츠 신뢰도 점수 (0-100) |
| `extract_error` | 키워드 추출 중 오류 여부 |

## 주요 기능

### 1️⃣ 자동 필터링
- ✅ 신뢰할 수 있는 교육 사이트만 선별
- ✅ 부적절한 성인 콘텐츠 제거
- ✅ 과목 관련성 필터링
- ✅ Gemini AI 적절성 판단

### 2️⃣ 키워드 추출
- ✅ 각 웹페이지에서 10-15개의 핵심 용어 추출
- ✅ 한글/영글 병기 (예: 도함수 (derivative))
- ✅ 중복 제거 및 가중치 조정
- ✅ 과목별 전문용어 우선순위

### 3️⃣ 난이도 평가
- 📊 **easy**: 기초 개념 중심
- 📊 **medium**: 표준 고등학생 수준
- 📊 **hard**: 심화 학습 내용

### 4️⃣ 신뢰도 점수
- ⭐ 90-100: 정부/교육 기관
- ⭐ 70-90: 대학/교육 전문 사이트
- ⭐ 50-70: 블로그/개인 사이트
- ⭐ 30-50: 기타 사이트

## 사용 사례

### 📚 학습 준비
```bash
# 시험을 준비하면서 주요 개념 정리
curl "http://localhost:3000/search/keywords?query=삼각함수&subject=수학&size=3"
```

### 📖 보충학습
```bash
# 어려운 개념에 대한 여러 관점의 설명과 용어 학습
curl "http://localhost:3000/search/keywords?query=상대성이론&subject=과학&size=5"
```

### 📝 에세이 작성
```bash
# 역사 에세이 작성 시 주요 개념과 용어 수집
curl "http://localhost:3000/search/keywords?query=산업혁명&subject=역사&size=5"
```

## 🚀 성능 고려사항

⚠️ **API 호출 빈도:**
- 각 웹페이지마다 Gemini API 호출 발생
- 5개 결과 = 5번의 API 호출
- Gemini 무료 플랜: 분당 60요청 제한

**최적화:**
```bash
# 한두 개의 가장 관련성 높은 결과만 추출
curl "http://localhost:3000/search/keywords?query=검색어&size=1"
```

## 🔄 기존 엔드포인트와의 차이

| 기능 | `/search` | `/search/keywords` |
|------|-----------|------------------|
| 필터링 | ❌ | ✅ |
| 웹 링크 반환 | ✅ | ✅ |
| 키워드 추출 | ❌ | ✅ |
| 난이도 평가 | ❌ | ✅ |
| 신뢰도 점수 | ❌ | ✅ |
| 카테고리 분류 | ❌ | ✅ |
| 응답 속도 | 빠름 | 느림 (AI 처리) |

## ❓ FAQ

### Q: 키워드만 필요하고 웹 링크는 필요 없는데?
**A:** 응답에서 `results[].keywords` 필드만 사용하세요. 링크는 참고용입니다.

### Q: 추출된 키워드가 너무 적어요
**A:** `size` 파라미터를 증가시키거나, 다시 검색해보세요.

### Q: 특정 과목의 키워드만 추출되나요?
**A:** 네, `subject` 파라미터를 지정하면 해당 과목 관련 키워드만 추출됩니다.

### Q: 한글/영문 혼합은 왜 하나요?
**A:** 고등학생이 영문 과학 문헌도 접하기 때문에 양쪽 모두 중요합니다.

### Q: 난이도는 어떻게 판정하나요?
**A:** Gemini AI가 콘텐츠의 복잡도와 고등학생 커리큘럼을 비교하여 판정합니다.

## 📚 관련 문서

- [README.md](./README.md) - 기본 API 문서
- [FILTERING_AND_SUMMARY.md](./FILTERING_AND_SUMMARY.md) - 필터링 기능 설명
- [GEMINI_SETUP.md](./GEMINI_SETUP.md) - Gemini API 설정
- [Google Generative AI Docs](https://ai.google.dev/)
