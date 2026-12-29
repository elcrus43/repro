import { describe, it, expect, vi, beforeEach } from 'vitest';

describe('googleCalendar cross-device auth', () => {
  beforeEach(() => {
    vi.resetModules();
    localStorage.clear();
    vi.restoreAllMocks();
  });

  it('marks calendar connected and refreshes token in background when userHasRefreshToken is true on a new device', async () => {
    const fetchMock = vi.fn().mockResolvedValue({
      ok: true,
      json: async () => ({ access_token: 'fresh-gcal-token', expires_in: 3600 }),
    });
    vi.stubGlobal('fetch', fetchMock);

    const { initCalendarAuth, isCalendarConnected } = await import('./googleCalendar');

    initCalendarAuth('neon-jwt-token', true);
    expect(isCalendarConnected()).toBe(true);

    // Wait for background refreshViaEdgeFunction
    await new Promise((r) => setTimeout(r, 20));
    expect(fetchMock).toHaveBeenCalledTimes(1);
    expect(localStorage.getItem('gcal_access_token')).toBe('fresh-gcal-token');
  });

  it('resets connected state on disconnectCalendar', async () => {
    const fetchMock = vi.fn().mockResolvedValue({ ok: true, json: async () => ({ ok: true }) });
    vi.stubGlobal('fetch', fetchMock);

    const { setCalendarToken, disconnectCalendar, isCalendarConnected } = await import('./googleCalendar');

    setCalendarToken('tok-1', 3600);
    expect(isCalendarConnected()).toBe(true);

    await disconnectCalendar();
    expect(isCalendarConnected()).toBe(false);
    expect(localStorage.getItem('gcal_access_token')).toBeNull();
  });
});
