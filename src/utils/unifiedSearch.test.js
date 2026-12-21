import { describe, it, expect, beforeEach } from 'vitest';
import {
  scoreTextMatch,
  searchCrmEntities,
  getRecentItems,
  addRecentItem,
  clearRecentItems,
} from './unifiedSearch';

describe('unifiedSearch', () => {
  beforeEach(() => {
    localStorage.clear();
  });

  describe('scoreTextMatch', () => {
    it('ranks exact > prefix > word-prefix > substring > keyword', () => {
      const exact = scoreTextMatch('ленина', ['Ленина']);
      const prefix = scoreTextMatch('ленина', ['Ленина 10']);
      const wordPrefix = scoreTextMatch('ленина', ['ул. Ленина 10']);
      const sub = scoreTextMatch('ленина', ['переулок Поленина']);
      const kw = scoreTextMatch('квартира', ['Объект'], ['квартира', 'дом']);

      expect(exact).toBeGreaterThan(prefix);
      expect(prefix).toBeGreaterThan(wordPrefix);
      expect(wordPrefix).toBeGreaterThan(sub);
      expect(kw).toBeGreaterThan(0);
      expect(scoreTextMatch('несуществует', ['Ленина 10'])).toBe(0);
    });

    it('returns 0 for empty query', () => {
      expect(scoreTextMatch('', ['Ленина'])).toBe(0);
      expect(scoreTextMatch('   ', ['Ленина'])).toBe(0);
    });
  });

  describe('searchCrmEntities', () => {
    const sampleState = {
      properties: [
        { id: 'p1', address: 'ул. Московская, 12', city: 'Киров', price: 4500000, status: 'advertising', deal_type: 'sale' },
        { id: 'p2', address: 'пр-т Строителей, 5', city: 'Киров', price: 3200000, status: 'advertising', deal_type: 'sale' },
      ],
      clients: [
        { id: 'c1', full_name: 'Иван Петров', phone: '+7 (909) 123-45-67', type: 'buyer' },
        { id: 'c2', full_name: 'Мария Сидорова', phone: '+79120001122', type: 'seller' },
      ],
      requests: [
        { id: 'r1', client_id: 'c1', status: 'active', property_types: ['apartment'], districts: ['Центр'], budget_max: 5000000, deal_type: 'buy' },
      ],
      deals: [
        { id: 'd1', title: 'Сделка на Московской', stage: 'deposit', notes: 'Аванс внесен' },
      ],
      matches: [
        { id: 'm1', property_id: 'p1', request_id: 'r1', client_id: 'c1', score: 92, status: 'new' },
        { id: 'm2', property_id: 'p2', request_id: 'r1', client_id: 'c1', score: 50, status: 'new' },
      ],
      crossServices: [],
    };

    it('returns empty arrays for empty query', () => {
      const res = searchCrmEntities('', sampleState);
      expect(res.properties).toEqual([]);
      expect(res.clients).toEqual([]);
      expect(res.requests).toEqual([]);
      expect(res.deals).toEqual([]);
      expect(res.matches).toEqual([]);
    });

    it('finds client by phone digits', () => {
      const res = searchCrmEntities('12345', sampleState);
      expect(res.clients).toHaveLength(1);
      expect(res.clients[0].id).toBe('c1');
    });

    it('finds request by linked client name and district', () => {
      expect(searchCrmEntities('Иван', sampleState).requests[0]?.id).toBe('r1');
      expect(searchCrmEntities('Центр', sampleState).requests[0]?.id).toBe('r1');
    });

    it('filters matches by score > 70 and active request', () => {
      const res = searchCrmEntities('Московская', sampleState);
      expect(res.matches).toHaveLength(1);
      expect(res.matches[0].id).toBe('m1');
    });
  });

  describe('recent items storage', () => {
    it('deduplicates and caps at 5 items', () => {
      for (let i = 1; i <= 6; i++) {
        addRecentItem({ id: `p${i}`, type: 'property', title: `Obj ${i}`, path: `/properties/${i}` });
      }
      const items = getRecentItems();
      expect(items).toHaveLength(5);
      expect(items[0].id).toBe('p6');

      addRecentItem({ id: 'p3', type: 'property', title: 'Obj 3', path: '/properties/3' });
      const updated = getRecentItems();
      expect(updated).toHaveLength(5);
      expect(updated[0].id).toBe('p3');

      clearRecentItems();
      expect(getRecentItems()).toEqual([]);
    });
  });
});
