import { describe, it, expect } from 'vitest';
import {
  CROSS_SERVICE_TEMPLATES,
  getCrossServiceTemplate,
  buildCrossServiceSearchText,
  formatCrossServiceShareText,
  getCrossServiceDate,
  getCrossServiceRequestDate,
  buildCrossServicePlannerItems,
} from './crossServices';

describe('crossServices templates and helpers', () => {
  it('defines all 13 cross-service application templates', () => {
    expect(CROSS_SERVICE_TEMPLATES).toHaveLength(13);
    const ids = new Set(CROSS_SERVICE_TEMPLATES.map(t => t.id));
    expect(ids.size).toBe(13);
  });

  it('builds search text including normalized phone and details', () => {
    const text = buildCrossServiceSearchText({
      service_type: 'auto_insurance',
      client_name: 'Иванов Пётр',
      client_phone: '79091304090',
      details: { plate_number: 'А123ВС43', insurance_type: 'ОСАГО' },
    });
    expect(text).toContain('страховка автомобиль');
    expect(text).toContain('иванов пётр');
    expect(text).toContain('а123вс43');
    expect(text).toContain('осаго');
  });

  it('formats shareable application text cleanly without em-dashes', () => {
    const tpl = getCrossServiceTemplate('rentier_insurance');
    expect(tpl.id).toBe('rentier_insurance');
    const txt = formatCrossServiceShareText({
      service_type: 'rentier_insurance',
      details: {
        owner_name: 'Сидорова Анна',
        owner_phone: '79091304090',
        agent_email: 'agent@reacrm.ru',
        insurance_cost: '3685',
      },
      notes: 'Срочно до пятницы',
    });
    expect(txt).toContain('Страховка квартиры РАНТЬЕ');
    expect(txt).toContain('Сидорова Анна');
    expect(txt).toContain('3685');
    expect(txt).not.toContain('—');
  });

  it('extracts service date from service_date, acceptance_date, rent_start_date and move_datetime', () => {
    expect(getCrossServiceDate({ details: { service_date: '2026-11-28' } })).toEqual({
      dateStr: '2026-11-28',
      rawDate: '2026-11-28',
    });
    expect(getCrossServiceDate({ details: { acceptance_date: '2026-12-01' } })).toEqual({
      dateStr: '2026-12-01',
      rawDate: '2026-12-01',
    });
    expect(getCrossServiceDate({ details: { rent_start_date: '2026-12-05' } })).toEqual({
      dateStr: '2026-12-05',
      rawDate: '2026-12-05',
    });
    expect(getCrossServiceDate({ details: { move_datetime: '15.12.2026 к 10:00' } })).toEqual({
      dateStr: '2026-12-15',
      rawDate: '2026-12-15T10:00',
    });
    expect(getCrossServiceDate({ details: {} })).toBeNull();
  });

  it('extracts request date from details.request_date or falls back to created_at', () => {
    expect(getCrossServiceRequestDate({ details: { request_date: '2026-11-25' }, created_at: '2026-11-27T10:00:00Z' })).toBe('2026-11-25');
    expect(getCrossServiceRequestDate({ details: {}, created_at: '2026-11-27T10:00:00Z' })).toBe('2026-11-27');
    expect(getCrossServiceRequestDate({})).toBe('');
  });

  it('builds planner items for both request dates and service execution dates', () => {
    const items = buildCrossServicePlannerItems([
      {
        id: 'cs-1',
        realtor_id: 'u1',
        service_type: 'cleaning',
        status: 'new',
        client_name: 'Петрова Анна',
        details: { request_date: '2026-11-27', service_date: '2026-11-29' },
      },
      {
        id: 'cs-2',
        realtor_id: 'u1',
        service_type: 'auto_insurance',
        status: 'in_progress',
        client_name: 'Сидоров Иван',
        details: { request_date: '2026-11-27' },
      },
      {
        id: 'cs-3',
        realtor_id: 'u1',
        service_type: 'moving',
        status: 'cancelled',
        client_name: 'Отмененный',
        details: { request_date: '2026-11-27', move_datetime: '28.11.2026 к 10:00' },
      },
      {
        id: 'cs-4',
        realtor_id: 'u2',
        service_type: 'renovation',
        status: 'new',
        client_name: 'Чужой',
        details: { request_date: '2026-11-27' },
      },
    ], { isAdmin: false, userId: 'u1' });

    expect(items.map(i => ({ id: i.id, type: i.type, dateStr: i.dateStr }))).toEqual([
      { id: 'cs-cs-1-service', type: 'cross_service', dateStr: '2026-11-29' },
      { id: 'cs-cs-1-request', type: 'cross_service_request', dateStr: '2026-11-27' },
      { id: 'cs-cs-2-request', type: 'cross_service_request', dateStr: '2026-11-27' },
    ]);
  });
});
