/* global process, Buffer */
/**
 * api/site-sync.js — Интеграция ReaCRM <-> yelchugin.ru
 *
 * GET  /api/site-sync  — отдаёт публичные поля квартир с publish_on_site = TRUE
 * POST /api/site-sync  — принимает заявку покупателя с yelchugin.ru и создаёт клиента + задачу в CRM
 *
 * Авторизация: заголовок X-Sync-Secret или Authorization: Bearer <SITE_SYNC_SECRET>
 */

import { neon } from '@neondatabase/serverless';
import crypto from 'crypto';
import jwt from 'jsonwebtoken';

const NEON_DATABASE_URL = process.env.NEON_DATABASE_URL;

function safeEqual(a, b) {
  if (!a || !b) return false;
  const bufA = Buffer.from(String(a));
  const bufB = Buffer.from(String(b));
  if (bufA.length !== bufB.length) return false;
  return crypto.timingSafeEqual(bufA, bufB);
}

function checkAuth(req) {
  const expected = process.env.SITE_SYNC_SECRET;
  if (!expected) {
    return { ok: false, status: 503, error: 'SITE_SYNC_SECRET is not configured' };
  }
  const headerSecret = req.headers['x-sync-secret'] || '';
  const authHeader = req.headers['authorization'] || '';
  const bearer = authHeader.startsWith('Bearer ') ? authHeader.slice(7).trim() : '';

  if (safeEqual(headerSecret, expected) || safeEqual(bearer, expected)) {
    return { ok: true };
  }
  return { ok: false, status: 401, error: 'Unauthorized' };
}

export function sanitizePublicAddress(address) {
  if (!address || typeof address !== 'string') return '';
  return address
    .replace(/,\s*(?:кв\.?|квартира|ком\.?|комната|оф\.?|офис)\s*№?\s*\d+[а-яА-Яa-zA-Z0-9/-]*/gi, '')
    .replace(/\s+(?:кв\.?|квартира)\s*№?\s*\d+[а-яА-Яa-zA-Z0-9/-]*/gi, '')
    .replace(/,\s*$/, '')
    .trim();
}

function normalizePhoneDigits(phone) {
  const digits = String(phone || '').replace(/\D/g, '');
  if (digits.length >= 10) return digits.slice(-10);
  return digits;
}

async function sendTelegramLeadNotification(text) {
  const token = process.env.TELEGRAM_BOT_TOKEN || process.env.TELEGRAM_SECURITY_BOT_TOKEN;
  const chatId = process.env.TELEGRAM_ADMIN_CHAT_ID || process.env.TELEGRAM_SECURITY_CHAT_ID;
  if (!token || !chatId) return;

  try {
    await fetch(`https://api.telegram.org/bot${token}/sendMessage`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        chat_id: chatId,
        text,
        disable_web_page_preview: true,
      }),
    });
  } catch (err) {
    console.error('[site-sync] Telegram notify error:', err?.message || err);
  }
}

export default async function handler(req, res) {
  if (req.method === 'OPTIONS') {
    return res.status(204).end();
  }

  // Триггер мгновенной синхронизации на yelchugin.ru от авторизованного пользователя ReaCRM
  if (req.method === 'POST' && req.query?.action === 'trigger') {
    const authHeader = req.headers['authorization'] || '';
    const token = authHeader.startsWith('Bearer ') ? authHeader.slice(7).trim() : '';
    const jwtSecret = process.env.NEON_JWT_SECRET;
    const syncSecret = process.env.SITE_SYNC_SECRET;
    if (!token || !jwtSecret || !syncSecret) {
      return res.status(401).json({ ok: false, error: 'Unauthorized' });
    }
    try {
      jwt.verify(token, jwtSecret);
    } catch {
      return res.status(401).json({ ok: false, error: 'Invalid token' });
    }
    try {
      const wpResp = await fetch('https://yelchugin.ru/wp-json/yelchugin/v1/reacrm-sync', {
        method: 'POST',
        headers: {
          'X-Sync-Secret': syncSecret,
          'Content-Type': 'application/json',
          'User-Agent': 'ReaCRM-Sync/1.0',
        },
        body: '{}',
      });
      const wpData = await wpResp.json().catch(() => ({}));
      return res.status(wpResp.ok ? 200 : 502).json({ ok: wpResp.ok, wp: wpData });
    } catch (err) {
      return res.status(502).json({ ok: false, error: err?.message || 'WP sync failed' });
    }
  }

  const auth = checkAuth(req);
  if (!auth.ok) {
    return res.status(auth.status).json({ ok: false, error: auth.error });
  }

  if (!NEON_DATABASE_URL) {
    return res.status(500).json({ ok: false, error: 'NEON_DATABASE_URL is not configured' });
  }

  const sql = neon(NEON_DATABASE_URL);

  try {
    if (req.method === 'GET') {
      const rows = await sql.query(`
        SELECT
          id,
          status,
          property_type,
          property_kind,
          market_type,
          city,
          district,
          microdistrict,
          address,
          residential_complex,
          price,
          rooms,
          area_total,
          area_living,
          area_kitchen,
          floor,
          floor_total,
          floors_total,
          building_type,
          year_built,
          build_year,
          renovation,
          bathroom,
          balcony,
          parking,
          furniture,
          mortgage,
          mortgage_available,
          matcapital_available,
          certificate_available,
          docs_ready,
          sale_type,
          deal_type,
          description,
          images,
          floorplan_images,
          elevator_type,
          has_elevator,
          has_garbage_chute,
          ceiling_height,
          house_series,
          developer,
          management_company,
          apartments_count,
          land_area,
          snt_name,
          house_area,
          house_floors,
          house_material,
          house_condition,
          house_build_year,
          has_electricity,
          electricity_kw,
          has_water,
          water_type,
          has_gas,
          gas_type,
          has_sewage,
          sewage_type,
          latitude,
          longitude,
          updated_at,
          created_at
        FROM properties
        WHERE publish_on_site = TRUE
        ORDER BY updated_at DESC NULLS LAST, created_at DESC
      `);

      const items = (rows || []).map((row) => ({
        ...row,
        address: sanitizePublicAddress(row.address),
        is_sold: row.status === 'sold' || row.status === 'archived',
      }));

      return res.status(200).json({
        ok: true,
        count: items.length,
        items,
      });
    }

    if (req.method === 'POST') {
      const body = typeof req.body === 'string' ? JSON.parse(req.body || '{}') : (req.body || {});
      const name = String(body.name || '').trim();
      const phone = String(body.phone || '').trim();
      const message = String(body.message || '').trim();
      const propertyId = body.property_id ? String(body.property_id).trim() : null;
      const propertyTitle = String(body.property_title || '').trim();
      const pageUrl = String(body.page_url || '').trim();

      if (!name || !phone) {
        return res.status(400).json({ ok: false, error: 'name and phone are required' });
      }

      let realtorId = null;
      if (propertyId) {
        const propRows = await sql.query(
          `SELECT realtor_id FROM properties WHERE id = $1 LIMIT 1`,
          [propertyId]
        );
        if (propRows?.[0]?.realtor_id) {
          realtorId = propRows[0].realtor_id;
        }
      }

      if (!realtorId) {
        const profRows = await sql.query(`SELECT id FROM profiles ORDER BY created_at ASC LIMIT 1`);
        realtorId = profRows?.[0]?.id || null;
      }

      if (!realtorId) {
        return res.status(500).json({ ok: false, error: 'No realtor profile found' });
      }

      const phoneTail = normalizePhoneDigits(phone);
      let clientId = null;

      if (phoneTail.length >= 10) {
        const existing = await sql.query(
          `SELECT id FROM clients WHERE realtor_id = $1 AND regexp_replace(COALESCE(phone, ''), '\\D', '', 'g') LIKE '%' || $2 LIMIT 1`,
          [realtorId, phoneTail]
        );
        if (existing?.[0]?.id) {
          clientId = existing[0].id;
        }
      }

      const leadSummary = [
        propertyTitle ? `Объект: ${propertyTitle}` : '',
        pageUrl ? `Страница: ${pageUrl}` : '',
        message ? `Комментарий: ${message}` : '',
      ].filter(Boolean).join('\n');

      if (!clientId) {
        const insertedClient = await sql.query(
          `INSERT INTO clients (realtor_id, full_name, phone, client_type, source, notes, status)
           VALUES ($1, $2, $3, 'buyer', 'yelchugin.ru', $4, 'active')
           RETURNING id`,
          [realtorId, name, phone, leadSummary || 'Заявка с сайта yelchugin.ru']
        );
        clientId = insertedClient?.[0]?.id || null;
      }

      const taskTitle = propertyTitle
        ? `Заявка с сайта по квартире: ${propertyTitle}`
        : `Заявка с сайта yelchugin.ru от ${name}`;

      const insertedTask = await sql.query(
        `INSERT INTO tasks (realtor_id, client_id, property_id, title, description, priority, status, due_date)
         VALUES ($1, $2, $3, $4, $5, 'high', 'pending', NOW() + INTERVAL '1 hour')
         RETURNING id`,
        [
          realtorId,
          clientId,
          propertyId,
          taskTitle,
          `Клиент: ${name}\nТелефон: ${phone}\n${leadSummary}`,
        ]
      );

      await sendTelegramLeadNotification(
        `🏠 Заявка с yelchugin.ru\n👤 ${name}\n📞 ${phone}${propertyTitle ? `\n📍 ${propertyTitle}` : ''}${message ? `\n💬 ${message}` : ''}${pageUrl ? `\n🔗 ${pageUrl}` : ''}`
      );

      return res.status(200).json({
        ok: true,
        client_id: clientId,
        task_id: insertedTask?.[0]?.id || null,
      });
    }

    return res.status(405).json({ ok: false, error: 'Method not allowed' });
  } catch (err) {
    console.error('[site-sync] Error:', err);
    return res.status(500).json({ ok: false, error: err?.message || 'Internal server error' });
  }
}
