/**
 * Centralized API base URL configuration for Elsa Closet (elsacloset.com).
 * - Local development (`vite`): defaults to `http://localhost:5000`.
 * - Production builds (`vite build`):
 *   - Uses `VITE_API_BASE_URL` when explicitly set.
 *   - Uses same-origin relative `/api/...` (`''`) when running on `elsacloset.com`
 *     or any subdomain (`www.elsacloset.com`, `admin.elsacloset.com`) so cookies
 *     and requests stay same-origin with zero CORS preflight issues.
 *   - Falls back to `https://elsacloset.com` if served from another host.
 */

export const PRODUCTION_DOMAIN_ORIGIN = 'https://elsacloset.com';

const rawEnvBase =
  typeof import.meta !== 'undefined' && import.meta.env?.VITE_API_BASE_URL
    ? String(import.meta.env.VITE_API_BASE_URL).trim().replace(/\/+$/, '')
    : '';

const isDev = Boolean(typeof import.meta !== 'undefined' && import.meta.env?.DEV);

const resolveProductionBase = () => {
  if (rawEnvBase) return rawEnvBase;
  if (typeof window !== 'undefined' && window.location?.hostname) {
    const host = window.location.hostname.toLowerCase();
    if (host === 'elsacloset.com' || host.endsWith('.elsacloset.com')) {
      return '';
    }
  }
  return PRODUCTION_DOMAIN_ORIGIN;
};

export const API_BASE_URL = isDev
  ? rawEnvBase || 'http://localhost:5000'
  : resolveProductionBase();

export const apiUrl = (path = '') => {
  const normalized = String(path || '').startsWith('/') ? String(path) : `/${path}`;
  return `${API_BASE_URL}${normalized}`;
};
