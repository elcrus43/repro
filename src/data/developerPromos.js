/**
 * src/data/developerPromos.js
 * Актуальные акции, старты продаж и условия КВ застройщиков г. Кирова
 * с помесячным хранением и архивацией для раздела Новостройки (REA CRM).
 */

export const DEVELOPER_PROMOS_STORAGE_KEY = 'reacrm_developer_promos_v1';

const RU_MONTHS = [
  'Январь',
  'Февраль',
  'Март',
  'Апрель',
  'Май',
  'Июнь',
  'Июль',
  'Август',
  'Сентябрь',
  'Октябрь',
  'Ноябрь',
  'Декабрь',
];

export function getCurrentMonthKey(now = new Date()) {
  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, '0');
  return `${year}-${month}`;
}

export function formatMonthLabel(monthKey) {
  if (!monthKey || !/^\d{4}-\d{2}$/.test(monthKey)) return monthKey || 'Без месяца';
  const [year, monthStr] = monthKey.split('-');
  const monthIdx = Number(monthStr) - 1;
  const monthName = RU_MONTHS[monthIdx] || monthStr;
  return `${monthName} ${year}`;
}

export const DEFAULT_DEVELOPER_PROMOS = [
  {
    id: 'ksm-december-commission',
    developerId: 'ksm',
    developerName: 'КСМ',
    sourceChannel: 'ВАШ КУРАТОР КСМ / Партнёры КСМ (МАКС)',
    monthKey: '2026-12',
    title: 'КВ агента на декабрь 2026 и предпродажа Липатникова, 3',
    category: 'Условия КВ и старты',
    validUntil: '31.12.2026',
    updatedAt: '07.12.2026',
    commission: 'База 3% (+1% нал, +0.5% ПВ 50%); Липатникова 3 и Чистопр. 11А — 1%; Мелькомб. 3А — 1.5%; кладовки 10 т.р., паркинг 30 т.р.',
    description:
      'Опционы 01.12-31.12.2026 (оплата ДДУ/ДКП до 31.12). Предпродажа ЖК Сити Парк, пр. Липатникова, 3 (сдача 3 кв. 2029, от 120 000 руб./м2, бронь до 14 дней, КВ 1% ипотека / 2% нал). Экскурсии: Видный, Ривер Парк (11.12, 16.12), Лайф (11.12, 22.12, 23.12), Сити Парк (14.12, 17.12, 25.12).',
    contact: 'ЛК агента КСМ',
    url: 'https://ksm-kirov.ru/seller/auth/login/agent',
    replyTemplate:
      'Здравствуйте! Подскажите наличие лотов по КСМ, условия фиксации клиента и запись на экскурсию.',
    active: true,
  },
  {
    id: 'ksm-december-promos',
    developerId: 'ksm',
    developerName: 'КСМ',
    sourceChannel: 'Партнёры КСМ (МАКС)',
    monthKey: '2026-12',
    title: 'Новогодние акции: кладовка, 0% ПВ, -10% и субсидии Альфа-Банк',
    category: 'Скидки и ипотека',
    validUntil: '31.12.2026',
    updatedAt: '07.12.2026',
    commission: 'По условиям декабря 2026 (3% / 1% / 1.5%)',
    description:
      'Парковая 1В - кладовка до 3.5 м2 в подарок от 45 м2; Парковая 1Б - скидка 10% (11 квартир); Мелькомб. 3 - скидка 8%; Дорофеева 20 и Чистопр. 11 - 0% ПВ без удорожания; Прибрежный 6/2 - скидка 10% (19 квартир); Чистопр. 13А - -1.5% к ставке семейной ипотеки на 30 лет; скидка 8-10% многодетным/СВО/медикам/учителям. В Альфа-Банке семейная ипотека 30 лет без субсидий (от 2% до 10%).',
    contact: 'ЛК агента КСМ',
    url: 'https://ksm-kirov.ru/seller/auth/login/agent',
    replyTemplate:
      'Добрый день! Прошу зафиксировать клиента по декабрьской акции КСМ (0% ПВ / скидка / субсидированная ставка).',
    active: true,
  },
  {
    id: 'smu5-december-khudozhnik-sovremennik',
    developerId: 'smu5',
    developerName: 'СМУ-5',
    sourceChannel: 'Партнёрский канал СМУ-5 (МАКС)',
    monthKey: '2026-12',
    title: 'ХУДОЖНИК КВ 4%, СОВРЕМЕННИК повышение с 15.12, МАЯК и Рудницкого 32',
    category: 'Повышение цен и КВ 4%',
    validUntil: '31.12.2026',
    updatedAt: '07.12.2026',
    commission: 'ЖК «Художник» 4% (до 31.12: 814 704 / 554 812 руб.); ЖД «Современник» 3%',
    description:
      'ЖК «Художник» (Всесвятская, 70, сдан): 2 лота со вторым светом - 112.4 м2 (20 367 600 руб.) и 69.7 м2 (13 870 300 руб.), КВ 4%. ЖД «Современник» (Хлыновская, 21): бронь до 14.12 фиксирует летнюю акционную цену, с 15.12 повышение на 2-8 этажи (напр. 63.2 м2 с 9.164 до 10.554 млн). ЖД «Маяк» (М.Гвардии, 84/4): спеццена на 2 евро-3. Презентация КД Рудницкого, 32 (продажа после сдачи).',
    contact: '+7 (953) 694-88-22 (Анастасия), +7 (953) 947-17-62 (Наталья)',
    url: 'https://smu5kirov.ru/',
    replyTemplate:
      'Здравствуйте, Анастасия! Подскажите актуальную шахматку/бронь по СМУ-5 (Современник / Художник / Маяк).',
    active: true,
  },
  {
    id: 'stroysoyuz-december-combo',
    developerId: 'stroysoyuz',
    developerName: 'Стройсоюз',
    sourceChannel: 'Спецзастройщик «Стройсоюз» | Киров (МАКС)',
    monthKey: '2026-12',
    title: 'КОМБО ВЫГОДА в ЖК «Заповедный»: 7.9% + ремонт 15 000 руб./м2',
    category: 'Отделка и ипотека',
    validUntil: '31.12.2026',
    updatedAt: '07.12.2026',
    commission: 'По регламенту застройщика',
    description:
      'В новой очереди ЖК «Заповедный» (ул. Сандаловская, 2а и 2а/1) в декабре действует КОМБО ВЫГОДА: семейная ипотека под субсидированную ставку 7.9% для семей с одним ребёнком + ремонт от застройщика по цене 15 000 руб./м2. Продолжаются продажи в «Резиденции на Успенской, 33».',
    contact: '+7 (8332) 71-57-05 (ул. Свободы, 110)',
    url: 'https://www.stroy-soyuz.ru/',
    replyTemplate:
      'Здравствуйте! Подскажите доступные квартиры в ЖК «Заповедный» по акции КОМБО ВЫГОДА и условия фиксации клиента.',
    active: true,
  },
  {
    id: 'profstroy-december-weeks',
    developerId: 'profstroy',
    developerName: 'ПрофСтрой',
    sourceChannel: 'PRO ПрофСтрой (МАКС)',
    monthKey: '2026-12',
    title: 'Ввод ЖК «Гармония» в декабре + Квартиры недели + коммерция',
    category: 'Скидки и ввод дома',
    validUntil: '31.12.2026',
    updatedAt: '05.12.2026',
    commission: 'Метрополис 3.5%, Вдохновение/Капитал/Гармония 2%, коммерция Лянгасовский 8 — 1%',
    description:
      'ЖК «Гармония» (Ленина, 106) планируется к вводу в эксплуатацию в декабре - действуют скидки до повышения цен. Обновлены «Квартиры недели» в ЖК «Метрополис» (2 этап) и КД «Капитал». До выхода в рекламу предложено коммерческое здание пер. Лянгасовский, 8 (518 м2, 90 650 000 руб., арендатор «Магнит»).',
    contact: '+7 (922) 990-57-17 (Саша), +7 (922) 925-98-68 (Марина)',
    url: 'https://xn----dtbfdhlbb8adiakbpbqnfoz7q.xn--p1ai/',
    replyTemplate:
      'Здравствуйте! Подскажите актуальные лоты «Квартир недели» в ЖК Метрополис / Капитал и условия по ЖК Гармония.',
    active: true,
  },
  {
    id: 'kssk-december-pushkina',
    developerId: 'kssk',
    developerName: 'КССК',
    sourceChannel: 'АО СЗ «Кировский ССК» (МАКС)',
    monthKey: '2026-12',
    title: 'Старт последней секции Пушкина, 25 и брокер-тур ЖК Х2',
    category: 'Старты продаж',
    validUntil: '31.12.2026',
    updatedAt: '08.12.2026',
    commission: 'По регламенту КССК',
    description:
      'Открыты продажи последней секции нового 17-этажного дома ул. Пушкина, 25 (Нововятск, автономная газовая котельная, сдача IV кв. 2027, novovyatsk.kssk.ru). 09.12.2026 проходят брокер-туры в ЖК Х2 (в 09:00 и 10:00).',
    contact: '+7 (982) 383-98-01',
    url: 'https://kvartiry.kssk.ru/',
    replyTemplate:
      'Здравствуйте! Подскажите актуальные условия и запись на брокер-тур / бронирование по КССК (Пушкина, 25 / ЖК Х2).',
    active: true,
  },
  {
    id: 'kino-december-gifts',
    developerId: 'kino',
    developerName: 'КИНО',
    sourceChannel: 'КИНО девелопмент (МАКС)',
    monthKey: '2026-12',
    title: 'Выгодные условия декабря и ввод 5-й очереди ЖК «Фьюжн»',
    category: 'Спецусловия декабря',
    validUntil: '31.12.2026',
    updatedAt: '03.12.2026',
    commission: 'По регламенту застройщика',
    description:
      'Специальные зимние условия покупки квартир в декабре (clck.ru/3SzG8R). ЖК «Фьюжн» 5 очередь - ожидание разрешения на ввод в эксплуатацию (отделка 96 квартир), Дом на Горького 2а - готовность 86%, ЭТРЕ - бетонирование фундаментов, Ютерра - свайные работы и фундамент.',
    contact: 'Отдел продаж КИНО Девелопмент',
    url: 'https://kino-dev.ru/',
    replyTemplate:
      'Здравствуйте! Пришлите, пожалуйста, декабрьские условия и прайс по проектам КИНО (Горького 2а, Фьюжн, ЭТРЕ, Ютерра).',
    active: true,
  },
  {
    id: 'altai-smt-december-pricelist',
    developerId: 'altai',
    developerName: 'Алтай-Строй / СМТ',
    sourceChannel: 'Алтай-Строй / СМТ, Застройщик (МАКС)',
    monthKey: '2026-12',
    title: 'Прайсы от 01.12.2026: Ердякова, 9 (ДОМ СДАН!) и ЖК Династия',
    category: 'Обновление прайсов',
    validUntil: '31.12.2026',
    updatedAt: '07.12.2026',
    commission: 'По регламенту Алтай-Строй / СМТ',
    description:
      'Загружены декабрьские прайсы из МАКС: ЖК на Ердякова, 9 - ДОМ СДАН (II кв. 2026), в прайсе от 01.12.2026 цены по акции 100% от 5 218 270 руб. (1к черновая/чистовая) и от 6 664 340 руб. (2к). ЖК Династия (Хлебозаводской, 30): 1 этап (1,2 секции) сданы - сделки по ДКП; 2 этап (3,4 секции) - сделки по ДДУ.',
    contact: '+7 (912) 720-03-89 / +7 (8332) 78-38-36 (Елена)',
    url: 'https://altai-stroi.org/',
    replyTemplate:
      'Здравствуйте! Подскажите актуальный статус бронирования и выход на ДКП/ДДУ по Династии или Ердякова, 9.',
    active: true,
  },
  {
    id: 'ksm-november-options',
    developerId: 'ksm',
    developerName: 'КСМ',
    sourceChannel: 'Партнёры КСМ (МАКС)',
    monthKey: '2026-11',
    title: 'Акции на опционы 23-30.11 и старты продаж',
    category: 'Скидки и подарки',
    validUntil: '30.11.2026',
    updatedAt: '24.11.2026',
    commission: 'База 3% (+1% нал, +0.5% ПВ 50%); Мелькомб. 3а 1.5%; Чистопр. 11А 1%',
    description:
      'Парковая 1В - кладовка до 3.5 м2 в подарок от 45 м2. Чистопрудненская 13а - скидка 10% на 13 квартир; Чистопрудненская 13 - скидка 10% на последние этажи; Торфяная 13В - скидка 5% на 12 квартир; Прибрежный б-р 6 - скидка 7%; Мелькомбинатовский пр. 3 - скидка 8%; Дорофеева 20 - 0% ПВ без удорожания. Старты продаж: Мелькомбинатовский пр. 3а и Чистопрудненская 11А (от 113 000 руб./м2).',
    contact: 'ЛК агента КСМ',
    url: 'https://ksm-kirov.ru/seller/auth/login/agent',
    replyTemplate:
      'Здравствуйте! Подскажите, пожалуйста, наличие акционных лотов и условия фиксации клиента по КСМ.',
    active: true,
  },
  {
    id: 'ksm-lemana-pro',
    developerId: 'ksm',
    developerName: 'КСМ',
    sourceChannel: 'ВАШ КУРАТОР КСМ (МАКС)',
    monthKey: '2026-11',
    title: 'Акция от Лемана Про для новоселов (-12%)',
    category: 'Партнерская акция',
    validUntil: '28.11.2026',
    updatedAt: '24.11.2026',
    commission: 'Сертификат 10 000 руб. за 30+ контактов новоселов',
    description:
      'Скидка 12% для клиентов КСМ по сделкам за последние 3 года в программе лояльности «Новоселы». Агент, передавший наибольшее число контактов (от 30) до 28.11.2026, получает сертификат на 10 000 руб. в «Реберную».',
    contact: 'Форма регистрации Лемана Про',
    url: 'https://docs.google.com/forms/d/e/1FAIpQLScwz7lpNBajmGuaKo8ma0ek0NEjrE1RqlDwVp2Q3RzgW0K6VA/viewform?usp=header',
    replyTemplate:
      'Добрый день! Передаю контакты новоселов КСМ по согласованию с клиентами для подключения скидки -12% в Лемана Про.',
    active: true,
  },
  {
    id: 'profstroy-november-choice',
    developerId: 'profstroy',
    developerName: 'ПрофСтрой',
    sourceChannel: 'PRO ПрофСтрой (МАКС)',
    monthKey: '2026-11',
    title: 'Скидка до 6.5% или снижение ставки по семейной ипотеке',
    category: 'Ипотека и рассрочка',
    validUntil: '30.11.2026',
    updatedAt: '18.11.2026',
    commission: 'Метрополис 3.5%, Вдохновение/Капитал/Гармония 2%, Мурашинский 7 - 1.5% (+0.5% с 4-й сделки)',
    description:
      'Выбор клиента: скидка на квартиру до 6.5% (5% + 1.5% за выход на сделку за 10 дней; ЖК «Капитал», «Вдохновение», «Метрополис» кроме студий) ИЛИ снижение ставки по семейной ипотеке на 30 лет без удорожания (от 0.6% до 8.5%). Доступен динамический калькулятор рассрочки со скидкой до 5% (ПВ 10-70%, 3-18 мес.).',
    contact: '+7 (922) 990-57-17 (Саша, слово «КАБИНЕТ»)',
    url: '',
    replyTemplate:
      'Здравствуйте, Саша! Пришлите, пожалуйста, расчет по объекту и доступ в Кабинет риэлтора - есть клиент под подбор в Кирове.',
    active: true,
  },
  {
    id: 'stroysoyuz-zapovedny-gift',
    developerId: 'stroysoyuz',
    developerName: 'Стройсоюз',
    sourceChannel: 'Спецзастройщик «Стройсоюз» | Киров (МАКС)',
    monthKey: '2026-11',
    title: 'Ремонт в подарок в ЖК «Заповедный» и акции ноября',
    category: 'Отделка и ипотека',
    validUntil: '30.11.2026',
    updatedAt: '19.11.2026',
    commission: 'По регламенту застройщика',
    description:
      'До конца ноября в новой очереди ЖК «Заповедный» действует акция «Ремонт в подарок» на ограниченный пул квартир (отделка «Пудра», «Графит», «Сканди»). В ЖК «Репинские пруды» (Блюхера, 46) - спецпредложения ноября; в КД «Премьер» (Свободы, 115г) - семейная ипотека 6% при ПВ от 50%.',
    contact: '+7 (8332) 71-57-05 (ул. Свободы, 110)',
    url: 'https://www.stroy-soyuz.ru/',
    replyTemplate:
      'Здравствуйте! Подскажите, какие квартиры в ЖК «Заповедный» участвуют в акции «Ремонт в подарок», и условия фиксации клиента.',
    active: true,
  },
  {
    id: 'kino-starts-black-friday',
    developerId: 'kino',
    developerName: 'КИНО',
    sourceChannel: 'КИНО девелопмент (МАКС)',
    monthKey: '2026-11',
    title: 'Старты «ЭТРЕ» и «Ютерра» + Чёрная пятница до 2.2 млн',
    category: 'Старты продаж',
    validUntil: '30.11.2026',
    updatedAt: '17.11.2026',
    commission: 'По регламенту застройщика',
    description:
      'Старт продаж премиального дома «ЭТРЕ» (ул. Никитская, 147, 81 квартира, от 43.2 м2, потолки до 3.8 м) и ЖК «Ютерра» (от 2 999 000 руб.). Весь ноябрь «Чёрная пятница» - скидки до 2.2 млн руб. на Горького, 2а и лоты в ЖК «Фьюжн».',
    contact: 'Сайты проектов ЭТРЕ и Ютерра',
    url: 'https://etre.su/',
    replyTemplate:
      'Здравствуйте! Подскажите актуальный прайс по акционным лотам на Горького, 2а / в ЖК «Фьюжн» и регламент фиксации по дому «ЭТРЕ» и ЖК «Ютерра».',
    active: true,
  },
  {
    id: 'kssk-week-apartments',
    developerId: 'kssk',
    developerName: 'КССК',
    sourceChannel: 'АО СЗ «Кировский ССК» (МАКС)',
    monthKey: '2026-11',
    title: 'Квартиры недели (-15%) и условия на ноябрь',
    category: 'Скидки на большие квартиры',
    validUntil: '30.11.2026',
    updatedAt: '02.11.2026',
    commission: '2% от прайса черновой квартиры (кроме «Квартир недели»)',
    description:
      'Действует акция «Квартиры недели» со скидкой 15% на большие квартиры. Стандартное комиссионное вознаграждение агента на ноябрь - 2% от прайса в черновой отделке.',
    contact: '+7 (982) 383-98-01',
    url: 'https://kssk.ru',
    replyTemplate:
      'Здравствуйте! Пришлите, пожалуйста, список лотов по акции «Квартиры недели» со скидкой -15%. Работаю с покупателями в Кирове.',
    active: true,
  },
];

function isPromoArchived(promo, savedState, currentMonthKey) {
  const archivedIds = new Set(Array.isArray(savedState?.archivedIds) ? savedState.archivedIds : []);
  const unarchivedIds = new Set(Array.isArray(savedState?.unarchivedIds) ? savedState.unarchivedIds : []);

  if (archivedIds.has(promo.id)) return true;
  if (unarchivedIds.has(promo.id)) return false;

  const promoMonth = promo.monthKey || '';
  if (promoMonth && currentMonthKey && promoMonth < currentMonthKey) {
    return true;
  }
  return false;
}

export function mergeDeveloperPromos(savedState, currentMonthKey = getCurrentMonthKey()) {
  const disabledIds = new Set(Array.isArray(savedState?.disabledIds) ? savedState.disabledIds : []);
  const customPromos = Array.isArray(savedState?.customPromos) ? savedState.customPromos : [];

  const base = DEFAULT_DEVELOPER_PROMOS
    .filter((promo) => !promo.monthKey || !currentMonthKey || promo.monthKey <= currentMonthKey)
    .map((promo) => ({
      ...promo,
      active: !disabledIds.has(promo.id),
      archived: isPromoArchived(promo, savedState, currentMonthKey),
      isCustom: false,
    }));

  const custom = customPromos.map((promo) => {
    const normalized = {
      ...promo,
      monthKey: promo.monthKey || currentMonthKey,
    };
    return {
      ...normalized,
      active: promo.active !== false && !disabledIds.has(promo.id),
      archived: isPromoArchived(normalized, savedState, currentMonthKey),
      isCustom: true,
    };
  });

  return [...custom, ...base];
}

export function getStoredDeveloperPromosState(user) {
  const empty = { disabledIds: [], archivedIds: [], unarchivedIds: [], customPromos: [] };
  const fromUser = user?.passport_details?.developer_promos_state;
  if (fromUser && typeof fromUser === 'object') {
    return {
      disabledIds: Array.isArray(fromUser.disabledIds) ? fromUser.disabledIds : [],
      archivedIds: Array.isArray(fromUser.archivedIds) ? fromUser.archivedIds : [],
      unarchivedIds: Array.isArray(fromUser.unarchivedIds) ? fromUser.unarchivedIds : [],
      customPromos: Array.isArray(fromUser.customPromos) ? fromUser.customPromos : [],
    };
  }
  try {
    const raw = localStorage.getItem(DEVELOPER_PROMOS_STORAGE_KEY);
    if (!raw) return empty;
    const parsed = JSON.parse(raw);
    return {
      disabledIds: Array.isArray(parsed?.disabledIds) ? parsed.disabledIds : [],
      archivedIds: Array.isArray(parsed?.archivedIds) ? parsed.archivedIds : [],
      unarchivedIds: Array.isArray(parsed?.unarchivedIds) ? parsed.unarchivedIds : [],
      customPromos: Array.isArray(parsed?.customPromos) ? parsed.customPromos : [],
    };
  } catch {
    return empty;
  }
}

export function saveDeveloperPromosStateLocal(state) {
  try {
    localStorage.setItem(DEVELOPER_PROMOS_STORAGE_KEY, JSON.stringify(state));
  } catch {
    // ignore storage quota errors
  }
}
