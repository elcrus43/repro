import { describe, expect, it } from 'vitest';
import {
  extractQuarterCadNumber,
  extractStreetFromAddress,
  lookupRosreestrCma,
} from '../../api/_rosreestr-cma.js';

describe('Rosreestr CMA lookup', () => {
  it('extracts cadastral quarter from full cadastral number', () => {
    expect(extractQuarterCadNumber('43:40:000515:123')).toBe('43:40:000515');
    expect(extractQuarterCadNumber('43:40:001028')).toBe('43:40:001028');
    expect(extractQuarterCadNumber('')).toBeNull();
  });

  it('extracts normalized street name from address without house number', () => {
    expect(extractStreetFromAddress('г. Киров, ул. Московская, д. 102в')).toBe('московская');
    expect(extractStreetFromAddress('Кировская обл, г Киров, Чистопрудненская ул., 15')).toBe('чистопрудненская');
  });

  it('matches Kirov property by cadastral quarter', async () => {
    const res = await lookupRosreestrCma({
      city: 'Киров',
      cadastral_number: '43:40:000515:45',
      total_area: 50,
      price: 7500000,
    });
    expect(res).toBeTruthy();
    expect(res.match_level).toBe('quarter');
    expect(res.quarter_cad_number).toBe('43:40:000515');
    expect(res.median_price_per_sqm).toBeGreaterThan(0);
    expect(res.deals_count).toBeGreaterThan(0);
    expect(res.nspd_url).toContain('43%3A40%3A000515');
    expect(res.estimated_price).toBe(Math.round(res.median_price_per_sqm * 50));
  });

  it('matches Kirov property by street name', async () => {
    const res = await lookupRosreestrCma({
      city: 'Киров',
      address: 'г. Киров, ул. Московская, д. 10',
      total_area: 40,
      price: 5200000,
    });
    expect(res).toBeTruthy();
    expect(res.match_level).toBe('street');
    expect(res.match_label.toLowerCase()).toContain('московская');
    expect(res.median_price_per_sqm).toBeGreaterThan(0);
  });

  it('falls back to city weighted median when street is unknown', async () => {
    const res = await lookupRosreestrCma({
      city: 'Киров',
      address: 'г. Киров, ул. Несуществующаяулица, д. 1',
      total_area: 45,
      price: 6000000,
    });
    expect(res).toBeTruthy();
    expect(res.match_level).toBe('city');
    expect(res.deals_count).toBeGreaterThan(100);
    expect(res.median_price_per_sqm).toBeGreaterThan(0);
  });
});
