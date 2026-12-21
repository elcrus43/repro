import { PROPERTY_TYPES } from '../data/constants';
import {
  buildCrossServiceSearchText,
  getCrossServiceTemplate,
  getCrossServiceStatusMeta,
} from '../data/crossServices';
import { hasPassedDealStage, isDealTypeCompatible } from './matching';
import { formatNumber, formatPhone, stripPhone } from './format';

const RECENT_STORAGE_KEY = 'rea_recent_search_items';
const MAX_RECENT_ITEMS = 5;

export function getRecentItems() {
  try {
    const raw = localStorage.getItem(RECENT_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed.slice(0, MAX_RECENT_ITEMS) : [];
  } catch {
    return [];
  }
}

export function addRecentItem(item) {
  if (!item || !item.id || !item.path || !item.title) return;
  try {
    const current = getRecentItems().filter(x => x.id !== item.id);
    const next = [
      {
        id: item.id,
        type: item.type || 'navigation',
        title: item.title,
        subtitle: item.subtitle || '',
        path: item.path,
        badge: item.badge || null,
        timestamp: Date.now(),
      },
      ...current,
    ].slice(0, MAX_RECENT_ITEMS);
    localStorage.setItem(RECENT_STORAGE_KEY, JSON.stringify(next));
  } catch {
    // Ignore storage quota or private mode errors
  }
}

export function clearRecentItems() {
  try {
    localStorage.removeItem(RECENT_STORAGE_KEY);
  } catch {
    // Ignore storage errors
  }
}

/**
 * Scores a query against primary fields and optional synonym keywords.
 * Higher score = better match. 0 = no match.
 */
export function scoreTextMatch(rawQuery, fields = [], keywords = []) {
  const q = (rawQuery || '').trim().toLowerCase();
  if (!q) return 0;

  let best = 0;

  for (let i = 0; i < fields.length; i++) {
    const text = String(fields[i] || '').trim().toLowerCase();
    if (!text) continue;
    const fieldWeight = i === 0 ? 1 : 0.75;

    if (text === q) {
      best = Math.max(best, 100 * fieldWeight);
    } else if (text.startsWith(q)) {
      best = Math.max(best, 85 * fieldWeight);
    } else {
      const words = text.split(/[\s,.\-()/]+/);
      if (words.some(w => w.startsWith(q))) {
        best = Math.max(best, 72 * fieldWeight);
      } else if (text.includes(q)) {
        best = Math.max(best, 52 * fieldWeight);
      }
    }
  }

  for (let i = 0; i < keywords.length; i++) {
    const kw = String(keywords[i] || '').trim().toLowerCase();
    if (!kw) continue;
    if (kw === q) {
      best = Math.max(best, 68);
    } else if (kw.startsWith(q)) {
      best = Math.max(best, 56);
    } else if (kw.includes(q)) {
      best = Math.max(best, 40);
    }
  }

  return best;
}

/**
 * Shared entity search across properties, clients, requests, deals, matches, and cross-services.
 * Used by both CommandPalette (Ctrl+K) and GlobalSearch (tab headers).
 */
export function searchCrmEntities(rawQuery, state = {}) {
  const q = (rawQuery || '').trim().toLowerCase();
  if (!q) {
    return {
      properties: [],
      clients: [],
      requests: [],
      deals: [],
      matches: [],
      crossServices: [],
    };
  }

  const cleanQ = q.replace(/\D/g, '');
  const allClients = state.clients || [];
  const allProperties = state.properties || [];
  const allRequests = state.requests || [];
  const allDeals = state.deals || [];
  const allMatches = state.matches || [];
  const allCrossServices = state.crossServices || [];

  const properties = allProperties
    .map(p => {
      const score = scoreTextMatch(q, [p.address, p.complex_name, p.city, p.price]);
      return score > 0 ? { item: p, score } : null;
    })
    .filter(Boolean)
    .sort((a, b) => b.score - a.score)
    .slice(0, 5)
    .map(({ item: p }) => p);

  const clients = allClients
    .map(c => {
      let score = scoreTextMatch(q, [c.full_name, c.phone]);
      if (cleanQ.length >= 3) {
        const clientPhones = [c.phone, ...(c.phones || [])].filter(Boolean);
        const phoneMatched = clientPhones.some(
          p => p.includes(q) || formatPhone(p).includes(q) || stripPhone(p).includes(cleanQ)
        );
        if (phoneMatched) {
          score = Math.max(score, 80);
        }
      }
      return score > 0 ? { item: c, score } : null;
    })
    .filter(Boolean)
    .sort((a, b) => b.score - a.score)
    .slice(0, 5)
    .map(({ item: c }) => c);

  const requests = allRequests
    .map(r => {
      const client = allClients.find(c => c.id === r.client_id);
      const typesLabel = (r.property_types || []).map(t => PROPERTY_TYPES[t] || t).join(' ');
      const districtsLabel = (r.districts || []).join(' ');
      const score = scoreTextMatch(q, [
        client?.full_name,
        typesLabel,
        districtsLabel,
        r.budget_max,
        r.notes,
      ]);
      return score > 0 ? { item: r, score } : null;
    })
    .filter(Boolean)
    .sort((a, b) => b.score - a.score)
    .slice(0, 4)
    .map(({ item: r }) => r);

  const deals = allDeals
    .map(d => {
      const score = scoreTextMatch(q, [d.title, d.notes, d.commission, d.stage]);
      return score > 0 ? { item: d, score } : null;
    })
    .filter(Boolean)
    .sort((a, b) => b.score - a.score)
    .slice(0, 4)
    .map(({ item: d }) => d);

  const matches = allMatches
    .map(m => {
      const prop = allProperties.find(p => p.id === m.property_id);
      if (!prop || hasPassedDealStage(prop, allDeals)) return null;
      const req = allRequests.find(r => r.id === m.request_id);
      if (!req || req.status !== 'active') return null;
      if (!isDealTypeCompatible(prop, req)) return null;
      if ((m.score || 0) <= 70) return null;
      const client = allClients.find(c => c.id === m.client_id || c.id === req.client_id);
      const score = scoreTextMatch(q, [prop.address, client?.full_name, prop.city, m.status]);
      return score > 0 ? { item: m, score: score + (m.score || 0) * 0.1 } : null;
    })
    .filter(Boolean)
    .sort((a, b) => b.score - a.score)
    .slice(0, 3)
    .map(({ item: m }) => m);

  const crossServices = allCrossServices
    .map(cs => {
      const client = cs.client_id ? allClients.find(c => c.id === cs.client_id) : null;
      const searchText = buildCrossServiceSearchText(cs, client);
      const score = scoreTextMatch(q, [searchText, cs.client_name, cs.address]);
      return score > 0 ? { item: cs, score } : null;
    })
    .filter(Boolean)
    .sort((a, b) => b.score - a.score)
    .slice(0, 4)
    .map(({ item: cs }) => cs);

  return { properties, clients, requests, deals, matches, crossServices };
}

export function formatPropertySubtitle(p) {
  return [
    p.rooms ? `${p.rooms}-комн.` : null,
    p.area_total || p.area ? `${p.area_total || p.area} м²` : null,
    p.price ? `${formatNumber(p.price)} ₽` : null,
  ]
    .filter(Boolean)
    .join(' · ');
}

export function formatRequestSubtitle(r, clients = []) {
  const client = clients.find(c => c.id === r.client_id);
  return [
    client?.full_name || null,
    r.budget_max ? `до ${formatNumber(r.budget_max)} ₽` : null,
    r.districts?.length ? r.districts.slice(0, 2).join(', ') : null,
  ]
    .filter(Boolean)
    .join(' · ');
}

export function formatCrossServiceMeta(cs) {
  const tpl = getCrossServiceTemplate(cs.service_type);
  const st = getCrossServiceStatusMeta(cs.status);
  return {
    title: `${tpl.shortTitle} - ${cs.client_name || 'Без имени'}`,
    subtitle: `${st.label}${cs.client_phone ? ` · ${formatPhone(cs.client_phone)}` : ''}`,
  };
}
