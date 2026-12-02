import { describe, it, expect } from 'vitest';
import { buildReviewRequestText, REVIEW_BODY_TEXT } from './reviewRequestGenerator';

describe('reviewRequestGenerator', () => {
  it('generates greeting with client first name and selected service', () => {
    const text = buildReviewRequestText({
      client: { full_name: 'Иванов Сергей Петрович' },
      greetingId: 'dobry_den',
      serviceId: 'purchase',
    });

    expect(text).toContain('Добрый день, Сергей!');
    expect(text).toContain('покупки недвижимости');
    expect(text).toContain('Авито https://bit.ly/4i9TEeo');
    expect(text).toContain('Домклик https://agencies.domclick.ru/agent/41187692');
  });

  it('supports formal patronymic greeting and deal title', () => {
    const text = buildReviewRequestText({
      client: { full_name: 'Иванов Сергей Петрович' },
      greetingId: 'zdravstvuyte',
      usePatronymic: true,
      selectedDealTitle: 'ул. Ленина, 10',
    });

    expect(text).toContain('Здравствуйте, Сергей Петрович!');
    expect(text).toContain('ул. Ленина, 10');
    expect(text).toContain(REVIEW_BODY_TEXT);
  });

  it('handles missing client name gracefully', () => {
    const text = buildReviewRequestText({
      client: { full_name: '' },
      greetingId: 'dobroye_utro',
      serviceId: 'custom',
      customService: 'оформление страховки',
    });

    expect(text.startsWith('Доброе утро!')).toBe(true);
    expect(text).toContain('оформление страховки');
  });
});
