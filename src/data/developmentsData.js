/**
 * developmentsData.js
 * База актуальных строящихся жилых комплексов г. Кирова
 * с координатами, ценами, застройщиками, планировками и ссылками на ЕИСЖС (наш.дом.рф) и Авито.
 */

export const KIROV_DEVELOPERS = [
  'Железно',
  'Кировспецмонтаж (КСМ)',
  'Кировский ССК',
  'ПрофСтрой',
  'Стройсоюз',
  'КИНО Девелопмент',
  'СМУ-5',
  'Алтай-Строй',
  'СМУ-16',
  'СМТ',
  'Маяковская',
  'Кировпроект'
];

export const FINISHING_OPTIONS = [
  { id: 'rough', label: 'Черновая' },
  { id: 'white_box', label: 'White box (предчистовая)' },
  { id: 'turnkey', label: 'Чистовая (под ключ)' }
];

export const HOUSING_CLASSES = ['Комфорт', 'Комфорт+', 'Бизнес', 'Премиум', 'Стандарт'];

export const ROOM_TYPES = [
  { id: 'studio', label: 'Студия' },
  { id: '1k', label: '1-комн.' },
  { id: '2k', label: '2-комн.' },
  { id: '3k', label: '3-комн.' },
  { id: '4k', label: '4-комн.+' }
];

// @DEVELOPMENTS_DATA_START
export const DEFAULT_DEVELOPMENTS = [
  {
    "id": "zhk-bulychev",
    "name": "Дом «Булычев»",
    "developer": "Железно",
    "district": "Первомайский район",
    "microdistrict": "Исторический центр",
    "address": "г. Киров, ул. Свободы, 28",
    "lat": 58.612221,
    "lng": 49.676611,
    "price_from": 12500000,
    "price_to": 32000000,
    "price_sqm_from": 210000,
    "completion_date": "Сдан (2024)",
    "completion_year": 2024,
    "is_completed": true,
    "housing_class": "Элитный",
    "finishing": [
      "white_box",
      "turnkey"
    ],
    "floors": "7 этажей",
    "wall_material": "Кирпич, неоклассика",
    "images": [
      "/images/developments/zhk-bulychev.jpg",
      "https://storage.yandexcloud.net/zhelezno-media/media/p/ps/i/74d49dd475c6b09c3d66e56c268f58d661be02ac.jpg",
      "https://storage.yandexcloud.net/zhelezno-media/media/p/ps/i/8adcc3a123fba1b59edd563bf8b7cd156b757d4e.jpg",
      "https://storage.yandexcloud.net/zhelezno-media/media/p/ps/i/ffc5c71c6abc1e2c9bbc17112bff4d31ac2da238.jpg"
    ],
    "description": "Первый в России умный дом высшего класса «А» с неоклассической архитектурой, приватным спа-комплексом, консьерж-сервисом и панорамными террасами в историческом центре Кирова.",
    "features": [
      "Класс «А» умный дом",
      "Собственный фитнес и SPA",
      "Консьерж-сервис 24/7",
      "Подземный паркинг"
    ],
    "apartments": [
      {
        "type": "2k",
        "name": "2-комнатная",
        "area": "58.0 - 72.0 м²",
        "price_from": 12500000,
        "price_sqm": 215000,
        "count": 4
      },
      {
        "type": "3k",
        "name": "3-комнатная",
        "area": "85.0 - 120.0 м²",
        "price_from": 18200000,
        "price_sqm": 210000,
        "count": 3
      }
    ],
    "domrf_url": "https://xn--80az8a.xn--d1aqf.xn--p1ai/сервисы/каталог-новостроек/комплекс/32954",
    "avito_url": "https://www.avito.ru/kirovskaya_oblast_kirov/kvartiry?q=Дом+Булычев+Киров",
    "builder_url": "https://zhcom.ru/kirov/projects/bulychev/",
    "contact_phone": "+7 (8332) 203-722"
  },
  {
    "id": "zhk-znak",
    "name": "ЖК ZNAK (Знак)",
    "developer": "Железно",
    "district": "Ленинский район",
    "microdistrict": "Юго-Западный",
    "address": "г. Киров, ул. Капитана Дорофеева / Дмитрия Козулева, 2",
    "lat": 58.57985,
    "lng": 49.55901,
    "price_from": 6100000,
    "price_to": 14500000,
    "price_sqm_from": 118000,
    "completion_date": "2026 - 2029 (по очередям)",
    "completion_year": 2027,
    "is_completed": false,
    "housing_class": "Комфорт+",
    "finishing": [
      "white_box",
      "turnkey"
    ],
    "floors": "4-8 этажей",
    "wall_material": "Кирпич, монолит",
    "images": [
      "https://storage.yandexcloud.net/zhelezno-media/media/p/p/g/dc0c0fa25924d954636b8a3d0be716b451c553d3.png",
      "https://storage.yandexcloud.net/zhelezno-media/media/p/ps/i/a671f9897579c8f3a2faa251adb65f70f755bd26.jpg",
      "https://storage.yandexcloud.net/zhelezno-media/media/p/ps/i/be0b0b51c6ec9ebb35bc169f5c9a27a35c9bf3fb.jpg",
      "https://storage.yandexcloud.net/zhelezno-media/media/p/ps/i/1b09d62c330faf0416c72284c95cea2916023a7f.jpg"
    ],
    "description": "Европейский среднеэтажный квартал комфорт-класса на Юго-Западе Кирова. Собственная школа №26, детские сады, прогулочные бульвары, дворы без машин и сервис «Мажордом».",
    "features": [
      "Дворы без машин",
      "Своя школа и садики",
      "Система «Умный дом»",
      "Безбарьерная среда"
    ],
    "apartments": [
      {
        "type": "1k",
        "name": "1-комнатная",
        "area": "35.0 - 43.0 м²",
        "price_from": 6100000,
        "price_sqm": 145000,
        "count": 16
      },
      {
        "type": "2k",
        "name": "2-комнатная (евро)",
        "area": "51.0 - 65.0 м²",
        "price_from": 7600000,
        "price_sqm": 128000,
        "count": 20
      },
      {
        "type": "3k",
        "name": "3-комнатная",
        "area": "72.0 - 88.0 м²",
        "price_from": 9800000,
        "price_sqm": 118000,
        "count": 8
      }
    ],
    "domrf_url": "https://xn--80az8a.xn--d1aqf.xn--p1ai/сервисы/каталог-новостроек/комплекс/32954",
    "avito_url": "https://www.avito.ru/kirovskaya_oblast_kirov/kvartiry?q=ЖК+Знак",
    "builder_url": "https://zhcom.ru/kirov/projects/znak_kirov/",
    "contact_phone": "+7 (8332) 203-722"
  },
  {
    "id": "zhk-zaryadnoe",
    "name": "ЖК Зарядное",
    "developer": "Железно",
    "district": "Ленинский район",
    "microdistrict": "Новый",
    "address": "г. Киров, ул. 4-й Пятилетки, 82А",
    "lat": 58.56268,
    "lng": 49.65867,
    "price_from": 6000000,
    "price_to": 12900000,
    "price_sqm_from": 122000,
    "completion_date": "2027 - 2028",
    "completion_year": 2027,
    "is_completed": false,
    "housing_class": "Комфорт+",
    "finishing": [
      "white_box",
      "turnkey"
    ],
    "floors": "6-10 этажей",
    "wall_material": "Кирпич, монолит",
    "images": [
      "https://storage.yandexcloud.net/zhelezno-media/media/p/p/i/d5c0a92478210dd6bf820d600d5ef1144743d1b8.jpg",
      "https://storage.yandexcloud.net/zhelezno-media/media/p/ps/i/f363ca90b3f0aaae7e376b6af7134c69a18ca627.jpg",
      "https://storage.yandexcloud.net/zhelezno-media/media/p/ps/i/5b1a423d54cabb12a3558d7c521a80e3c99bd84d.jpg",
      "https://storage.yandexcloud.net/zhelezno-media/media/p/ps/i/e2984c1cf0d97d36bed2e85d68f4d485f254445e.jpg"
    ],
    "description": "Современный жилой квартал комфорт-класса с концепцией двор-парк, эргономичными планировками и развитой спортивной инфраструктурой.",
    "features": [
      "Двор-парк",
      "Колясочные",
      "Безбарьерная среда",
      "Энергоэффективные дома"
    ],
    "apartments": [
      {
        "type": "1k",
        "name": "1-комнатная",
        "area": "36.0 - 42.0 м²",
        "price_from": 6000000,
        "price_sqm": 145000,
        "count": 14
      },
      {
        "type": "2k",
        "name": "2-комнатная",
        "area": "52.0 - 64.0 м²",
        "price_from": 7800000,
        "price_sqm": 130000,
        "count": 18
      },
      {
        "type": "3k",
        "name": "3-комнатная",
        "area": "74.0 - 86.0 м²",
        "price_from": 10200000,
        "price_sqm": 122000,
        "count": 6
      }
    ],
    "domrf_url": "https://xn--80az8a.xn--d1aqf.xn--p1ai/сервисы/каталог-новостроек",
    "avito_url": "https://www.avito.ru/kirovskaya_oblast_kirov/kvartiry?q=ЖК+Зарядное",
    "builder_url": "https://zhcom.ru/kirov/projects/zaryadnoe/",
    "contact_phone": "+7 (8332) 203-722"
  },
  {
    "id": "zhk-innograd",
    "name": "ЖК Инноград",
    "developer": "Железно",
    "district": "Ленинский район",
    "microdistrict": "Новый",
    "address": "г. Киров, ул. Песочная",
    "lat": 58.55795,
    "lng": 49.66512,
    "price_from": 6700000,
    "price_to": 14200000,
    "price_sqm_from": 125000,
    "completion_date": "IV кв. 2027 - 2028",
    "completion_year": 2027,
    "is_completed": false,
    "housing_class": "Комфорт+",
    "finishing": [
      "white_box",
      "turnkey"
    ],
    "floors": "5-9 этажей",
    "wall_material": "Монолит-кирпич",
    "images": [
      "https://storage.yandexcloud.net/zhelezno-media/media/p/p/i/cc44bf54bf82b38408b4c6b5455ae859f02cc023.png",
      "https://storage.yandexcloud.net/zhelezno-media/media/p/ps/i/bf5b66f51fa2e539f9676488857a6e5aa8e71af4.png",
      "https://storage.yandexcloud.net/zhelezno-media/media/p/ps/i/a5fa419153c97e3a264b0fc1b5e015a5ef4d9839.png",
      "https://storage.yandexcloud.net/zhelezno-media/media/p/ps/i/323394035515879dffd379abd779a1334bf9cd77.jpg"
    ],
    "description": "Инновационный жилой квартал с собственной парковой зоной, интеллектуальными системами доступа и современной архитектурой.",
    "features": [
      "Собственный парк",
      "Умный дом Мажордом",
      "Дворы без машин",
      "Дизайнерские подъезды"
    ],
    "apartments": [
      {
        "type": "1k",
        "name": "1-комнатная",
        "area": "38.0 - 44.0 м²",
        "price_from": 6700000,
        "price_sqm": 152000,
        "count": 12
      },
      {
        "type": "2k",
        "name": "2-комнатная",
        "area": "54.0 - 66.0 м²",
        "price_from": 8500000,
        "price_sqm": 136000,
        "count": 15
      },
      {
        "type": "3k",
        "name": "3-комнатная",
        "area": "75.0 - 92.0 м²",
        "price_from": 11500000,
        "price_sqm": 125000,
        "count": 6
      }
    ],
    "domrf_url": "https://xn--80az8a.xn--d1aqf.xn--p1ai/сервисы/каталог-новостроек",
    "avito_url": "https://www.avito.ru/kirovskaya_oblast_kirov/kvartiry?q=ЖК+Инноград",
    "builder_url": "https://zhcom.ru/kirov/projects/innograd/",
    "contact_phone": "+7 (8332) 203-722"
  },
  {
    "id": "zhk-chistoprudnenskaya-11a",
    "name": "Дом на Чистопрудненской, 11А",
    "developer": "Кировспецмонтаж (КСМ)",
    "district": "Ленинский район",
    "microdistrict": "Чистые Пруды",
    "address": "г. Киров, ул. Чистопрудненская, 11А",
    "lat": 58.56304,
    "lng": 49.63538,
    "price_from": 3650000,
    "price_to": 9200000,
    "price_sqm_from": 113000,
    "completion_date": "IV кв. 2027",
    "completion_year": 2027,
    "is_completed": false,
    "housing_class": "Комфорт",
    "finishing": [
      "rough",
      "turnkey"
    ],
    "floors": "17 этажей",
    "wall_material": "Панель нового стандарта с утеплением",
    "images": [
      "https://ksm-kirov.ru/media/Catalog/BuildingHeroSlide/2026-10-23/747bc431292c018e33144a4827fc8e6a.jpg",
      "https://ksm-kirov.ru/media/Catalog/BuildingProgressImage/2026-10-19/5a523a69a14f9d1c81e7c67e69d0d209.jpg",
      "https://ksm-kirov.ru/media/Catalog/Project/2026-03-26/genplan_269cdb8bbcd06ff88b24273d511de1ce.jpg"
    ],
    "description": "Односекционный 17-этажный дом комфорт-класса на ул. Чистопрудненская, 11А: колясочные на 1 этаже, двор без машин, школа №25 и детские сады рядом.",
    "features": [
      "Старт продаж 11.2026",
      "Двор без машин",
      "Колясочные на 1 этаже",
      "Школа и садик рядом"
    ],
    "apartments": [
      {
        "type": "1k",
        "name": "1-комнатная",
        "area": "32.3 - 40.0 м²",
        "price_from": 3650000,
        "price_sqm": 113000,
        "count": 20
      },
      {
        "type": "2k",
        "name": "2-комнатная",
        "area": "50.0 - 62.0 м²",
        "price_from": 5650000,
        "price_sqm": 113000,
        "count": 24
      },
      {
        "type": "3k",
        "name": "3-комнатная",
        "area": "68.0 - 78.0 м²",
        "price_from": 7680000,
        "price_sqm": 113000,
        "count": 12
      }
    ],
    "domrf_url": "https://xn--80az8a.xn--d1aqf.xn--p1ai/сервисы/каталог-новостроек",
    "avito_url": "https://www.avito.ru/kirovskaya_oblast_kirov/kvartiry?q=Чистопрудненская+11А",
    "builder_url": "https://ksm-kirov.ru/catalog/projects/zhr-chistye-prudy",
    "contact_phone": "+7 (8332) 51-11-11"
  },
  {
    "id": "zhk-chistye-prudy",
    "name": "ЖК Чистые Пруды",
    "developer": "Кировспецмонтаж (КСМ)",
    "district": "Ленинский район",
    "microdistrict": "Чистые Пруды",
    "address": "г. Киров, ул. Чистопрудненская, 11, 13, 13А / ул. Ивана Попова, 58",
    "lat": 58.562643,
    "lng": 49.634552,
    "price_from": 6100000,
    "price_to": 9600000,
    "price_sqm_from": 108000,
    "completion_date": "2026 - 2027",
    "completion_year": 2027,
    "is_completed": false,
    "housing_class": "Комфорт",
    "finishing": [
      "rough",
      "turnkey"
    ],
    "floors": "16-18 этажей",
    "wall_material": "Панель, кирпич",
    "images": [
      "https://ksm-kirov.ru/media/Catalog/ProjectHeroSlide/2025-07-08/791ebe6ceb9cad619f85549ba67d1f5f.jpg",
      "https://ksm-kirov.ru/media/Catalog/BuildingProgressImage/2026-10-19/5a523a69a14f9d1c81e7c67e69d0d209.jpg",
      "https://ksm-kirov.ru/media/Catalog/BuildingProgressImage/2026-10-19/16d0a22c35507a8afe00c6e044d68c98.jpg",
      "https://ksm-kirov.ru/media/Catalog/Project/2026-03-26/genplan_269cdb8bbcd06ff88b24273d511de1ce.jpg"
    ],
    "description": "Процветающий микрорайон на юге Кирова с развитой инфраструктурой, безопасными дворами без машин, новой транспортной развязкой, школой №25 и уютными прогулочными зонами.",
    "features": [
      "Школа №25 рядом",
      "Парковая зона с прудами",
      "Ипотека без удорожания (ПВ от 20 т.р.)",
      "Отделка со скидкой"
    ],
    "apartments": [
      {
        "type": "1k",
        "name": "1-комнатная",
        "area": "36.0 - 42.0 м²",
        "price_from": 4400000,
        "price_sqm": 118000,
        "count": 18
      },
      {
        "type": "2k",
        "name": "2-комнатная",
        "area": "52.0 - 63.0 м²",
        "price_from": 6100000,
        "price_sqm": 112000,
        "count": 24
      },
      {
        "type": "3k",
        "name": "3-комнатная",
        "area": "69.0 - 80.0 м²",
        "price_from": 7800000,
        "price_sqm": 108000,
        "count": 10
      }
    ],
    "domrf_url": "https://xn--80az8a.xn--d1aqf.xn--p1ai/сервисы/каталог-новостроек/комплекс/28140",
    "avito_url": "https://www.avito.ru/kirovskaya_oblast_kirov/kvartiry?q=ЖК+Чистые+Пруды",
    "builder_url": "https://ksm-kirov.ru/catalog/projects/zhr-chistye-prudy",
    "contact_phone": "+7 (8332) 51-11-11"
  },
  {
    "id": "zhk-life-ksm",
    "name": "Квартал «Лайф» (Парк-квартал)",
    "developer": "Кировспецмонтаж (КСМ)",
    "district": "Ленинский район",
    "microdistrict": "Юго-Западный",
    "address": "г. Киров, мкр. Урванцево, ул. Анжелия Михеева, 17 / ул. Энтузиастов",
    "lat": 58.58428,
    "lng": 49.56818,
    "price_from": 6000000,
    "price_to": 11800000,
    "price_sqm_from": 118000,
    "completion_date": "до III кв. 2027",
    "completion_year": 2027,
    "is_completed": false,
    "housing_class": "Комфорт",
    "finishing": [
      "rough",
      "white_box",
      "turnkey"
    ],
    "floors": "12-17 этажей",
    "wall_material": "Монолит, панель",
    "images": [
      "https://ksm-kirov.ru/media/Catalog/ProjectHeroSlide/2024-11-27/fe2e46dd1024002fc1708c3003b5e97a.jpg",
      "https://ksm-kirov.ru/media/Catalog/BuildingProgressImage/2026-10-21/0e0165c74ccc4935945d5c1980da86a9.jpg",
      "https://ksm-kirov.ru/media/Catalog/BuildingProgressImage/2026-10-21/5b87c42664a6786f7db4df2b5c052426.jpg",
      "https://ksm-kirov.ru/media/Catalog/Project/2024-05-13/genplan_998698ab1621a5e96d62c1a342c3431b.jpg"
    ],
    "description": "Лайф - выразительный квартал комфорт-класса в Юго-Западном районе Кирова в спокойном семейном ритме. Готовая инфраструктура, лаконичная архитектура с арочными мотивами, высокие потолки и пешеходный двор-парк без машин.",
    "features": [
      "Рядом с Зубаревским лесом",
      "Школа и садики рядом",
      "Скидки на семейные квартиры"
    ],
    "apartments": [
      {
        "type": "1k",
        "name": "1-комнатная",
        "area": "36.0 - 44.0 м²",
        "price_from": 6000000,
        "price_sqm": 135000,
        "count": 14
      },
      {
        "type": "2k",
        "name": "2-комнатная",
        "area": "52.0 - 65.0 м²",
        "price_from": 7300000,
        "price_sqm": 122000,
        "count": 18
      },
      {
        "type": "3k",
        "name": "3-комнатная",
        "area": "72.0 - 85.0 м²",
        "price_from": 9200000,
        "price_sqm": 118000,
        "count": 8
      }
    ],
    "domrf_url": "https://xn--80az8a.xn--d1aqf.xn--p1ai/сервисы/каталог-новостроек",
    "avito_url": "https://www.avito.ru/kirovskaya_oblast_kirov/kvartiry?q=Квартал+Лайф+Киров",
    "builder_url": "https://ksm-kirov.ru/catalog/projects/life",
    "contact_phone": "+7 (8332) 51-11-11"
  },
  {
    "id": "zhk-city-park",
    "name": "ЖК Сити Парк",
    "developer": "Кировспецмонтаж (КСМ)",
    "district": "Ленинский район",
    "microdistrict": "Чистые Пруды",
    "address": "г. Киров, мкр. Чистые Пруды, ул. Парковая, 1Б, 1В / пр-кт Липатникова",
    "lat": 58.55388,
    "lng": 49.6465,
    "price_from": 7100000,
    "price_to": 12400000,
    "price_sqm_from": 115000,
    "completion_date": "III кв. 2026 - III кв. 2029",
    "completion_year": 2027,
    "is_completed": false,
    "housing_class": "Комфорт+",
    "finishing": [
      "rough",
      "turnkey"
    ],
    "floors": "14-18 этажей",
    "wall_material": "Монолит-кирпич, панель",
    "images": [
      "https://ksm-kirov.ru/media/Catalog/ProjectHeroSlide/2025-04-04/1d69b7de33c7376e5c83a5031b4134ae.jpg",
      "https://ksm-kirov.ru/media/Catalog/BuildingProgressImage/2026-10-19/f2a6923fc740551ec8e07139ff10779e.jpg",
      "https://ksm-kirov.ru/media/Catalog/BuildingProgressImage/2026-10-19/9f473447bb60e2f48adc5374cc99468e.jpg",
      "https://ksm-kirov.ru/media/Catalog/Project/2025-01-22/genplan_8dc5e4bbe5233560148b70f98db117a1.jpg"
    ],
    "description": "Сити Парк - новый жилой комплекс на юге Кирова, сочетающий городской комфорт и живописную природу. Современная среднеэтажная застройка из кирпича, закрытые дворы-парки и благоустройство рядом с лесом.",
    "features": [
      "Природный парк рядом",
      "Кладовые помещения",
      "Семейная ипотека от 20 000 руб. ПВ"
    ],
    "apartments": [
      {
        "type": "2k",
        "name": "2-комнатная",
        "area": "52.0 - 64.0 м²",
        "price_from": 7100000,
        "price_sqm": 124000,
        "count": 16
      },
      {
        "type": "3k",
        "name": "3-комнатная",
        "area": "70.0 - 86.0 м²",
        "price_from": 8900000,
        "price_sqm": 115000,
        "count": 10
      }
    ],
    "domrf_url": "https://xn--80az8a.xn--d1aqf.xn--p1ai/сервисы/каталог-новостроек",
    "avito_url": "https://www.avito.ru/kirovskaya_oblast_kirov/kvartiry?q=ЖК+Сити+Парк+Киров",
    "builder_url": "https://ksm-kirov.ru/catalog/projects/siti-park",
    "contact_phone": "+7 (8332) 51-11-11"
  },
  {
    "id": "zhk-vidny",
    "name": "ЖК Видный",
    "developer": "Кировспецмонтаж (КСМ)",
    "district": "Ленинский район",
    "microdistrict": "Центр (Ленинский)",
    "address": "г. Киров, Мелькомбинатовский проезд, 3",
    "lat": 58.59174,
    "lng": 49.62644,
    "price_from": 7500000,
    "price_to": 18500000,
    "price_sqm_from": 154000,
    "completion_date": "I кв. 2027 - IV кв. 2028",
    "completion_year": 2027,
    "is_completed": false,
    "housing_class": "Бизнес",
    "finishing": [
      "rough",
      "white_box"
    ],
    "floors": "до 18 этажей",
    "wall_material": "Монолит-кирпич",
    "images": [
      "https://ksm-kirov.ru/media/Catalog/ProjectHeroSlide/2025-09-09/55677665de3ce7963fe51319e04f9f6e.jpg",
      "https://ksm-kirov.ru/media/Catalog/BuildingProgressImage/2026-10-23/cc1819f5a8747b230bc307f28a9c40a2.jpg",
      "https://ksm-kirov.ru/media/Catalog/BuildingProgressImage/2026-10-23/642908dbf5d8963d1ed4430ec59ab7dd.jpg",
      "https://ksm-kirov.ru/media/Catalog/Project/2025-04-04/genplan_f2b59dfd610fba0717423bd94baa1fa3.jpg"
    ],
    "description": "ЖК «Видный» - квартал бизнес-класса в центре Кирова. Сочетание комфорта, статуса и панорамных видов на город, благородные цветовые решения фасадов, панорамное остекление и подземный паркинг.",
    "features": [
      "Бизнес-класс в центре",
      "Подземный паркинг",
      "Закрытая территория",
      "Видовые квартиры"
    ],
    "apartments": [
      {
        "type": "1k",
        "name": "1-комнатная",
        "area": "42.0 - 48.0 м²",
        "price_from": 7500000,
        "price_sqm": 165000,
        "count": 10
      },
      {
        "type": "2k",
        "name": "2-комнатная",
        "area": "58.0 - 72.0 м²",
        "price_from": 9600000,
        "price_sqm": 158000,
        "count": 14
      },
      {
        "type": "3k",
        "name": "3-комнатная",
        "area": "82.0 - 105.0 м²",
        "price_from": 13200000,
        "price_sqm": 154000,
        "count": 6
      }
    ],
    "domrf_url": "https://xn--80az8a.xn--d1aqf.xn--p1ai/сервисы/каталог-новостроек",
    "avito_url": "https://www.avito.ru/kirovskaya_oblast_kirov/kvartiry?q=ЖК+Видный+Киров",
    "builder_url": "https://ksm-kirov.ru/catalog/projects/vidnyy",
    "contact_phone": "+7 (8332) 51-11-11"
  },
  {
    "id": "zhk-river-park",
    "name": "ЖК River Park (Ривер Парк)",
    "developer": "Кировспецмонтаж (КСМ)",
    "district": "Первомайский район",
    "microdistrict": "Озерки",
    "address": "г. Киров, Прибрежный бульвар, 6/1, 6/2",
    "lat": 58.65586,
    "lng": 49.68488,
    "price_from": 3700000,
    "price_to": 10800000,
    "price_sqm_from": 105000,
    "completion_date": "2026 (сдача очередей)",
    "completion_year": 2026,
    "is_completed": false,
    "housing_class": "Комфорт+",
    "finishing": [
      "rough",
      "turnkey"
    ],
    "floors": "10-18 этажей",
    "wall_material": "Монолит, панель",
    "images": [
      "https://ksm-kirov.ru/media/Catalog/ProjectHeroSlide/2025-09-16/16ef3defe98560d28d20cdce8b8a48b2.jpg",
      "https://ksm-kirov.ru/media/Catalog/BuildingProgressImage/2026-05-18/1e88fdff46ba4fda117597e4e7539939.jpg",
      "https://ksm-kirov.ru/media/Catalog/BuildingProgressImage/2026-05-18/384e6994906242be68e94f91af162f34.jpg",
      "https://ksm-kirov.ru/media/Catalog/Project/2024-01-12/genplan_a9cdf0ea7b46bf17ab1a3ba411688d2c.jpg"
    ],
    "description": "ЖК «Ривер Парк» - проект в живописной природной локации у реки Вятки и озер. Закрытый двор без машин, зоны отдыха, спортивные площадки, прогулочные бульвары, собственный детский сад и видовые закаты с верхних этажей.",
    "features": [
      "Вид на реку Вятку",
      "Собственный детский сад",
      "Скидка 8 000 р./м² на отделку"
    ],
    "apartments": [
      {
        "type": "studio",
        "name": "Студия",
        "area": "26.0 - 29.0 м²",
        "price_from": 3700000,
        "price_sqm": 135000,
        "count": 8
      },
      {
        "type": "1k",
        "name": "1-комнатная",
        "area": "36.0 - 44.0 м²",
        "price_from": 4650000,
        "price_sqm": 115000,
        "count": 14
      },
      {
        "type": "2k",
        "name": "2-комнатная",
        "area": "54.0 - 65.0 м²",
        "price_from": 6400000,
        "price_sqm": 105000,
        "count": 16
      }
    ],
    "domrf_url": "https://xn--80az8a.xn--d1aqf.xn--p1ai/сервисы/каталог-новостроек/комплекс/45610",
    "avito_url": "https://www.avito.ru/kirovskaya_oblast_kirov/kvartiry?q=ЖК+Ривер+Парк+Киров",
    "builder_url": "https://ksm-kirov.ru/catalog/projects/zhk-river-park",
    "contact_phone": "+7 (8332) 51-11-11"
  },
  {
    "id": "zhk-ozerki-ksm",
    "name": "ЖК Озерки",
    "developer": "Кировспецмонтаж (КСМ)",
    "district": "Первомайский район",
    "microdistrict": "Озерки",
    "address": "г. Киров, ул. Торфяная, 13в",
    "lat": 58.662489,
    "lng": 49.685795,
    "price_from": 4187700,
    "price_to": 9500000,
    "price_sqm_from": 115000,
    "completion_date": "4 кв. 2026",
    "completion_year": 2026,
    "is_completed": false,
    "housing_class": "Комфорт",
    "finishing": [
      "rough",
      "turnkey"
    ],
    "floors": "17 этажей",
    "wall_material": "Панель",
    "images": [
      "https://ksm-kirov.ru/media/Catalog/ProjectHeroSlide/2026-09-21/427505601eb286c4749592b08e27919e.jpg",
      "https://ksm-kirov.ru/media/Catalog/BuildingProgressImage/2026-10-19/08ab914d561baf117f508aa6d847698e.jpg",
      "https://ksm-kirov.ru/media/Catalog/BuildingProgressImage/2026-10-19/58b63fc0ef37ec406d6906bceeedbd6a.jpg",
      "https://ksm-kirov.ru/media/Catalog/Project/2026-09-04/genplan_9f305c8153c7187c7e8a7d14f936e332.jpg"
    ],
    "description": "Озерки расположены в живописной заречной части Кирова недалеко от Нового моста через реку Вятку. Комфортное проживание для всей семьи вдали от городского шума, в окружении природы и с развитой инфраструктурой.",
    "features": [
      "Черновая и чистовая отделка",
      "Школа и детский сад в микрорайоне",
      "Остановка транспорта рядом",
      "Семейная ипотека"
    ],
    "apartments": [
      {
        "type": "1k",
        "name": "1-комнатная",
        "area": "34.0 - 42.0 м²",
        "price_from": 4187700,
        "price_sqm": 118000,
        "count": 16
      },
      {
        "type": "2k",
        "name": "2-комнатная",
        "area": "50.0 - 63.0 м²",
        "price_from": 5850000,
        "price_sqm": 115000,
        "count": 20
      },
      {
        "type": "3k",
        "name": "3-комнатная",
        "area": "68.0 - 80.0 м²",
        "price_from": 7850000,
        "price_sqm": 115000,
        "count": 12
      }
    ],
    "domrf_url": "https://xn--80az8a.xn--d1aqf.xn--p1ai/сервисы/каталог-новостроек",
    "avito_url": "https://www.avito.ru/kirovskaya_oblast_kirov/kvartiry?q=ЖК+Озерки+Киров",
    "builder_url": "https://ksm-kirov.ru/catalog/projects/mkr-ozerki",
    "contact_phone": "+7 (8332) 51-11-11"
  },
  {
    "id": "zhk-skandinaviya",
    "name": "ЖК Скандинавия",
    "developer": "Кировский ССК",
    "district": "Ленинский район",
    "microdistrict": "Юго-Западный",
    "address": "г. Киров, ул. Анжелия Михеева, 1, 5 / Скандинавский проезд",
    "lat": 58.5902,
    "lng": 49.5684,
    "price_from": 4400000,
    "price_to": 11500000,
    "price_sqm_from": 112000,
    "completion_date": "2027 - 2030",
    "completion_year": 2027,
    "is_completed": false,
    "housing_class": "Комфорт",
    "finishing": [
      "rough",
      "turnkey"
    ],
    "floors": "9-17 этажей",
    "wall_material": "Панель ССК, монолит",
    "images": [
      "https://kvartiry.kssk.ru/upload/iblock/49c/f8g4q2xeh4al692ecup12vtqfdy85u4d/mikheeva_1_skandinaviya.jpg"
    ],
    "description": "Жилой комплекс Скандинавия от Кировского ССК рядом с новой школой на 1500 мест. Приватные секции по 2-3 квартиры на этаже, студии и просторные европланировки.",
    "features": [
      "Школа на 1500 мест рядом",
      "Секции 2-3 квартиры на этаже",
      "Новый участок ул. Михеева"
    ],
    "apartments": [
      {
        "type": "studio",
        "name": "Студия",
        "area": "27.9 - 30.0 м²",
        "price_from": 4400000,
        "price_sqm": 148000,
        "count": 10
      },
      {
        "type": "1k",
        "name": "1-комнатная",
        "area": "36.0 - 43.0 м²",
        "price_from": 5100000,
        "price_sqm": 128000,
        "count": 18
      },
      {
        "type": "2k",
        "name": "2-комнатная",
        "area": "52.0 - 65.0 м²",
        "price_from": 6900000,
        "price_sqm": 118000,
        "count": 20
      },
      {
        "type": "3k",
        "name": "3-комнатная (евро)",
        "area": "72.0 - 83.8 м²",
        "price_from": 9200000,
        "price_sqm": 112000,
        "count": 9
      }
    ],
    "domrf_url": "https://scandinaviya.kssk.ru",
    "avito_url": "https://www.avito.ru/kirovskaya_oblast_kirov/kvartiry?q=ЖК+Скандинавия+Киров",
    "builder_url": "https://kvartiry.kssk.ru/objects/mikheeva-1/",
    "contact_phone": "+7 (8332) 71-44-44"
  },
  {
    "id": "zhk-metro",
    "name": "ЖК Метро",
    "developer": "Кировский ССК",
    "district": "Октябрьский район",
    "microdistrict": "Юго-Западный",
    "address": "г. Киров, ул. Московская, 209А",
    "lat": 58.59839,
    "lng": 49.57522,
    "price_from": 4500000,
    "price_to": 9900000,
    "price_sqm_from": 114000,
    "completion_date": "2027 - 2028",
    "completion_year": 2027,
    "is_completed": false,
    "housing_class": "Комфорт",
    "finishing": [
      "rough",
      "turnkey"
    ],
    "floors": "16-17 этажей",
    "wall_material": "Монолит-панель ССК",
    "images": [
      "https://kvartiry.kssk.ru/upload/iblock/719/g19i00a63etqsrn5jh9yw7g9iddkrp3o/moskovskaya_d_209a_metro.jpg"
    ],
    "description": "Жилой комплекс Метро в юго-западном районе Кирова вдоль Московской улицы с удобным выездом в центр. Квартиры с черновой, чистовой отделкой и возможностью меблировки.",
    "features": [
      "Удобная транспортная развязка",
      "Частичный ПВ 10%",
      "Отделка по спеццене"
    ],
    "apartments": [
      {
        "type": "studio",
        "name": "Студия",
        "area": "26.5 - 29.0 м²",
        "price_from": 4500000,
        "price_sqm": 152000,
        "count": 9
      },
      {
        "type": "1k",
        "name": "1-комнатная",
        "area": "35.0 - 42.0 м²",
        "price_from": 5200000,
        "price_sqm": 130000,
        "count": 16
      },
      {
        "type": "2k",
        "name": "2-комнатная",
        "area": "51.0 - 62.0 м²",
        "price_from": 6800000,
        "price_sqm": 114000,
        "count": 14
      }
    ],
    "domrf_url": "https://xn--80az8a.xn--d1aqf.xn--p1ai/сервисы/каталог-новостроек",
    "avito_url": "https://www.avito.ru/kirovskaya_oblast_kirov/kvartiry?q=ЖК+Метро+Киров",
    "builder_url": "https://kvartiry.kssk.ru/objects/ul-moskovskaya-d-209a/",
    "contact_phone": "+7 (8332) 71-44-44"
  },
  {
    "id": "zhk-sloboda",
    "name": "ЖК Слобода",
    "developer": "Кировский ССК",
    "district": "Ленинский район",
    "microdistrict": "Чистые Пруды",
    "address": "г. Киров, ул. Потребкооперации, 34",
    "lat": 58.56287,
    "lng": 49.62795,
    "price_from": 3900000,
    "price_to": 8800000,
    "price_sqm_from": 102000,
    "completion_date": "2026 - II кв. 2027",
    "completion_year": 2027,
    "is_completed": false,
    "housing_class": "Комфорт",
    "finishing": [
      "rough",
      "turnkey"
    ],
    "floors": "14-17 этажей",
    "wall_material": "Панель ССК",
    "images": [
      "https://kvartiry.kssk.ru/upload/iblock/927/imjbg3ysuae0tfi3227qg2osp4w67853/ul_potrebkooperatsii_34_sloboda.jpg"
    ],
    "description": "Жилой комплекс Слобода на Юго-Западе вблизи природы: однокомнатные, двухкомнатные, 3- и 4-комнатные квартиры с поэтапным вводом секций.",
    "features": [
      "Доступная цена входа",
      "Частичный ПВ 10%",
      "Развитая инфраструктура района"
    ],
    "apartments": [
      {
        "type": "studio",
        "name": "Студия",
        "area": "25.0 - 28.0 м²",
        "price_from": 3900000,
        "price_sqm": 138000,
        "count": 11
      },
      {
        "type": "1k",
        "name": "1-комнатная",
        "area": "34.0 - 41.0 м²",
        "price_from": 4700000,
        "price_sqm": 118000,
        "count": 18
      },
      {
        "type": "2k",
        "name": "2-комнатная",
        "area": "50.0 - 60.0 м²",
        "price_from": 5900000,
        "price_sqm": 102000,
        "count": 15
      }
    ],
    "domrf_url": "https://xn--80az8a.xn--d1aqf.xn--p1ai/сервисы/каталог-новостроек",
    "avito_url": "https://www.avito.ru/kirovskaya_oblast_kirov/kvartiry?q=ЖК+Слобода+Киров",
    "builder_url": "https://kvartiry.kssk.ru/objects/ul-potrebkooperatsii-34/",
    "contact_phone": "+7 (8332) 71-44-44"
  },
  {
    "id": "zhk-x2",
    "name": "ЖК Х2",
    "developer": "Кировский ССК",
    "district": "Ленинский район",
    "microdistrict": "Центр (Ленинский)",
    "address": "г. Киров, Хлебозаводской проезд, 2",
    "lat": 58.60265,
    "lng": 49.6451,
    "price_from": 6700000,
    "price_to": 15900000,
    "price_sqm_from": 148000,
    "completion_date": "IV кв. 2026 - I кв. 2027",
    "completion_year": 2027,
    "is_completed": false,
    "housing_class": "Бизнес",
    "finishing": [
      "rough",
      "white_box"
    ],
    "floors": "17 этажей",
    "wall_material": "Монолит-кирпич",
    "images": [
      "https://kvartiry.kssk.ru/upload/iblock/c7e/5c12b742xcjii30vctd72fxpjjisha9o/khlebozavodskoy_pr_d_d_2_kh2.png"
    ],
    "description": "Жилой комплекс бизнес-класса Х2 в центре Кирова. Стильная архитектура, закрытый двор и быстрая выдача ключей.",
    "features": [
      "Бизнес-класс в ближнем центре",
      "Высокая готовность",
      "Подземный паркинг"
    ],
    "apartments": [
      {
        "type": "1k",
        "name": "1-комнатная",
        "area": "40.0 - 46.0 м²",
        "price_from": 6700000,
        "price_sqm": 156000,
        "count": 8
      },
      {
        "type": "2k",
        "name": "2-комнатная",
        "area": "58.0 - 70.0 м²",
        "price_from": 9100000,
        "price_sqm": 150000,
        "count": 10
      },
      {
        "type": "3k",
        "name": "3-комнатная",
        "area": "80.0 - 102.0 м²",
        "price_from": 12300000,
        "price_sqm": 148000,
        "count": 5
      }
    ],
    "domrf_url": "https://xn--80az8a.xn--d1aqf.xn--p1ai/сервисы/каталог-новостроек",
    "avito_url": "https://www.avito.ru/kirovskaya_oblast_kirov/kvartiry?q=ЖК+Х2+Киров",
    "builder_url": "https://kvartiry.kssk.ru/objects/khlebozavodskoy-pr-d-d-2-kh2/",
    "contact_phone": "+7 (8332) 71-44-44"
  },
  {
    "id": "zhk-dom-u-reki",
    "name": "ЖК Дом у реки",
    "developer": "Кировский ССК",
    "district": "Первомайский район",
    "microdistrict": "Дымково",
    "address": "г. Киров, ул. Заводская, 14, 14к2",
    "lat": 58.62803,
    "lng": 49.67586,
    "price_from": 6210000,
    "price_to": 12800000,
    "price_sqm_from": 132000,
    "completion_date": "IV кв. 2027 - I кв. 2028",
    "completion_year": 2027,
    "is_completed": false,
    "housing_class": "Комфорт+",
    "finishing": [
      "rough",
      "turnkey"
    ],
    "floors": "16 этажей",
    "wall_material": "Монолит-кирпич",
    "images": [
      "https://kvartiry.kssk.ru/upload/iblock/d0a/27j0ywfm08rxqfgjp8tlxo9r0tphrrmv/ul_zavodskaya_14_k2.jpg"
    ],
    "description": "Жилой комплекс Дом у реки с видовыми квартирами семейного формата и панорамой на реку Вятку от застройщика Кировский ССК.",
    "features": [
      "Панорама на реку Вятку",
      "Семейные планировки 41-69 м²",
      "Близость к историческому центру"
    ],
    "apartments": [
      {
        "type": "2k",
        "name": "2-комнатная",
        "area": "41.1 - 54.0 м²",
        "price_from": 6210000,
        "price_sqm": 142000,
        "count": 14
      },
      {
        "type": "3k",
        "name": "3-комнатная (евро)",
        "area": "60.0 - 69.1 м²",
        "price_from": 8600000,
        "price_sqm": 132000,
        "count": 10
      }
    ],
    "domrf_url": "https://domureki.kssk.ru",
    "avito_url": "https://www.avito.ru/kirovskaya_oblast_kirov/kvartiry?q=Дом+у+реки+Киров",
    "builder_url": "https://kvartiry.kssk.ru/objects/ul-zavodskaya-14-k2/",
    "contact_phone": "+7 (8332) 71-44-44"
  },
  {
    "id": "zhk-pushkina",
    "name": "ЖК Пушкина",
    "developer": "Кировский ССК",
    "district": "Нововятский район",
    "microdistrict": "Нововятск",
    "address": "г. Киров, Нововятский р-н, ул. Пушкина, 25, 25/1",
    "lat": 58.51136,
    "lng": 49.6917,
    "price_from": 3300000,
    "price_to": 7400000,
    "price_sqm_from": 92000,
    "completion_date": "IV кв. 2026 - IV кв. 2029",
    "completion_year": 2027,
    "is_completed": false,
    "housing_class": "Комфорт",
    "finishing": [
      "rough",
      "turnkey"
    ],
    "floors": "10-16 этажей",
    "wall_material": "Панель ССК",
    "images": [
      "https://kvartiry.kssk.ru/upload/iblock/114/gwg141eh80qp0gvx7ei5ga6nbncr6vhv/ul_pushkina_25.jpg",
      "https://kvartiry.kssk.ru/upload/iblock/b62/vvoafz877negrk7je752548b3mfemchb/1879_Start-prodazh_Novovyatsk_Pushkina-25_2-sektsiya_800kh600_zima.png"
    ],
    "description": "Жилой комплекс Пушкина в Нововятском районе от застройщика Кировский ССК. Доступные квартиры с покупкой в ипотеку и рассрочку.",
    "features": [
      "Самый доступный порог входа в городе",
      "Частичный ПВ 10%",
      "Рядом зеленая зона"
    ],
    "apartments": [
      {
        "type": "studio",
        "name": "Студия",
        "area": "24.5 - 28.0 м²",
        "price_from": 3300000,
        "price_sqm": 122000,
        "count": 12
      },
      {
        "type": "1k",
        "name": "1-комнатная",
        "area": "34.0 - 40.0 м²",
        "price_from": 3950000,
        "price_sqm": 104000,
        "count": 20
      },
      {
        "type": "2k",
        "name": "2-комнатная",
        "area": "49.0 - 59.0 м²",
        "price_from": 5100000,
        "price_sqm": 92000,
        "count": 16
      }
    ],
    "domrf_url": "https://xn--80az8a.xn--d1aqf.xn--p1ai/сервисы/каталог-новостроек",
    "avito_url": "https://www.avito.ru/kirovskaya_oblast_kirov/kvartiry?q=ЖК+Пушкина+Киров",
    "builder_url": "https://kvartiry.kssk.ru/objects/pushkina-25/",
    "contact_phone": "+7 (8332) 71-44-44"
  },
  {
    "id": "zhk-metropolis",
    "name": "ЖК Метрополис",
    "developer": "ПрофСтрой",
    "district": "Ленинский район",
    "microdistrict": "Юго-Западный",
    "address": "г. Киров, ул. Воровского, 173 (р-н Зубаревского леса)",
    "lat": 58.59733,
    "lng": 49.5826,
    "price_from": 4100000,
    "price_to": 11200000,
    "price_sqm_from": 128000,
    "completion_date": "III кв. 2029",
    "completion_year": 2029,
    "is_completed": false,
    "housing_class": "Комфорт+",
    "finishing": [
      "rough",
      "white_box"
    ],
    "floors": "25 этажей",
    "wall_material": "Монолит-кирпич",
    "images": [
      "https://static.tildacdn.com/tild6666-3534-4362-b639-303230326131/_FE1HS0dFx-NlmTCU1iZ.jpg",
      "https://static.tildacdn.com/tila3462-6331-4339-b632-363237306163/home-10.webp",
      "https://static.tildacdn.com/tila3132-3664-4138-a338-643564316237/home-11.webp"
    ],
    "description": "Масштабный жилой квартал: 25-этажная секция I этапа, общий стилобат с благоустройством на кровле, двухуровневый закрытый паркинг и траншевая ипотека.",
    "features": [
      "Старт продаж",
      "Стилобат с кровлей-парком",
      "Закрытый 2-ур. паркинг",
      "Траншевая ипотека"
    ],
    "apartments": [
      {
        "type": "studio",
        "name": "Студия",
        "area": "21.5 - 26.0 м²",
        "price_from": 4100000,
        "price_sqm": 158000,
        "count": 22
      },
      {
        "type": "1k",
        "name": "1-комнатная",
        "area": "32.0 - 40.0 м²",
        "price_from": 4950000,
        "price_sqm": 138000,
        "count": 35
      },
      {
        "type": "2k",
        "name": "2-комнатная",
        "area": "46.0 - 56.0 м²",
        "price_from": 6800000,
        "price_sqm": 132000,
        "count": 28
      },
      {
        "type": "3k",
        "name": "3-комнатная",
        "area": "60.0 - 66.6 м²",
        "price_from": 8900000,
        "price_sqm": 128000,
        "count": 15
      }
    ],
    "domrf_url": "https://xn--80az8a.xn--d1aqf.xn--p1ai/сервисы/каталог-новостроек",
    "avito_url": "https://www.avito.ru/kirovskaya_oblast_kirov/kvartiry?q=ЖК+Метрополис+Киров",
    "builder_url": "https://xn----dtbfdhlbb8adiakbpbqnfoz7q.xn--p1ai/",
    "contact_phone": "+7 (922) 990-57-17"
  },
  {
    "id": "zhk-vdohnovenie",
    "name": "ЖК Вдохновение",
    "developer": "ПрофСтрой",
    "district": "Ленинский район",
    "microdistrict": "Юго-Западный",
    "address": "г. Киров, мкр. Урванцево, ул. Энтузиастов, 17 к.1",
    "lat": 58.58491,
    "lng": 49.5726,
    "price_from": 5300000,
    "price_to": 11800000,
    "price_sqm_from": 134000,
    "completion_date": "III кв. 2028",
    "completion_year": 2028,
    "is_completed": false,
    "housing_class": "Комфорт+",
    "finishing": [
      "white_box"
    ],
    "floors": "14-17 этажей",
    "wall_material": "Кирпич, монолит",
    "images": [
      "https://static.tildacdn.com/tila6534-6262-4633-a365-343565383364/home-12.webp",
      "https://static.tildacdn.com/tild3837-3566-4365-a532-626230323562/UI0YXVYMelhMVxl5rBcE.jpg"
    ],
    "description": "Современный комплекс в районе Европейских улочек с субсидированными ставками по семейной ипотеке и скидками через кабинет агента до 6.5%.",
    "features": [
      "Район Европейские улочки",
      "Скидки до 6.5%",
      "Семейная ипотека со сниженной ставкой"
    ],
    "apartments": [
      {
        "type": "1k",
        "name": "1-комнатная",
        "area": "34.0 - 42.0 м²",
        "price_from": 5300000,
        "price_sqm": 146000,
        "count": 14
      },
      {
        "type": "2k",
        "name": "2-комнатная (евро)",
        "area": "41.7 - 52.0 м²",
        "price_from": 6900000,
        "price_sqm": 139000,
        "count": 18
      },
      {
        "type": "3k",
        "name": "3-комнатная (евро)",
        "area": "51.4 - 68.0 м²",
        "price_from": 7140000,
        "price_sqm": 134000,
        "count": 10
      }
    ],
    "domrf_url": "https://xn--80az8a.xn--d1aqf.xn--p1ai/сервисы/каталог-новостроек",
    "avito_url": "https://www.avito.ru/kirovskaya_oblast_kirov/kvartiry?q=ЖК+Вдохновение+Киров",
    "builder_url": "https://xn----dtbfdhlbb8adiakbpbqnfoz7q.xn--p1ai/",
    "contact_phone": "+7 (922) 990-57-17"
  },
  {
    "id": "zhk-kapital",
    "name": "ЖК Капитал",
    "developer": "ПрофСтрой",
    "district": "Первомайский район",
    "microdistrict": "Исторический центр",
    "address": "г. Киров, ул. Орловская, 62Б",
    "lat": 58.59489,
    "lng": 49.66635,
    "price_from": 12800000,
    "price_to": 26000000,
    "price_sqm_from": 178000,
    "completion_date": "IV кв. 2027",
    "completion_year": 2027,
    "is_completed": false,
    "housing_class": "Бизнес",
    "finishing": [
      "white_box"
    ],
    "floors": "8-10 этажей",
    "wall_material": "Керамический кирпич",
    "images": [
      "https://static.tildacdn.com/tila6161-3363-4861-a130-636338333737/home-13.webp",
      "https://static.tildacdn.com/tild3337-6364-4561-b331-346438646334/AIJ93s9G7AGKk_coepWz.jpg"
    ],
    "description": "Клубный дом бизнес-класса в историческом центре Кирова. Камерная атмосфера, высокие потолки, подземный паркинг и закрытый двор.",
    "features": [
      "Клубный формат в центре",
      "Подземный паркинг",
      "Кирпичные стены"
    ],
    "apartments": [
      {
        "type": "2k",
        "name": "2-комнатная",
        "area": "66.0 - 80.0 м²",
        "price_from": 12800000,
        "price_sqm": 182000,
        "count": 8
      },
      {
        "type": "3k",
        "name": "3-комнатная",
        "area": "90.0 - 125.0 м²",
        "price_from": 16800000,
        "price_sqm": 178000,
        "count": 5
      }
    ],
    "domrf_url": "https://xn--80az8a.xn--d1aqf.xn--p1ai/сервисы/каталог-новостроек",
    "avito_url": "https://www.avito.ru/kirovskaya_oblast_kirov/kvartiry?q=ЖК+Капитал+Киров",
    "builder_url": "https://xn----dtbfdhlbb8adiakbpbqnfoz7q.xn--p1ai/",
    "contact_phone": "+7 (922) 990-57-17"
  },
  {
    "id": "zhk-garmoniya",
    "name": "ЖК Гармония",
    "developer": "ПрофСтрой",
    "district": "Первомайский район",
    "microdistrict": "Исторический центр",
    "address": "г. Киров, ул. Ленина, 106",
    "lat": 58.59111,
    "lng": 49.68249,
    "price_from": 10800000,
    "price_to": 21500000,
    "price_sqm_from": 165000,
    "completion_date": "IV кв. 2026",
    "completion_year": 2026,
    "is_completed": false,
    "housing_class": "Бизнес",
    "finishing": [
      "white_box"
    ],
    "floors": "7-10 этажей",
    "wall_material": "Светлый кирпич",
    "images": [
      "https://static.tildacdn.com/tila3762-6538-4536-b638-363165303338/home-14.webp",
      "https://static.tildacdn.com/tila3639-3233-4161-b166-346261303066/home-15.webp"
    ],
    "description": "Дом высокой степени готовности в историческом центре на ул. Ленина, 106. Светлый кирпичный фасад, большие окна, малоэтажная секция.",
    "features": [
      "Сдача в конце 2026 г.",
      "Исторический центр",
      "Малоэтажная секция"
    ],
    "apartments": [
      {
        "type": "2k",
        "name": "2-комнатная",
        "area": "62.0 - 74.0 м²",
        "price_from": 10800000,
        "price_sqm": 170000,
        "count": 6
      },
      {
        "type": "3k",
        "name": "3-комнатная",
        "area": "85.0 - 110.0 м²",
        "price_from": 14500000,
        "price_sqm": 165000,
        "count": 4
      }
    ],
    "domrf_url": "https://xn--80az8a.xn--d1aqf.xn--p1ai/сервисы/каталог-новостроек",
    "avito_url": "https://www.avito.ru/kirovskaya_oblast_kirov/kvartiry?q=ЖК+Гармония+Киров",
    "builder_url": "https://xn----dtbfdhlbb8adiakbpbqnfoz7q.xn--p1ai/garmonia",
    "contact_phone": "+7 (922) 990-57-17"
  },
  {
    "id": "zhk-murashinskiy-7",
    "name": "Дом на Мурашинском 7",
    "developer": "ПрофСтрой",
    "district": "Октябрьский район",
    "microdistrict": "ОЦМ",
    "address": "г. Киров, Мурашинский проезд, д. 7",
    "lat": 58.616364,
    "lng": 49.608994,
    "price_from": 6325000,
    "price_to": 8520000,
    "price_sqm_from": 147000,
    "completion_date": "Сдан (II кв. 2026)",
    "completion_year": 2026,
    "is_completed": true,
    "housing_class": "Комфорт",
    "finishing": [
      "rough",
      "white_box"
    ],
    "floors": "13 этажей",
    "wall_material": "Кирпич",
    "images": [
      "/images/developments/zhk-murashinskiy-7.jpg",
      "https://static.tildacdn.com/tild6231-3264-4338-b964-376639383131/_652____2.png"
    ],
    "description": "Кирпичный жилой дом комфорт-класса в Октябрьском районе недалеко от парка Победы. 13 этажей, 77 квартир, тёплый чердак, два лифта, закрытая придомовая территория.",
    "features": [
      "Дом сдан",
      "100% кирпич",
      "Рядом парк Победы",
      "Всего 77 квартир"
    ],
    "apartments": [
      {
        "type": "1k",
        "name": "1-комнатная",
        "area": "42.9 - 43.6 м²",
        "price_from": 6325000,
        "price_sqm": 147440,
        "count": 5
      },
      {
        "type": "2k",
        "name": "2-комнатная",
        "area": "54.6 м²",
        "price_from": 8262000,
        "price_sqm": 151320,
        "count": 1
      }
    ],
    "domrf_url": "https://xn--80az8a.xn--d1aqf.xn--p1ai/сервисы/каталог-новостроек/объект/58185",
    "avito_url": "https://www.avito.ru/kirovskaya_oblast_kirov/kvartiry?q=Мурашинский+проезд+7+Киров",
    "builder_url": "https://xn----dtbfdhlbb8adiakbpbqnfoz7q.xn--p1ai/",
    "contact_phone": "+7 (8332) 77-50-50"
  },
  {
    "id": "zhk-zapovedny",
    "name": "ЖК Заповедный",
    "developer": "Стройсоюз",
    "district": "Первомайский район",
    "microdistrict": "Макарье",
    "address": "г. Киров, ул. Сандаловская, 2а, 2а/1 / ул. Заповедная",
    "lat": 58.62139,
    "lng": 49.71333,
    "price_from": 4880000,
    "price_to": 9500000,
    "price_sqm_from": 118000,
    "completion_date": "до II кв. 2027",
    "completion_year": 2027,
    "is_completed": false,
    "housing_class": "Комфорт",
    "finishing": [
      "rough",
      "turnkey"
    ],
    "floors": "4-5 этажей",
    "wall_material": "Кирпич",
    "images": [
      "/images/developments/zhk-zapovedny.png",
      "https://stroy-soyuz.ru/upload/iblock/c3a/d4ofo47mmbuc9qno62gff5vywm55vfqw.jpg",
      "https://stroy-soyuz.ru/upload/iblock/744/0zpz1spuzzejd49qdp6asnnyfr4i61h4.jpg",
      "https://stroy-soyuz.ru/upload/iblock/c9e/jghdl1s1opeso7q599t276qaov1qmtj8.jpg"
    ],
    "description": "Малоэтажный кирпичный квартал в зеленой зоне. В новой очереди действует программа с ремонтом 15 000 ₽/м² и сниженной ипотечной ставкой.",
    "features": [
      "Малоэтажная кирпичная застройка",
      "Загородная атмосфера",
      "Выгодный ремонт от застройщика"
    ],
    "apartments": [
      {
        "type": "studio",
        "name": "Студия",
        "area": "27.0 - 31.0 м²",
        "price_from": 4880000,
        "price_sqm": 148000,
        "count": 8
      },
      {
        "type": "1k",
        "name": "1-комнатная",
        "area": "36.0 - 42.0 м²",
        "price_from": 5100000,
        "price_sqm": 130000,
        "count": 14
      },
      {
        "type": "2k",
        "name": "2-комнатная",
        "area": "50.0 - 62.0 м²",
        "price_from": 5800000,
        "price_sqm": 118000,
        "count": 12
      }
    ],
    "domrf_url": "https://xn--80az8a.xn--d1aqf.xn--p1ai/сервисы/каталог-новостроек",
    "avito_url": "https://www.avito.ru/kirovskaya_oblast_kirov/kvartiry?q=ЖК+Заповедный+Киров",
    "builder_url": "https://stroy-soyuz.ru/projects/zhk-zapovednyy-3-ochered/",
    "contact_phone": "+7 (8332) 71-57-05"
  },
  {
    "id": "zhk-repinskie-prudy",
    "name": "ЖК Репинские пруды",
    "developer": "Стройсоюз",
    "district": "Ленинский район",
    "microdistrict": "Центр (Ленинский)",
    "address": "г. Киров, ул. Блюхера, 46 / ул. Никитская",
    "lat": 58.58245,
    "lng": 49.6753,
    "price_from": 5650000,
    "price_to": 14500000,
    "price_sqm_from": 166000,
    "completion_date": "II кв. 2028",
    "completion_year": 2028,
    "is_completed": false,
    "housing_class": "Комфорт+",
    "finishing": [
      "rough",
      "white_box"
    ],
    "floors": "8-14 этажей",
    "wall_material": "Кирпич",
    "images": [
      "https://stroy-soyuz.ru/upload/iblock/62e/t5dvw0jxn5qxj4f615o7h5dflxyv1ev2.png",
      "https://stroy-soyuz.ru/upload/iblock/d06/jyushe9vk58q833owd579vv2osugiy2p.jpg",
      "https://stroy-soyuz.ru/upload/iblock/273/bsvzvtefcq6psgou4jdp9v9npiv49ld2.jpg",
      "https://stroy-soyuz.ru/upload/iblock/e52/u3ujex82p4p9metih19j1vhjhvzlbi4h.jpg"
    ],
    "description": "Новая очередь престижного жилого комплекса в центральной части Кирова рядом с парковой зоной и инфраструктурой.",
    "features": [
      "Центральное расположение",
      "Кирпичные дома",
      "Закрытые дворы"
    ],
    "apartments": [
      {
        "type": "1k",
        "name": "1-комнатная",
        "area": "34.0 - 42.0 м²",
        "price_from": 5650000,
        "price_sqm": 168000,
        "count": 10
      },
      {
        "type": "2k",
        "name": "2-комнатная",
        "area": "54.0 - 68.0 м²",
        "price_from": 8900000,
        "price_sqm": 166000,
        "count": 12
      }
    ],
    "domrf_url": "https://xn--80az8a.xn--d1aqf.xn--p1ai/сервисы/каталог-новостроек",
    "avito_url": "https://www.avito.ru/kirovskaya_oblast_kirov/kvartiry?q=Репинские+пруды+Киров",
    "builder_url": "https://stroy-soyuz.ru/projects/zhk-repinskie-prudy-2-ochered/",
    "contact_phone": "+7 (8332) 71-57-05"
  },
  {
    "id": "zhk-sloboda-solomintsy",
    "name": "ЖК Слобода Соломинцы",
    "developer": "Стройсоюз",
    "district": "Нововятский район",
    "microdistrict": "Соломинцы",
    "address": "г. Киров, ул. Мичурина / ул. Соломинская",
    "lat": 58.50673,
    "lng": 49.67763,
    "price_from": 5200000,
    "price_to": 9800000,
    "price_sqm_from": 114000,
    "completion_date": "IV кв. 2028 - I кв. 2029",
    "completion_year": 2028,
    "is_completed": false,
    "housing_class": "Комфорт",
    "finishing": [
      "rough",
      "white_box"
    ],
    "floors": "4 этажа",
    "wall_material": "Кирпич",
    "images": [
      "https://stroy-soyuz.ru/upload/iblock/161/wmk1jwiyfgbbbk13kd5wmgcqrvk5rcdu.jpg",
      "https://stroy-soyuz.ru/upload/iblock/700/c17jyn7wdqqa91k2ach1wnjyudbv742w.jpg",
      "https://stroy-soyuz.ru/upload/iblock/457/1m47im8mfmkettbl73qlg29owd2p9cvo.jpg",
      "https://stroy-soyuz.ru/upload/iblock/cb6/9kmszsykuvdbvatarqkue0y0mn79xbwp.png"
    ],
    "description": "Малоэтажные 4-этажные кирпичные дома с дворами без машин, окруженные природой. Продуманные семейные планировки.",
    "features": [
      "Всего 4 этажа",
      "Дворы без машин",
      "Природа рядом",
      "Кирпичный дом"
    ],
    "apartments": [
      {
        "type": "1k",
        "name": "1-комнатная",
        "area": "38.0 - 44.0 м²",
        "price_from": 5200000,
        "price_sqm": 124000,
        "count": 10
      },
      {
        "type": "2k",
        "name": "2-комнатная",
        "area": "54.0 - 66.0 м²",
        "price_from": 6800000,
        "price_sqm": 114000,
        "count": 12
      }
    ],
    "domrf_url": "https://xn--80az8a.xn--d1aqf.xn--p1ai/сервисы/каталог-новостроек",
    "avito_url": "https://www.avito.ru/kirovskaya_oblast_kirov/kvartiry?q=Слобода+Соломинцы",
    "builder_url": "https://stroy-soyuz.ru/projects/zhk-sloboda-solomintsy/",
    "contact_phone": "+7 (8332) 71-57-05"
  },
  {
    "id": "zhk-premier",
    "name": "Клубный дом «Премьер»",
    "developer": "Стройсоюз",
    "district": "Первомайский район",
    "microdistrict": "Исторический центр",
    "address": "г. Киров, ул. Свободы, 115Г",
    "lat": 58.59508,
    "lng": 49.67707,
    "price_from": 11500000,
    "price_to": 28000000,
    "price_sqm_from": 185000,
    "completion_date": "2026 - 2027",
    "completion_year": 2027,
    "is_completed": false,
    "housing_class": "Премиум",
    "finishing": [
      "white_box"
    ],
    "floors": "5-7 этажей",
    "wall_material": "Кирпич",
    "images": [
      "https://stroy-soyuz.ru/upload/iblock/5d5/vxwl8zau5uas806jzu922qhucdl15kdl.jpg",
      "https://stroy-soyuz.ru/upload/iblock/49b/v54c7f56zjlfs0v4q5q4b2qauv5i98qd.jpg",
      "https://stroy-soyuz.ru/upload/iblock/fd5/4prln3b6hbvt7vhdvl86b0ihpkt0lv80.jpg",
      "https://stroy-soyuz.ru/upload/iblock/403/163gz82177dn13t7op4pp564rikjppd9.jpg"
    ],
    "description": "Приватный клубный дом в историческом центре города. Высокий уровень приватности, семейная ипотека 6% при ПВ 50%.",
    "features": [
      "Приватность и клубный формат",
      "Исторический центр",
      "Свободные планировки"
    ],
    "apartments": [
      {
        "type": "2k",
        "name": "2-комнатная",
        "area": "62.0 - 78.0 м²",
        "price_from": 11500000,
        "price_sqm": 185000,
        "count": 5
      },
      {
        "type": "3k",
        "name": "3-комнатная",
        "area": "90.0 - 130.0 м²",
        "price_from": 16800000,
        "price_sqm": 185000,
        "count": 4
      }
    ],
    "domrf_url": "https://xn--80az8a.xn--d1aqf.xn--p1ai/сервисы/каталог-новостроек",
    "avito_url": "https://www.avito.ru/kirovskaya_oblast_kirov/kvartiry?q=Премьер+Свободы+115",
    "builder_url": "https://stroy-soyuz.ru/projects/premier/",
    "contact_phone": "+7 (8332) 71-57-05"
  },
  {
    "id": "zhk-uspenskaya",
    "name": "Резиденция «На Успенской»",
    "developer": "Стройсоюз",
    "district": "Первомайский район",
    "microdistrict": "Исторический центр",
    "address": "г. Киров, ул. Успенская, 29, 33",
    "lat": 58.59662,
    "lng": 49.68814,
    "price_from": 11500000,
    "price_to": 24000000,
    "price_sqm_from": 178000,
    "completion_date": "2026 - 2027",
    "completion_year": 2027,
    "is_completed": false,
    "housing_class": "Премиум",
    "finishing": [
      "white_box"
    ],
    "floors": "4-6 этажей",
    "wall_material": "Кирпич",
    "images": [
      "https://stroy-soyuz.ru/upload/iblock/cef/yrb07os5t4crdbvsxu70hr1kmvm7bflj.jpg",
      "https://stroy-soyuz.ru/upload/iblock/5d5/vxwl8zau5uas806jzu922qhucdl15kdl.jpg",
      "https://stroy-soyuz.ru/upload/iblock/ebd/7ynvpus9i400j4ns5gtyvz37ob9fxfij.png"
    ],
    "description": "Камерная резиденция в историческом центре (корпус на Успенской, 29 - всего 8 квартир). Закрытый двор, дизайнерское лобби, угловые окна.",
    "features": [
      "Камерный дом (8 квартир)",
      "Дизайнерское лобби",
      "Закрытый внутренний двор"
    ],
    "apartments": [
      {
        "type": "2k",
        "name": "2-комнатная",
        "area": "65.0 - 75.0 м²",
        "price_from": 11500000,
        "price_sqm": 178000,
        "count": 4
      },
      {
        "type": "3k",
        "name": "3-комнатная",
        "area": "85.0 - 115.0 м²",
        "price_from": 15200000,
        "price_sqm": 178000,
        "count": 3
      }
    ],
    "domrf_url": "https://xn--80az8a.xn--d1aqf.xn--p1ai/сервисы/каталог-новостроек",
    "avito_url": "https://www.avito.ru/kirovskaya_oblast_kirov/kvartiry?q=Резиденция+на+Успенской",
    "builder_url": "https://stroy-soyuz.ru/",
    "contact_phone": "+7 (8332) 71-57-05"
  },
  {
    "id": "zhk-gorkogo-2a",
    "name": "Дом на Горького, 2А",
    "developer": "КИНО Девелопмент",
    "district": "Ленинский район",
    "microdistrict": "Центр (Ленинский)",
    "address": "г. Киров, ул. Горького, 2А",
    "lat": 58.603,
    "lng": 49.65067,
    "price_from": 11700000,
    "price_to": 24500000,
    "price_sqm_from": 175000,
    "completion_date": "III кв. 2027",
    "completion_year": 2027,
    "is_completed": false,
    "housing_class": "Бизнес",
    "finishing": [
      "white_box"
    ],
    "floors": "11 этажей",
    "wall_material": "Кирпич",
    "images": [
      "/images/developments/zhk-gorkogo-2a.jpg",
      "https://api.kino-dev.ru/storage/images/1rbYpBloGP0023-noc0003-2-1.jpg",
      "https://api.kino-dev.ru/storage/images/bGLWvQzB1i00340000-6-11zon.jpg",
      "https://api.kino-dev.ru/storage/images/gtu3oPsulnframe-1948766191.jpg"
    ],
    "description": "Кирпичный дом бизнес-класса в центральной части Кирова с подземным паркингом. В ноябре 2026 действуют скидки до 2.2 млн руб.",
    "features": [
      "Бизнес-класс",
      "Подземный паркинг",
      "Скидки до 2.2 млн в ноябре"
    ],
    "apartments": [
      {
        "type": "2k",
        "name": "2-комнатная",
        "area": "64.0 - 76.0 м²",
        "price_from": 11700000,
        "price_sqm": 180000,
        "count": 8
      },
      {
        "type": "3k",
        "name": "3-комнатная",
        "area": "88.0 - 118.0 м²",
        "price_from": 15400000,
        "price_sqm": 175000,
        "count": 6
      }
    ],
    "domrf_url": "https://xn--80az8a.xn--d1aqf.xn--p1ai/сервисы/каталог-новостроек",
    "avito_url": "https://www.avito.ru/kirovskaya_oblast_kirov/kvartiry?q=Горького+2а+Киров",
    "builder_url": "https://kino-dev.ru/proekty/gorkogo-2a",
    "contact_phone": "+7 (8332) 45-45-45"
  },
  {
    "id": "zhk-fusion-kino",
    "name": "ЖК Fusion (Фьюжн)",
    "developer": "КИНО Девелопмент",
    "district": "Нововятский район",
    "microdistrict": "Нововятск",
    "address": "Кирово-Чепецкий р-н, д. Шутовщина, ул. Ботаническая",
    "lat": 58.488508,
    "lng": 49.729865,
    "price_from": 3420000,
    "price_to": 8200000,
    "price_sqm_from": 108000,
    "completion_date": "II кв. 2027 - II кв. 2028",
    "completion_year": 2027,
    "is_completed": false,
    "housing_class": "Комфорт",
    "finishing": [
      "rough",
      "turnkey"
    ],
    "floors": "5-8 этажей",
    "wall_material": "Кирпич, монолит",
    "images": [
      "/images/developments/zhk-fusion-kino.jpg",
      "https://api.kino-dev.ru/storage/images/NiGpfLUDE4obshhii-render-dnem-5-2.png",
      "https://api.kino-dev.ru/storage/images/i6pjV6exkIframe-1948765895.jpg"
    ],
    "description": "Среднеэтажный пригородный проект рядом с Нововятским районом. Компактные студии и евро-планировки с выбором чистовой отделки.",
    "features": [
      "Доступный старт цены",
      "Малоэтажная среда",
      "Акционные лоты в ноябре"
    ],
    "apartments": [
      {
        "type": "studio",
        "name": "Студия",
        "area": "24.5 - 28.0 м²",
        "price_from": 3420000,
        "price_sqm": 128000,
        "count": 12
      },
      {
        "type": "1k",
        "name": "1-комнатная",
        "area": "34.0 - 41.0 м²",
        "price_from": 4200000,
        "price_sqm": 115000,
        "count": 18
      },
      {
        "type": "2k",
        "name": "2-комнатная",
        "area": "50.0 - 62.0 м²",
        "price_from": 5600000,
        "price_sqm": 108000,
        "count": 14
      }
    ],
    "domrf_url": "https://xn--80az8a.xn--d1aqf.xn--p1ai/сервисы/каталог-новостроек",
    "avito_url": "https://www.avito.ru/kirovskaya_oblast_kirov/kvartiry?q=ЖК+Фьюжн+Киров",
    "builder_url": "https://kino-dev.ru/proekty/fusion",
    "contact_phone": "+7 (8332) 45-45-45"
  },
  {
    "id": "zhk-yuterra",
    "name": "ЖК Ютерра",
    "developer": "КИНО Девелопмент",
    "district": "Нововятский район",
    "microdistrict": "Нововятск",
    "address": "Кирово-Чепецкий р-н, д. Шутовщина, ул. Беговая / ул. Творчества",
    "lat": 58.4835,
    "lng": 49.7338,
    "price_from": 2999000,
    "price_to": 7900000,
    "price_sqm_from": 102000,
    "completion_date": "I кв. 2029",
    "completion_year": 2029,
    "is_completed": false,
    "housing_class": "Комфорт",
    "finishing": [
      "white_box",
      "turnkey"
    ],
    "floors": "5-8 этажей",
    "wall_material": "Кирпич, монолит",
    "images": [
      "https://cdn.idalite.ru/i/insecure/q:85/rs:fit:1200:1200/plain/s3://idalite-media/media/images/b6887fedb1774ab6843843d591b7e2b7.jpg",
      "https://cdn.idalite.ru/i/insecure/q:85/rs:fit:1920:0/g:ce/bl:0/c:0/plain/s3://idalite-media/media/projects/19305b28-5de6-427b-b7dd-dee0829c24de/sites/blocks/29c0dcb70fc241b5a0fccd5e1f035f6d.jpg",
      "/images/developments/zhk-fusion-kino.jpg"
    ],
    "description": "Старт продаж 03.11.2026: 6 кварталов из 14 домов в эстетике минимализма. Школа на 1100 мест, детсад на 140 мест, спортивный бульвар 2.1 км и 3 варианта отделки.",
    "features": [
      "Старт продаж 11.2026 от 2.99 млн",
      "Школа 1100 мест и детсад",
      "Беговой бульвар 2100 м"
    ],
    "apartments": [
      {
        "type": "studio",
        "name": "Студия",
        "area": "24.0 - 27.5 м²",
        "price_from": 2999000,
        "price_sqm": 118000,
        "count": 20
      },
      {
        "type": "1k",
        "name": "1-комнатная",
        "area": "33.5 - 40.0 м²",
        "price_from": 3850000,
        "price_sqm": 108000,
        "count": 28
      },
      {
        "type": "2k",
        "name": "2-комнатная",
        "area": "49.0 - 60.0 м²",
        "price_from": 5300000,
        "price_sqm": 102000,
        "count": 22
      }
    ],
    "domrf_url": "https://xn--80az8a.xn--d1aqf.xn--p1ai/сервисы/каталог-новостроек",
    "avito_url": "https://www.avito.ru/kirovskaya_oblast_kirov/kvartiry?q=ЖК+Ютерра",
    "builder_url": "https://kino-dev.ru/",
    "contact_phone": "+7 (8332) 45-45-45"
  },
  {
    "id": "zhk-mayak",
    "name": "ЖК Маяк",
    "developer": "СМУ-5",
    "district": "Ленинский район",
    "microdistrict": "Центр (Ленинский)",
    "address": "г. Киров, ул. Молодой Гвардии, 84/4",
    "lat": 58.59775,
    "lng": 49.65471,
    "price_from": 6110000,
    "price_to": 18500000,
    "price_sqm_from": 165000,
    "completion_date": "IV кв. 2027",
    "completion_year": 2027,
    "is_completed": false,
    "housing_class": "Бизнес",
    "finishing": [
      "white_box"
    ],
    "floors": "10-14 этажей",
    "wall_material": "Монолит-кирпич",
    "images": [
      "https://smu5kirov.ru/uploads/pt/ptichka-6a032c1733ca3427702359.jpg",
      "https://smu5kirov.ru/uploads/pt/ptichka2-6a032c1869284106880924.jpg",
      "https://smu5kirov.ru/uploads/ob/obshchii-6a032ed347de0433304527.jpg",
      "https://smu5kirov.ru/uploads/pt/ptichka2-6a0483d3022a5952111683.jpg"
    ],
    "description": "Жилой дом «Маяк» - 8-этажный кирпичный дом бизнес-класса с закрытой территорией и подземной парковкой в деловом центре Кирова.",
    "features": [
      "Бизнес-класс в центре",
      "Малоквартирный формат",
      "Монолит-кирпич"
    ],
    "apartments": [
      {
        "type": "1k",
        "name": "1-комнатная",
        "area": "38.0 - 46.0 м²",
        "price_from": 6110000,
        "price_sqm": 165000,
        "count": 8
      },
      {
        "type": "2k",
        "name": "2-комнатная",
        "area": "58.0 - 70.0 м²",
        "price_from": 9800000,
        "price_sqm": 170000,
        "count": 10
      },
      {
        "type": "3k",
        "name": "3-комнатная (евро)",
        "area": "65.9 - 92.0 м²",
        "price_from": 11860000,
        "price_sqm": 180000,
        "count": 6
      }
    ],
    "domrf_url": "https://xn--80az8a.xn--d1aqf.xn--p1ai/сервисы/каталог-новостроек",
    "avito_url": "https://www.avito.ru/kirovskaya_oblast_kirov/kvartiry?q=Маяк+Молодой+Гвардии+84",
    "builder_url": "https://smu5kirov.ru/project/dom-maiak",
    "contact_phone": "+7 (8332) 71-11-55"
  },
  {
    "id": "zhk-sovremennik",
    "name": "ЖК Современник",
    "developer": "СМУ-5",
    "district": "Ленинский район",
    "microdistrict": "Зональный",
    "address": "г. Киров, ул. Хлыновская, 21",
    "lat": 58.58129,
    "lng": 49.68172,
    "price_from": 6140000,
    "price_to": 14800000,
    "price_sqm_from": 142000,
    "completion_date": "III кв. 2028",
    "completion_year": 2028,
    "is_completed": false,
    "housing_class": "Комфорт+",
    "finishing": [
      "white_box"
    ],
    "floors": "17 этажей",
    "wall_material": "Кирпич",
    "images": [
      "https://smu5kirov.ru/uploads/so/sovremennik-01-69fc4d1bcc30c351337843.jpg",
      "https://smu5kirov.ru/uploads/so/sovremennik-12-69fc4d1b1728d252886016.jpg",
      "https://smu5kirov.ru/uploads/so/sovremennik-25-69fc4d199ad06780696158.jpg",
      "https://smu5kirov.ru/uploads/so/sovremennik-02-69fc4d1b858bb299195124.jpg"
    ],
    "description": "Жилой дом «Современник» - 16-этажный полностью кирпичный дом комфорт-класса со своей закрытой территорией и видовыми квартирами в Зональном районе.",
    "features": [
      "Скидка 1 млн на видовые квартиры",
      "100% кирпич",
      "Видовые этажи"
    ],
    "apartments": [
      {
        "type": "1k",
        "name": "1-комнатная",
        "area": "40.0 - 46.0 м²",
        "price_from": 6140000,
        "price_sqm": 148000,
        "count": 12
      },
      {
        "type": "2k",
        "name": "2-комнатная",
        "area": "56.0 - 68.0 м²",
        "price_from": 8100000,
        "price_sqm": 142000,
        "count": 14
      },
      {
        "type": "3k",
        "name": "3-комнатная",
        "area": "76.0 - 94.0 м²",
        "price_from": 10900000,
        "price_sqm": 142000,
        "count": 8
      }
    ],
    "domrf_url": "https://xn--80az8a.xn--d1aqf.xn--p1ai/сервисы/каталог-новостроек",
    "avito_url": "https://www.avito.ru/kirovskaya_oblast_kirov/kvartiry?q=Современник+Хлыновская+21",
    "builder_url": "https://smu5kirov.ru/project/dom-sovremennik",
    "contact_phone": "+7 (8332) 71-11-55"
  },
  {
    "id": "zhk-rudnitskogo-32",
    "name": "Клубный дом на Рудницкого, 32",
    "developer": "СМУ-5",
    "district": "Ленинский район",
    "microdistrict": "Зональный",
    "address": "г. Киров, ул. Рудницкого, 32",
    "lat": 58.57073,
    "lng": 49.69126,
    "price_from": 6800000,
    "price_to": 15500000,
    "price_sqm_from": 148000,
    "completion_date": "IV кв. 2026",
    "completion_year": 2026,
    "is_completed": false,
    "housing_class": "Бизнес",
    "finishing": [
      "white_box"
    ],
    "floors": "8-10 этажей",
    "wall_material": "Кирпич",
    "images": [
      "https://smu5kirov.ru/uploads/01/01-6a46307325677832036564.jpg",
      "https://smu5kirov.ru/uploads/04/04-6a46325639ee8715541873.jpg",
      "https://smu5kirov.ru/uploads/05/05-6a4636190950a892145519.jpg",
      "https://smu5kirov.ru/uploads/ka/kam-10-1-6a4671d68e1fc725166163.jpg"
    ],
    "description": "Клубный дом на Рудницкого, 32 - малоэтажный кирпичный дом бизнес-класса в тихом центре Кирова с высокой степенью готовности.",
    "features": [
      "Бизнес-класс",
      "Сдача в конце 2026 г.",
      "Кирпичный дом"
    ],
    "apartments": [
      {
        "type": "1k",
        "name": "1-комнатная",
        "area": "42.0 - 48.0 м²",
        "price_from": 6800000,
        "price_sqm": 155000,
        "count": 5
      },
      {
        "type": "2k",
        "name": "2-комнатная",
        "area": "60.0 - 72.0 м²",
        "price_from": 9200000,
        "price_sqm": 148000,
        "count": 7
      }
    ],
    "domrf_url": "https://xn--80az8a.xn--d1aqf.xn--p1ai/сервисы/каталог-новостроек",
    "avito_url": "https://www.avito.ru/kirovskaya_oblast_kirov/kvartiry?q=Рудницкого+32+Киров",
    "builder_url": "https://smu5kirov.ru/project/klubnyi-dom-na-rudnitskogo",
    "contact_phone": "+7 (8332) 71-11-55"
  },
  {
    "id": "zhk-dinastiya",
    "name": "ЖК Династия",
    "developer": "Алтай-Строй",
    "district": "Ленинский район",
    "microdistrict": "Центр (Ленинский)",
    "address": "г. Киров, Хлебозаводской проезд, 30",
    "lat": 58.59441,
    "lng": 49.6399,
    "price_from": 6152200,
    "price_to": 23152500,
    "price_sqm_from": 143000,
    "completion_date": "IV кв. 2026 - II кв. 2027",
    "completion_year": 2027,
    "is_completed": false,
    "housing_class": "Премиум",
    "finishing": [
      "rough",
      "white_box"
    ],
    "floors": "8-16 этажей",
    "wall_material": "Монолит-кирпич",
    "images": [
      "https://altai-stroi.org/upload/iblock/d03/ce1q0yk45y5sxgdea6v2mbypcjq2qkbo.jpg",
      "https://altai-stroi.org/upload/iblock/b35/ciijf6hxvunmqjjizuxa2in0ay7299e9.jpg",
      "https://altai-stroi.org/upload/iblock/70c/xb33j629am0jmbwhq35hspowc0mhdrmd.jpg",
      "https://altai-stroi.org/upload/iblock/8da/vl4ek5p6a0phg2u61vl2d2hfa95p0cfn.jpg"
    ],
    "description": "Жилой комплекс переменной этажности с подземным паркингом и закрытой территорией в ближнем центре. Первый этап готовится к вводу.",
    "features": [
      "Подземный паркинг",
      "Закрытая территория",
      "1-й этап на вводе"
    ],
    "apartments": [
      {
        "type": "1k",
        "name": "1-комнатная",
        "area": "32.38 - 50.67 м²",
        "price_from": 6152200,
        "price_sqm": 167000,
        "count": 40
      },
      {
        "type": "2k",
        "name": "2-комнатная",
        "area": "51.66 - 63.91 м²",
        "price_from": 8454600,
        "price_sqm": 147000,
        "count": 52
      },
      {
        "type": "3k",
        "name": "3-комнатная",
        "area": "73.8 - 76.7 м²",
        "price_from": 10968100,
        "price_sqm": 143000,
        "count": 13
      },
      {
        "type": "4k",
        "name": "4-комнатная",
        "area": "119.06 - 131.67 м²",
        "price_from": 22052000,
        "price_sqm": 175000,
        "count": 2
      }
    ],
    "domrf_url": "https://xn--80az8a.xn--d1aqf.xn--p1ai/сервисы/каталог-новостроек",
    "avito_url": "https://www.avito.ru/kirovskaya_oblast_kirov/kvartiry?q=ЖК+Династия+Киров",
    "builder_url": "https://altai-stroi.org/zhilye-kompleksy/khlebozavodskoj-30/",
    "contact_phone": "+7 (8332) 78-38-36"
  },
  {
    "id": "zhk-oniks",
    "name": "ЖК Оникс",
    "developer": "Алтай-Строй",
    "district": "Ленинский район",
    "microdistrict": "Ж/Д вокзал",
    "address": "г. Киров, ул. Гороховская, 85, 87",
    "lat": 58.57883,
    "lng": 49.64366,
    "price_from": 5485320,
    "price_to": 10934450,
    "price_sqm_from": 134000,
    "completion_date": "I кв. 2028",
    "completion_year": 2028,
    "is_completed": false,
    "housing_class": "Комфорт+",
    "finishing": [
      "rough",
      "white_box"
    ],
    "floors": "14-15 этажей",
    "wall_material": "Монолит-кирпич",
    "images": [
      "https://altai-stroi.org/upload/iblock/c7b/6zfil22f37crs9d0p4mvog1j253xnolj.jpg",
      "https://altai-stroi.org/upload/iblock/66c/ixlq5yrjlp8wbxtjsknuylvdll8ucqqb.jpg",
      "https://altai-stroi.org/upload/iblock/ed0/trve47kna4zx9tt063dq4g4npcbntqel.jpg"
    ],
    "description": "Современный двухсекционный комплекс комфорт-класса на улице Гороховской с подземным паркингом и кладовыми.",
    "features": [
      "Удобная локация",
      "Монолит-кирпич",
      "Подземный паркинг"
    ],
    "apartments": [
      {
        "type": "1k",
        "name": "1-комнатная",
        "area": "33.86 - 45.05 м²",
        "price_from": 5485320,
        "price_sqm": 154000,
        "count": 69
      },
      {
        "type": "2k",
        "name": "2-комнатная",
        "area": "54.74 - 61.48 м²",
        "price_from": 7608860,
        "price_sqm": 136000,
        "count": 49
      },
      {
        "type": "3k",
        "name": "3-комнатная",
        "area": "75.41 м²",
        "price_from": 10104940,
        "price_sqm": 134000,
        "count": 12
      }
    ],
    "domrf_url": "https://xn--80az8a.xn--d1aqf.xn--p1ai/сервисы/каталог-новостроек",
    "avito_url": "https://www.avito.ru/kirovskaya_oblast_kirov/kvartiry?q=ЖК+Оникс+Киров",
    "builder_url": "https://altai-stroi.org/zhilye-kompleksy/gorohovskaja_85/",
    "contact_phone": "+7 (8332) 78-38-36"
  },
  {
    "id": "zhk-erdyakova-9",
    "name": "ЖК на Ердякова, 9",
    "developer": "СМТ",
    "district": "Октябрьский район",
    "microdistrict": "Лепсе",
    "address": "г. Киров, ул. Романа Ердякова, 9",
    "lat": 58.60955,
    "lng": 49.6358,
    "price_from": 5218270,
    "price_to": 9274500,
    "price_sqm_from": 109400,
    "completion_date": "Сдан (II кв. 2026)",
    "completion_year": 2026,
    "is_completed": true,
    "housing_class": "Комфорт",
    "finishing": [
      "rough",
      "turnkey"
    ],
    "floors": "12-16 этажей",
    "wall_material": "Кирпич, монолит",
    "images": [
      "https://altai-stroi.org/upload/iblock/115/2dpk73u5kqm063pstvqi9n1y62ek32l1.jpg",
      "https://altai-stroi.org/upload/iblock/342/xw488cc2rib6jj44r7poz60bj4wkmzky.jpg",
      "https://altai-stroi.org/upload/iblock/895/0dw7gnirdcdqchm2kjk0ba8i649nwm5h.jpg"
    ],
    "description": "Новый жилой дом от застройщика СМТ (ГК Алтай-Строй) с выбором квартир в чистовой и черновой отделке, рассрочкой и ипотечными программами.",
    "features": [
      "Выбор чистовой отделки",
      "Рассрочка",
      "Дом сдан (II кв. 2026)"
    ],
    "apartments": [
      {
        "type": "1k",
        "name": "1-комнатная",
        "area": "37.18 - 50.7 м²",
        "price_from": 5218270,
        "price_sqm": 118000,
        "count": 20
      },
      {
        "type": "2k",
        "name": "2-комнатная",
        "area": "55.09 - 69.21 м²",
        "price_from": 6664340,
        "price_sqm": 109400,
        "count": 37
      }
    ],
    "domrf_url": "https://xn--80az8a.xn--d1aqf.xn--p1ai/сервисы/каталог-новостроек",
    "avito_url": "https://www.avito.ru/kirovskaya_oblast_kirov/kvartiry?q=Ердякова+9+Киров",
    "builder_url": "https://altai-stroi.org/zhilye-kompleksy/na-erdyakova-9/",
    "contact_phone": "+7 (8332) 77-88-99"
  },
  {
    "id": "zhk-krasina-6",
    "name": "Дом на Красина, 6",
    "developer": "СМУ-16",
    "district": "Ленинский район",
    "microdistrict": "Ж/Д вокзал",
    "address": "г. Киров, ул. Красина, 6",
    "lat": 58.57945,
    "lng": 49.64362,
    "price_from": 5200000,
    "price_to": 10800000,
    "price_sqm_from": 122000,
    "completion_date": "II кв. 2028",
    "completion_year": 2028,
    "is_completed": false,
    "housing_class": "Комфорт",
    "finishing": [
      "rough",
      "white_box"
    ],
    "floors": "12-16 этажей",
    "wall_material": "Монолит-кирпич",
    "images": [
      "/images/developments/zhk-krasina-6.jpg",
      "https://regburokirov.ru/media/photo_nb/282_2928_458d00dcd0b015d4923afb3f75982e.jpg",
      "/images/developments/zhk-murashinskiy-7.jpg"
    ],
    "description": "Монолитно-кирпичный дом комфорт-класса на улице Красина. Планируемый ввод во II квартале 2028 года.",
    "features": [
      "Монолитно-кирпичная технология",
      "Транспортная доступность",
      "Комфорт-класс"
    ],
    "apartments": [
      {
        "type": "1k",
        "name": "1-комнатная",
        "area": "38.0 - 44.0 м²",
        "price_from": 5200000,
        "price_sqm": 128000,
        "count": 10
      },
      {
        "type": "2k",
        "name": "2-комнатная",
        "area": "54.0 - 64.0 м²",
        "price_from": 6900000,
        "price_sqm": 122000,
        "count": 12
      }
    ],
    "domrf_url": "https://xn--80az8a.xn--d1aqf.xn--p1ai/сервисы/каталог-новостроек",
    "avito_url": "https://www.avito.ru/kirovskaya_oblast_kirov/kvartiry?q=Красина+6+Киров",
    "builder_url": "https://smu16.ru",
    "contact_phone": "+7 (8332) 64-00-16"
  }
];
// @DEVELOPMENTS_DATA_END

const STORAGE_KEY = 'reacrm_custom_developments';
const REMOTE_CACHE_KEY = 'reacrm_developments_remote_cache';
const REMOTE_META_KEY = 'reacrm_developments_sync_meta';

const CATALOG_VERSION = '2026-12-09-v1';

function mergeDevelopmentsLists(baseList, customList) {
  const map = new Map();
  (baseList || []).forEach(item => {
    if (item && item.id) map.set(item.id, item);
  });
  (customList || []).forEach(item => {
    if (item && item.id) {
      const existing = map.get(item.id);
      if (existing) {
        // Always prioritize the canonical high-res images from baseList (DEFAULT_DEVELOPMENTS)
        const imagesToUse = (existing.images && existing.images.length > 0)
          ? existing.images
          : (item.images || []);
        map.set(item.id, { ...item, ...existing, images: imagesToUse });
      } else {
        map.set(item.id, item);
      }
    }
  });
  return Array.from(map.values());
}

export function getDevelopmentsSyncMeta() {
  if (typeof window === 'undefined') {
    return { updatedAt: null, source: 'static', catalogVersion: CATALOG_VERSION };
  }
  try {
    const raw = localStorage.getItem(REMOTE_META_KEY);
    return raw ? JSON.parse(raw) : { updatedAt: null, source: 'static', catalogVersion: CATALOG_VERSION };
  } catch {
    return { updatedAt: null, source: 'static', catalogVersion: CATALOG_VERSION };
  }
}

export function getStoredDevelopments() {
  if (typeof window === 'undefined') return DEFAULT_DEVELOPMENTS;
  try {
    const meta = getDevelopmentsSyncMeta();
    if (meta?.catalogVersion !== CATALOG_VERSION) {
      // Clear outdated remote cache so fresh canonical DEFAULT_DEVELOPMENTS are used immediately
      localStorage.removeItem(REMOTE_CACHE_KEY);
    }

    let baseList = DEFAULT_DEVELOPMENTS;
    const cachedRaw = localStorage.getItem(REMOTE_CACHE_KEY);
    if (cachedRaw) {
      const parsedCache = JSON.parse(cachedRaw);
      if (Array.isArray(parsedCache) && parsedCache.length > 0) {
        baseList = mergeDevelopmentsLists(DEFAULT_DEVELOPMENTS, parsedCache);
      }
    }

    const customRaw = localStorage.getItem(STORAGE_KEY);
    const custom = customRaw ? JSON.parse(customRaw) : [];
    return mergeDevelopmentsLists(baseList, custom);
  } catch (err) {
    console.warn('[developmentsData] Failed to load custom developments:', err);
    return DEFAULT_DEVELOPMENTS;
  }
}

export async function fetchLatestDevelopments({ forceRefresh = false } = {}) {
  if (typeof window === 'undefined' || typeof fetch !== 'function') {
    return {
      developments: DEFAULT_DEVELOPMENTS,
      updatedAt: null,
      source: 'static'
    };
  }

  const todayKey = new Date().toISOString().slice(0, 10);
  const meta = getDevelopmentsSyncMeta();
  const needVersionRefresh = meta?.catalogVersion !== CATALOG_VERSION;

  // Если за сегодня уже синхронизировали, нет явного forceRefresh и версия актуальна - отдаем локальный кеш
  if (!forceRefresh && !needVersionRefresh && meta.lastCheckedDate === todayKey) {
    return {
      developments: getStoredDevelopments(),
      updatedAt: meta.updatedAt || null,
      source: meta.source || 'cache'
    };
  }

  try {
    const cacheBust = forceRefresh || needVersionRefresh ? Date.now() : todayKey;
    const res = await fetch(`/data/developments.json?v=${cacheBust}`, {
      cache: forceRefresh || needVersionRefresh ? 'reload' : 'no-cache'
    });
    if (!res.ok) {
      throw new Error(`HTTP ${res.status}`);
    }
    const payload = await res.json();
    const remoteList = Array.isArray(payload?.developments) ? payload.developments : [];
    if (remoteList.length > 0) {
      localStorage.setItem(REMOTE_CACHE_KEY, JSON.stringify(remoteList));
      const nextMeta = {
        updatedAt: payload.updated_at || new Date().toISOString(),
        source: payload.source || 'remote',
        lastCheckedDate: todayKey,
        count: remoteList.length,
        catalogVersion: CATALOG_VERSION
      };
      localStorage.setItem(REMOTE_META_KEY, JSON.stringify(nextMeta));
      return {
        developments: getStoredDevelopments(),
        updatedAt: nextMeta.updatedAt,
        source: nextMeta.source
      };
    }
  } catch (err) {
    console.warn('[developmentsData] Daily feed fetch fallback to bundled data:', err.message);
  }

  return {
    developments: getStoredDevelopments(),
    updatedAt: meta.updatedAt || null,
    source: 'static'
  };
}

export function saveDevelopment(item) {
  if (typeof window === 'undefined') return item;
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    const custom = raw ? JSON.parse(raw) : [];
    const index = custom.findIndex(x => x.id === item.id);
    if (index >= 0) {
      custom[index] = { ...custom[index], ...item, updated_at: new Date().toISOString() };
    } else {
      custom.push({ ...item, created_at: new Date().toISOString() });
    }
    localStorage.setItem(STORAGE_KEY, JSON.stringify(custom));
    return item;
  } catch (err) {
    console.error('[developmentsData] Failed to save development:', err);
    return item;
  }
}

export function deleteDevelopment(id) {
  if (typeof window === 'undefined') return;
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    const custom = raw ? JSON.parse(raw) : [];
    const filtered = custom.filter(x => x.id !== id);
    localStorage.setItem(STORAGE_KEY, JSON.stringify(filtered));
  } catch (err) {
    console.error('[developmentsData] Failed to delete development:', err);
  }
}
