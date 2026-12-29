/* eslint-disable react-refresh/only-export-components */
/**
 * AppContext.jsx
 *
 * Тонкий провайдер:
 *  1. Держит state (useReducer)
 *  2. Загружает данные при старте (Neon auth)
 *  3. Пробрасывает dbDispatch из useDbDispatch
 *  4. Экспортирует reloadData для ручного обновления данных
 */

import React, { createContext, useContext, useReducer, useEffect, useCallback, useRef, useMemo } from 'react';
import { reducer, EMPTY_STATE } from './reducer';
import { loadUserData, syncAction } from './dbSync';
import { authService } from '../lib/auth';
import { useDbDispatch } from './useDbDispatch';
import { useToastContext } from '../components/Toast';
import { initCalendarAuth } from '../lib/googleCalendar';
import { neonDb } from '../lib/neon';
import { useCallLogSync } from '../hooks/useCallLogSync';

/* ─── Cache helpers ────────────────────────────────────────────────────────── */
const CACHE_KEY = (userId) => `rm_cache_${userId}`;
const CACHE_TTL = 12 * 60 * 60 * 1000; // 12 часов

const DEMO_IDS = new Set([
  'c1', 'c2', 'c3', 'c4', 'c5', 'c9999999-0000-4000-8000-000000000099',
  'sh1', 't1', 't2', 't3',
  'bb9ece69-0b37-4f7f-8af2-36cba13f28ba', '30620d8f-65f4-4f7d-baa7-879079ac30e8'
]);

function getCachedData(userId) {
  try {
    const raw = localStorage.getItem(CACHE_KEY(userId));
    if (!raw) return null;
    const { ts, data } = JSON.parse(raw);
    if (Date.now() - ts > CACHE_TTL) {
      localStorage.removeItem(CACHE_KEY(userId));
      return null;
    }
    if (data) {
      if (Array.isArray(data.clients)) {
        data.clients = data.clients.filter(c => !DEMO_IDS.has(c.id));
      }
      if (Array.isArray(data.showings)) {
        data.showings = data.showings.filter(s => !DEMO_IDS.has(s.id));
      }
      if (Array.isArray(data.tasks)) {
        data.tasks = data.tasks.filter(t => !DEMO_IDS.has(t.id));
      }
    }
    return data;
  } catch {
    return null;
  }
}

function setCachedData(userId, data) {
  try {
    localStorage.setItem(CACHE_KEY(userId), JSON.stringify({ ts: Date.now(), data }));
  } catch {}
}

function clearCachedData(userId) {
  try {
    localStorage.removeItem(CACHE_KEY(userId));
  } catch {}
}

/* ─── Context ──────────────────────────────────────────────────────────────── */

const GLOBAL_CONTEXT_KEY = '__REALTOR_MATCH_APP_CONTEXT__';
export const AppContext = (typeof window !== 'undefined' && window[GLOBAL_CONTEXT_KEY])
  ? window[GLOBAL_CONTEXT_KEY]
  : createContext(null);

if (typeof window !== 'undefined') {
  window[GLOBAL_CONTEXT_KEY] = AppContext;
}

const ADMIN_EMAIL = 'yelchugin@gmail.com';

/* ─── Provider ─────────────────────────────────────────────────────────────── */

export function AppProvider({ children }) {
  const [state, dispatch] = useReducer(reducer, EMPTY_STATE);
  const { toast } = useToastContext();
  const dbDispatch = useDbDispatch(state, dispatch, toast.error);

  // Сохраняем профиль текущего пользователя для ручной перезагрузки
  const sessionUserRef = useRef(null);

  /* ── loadData: основная загрузка всех таблиц ──────────────────────────── */

  const loadData = useCallback(async (sessionUser, { silent = false, forceRefresh = false } = {}) => {
    if (!sessionUser) return;

    // 1. Показываем кеш мгновенно (если не принудительное обновление)
    const cached = !forceRefresh ? getCachedData(sessionUser.id) : null;
    if (cached && !silent) {
      dispatch({ type: 'SET_ALL', data: cached });
      dispatch({ type: 'SET_LOADING', value: false });
      console.log('[Data Load] Served from cache instantly. showings:', cached.showings?.length);
    } else if (!silent) {
      dispatch({ type: 'SET_LOADING', value: true });
    }

    // 2. Загружаем актуальные данные из Neon
    console.log('[Data Load] Loading tables for role:', sessionUser.role);
    const data = await loadUserData(sessionUser.id, sessionUser.role);

    const allFailed = data.allFailed;

    if (allFailed) {
      console.warn('[Data Load] All queries failed, serving from cache or seed data.', data.error);
      if (!silent && data.error) {
        toast.error('Ошибка загрузки данных: ' + data.error);
      }
      if (!cached) {
        dispatch({ type: 'SET_ALL', data });
      }
      return;
    }

    if (data.error && !silent) {
      console.warn('[Data Load] Partial error:', data.error);
      toast.error('Частичная ошибка загрузки: ' + data.error);
    }

    // ── Reconcile: If local browser has unpushed entities, upload them to Neon ──
    try {
      const localPropsMap = new Map();

      // Check repro_properties
      try {
        const raw = localStorage.getItem('repro_properties');
        if (raw) {
          const list = JSON.parse(raw);
          if (Array.isArray(list)) {
            list.forEach(p => { if (p?.id) localPropsMap.set(p.id, p); });
          }
        }
      } catch {}

      // Check all cached data
      try {
        for (let i = 0; i < localStorage.length; i++) {
          const k = localStorage.key(i);
          if (k && (k.startsWith('rm_cache_') || k.startsWith('reacrm_'))) {
            try {
              const val = JSON.parse(localStorage.getItem(k) || '{}');
              const props = val?.data?.properties || val?.properties;
              if (Array.isArray(props)) {
                props.forEach(p => { if (p?.id) localPropsMap.set(p.id, p); });
              }
            } catch {}
          }
        }
      } catch {}

      const neonPropIds = new Set((data.properties || []).map(p => p.id));
      const unpushedProps = Array.from(localPropsMap.values()).filter(p => p && p.id && !neonPropIds.has(p.id));

      if (unpushedProps.length > 0) {
        console.log(`[Reconcile] Found ${unpushedProps.length} unpushed properties in localStorage. Pushing to Neon DB...`, unpushedProps);
        for (const unpushed of unpushedProps) {
          try {
            const syncProp = { ...unpushed, realtor_id: unpushed.realtor_id || sessionUser.id };
            await syncAction({ type: 'ADD_PROPERTY', property: syncProp }, { currentUser: sessionUser });
            data.properties.push(syncProp);
            neonPropIds.add(syncProp.id);
            console.log(`[Reconcile] Successfully synced local property to Neon: ${syncProp.address || syncProp.id}`);
          } catch (syncErr) {
            console.error('[Reconcile Sync Error]', syncErr);
          }
        }
        toast.success(`✓ Синхронизировано из памяти устройства: ${unpushedProps.length} объект(ов)`);
      }
    } catch (e) {
      console.warn('[Reconcile Properties] Error:', e);
    }

    // 3. Обновляем UI свежими данными и сохраняем в кеш
    console.log('[Data Load] Done. showings:', data.showings?.length, 'properties:', data.properties?.length);
    dispatch({ type: 'SET_ALL', data });
    setCachedData(sessionUser.id, data);

    if (!silent && !cached) {
      const pCnt = data.properties?.length || 0;
      const cCnt = data.clients?.length || 0;
      if (pCnt > 0 || cCnt > 0) {
        toast.success(`Загружено: ${pCnt} объект(ов), ${cCnt} клиент(ов)`);
      }
    }
  }, [toast]);

  /* ── reloadData: вызывается из любого компонента по кнопке ────────────── */

  const reloadData = useCallback(async () => {
    const su = sessionUserRef.current;
    if (!su) { toast.error('Нет активной сессии. Войдите заново.'); return; }
    clearCachedData(su.id); // Очищаем кеш при ручном обновлении
    await loadData(su, { silent: false, forceRefresh: true });
    toast.success('Данные обновлены');
  }, [loadData, toast]);

  /* ── Auth flow ─────────────────────────────────────────────────────────── */

  useEffect(() => {
    let isInitial = true;
    const backend = import.meta.env.VITE_BACKEND || 'neon';
    const isLocalStorage = backend === 'localstorage';

    async function loadProfileAndData(sessionUser) {
      try {
        console.log('[Data Load] Fetching profile for:', sessionUser.id);
        let profile = null;
        let profileErr = null;

        if (isLocalStorage) {
          profile = {
            id: sessionUser.id,
            full_name: 'Локальный пользователь',
            email: 'local@example.com',
            phone: '',
            agency_name: '',
            role: 'admin',
            status: 'approved',
          };
        } else {
          const res = await neonDb.select('profiles', { id: sessionUser.id });
          if (res.error) {
            profileErr = res.error;
          } else {
            profile = res.data?.[0] || null;
          }
        }

        if (profileErr) {
          console.error('[Profile load error]', profileErr);
          const fallback = {
            id: sessionUser.id,
            full_name: sessionUser.full_name || sessionUser.user_metadata?.full_name || sessionUser.user_metadata?.name || 'Пользователь',
            email: sessionUser.email,
            phone: sessionUser.phone ?? sessionUser.user_metadata?.phone ?? '',
            agency_name: sessionUser.agency_name || '',
            inn: sessionUser.inn ?? null,
            passport_details: sessionUser.passport_details || {},
            google_calendar_connected: Boolean(sessionUser.google_calendar_connected ?? sessionUser.google_refresh_token),
            role: sessionUser.role || 'realtor',
            status: sessionUser.status || 'approved',
          };
          dispatch({ type: 'SET_USER', user: fallback });
          sessionUserRef.current = fallback;
          const { data: { session } } = await authService.getSession();
          if (session?.access_token) {
            initCalendarAuth(session.access_token, fallback.google_calendar_connected);
          }
          await loadData(fallback);
          return;
        }

        if (!profile && !isLocalStorage) {
          const isAdmin = sessionUser.email === ADMIN_EMAIL;
          const newProfile = {
            id: sessionUser.id,
            full_name: sessionUser.user_metadata?.full_name || sessionUser.user_metadata?.name || 'Пользователь',
            phone: sessionUser.user_metadata?.phone || '',
            agency_name: '',
            role: isAdmin ? 'admin' : 'realtor',
            status: isAdmin ? 'approved' : 'pending',
          };

          const res = await neonDb.insert('profiles', newProfile);
          const createdProfile = res.data?.[0];
          const createErr = res.error;

          if (createErr) {
            console.error('[Profile creation error]', createErr);
            dispatch({ type: 'SET_LOADING', value: false });
            return;
          }

          if (createdProfile.status === 'pending') {
            await authService.signOut();
            dispatch({ type: 'SET_LOADING', value: false });
            return;
          }

          const enriched = { ...createdProfile, id: sessionUser.id };
          dispatch({ type: 'SET_USER', user: { ...createdProfile, email: sessionUser.email } });
          sessionUserRef.current = enriched;
          await loadData(enriched);
          return;
        }

        if (profile.status === 'pending' || profile.status === 'rejected') {
          await authService.signOut();
          dispatch({ type: 'SET_LOADING', value: false });
          return;
        }

        const enriched = { ...profile, id: sessionUser.id, email: sessionUser.email };
        dispatch({ type: 'SET_USER', user: enriched });
        sessionUserRef.current = enriched;

        try {
          const rawSession = localStorage.getItem('neon_session');
          if (rawSession) {
            const parsed = JSON.parse(rawSession);
            if (parsed?.user) {
              parsed.user = {
                ...parsed.user,
                ...enriched,
                user_metadata: {
                  ...(parsed.user.user_metadata || {}),
                  full_name: enriched.full_name ?? parsed.user.user_metadata?.full_name ?? '',
                  name: enriched.full_name ?? parsed.user.user_metadata?.name ?? '',
                  phone: enriched.phone ?? parsed.user.user_metadata?.phone ?? '',
                },
              };
              localStorage.setItem('neon_session', JSON.stringify(parsed));
            }
          }
        } catch {}

        const { data: { session } } = await authService.getSession();
        if (session?.access_token) {
          initCalendarAuth(session.access_token, !!(profile.google_calendar_connected ?? profile.google_refresh_token));
        }

        await loadData(enriched);
      } catch (err) {
        console.error('[loadProfileAndData] Unexpected error:', err);
        dispatch({ type: 'SET_LOADING', value: false });
      }
    }

    // Глобальный страховочный таймаут вне init() - не может быть заблокирован await внутри init
    const hardTimeout = setTimeout(() => {
      console.warn('[Auth Hard Timeout] Force-stopping loader after 8s.');
      dispatch({ type: 'SET_LOADING', value: false });
    }, 8000);

    async function init() {
      dispatch({ type: 'SET_LOADING', value: true });

      try {
        console.log('[Auth Init] Getting session...');
        const { data: { session }, error: sessionErr } = await authService.getSession();

        if (sessionErr) console.error('[Auth Init] Session error:', sessionErr);

        if (session?.user) {
          console.log('[Auth Init] User found:', session.user.id);
          const hasGcal = session.user?.google_calendar_connected ?? session.user?.google_refresh_token;
          if (session.access_token) initCalendarAuth(session.access_token, hasGcal !== undefined ? Boolean(hasGcal) : undefined);
          await loadProfileAndData(session.user);
        } else {
          console.log('[Auth Init] No session found, showing login page');
          dispatch({ type: 'SET_LOADING', value: false });
        }
      } catch (err) {
        console.error('[Auth Init] Unexpected error:', err);
        dispatch({ type: 'SET_LOADING', value: false });
      } finally {
        clearTimeout(hardTimeout);
        isInitial = false;
      }
    }

    init();

    const { data: { subscription } } = authService.onAuthStateChange(async (event, session) => {
      if (event === 'SIGNED_OUT') {
        sessionUserRef.current = null;
        dispatch({ type: 'LOGOUT' });
      } else if ((event === 'SIGNED_IN' || event === 'TOKEN_REFRESHED') && session?.user) {
        const hasGcal = sessionUserRef.current?.google_calendar_connected ?? session.user?.google_calendar_connected ?? session.user?.google_refresh_token;
        if (session.access_token) initCalendarAuth(session.access_token, hasGcal !== undefined ? Boolean(hasGcal) : undefined);
        if (!isInitial) await loadProfileAndData(session.user);
      }
    });

    return () => {
      clearTimeout(hardTimeout);
      subscription.unsubscribe();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const contextValue = useMemo(() => ({
    state,
    dispatch: dbDispatch,
    reloadData
  }), [state, dbDispatch, reloadData]);

  if (typeof window !== 'undefined') {
    window.__REALTOR_MATCH_APP_CONTEXT_VALUE__ = contextValue;
  }

  return (
    <AppContext.Provider value={contextValue}>
      <CallLogSyncBridge />
      {children}
    </AppContext.Provider>
  );
}

/**
 * CallLogSyncBridge - компонент, живущий внутри AppContext.Provider.
 * Вызывает useCallLogSync(), который использует useApp().
 * Рендерит null - нужен только для side-effects.
 */
function CallLogSyncBridge() {
  useCallLogSync();
  return null;
}

/* ─── Hook ─────────────────────────────────────────────────────────────────── */

export function useApp() {
  const ctx = useContext(AppContext);
  if (!ctx) {
    if (typeof window !== 'undefined' && window.__REALTOR_MATCH_APP_CONTEXT_VALUE__) {
      return window.__REALTOR_MATCH_APP_CONTEXT_VALUE__;
    }
    throw new Error('useApp must be used inside <AppProvider>');
  }
  return ctx;
}
