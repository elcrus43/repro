import { getClientSalutation } from './birthdayGreetingGenerator';

export const REVIEW_GREETINGS = [
  { id: 'dobry_den', label: 'Добрый день' },
  { id: 'zdravstvuyte', label: 'Здравствуйте' },
  { id: 'dobroye_utro', label: 'Доброе утро' },
  { id: 'dobry_vecher', label: 'Добрый вечер' },
];

export const REVIEW_SERVICES = [
  { id: 'purchase', label: 'Покупка недвижимости', phrase: 'покупки недвижимости' },
  { id: 'sale', label: 'Продажа недвижимости', phrase: 'продажи недвижимости' },
  { id: 'rent_out', label: 'Сдача в аренду / найм', phrase: 'сдачи недвижимости в аренду' },
  { id: 'rent_in', label: 'Подбор аренды / найма', phrase: 'подбора жилья в аренду' },
  { id: 'mortgage', label: 'Оформление ипотеки', phrase: 'оформления ипотеки' },
  { id: 'legal', label: 'Юридическое сопровождение', phrase: 'юридического сопровождения сделки' },
  { id: 'cross_service', label: 'Кросс-услуга', phrase: 'оформления дополнительной услуги' },
  { id: 'custom', label: 'Свой вариант', phrase: '' },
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

export function buildReviewRequestText({
  client,
  greetingId = 'dobry_den',
  usePatronymic = false,
  serviceId = 'purchase',
  customService = '',
  selectedDealTitle = '',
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
  if (selectedDealTitle) {
    contextLine = `Поздравляю Вас с завершением сделки (${selectedDealTitle})!`;
  } else if (serviceId === 'custom') {
    const cleanCustom = String(customService || '').trim();
    contextLine = cleanCustom
      ? `Благодарю Вас за обращение по вопросу: ${cleanCustom}.`
      : '';
  } else {
    const srv = REVIEW_SERVICES.find(s => s.id === serviceId);
    if (srv?.phrase) {
      contextLine = `Благодарю Вас за сотрудничество в вопросе ${srv.phrase}!`;
    }
  }

  return [greetingLine, contextLine, REVIEW_BODY_TEXT]
    .filter(Boolean)
    .join('\n\n');
}
