// server.js
require('dotenv').config();
const express = require('express');
const cors = require('cors');
const axios = require('axios');

const app = express();

// JSON 바디 파싱
app.use(express.json());

// CORS (테스트용: 모든 오리진 허용)
app.use(cors());

// 헬스체크용
app.get('/', (req, res) => {
  res.send('AI Skin Coach server is running');
});

// 피부 분석 API
app.post('/api/analyze', async (req, res) => {
  try {
    const { concernText } = req.body;

    if (!concernText) {
      return res.status(400).json({ error: 'concernText가 필요합니다.' });
    }

    const prompt = `
너는 한국 여성 피부관리 전문가이자 피부과 상담 AI야.
사용자가 말한 고민: "${concernText}"

1) 피부 상태를 3~4줄로 요약해 주고,
2) 아침 루틴, 저녁 루틴을 각각 번호 목록으로 정리하고,
3) 주의해야 할 생활습관 3가지를 알려줘.

말투는 친절한 뷰티 유튜버 느낌으로, 존댓말로 답해줘.
    `;

    const apiKey = process.env.OPENAI_API_KEY;
    if (!apiKey) {
      return res.status(500).json({ error: '서버에 OPENAI_API_KEY가 설정되지 않았습니다.' });
    }

    const response = await axios.post(
      'https://api.openai.com/v1/chat/completions',
      {
        model: 'gpt-4o',
        messages: [
          { role: 'system', content: 'You are an expert Korean skincare coach.' },
          { role: 'user', content: prompt }
        ]
      },
      {
        headers: {
          'Authorization': `Bearer ${apiKey}`,
          'Content-Type': 'application/json'
        }
      }
    );

    const aiText = response.data.choices?.[0]?.message?.content ?? '분석 결과를 가져오지 못했어요.';

    res.json({
      ok: true,
      analysis: aiText
    });

  } catch (err) {
    console.error('OpenAI error:', err.response?.data || err.message);
    res.status(500).json({ error: '분석 중 오류가 발생했습니다.' });
  }
});

// 포트 설정
const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
  console.log(`AI Skin Coach server listening on port ${PORT}`);
});
