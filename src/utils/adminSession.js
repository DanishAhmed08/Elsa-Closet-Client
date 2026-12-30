/**
 * In-memory Admin Session & CSRF helper.
 * Admin sessions use HttpOnly cookies (ec_admin_session) — NEVER stored in localStorage.
 */

let inMemoryCsrfToken = '';

const readCsrfCookie = () => {
  if (typeof document === 'undefined') return '';
  const match = document.cookie.match(/(?:^|;\s*)ec_admin_csrf=([^;]+)/);
  return match ? decodeURIComponent(match[1]) : '';
};

export const setAdminCsrfToken = (token = '') => {
  inMemoryCsrfToken = String(token || '').trim();
};

export const getAdminCsrfToken = () => inMemoryCsrfToken || readCsrfCookie();

export const clearAdminCsrfToken = () => {
  inMemoryCsrfToken = '';
};

export const buildAdminRequestInit = (init = {}) => {
  const method = String(init?.method || 'GET').toUpperCase();
  const nextHeaders = new Headers(init?.headers || {});
  // Never leak customer Bearer token into admin API calls
  nextHeaders.delete('Authorization');
  if (!['GET', 'HEAD', 'OPTIONS'].includes(method)) {
    const csrf = getAdminCsrfToken();
    if (csrf) {
      nextHeaders.set('X-CSRF-Token', csrf);
    }
  }
  return {
    ...init,
    credentials: 'include',
    headers: nextHeaders
  };
};

export const notifyAdminReauthRequired = (message) => {
  if (typeof window !== 'undefined') {
    window.dispatchEvent(
      new CustomEvent('admin-reauth-required', {
        detail: { message: message || 'Please confirm your password and authenticator code to continue.' }
      })
    );
  }
};
