import { getClientSalutation } from './birthdayGreetingGenerator';
import { getCrossServiceTemplate } from '../data/crossServices';

export const REVIEW_GREETINGS = [
  { id: 'dobry_den', label: 'Добрый день' },
  { id: 'zdravstvuyte', label: 'Здравствуйте' },
  { id: 'dobroye_utro', label: 'Доброе утро' },
  { id: 'dobry_vecher', label: 'Добрый вечер' },
];

export const REVIEW_BODY_TEXT = [
  'Спасибо, что доверили мне и команде Самолет Плюс такое важное и ответственное дело. Нам очень важно Ваше мнение, поэтому прошу написать',
  'небольшой отзыв о работе агента в одном или нескольких сервисов (требуется регистрация): ',
  'Авито https://bit.ly/4i9TEeo',
  'Яндекс Карты https://yandex.ru/maps/org/agent_po_nedvizhimosti_yelchugina_aleksandra/185549069267/reviews/?ll=49.680923%2C58.597523&utm_source=share&z=14',
  'Google Карты https://g.page/r/CW52Yxli4i-1EBI/review ',
  '2ГИС https://2gis.ru/kirov/firm/70000001105589890/tab/reviews',
  'ЦИАН https://www.cian.ru/agents/112277780/',
  'Домклик https://agencies.domclick.ru/agent/41187692',
].join('\n');

/**
 * Собирает список реально оказанных клиенту услуг, сделок и договоров из CRM.
 */
export function buildClientRenderedServices({
  client,
  deals = [],
  properties = [],
  crossServices = [],
} = {}) {
  const items = [];
  const propsById = new Map((properties || []).map(p => [p.id, p]));

  // 1. Сделки клиента
  (deals || []).forEach(d => {
    const prop = d.property_id ? propsById.get(d.property_id) : null;
    const objectLabel = d.title || prop?.address || prop?.city || 'Недвижимость';
    items.push({
      id: `deal:${d.id}`,
      kind: 'deal',
      badge: 'Сделка',
      label: objectLabel,
      contextSentence: `Поздравляю Вас с завершением сделки (${objectLabel})!`,
    });
  });

  // 2. Кросс-услуги клиента
  (crossServices || [])
    .filter(cs => !client?.id || cs.client_id === client.id)
    .forEach(cs => {
      const tpl = getCrossServiceTemplate(cs.service_type);
      const addrPart = cs.address ? ` (${cs.address})` : '';
      items.push({
        id: `cross:${cs.id}`,
        kind: 'cross_service',
        badge: 'Кросс-услуга',
        label: `${tpl.shortTitle}${addrPart}`,
        contextSentence: `Благодарю Вас за сотрудничество по услуге «${tpl.shortTitle}»${addrPart}!`,
      });
    });

  // 3. Агентские договоры клиента
  const contracts = Array.isArray(client?.agency_contracts) ? client.agency_contracts : [];
  contracts.forEach((ct, idx) => {
    if (!ct) return;
    const prop = ct.property_id ? propsById.get(ct.property_id) : null;
    const contractTitle = ct.contract_type || 'Агентский договор';
    const addrPart = prop?.address ? ` (${prop.address})` : '';
    items.push({
      id: `contract:${ct.id || idx}`,
      kind: 'contract',
      badge: 'Договор',
      label: `${contractTitle}${addrPart}`,
      contextSentence: `Благодарю Вас за сотрудничество по услуге «${contractTitle}»${addrPart}!`,
    });
  });

  return items;
}

export function buildReviewRequestText({
  client,
  greetingId = 'dobry_den',
  usePatronymic = false,
  selectedItem = null,
  customService = '',
} = {}) {
  const greetingObj = REVIEW_GREETINGS.find(g => g.id === greetingId) || REVIEW_GREETINGS[0];
  const salutation = getClientSalutation(client?.full_name || '');

  const cleanPatronymicName = salutation.greetingName && salutation.greetingName !== 'Уважаемый клиент'
    ? salutation.greetingName.replace(/^Уважаем(ый|ая)\s+/i, '')
    : '';
  const namePart = usePatronymic && cleanPatronymicName
    ? cleanPatronymicName
    : salutation.shortName;

  const greetingLine = namePart
    ? `${greetingObj.label}, ${namePart}!`
    : `${greetingObj.label}!`;

  let contextLine = '';
  if (selectedItem?.contextSentence) {
    contextLine = selectedItem.contextSentence;
  } else {
    const cleanCustom = String(customService || '').trim();
    if (cleanCustom) {
      contextLine = `Благодарю Вас за сотрудничество по вопросу: ${cleanCustom}!`;
    }
  }

  return [greetingLine, contextLine, REVIEW_BODY_TEXT]
    .filter(Boolean)
    .join('\n\n');
}
