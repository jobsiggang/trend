const express = require('express');
const cors = require('cors');
const axios = require('axios');
require('dotenv').config();

const app = express();

// API 키는 환경 변수에서 가져옵니다
const KAKAO_API_KEY = process.env.KAKAO_API_KEY;

// CORS 활성화
app.use(cors());
app.use(express.json());

/**
 * 주제를 받아서 Kakao 웹 검색 API를 호출하고 검색 결과를 링크로 반환하는 endpoint
 * GET /search?query=검색어&size=결과개수&page=페이지번호&sort=정렬방식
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
        sort: sort, // 'accuracy' 또는 'recency'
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
 * 헬스 체크 endpoint
 */
app.get('/health', (req, res) => {
  res.json({ status: 'OK' });
});

/**
 * Root endpoint
 */
app.get('/', (req, res) => {
  res.json({
    message: 'Kakao 웹 검색 API Backend',
    version: '1.0.0',
    endpoints: {
      search: '/search?query=검색어&size=10&page=1&sort=accuracy',
      health: '/health',
    },
  });
});

const PORT = process.env.PORT || 3000;

// Vercel에서는 app을 export하고, 로컬에서는 listen
if (process.env.VERCEL) {
  module.exports = app;
} else {
  app.listen(PORT, () => {
    console.log(`서버가 http://localhost:${PORT}에서 실행 중입니다`);
    console.log(`검색 API: GET http://localhost:${PORT}/search?query=검색어`);
  });
}
