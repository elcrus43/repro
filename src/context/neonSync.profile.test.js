import { describe, it, expect, vi, beforeEach } from 'vitest';

const mockUpdate = vi.fn();

vi.mock('../lib/neon', () => ({
  neonDb: {
    update: (...args) => mockUpdate(...args),
  },
}));

import { syncAction } from './neonSync';

describe('neonSync UPDATE_PROFILE', () => {
  beforeEach(() => {
    mockUpdate.mockReset();
    mockUpdate.mockResolvedValue({ data: [{}], error: null });
  });

  it('saves full_name, phone, agency_name, inn and passport_details when provided', async () => {
    const ok = await syncAction({
      type: 'UPDATE_PROFILE',
      profile: {
        id: '11111111-1111-4111-8111-111111111111',
        full_name: 'Иванов Иван Иванович',
        phone: '+7 (909) 130-40-90',
        agency_name: 'АН «Новый Дом»',
        inn: '434500000000',
        passport_details: { tax_status: 'Самозанятый' },
      },
    });

    expect(ok).toBe(true);
    expect(mockUpdate).toHaveBeenCalledTimes(1);
    expect(mockUpdate).toHaveBeenCalledWith(
      'profiles',
      '11111111-1111-4111-8111-111111111111',
      {
        full_name: 'Иванов Иван Иванович',
        phone: '+7 (909) 130-40-90',
        agency_name: 'АН «Новый Дом»',
        inn: '434500000000',
        passport_details: { tax_status: 'Самозанятый' },
      }
    );
  });

  it('does not overwrite full_name, phone or agency_name on partial google_refresh_token update', async () => {
    const ok = await syncAction({
      type: 'UPDATE_PROFILE',
      profile: {
        id: '11111111-1111-4111-8111-111111111111',
        google_refresh_token: 'connected',
      },
    });

    expect(ok).toBe(true);
    expect(mockUpdate).not.toHaveBeenCalled();
  });

  it('updates only passport_details without wiping name, phone or agency', async () => {
    const ok = await syncAction({
      type: 'UPDATE_PROFILE',
      profile: {
        id: '11111111-1111-4111-8111-111111111111',
        passport_details: { social_accounts: { telegram: { enabled: true } } },
      },
    });

    expect(ok).toBe(true);
    expect(mockUpdate).toHaveBeenCalledTimes(1);
    expect(mockUpdate).toHaveBeenCalledWith(
      'profiles',
      '11111111-1111-4111-8111-111111111111',
      {
        passport_details: { social_accounts: { telegram: { enabled: true } } },
      }
    );
  });
});
