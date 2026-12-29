import { getToken } from './neon';

/**
 * Запускает фоновую синхронизацию объектов на yelchugin.ru.
 * Задержка нужна, чтобы UPDATE_PROPERTY/ADD_PROPERTY успел записаться в Neon DB.
 */
export function triggerSiteSync(delayMs = 900) {
  setTimeout(() => {
    const tok = getToken();
    if (!tok) return;
    fetch('/api/site-sync?action=trigger', {
      method: 'POST',
      headers: { Authorization: `Bearer ${tok}` },
    }).catch(() => {});
  }, delayMs);
}
