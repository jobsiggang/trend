const express = require('express');
const cors = require('cors');
const axios = require('axios');
const { GoogleGenerativeAI } = require('@google/generative-ai');
require('dotenv').config();

const app = express();

// API 키들
const KAKAO_API_KEY = process.env.KAKAO_API_KEY;
const GEMINI_API_KEY = process.env.GEMINI_API_KEY;

// Gemini 초기화
let genAI;
if (GEMINI_API_KEY) {
  genAI = new GoogleGenerativeAI(GEMINI_API_KEY);
}

// CORS 활성화
app.use(cors());
app.use(express.json());

// 고등학생 학년별 교과목
const HIGH_SCHOOL_SUBJECTS = {
  '1학년': ['국어', '수학', '영어', '사회', '과학', '기술가정', '체육', '음악', '미술'],
  '2학년': ['국어', '수학', '영어', '물리학', '화학', '생명과학', '지구과학', '사회', '역사'],
  '3학년': ['국어', '수학', '영어', '물리학', '화학', '생명과학', '지구과학', '사회', '역사'],
};

// 신뢰할 수 있는 교육 사이트 도메인
const TRUSTED_DOMAINS = [
  'naver.com', 'youtube.com', 'wikipedia.org', 'studycafe.co.kr',
  'ebs.co.kr', 'khanacademy.org', 'math.stackexchange.com',
  'wikipedia.org', 'britannica.com', 'kk.org', 'coursera.org',
  'edx.org', '나무위키', 'namu.wiki', 'github.io', 'tistory.com',
];

/**
 * URL 도메인에서 신뢰할 수 있는 교육 사이트인지 확인
 */
function isTrustedDomain(url) {
  try {
    const domain = new URL(url).hostname.toLowerCase();
    return TRUSTED_DOMAINS.some((trusted) => domain.includes(trusted));
  } catch {
    return false;
  }
}

/**
 * 고등학생 수준의 적절한 콘텐츠인지 필터링
 */
function isAppropriateForHighSchool(title, description, url) {
  const content = `${title} ${description}`.toLowerCase();

  // 제외할 키워드 (성인/부적절한 콘텐츠)
  const excludedKeywords = [
    'adult', '야동', '19', '성인', '도박', 'gambling',
    'alcohol', '술', '담배', 'nude', 'xxx', 'porn',
  ];

  const hasExcludedKeyword = excludedKeywords.some((keyword) =>
    content.includes(keyword.toLowerCase())
  );

  if (hasExcludedKeyword) return false;

  // 신뢰할 수 있는 도메인인지 확인
  return isTrustedDomain(url);
}

/**
 * 과목 관련 콘텐츠인지 확인
 */
function isRelevantToSubject(title, description, subject) {
  if (!subject) return true;

  const content = `${title} ${description}`.toLowerCase();
  const subjectLower = subject.toLowerCase();

  // 과목별 주요 키워드
  const subjectKeywords = {
    수학: [
      '수학', '산수', '미적분', '확률', '통계', '방정식', '함수',
      'math', 'calculus', 'algebra', 'geometry', 'trigonometry',
    ],
    영어: [
      '영어', '문법', 'grammar', 'english', '단어', 'vocabulary',
      'reading', 'writing', '발음', 'pronunciation',
    ],
    국어: [
      '국어', '한국어', '문학', '문법', 'korean', '작문', '독해',
      '문장', '문단',
    ],
    과학: [
      '과학', '물리', '화학', '생물', '지구', 'science', 'physics',
      'chemistry', 'biology', 'geology',
    ],
    역사: [
      '역사', 'history', '사건', '인물', '왕조', '전쟁', '문명',
      '고대', '중세', '근현대',
    ],
    사회: [
      '사회', '지리', '지구', '정치', '경제', 'social', 'politics',
      'economics', '문화', '민족',
    ],
  };

  const keywords = subjectKeywords[subject] || [];
  return keywords.some((keyword) => content.includes(keyword));
}

/**
 * 콘텐츠를 Gemini API로 요약
 */
async function summarizeWithGemini(title, description, subject, school) {
  if (!genAI || !GEMINI_API_KEY) {
    return { summary: description, error: 'Gemini API not configured' };
  }

  try {
    const model = genAI.getGenerativeModel({ model: 'gemini-pro' });

    const prompt = `다음 웹 문서를 고등학교 ${school} 학생이 이해할 수 있도록 요약해주세요:

제목: ${title}
내용: ${description}
과목: ${subject || '일반'}

**요구사항:**
1. 복잡한 용어는 쉽게 설명
2. 100-150 단어로 간결하게
3. 고등학생 눈높이에 맞추기
4. 핵심 개념 정리

요약:`;

    const result = await model.generateContent(prompt);
    const response = await result.response;
    const summary = response.text();

    return { summary, error: null };
  } catch (error) {
    console.error('Gemini 요약 오류:', error.message);
    return { summary: description, error: error.message };
  }
}

/**
 * 고등학생용 필터링 & 요약 검색 엔드포인트
 * GET /search/filtered?query=검색어&school=고등학생&subject=수학
 */
app.get('/search/filtered', async (req, res) => {
  try {
    const { query, school = '고등학생', subject, size = 10, page = 1 } = req.query;

    if (!query) {
      return res.status(400).json({
        error: 'query 파라미터가 필요합니다',
      });
    }

    if (!KAKAO_API_KEY) {
      return res.status(500).json({
        error: 'API 키가 설정되지 않았습니다',
      });
    }

    // 파라미터 검증
    const pageNum = Math.max(1, Math.min(50, parseInt(page) || 1));
    const pageSize = Math.max(1, Math.min(50, parseInt(size) || 10));

    // Kakao 웹 검색 API 호출
    const response = await axios.get('https://dapi.kakao.com/v2/search/web', {
      params: {
        query: query,
        size: pageSize * 2, // 필터링 후 충분한 결과를 위해 더 많이 요청
        page: pageNum,
        sort: 'accuracy',
      },
      headers: {
        Authorization: `KakaoAK ${KAKAO_API_KEY}`,
      },
    });

    // 고등학생 수준의 적절한 콘텐츠로 필터링
    let filteredDocs = response.data.documents.filter((doc) =>
      isAppropriateForHighSchool(doc.title, doc.contents, doc.url)
    );

    // 과목 관련성 필터링
    if (subject) {
      filteredDocs = filteredDocs.filter((doc) =>
        isRelevantToSubject(doc.title, doc.contents, subject)
      );
    }

    // 최대 결과 개수만큼 제한
    filteredDocs = filteredDocs.slice(0, pageSize);

    // 각 결과에 대해 Gemini로 요약 생성
    const enrichedResults = await Promise.all(
      filteredDocs.map(async (doc) => {
        const { summary, error } = await summarizeWithGemini(
          doc.title,
          doc.contents,
          subject,
          school
        );

        return {
          title: doc.title,
          link: doc.url,
          description: doc.contents,
          summary: summary,
          gemini_error: error,
          datetime: doc.datetime,
        };
      })
    );

    return res.json({
      query: query,
      school: school,
      subject: subject || '전체',
      page: pageNum,
      pageSize: pageSize,
      count: enrichedResults.length,
      original_total_count: response.data.meta.total_count,
      is_filtered: true,
      results: enrichedResults,
      info: `고등학생 수준에 맞는 ${subject || '일반'} 콘텐츠만 필터링되었습니다`,
    });
  } catch (error) {
    console.error('검색 오류:', error.message);

    if (error.response?.status === 401) {
      return res.status(401).json({
        error: '인증 실패: 유효하지 않은 API 키입니다',
      });
    }

    return res.status(500).json({
      error: '검색 중 오류가 발생했습니다',
      message: error.message,
    });
  }
});

/**
 * 기존 검색 엔드포인트 (필터링 없음)
 */
app.get('/search', async (req, res) => {
  try {
    const { query, size = 10, page = 1, sort = 'accuracy' } = req.query;

    if (!query) {
      return res.status(400).json({
        error: 'query 파라미터가 필요합니다',
      });
    }

    if (!KAKAO_API_KEY) {
      return res.status(500).json({
        error: 'API 키가 설정되지 않았습니다',
      });
    }

    // 파라미터 검증
    const pageNum = Math.max(1, Math.min(50, parseInt(page) || 1));
    const pageSize = Math.max(1, Math.min(50, parseInt(size) || 10));

    // Kakao 웹 검색 API 호출
    const response = await axios.get('https://dapi.kakao.com/v2/search/web', {
      params: {
        query: query,
        size: pageSize,
        page: pageNum,
        sort: sort,
      },
      headers: {
        Authorization: `KakaoAK ${KAKAO_API_KEY}`,
      },
    });

    // 검색 결과에서 필요한 정보만 추출
    const results = response.data.documents.map((doc) => ({
      title: doc.title,
      link: doc.url,
      description: doc.contents,
      datetime: doc.datetime,
    }));

    return res.json({
      query: query,
      page: pageNum,
      pageSize: pageSize,
      count: results.length,
      totalCount: response.data.meta.total_count,
      isEnd: response.data.meta.is_end,
      results: results,
    });
  } catch (error) {
    console.error('검색 오류:', error.message);

    if (error.response?.status === 401) {
      return res.status(401).json({
        error: '인증 실패: 유효하지 않은 API 키입니다',
      });
    }

    return res.status(500).json({
      error: '검색 중 오류가 발생했습니다',
      message: error.message,
    });
  }
});

/**
 * 헬스 체크
 */
app.get('/health', (req, res) => {
  res.json({ 
    status: 'OK',
    gemini_configured: !!GEMINI_API_KEY,
  });
});

/**
 * Root endpoint
 */
app.get('/', (req, res) => {
  res.json({
    message: 'Kakao 웹 검색 API + Gemini 요약 Backend',
    version: '2.0.0',
    endpoints: {
      search: '/search?query=검색어&size=10&page=1&sort=accuracy',
      search_filtered: '/search/filtered?query=검색어&school=고등학생&subject=수학',
      health: '/health',
    },
    new_feature: '고등학생 맞춤형 필터링 & Gemini AI 요약 기능 추가',
  });
});

const PORT = process.env.PORT || 3000;

// Vercel에서는 app을 export하고, 로컬에서는 listen
if (process.env.VERCEL) {
  module.exports = app;
} else {
  app.listen(PORT, () => {
    console.log(`\n🚀 서버가 http://localhost:${PORT}에서 실행 중입니다`);
    console.log(`\n📚 사용 가능한 엔드포인트:`);
    console.log(`  1. 기본 검색: GET http://localhost:${PORT}/search?query=검색어`);
    console.log(`  2. 고등학생용 필터링 검색: GET http://localhost:${PORT}/search/filtered?query=뉴스&school=고등학생&subject=수학`);
    console.log(`\n💡 Gemini API 설정: ${GEMINI_API_KEY ? '✅ 완료' : '❌ 필요'}\n`);
  });
}
