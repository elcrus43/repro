/**
 * api/_security.js - Shared server-side security helpers for Vercel Serverless Functions.
 */

const ALLOWED_ORIGINS = new Set([
  'https://reacrm.ru',
  'https://www.reacrm.ru',
  'http://localhost:5173',
  'http://localhost:3000',
  'http://127.0.0.1:5173',
  'http://127.0.0.1:3000',
  'capacitor://localhost',
  'http://localhost',
  'https://localhost',
]);

const LOCALHOST_ORIGIN_RE = /^https?:\/\/(?:localhost|127\.0\.0\.1)(?::\d{1,5})?$/;

export function applyCors(req, res, methods = 'POST, OPTIONS') {
  const origin = req?.headers?.origin || '';
  if (
    origin &&
    (ALLOWED_ORIGINS.has(origin) ||
      origin.endsWith('.vercel.app') ||
      LOCALHOST_ORIGIN_RE.test(origin))
  ) {
    res.setHeader('Access-Control-Allow-Origin', origin);
    res.setHeader('Vary', 'Origin');
  }
  res.setHeader('Access-Control-Allow-Methods', methods);
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type, Authorization, X-Sync-Secret');
}

export function getClientIp(req) {
  if (!req || !req.headers) return 'unknown';
  const forwarded = req.headers['x-forwarded-for'];
  if (forwarded) return String(forwarded).split(',')[0].trim();
  return req.headers['x-real-ip'] || req.socket?.remoteAddress || 'unknown';
}

const rateBuckets = new Map();

/**
 * Simple in-memory sliding-window rate limiter per bucket+key.
 * Returns { allowed: boolean, retryAfterSec: number }.
 */
export function checkRateLimit(bucket, key, maxReqs = 60, windowMs = 60 * 1000) {
  const now = Date.now();
  const fullKey = `${bucket}:${key}`;
  let record = rateBuckets.get(fullKey);

  if (!record || now > record.resetAt) {
    record = { count: 1, resetAt: now + windowMs };
    rateBuckets.set(fullKey, record);
    if (rateBuckets.size > 5000) {
      for (const [k, v] of rateBuckets.entries()) {
        if (now > v.resetAt) rateBuckets.delete(k);
      }
    }
    return { allowed: true, retryAfterSec: 0 };
  }

  record.count += 1;
  if (record.count > maxReqs) {
    return {
      allowed: false,
      retryAfterSec: Math.max(1, Math.ceil((record.resetAt - now) / 1000)),
    };
  }
  return { allowed: true, retryAfterSec: 0 };
}

/**
 * Strict raster image data URL validation (blocks image/svg+xml XSS).
 */
export function isSafeRasterDataUrl(url, maxLen = 500000) {
  if (typeof url !== 'string' || url.length > maxLen) return false;
  return /^data:image\/(png|jpeg|jpg|webp|gif);base64,[A-Za-z0-9+/=]+$/.test(url);
}
