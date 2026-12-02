import { describe, it, expect } from 'vitest';
import {
  buildClientRenderedServices,
  buildReviewRequestText,
  REVIEW_BODY_TEXT,
} from './reviewRequestGenerator';

describe('reviewRequestGenerator', () => {
  it('collects rendered services from client deals, cross-services, and contracts', () => {
    const client = {
      id: 'c1',
      full_name: 'Иванов Сергей Петрович',
      agency_contracts: [{ id: 'ct1', contract_type: 'АД Покупка', property_id: 'p1' }],
    };
    const items = buildClientRenderedServices({
      client,
      deals: [{ id: 'd1', title: 'Покупка 2к кв.', property_id: 'p1' }],
      properties: [{ id: 'p1', address: 'ул. Ленина, 10' }],
      crossServices: [{ id: 'cs1', client_id: 'c1', service_type: 'cleaning', address: 'ул. Ленина, 10' }],
    });

    expect(items).toHaveLength(3);
    expect(items[0]).toMatchObject({ kind: 'deal', label: 'Покупка 2к кв.' });
    expect(items[1]).toMatchObject({ kind: 'cross_service', label: 'Клининг (ул. Ленина, 10)' });
    expect(items[2]).toMatchObject({ kind: 'contract', label: 'АД Покупка (ул. Ленина, 10)' });
  });

  it('generates greeting with selected rendered service', () => {
    const text = buildReviewRequestText({
      client: { full_name: 'Иванов Сергей Петрович' },
      greetingId: 'dobry_den',
      selectedItem: {
        id: 'cross:cs1',
        contextSentence: 'Благодарю Вас за сотрудничество по услуге «Клининг»!',
      },
    });

    expect(text).toContain('Добрый день, Сергей!');
    expect(text).toContain('Благодарю Вас за сотрудничество по услуге «Клининг»!');
    expect(text).not.toContain('bit.ly/4i9TEeo');
    expect(text).toContain('Яндекс Карты');
    expect(text).toContain(REVIEW_BODY_TEXT);
  });

  it('supports formal patronymic greeting and custom service fallback', () => {
    const text = buildReviewRequestText({
      client: { full_name: 'Иванов Сергей Петрович' },
      greetingId: 'zdravstvuyte',
      usePatronymic: true,
      customService: 'оформление страховки',
    });

    expect(text).toContain('Здравствуйте, Сергей Петрович!');
    expect(text).toContain('оформление страховки');
  });
});
