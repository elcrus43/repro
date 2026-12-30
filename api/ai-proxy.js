/* global process */
/**
 * api/ai-proxy.js — Vercel Serverless Function
 *
 * Прокси для работы с AI-провайдерами. Браузер и мобильное приложение всегда
 * ходят сюда, а Gemini/OpenModel/Zhipu уже вызывает сервер Vercel (US-выход),
 * поэтому запросы не упираются в региональные блокировки на стороне клиента.
 *
 * Цепочка fallback:
 *   1. Google Gemini (free tier для Flash-моделей)
 *   2. DeepSeek/Qwen через OpenModel
 *   3. Zhipu AI GLM
 */
import { neon } from '@neondatabase/serverless';
import jwt from 'jsonwebtoken';
import crypto from 'crypto';
import { searchRealEstateNews, adaptNewsItemForStory, fetchProxiedImage } from './_news-search.js';
import { applyCors, getClientIp, checkRateLimit } from './_security.js';
import { lookupRosreestrCma } from './_rosreestr-cma.js';

const GEMINI_API_KEY = process.env.GEMINI_API_KEY || process.env.VITE_GEMINI_API_KEY;
const ZHIPU_API_KEY = process.env.ZHIPU_API_KEY || process.env.VITE_ZHIPU_API_KEY;
const OPENMODEL_API_KEY = process.env.OPENMODEL_API_KEY || process.env.VITE_OPENMODEL_API_KEY;
const NEON_DATABASE_URL = process.env.NEON_DATABASE_URL;
const NEON_JWT_SECRET = process.env.NEON_JWT_SECRET;

// CMA uses only listings seen by the crawler within this window.
const CMA_FRESH_DAYS = Math.max(1, parseInt(process.env.CMA_FRESH_DAYS || '30', 10) || 30);

export const config = {
  api: {
    bodyParser: {
      sizeLimit: '10mb',
    },
  },
  maxDuration: 60,
};

export default async function handler(req, res) {
  // CORS
  applyCors(req, res, 'POST, OPTIONS');

  if (req.method === 'OPTIONS') {
    return res.status(200).end();
  }

  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method Not Allowed' });
  }

  const rl = checkRateLimit('ai-proxy', getClientIp(req), 60, 60 * 1000);
  if (!rl.allowed) {
    return res.status(429).json({ error: 'Слишком много AI-запросов. Подождите минуту.' });
  }

  const { action } = req.body;
  if (!action) {
    return res.status(400).json({ error: 'Missing action parameter' });
  }

  // Публичный healthcheck без утечки информации о провайдерах
  if (action === 'health') {
    return res.status(200).json({ ok: true });
  }

  // ─── Проверка JWT-авторизации: AI доступен только авторизованным подтвержденным пользователям ───
  const authHeader = req.headers.authorization || '';
  const token = authHeader.startsWith('Bearer ') ? authHeader.slice(7) : null;

  if (!token) {
    return res.status(401).json({ error: 'Authorization token required for AI requests' });
  }

  if (!NEON_JWT_SECRET) {
    console.error('[ai-proxy] NEON_JWT_SECRET not configured');
    return res.status(500).json({ error: 'Server authentication misconfigured' });
  }

  let jwtPayload;
  try {
    jwtPayload = jwt.verify(token, NEON_JWT_SECRET);
  } catch (err) {
    const isExpired = err.name === 'TokenExpiredError';
    return res.status(401).json({
      error: isExpired ? 'Token expired' : 'Invalid authorization token'
    });
  }

  if (jwtPayload.status === 'pending' || jwtPayload.status === 'rejected') {
    return res.status(403).json({ error: 'Account pending approval or disabled' });
  }

  // ─── Проверка активности сессии в БД (Session Revocation) ───
  if (NEON_DATABASE_URL) {
    try {
      const tokenHash = crypto.createHash('sha256').update(token).digest('hex');
      const sql = neon(NEON_DATABASE_URL);
      const activeSessions = await sql.query(
        'SELECT id FROM user_sessions WHERE token_hash = $1 AND expires_at > NOW() LIMIT 1',
        [tokenHash]
      );
      if (!activeSessions || activeSessions.length === 0) {
        return res.status(401).json({ error: 'Сессия была отозвана или истекла' });
      }
    } catch (e) {
      console.error('[ai-proxy] Session verification error:', e.message);
      return res.status(500).json({ error: 'Сервис авторизации временно недоступен' });
    }
  }

  try {

    if (action === 'generateAd' || action === 'generateBirthdayGreeting') {
      const { prompt } = req.body;
      if (!prompt) {
        return res.status(400).json({ error: 'Missing prompt parameter' });
      }
      const text = await handleGenerateAd(prompt);
      return res.status(200).json({ text });
    } 
    
    if (action === 'parseHouse') {
      const { prompt } = req.body;
      if (!prompt) {
        return res.status(400).json({ error: 'Missing prompt parameter' });
      }
      const data = await handleParseHouse(prompt);
      return res.status(200).json(data);
    }
    
    if (action === 'runCma') {
      const { property } = req.body;
      if (!property) {
        return res.status(400).json({ error: 'Missing property parameter' });
      }
      const data = await handleRunCma(property);
      return res.status(200).json(data);
    }

    if (action === 'getNewBuildAnalogs') {
      const { property } = req.body;
      if (!property) {
        return res.status(400).json({ error: 'Missing property parameter' });
      }
      const data = await handleGetNewBuildAnalogs(property);
      return res.status(200).json(data);
    }

    if (action === 'scanPassport') {
      const { imageBase64, mimeType } = req.body;
      if (!imageBase64) {
        return res.status(400).json({ error: 'Missing imageBase64 parameter' });
      }
      const data = await handleScanPassport(imageBase64, mimeType || 'image/jpeg');
      return res.status(200).json(data);
    }


    if (action === 'scanEgrn') {
      const { fileBase64, mimeType, pagesBase64 } = req.body;
      if (!fileBase64 && (!pagesBase64 || pagesBase64.length === 0)) {
        return res.status(400).json({ error: 'Missing document data (fileBase64 or pagesBase64)' });
      }
      const data = await handleScanEgrn(fileBase64 || '', mimeType || 'application/pdf', pagesBase64 || []);
      return res.status(200).json(data);
    }

    if (action === 'searchNews') {
      const { query, category, limit } = req.body;
      const data = await searchRealEstateNews({
        query: query || '',
        category: category || 'all',
        limit: limit || 12,
        aiGenerateFn: async (prompt) => handleGenerateAd(prompt),
      });
      return res.status(200).json(data);
    }

    if (action === 'adaptNewsForStory') {
      const { item } = req.body;
      if (!item || !item.title) {
        return res.status(400).json({ error: 'Missing item.title parameter' });
      }
      const data = await adaptNewsItemForStory({
        item,
        aiGenerateFn: async (prompt) => handleGenerateAd(prompt),
      });
      return res.status(200).json(data);
    }

    if (action === 'proxyImage') {
      const { url } = req.body;
      if (!url) {
        return res.status(400).json({ error: 'Missing url parameter' });
      }
      const data = await fetchProxiedImage(url);
      return res.status(200).json(data);
    }

    return res.status(400).json({ error: 'Unknown action' });
  } catch (err) {
    console.error('[ai-proxy error]:', err.message);
    return res.status(500).json({ error: err.message });
  }
}

const GEO_BLOCK_MARK = 'User location is not supported';
const BILLING_FATAL_MARKS = ['spending cap', 'prepayment', 'insufficient balance', '余额不足', '1113'];

/**
 * Ошибка уровня аккаунта (баланс или лимит расходов): следующие модели того же
 * провайдера тоже упадут, поэтому цепочку можно обрывать.
 */
function isFatalBillingError(status, text) {
  return status === 402 || BILLING_FATAL_MARKS.some(mark => text.includes(mark));
}

/**
 * Лимит количества запросов (в отличие от баланса у провайдера своя квота на
 * каждую модель), поэтому следующая модель может спокойно сработать.
 */
function isQuotaError(status, text) {
  return status === 429 || text.includes('RESOURCE_EXHAUSTED') || text.includes('exceeded your current quota');
}

/**
 * Классифицирует ошибку провайдера: геоблокировка, закончившийся баланс,
 * лимит запросов, отсутствующий ключ или прочее.
 */
function classifyProviderError(providerErrors) {
  if (providerErrors.length === 0) return 'missing';
  const text = providerErrors.join(' ');
  if (text.includes('is not configured')) return 'no_key';
  if (text.includes(GEO_BLOCK_MARK)) return 'geo';
  if (isFatalBillingError(0, text)) return 'balance';
  if (isQuotaError(0, text)) return 'quota';
  return 'other';
}

const PROVIDER_HINTS = {
  geo: '• {name}: API блокирует запросы из региона сервера. Нужен выход в поддерживаемую страну.',
  balance: '• {name}: исчерпан баланс или лимит расходов - требуется пополнение аккаунта.',
  quota: '• {name}: превышен лимит количества запросов (квота на модель).',
  no_key: '• {name}: ключ не настроен в переменных окружения.',
  other: '• {name}: {detail}',
};

const PROVIDER_LABELS = [
  ['gemini', 'Google Gemini (AI Studio)'],
  ['openmodel', 'OpenModel (DeepSeek)'],
  ['zhipu', 'Zhipu AI (GLM)'],
];

const ERROR_RESULT_TEXT = {
  balance: {
    header: 'У ИИ-провайдеров закончились деньги на балансе:',
    footer: 'Для возобновления работы пополните баланс одного из сервисов или увеличьте лимит расходов в Google AI Studio.',
  },
  quota: {
    header: 'ИИ-провайдеры превысили лимит запросов:',
    footer: 'Лимит бесплатного тарифа Google - 20 генераций в сутки на модель, он сбрасывается автоматически. Для мгновенного увеличения лимита подключите платный тариф в AI Studio.',
  },
  geo: {
    header: 'ИИ-провайдеры недоступны из-за геоблокировки:',
    footer: 'Запросы к ИИ должны идти через серверный прокси (Vercel, US). Локальный запуск с российского IP блокируется Google - используйте домен reacrm.ru или VPN.',
  },
  other: {
    header: 'Все подключенные ИИ-провайдеры вернули ошибки:',
    footer: 'Проверьте настройки AI-провайдеров в переменных окружения и параметры запроса.',
  },
};

export function formatAiError(errors) {
  if (!errors || errors.length === 0) return 'Все модели ИИ недоступны или не сконфигурированы.';

  const list = [];
  const kinds = [];

  for (const [marker, name] of PROVIDER_LABELS) {
    const own = errors.filter(e => e.toLowerCase().includes(marker));
    if (own.length === 0) continue;
    const kind = classifyProviderError(own);
    kinds.push(kind);
    const template = PROVIDER_HINTS[kind] || PROVIDER_HINTS.other;
    list.push(template
      .replace('{name}', name)
      .replace('{detail}', own[0].slice(0, 200))
    );
  }

  if (list.length === 0) return errors.join(' | ');

  // Приоритет причины: деньги -> лимит запросов -> геоблокировка -> прочее.
  const kindOrder = ['balance', 'quota', 'geo', 'no_key', 'missing', 'other'];
  const mainKind = kindOrder.find(kind => kinds.includes(kind)) || 'other';
  const { header, footer } = ERROR_RESULT_TEXT[mainKind];

  return `${header}\n\n${list.join('\n')}\n\n${footer}`;
}

async function handleGenerateAd(prompt) {
  const providerErrors = [];

  // 1. Сначала пробуем Gemini (быстро, надежно и прямое подключение из Vercel US)
  if (GEMINI_API_KEY) {
    // Free tier доступен для Flash/Lite моделей; 4-е поколение только на paid.
    const geminiModels = ['gemini-3.8-flash', 'gemini-3.6-flash', 'gemini-3.5-flash-lite', 'gemini-3.1-flash-lite', 'gemini-flash-latest'];
    for (const modelName of geminiModels) {
      try {
        console.log(`[ai-proxy] Trying Gemini (${modelName})...`);
        const url = `https://generativelanguage.googleapis.com/v1beta/models/${modelName}:generateContent?key=${GEMINI_API_KEY}`;
        const response = await fetch(url, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            contents: [{ parts: [{ text: prompt }] }],
            generationConfig: { temperature: 0.7, maxOutputTokens: 4000 }
          }),
          signal: AbortSignal.timeout(12000)
        });

        if (response.ok) {
          const data = await response.json();
          let content = data?.candidates?.[0]?.content?.parts?.[0]?.text?.trim() || '';
          content = content
            .replace(/^```(?:json|markdown|text)?\s*/i, '')
            .replace(/\s*```\s*$/, '')
            .trim();
          if (content) return content;
        } else {
          const errText = await response.text();
          console.warn(`[ai-proxy] Gemini (${modelName}) returned status ${response.status}:`, errText);
          providerErrors.push(`Gemini ${modelName} (${response.status}): ${errText}`);
          // Баланс/лимит расходов - это уровень всего проекта, дальше нет смысла.
          // 429 - квота конкретной модели, у следующей она своя.
          if (isFatalBillingError(response.status, errText)) {
            break;
          }
        }
      } catch (err) {
        console.warn(`[ai-proxy] Gemini (${modelName}) error:`, err.message);
        providerErrors.push(`Gemini ${modelName}: ${err.message}`);
      }
    }
  } else {
    providerErrors.push('GEMINI_API_KEY is not configured');
  }

  // 2. Fallback: DeepSeek через OpenModel
  if (OPENMODEL_API_KEY) {
    const modelCandidates = ['deepseek-v4-flash', 'deepseek-v4-pro', 'qwen3.6-flash'];
    for (const modelName of modelCandidates) {
      try {
        console.log(`[ai-proxy] Trying OpenModel/DeepSeek (${modelName})...`);
        const response = await fetch('https://api.openmodel.ai/v1/messages', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${OPENMODEL_API_KEY}`
          },
          body: JSON.stringify({
            model: modelName,
            messages: [{ role: 'user', content: prompt }],
            max_tokens: 4000,
          }),
          signal: AbortSignal.timeout(8000)
        });

        if (response.ok) {
          const data = await response.json();
          const textBlock = data?.content?.find(b => b.type === 'text');
          let content = textBlock?.text?.trim() || '';
          content = content
            .replace(/^```(?:json|markdown|text)?\s*/i, '')
            .replace(/\s*```\s*$/, '')
            .trim();
          if (content) return content;
        } else {
          const errText = await response.text();
          console.warn(`[ai-proxy] OpenModel (${modelName}) returned status ${response.status}:`, errText);
          providerErrors.push(`OpenModel ${modelName} (${response.status}): ${errText}`);
          if (response.status === 402 || errText.includes('insufficient balance')) break;
        }
      } catch (err) {
        console.warn(`[ai-proxy] OpenModel (${modelName}) error:`, err.message);
        providerErrors.push(`OpenModel ${modelName}: ${err.message}`);
      }
    }
  } else {
    providerErrors.push('OPENMODEL_API_KEY is not configured');
  }

  // 3. Fallback: Zhipu AI
  if (ZHIPU_API_KEY) {
    const url = 'https://open.bigmodel.cn/api/paas/v4/chat/completions';
    const modelCandidates = ['glm-4.5-air', 'glm-4.7', 'glm-5.3-flash', 'glm-5-turbo'];
    for (const modelName of modelCandidates) {
      try {
        console.log(`[ai-proxy] Trying Zhipu (${modelName})...`);
        const response = await fetch(url, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${ZHIPU_API_KEY}`
          },
          body: JSON.stringify({
            model: modelName,
            messages: [{ role: 'user', content: prompt }],
            temperature: 0.7,
            max_tokens: 4000,
          }),
          signal: AbortSignal.timeout(8000)
        });

        if (response.ok) {
          const data = await response.json();
          let content = data?.choices?.[0]?.message?.content?.trim() || '';
          content = content
            .replace(/^```(?:json|markdown|text)?\s*/i, '')
            .replace(/\s*```\s*$/, '')
            .trim();
          if (content) return content;
        } else {
          const errText = await response.text();
          console.warn(`[ai-proxy] Zhipu (${modelName}) returned status ${response.status}:`, errText);
          providerErrors.push(`Zhipu ${modelName} (${response.status}): ${errText}`);
          if (response.status === 429 || response.status === 401 || errText.includes('1113') || errText.includes('余额不足')) break;
        }
      } catch (err) {
        console.warn(`[ai-proxy] Zhipu (${modelName}) error:`, err.message);
        providerErrors.push(`Zhipu ${modelName}: ${err.message}`);
      }
    }
  } else {
    providerErrors.push('ZHIPU_API_KEY is not configured');
  }

  throw new Error(formatAiError(providerErrors));
}

async function handleParseHouse(prompt) {
  let lastError = null;

  // 1. Gemini (быстро, надежно на Vercel US)
  if (GEMINI_API_KEY) {
    // 1а. Пробуем с Google Search на gemini-3.8-flash (без responseMimeType, так как они несовместимы в Gemini REST API)
    try {
      console.log(`[ai-proxy] Trying Gemini Search (gemini-3.8-flash)...`);
      const url = `https://generativelanguage.googleapis.com/v1beta/models/gemini-3.8-flash:generateContent?key=${GEMINI_API_KEY}`;
      const response = await fetch(url, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          contents: [{ parts: [{ text: prompt }] }],
          tools: [{ googleSearch: {} }],
          generationConfig: {
            temperature: 0.1
          }
        }),
        signal: AbortSignal.timeout(10000)
      });

      if (response.ok) {
        const data = await response.json();
        let content = data?.candidates?.[0]?.content?.parts?.[0]?.text?.trim() || '';
        content = content
          .replace(/^```(?:json)?\s*/i, '')
          .replace(/\s*```\s*$/, '')
          .trim();
        const firstBrace = content.indexOf('{');
        const lastBrace = content.lastIndexOf('}');
        if (firstBrace !== -1 && lastBrace !== -1 && lastBrace > firstBrace) {
          return JSON.parse(content.slice(firstBrace, lastBrace + 1));
        }
      } else {
        const errText = await response.text();
        console.warn(`[ai-proxy] Gemini Search (gemini-3.8-flash) returned status ${response.status}:`, errText);
      }
    } catch (err) {
      console.warn(`[ai-proxy] Gemini Search (gemini-3.8-flash) error:`, err.message);
    }

    // 1б. Прямой парсинг через Gemini со структурированным JSON
    const fallbackGemini = ['gemini-3.8-flash', 'gemini-3.5-flash-lite', 'gemini-flash-latest'];
    for (const modelName of fallbackGemini) {
      try {
        console.log(`[ai-proxy] Trying Gemini Direct Parse (${modelName})...`);
        const url = `https://generativelanguage.googleapis.com/v1beta/models/${modelName}:generateContent?key=${GEMINI_API_KEY}`;
        const response = await fetch(url, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            contents: [{ parts: [{ text: prompt }] }],
            generationConfig: {
              temperature: 0.1,
              responseMimeType: 'application/json'
            }
          }),
          signal: AbortSignal.timeout(8000)
        });

        if (response.ok) {
          const data = await response.json();
          let content = data?.candidates?.[0]?.content?.parts?.[0]?.text?.trim() || '';
          content = content
            .replace(/^```(?:json)?\s*/i, '')
            .replace(/\s*```\s*$/, '')
            .trim();
          const firstBrace = content.indexOf('{');
          const lastBrace = content.lastIndexOf('}');
          if (firstBrace !== -1 && lastBrace !== -1 && lastBrace > firstBrace) {
            return JSON.parse(content.slice(firstBrace, lastBrace + 1));
          }
        } else {
          const errText = await response.text();
          console.warn(`[ai-proxy] Gemini Direct Parse (${modelName}) returned status ${response.status}:`, errText);
          lastError = new Error(`Gemini Parse ${modelName} failed: ${response.status} - ${errText}`);
        }
      } catch (err) {
        console.warn(`[ai-proxy] Gemini Direct Parse (${modelName}) error:`, err.message);
        lastError = err;
      }
    }
  }

  // 2. Fallback: DeepSeek через OpenModel
  if (OPENMODEL_API_KEY) {
    const modelCandidates = ['deepseek-v4-flash', 'deepseek-v4-pro', 'qwen3.6-flash'];
    for (const modelName of modelCandidates) {
      try {
        console.log(`[ai-proxy] Trying OpenModel/DeepSeek Parse (${modelName})...`);
        const response = await fetch('https://api.openmodel.ai/v1/messages', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${OPENMODEL_API_KEY}`
          },
          body: JSON.stringify({
            model: modelName,
            messages: [{ role: 'user', content: prompt }],
            max_tokens: 4000,
          }),
          signal: AbortSignal.timeout(8000)
        });

        if (response.ok) {
          const data = await response.json();
          const textBlock = data?.content?.find(b => b.type === 'text');
          let content = textBlock?.text?.trim() || '';
          content = content
            .replace(/^```(?:json)?\s*/i, '')
            .replace(/\s*```\s*$/, '')
            .trim();
          const firstBrace = content.indexOf('{');
          const lastBrace = content.lastIndexOf('}');
          if (firstBrace !== -1 && lastBrace !== -1 && lastBrace > firstBrace) {
            return JSON.parse(content.slice(firstBrace, lastBrace + 1));
          }
        } else {
          const errText = await response.text();
          console.warn(`[ai-proxy] OpenModel Parse (${modelName}) returned status ${response.status}:`, errText);
          lastError = new Error(`OpenModel Parse ${modelName} failed: ${response.status} - ${errText}`);
          if (response.status === 402) break;
        }
      } catch (err) {
        console.warn(`[ai-proxy] OpenModel Parse (${modelName}) error:`, err.message);
        lastError = err;
      }
    }
  }

  // 3. Fallback: Zhipu с веб-поиском
  if (ZHIPU_API_KEY) {
    const url = 'https://open.bigmodel.cn/api/paas/v4/chat/completions';
    const modelCandidates = ['glm-4.5-air', 'glm-4.7', 'glm-5-turbo'];
    for (const modelName of modelCandidates) {
      try {
        console.log(`[ai-proxy] Trying Zhipu Search (${modelName})...`);
        const response = await fetch(url, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${ZHIPU_API_KEY}`
          },
          body: JSON.stringify({
            model: modelName,
            messages: [{ role: 'user', content: prompt }],
            tools: [{
              type: 'web_search',
              web_search: { enable: true, search_result: true }
            }],
            temperature: 0.05,
            max_tokens: 4000,
          }),
          signal: AbortSignal.timeout(8000)
        });

        if (response.ok) {
          const data = await response.json();
          let content = data?.choices?.[0]?.message?.content?.trim() || '';
          content = content
            .replace(/^```(?:json)?\s*/i, '')
            .replace(/\s*```\s*$/, '')
            .trim();
          const firstBrace = content.indexOf('{');
          const lastBrace = content.lastIndexOf('}');
          if (firstBrace !== -1 && lastBrace !== -1 && lastBrace > firstBrace) {
            return JSON.parse(content.slice(firstBrace, lastBrace + 1));
          }
        } else {
          const errText = await response.text();
          console.warn(`[ai-proxy] Zhipu Search (${modelName}) returned status ${response.status}:`, errText);
          lastError = new Error(`Zhipu Search ${modelName} failed: ${response.status} - ${errText}`);
          if (response.status === 429 || response.status === 401) break;
        }
      } catch (err) {
        console.warn(`[ai-proxy] Zhipu Search (${modelName}) error:`, err.message);
        lastError = err;
      }
    }
  }

  throw lastError || new Error('Все модели ИИ для парсинга недоступны.');
}

async function handleRunCma(property) {
  console.log('[handleRunCma] Inputs:', JSON.stringify(property));

  let rosreestr = null;
  try {
    rosreestr = await lookupRosreestrCma(property);
  } catch (err) {
    console.warn('[CMA] Rosreestr lookup failed:', err.message);
  }

  let analogs = [];
  let usedStale = false;
  if (NEON_DATABASE_URL) {
    try {
      const sql = neon(NEON_DATABASE_URL);
      analogs = await findLocalAnalogs(sql, property);
      if (analogs.length === 0) {
        analogs = await findLocalAnalogs(sql, property, { allowStale: true });
        usedStale = analogs.length > 0;
        if (usedStale) console.warn('[CMA] No fresh listings found, falling back to stale cache');
      }
    } catch (err) {
      console.warn('[CMA] Neon analogs lookup failed, falling back to Rosreestr:', err.message);
    }
  } else if (!rosreestr) {
    throw new Error('Database not configured on server');
  }

  const totalArea = parseFloat(property.total_area || property.area_total || 40);
  const yourPrice = Number(property.property_price || property.price || 0);
  const rooms = property.rooms !== undefined && property.rooms !== null ? parseInt(property.rooms) : 1;

  // Ручные аналоги, добавленные риелтором (Авито / Циан / Домклик / и др.)
  const ALLOWED_MANUAL_SOURCES = new Set(['AVITO', 'CIAN', 'YANDEX', 'M2', 'DOMCLICK', 'MANUAL']);
  const manualAnalogs = Array.isArray(property.manual_analogs)
    ? property.manual_analogs
        .slice(0, 20)
        .map((item, idx) => {
          const price = Number(item?.price);
          const area = parseFloat(item?.total_area);
          if (!Number.isFinite(price) || price <= 0 || !Number.isFinite(area) || area <= 0) return null;
          const rawSource = String(item?.source || 'MANUAL').toUpperCase().trim();
          const source = ALLOWED_MANUAL_SOURCES.has(rawSource) ? rawSource : 'MANUAL';
          const rawUrl = String(item?.source_url || '').trim();
          const safeUrl = /^https?:\/\//i.test(rawUrl) ? rawUrl : '';
          return {
            source,
            source_id: `manual-${idx + 1}`,
            source_url: safeUrl,
            title: String(item?.title || `Аналог ${idx + 1}`).slice(0, 120),
            price,
            rooms: item?.rooms !== undefined && item?.rooms !== null && item?.rooms !== '' ? parseInt(item.rooms, 10) : rooms,
            total_area: area,
            floor: item?.floor ? parseInt(item.floor, 10) : null,
            total_floors: item?.total_floors ? parseInt(item.total_floors, 10) : null,
            last_seen_at: new Date().toISOString(),
            is_manual: true
          };
        })
        .filter(Boolean)
    : [];

  if (manualAnalogs.length > 0) {
    // Ставим ручные аналоги первыми, чтобы они точно попали в выборку и таблицу
    analogs = [...manualAnalogs, ...analogs];
  }

  // Fallback: если объявлений-аналогов нет, строим полноценный СМА по реальным сделкам Росреестра
  if (analogs.length === 0 && rosreestr && rosreestr.median_price_per_sqm > 0) {
    const medM2 = rosreestr.median_price_per_sqm;
    const marketAvg = rosreestr.estimated_price || Math.round(medM2 * totalArea);
    const marketMin = Math.round(marketAvg * 0.9);
    const marketMax = Math.round(marketAvg * 1.1);
    const positionPct = marketAvg > 0 && yourPrice > 0
      ? parseFloat((((yourPrice - marketAvg) / marketAvg) * 100).toFixed(1))
      : 0.0;

    let daysForecastCurrent = 30;
    if (positionPct > 15) daysForecastCurrent = Math.round(90 + positionPct * 2);
    else if (positionPct > 5) daysForecastCurrent = Math.round(60 + positionPct * 1.5);
    else if (positionPct >= -5) daysForecastCurrent = Math.round(30 + Math.max(-10, positionPct));
    else daysForecastCurrent = Math.max(10, Math.round(20 + positionPct));

    const matchLevelRu = rosreestr.match_level === 'quarter'
      ? 'кадастровому кварталу'
      : rosreestr.match_level === 'street' ? 'улице' : 'городу';
    const confidence = rosreestr.deals_count >= 50 ? 'HIGH' : rosreestr.deals_count >= 10 ? 'MEDIUM' : 'LOW';

    const rosreestrPrompt = `Ты - профессиональный аналитик рынка недвижимости. Напиши краткое экспертное заключение (3-5 предложений) на русском языке на основе реальных зарегистрированных сделок Росреестра (Q3 2026).
Параметры объекта:
- Город: ${property.city || rosreestr.territory || 'Не указан'}
- Адрес: ${property.address || 'Не указан'}
- Комнат: ${rooms}
- Площадь: ${totalArea} кв.м.
- Заявленная цена: ${yourPrice} руб.

Данные Росреестра по ${matchLevelRu} "${rosreestr.match_label}":
- Сделок: ${rosreestr.deals_count} (ДКП: ${rosreestr.dkp_count}, ДДУ: ${rosreestr.ddu_count})
- Медианная цена за кв.м: ${medM2} руб.
- Ориентир стоимости объекта по площади: ${marketAvg} руб.
- Отклонение заявленной цены от медианы сделок: ${positionPct}%

Оцени цену, укажи риски (долгая продажа или недополученная выгода) и отметь, что выгрузка Росреестра обезличена до уровня квартала и улицы (без номеров домов). Простой сплошной текст без markdown и длинных тире.`;

    let recommendation = '';
    try {
      recommendation = await handleGenerateAd(rosreestrPrompt);
    } catch (err) {
      console.error('[CMA AI Error]:', err.message);
      const base = `По данным Росреестра (Q3 2026, привязка по ${matchLevelRu} ${rosreestr.match_label}) зарегистрировано ${rosreestr.deals_count} сделок (ДКП: ${rosreestr.dkp_count}, ДДУ: ${rosreestr.ddu_count}), медиана ${medM2.toLocaleString('ru-RU')} руб./м2, ориентир для ${totalArea} м2 - ${marketAvg.toLocaleString('ru-RU')} руб.`;
      if (yourPrice <= 0) {
        recommendation = `${base} Укажите цену объекта, чтобы оценить отклонение от реальных сделок.`;
      } else if (positionPct > 15) {
        recommendation = `${base} Заявленная цена (${yourPrice.toLocaleString('ru-RU')} руб.) выше медианы на ${positionPct}%, есть риск затяжной продажи.`;
      } else if (positionPct > 5) {
        recommendation = `${base} Заявленная цена выше медианы на ${positionPct}%. Для уверенного спроса рассмотрите корректировку ближе к ${marketAvg.toLocaleString('ru-RU')} руб.`;
      } else if (positionPct >= -5) {
        recommendation = `${base} Заявленная цена находится в рыночном коридоре (отклонение ${positionPct}%).`;
      } else {
        recommendation = `${base} Заявленная цена ниже медианы сделок на ${Math.abs(positionPct)}%: это ускорит продажу, но возможна недополученная выгода.`;
      }
    }

    return {
      analogs: [],
      rosreestr,
      market_min: marketMin,
      market_avg: marketAvg,
      market_max: marketMax,
      price_per_sqm_avg: medM2,
      price_per_sqm_median: medM2,
      your_price: yourPrice,
      position_pct: positionPct,
      recommendation,
      price_fast: marketMin,
      price_optimal: marketAvg,
      price_premium: marketMax,
      days_forecast_current: daysForecastCurrent,
      days_forecast_optimal: 30,
      sources_count: { ROSREESTR: rosreestr.deals_count },
      confidence,
      data_as_of: null,
      sample_size: rosreestr.deals_count,
      freshness_days: CMA_FRESH_DAYS,
      data_stale: false,
      rosreestr_only: true
    };
  }

  if (analogs.length === 0) {
    throw new Error('Не найдено похожих предложений (аналогов) в базе данных. Пожалуйста, сначала добавьте объявления.');
  }

  const pricesPerSqm = analogs.map(a => Number(a.price) / parseFloat(a.total_area));
  
  let filteredAnalogs = analogs;
  if (pricesPerSqm.length >= 5) {
    const sortedPrices = [...pricesPerSqm].sort((a, b) => a - b);
    const q1 = sortedPrices[Math.floor(sortedPrices.length * 0.25)];
    const q3 = sortedPrices[Math.floor(sortedPrices.length * 0.75)];
    const iqr = q3 - q1;
    const lowerBound = q1 - 1.5 * iqr;
    const upperBound = q3 + 1.5 * iqr;
    filteredAnalogs = analogs.filter((_, idx) => pricesPerSqm[idx] >= lowerBound && pricesPerSqm[idx] <= upperBound);
  }

  if (filteredAnalogs.length === 0) {
    filteredAnalogs = analogs;
  }

  const newestSeenTs = filteredAnalogs.reduce((acc, a) => {
    const ts = a.last_seen_at ? new Date(a.last_seen_at).getTime() : 0;
    return Number.isFinite(ts) && ts > acc ? ts : acc;
  }, 0);
  const dataAsOf = newestSeenTs ? new Date(newestSeenTs).toISOString() : null;

  const finalPricesPerSqm = filteredAnalogs.map(a => Number(a.price) / parseFloat(a.total_area));
  
  const sum = finalPricesPerSqm.reduce((acc, p) => acc + p, 0);
  const pricePerSqmAvg = Math.round(sum / finalPricesPerSqm.length);
  
  const sortedSqm = [...finalPricesPerSqm].sort((a, b) => a - b);
  const pricePerSqmMedian = Math.round(sortedSqm[Math.floor(sortedSqm.length / 2)]);
  
  const p25 = sortedSqm[Math.floor(sortedSqm.length * 0.25)];
  const p75 = sortedSqm[Math.floor(sortedSqm.length * 0.75)];

  const marketMin = Math.round(p25 * totalArea);
  const marketAvg = Math.round(pricePerSqmAvg * totalArea);
  const marketMax = Math.round(p75 * totalArea);

  const priceFast = marketMin;
  const priceOptimal = marketAvg;
  const pricePremium = marketMax;

  const positionPct = marketAvg > 0 ? parseFloat((((yourPrice - marketAvg) / marketAvg) * 100).toFixed(1)) : 0.0;

  let daysForecastCurrent = 30;
  if (positionPct > 15) {
    daysForecastCurrent = Math.round(90 + positionPct * 2);
  } else if (positionPct > 5) {
    daysForecastCurrent = Math.round(60 + positionPct * 1.5);
  } else if (positionPct >= -5) {
    daysForecastCurrent = Math.round(30 + Math.max(-10, positionPct));
  } else {
    daysForecastCurrent = Math.max(10, Math.round(20 + positionPct));
  }
  const daysForecastOptimal = 30;

  const sourcesCount = {};
  filteredAnalogs.forEach(a => {
    sourcesCount[a.source] = (sourcesCount[a.source] || 0) + 1;
  });

  const confidence = filteredAnalogs.length >= 15 ? 'HIGH' : filteredAnalogs.length >= 5 ? 'MEDIUM' : 'LOW';

  const analogsText = filteredAnalogs.slice(0, 10).map(a => 
    `- ${a.source} (${a.title || 'Объект'}): ${Number(a.price).toLocaleString('ru-RU')} руб., площадь: ${a.total_area} кв.м., этаж: ${a.floor}/${a.total_floors}`
  ).join('\n');

  const rosreestrBlock = rosreestr
    ? `\nДанные Росреестра (реальные сделки, Q3 2026, ${rosreestr.match_level === 'quarter' ? 'квартал' : rosreestr.match_level === 'street' ? 'улица' : 'город'} "${rosreestr.match_label}"):\n- Сделок: ${rosreestr.deals_count} (ДКП: ${rosreestr.dkp_count}, ДДУ: ${rosreestr.ddu_count})\n- Медиана за кв.м: ${rosreestr.median_price_per_sqm} руб.\n- Ориентир по площади объекта: ${rosreestr.estimated_price} руб.\n- Отклонение заявленной цены от Росреестра: ${rosreestr.diff_vs_your_price_pct !== null ? `${rosreestr.diff_vs_your_price_pct}%` : 'нет цены'}\n`
    : '';

  const aiPrompt = `Ты - профессиональный аналитик рынка недвижимости. Сделай сравнительный маркетинговый анализ (СМА) для следующего объекта:
Параметры объекта:
- Город: ${property.city || 'Москва'}
- Район: ${property.district || 'Не указан'}
- Комнат: ${rooms}
- Площадь: ${totalArea} кв.м.
- Этаж: ${property.floor || 1}/${property.total_floors || 1}
- Тип здания: ${property.building_type || 'Не указан'}
- Заявленная цена: ${yourPrice} руб.

Рыночные показатели по аналогичным объявлениям (найдено аналогов: ${filteredAnalogs.length}):
- Минимальная цена: ${marketMin} руб.
- Средняя цена: ${marketAvg} руб.
- Максимальная цена: ${marketMax} руб.
- Средняя цена за кв.м: ${pricePerSqmAvg} руб.
- Медианная цена за кв.м: ${pricePerSqmMedian} руб.
- Отклонение заявленной цены от рынка: ${positionPct}%
- Данные обновлены: ${dataAsOf || 'нет данных'}
${rosreestrBlock}
Конкурирующие предложения на рынке:
${analogsText}

Напиши краткую экспертную рекомендацию для собственника (3-5 предложений) на русском языке.
Оцени правильность позиционирования цены, сопоставь ее с реальными сделками Росреестра (если они есть), укажи риски (простой объекта, упущенная выгода) и предложи оптимальные действия.
Ответ должен быть в виде простого сплошного текста, без какого-либо форматирования markdown и без длинных тире.`;

  let recommendation = '';
  try {
    recommendation = await handleGenerateAd(aiPrompt);
  } catch (err) {
    console.error('[CMA AI Error]:', err.message);
    if (positionPct > 15) {
      recommendation = `Ваша цена (${yourPrice.toLocaleString('ru-RU')} ₽) значительно выше средней рыночной цены (${marketAvg.toLocaleString('ru-RU')} ₽) на ${positionPct}%. Рекомендуется снизить цену ближе к оптимальной (${marketAvg.toLocaleString('ru-RU')} ₽) для предотвращения простоя объекта.`;
    } else if (positionPct > 5) {
      recommendation = `Ваша цена (${yourPrice.toLocaleString('ru-RU')} ₽) выше средней рыночной цены на ${positionPct}%. Срок экспозиции может быть увеличен. Для ускорения продажи рассмотрите небольшую скидку до (${marketAvg.toLocaleString('ru-RU')} ₽).`;
    } else if (positionPct >= -5) {
      recommendation = `Ваша цена (${yourPrice.toLocaleString('ru-RU')} ₽) находится в оптимальном рыночном коридоре (отклонение всего ${positionPct}%). Отличное позиционирование для стабильной продажи.`;
    } else {
      recommendation = `Ваша цена (${yourPrice.toLocaleString('ru-RU')} ₽) ниже рыночной цены на ${Math.abs(positionPct)}%. Это обеспечит быструю продажу, но вы можете недополучить прибыль. Рекомендуется поднять цену до оптимальной (${marketAvg.toLocaleString('ru-RU')} ₽).`;
    }
  }

  return {
    analogs: filteredAnalogs.slice(0, 15).map(a => ({
      source: a.source,
      source_id: a.source_id,
      source_url: a.source_url,
      title: a.title || 'Квартира',
      price: Number(a.price),
      rooms: a.rooms,
      total_area: parseFloat(a.total_area),
      floor: a.floor,
      total_floors: a.total_floors,
      is_manual: Boolean(a.is_manual)
    })),
    rosreestr,
    market_min: marketMin,
    market_avg: marketAvg,
    market_max: marketMax,
    price_per_sqm_avg: pricePerSqmAvg,
    price_per_sqm_median: pricePerSqmMedian,
    your_price: yourPrice,
    position_pct: positionPct,
    recommendation: recommendation,
    price_fast: priceFast,
    price_optimal: priceOptimal,
    price_premium: pricePremium,
    days_forecast_current: daysForecastCurrent,
    days_forecast_optimal: daysForecastOptimal,
    sources_count: sourcesCount,
    confidence: confidence,
    data_as_of: dataAsOf,
    sample_size: filteredAnalogs.length,
    freshness_days: CMA_FRESH_DAYS,
    data_stale: usedStale
  };
}

async function findLocalAnalogs(sql, property, { allowStale = false } = {}) {
  const city = property.city || 'Москва';
  const dealType = (property.deal_type || 'SALE').toUpperCase();
  const rooms = property.rooms !== undefined && property.rooms !== null ? parseInt(property.rooms) : 1;
  const area = parseFloat(property.total_area || property.area_total || 40);
  const district = property.district || '';
  const lat = property.latitude ? parseFloat(property.latitude) : null;
  const lon = property.longitude ? parseFloat(property.longitude) : null;
  // Live listings only: the crawler refreshes last_seen_at on every full cycle.
  const freshCutoff = allowStale ? null : new Date(Date.now() - CMA_FRESH_DAYS * 24 * 60 * 60 * 1000);

  // We define search steps.
  // 1. Geo-location (within 1.5 km)
  if (lat && lon) {
    const lat_delta = 1.5 / 111.0;
    const lon_delta = 1.5 / (111.0 * 0.57);
    const rows = await sql`
      SELECT * FROM analog_listings
      WHERE city = ${city}
        AND deal_type = ${dealType}
        AND is_active = true
        AND rooms = ${rooms}
        AND total_area BETWEEN ${area - 5} AND ${area + 5}
        AND latitude BETWEEN ${lat - lat_delta} AND ${lat + lat_delta}
        AND longitude BETWEEN ${lon - lon_delta} AND ${lon + lon_delta}
        AND (${freshCutoff}::timestamp IS NULL OR last_seen_at > ${freshCutoff}::timestamp)
      ORDER BY id
      LIMIT 500
    `;
    if (rows.length >= 3) {
      console.log(`[CMA] Found ${rows.length} analogs using step: geo (1.5km) + area ±5`);
      return rows;
    }
  }

  // 2. District
  if (district) {
    const rows = await sql`
      SELECT * FROM analog_listings
      WHERE city = ${city}
        AND deal_type = ${dealType}
        AND is_active = true
        AND rooms = ${rooms}
        AND total_area BETWEEN ${area - 5} AND ${area + 5}
        AND district ILIKE ${'%' + district + '%'}
        AND (${freshCutoff}::timestamp IS NULL OR last_seen_at > ${freshCutoff}::timestamp)
      ORDER BY id
      LIMIT 500
    `;
    if (rows.length >= 3) {
      console.log(`[CMA] Found ${rows.length} analogs using step: district + area ±5`);
      return rows;
    }
  }

  // 3. City-wide with area ±5
  {
    const rows = await sql`
      SELECT * FROM analog_listings
      WHERE city = ${city}
        AND deal_type = ${dealType}
        AND is_active = true
        AND rooms = ${rooms}
        AND total_area BETWEEN ${area - 5} AND ${area + 5}
        AND (${freshCutoff}::timestamp IS NULL OR last_seen_at > ${freshCutoff}::timestamp)
      ORDER BY id
      LIMIT 500
    `;
    if (rows.length >= 3) {
      console.log(`[CMA] Found ${rows.length} analogs using step: city + area ±5`);
      return rows;
    }
  }

  // 4. City-wide with wider area ±10
  {
    const rows = await sql`
      SELECT * FROM analog_listings
      WHERE city = ${city}
        AND deal_type = ${dealType}
        AND is_active = true
        AND rooms = ${rooms}
        AND total_area BETWEEN ${area - 10} AND ${area + 10}
        AND (${freshCutoff}::timestamp IS NULL OR last_seen_at > ${freshCutoff}::timestamp)
      ORDER BY id
      LIMIT 500
    `;
    if (rows.length >= 3) {
      console.log(`[CMA] Found ${rows.length} analogs using step: city + area ±10`);
      return rows;
    }
  }

  // 5. Desperate fallback
  const rows = await sql`
    SELECT * FROM analog_listings
    WHERE city = ${city}
      AND deal_type = ${dealType}
      AND is_active = true
      AND rooms = ${rooms}
      AND (${freshCutoff}::timestamp IS NULL OR last_seen_at > ${freshCutoff}::timestamp)
    ORDER BY id
    LIMIT 500
  `;
  console.log(`[CMA] Fallback to all active listings in city for rooms. Found ${rows.length} analogs.`);
  return rows;
}

async function handleGetNewBuildAnalogs(property) {
  if (!NEON_DATABASE_URL) {
    throw new Error('Database not configured on server');
  }
  const sql = neon(NEON_DATABASE_URL);
  return await findNewBuildAnalogs(sql, property);
}

async function findNewBuildAnalogs(sql, property) {
  const rawCity = property.city || 'Москва';
  const cityClean = rawCity.replace(/область|край|республ\w*/gi, '').trim();
  const cityPattern = '%' + (cityClean || rawCity) + '%';
  const complex = (property.residential_complex || property.complex || '').trim();
  const rooms = property.rooms !== undefined && property.rooms !== null ? parseInt(property.rooms) : 1;
  const area = parseFloat(property.total_area || property.area_total || 40);
  const district = (property.district || '').trim();
  const lat = property.latitude ? parseFloat(property.latitude) : null;
  const lon = property.longitude ? parseFloat(property.longitude) : null;

  let results = [];

  // 1. Search by exact or partial residential complex name if specified
  if (complex) {
    const complexPattern = '%' + complex + '%';
    const rows = await sql`
      SELECT * FROM analog_listings
      WHERE source = 'AVITO'
        AND city ILIKE ${cityPattern}
        AND is_active = true
        AND (
          title ILIKE ${complexPattern}
          OR address ILIKE ${complexPattern}
          OR (raw_data->>'residential_complex') ILIKE ${complexPattern}
          OR (raw_data->>'jk') ILIKE ${complexPattern}
        )
      ORDER BY last_seen_at DESC
      LIMIT 10
    `;
    if (rows && rows.length > 0) {
      results = rows;
    }
  }

  // 2. Nearby / District search for new buildings (year_built >= 2019 or unspecified)
  if (results.length < 4) {
    let rows = [];
    if (lat && lon) {
      const lat_delta = 2.0 / 111.0;
      const lon_delta = 2.0 / (111.0 * 0.57);
      rows = await sql`
        SELECT * FROM analog_listings
        WHERE source = 'AVITO'
          AND city ILIKE ${cityPattern}
          AND is_active = true
          AND (year_built IS NULL OR year_built >= 2019)
          AND rooms = ${rooms}
          AND total_area BETWEEN ${area - 10} AND ${area + 10}
          AND latitude BETWEEN ${lat - lat_delta} AND ${lat + lat_delta}
          AND longitude BETWEEN ${lon - lon_delta} AND ${lon + lon_delta}
        ORDER BY last_seen_at DESC
        LIMIT 10
      `;
    }

    if (rows.length < 4 && district) {
      const distRows = await sql`
        SELECT * FROM analog_listings
        WHERE source = 'AVITO'
          AND city ILIKE ${cityPattern}
          AND is_active = true
          AND (year_built IS NULL OR year_built >= 2019)
          AND rooms = ${rooms}
          AND total_area BETWEEN ${area - 12} AND ${area + 12}
          AND district ILIKE ${'%' + district + '%'}
        ORDER BY last_seen_at DESC
        LIMIT 10
      `;
      const existingIds = new Set(rows.map(r => r.id));
      distRows.forEach(r => { if (!existingIds.has(r.id)) rows.push(r); });
    }

    const existingIds = new Set(results.map(r => r.id));
    rows.forEach(r => { if (!existingIds.has(r.id)) results.push(r); });
  }

  // 3. Fallback: City-wide new buildings
  if (results.length < 4) {
    const cityRows = await sql`
      SELECT * FROM analog_listings
      WHERE source = 'AVITO'
        AND city ILIKE ${cityPattern}
        AND is_active = true
        AND (year_built IS NULL OR year_built >= 2019)
        AND rooms = ${rooms}
      ORDER BY last_seen_at DESC
      LIMIT 10
    `;
    const existingIds = new Set(results.map(r => r.id));
    cityRows.forEach(r => { if (!existingIds.has(r.id)) results.push(r); });
  }

  return results.slice(0, 8).map(row => {
    let raw = row.raw_data || {};
    if (typeof raw === 'string') {
      try { raw = JSON.parse(raw); } catch (_e) { raw = {}; }
    }
    const totalArea = row.total_area ? parseFloat(row.total_area) : null;
    const price = Number(row.price);

    return {
      id: row.id,
      source: row.source || 'AVITO',
      source_url: row.source_url,
      title: row.title,
      price: price,
      price_per_sqm: totalArea && totalArea > 0 ? Math.round(price / totalArea) : null,
      city: row.city,
      district: row.district,
      address: row.address,
      rooms: row.rooms,
      area_total: totalArea,
      total_area: totalArea,
      floor: row.floor,
      floors_total: row.total_floors,
      total_floors: row.total_floors,
      building_type: row.building_type,
      year_built: row.year_built,
      residential_complex: raw.residential_complex || raw.jk || (row.title && row.title.includes('ЖК') ? row.title : null),
      developer: raw.developer || raw.builder || null,
      images: Array.isArray(raw.images) && raw.images.length > 0 
        ? raw.images 
        : (raw.image ? [raw.image] : [])
    };
  });
}

/**
 * Распознавание паспорта РФ через AI Vision (ZhipuAI GLM-4V-Flash → Gemini Vision)
 * Принимает base64-изображение, возвращает структурированные поля паспорта.
 */
async function handleScanPassport(imageBase64, mimeType) {
  const PASSPORT_PROMPT = `Ты — точный OCR-ассистент для российских паспортов. Внимательно прочитай все данные с фотографии паспорта РФ и верни ТОЛЬКО JSON без лишнего текста, комментариев и markdown-блоков.

Структура ответа:
{
  "last_name": "ФАМИЛИЯ (кириллицей, прописными)",
  "first_name": "ИМЯ (кириллицей, прописными)",
  "patronymic": "ОТЧЕСТВО (кириллицей, прописными)",
  "full_name": "ФАМИЛИЯ ИМЯ ОТЧЕСТВО",
  "birth_date": "ГГГГ-ММ-ДД",
  "birth_date_display": "ДД.ММ.ГГГГ",
  "sex": "МУЖ или ЖЕН",
  "birth_place": "место рождения как в паспорте",
  "series": "4-значная серия без пробела",
  "number": "6-значный номер",
  "issue_date": "ДД.ММ.ГГГГ",
  "issued_by": "кем выдан — полный текст органа",
  "unit_code": "XXX-XXX",
  "reg_address": "адрес регистрации если виден на фото, иначе пустая строка"
}

Если поле не видно на фото — ставь пустую строку "". Не выдумывай данные. Верни ТОЛЬКО JSON.`;

  let lastError = null;

  // 1. Gemini Vision (быстро, нативная поддержка OCR)
  if (GEMINI_API_KEY) {
    const geminiModels = ['gemini-3.8-flash', 'gemini-3.5-flash-lite', 'gemini-flash-latest'];
    for (const modelName of geminiModels) {
      try {
        console.log(`[ai-proxy] Trying Gemini Vision (${modelName}) for passport scan...`);
        const url = `https://generativelanguage.googleapis.com/v1beta/models/${modelName}:generateContent?key=${GEMINI_API_KEY}`;
        const response = await fetch(url, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            contents: [{
              parts: [
                { inline_data: { mime_type: mimeType, data: imageBase64 } },
                { text: PASSPORT_PROMPT }
              ]
            }],
            generationConfig: { temperature: 0.1, maxOutputTokens: 1000 }
          }),
          signal: AbortSignal.timeout(12000)
        });

        if (response.ok) {
          const data = await response.json();
          let content = data?.candidates?.[0]?.content?.parts?.[0]?.text?.trim() || '';
          content = content
            .replace(/^```(?:json)?\s*/i, '')
            .replace(/\s*```\s*$/, '')
            .trim();
          if (content) {
            const parsed = JSON.parse(content);
            if (!parsed.full_name && (parsed.last_name || parsed.first_name)) {
              parsed.full_name = [parsed.last_name, parsed.first_name, parsed.patronymic]
                .filter(Boolean).join(' ');
            }
            return parsed;
          }
        } else {
          const errText = await response.text();
          console.warn(`[ai-proxy] Gemini Vision (${modelName}) status ${response.status}:`, errText);
          lastError = new Error(`Gemini Vision ${modelName} failed: ${response.status} - ${errText}`);
        }
      } catch (err) {
        console.warn(`[ai-proxy] Gemini Vision (${modelName}) error:`, err.message);
        lastError = err;
      }
    }
  }

  // 2. Fallback: Zhipu GLM-4V
  if (ZHIPU_API_KEY) {
    const visionModels = ['glm-4v-flash', 'glm-4v', 'glm-4v-plus'];
    for (const modelName of visionModels) {
      try {
        console.log(`[ai-proxy] Trying Zhipu Vision (${modelName}) for passport scan...`);
        const response = await fetch('https://open.bigmodel.cn/api/paas/v4/chat/completions', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${ZHIPU_API_KEY}`
          },
          body: JSON.stringify({
            model: modelName,
            messages: [{
              role: 'user',
              content: [
                {
                  type: 'image_url',
                  image_url: { url: `data:${mimeType};base64,${imageBase64}` }
                },
                { type: 'text', text: PASSPORT_PROMPT }
              ]
            }],
            temperature: 0.1,
            max_tokens: 1000,
          }),
          signal: AbortSignal.timeout(8000)
        });

        if (response.ok) {
          const data = await response.json();
          let content = data?.choices?.[0]?.message?.content?.trim() || '';
          content = content
            .replace(/^```(?:json)?\s*/i, '')
            .replace(/\s*```\s*$/, '')
            .trim();
          if (content) {
            const parsed = JSON.parse(content);
            if (!parsed.full_name && (parsed.last_name || parsed.first_name)) {
              parsed.full_name = [parsed.last_name, parsed.first_name, parsed.patronymic]
                .filter(Boolean).join(' ');
            }
            return parsed;
          }
        } else {
          const errText = await response.text();
          console.warn(`[ai-proxy] Zhipu Vision (${modelName}) status ${response.status}:`, errText);
          lastError = new Error(`Zhipu Vision ${modelName} failed: ${response.status} - ${errText}`);
          if (response.status === 429 || response.status === 401) break;
        }
      } catch (err) {
        console.warn(`[ai-proxy] Zhipu Vision (${modelName}) error:`, err.message);
        lastError = err;
      }
    }
  }

  throw lastError || new Error('Все vision-модели недоступны или не сконфигурированы.');
}


/**
 * Распознавание выписки ЕГРН через AI Vision.
 * Принимает base64-строку PDF или изображения, возвращает структурированные поля ЕГРН.
 * Gemini поддерживает PDF нативно (application/pdf inline_data).
 */
async function handleScanEgrn(fileBase64, mimeType, pagesBase64 = []) {
  const EGRN_PROMPT = `Ты — точный OCR-ассистент для российских выписок из ЕГРН (Единый государственный реестр недвижимости).
Внимательно прочитай весь документ и верни ТОЛЬКО JSON без лишнего текста, комментариев и markdown-блоков.

Структура ответа:
{
  "cadastral_number": "кадастровый номер объекта, например 77:01:0001001:123",
  "address": "полный адрес объекта как в выписке",
  "area_total": 54.3,
  "property_type": "apartment | house | land | room | commercial",
  "floor": null,
  "floors_total": null,
  "owners": [
    {
      "full_name": "ФИО правообладателя прописными буквами",
      "share": "1/1",
      "ownership_type": "единоличная | долевая | совместная",
      "ownership_basis": "основание возникновения права",
      "registration_date": "ДД.ММ.ГГГГ",
      "passport_series": "",
      "passport_number": "",
      "inn": "",
      "snils": ""
    }
  ],
  "encumbrances": "Не зарегистрированы",
  "registration_number": "",
  "issue_date": "ДД.ММ.ГГГГ",
  "notes": ""
}

Если поле не найдено — ставь null или пустую строку. Верни ТОЛЬКО JSON.`;

  let lastError = null;

  // 1. Gemini Vision (нативная поддержка PDF и многостраничных документов)
  if (GEMINI_API_KEY) {
    const geminiModels = ['gemini-3.8-flash', 'gemini-3.5-flash-lite', 'gemini-flash-latest'];
    for (const modelName of geminiModels) {
      try {
        console.log(`[ai-proxy] Trying Gemini Vision (${modelName}) for EGRN scan...`);
        const url = `https://generativelanguage.googleapis.com/v1beta/models/${modelName}:generateContent?key=${GEMINI_API_KEY}`;
        
        let parts = [];
        if (Array.isArray(pagesBase64) && pagesBase64.length > 0) {
          parts = pagesBase64.slice(0, 6).map(img => ({
            inline_data: { mime_type: img.mime || 'image/jpeg', data: img.data }
          }));
        } else if (fileBase64) {
          parts = [{ inline_data: { mime_type: mimeType || 'application/pdf', data: fileBase64 } }];
        }
        parts.push({ text: EGRN_PROMPT });

        const response = await fetch(url, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            contents: [{ parts }],
            generationConfig: { temperature: 0.05, maxOutputTokens: 3000 }
          }),
          signal: AbortSignal.timeout(15000)
        });

        if (response.ok) {
          const data = await response.json();
          let content = data?.candidates?.[0]?.content?.parts?.[0]?.text?.trim() || '';
          content = content.replace(/^```(?:json)?\s*/i, '').replace(/\s*```\s*$/, '').trim();
          if (content) {
            const parsed = JSON.parse(content);
            if (!Array.isArray(parsed.owners)) parsed.owners = [];
            if (parsed.area_total && typeof parsed.area_total === 'string') {
              parsed.area_total = parseFloat(parsed.area_total.replace(',', '.')) || null;
            }
            return parsed;
          }
        } else {
          const errText = await response.text();
          console.warn(`[ai-proxy] Gemini Vision (${modelName}) status ${response.status}:`, errText);
          lastError = new Error(`Gemini Vision ${modelName} failed: ${response.status} - ${errText}`);
        }
      } catch (err) {
        console.warn(`[ai-proxy] Gemini Vision (${modelName}) error:`, err.message);
        lastError = err;
      }
    }
  }

  // 2. Fallback: Zhipu GLM-4V
  let zhipuImages = [];
  if (Array.isArray(pagesBase64) && pagesBase64.length > 0) {
    zhipuImages = pagesBase64.map(p => ({
      type: 'image_url',
      image_url: { url: `data:${p.mime || 'image/jpeg'};base64,${p.data}` }
    }));
  } else if (fileBase64 && (!mimeType || mimeType.startsWith('image/'))) {
    zhipuImages = [{
      type: 'image_url',
      image_url: { url: `data:${mimeType || 'image/jpeg'};base64,${fileBase64}` }
    }];
  }

  if (ZHIPU_API_KEY && zhipuImages.length > 0) {
    const visionModels = ['glm-4v-flash', 'glm-4v', 'glm-4v-plus'];
    for (const modelName of visionModels) {
      try {
        console.log(`[ai-proxy] Trying Zhipu Vision (${modelName}) for EGRN scan...`);
        const contentParts = [...zhipuImages.slice(0, 6), { type: 'text', text: EGRN_PROMPT }];

        const response = await fetch('https://open.bigmodel.cn/api/paas/v4/chat/completions', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${ZHIPU_API_KEY}`
          },
          body: JSON.stringify({
            model: modelName,
            messages: [{ role: 'user', content: contentParts }],
            temperature: 0.05,
            max_tokens: 3000,
          }),
          signal: AbortSignal.timeout(8000)
        });

        if (response.ok) {
          const data = await response.json();
          let content = data?.choices?.[0]?.message?.content?.trim() || '';
          content = content.replace(/^```(?:json)?\s*/i, '').replace(/\s*```\s*$/, '').trim();
          if (content) {
            const parsed = JSON.parse(content);
            if (!Array.isArray(parsed.owners)) parsed.owners = [];
            if (parsed.area_total && typeof parsed.area_total === 'string') {
              parsed.area_total = parseFloat(parsed.area_total.replace(',', '.')) || null;
            }
            return parsed;
          }
        } else {
          const errText = await response.text();
          console.warn(`[ai-proxy] Zhipu Vision (${modelName}) status ${response.status}:`, errText);
          lastError = new Error(`Zhipu Vision ${modelName} failed: ${response.status} - ${errText}`);
          if (response.status === 429 || response.status === 401) break;
        }
      } catch (err) {
        console.warn(`[ai-proxy] Zhipu Vision (${modelName}) error:`, err.message);
        lastError = err;
      }
    }
  }

  throw lastError || new Error('Все vision-провайдеры (Gemini, Zhipu) вернули ошибку или недоступны.');
}