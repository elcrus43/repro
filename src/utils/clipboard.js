/**
 * Надёжное копирование текста в буфер обмена.
 * Использует синхронный execCommand('copy') до потери пользовательского жеста
 * и параллельно navigator.clipboard.writeText.
 */
export async function copyTextReliable(text) {
  const value = String(text ?? '');
  if (!value) return false;

  let execOk = false;
  if (typeof document !== 'undefined') {
    try {
      const ta = document.createElement('textarea');
      ta.value = value;
      ta.setAttribute('readonly', '');
      ta.style.position = 'fixed';
      ta.style.left = '-9999px';
      ta.style.top = '0';
      ta.style.fontSize = '16px';
      document.body.appendChild(ta);
      ta.focus();
      ta.select();
      ta.setSelectionRange(0, value.length);
      execOk = document.execCommand('copy');
      document.body.removeChild(ta);
    } catch {
      execOk = false;
    }
  }

  if (typeof navigator !== 'undefined' && navigator.clipboard?.writeText) {
    try {
      await navigator.clipboard.writeText(value);
      return true;
    } catch {
      return execOk;
    }
  }

  return execOk;
}
