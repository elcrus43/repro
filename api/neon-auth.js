/**
 * api/neon-auth.js — Vercel Serverless Function
 *
 * Аутентификация для Neon (замена Supabase Auth).
 * POST /api/neon-auth
 *
 * Тело запроса:
 *   { action: 'login',    email, password }
 *   { action: 'register', email, password, fullName }
 *   { action: 'refresh',  token }
 *   { action: 'logout',   token }
 *
 * Возвращает: { data: { user, session }, error }
 */

import { neon } from '@neondatabase/serverless';
import jwt from 'jsonwebtoken';
import bcrypt from 'bcryptjs';
import crypto from 'crypto';
import { applyCors, checkRateLimit as checkIpRateLimit } from './_security.js';
import { reportSecurityIncident } from './security-alerts.js';

const NEON_DATABASE_URL = process.env.NEON_DATABASE_URL;
const NEON_JWT_SECRET   = process.env.NEON_JWT_SECRET;

const JWT_EXPIRES_IN    = '7d';   // Время жизни токена
const SESSION_EXPIRES   = 7 * 24 * 60 * 60 * 1000; // 7 дней в мс
const BCRYPT_ROUNDS     = 10;
const DUMMY_BCRYPT_HASH = '$2a$10$N9qo8uLOickgx2ZMRZoMyeIjZAgcfl7p92ldGxad68LJZdL17lhWy';

// ─── Защита от брутфорса: ограничение попыток входа ───────────
const loginAttempts = new Map(); // key `${ip}:${email}` -> { count, lockedUntil }

function getClientIp(req) {
  const xForwardedFor = req.headers['x-forwarded-for'];
  if (xForwardedFor) return xForwardedFor.split(',')[0].trim();
  const xRealIp = req.headers['x-real-ip'];
  if (xRealIp) return xRealIp.trim();
  return req.socket?.remoteAddress || 'unknown';
}

function checkRateLimit(ip, email) {
  const key = `${ip}:${email.toLowerCase().trim()}`;
  const now = Date.now();
  const record = loginAttempts.get(key);

  if (record) {
    if (record.lockedUntil && record.lockedUntil > now) {
      const waitMinutes = Math.ceil((record.lockedUntil - now) / 60000);
      return `Слишком много неудачных попыток входа. Попробуйте через ${waitMinutes} мин.`;
    }
    if (record.lockedUntil && record.lockedUntil <= now) {
      loginAttempts.delete(key);
    }
  }
  return null;
}

function recordFailedAttempt(ip, email) {
  const key = `${ip}:${email.toLowerCase().trim()}`;
  const now = Date.now();
  const record = loginAttempts.get(key) || { count: 0, lockedUntil: 0 };
  record.count += 1;

  if (record.count >= 5) {
    record.lockedUntil = now + 15 * 60 * 1000; // Блокировка на 15 минут
  }
  loginAttempts.set(key, record);
  return record;
}

function resetFailedAttempts(ip, email) {
  const key = `${ip}:${email.toLowerCase().trim()}`;
  loginAttempts.delete(key);
}

function hashToken(token) {
  return crypto.createHash('sha256').update(token).digest('hex');
}

function makeJWT(profile) {
  return jwt.sign(
    {
      sub:    profile.id,
      email:  profile.email,
      role:   profile.role,
      status: profile.status,
      name:   profile.full_name,
    },
    NEON_JWT_SECRET,
    { expiresIn: JWT_EXPIRES_IN }
  );
}

function mapProfile(profile) {
  return {
    id:          profile.id,
    email:       profile.email,
    role:        profile.role,
    status:      profile.status,
    full_name:   profile.full_name,
    phone:       profile.phone || '',
    agency_name: profile.agency_name || '',
    inn:         profile.inn || null,
    google_calendar_connected: Boolean(profile.google_refresh_token),
    user_metadata: {
      full_name: profile.full_name,
      name:      profile.full_name,
      phone:     profile.phone || '',
    }
  };
}

export default async function handler(req, res) {
  // ─── CORS ────────────────────────────────────────────────────
  applyCors(req, res, 'POST, OPTIONS');

  if (req.method === 'OPTIONS') return res.status(200).end();
  if (req.method !== 'POST') {
    return res.status(405).json({ data: null, error: 'Method Not Allowed' });
  }

  // ─── Конфигурация ────────────────────────────────────────────
  if (!NEON_DATABASE_URL || !NEON_JWT_SECRET) {
    return res.status(500).json({ data: null, error: 'Server not configured' });
  }

  const clientIp = getClientIp(req);
  const ipLimit = checkIpRateLimit('neon-auth-global', clientIp, 40, 60 * 1000);
  if (!ipLimit.allowed) {
    return res.status(429).json({ data: null, error: 'Слишком много запросов. Повторите позже.' });
  }

  const { action, email, password, fullName, token, resetToken } = req.body || {};

  if (!action) {
    return res.status(400).json({ data: null, error: 'Missing action' });
  }

  const sql = neon(NEON_DATABASE_URL);

  try {
    // ═══ LOGIN ═══════════════════════════════════════════════════
    if (action === 'login') {
      if (!email || !password) {
        return res.status(400).json({ data: null, error: 'Email and password required' });
      }

      const clientIp = getClientIp(req);
      const rateLimitError = checkRateLimit(clientIp, email);
      if (rateLimitError) {
        return res.status(429).json({ data: null, error: rateLimitError });
      }

      // Ищем пользователя
      const rows = await sql.query(
        'SELECT * FROM profiles WHERE email = $1 LIMIT 1',
        [email.toLowerCase().trim()]
      );

      // Защита от timing attack: постоянное время выполнения bcrypt при любом результате
      const userHash = rows[0]?.password_hash || DUMMY_BCRYPT_HASH;
      const passwordOk = await bcrypt.compare(password, userHash);

      if (!rows.length || !rows[0].password_hash || !passwordOk) {
        const rec = recordFailedAttempt(clientIp, email);
        if (rec.count >= 3) {
          reportSecurityIncident({
            type: rec.lockedUntil ? 'LOGIN_BRUTEFORCE_LOCKOUT' : 'FAILED_LOGIN_REPEATED',
            details: `Неудачных попыток входа: ${rec.count} для ${email.toLowerCase().trim()}`,
            userId: rows[0]?.id || null,
            req,
            dbClient: sql
          });
        }
        return res.status(401).json({ data: null, error: 'Неверный email или пароль' });
      }

      // Успешный ввод пароля — сбрасываем счетчик ошибок
      resetFailedAttempts(clientIp, email);

      const profile = rows[0];

      // Проверяем статус
      if (profile.status === 'pending') {
        return res.status(403).json({
          data: null,
          error: 'Ваш аккаунт ожидает подтверждения администратором'
        });
      }
      if (profile.status === 'rejected') {
        return res.status(403).json({
          data: null,
          error: 'Ваш аккаунт отклонён. Обратитесь к администратору.'
        });
      }

      // Создаём JWT
      const accessToken = makeJWT(profile);
      const expiresAt = new Date(Date.now() + SESSION_EXPIRES);

      // Сохраняем сессию
      await sql.query(
        `INSERT INTO user_sessions (user_id, token_hash, expires_at)
         VALUES ($1, $2, $3)
         ON CONFLICT (token_hash) DO NOTHING`,
        [profile.id, hashToken(accessToken), expiresAt.toISOString()]
      );

      return res.status(200).json({
        data: {
          user:    mapProfile(profile),
          session: { access_token: accessToken, expires_at: expiresAt.toISOString() }
        },
        error: null
      });
    }

    // ═══ REGISTER ════════════════════════════════════════════════
    if (action === 'register') {
      const regLimit = checkIpRateLimit('neon-auth-register', clientIp, 5, 15 * 60 * 1000);
      if (!regLimit.allowed) {
        return res.status(429).json({ data: null, error: 'Слишком много попыток регистрации. Попробуйте позже.' });
      }
      if (!email || !password) {
        return res.status(400).json({ data: null, error: 'Email and password required' });
      }

      if (password.length < 8) {
        return res.status(400).json({ data: null, error: 'Пароль должен содержать не менее 8 символов' });
      }

      // Проверяем уникальность email
      const existing = await sql.query(
        'SELECT id FROM profiles WHERE email = $1 LIMIT 1',
        [email.toLowerCase().trim()]
      );
      if (existing.length) {
        return res.status(409).json({ data: null, error: 'Пользователь с таким email уже существует' });
      }

      const passwordHash = await bcrypt.hash(password, BCRYPT_ROUNDS);
      const name = fullName || email.split('@')[0];

      const inserted = await sql.query(
        `INSERT INTO profiles (email, password_hash, full_name, role, status)
         VALUES ($1, $2, $3, 'realtor', 'pending')
         RETURNING *`,
        [email.toLowerCase().trim(), passwordHash, name]
      );

      const profile = inserted[0];

      return res.status(201).json({
        data: {
          user:    mapProfile(profile),
          session: null,
          pending: true,
          message: 'Регистрация успешна. Ваш аккаунт ожидает подтверждения администратором.'
        },
        error: null
      });
    }

    // ═══ REFRESH ═════════════════════════════════════════════════
    if (action === 'refresh') {
      if (!token) {
        return res.status(400).json({ data: null, error: 'Token required' });
      }

      let payload;
      try {
        // ignoreExpiration — чтобы можно было обновить даже истёкший токен
        payload = jwt.verify(token, NEON_JWT_SECRET, { ignoreExpiration: true });
      } catch {
        return res.status(401).json({ data: null, error: 'Invalid token' });
      }

      // Проверяем что сессия ещё существует
      const sessions = await sql.query(
        'SELECT * FROM user_sessions WHERE token_hash = $1 AND expires_at > NOW() LIMIT 1',
        [hashToken(token)]
      );
      if (!sessions.length) {
        return res.status(401).json({ data: null, error: 'Session expired or not found' });
      }

      // Получаем профиль
      const profiles = await sql.query(
        'SELECT * FROM profiles WHERE id = $1 LIMIT 1',
        [payload.sub]
      );
      if (!profiles.length) {
        return res.status(401).json({ data: null, error: 'User not found' });
      }

      const profile = profiles[0];
      const newToken = makeJWT(profile);
      const expiresAt = new Date(Date.now() + SESSION_EXPIRES);

      // Обновляем сессию (удаляем старую, создаём новую)
      await sql.query('DELETE FROM user_sessions WHERE token_hash = $1', [hashToken(token)]);
      await sql.query(
        `INSERT INTO user_sessions (user_id, token_hash, expires_at) VALUES ($1, $2, $3)`,
        [profile.id, hashToken(newToken), expiresAt.toISOString()]
      );

      return res.status(200).json({
        data: {
          user:    mapProfile(profile),
          session: { access_token: newToken, expires_at: expiresAt.toISOString() }
        },
        error: null
      });
    }

    // ═══ LOGOUT ══════════════════════════════════════════════════
    if (action === 'logout') {
      const authHeader = req.headers.authorization || '';
      const bearerToken = authHeader.startsWith('Bearer ') ? authHeader.slice(7) : null;
      const targetToken = token || bearerToken;
      if (targetToken) {
        await sql.query('DELETE FROM user_sessions WHERE token_hash = $1', [hashToken(targetToken)]);
      }
      return res.status(200).json({ data: { success: true }, error: null });
    }

    // ═══ UPDATE PASSWORD ═════════════════════════════════════════
    if (action === 'updatePassword') {
      if (!password || password.length < 8) {
        return res.status(400).json({ data: null, error: 'Новый пароль должен содержать не менее 8 символов' });
      }

      const authHeader = req.headers.authorization || '';
      const authToken = authHeader.startsWith('Bearer ') ? authHeader.slice(7) : null;
      if (!authToken) {
        return res.status(401).json({ data: null, error: 'Unauthorized' });
      }

      let payload;
      try {
        payload = jwt.verify(authToken, NEON_JWT_SECRET);
      } catch {
        return res.status(401).json({ data: null, error: 'Invalid or expired token' });
      }

      const passwordHash = await bcrypt.hash(password, BCRYPT_ROUNDS);

      await sql.query(
        'UPDATE profiles SET password_hash = $1 WHERE id = $2',
        [passwordHash, payload.sub]
      );

      // Инвалидируем ВСЕ сессии пользователя на всех устройствах
      await sql.query('DELETE FROM user_sessions WHERE user_id = $1', [payload.sub]);

      // Создаем новую валидную сессию
      const profiles = await sql.query('SELECT * FROM profiles WHERE id = $1 LIMIT 1', [payload.sub]);
      const profile = profiles[0] || { ...payload, id: payload.sub };
      const newAccessToken = makeJWT(profile);
      const expiresAt = new Date(Date.now() + SESSION_EXPIRES);

      await sql.query(
        `INSERT INTO user_sessions (user_id, token_hash, expires_at) VALUES ($1, $2, $3)`,
        [payload.sub, hashToken(newAccessToken), expiresAt.toISOString()]
      );

      return res.status(200).json({
        data: {
          success: true,
          session: { access_token: newAccessToken, expires_at: expiresAt.toISOString() }
        },
        error: null
      });
    }

    // ═══ REQUEST SINGLE-USE PASSWORD RESET ═══════════════════════
    if (action === 'requestPasswordReset') {
      if (!email) {
        return res.status(400).json({ data: null, error: 'Email required' });
      }
      const normalizedEmail = email.toLowerCase().trim();
      const resetLimit = checkIpRateLimit('neon-auth-reset-req', `${clientIp}:${normalizedEmail}`, 3, 15 * 60 * 1000);
      if (!resetLimit.allowed) {
        return res.status(429).json({ data: null, error: 'Слишком много запросов на сброс пароля. Попробуйте позже.' });
      }

      // Всегда возвращаем одинаковый ответ, чтобы не раскрывать наличие email в базе
      const genericResp = {
        data: { success: true, message: 'Если аккаунт существует, одноразовая ссылка для сброса пароля сформирована.' },
        error: null
      };

      const rows = await sql.query(
        'SELECT id, email, status FROM profiles WHERE email = $1 LIMIT 1',
        [normalizedEmail]
      );
      if (!rows.length || rows[0].status === 'rejected') {
        return res.status(200).json(genericResp);
      }

      await sql.query(`
        CREATE TABLE IF NOT EXISTS password_reset_tokens (
          id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
          user_id UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
          token_hash TEXT NOT NULL UNIQUE,
          expires_at TIMESTAMPTZ NOT NULL,
          used_at TIMESTAMPTZ,
          created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
        )
      `);

      // Инвалидируем предыдущие неиспользованные ссылки пользователя
      await sql.query(
        'UPDATE password_reset_tokens SET used_at = NOW() WHERE user_id = $1 AND used_at IS NULL',
        [rows[0].id]
      );

      const rawResetToken = crypto.randomBytes(32).toString('hex');
      const tokenHash = hashToken(rawResetToken);
      const expiresAt = new Date(Date.now() + 30 * 60 * 1000); // 30 минут

      await sql.query(
        `INSERT INTO password_reset_tokens (user_id, token_hash, expires_at) VALUES ($1, $2, $3)`,
        [rows[0].id, tokenHash, expiresAt.toISOString()]
      );

      const origin = process.env.APP_URL || 'https://reacrm.ru';
      const resetLink = `${origin}/#/update-password?reset_token=${rawResetToken}`;

      // Логируем запрос сброса (без самого токена)
      reportSecurityIncident({
        type: 'PASSWORD_RESET_REQUESTED',
        details: `Запрошена одноразовая ссылка сброса пароля для ${normalizedEmail}`,
        userId: rows[0].id,
        req,
        dbClient: sql
      });

      // Отправляем ссылку только в Telegram-бот владельца, если настроено (в ответ API токен никогда не отдаём)
      const tgToken = process.env.TELEGRAM_SECURITY_BOT_TOKEN || process.env.ALERT_BOT_TOKEN;
      const tgChat = process.env.TELEGRAM_SECURITY_CHAT_ID || process.env.REALTOR_CHAT_ID;
      if (tgToken && tgChat && normalizedEmail === (process.env.ADMIN_EMAIL || 'yelchugin@gmail.com').toLowerCase()) {
        fetch(`https://api.telegram.org/bot${tgToken}/sendMessage`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            chat_id: tgChat,
            text: `Одноразовая ссылка сброса пароля REA CRM (действует 30 мин):\n${resetLink}`,
            disable_web_page_preview: true
          })
        }).catch(() => {});
      }

      return res.status(200).json(genericResp);
    }

    // ═══ CONFIRM SINGLE-USE PASSWORD RESET ═══════════════════════
    if (action === 'confirmPasswordReset') {
      const confirmLimit = checkIpRateLimit('neon-auth-reset-confirm', clientIp, 10, 15 * 60 * 1000);
      if (!confirmLimit.allowed) {
        return res.status(429).json({ data: null, error: 'Слишком много попыток. Попробуйте позже.' });
      }
      if (!resetToken || typeof resetToken !== 'string' || resetToken.length < 32) {
        return res.status(400).json({ data: null, error: 'Недействительная ссылка сброса пароля' });
      }
      if (!password || password.length < 8) {
        return res.status(400).json({ data: null, error: 'Новый пароль должен содержать не менее 8 символов' });
      }

      const tokenHash = hashToken(resetToken);
      const consumed = await sql.query(
        `UPDATE password_reset_tokens
         SET used_at = NOW()
         WHERE token_hash = $1 AND used_at IS NULL AND expires_at > NOW()
         RETURNING user_id`,
        [tokenHash]
      );

      if (!consumed || !consumed.length) {
        return res.status(400).json({ data: null, error: 'Ссылка сброса недействительна, истекла или уже использована' });
      }

      const targetUserId = consumed[0].user_id;
      const passwordHash = await bcrypt.hash(password, BCRYPT_ROUNDS);
      await sql.query('UPDATE profiles SET password_hash = $1 WHERE id = $2', [passwordHash, targetUserId]);
      await sql.query('DELETE FROM user_sessions WHERE user_id = $1', [targetUserId]);

      reportSecurityIncident({
        type: 'PASSWORD_RESET_COMPLETED',
        details: 'Пароль успешно сброшен по одноразовой ссылке; все активные сессии отозваны',
        userId: targetUserId,
        req,
        dbClient: sql
      });

      return res.status(200).json({ data: { success: true }, error: null });
    }

    return res.status(400).json({ data: null, error: `Unknown action: ${action}` });

  } catch (err) {
    console.error('[neon-auth] Error:', err.message);
    return res.status(500).json({ data: null, error: 'Internal server error' });
  }
}
