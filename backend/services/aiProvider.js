import fetch from 'node-fetch';
import ollama from 'ollama';

const DEFAULT_MODEL = process.env.AI_MODEL || 'llama3.2';
const PROVIDER = (process.env.AI_PROVIDER || 'fallback').toLowerCase();
const OPENAI_API_KEY = process.env.OPENAI_API_KEY;
const GEMINI_API_KEY = process.env.GEMINI_API_KEY;

function safeJsonParse(text) {
  if (!text || typeof text !== 'string') return null;
  const cleaned = text
    .replace(/```json/gi, '')
    .replace(/```/g, '')
    .trim();

  try {
    return JSON.parse(cleaned);
  } catch (_) {
    const first = cleaned.indexOf('{');
    const last = cleaned.lastIndexOf('}');
    if (first >= 0 && last > first) {
      try {
        return JSON.parse(cleaned.slice(first, last + 1));
      } catch (_) {
        return null;
      }
    }
    return null;
  }
}

async function callOpenAI(prompt) {
  if (!OPENAI_API_KEY) throw new Error('OPENAI_API_KEY is not configured');

  const response = await fetch('https://api.openai.com/v1/chat/completions', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${OPENAI_API_KEY}`,
    },
    body: JSON.stringify({
      model: process.env.OPENAI_MODEL || 'gpt-4o-mini',
      temperature: 0.35,
      response_format: { type: 'json_object' },
      messages: [
        {
          role: 'system',
          content: 'You are an AI movie recommendation engine. Return only valid JSON in Ukrainian language.',
        },
        { role: 'user', content: prompt },
      ],
    }),
  });

  if (!response.ok) {
    const body = await response.text();
    throw new Error(`OpenAI error ${response.status}: ${body}`);
  }

  const data = await response.json();
  return safeJsonParse(data?.choices?.[0]?.message?.content);
}

async function callOllama(prompt) {
  const response = await ollama.generate({
    model: DEFAULT_MODEL,
    prompt,
    format: 'json',
    options: {
      temperature: 0.3,
    },
  });

  return safeJsonParse(response?.response);
}

async function callGemini(prompt) {
  if (!GEMINI_API_KEY) throw new Error('GEMINI_API_KEY is not configured');

  const model = process.env.GEMINI_MODEL || 'gemini-2.5-flash';
  const response = await fetch(
    `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(model)}:generateContent`,
    {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'x-goog-api-key': GEMINI_API_KEY,
      },
      body: JSON.stringify({
        systemInstruction: {
          parts: [
            {
              text: 'You are an AI movie recommendation engine. Return only valid JSON in Ukrainian language.',
            },
          ],
        },
        contents: [
          {
            role: 'user',
            parts: [{ text: prompt }],
          },
        ],
        generationConfig: {
          temperature: 0.35,
          responseMimeType: 'application/json',
        },
      }),
    }
  );

  if (!response.ok) {
    const body = await response.text();
    throw new Error(`Gemini error ${response.status}: ${body}`);
  }

  const data = await response.json();
  const text = data?.candidates?.[0]?.content?.parts
    ?.map((part) => part.text || '')
    .join('');

  return safeJsonParse(text);
}

export async function generateJsonWithAI(prompt) {
  if (PROVIDER === 'openai') {
    return callOpenAI(prompt);
  }

  if (PROVIDER === 'gemini') {
    return callGemini(prompt);
  }

  if (PROVIDER === 'ollama') {
    return callOllama(prompt);
  }

  throw new Error('AI provider is disabled. Using fallback logic.');
}
