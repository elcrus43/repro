import { describe, it, expect, beforeEach, afterEach } from 'vitest';
import handler, { sanitizePublicAddress } from '../../api/site-sync.js';

function createRes() {
  const res = {
    statusCode: 200,
    body: null,
    status(code) {
      this.statusCode = code;
      return this;
    },
    json(data) {
      this.body = data;
      return this;
    },
    end() {
      return this;
    },
  };
  return res;
}

describe('api/site-sync', () => {
  const origSecret = process.env.SITE_SYNC_SECRET;

  beforeEach(() => {
    process.env.SITE_SYNC_SECRET = 'test-secret-123';
  });

  afterEach(() => {
    if (origSecret === undefined) {
      delete process.env.SITE_SYNC_SECRET;
    } else {
      process.env.SITE_SYNC_SECRET = origSecret;
    }
  });

  it('sanitizePublicAddress removes apartment numbers', () => {
    expect(sanitizePublicAddress('г. Киров, ул. Ленина, д. 102, кв. 45')).toBe('г. Киров, ул. Ленина, д. 102');
    expect(sanitizePublicAddress('ул. Воровского 50 квартира 12а')).toBe('ул. Воровского 50');
    expect(sanitizePublicAddress('ул. Московская, 15')).toBe('ул. Московская, 15');
  });

  it('returns 401 when secret header is missing or invalid', async () => {
    const req = { method: 'GET', headers: {} };
    const res = createRes();
    await handler(req, res);
    expect(res.statusCode).toBe(401);
    expect(res.body.ok).toBe(false);
  });

  it('returns 503 when SITE_SYNC_SECRET is not configured', async () => {
    delete process.env.SITE_SYNC_SECRET;
    const req = { method: 'GET', headers: { 'x-sync-secret': 'anything' } };
    const res = createRes();
    await handler(req, res);
    expect(res.statusCode).toBe(503);
  });
});
