const express = require('express');
const cors = require('cors');
const axios = require('axios');
const path = require('path');
const { GoogleGenerativeAI } = require('@google/generative-ai');
require('dotenv').config();

const app = express();

const KAKAO_API_KEY = process.env.KAKAO_API_KEY;
const GEMINI_API_KEY = process.env.GEMINI_API_KEY;

const genAI = GEMINI_API_KEY ? new GoogleGenerativeAI(GEMINI_API_KEY) : null;

app.use(cors());
app.use(express.json());
// 정적 파일 서빙 (HTML, CSS, JS)
// Vercel에서는 프로젝트 루트에 public 폴더 사용
app.use(express.static(path.join(__dirname, 'public')));

// 유해 도메인 및 금칙어 1차 필터링
const BANNED_TERMS = [
  'adult', 'porn', 'xxx', '19금', '성인', 'nsfw', 'dating',
  'casino', '카지노', 'gambling', '도박', 'alcohol', '술', '담배', 'escort', '야동',
];

function passesBasicSafetyFilter(url, title, description) {
  const target = `${url} ${title} ${description}`.toLowerCase();
  return !BANNED_TERMS.some((term) => target.includes(term));
}

function stripHtml(text = '') {
  return text.replace(/<[^>]*>/g, '').trim();
}

/**
 * Gemini 단일 호출:
 * 1) 다음(Kakao) 검색 결과 전체에서 중복 없는 핵심 키워드 10개 이상 추출
 * 2) 각 검색 결과가 학생에게 적합한 교육/학습 콘텐츠인지 판별
 */
async function analyzeResultsForStudents(documents) {
  if (!genAI) {
    throw new Error('GEMINI_API_KEY가 설정되지 않았습니다.');
  }

  const model = genAI.getGenerativeModel({
    model: 'gemini-2.5-flash',
    generationConfig: {
      responseMimeType: 'application/json',
    },
  });

  const formattedDocs = documents.map((doc, index) => ({
    index,
    title: stripHtml(doc.title),
    description: stripHtml(doc.contents),
    url: doc.url,
  }));

  const prompt = `당신은 한국 초·중·고 학생을 위한 교육 콘텐츠 큐레이터이자 핵심 키워드 분석기입니다.
아래는 다음(Kakao) 웹 검색 API로 수집된 검색 결과 목록입니다.

[검색 결과 데이터]
${JSON.stringify(formattedDocs, null, 2)}

[수행 작업]
1. **학생 적합성 판별 (전체 문서 대상)**:
   - 각 문서(index 기준)가 한국 학생이 열람하고 학습하기에 안전한지 엄격히 판단하세요.
   - 성인/선정성, 도박, 음주·흡연, 폭력·혐오, 불법 사이트, 허위·미신 정보, 광고성 스팸은 반드시 \`appropriate: false\`로 분류하세요.

2. **핵심 키워드 추출 (적합 판정된 문서 종합)**:
   - \`appropriate: true\`로 판정된 문서들의 제목과 본문 내용을 종합하여 **가장 핵심적인 키워드만 중복 없이 최소 10개 이상(10~15개)** 추출하세요.
   - 조사, 어미, 단순 불용어(예: "있다", "대한", "방법", "소개", "뉴스")는 제외하고 명사 및 핵심 개념어 중심으로 뽑으세요.
   - 의미가 겹치거나 표기만 다른 동의어/유사어는 하나로 통합하여 중복이 절대 없도록 하세요.

[출력 JSON 형식]
{
  "keywords": ["핵심키워드1", "핵심키워드2", "... (최소 10개 이상, 중복 없음)"],
  "evaluations": [
    {
      "index": 0,
      "appropriate": true,
      "reason": "판단 사유 한 줄 요약"
    }
  ]
}`;

  const result = await model.generateContent(prompt);
  const parsed = JSON.parse(result.response.text());

  // 중복 최종 제거 및 정제
  const uniqueKeywords = Array.from(
    new Set((parsed.keywords || []).map((k) => String(k).trim()).filter(Boolean))
  );

  const appropriateMap = new Map(
    (parsed.evaluations || []).map((ev) => [ev.index, ev])
  );

  const safeResults = formattedDocs
    .filter((_, idx) => appropriateMap.get(idx)?.appropriate === true)
    .map((doc) => ({
      title: doc.title,
      link: doc.url,
      description: doc.description,
      datetime: documents[doc.index].datetime,
    }));

  return {
    keywords: uniqueKeywords,
    results: safeResults,
  };
}

/**
 * 통합 검색 핸들러 (/search 및 /search/keywords 공용)
 */
async function handleStudentSearch(req, res) {
  try {
    const { query, size = 10, page = 1, sort = 'accuracy' } = req.query;

    if (!query || !String(query).trim()) {
      return res.status(400).json({ error: 'query 파라미터가 필요합니다.' });
    }

    if (!KAKAO_API_KEY || !GEMINI_API_KEY) {
      return res.status(500).json({ error: 'KAKAO_API_KEY 또는 GEMINI_API_KEY가 설정되지 않았습니다.' });
    }

    const pageNum = Math.max(1, Math.min(50, parseInt(page, 10) || 1));
    const pageSize = Math.max(1, Math.min(30, parseInt(size, 10) || 10));

    // 1. 다음(Kakao) 웹 검색 API 호출 (필터링 탈락분을 고려해 여유 있게 조회)
    const kakaoRes = await axios.get('https://dapi.kakao.com/v2/search/web', {
      params: {
        query: String(query).trim(),
        size: Math.min(30, pageSize * 2),
        page: pageNum,
        sort,
      },
      headers: {
        Authorization: `KakaoAK ${KAKAO_API_KEY}`,
      },
    });

    const rawDocs = kakaoRes.data.documents || [];

    // 2. 1차 유해 키워드/도메인 필터링
    const preFilteredDocs = rawDocs.filter((doc) =>
      passesBasicSafetyFilter(doc.url, doc.title, doc.contents)
    );

    if (preFilteredDocs.length === 0) {
      return res.json({
        query,
        count: 0,
        keywords: [],
        results: [],
      });
    }

    // 3. Gemini로 학생 적합성 필터링 + 중복 없는 핵심 키워드 10개 이상 추출
    const { keywords, results } = await analyzeResultsForStudents(preFilteredDocs);
    const finalResults = results.slice(0, pageSize);

    return res.json({
      query,
      page: pageNum,
      count: finalResults.length,
      keywords, // 중복 없는 핵심 키워드 10개 이상
      results: finalResults, // 학생 적합성 검증을 통과한 검색 결과
    });
  } catch (error) {
    console.error('검색 처리 오류:', error.message);

    if (error.response?.status === 401) {
      return res.status(401).json({ error: 'Kakao API 인증 실패: 유효하지 않은 키입니다.' });
    }

    return res.status(500).json({
      error: '검색 및 분석 중 오류가 발생했습니다.',
      message: error.message,
    });
  }
}

// 프론트엔드 호환을 위해 두 경로 모두 동일한 학생 안전 + 키워드 추출 핸들러 연결
app.get('/search', handleStudentSearch);
app.get('/search/keywords', handleStudentSearch);

app.get('/health', (req, res) => {
  res.json({
    status: 'OK',
    kakao_configured: !!KAKAO_API_KEY,
    gemini_configured: !!GEMINI_API_KEY,
  });
});

// API 엔드포인트 정보
app.get('/api', (req, res) => {
  res.json({
    message: '학생 안전 검색 & 핵심 키워드 추출 API',
    endpoints: {
      search: 'GET /search?query=검색어&size=10&page=1',
      search_keywords: 'GET /search/keywords?query=검색어&size=10&page=1',
      health: 'GET /health',
    },
  });
});

// 루트 경로에서는 index.html 제공 (SPA)
app.get('/', (req, res) => {
  res.sendFile(path.join(__dirname, 'public', 'index.html'));
});

const PORT = process.env.PORT || 3000;

if (process.env.VERCEL) {
  module.exports = app;
} else {
  app.listen(PORT, () => {
    console.log(`🚀 서버 실행 중: http://localhost:${PORT}`);
  });
}