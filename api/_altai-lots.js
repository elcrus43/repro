/**
 * api/altai-lots.js - Vercel Serverless Function
 *
 * Интеграция и кэш свободных лотов застройщика "Алтай-Строй" (altai-stroi.org).
 *   GET  /api/altai-lots?projectSlug=...            -> список кэшированных лотов и метаданных из Neon DB
 *   POST /api/altai-lots { action: 'list', ... }    -> то же самое
 *   POST /api/altai-lots { action: 'syncProject', projectSlug } -> сидирование/обновление лотов ЖК
 */

import {
  normalizeRoomsType,
  formatRoomsLabel,
  getPantryPlanSvgDataUri,
  authenticateLotsRequest,
  createLotsRepository,
} from './_lots-shared.js';

export { normalizeRoomsType };

export const config = {
  maxDuration: 60,
};

export const ALTAI_BASE_URL = 'https://altai-stroi.org';

export const ALTAI_PROJECTS = {
  'zhk-dinastiya': {
    projectName: 'ЖК ДИНАСТИЯ',
    address: 'г. Киров, Хлебозаводской пер., 30',
  },
  'dom-na-erdyakova-9': {
    projectName: 'Дом на Ердякова, 9',
    address: 'г. Киров, ул. Романа Ердякова, 9',
  },
};

export const ALTAI_PROJECT_ALIASES = {
  dinastiya: 'zhk-dinastiya',
  'erdyakova-9': 'dom-na-erdyakova-9',
};

export function resolveAltaiProjectSlug(slug) {
  if (!slug) return slug;
  if (ALTAI_PROJECTS[slug]) return slug;
  if (ALTAI_PROJECT_ALIASES[slug]) return ALTAI_PROJECT_ALIASES[slug];
  return slug;
}

const altaiRepo = createLotsRepository('altai', ALTAI_PROJECTS);

export async function ensureAltaiTables(sql) {
  return altaiRepo.ensureTables(sql);
}

function sanitizeAltaiError(err) {
  return String(err?.message || 'Ошибка обработки данных Алтай-Строй').slice(0, 300);
}

/**
 * Эталонный каталог лотов Алтай-Строй / СМТ по официальным прайс-листам от 01.12.2026 (Дом на Ердякова, 9 и ЖК Династия).
 */
export const ALTAI_PRICELIST_DATASET = {
  'dom-na-erdyakova-9': [
    // Прайс-лист на ул. Ердякова, 9 от 01.12.2026 (ДОМ СДАН! - II кв. 2026, акция 100%)
    { flat_number: '1-2', rooms_type: '2k', area: 69.21, floor: 1, finishing: 'Чистовая', price_sqm: 132800, price: 9149920 },
    { flat_number: '1-3', rooms_type: '2k', area: 55.55, floor: 1, finishing: 'Чистовая', price_sqm: 142200, price: 7863660 },
    { flat_number: '1-6', rooms_type: '1k', area: 50.70, floor: 1, finishing: 'Чистовая', price_sqm: 140300, price: 7099180 },
    { flat_number: '1-7', rooms_type: '2k', area: 57.92, floor: 1, finishing: 'Чистовая', price_sqm: 137300, price: 7949670 },
    { flat_number: '2-3', rooms_type: '2k', area: 68.68, floor: 2, finishing: 'Черновая', price_sqm: 109400, price: 7559540 },
    { flat_number: '2-7', rooms_type: '1k', area: 50.08, floor: 2, finishing: 'Черновая', price_sqm: 118000, price: 5970800 },
    { flat_number: '3-3', rooms_type: '2k', area: 68.68, floor: 3, finishing: 'Черновая', price_sqm: 110500, price: 7613450 },
    { flat_number: '3-7', rooms_type: '1k', area: 50.08, floor: 3, finishing: 'Черновая', price_sqm: 118000, price: 5982600 },
    { flat_number: '4-7', rooms_type: '1k', area: 50.08, floor: 4, finishing: 'Черновая', price_sqm: 120000, price: 6072000 },
    { flat_number: '4-8', rooms_type: '2k', area: 57.47, floor: 4, finishing: 'Черновая', price_sqm: 115300, price: 6664340 },
    { flat_number: '6-1', rooms_type: '1k', area: 37.18, floor: 6, finishing: 'Чистовая', price_sqm: 160400, price: 5918760 },
    { flat_number: '6-3', rooms_type: '2k', area: 68.68, floor: 6, finishing: 'Чистовая', price_sqm: 135000, price: 9274500 },
    { flat_number: '6-8', rooms_type: '2k', area: 57.47, floor: 6, finishing: 'Чистовая', price_sqm: 140800, price: 8053760 },
    { flat_number: '7-3', rooms_type: '2k', area: 68.68, floor: 7, finishing: 'Черновая', price_sqm: 115100, price: 7953410 },
    { flat_number: '7-4', rooms_type: '2k', area: 55.09, floor: 7, finishing: 'Черновая', price_sqm: 123000, price: 6838800 },
    { flat_number: '7-6', rooms_type: '2k', area: 55.09, floor: 7, finishing: 'Черновая', price_sqm: 123000, price: 6838800 },
    { flat_number: '7-7', rooms_type: '1k', area: 50.08, floor: 7, finishing: 'Черновая', price_sqm: 122000, price: 6173200 },
    { flat_number: '7-8', rooms_type: '2k', area: 57.47, floor: 7, finishing: 'Черновая', price_sqm: 120000, price: 6960000 },
    { flat_number: '8-3', rooms_type: '2k', area: 68.68, floor: 8, finishing: 'Черновая', price_sqm: 115100, price: 7976430 },
    { flat_number: '8-4', rooms_type: '2k', area: 55.09, floor: 8, finishing: 'Черновая', price_sqm: 123000, price: 6851100 },
    { flat_number: '8-6', rooms_type: '2k', area: 55.09, floor: 8, finishing: 'Черновая', price_sqm: 123000, price: 6838800 },
    { flat_number: '8-8', rooms_type: '2k', area: 57.47, floor: 8, finishing: 'Черновая', price_sqm: 120800, price: 6994320 },
    { flat_number: '9-4', rooms_type: '2k', area: 55.09, floor: 9, finishing: 'Черновая', price_sqm: 124500, price: 6884850 },
    { flat_number: '9-7', rooms_type: '1k', area: 50.08, floor: 9, finishing: 'Чистовая', price_sqm: 148500, price: 7425000 },
    { flat_number: '9-8', rooms_type: '2k', area: 57.47, floor: 9, finishing: 'Черновая', price_sqm: 121000, price: 7005900 },
    { flat_number: '10-1', rooms_type: '1k', area: 37.18, floor: 10, finishing: 'Чистовая', price_sqm: 162900, price: 5994720 },
    { flat_number: '10-3', rooms_type: '2k', area: 68.68, floor: 10, finishing: 'Черновая', price_sqm: 115100, price: 7987940 },
    { flat_number: '10-4', rooms_type: '2k', area: 55.09, floor: 10, finishing: 'Черновая', price_sqm: 124500, price: 6909750 },
    { flat_number: '10-6', rooms_type: '2k', area: 55.09, floor: 10, finishing: 'Черновая', price_sqm: 124500, price: 6909750 },
    { flat_number: '10-8', rooms_type: '2k', area: 57.47, floor: 10, finishing: 'Черновая', price_sqm: 121500, price: 7022700 },
    { flat_number: '11-1', rooms_type: '1k', area: 37.18, floor: 11, finishing: 'Черновая', price_sqm: 139900, price: 5218270 },
    { flat_number: '11-2', rooms_type: '1k', area: 38.55, floor: 11, finishing: 'Черновая', price_sqm: 138700, price: 5409300 },
    { flat_number: '11-3', rooms_type: '2k', area: 68.68, floor: 11, finishing: 'Черновая', price_sqm: 117000, price: 8108100 },
    { flat_number: '11-4', rooms_type: '2k', area: 55.09, floor: 11, finishing: 'Черновая', price_sqm: 125400, price: 6997320 },
    { flat_number: '11-6', rooms_type: '2k', area: 55.09, floor: 11, finishing: 'Черновая', price_sqm: 125400, price: 6934620 },
    { flat_number: '11-7', rooms_type: '1k', area: 50.08, floor: 11, finishing: 'Черновая', price_sqm: 128000, price: 6476800 },
    { flat_number: '11-8', rooms_type: '2k', area: 57.47, floor: 11, finishing: 'Черновая', price_sqm: 122000, price: 7063800 },
    { flat_number: '12-1', rooms_type: '1k', area: 37.18, floor: 12, finishing: 'Черновая', price_sqm: 139900, price: 5218270 },
    { flat_number: '12-2', rooms_type: '1k', area: 38.55, floor: 12, finishing: 'Черновая', price_sqm: 139500, price: 5426550 },
    { flat_number: '12-3', rooms_type: '2k', area: 68.68, floor: 12, finishing: 'Черновая', price_sqm: 118000, price: 8142000 },
    { flat_number: '12-4', rooms_type: '2k', area: 55.09, floor: 12, finishing: 'Черновая', price_sqm: 126500, price: 7008100 },
    { flat_number: '12-6', rooms_type: '2k', area: 55.09, floor: 12, finishing: 'Черновая', price_sqm: 126500, price: 7008100 },
    { flat_number: '12-7', rooms_type: '1k', area: 50.08, floor: 12, finishing: 'Черновая', price_sqm: 128000, price: 6489600 },
    { flat_number: '12-8', rooms_type: '2k', area: 57.47, floor: 12, finishing: 'Черновая', price_sqm: 122000, price: 7076000 },
    { flat_number: '13-1', rooms_type: '1k', area: 37.18, floor: 13, finishing: 'Черновая', price_sqm: 139900, price: 5232260 },
    { flat_number: '13-2', rooms_type: '1k', area: 38.55, floor: 13, finishing: 'Черновая', price_sqm: 139500, price: 5440500 },
    { flat_number: '13-3', rooms_type: '2k', area: 68.68, floor: 13, finishing: 'Черновая', price_sqm: 118500, price: 8164650 },
    { flat_number: '13-4', rooms_type: '2k', area: 55.09, floor: 13, finishing: 'Черновая', price_sqm: 126500, price: 7020750 },
    { flat_number: '13-5', rooms_type: '1k', area: 40.55, floor: 13, finishing: 'Черновая', price_sqm: 128700, price: 5263830 },
    { flat_number: '13-6', rooms_type: '2k', area: 55.09, floor: 13, finishing: 'Черновая', price_sqm: 126500, price: 7020750 },
    { flat_number: '13-7', rooms_type: '1k', area: 50.08, floor: 13, finishing: 'Черновая', price_sqm: 128800, price: 6504400 },
    { flat_number: '13-8', rooms_type: '2k', area: 57.47, floor: 13, finishing: 'Черновая', price_sqm: 123000, price: 7097100 },
    { flat_number: '14-2', rooms_type: '1k', area: 38.55, floor: 14, finishing: 'Черновая', price_sqm: 140000, price: 5460000 },
    { flat_number: '14-3', rooms_type: '2k', area: 68.68, floor: 14, finishing: 'Черновая', price_sqm: 119000, price: 8199100 },
    { flat_number: '14-6', rooms_type: '2k', area: 55.09, floor: 14, finishing: 'Черновая', price_sqm: 127000, price: 7023100 },
    { flat_number: '14-7', rooms_type: '1k', area: 50.08, floor: 14, finishing: 'Черновая', price_sqm: 129000, price: 6527400 },
    { flat_number: '14-8', rooms_type: '2k', area: 57.47, floor: 14, finishing: 'Черновая', price_sqm: 123000, price: 7146300 },
  ],

  'zhk-dinastiya': [
    // 1-я очередь (секция 1, сдача IV кв. 2026) — прайс от 01.12.2026
    { flat_number: '1-3-7', section: '1 оч, секция 1', rooms_type: '2k', area: 61.18, floor: 3, finishing: 'Черновая', price_sqm: 158000, price: 9717000, is_view: false },
    { flat_number: '1-4-3', section: '1 оч, секция 1', rooms_type: '2k', area: 51.66, floor: 4, finishing: 'Черновая', price_sqm: 187000, price: 9649200, is_view: false },
    { flat_number: '1-4-6', section: '1 оч, секция 1', rooms_type: '1k', area: 37.22, floor: 4, finishing: 'Черновая', price_sqm: 186000, price: 6975000, is_view: false },
    { flat_number: '1-4-8', section: '1 оч, секция 1', rooms_type: '2k', area: 63.91, floor: 4, finishing: 'Черновая', price_sqm: 160000, price: 10256000, is_view: false },
    { flat_number: '1-5-6', section: '1 оч, секция 1', rooms_type: '1k', area: 37.22, floor: 5, finishing: 'Черновая', price_sqm: 188100, price: 6978510, is_view: false },
    { flat_number: '1-5-9', section: '1 оч, секция 1', rooms_type: '1k', area: 39.47, floor: 5, finishing: 'Черновая', price_sqm: 179000, price: 7177900, is_view: false },
    { flat_number: '1-6-7', section: '1 оч, секция 1', rooms_type: '2k', area: 61.18, floor: 6, finishing: 'Черновая', price_sqm: 161200, price: 9833200, is_view: false },
    { flat_number: '1-7-8', section: '1 оч, секция 1', rooms_type: '2k', area: 63.91, floor: 7, finishing: 'Черновая', price_sqm: 164000, price: 10561600, is_view: false },
    { flat_number: '1-8-8', section: '1 оч, секция 1', rooms_type: '2k', area: 63.91, floor: 8, finishing: 'Черновая', price_sqm: 164400, price: 10570920, is_view: false },
    { flat_number: '1-9-7', section: '1 оч, секция 1', rooms_type: '2k', area: 61.18, floor: 9, finishing: 'Черновая', price_sqm: 169000, price: 10359700, is_view: false },
    { flat_number: '1-9-8', section: '1 оч, секция 1', rooms_type: '2k', area: 63.91, floor: 9, finishing: 'Черновая', price_sqm: 169000, price: 10849800, is_view: false },
    { flat_number: '1-10-1', section: '1 оч, секция 1', rooms_type: '1k', area: 39.59, floor: 10, finishing: 'Черновая', price_sqm: 181000, price: 7276200, is_view: false },
    { flat_number: '1-10-7', section: '1 оч, секция 1', rooms_type: '2k', area: 61.18, floor: 10, finishing: 'Черновая', price_sqm: 169000, price: 10342800, is_view: false },
    { flat_number: '1-10-8', section: '1 оч, секция 1', rooms_type: '2k', area: 63.91, floor: 10, finishing: 'Черновая', price_sqm: 169000, price: 10866700, is_view: false },
    { flat_number: '1-10-9', section: '1 оч, секция 1', rooms_type: '1k', area: 39.47, floor: 10, finishing: 'Черновая', price_sqm: 181000, price: 7240000, is_view: false },
    { flat_number: '1-11-1', section: '1 оч, секция 1', rooms_type: '1k', area: 39.59, floor: 11, finishing: 'Черновая', price_sqm: 182500, price: 7281750, is_view: false },
    { flat_number: '1-11-8', section: '1 оч, секция 1', rooms_type: '2k', area: 63.91, floor: 11, finishing: 'Черновая', price_sqm: 169000, price: 10832900, is_view: false },
    { flat_number: '1-12-1', section: '1 оч, секция 1', rooms_type: '1k', area: 39.59, floor: 12, finishing: 'Черновая', price_sqm: 182500, price: 7318250, is_view: false },
    { flat_number: '1-12-7', section: '1 оч, секция 1', rooms_type: '2k', area: 61.18, floor: 12, finishing: 'Черновая', price_sqm: 170000, price: 10319000, is_view: false },
    { flat_number: '1-12-8', section: '1 оч, секция 1', rooms_type: '2k', area: 63.91, floor: 12, finishing: 'Черновая', price_sqm: 170000, price: 10880000, is_view: false },
    { flat_number: '1-12-9', section: '1 оч, секция 1', rooms_type: '1k', area: 39.47, floor: 12, finishing: 'Черновая', price_sqm: 182500, price: 7281750, is_view: false },
    { flat_number: '1-13-1', section: '1 оч, секция 1', rooms_type: '1k', area: 39.59, floor: 13, finishing: 'Черновая', price_sqm: 184000, price: 7341600, is_view: false },
    { flat_number: '1-13-3', section: '1 оч, секция 1', rooms_type: '2k', area: 51.66, floor: 13, finishing: 'Черновая', price_sqm: 199000, price: 10208700, is_view: false },
    { flat_number: '1-13-7', section: '1 оч, секция 1', rooms_type: '2k', area: 61.18, floor: 13, finishing: 'Черновая', price_sqm: 171000, price: 10413900, is_view: false },
    { flat_number: '1-14-1', section: '1 оч, секция 1', rooms_type: '1k', area: 39.59, floor: 14, finishing: 'Черновая', price_sqm: 191000, price: 7640000, is_view: true },

    // 1-я очередь (секция 2, сдача IV кв. 2026) — прайс от 01.12.2026
    { flat_number: '2-2-3', section: '1 оч, секция 2', rooms_type: '2k', area: 62.76, floor: 2, finishing: 'Черновая', price_sqm: 158000, price: 10017200, is_view: false },
    { flat_number: '2-2-5', section: '1 оч, секция 2', rooms_type: '1k', area: 44.31, floor: 2, finishing: 'Черновая', price_sqm: 168000, price: 7560000, is_view: false },
    { flat_number: '2-2-6', section: '1 оч, секция 2', rooms_type: '2k', area: 61.96, floor: 2, finishing: 'Черновая', price_sqm: 162000, price: 10141200, is_view: false },
    { flat_number: '2-2-7', section: '1 оч, секция 2', rooms_type: '2k', area: 54.45, floor: 2, finishing: 'Черновая', price_sqm: 154000, price: 8454600, is_view: false },
    { flat_number: '2-3-2', section: '1 оч, секция 2', rooms_type: '2k', area: 60.76, floor: 3, finishing: 'Черновая', price_sqm: 147000, price: 8967000, is_view: false },
    { flat_number: '2-3-3', section: '1 оч, секция 2', rooms_type: '2k', area: 62.76, floor: 3, finishing: 'Черновая', price_sqm: 160000, price: 10080000, is_view: false },
    { flat_number: '2-3-4', section: '1 оч, секция 2', rooms_type: '1k', area: 47.26, floor: 3, finishing: 'Черновая', price_sqm: 167000, price: 7949200, is_view: false },
    { flat_number: '2-3-6', section: '1 оч, секция 2', rooms_type: '2k', area: 61.96, floor: 3, finishing: 'Черновая', price_sqm: 175000, price: 10937500, is_view: false },
    { flat_number: '2-3-7', section: '1 оч, секция 2', rooms_type: '2k', area: 54.45, floor: 3, finishing: 'Черновая', price_sqm: 156000, price: 8564400, is_view: false },
    { flat_number: '2-4-2', section: '1 оч, секция 2', rooms_type: '2k', area: 60.76, floor: 4, finishing: 'Черновая', price_sqm: 147000, price: 8996400, is_view: false },
    { flat_number: '2-4-3', section: '1 оч, секция 2', rooms_type: '2k', area: 62.76, floor: 4, finishing: 'Черновая', price_sqm: 160000, price: 10128000, is_view: false },
    { flat_number: '2-4-4', section: '1 оч, секция 2', rooms_type: '1k', area: 47.26, floor: 4, finishing: 'Черновая', price_sqm: 168000, price: 7980000, is_view: false },
    { flat_number: '2-4-6', section: '1 оч, секция 2', rooms_type: '2k', area: 61.96, floor: 4, finishing: 'Черновая', price_sqm: 175000, price: 10937500, is_view: false },
    { flat_number: '2-4-7', section: '1 оч, секция 2', rooms_type: '2k', area: 54.45, floor: 4, finishing: 'Черновая', price_sqm: 157000, price: 8587900, is_view: false },
    { flat_number: '2-5-2', section: '1 оч, секция 2', rooms_type: '2k', area: 60.76, floor: 5, finishing: 'Черновая', price_sqm: 147000, price: 9025800, is_view: false },
    { flat_number: '2-5-3', section: '1 оч, секция 2', rooms_type: '2k', area: 62.76, floor: 5, finishing: 'Черновая', price_sqm: 161200, price: 10139480, is_view: false },
    { flat_number: '2-8-2', section: '1 оч, секция 2', rooms_type: '2k', area: 60.76, floor: 8, finishing: 'Черновая', price_sqm: 147000, price: 8996400, is_view: false },
    { flat_number: '2-8-5', section: '1 оч, секция 2', rooms_type: '1k', area: 44.31, floor: 8, finishing: 'Черновая', price_sqm: 178000, price: 7903200, is_view: false },
    { flat_number: '2-9-2', section: '1 оч, секция 2', rooms_type: '2k', area: 60.76, floor: 9, finishing: 'Черновая', price_sqm: 150000, price: 9150000, is_view: false },
    { flat_number: '2-9-3', section: '1 оч, секция 2', rooms_type: '2k', area: 62.76, floor: 9, finishing: 'Черновая', price_sqm: 169000, price: 10579400, is_view: false },
    { flat_number: '2-10-1', section: '1 оч, секция 2', rooms_type: '2k', area: 61.02, floor: 10, finishing: 'Черновая', price_sqm: 155000, price: 9517000, is_view: false },
    { flat_number: '2-10-2', section: '1 оч, секция 2', rooms_type: '2k', area: 60.76, floor: 10, finishing: 'Черновая', price_sqm: 150000, price: 9180000, is_view: false },
    { flat_number: '2-10-3', section: '1 оч, секция 2', rooms_type: '2k', area: 62.76, floor: 10, finishing: 'Черновая', price_sqm: 169000, price: 10613200, is_view: false },
    { flat_number: '2-10-6', section: '1 оч, секция 2', rooms_type: '2k', area: 61.96, floor: 10, finishing: 'Черновая', price_sqm: 185000, price: 11525500, is_view: false },
    { flat_number: '2-10-7', section: '1 оч, секция 2', rooms_type: '2k', area: 54.45, floor: 10, finishing: 'Черновая', price_sqm: 165000, price: 9042000, is_view: false },
    { flat_number: '2-11-2', section: '1 оч, секция 2', rooms_type: '2k', area: 60.76, floor: 11, finishing: 'Черновая', price_sqm: 150000, price: 9180000, is_view: false },
    { flat_number: '2-11-3', section: '1 оч, секция 2', rooms_type: '2k', area: 62.76, floor: 11, finishing: 'Черновая', price_sqm: 169000, price: 10630100, is_view: false },
    { flat_number: '2-11-7', section: '1 оч, секция 2', rooms_type: '2k', area: 54.45, floor: 11, finishing: 'Черновая', price_sqm: 165000, price: 9042000, is_view: false },
    { flat_number: '2-12-3', section: '1 оч, секция 2', rooms_type: '2k', area: 62.76, floor: 12, finishing: 'Черновая', price_sqm: 170000, price: 10710000, is_view: false },
    { flat_number: '2-12-7', section: '1 оч, секция 2', rooms_type: '2k', area: 54.45, floor: 12, finishing: 'Черновая', price_sqm: 165500, price: 9052850, is_view: false },
    { flat_number: '2-13-1', section: '1 оч, секция 2', rooms_type: '2k', area: 61.02, floor: 13, finishing: 'Черновая', price_sqm: 157000, price: 9577000, is_view: false },
    { flat_number: '2-13-3', section: '1 оч, секция 2', rooms_type: '2k', area: 62.76, floor: 13, finishing: 'Черновая', price_sqm: 171000, price: 10738800, is_view: false },
    { flat_number: '2-13-6', section: '1 оч, секция 2', rooms_type: '2k', area: 61.96, floor: 13, finishing: 'Черновая', price_sqm: 187000, price: 11575300, is_view: false },
    { flat_number: '2-13-7', section: '1 оч, секция 2', rooms_type: '2k', area: 54.45, floor: 13, finishing: 'Черновая', price_sqm: 165500, price: 9069400, is_view: false },
    { flat_number: '2-14-1', section: '1 оч, секция 2', rooms_type: '2k', area: 61.02, floor: 14, finishing: 'Черновая', price_sqm: 159000, price: 9714900, is_view: true },
    { flat_number: '2-14-3', section: '1 оч, секция 2', rooms_type: '2k', area: 62.76, floor: 14, finishing: 'Черновая', price_sqm: 171300, price: 10740510, is_view: true },
    { flat_number: '2-15-1', section: '1 оч, секция 2', rooms_type: '2k', area: 61.02, floor: 15, finishing: 'Черновая', price_sqm: 160000, price: 9824000, is_view: true },
    { flat_number: '2-15-2', section: '1 оч, секция 2', rooms_type: '2k', area: 60.92, floor: 15, finishing: 'Черновая', price_sqm: 150000, price: 9150000, is_view: true },
    { flat_number: '2-15-3', section: '1 оч, секция 2', rooms_type: '2k', area: 62.76, floor: 15, finishing: 'Черновая', price_sqm: 172000, price: 10767200, is_view: true },
    { flat_number: '2-15-6', section: '1 оч, секция 2', rooms_type: '4k', area: 119.06, floor: 15, finishing: 'Черновая', price_sqm: 185000, price: 22052000, is_view: true },
    { flat_number: '2-16-2', section: '1 оч, секция 2', rooms_type: '4k', area: 131.67, floor: 16, finishing: 'Черновая', price_sqm: 175000, price: 23152500, is_view: true },

    // 2-я очередь (секция 3, сдача II кв. 2027) — прайс от 01.12.2026 (акция 100%)
    { flat_number: '3-2-2', section: '2 оч, секция 3', rooms_type: '3k', area: 74.52, floor: 2, finishing: 'Черновая', price_sqm: 150000, price: 11178000, is_view: false },
    { flat_number: '3-3-2', section: '2 оч, секция 3', rooms_type: '3k', area: 74.52, floor: 3, finishing: 'Черновая', price_sqm: 164000, price: 12221280, is_view: false },
    { flat_number: '3-4-2', section: '2 оч, секция 3', rooms_type: '3k', area: 74.52, floor: 4, finishing: 'Черновая', price_sqm: 164000, price: 12221280, is_view: false },
    { flat_number: '3-4-3', section: '2 оч, секция 3', rooms_type: '1k', area: 35.23, floor: 4, finishing: 'Черновая', price_sqm: 188000, price: 6623240, is_view: false },
    { flat_number: '3-5-2', section: '2 оч, секция 3', rooms_type: '3k', area: 74.52, floor: 5, finishing: 'Черновая', price_sqm: 157000, price: 11699640, is_view: false },
    { flat_number: '3-5-3', section: '2 оч, секция 3', rooms_type: '1k', area: 35.23, floor: 5, finishing: 'Черновая', price_sqm: 188000, price: 6623240, is_view: false },
    { flat_number: '3-7-3', section: '2 оч, секция 3', rooms_type: '1k', area: 35.23, floor: 7, finishing: 'Черновая', price_sqm: 188000, price: 6623240, is_view: false },
    { flat_number: '3-6-4', section: '2 оч, секция 3', rooms_type: '1k', area: 40.84, floor: 6, finishing: 'Черновая', price_sqm: 181000, price: 7392040, is_view: false },
    { flat_number: '3-7-4', section: '2 оч, секция 3', rooms_type: '1k', area: 40.84, floor: 7, finishing: 'Черновая', price_sqm: 181000, price: 7392040, is_view: false },
    { flat_number: '3-8-1', section: '2 оч, секция 3', rooms_type: '3k', area: 76.70, floor: 8, finishing: 'Черновая', price_sqm: 149000, price: 11428300, is_view: false },
    { flat_number: '3-8-4', section: '2 оч, секция 3', rooms_type: '1k', area: 39.91, floor: 8, finishing: 'Черновая', price_sqm: 185000, price: 7383350, is_view: false },
    { flat_number: '3-9-1', section: '2 оч, секция 3', rooms_type: '3k', area: 76.70, floor: 9, finishing: 'Черновая', price_sqm: 143000, price: 10968100, is_view: false },
    { flat_number: '3-10-1', section: '2 оч, секция 3', rooms_type: '3k', area: 76.70, floor: 10, finishing: 'Черновая', price_sqm: 143000, price: 10968100, is_view: false },
    { flat_number: '3-13-1', section: '2 оч, секция 3', rooms_type: '3k', area: 76.70, floor: 13, finishing: 'Черновая', price_sqm: 143000, price: 10968100, is_view: false },
    { flat_number: '3-9-2', section: '2 оч, секция 3', rooms_type: '3k', area: 74.52, floor: 9, finishing: 'Черновая', price_sqm: 168000, price: 12519360, is_view: false },
    { flat_number: '3-10-2', section: '2 оч, секция 3', rooms_type: '3k', area: 74.52, floor: 10, finishing: 'Черновая', price_sqm: 168000, price: 12519360, is_view: false },
    { flat_number: '3-11-2', section: '2 оч, секция 3', rooms_type: '3k', area: 74.52, floor: 11, finishing: 'Черновая', price_sqm: 168000, price: 12519360, is_view: false },
    { flat_number: '3-9-3', section: '2 оч, секция 3', rooms_type: '1k', area: 35.23, floor: 9, finishing: 'Черновая', price_sqm: 191000, price: 6728930, is_view: false },
    { flat_number: '3-10-3', section: '2 оч, секция 3', rooms_type: '1k', area: 35.23, floor: 10, finishing: 'Черновая', price_sqm: 191000, price: 6728930, is_view: false },
    { flat_number: '3-11-3', section: '2 оч, секция 3', rooms_type: '1k', area: 35.23, floor: 11, finishing: 'Черновая', price_sqm: 191000, price: 6728930, is_view: false },
    { flat_number: '3-9-4', section: '2 оч, секция 3', rooms_type: '1k', area: 39.91, floor: 9, finishing: 'Черновая', price_sqm: 185000, price: 7383350, is_view: false },
    { flat_number: '3-10-4', section: '2 оч, секция 3', rooms_type: '1k', area: 39.91, floor: 10, finishing: 'Черновая', price_sqm: 185000, price: 7383350, is_view: false },
    { flat_number: '3-11-4', section: '2 оч, секция 3', rooms_type: '1k', area: 39.91, floor: 11, finishing: 'Черновая', price_sqm: 185000, price: 7383350, is_view: false },
    { flat_number: '3-12-4', section: '2 оч, секция 3', rooms_type: '1k', area: 39.91, floor: 12, finishing: 'Черновая', price_sqm: 185000, price: 7383350, is_view: false },
    { flat_number: '3-13-5', section: '2 оч, секция 3', rooms_type: '1k', area: 39.14, floor: 13, finishing: 'Черновая', price_sqm: 188000, price: 7358320, is_view: false },
    { flat_number: '3-14-1', section: '2 оч, секция 3', rooms_type: '3k', area: 76.70, floor: 14, finishing: 'Черновая', price_sqm: 151000, price: 11581700, is_view: true },

    // 2-я очередь (секция 4, сдача II кв. 2027) — прайс от 01.12.2026 (акция 100%)
    { flat_number: '4-2-1', section: '2 оч, секция 4', rooms_type: '1k', area: 32.38, floor: 2, finishing: 'Черновая', price_sqm: 190000, price: 6152200, is_view: false },
    { flat_number: '4-2-2', section: '2 оч, секция 4', rooms_type: '1k', area: 37.55, floor: 2, finishing: 'Черновая', price_sqm: 183000, price: 6871650, is_view: false },
    { flat_number: '4-2-4', section: '2 оч, секция 4', rooms_type: '1k', area: 35.48, floor: 2, finishing: 'Черновая', price_sqm: 188000, price: 6670240, is_view: false },
    { flat_number: '4-2-5', section: '2 оч, секция 4', rooms_type: '1k', area: 50.67, floor: 2, finishing: 'Черновая', price_sqm: 180000, price: 9120600, is_view: false },
    { flat_number: '4-3-1', section: '2 оч, секция 4', rooms_type: '1k', area: 32.38, floor: 3, finishing: 'Черновая', price_sqm: 192000, price: 6216960, is_view: false },
    { flat_number: '4-3-4', section: '2 оч, секция 4', rooms_type: '1k', area: 35.48, floor: 3, finishing: 'Черновая', price_sqm: 191000, price: 6776680, is_view: false },
    { flat_number: '4-4-3', section: '2 оч, секция 4', rooms_type: '2k', area: 59.08, floor: 4, finishing: 'Черновая', price_sqm: 185000, price: 10929800, is_view: false },
    { flat_number: '4-4-4', section: '2 оч, секция 4', rooms_type: '1k', area: 35.48, floor: 4, finishing: 'Черновая', price_sqm: 195000, price: 6918600, is_view: false },
    { flat_number: '4-4-5', section: '2 оч, секция 4', rooms_type: '1k', area: 50.67, floor: 4, finishing: 'Черновая', price_sqm: 186000, price: 9424620, is_view: false },
    { flat_number: '4-4-6', section: '2 оч, секция 4', rooms_type: '3k', area: 73.80, floor: 4, finishing: 'Черновая', price_sqm: 160000, price: 11808000, is_view: false },
    { flat_number: '4-5-1', section: '2 оч, секция 4', rooms_type: '1k', area: 32.38, floor: 5, finishing: 'Черновая', price_sqm: 198000, price: 6411240, is_view: false },
    { flat_number: '4-5-3', section: '2 оч, секция 4', rooms_type: '2k', area: 59.08, floor: 5, finishing: 'Черновая', price_sqm: 191000, price: 11284280, is_view: false },
    { flat_number: '4-5-4', section: '2 оч, секция 4', rooms_type: '1k', area: 35.48, floor: 5, finishing: 'Черновая', price_sqm: 197000, price: 6989560, is_view: false },
    { flat_number: '4-5-5', section: '2 оч, секция 4', rooms_type: '1k', area: 50.67, floor: 5, finishing: 'Черновая', price_sqm: 188000, price: 9525960, is_view: false },
    { flat_number: '4-6-1', section: '2 оч, секция 4', rooms_type: '1k', area: 32.38, floor: 6, finishing: 'Черновая', price_sqm: 205000, price: 6637900, is_view: false },
  ],
};

export const ALTAI_PLANS_BY_PROJECT_AND_AREA = {
  'dom-na-erdyakova-9': {
    '37.18': 'https://altai-stroi.org/upload/iblock/269/7p7idtte7j9kmhb96vlljn7378s10wv9.png',
    '37.69': 'https://altai-stroi.org/upload/iblock/4c5/vsvzg213zakppv70rowy6fd4ue5j5lv6.png',
    '38.55': 'https://altai-stroi.org/upload/iblock/162/niezd4f3cblyb274y12t2lt4gd0zmdok.png',
    '40.55': 'https://altai-stroi.org/upload/iblock/758/f6tyj8dlsk9se6yhp9a64k953p3t73t4.png',
    '41.01': 'https://altai-stroi.org/upload/iblock/2d3/2z03xr2a1knuo0lkco0ddwdq4nheys4c.png',
    '50.08': 'https://altai-stroi.org/upload/iblock/39c/ajpv3y0h8hj5g1eml6zmnh4jkjaq6qcz.png',
    '50.70': 'https://altai-stroi.org/upload/iblock/bd8/gym2om9shxufddpsh6lnrlswm7b4fbvf.png',
    '50.7': 'https://altai-stroi.org/upload/iblock/bd8/gym2om9shxufddpsh6lnrlswm7b4fbvf.png',
    '55.09': 'https://altai-stroi.org/upload/iblock/6af/ni63kj2ih6birgsq4uf0b6u9fge0or56.png',
    '55.55': 'https://altai-stroi.org/upload/iblock/433/5wch7ii01b4v41z6afn8nkrikauyx0dl.png',
    '57.47': 'https://altai-stroi.org/upload/iblock/20a/z1b435m7i6rx81hr2rj5h0ibk05emlpn.png',
    '57.92': 'https://altai-stroi.org/upload/iblock/66f/g9aozy11of1djnjwfyx0ekfzhmkkbjct.png',
    '58.39': 'https://altai-stroi.org/upload/iblock/d54/vhbnrqcvipxt1fmeelql8g7i0mjs2cin.png',
    '68.68': 'https://altai-stroi.org/upload/iblock/f2e/w0gcjkaomwpbyxsm1h5n0ii2jyq24j3p.png',
    '69.21': 'https://altai-stroi.org/upload/iblock/6d3/gz4rs96jeph4fburt5enuvb890lb2i4p.png',
  },
  'zhk-dinastiya': {
    '32': 'https://altai-stroi.org/upload/iblock/28a/91itagaphmjonc257xlfj3tloq7kvgk0.png',
    '35': 'https://altai-stroi.org/upload/iblock/099/ghyn8vt5vbs3fb409npm0zkkin05q1sk.png',
    '35.23': 'https://altai-stroi.org/upload/iblock/94f/44vkb3th2rap3qxx2q9bh54nhzwt2acb.png',
    '35.93': 'https://altai-stroi.org/upload/iblock/09d/2g488mrviwi0jvykqxbhmu4xe7ncb9gx.png',
    '37': 'https://altai-stroi.org/upload/iblock/d0c/bo831bltevhhp3jjl5ofh8qoq2l6epq8.png',
    '37.22': 'https://altai-stroi.org/upload/iblock/6e2/qek98dba8ba3os3dy9diceq5miwqb08y.png',
    '37.75': 'https://altai-stroi.org/upload/iblock/650/jt7aq8s1zrb5wvlzz1svgqle9qwtgwxh.png',
    '39': 'https://altai-stroi.org/upload/iblock/e28/gh7og7r4xueburpgzq9rfbytes0goaoo.png',
    '39.47': 'https://altai-stroi.org/upload/iblock/92d/ofo0m3cdylcwlua42m8o3a7fzxspkrkt.png',
    '39.58': 'https://altai-stroi.org/upload/iblock/bcf/5ey4n02dv5rsieg9ohkqht95n0ldbuxb.png',
    '39.59': 'https://altai-stroi.org/upload/iblock/4b1/9rkg57uk8q9iqjiaw0fenkexmtt4dggq.png',
    '40': 'https://altai-stroi.org/upload/iblock/298/uypgt3sgruh060lijjomwtg1mi4i89yo.png',
    '41.80': 'https://altai-stroi.org/upload/iblock/f49/4v32xwl4dv3ft31aeqzw9zmewol8pkf1.png',
    '41.8': 'https://altai-stroi.org/upload/iblock/f49/4v32xwl4dv3ft31aeqzw9zmewol8pkf1.png',
    '42.1': 'https://altai-stroi.org/upload/iblock/f49/4v32xwl4dv3ft31aeqzw9zmewol8pkf1.png',
    '42.50': 'https://altai-stroi.org/upload/iblock/6fd/a91stl4lyzlnjuqzg42kj3g5jex5uw6a.png',
    '42.5': 'https://altai-stroi.org/upload/iblock/6fd/a91stl4lyzlnjuqzg42kj3g5jex5uw6a.png',
    '43.93': 'https://altai-stroi.org/upload/iblock/6fd/a91stl4lyzlnjuqzg42kj3g5jex5uw6a.png',
    '44.31': 'https://altai-stroi.org/upload/iblock/ba2/x1egztymi8b90y36h1cclc3svfvym30d.png',
    '45.20': 'https://altai-stroi.org/upload/iblock/ba2/x1egztymi8b90y36h1cclc3svfvym30d.png',
    '45.2': 'https://altai-stroi.org/upload/iblock/ba2/x1egztymi8b90y36h1cclc3svfvym30d.png',
    '46.10': 'https://altai-stroi.org/upload/iblock/1b0/3qa1r5yzl370nzv5e1d2e1knuy1fyisf.png',
    '46.1': 'https://altai-stroi.org/upload/iblock/1b0/3qa1r5yzl370nzv5e1d2e1knuy1fyisf.png',
    '47.26': 'https://altai-stroi.org/upload/iblock/1b0/3qa1r5yzl370nzv5e1d2e1knuy1fyisf.png',
    '48.80': 'https://altai-stroi.org/upload/iblock/0d3/tjkn225wdq0t0z7tlcnlcqj6hvhcfhj7.png',
    '48.8': 'https://altai-stroi.org/upload/iblock/0d3/tjkn225wdq0t0z7tlcnlcqj6hvhcfhj7.png',
    '50': 'https://altai-stroi.org/upload/iblock/0d3/tjkn225wdq0t0z7tlcnlcqj6hvhcfhj7.png',
    '51.66': 'https://altai-stroi.org/upload/iblock/492/oiwx1l4plhedbd1p76th1et08xldrm01.png',
    '54.45': 'https://altai-stroi.org/upload/iblock/6e9/1j3p2zrl1ewd05i0z0j4l1zbacbkg0ds.png',
    '59': 'https://altai-stroi.org/upload/iblock/26e/fc09sqb50pta4904gtpq2kbig7zf3yax.png',
    '59.91': 'https://altai-stroi.org/upload/iblock/321/gy413ioihjw7qp7q519edxb1os7sfq2n.png',
    '60.76': 'https://altai-stroi.org/upload/iblock/605/gh37ql6p4crdja48mjsqq6u61phtmluy.png',
    '60.92': 'https://altai-stroi.org/upload/iblock/d31/ckmgtlcuurfdmw4binrcr3x3c95goh0q.png',
    '61.02': 'https://altai-stroi.org/upload/iblock/0a5/5u7k7acqwu2sc3ywawal7fi32ipaoard.png',
    '61.18': 'https://altai-stroi.org/upload/iblock/1ac/9217q9185ix8ivoku5awceike3njj18k.png',
    '61.96': 'https://altai-stroi.org/upload/iblock/e3c/ym0oezva7x04iryvhct1tq1si6eo8mj4.png',
    '62.30': 'https://altai-stroi.org/upload/iblock/c52/r1ktqydw04p1xrfjixac1o5xbjxevnrk.png',
    '62.3': 'https://altai-stroi.org/upload/iblock/c52/r1ktqydw04p1xrfjixac1o5xbjxevnrk.png',
    '62.76': 'https://altai-stroi.org/upload/iblock/c52/r1ktqydw04p1xrfjixac1o5xbjxevnrk.png',
    '63.91': 'https://altai-stroi.org/upload/iblock/000/wxb8y9fl4xtvsrqnvymiw4ppv2v45hn9.png',
    '64.20': 'https://altai-stroi.org/upload/iblock/000/wxb8y9fl4xtvsrqnvymiw4ppv2v45hn9.png',
    '64.2': 'https://altai-stroi.org/upload/iblock/000/wxb8y9fl4xtvsrqnvymiw4ppv2v45hn9.png',
    '68.50': 'https://altai-stroi.org/upload/iblock/22f/tkcaf0k1n0xshset2bc828mtloag69zo.png',
    '68.5': 'https://altai-stroi.org/upload/iblock/22f/tkcaf0k1n0xshset2bc828mtloag69zo.png',
    '70.10': 'https://altai-stroi.org/upload/iblock/13d/788xtxaqe9yaj9eelcuv9yaa2nujpo03.png',
    '70.1': 'https://altai-stroi.org/upload/iblock/13d/788xtxaqe9yaj9eelcuv9yaa2nujpo03.png',
    '72.40': 'https://altai-stroi.org/upload/iblock/ee6/e3hjnf4oqoo0bzwvt3fyzaqrp9e2ite7.png',
    '72.4': 'https://altai-stroi.org/upload/iblock/ee6/e3hjnf4oqoo0bzwvt3fyzaqrp9e2ite7.png',
    '73': 'https://altai-stroi.org/upload/iblock/22f/tkcaf0k1n0xshset2bc828mtloag69zo.png',
    '74': 'https://altai-stroi.org/upload/iblock/13d/788xtxaqe9yaj9eelcuv9yaa2nujpo03.png',
    '74.52': 'https://altai-stroi.org/upload/iblock/798/qjc1dymxxo8rlug9woyqahhbmehgrknt.png',
    '74.86': 'https://altai-stroi.org/upload/iblock/f6e/hnriex9qbok0znaljza36smxbd4s5ltb.png',
    '76': 'https://altai-stroi.org/upload/iblock/ee6/e3hjnf4oqoo0bzwvt3fyzaqrp9e2ite7.png',
    '76.09': 'https://altai-stroi.org/upload/iblock/68c/yw09qx275u10gbtpb0zmbzeao0cbw24w.png',
    '76.7': 'https://altai-stroi.org/upload/iblock/508/soaciv5sun15t68c9jko7zn8s1q49m63.png',
    '78.90': 'https://altai-stroi.org/upload/iblock/508/soaciv5sun15t68c9jko7zn8s1q49m63.png',
    '78.9': 'https://altai-stroi.org/upload/iblock/508/soaciv5sun15t68c9jko7zn8s1q49m63.png',
    '81.40': 'https://altai-stroi.org/upload/iblock/508/soaciv5sun15t68c9jko7zn8s1q49m63.png',
    '81.4': 'https://altai-stroi.org/upload/iblock/508/soaciv5sun15t68c9jko7zn8s1q49m63.png',
    '85.60': 'https://altai-stroi.org/upload/iblock/7c5/dlj8po827bznf05269v73du3aztokyui.png',
    '85.6': 'https://altai-stroi.org/upload/iblock/7c5/dlj8po827bznf05269v73du3aztokyui.png',
    '92.10': 'https://altai-stroi.org/upload/iblock/7c5/dlj8po827bznf05269v73du3aztokyui.png',
    '92.1': 'https://altai-stroi.org/upload/iblock/7c5/dlj8po827bznf05269v73du3aztokyui.png',
    '94.17': 'https://altai-stroi.org/upload/iblock/7c5/dlj8po827bznf05269v73du3aztokyui.png',
    '94.50': 'https://altai-stroi.org/upload/iblock/7c5/dlj8po827bznf05269v73du3aztokyui.png',
    '94.5': 'https://altai-stroi.org/upload/iblock/7c5/dlj8po827bznf05269v73du3aztokyui.png',
    '112.40': 'https://altai-stroi.org/upload/iblock/e92/v3lsafk9ogmv80gj41w8dmaegho49fw4.png',
    '112.4': 'https://altai-stroi.org/upload/iblock/e92/v3lsafk9ogmv80gj41w8dmaegho49fw4.png',
    '118.50': 'https://altai-stroi.org/upload/iblock/119/43a/vkubkte6xhqnx0k0k93fm6mcqcwl1fr0.png',
    '118.5': 'https://altai-stroi.org/upload/iblock/43a/vkubkte6xhqnx0k0k93fm6mcqcwl1fr0.png',
    '119.06': 'https://altai-stroi.org/upload/iblock/43a/vkubkte6xhqnx0k0k93fm6mcqcwl1fr0.png',
    '119.13': 'https://altai-stroi.org/upload/iblock/e92/v3lsafk9ogmv80gj41w8dmaegho49fw4.png',
    '126.80': 'https://altai-stroi.org/upload/iblock/698/ec1ygm9uvt9fh58sjvsrfa1vf442m9xb.png',
    '126.8': 'https://altai-stroi.org/upload/iblock/698/ec1ygm9uvt9fh58sjvsrfa1vf442m9xb.png',
    '128.01': 'https://altai-stroi.org/upload/iblock/698/ec1ygm9uvt9fh58sjvsrfa1vf442m9xb.png',
    '131.67': 'https://altai-stroi.org/upload/iblock/c51/osc8yw4aol2uwn34j7ndtqfos8fs5lh2.png',
  },
};

function findClosestAltaiPlan(projectPlans = {}, targetArea = 0) {
  if (!targetArea || !projectPlans) return null;
  const entries = Object.entries(projectPlans);
  if (!entries.length) return null;
  let closestImg = null;
  let minDiff = Number.POSITIVE_INFINITY;
  for (const [areaStr, img] of entries) {
    const a = parseFloat(areaStr);
    if (!Number.isFinite(a)) continue;
    const diff = Math.abs(a - targetArea);
    if (diff < minDiff) {
      minDiff = diff;
      closestImg = img;
    }
  }
  return minDiff <= 6 ? closestImg : (entries[0]?.[1] || null);
}

/**
 * Преобразует элемент прайслиста Алтай-Строй в нормализованный объект лота.
 * @param {object} item
 * @param {object} projectSpec
 * @param {string} projectSlug
 * @returns {object}
 */
export function normalizeAltaiLot(item = {}, projectSpec = {}, projectSlug = '') {
  const isPantry =
    item.lot_type === 'storage' ||
    item.rooms_type === 'pantry' ||
    (Number(item.area) && Number(item.area) <= 16) ||
    /кладов|келлер|подсобн|хранилищ/i.test(String(item.title || item.rooms_label || ''));

  const roomsType = isPantry ? 'pantry' : (item.rooms_type || normalizeRoomsType(item.rooms) || '1k');
  const roomsLabel = formatRoomsLabel(roomsType);
  const area = Number(item.area) || null;
  const floor = Number(item.floor) || null;
  const flatNumber = item.flat_number ? String(item.flat_number) : null;
  const finishing = item.finishing || null;
  const price = Number(item.price) || null;
  const priceSqm = Number(item.price_sqm) || (price && area ? Math.round(price / area) : null);
  const isView = item.is_view === true;

  const id = `altai-${projectSlug}-${flatNumber || `${floor}-${area}`}`;

  const titleParts = [roomsLabel];
  if (area) titleParts.push(`${area} м²`);
  if (floor !== null) titleParts.push(`${floor} эт.`);
  if (isView) titleParts.push('видовая');
  const title = titleParts.join(', ');

  const fullAddress = item.section && projectSpec.address
    ? `${projectSpec.address} (${item.section})`
    : (projectSpec.address || null);

  let planImage = item.plan_image || null;
  if (!planImage) {
    if (roomsType === 'pantry' || (area && area <= 16)) {
      planImage = getPantryPlanSvgDataUri(area, 'Кладовая');
    } else {
      const projectPlans = ALTAI_PLANS_BY_PROJECT_AND_AREA[projectSlug] || {};
      const areaKey = area ? area.toFixed(2) : '';
      const areaKeySimple = area ? String(area) : '';
      planImage =
        projectPlans[areaKey] ||
        projectPlans[areaKeySimple] ||
        findClosestAltaiPlan(projectPlans, area) ||
        null;
    }
  }

  const lotUrl = `${ALTAI_BASE_URL}/objects/${projectSlug}/flat-${flatNumber || id}`;

  return {
    id,
    project_slug: projectSlug,
    project_name: projectSpec.projectName || projectSlug,
    title,
    rooms_label: roomsLabel,
    rooms_type: roomsType,
    area,
    floor,
    flat_number: flatNumber,
    address: fullAddress,
    finishing,
    price,
    price_sqm: priceSqm,
    plan_image: planImage,
    lot_url: lotUrl,
    is_available: true,
    external_id: id,
    room_type: roomsType.replace('k', ''),
    rooms: parseInt(roomsType, 10) || 1,
    area_m2: area,
    price_total: price,
    price_per_m2: priceSqm,
    plan_url: planImage,
    status: 'available',
    is_view: isView,
    section: item.section || null,
  };
}

/**
 * Синхронизирует/сидирует лоты проекта Алтай-Строй в Neon DB.
 * @param {string} projectSlug
 * @param {object} sql
 * @param {object} [options]
 * @returns {Promise<object>}
 */
export async function syncAltaiProject(projectSlug, sql, _options = {}) {
  const canonicalSlug = resolveAltaiProjectSlug(projectSlug);
  const projectSpec = ALTAI_PROJECTS[canonicalSlug];
  if (!projectSpec) {
    const err = new Error('Неизвестный проект Алтай-Строй');
    err.statusCode = 400;
    throw err;
  }

  const rawDataset = ALTAI_PRICELIST_DATASET[canonicalSlug] || [];
  const normalizedLots = rawDataset.map((item) =>
    normalizeAltaiLot(item, projectSpec, canonicalSlug)
  );

  return altaiRepo.saveProjectLots(sql, {
    projectSlug: canonicalSlug,
    projectName: projectSpec.projectName,
    totalCount: normalizedLots.length,
    lots: normalizedLots,
  });
}

export default async function handler(req, res) {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET, POST, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type, Authorization');

  if (req.method === 'OPTIONS') {
    return res.status(200).end();
  }

  if (req.method !== 'GET' && req.method !== 'POST') {
    return res.status(405).json({ data: null, error: 'Method Not Allowed' });
  }

  const auth = await authenticateLotsRequest(req, '[altai-lots]');
  if (auth.error) {
    return res.status(auth.status).json({ data: null, error: auth.error });
  }
  const { sql } = auth;

  if (req.method === 'GET') {
    const rawSlug = req.query?.projectSlug ? String(req.query.projectSlug).trim() : '';
    const projectSlug = resolveAltaiProjectSlug(rawSlug);
    if (projectSlug && !Object.prototype.hasOwnProperty.call(ALTAI_PROJECTS, projectSlug)) {
      return res.status(400).json({ data: null, error: 'Неизвестный проект Алтай-Строй' });
    }
    try {
      const data = await altaiRepo.listCachedLots(sql, projectSlug || null, true);
      return res.status(200).json({ data, error: null });
    } catch (err) {
      console.error('[altai-lots] GET error:', sanitizeAltaiError(err));
      return res.status(500).json({ data: null, error: 'Не удалось получить лоты Алтай-Строй' });
    }
  }

  const body = req.body && typeof req.body === 'object' ? req.body : {};
  const action = body.action || 'list';
  const rawSlug = body.projectSlug ? String(body.projectSlug).trim() : '';
  const projectSlug = resolveAltaiProjectSlug(rawSlug);

  if (action === 'list') {
    if (projectSlug && !Object.prototype.hasOwnProperty.call(ALTAI_PROJECTS, projectSlug)) {
      return res.status(400).json({ data: null, error: 'Неизвестный проект Алтай-Строй' });
    }
    try {
      const data = await altaiRepo.listCachedLots(sql, projectSlug || null, true);
      return res.status(200).json({ data, error: null });
    } catch (err) {
      console.error('[altai-lots] list error:', sanitizeAltaiError(err));
      return res.status(500).json({ data: null, error: 'Не удалось получить лоты Алтай-Строй' });
    }
  }

  if (action === 'syncProject') {
    if (!projectSlug || !Object.prototype.hasOwnProperty.call(ALTAI_PROJECTS, projectSlug)) {
      return res.status(400).json({ data: null, error: 'Неизвестный проект Алтай-Строй' });
    }

    try {
      const result = await syncAltaiProject(projectSlug, sql);
      return res.status(200).json({ data: result, error: null });
    } catch (err) {
      const safeMsg = sanitizeAltaiError(err);
      console.error('[altai-lots] syncProject error:', safeMsg);
      try {
        await altaiRepo.recordSyncError(sql, projectSlug, ALTAI_PROJECTS[projectSlug].projectName, safeMsg);
      } catch (metaErr) {
        console.error('[altai-lots] Failed to record sync error meta:', metaErr.message);
      }

      const status = err.statusCode || 502;
      return res.status(status).json({ data: null, error: safeMsg });
    }
  }

  return res.status(400).json({ data: null, error: 'Неизвестное действие' });
}
