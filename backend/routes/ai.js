const express = require('express');
const { body, validationResult } = require('express-validator');

const router = express.Router();

const OPENAI_API_KEY = process.env.OPENAI_API_KEY;
const OPENAI_BASE_URL = process.env.OPENAI_BASE_URL || 'https://api.openai.com/v1';
const OPENAI_MODEL = process.env.OPENAI_MODEL || 'gpt-4o-mini';

if (!global.fetch) {
  // Node 18+ has fetch; this is a safeguard in case of older runtimes
  global.fetch = require('node-fetch');
}

async function callOpenAI(messages, { maxTokens = 2000, temperature = 0.7 } = {}) {
  if (!OPENAI_API_KEY) {
    const error = new Error('OPENAI_API_KEY not configured');
    error.status = 500;
    throw error;
  }

  const response = await fetch(`${OPENAI_BASE_URL}/chat/completions`, {
    method: 'POST',
    headers: {
      'Authorization': `Bearer ${OPENAI_API_KEY}`,
      'Content-Type': 'application/json'
    },
    body: JSON.stringify({
      model: OPENAI_MODEL,
      messages,
      max_tokens: maxTokens,
      temperature,
      stream: false
    })
  });

  if (!response.ok) {
    const text = await response.text().catch(() => '');
    const err = new Error(`OpenAI error: ${response.status} ${text}`);
    err.status = 502;
    throw err;
  }

  const data = await response.json();
  const content = data.choices?.[0]?.message?.content || '';
  return { content, raw: data };
}

// POST /api/ai/chat
router.post('/chat', [
  body('messages').isArray().withMessage('messages must be an array'),
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ error: 'validation_failed', details: errors.array() });
    }

    const { messages, maxTokens, temperature } = req.body;
    const result = await callOpenAI(messages, { maxTokens, temperature });
    res.json({ content: result.content });
  } catch (err) {
    const status = err.status || 500;
    res.status(status).json({ error: 'ai_chat_failed', message: err.message });
  }
});

// POST /api/ai/trip-plan
router.post('/trip-plan', [
  body('duration').isString().notEmpty(),
  body('interests').isArray({ min: 1 }),
  body('budget').isString().notEmpty(),
  body('travelStyle').isString().notEmpty(),
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ error: 'validation_failed', details: errors.array() });
    }

    const { duration, interests, budget, travelStyle, specialRequirements } = req.body;

    const system = `You are an expert travel planner specializing in Sikkim, India. Create practical, detailed itineraries with timings, costs, tips, permits, weather, transport between monasteries.`;
    const user = `Create a detailed Sikkim itinerary.
Duration: ${duration}
Interests: ${interests.join(', ')}
Budget: ${budget}
Travel Style: ${travelStyle}
Special Requirements: ${specialRequirements || 'None'}

Return ONLY a JSON object with keys itinerary (array of days with day, title, activities array, duration, cost, tips array) and summary (totalCost, bestTimeToVisit, essentialItems array, importantNotes array).`;

    const { content } = await callOpenAI([
      { role: 'system', content: system },
      { role: 'user', content: user }
    ], { maxTokens: 3000 });

    let parsed;
    try {
      const jsonMatch = content.match(/\{[\s\S]*\}/);
      parsed = jsonMatch ? JSON.parse(jsonMatch[0]) : JSON.parse(content);
    } catch (_) {
      parsed = {
        itinerary: [
          { day: 1, title: 'Itinerary', activities: [content], duration: 'Full day', cost: 'Varies', tips: [] }
        ],
        summary: {
          totalCost: 'Varies',
          bestTimeToVisit: 'March–May, Sep–Nov',
          essentialItems: [],
          importantNotes: []
        }
      };
    }

    res.json(parsed);
  } catch (err) {
    const status = err.status || 500;
    res.status(status).json({ error: 'ai_trip_plan_failed', message: err.message });
  }
});

module.exports = router;


