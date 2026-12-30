/* global process */
/**
 * api/_rosreestr-cma.js - Поиск реальных сделок Росреестра (дата-сеты Q3 2026)
 * для заключения в СМА-отчете.
 *
 * Источник данных: выгрузка проекта Rosreestr DATA (rrdata.vercel.app),
 * dataset_СДЕЛКИ_r-r_01-92_y_2026_q_3_v2.csv.zip.
 * Данные обезличены до уровня кадастрового квартала и улицы (номеров домов нет).
 */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const LOCAL_DATA_DIR = path.join(__dirname, '_rosreestr');
const RRDATA_BASE_URL = (process.env.RRDATA_BASE_URL || '').replace(/\/$/, '');
const RRDATA_USER = (process.env.RRDATA_BASIC_AUTH_USER || '').trim();
const RRDATA_PASS = (process.env.RRDATA_BASIC_AUTH_PASS || '').trim();

const cache = new Map();

const STREET_PREFIX_RE = /^(?:ул\.?|улица|пр-?кт\.?|пр\.?|проспект|пер\.?|переулок|пр-?д\.?|проезд|б-?р\.?|бульвар|наб\.?|набережная|пл\.?|площадь|ш\.?|шоссе|туп\.?|тупик|аллея|линия|тракт|мкр\.?|микрорайон)\s+/i;
const STREET_SUFFIX_RE = /\s+(?:ул\.?|улица|пр-?кт\.?|пр\.?|проспект|пер\.?|переулок|пр-?д\.?|проезд|б-?р\.?|бульвар|наб\.?|набережная|пл\.?|площадь|ш\.?|шоссе|туп\.?|тупик)$/i;

const CITY_REGION_MAP = [
  ['киров', '43'],
  ['кирово-чепецк', '43'],
  ['слободск', '43'],
  ['котельнич', '43'],
  ['вятские поляны', '43'],
  ['омутнинск', '43'],
  ['яранск', '43'],
  ['советск', '43'],
  ['оричи', '43'],
  ['мурыгино', '43'],
  ['москва', '77'],
  ['санкт-петербург', '78'],
  ['петербург', '78'],
  ['казань', '16'],
  ['нижний новгород', '52'],
  ['екатеринбург', '66'],
  ['новосибирск', '54'],
  ['пермь', '59'],
  ['ижевск', '18'],
  ['сыктывкар', '11'],
  ['йошкар-ола', '12'],
  ['кострома', '44'],
  ['вологда', '35'],
  ['архангельск', '29'],
  ['краснодар', '23'],
  ['сочи', '23'],
];

export function extractQuarterCadNumber(cadastralNumber) {
  if (!cadastralNumber) return null;
  const m = String(cadastralNumber).trim().match(/(\d{2}:\d{2}:\d{5,7})/);
  return m ? m[1] : null;
}

export function detectRegionCode(property) {
  const cad = extractQuarterCadNumber(property?.cadastral_number);
  if (cad) return cad.slice(0, 2);

  const haystack = `${property?.city || ''} ${property?.address || ''} ${property?.district || ''}`.toLowerCase();
  for (const [needle, code] of CITY_REGION_MAP) {
    if (haystack.includes(needle)) return code;
  }
  return null;
}

export function normalizeName(value) {
  return String(value || '')
    .toLowerCase()
    .replace(/ё/g, 'е')
    .replace(/[.,;"'`«»()]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

export function normalizeStreet(value) {
  let s = normalizeName(value);
  s = s.replace(/^(?:г\.?|город|пос\.?|п\.?|пгт\.?|с\.?|село|д\.?|деревня)\s+[^,]+\s+/i, '');
  s = s.replace(STREET_PREFIX_RE, '').replace(STREET_SUFFIX_RE, '');
  // Убираем номер дома/квартиры, если он попал в конец
  s = s.replace(/\s+(?:д|дом|к|корп|корпус|стр|строение|кв)\.?\s*\d+.*$/i, '');
  s = s.replace(/\s+\d+[а-яa-z0-9/-]*$/i, '');
  return s.trim();
}

export function extractStreetFromAddress(address) {
  if (!address) return '';
  const parts = String(address).split(',').map((p) => p.trim()).filter(Boolean);
  for (const part of parts) {
    if (/(?:ул\.?|улица|пр-?кт\.?|пр\.?|проспект|пер\.?|переулок|пр-?д\.?|проезд|б-?р\.?|бульвар|наб\.?|набережная|пл\.?|площадь|ш\.?|шоссе|туп\.?|тупик|тракт)/i.test(part)) {
      return normalizeStreet(part);
    }
  }
  // Fallback: берем первую часть, не похожую на город/регион/индекс/номер дома
  for (const part of parts) {
    if (/^\d{5,6}$/.test(part)) continue;
    if (/^(?:россия|рф|г\.?|город|обл\.?|область|район|р-н|д\.?\s*\d|дом\s*\d|кв\.?\s*\d|\d+[а-яa-z0-9/-]*$)/i.test(part)) continue;
    if (part.toLowerCase().includes('область') || part.toLowerCase().includes('край') || part.toLowerCase().includes('республика')) continue;
    const norm = normalizeStreet(part);
    if (norm.length >= 3) return norm;
  }
  return '';
}

function normalizeTerritory(city) {
  return normalizeName(city).replace(/^(?:г|город|пгт|пос|с|село|д|деревня)\s+/i, '').trim();
}

function weightedMedian(pairs) {
  // pairs: [[price, count], ...]
  const valid = pairs.filter(([p, c]) => p > 0 && c > 0).sort((a, b) => a[0] - b[0]);
  if (valid.length === 0) return 0;
  const total = valid.reduce((acc, [, c]) => acc + c, 0);
  const half = total / 2;
  let cum = 0;
  for (const [p, c] of valid) {
    cum += c;
    if (cum >= half) return Math.round(p);
  }
  return Math.round(valid[valid.length - 1][0]);
}

async function loadDatasetFile(kind, regionCode) {
  if (!/^\d{2}$/.test(regionCode)) return null;
  const key = `${kind}:${regionCode}`;
  if (cache.has(key)) return cache.get(key);

  const localPath = path.join(LOCAL_DATA_DIR, kind, `${regionCode}.json`);
  try {
    if (fs.existsSync(localPath)) {
      const parsed = JSON.parse(fs.readFileSync(localPath, 'utf8'));
      cache.set(key, parsed);
      return parsed;
    }
  } catch (err) {
    console.warn(`[rosreestr-cma] Failed to read local ${localPath}:`, err.message);
  }

  // Опциональная подгрузка других регионов с rrdata.vercel.app через env-переменные сервера
  if (RRDATA_BASE_URL && RRDATA_USER && RRDATA_PASS) {
    try {
      const auth = Buffer.from(`${RRDATA_USER}:${RRDATA_PASS}`).toString('base64');
      const res = await fetch(`${RRDATA_BASE_URL}/data/${kind}/${regionCode}.json`, {
        headers: { Authorization: `Basic ${auth}` },
        signal: AbortSignal.timeout(5000),
      });
      if (res.ok) {
        const parsed = await res.json();
        cache.set(key, parsed);
        return parsed;
      }
    } catch (err) {
      console.warn(`[rosreestr-cma] Remote fetch ${kind}/${regionCode} failed:`, err.message);
    }
  }

  cache.set(key, null);
  return null;
}

function buildResult({ region, territory, matchLevel, matchLabel, dealsCount, dkpCount, dduCount, medianPricePerSqm, area, yourPrice, quarterCode, topStreet }) {
  const safeArea = area > 0 ? area : 40;
  const estimatedPrice = medianPricePerSqm > 0 ? Math.round(medianPricePerSqm * safeArea) : 0;
  const diffPct = estimatedPrice > 0 && yourPrice > 0
    ? parseFloat((((yourPrice - estimatedPrice) / estimatedPrice) * 100).toFixed(1))
    : null;

  return {
    source: 'Росреестр (дата-сеты сделок, Q3 2026)',
    region: region || '',
    territory: territory || '',
    match_level: matchLevel,
    match_label: matchLabel,
    quarter_cad_number: quarterCode || null,
    top_street: topStreet || null,
    deals_count: dealsCount,
    dkp_count: dkpCount,
    ddu_count: dduCount,
    median_price_per_sqm: medianPricePerSqm,
    estimated_price: estimatedPrice,
    diff_vs_your_price_pct: diffPct,
    nspd_url: quarterCode ? `https://nspd.gov.ru/map?thematic=PKK&query=${encodeURIComponent(quarterCode)}` : null,
    note: 'Данные Росреестра обезличены до уровня кадастрового квартала и улицы (без номеров домов).'
  };
}

export async function lookupRosreestrCma(property) {
  if (!property) return null;
  const regionCode = detectRegionCode(property);
  if (!regionCode) return null;

  const [quartersData, streetsData] = await Promise.all([
    loadDatasetFile('quarters', regionCode),
    loadDatasetFile('streets', regionCode),
  ]);
  if (!quartersData && !streetsData) return null;

  const regionName = quartersData?.region || streetsData?.region || `Регион ${regionCode}`;
  const area = parseFloat(property.total_area || property.area_total || 40);
  const yourPrice = Number(property.property_price || property.price || 0);
  const cityNorm = normalizeTerritory(property.city || '');
  const quarterCode = extractQuarterCadNumber(property.cadastral_number);

  // 1. Точное совпадение по кадастровому кварталу (quarter_cad_number)
  if (quarterCode && quartersData?.quarters) {
    const qRow = quartersData.quarters.find((r) => r[0] === quarterCode);
    if (qRow && qRow[2] > 0) {
      const [code, deals, medM2, dkp, ddu, terr, topStreet] = qRow;
      return buildResult({
        region: regionName,
        territory: terr,
        matchLevel: 'quarter',
        matchLabel: topStreet ? `${code} (${topStreet})` : code,
        dealsCount: deals,
        dkpCount: dkp,
        dduCount: ddu,
        medianPricePerSqm: medM2,
        area,
        yourPrice,
        quarterCode: code,
        topStreet,
      });
    }
  }

  // 2. Совпадение по улице внутри города/территории
  const rawStreet = property.street
    ? normalizeStreet(property.street)
    : extractStreetFromAddress(property.address || '');

  if (rawStreet && rawStreet.length >= 3 && streetsData?.streets) {
    const candidates = streetsData.streets.filter((r) => {
      if (!r[2] || r[2] <= 0) return false;
      if (!cityNorm) return true;
      return normalizeTerritory(r[5] || '').includes(cityNorm);
    });

    let matched = candidates.find((r) => normalizeStreet(r[0]) === rawStreet);
    if (!matched) {
      matched = candidates.find((r) => {
        const s = normalizeStreet(r[0]);
        return s.length >= 4 && (s.includes(rawStreet) || rawStreet.includes(s));
      });
    }

    if (matched) {
      const [streetName, deals, medM2, dkp, ddu, terr] = matched;
      // Дополнительно подбираем самый активный квартал на этой улице для ориентира на карте
      let relatedQuarter = null;
      if (quartersData?.quarters) {
        const stNorm = normalizeStreet(streetName);
        relatedQuarter = quartersData.quarters.find((q) => {
          const sameTerr = !terr || q[5] === terr;
          return sameTerr && normalizeStreet(q[6] || '') === stNorm;
        });
      }
      return buildResult({
        region: regionName,
        territory: terr,
        matchLevel: 'street',
        matchLabel: `ул. ${streetName}`,
        dealsCount: deals,
        dkpCount: dkp,
        dduCount: ddu,
        medianPricePerSqm: medM2,
        area,
        yourPrice,
        quarterCode: relatedQuarter ? relatedQuarter[0] : null,
        topStreet: streetName,
      });
    }
  }

  // 3. Медиана по городу / территории (взвешенная по числу сделок)
  const sourceRows = quartersData?.quarters || streetsData?.streets || [];
  const terrRows = sourceRows.filter((r) => {
    if (!r[2] || r[2] <= 0) return false;
    if (!cityNorm) return true;
    return normalizeTerritory(r[5] || '').includes(cityNorm);
  });

  if (terrRows.length > 0) {
    const dealsCount = terrRows.reduce((acc, r) => acc + (r[1] || 0), 0);
    const dkpCount = terrRows.reduce((acc, r) => acc + (r[3] || 0), 0);
    const dduCount = terrRows.reduce((acc, r) => acc + (r[4] || 0), 0);
    const medM2 = weightedMedian(terrRows.map((r) => [r[2], r[1]]));
    const labelTerr = terrRows[0][5] || property.city || regionName;
    return buildResult({
      region: regionName,
      territory: labelTerr,
      matchLevel: 'city',
      matchLabel: labelTerr,
      dealsCount,
      dkpCount,
      dduCount,
      medianPricePerSqm: medM2,
      area,
      yourPrice,
      quarterCode: null,
      topStreet: null,
    });
  }

  return null;
}
