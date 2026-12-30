import { apiUrl } from '../config/api';
// Lightweight stale-while-revalidate memory cache + in-flight request deduplication
// Eliminates redundant fetches & loading flashes when navigating between pages

const cacheStore = new Map();
const inFlightStore = new Map();

export const getCachedJson = (url) => {
  const entry = cacheStore.get(url);
  return entry ? entry.data : null;
};

export const invalidateCachedJson = (urlPrefix) => {
  if (!urlPrefix) {
    cacheStore.clear();
    return;
  }
  for (const key of cacheStore.keys()) {
    if (key.startsWith(urlPrefix)) {
      cacheStore.delete(key);
    }
  }
};

/**
 * Fetches JSON with in-flight deduplication and short TTL caching.
 * - If fresh cache exists (within ttlMs) and !force, resolves immediately.
 * - If identical request is already in flight, reuses the same Promise.
 */
export const fastFetchJson = async (url, { ttlMs = 15000, force = false } = {}) => {
  const now = Date.now();
  const cached = cacheStore.get(url);

  if (!force && cached && now - cached.at < ttlMs) {
    return cached.data;
  }

  if (!force && inFlightStore.has(url)) {
    return inFlightStore.get(url);
  }

  const promise = fetch(url)
    .then((res) => (res.ok ? res.json() : null))
    .then((data) => {
      if (data) {
        cacheStore.set(url, { data, at: Date.now() });
      }
      return data;
    })
    .finally(() => {
      inFlightStore.delete(url);
    });

  inFlightStore.set(url, promise);
  return promise;
};

// Automatically bust relevant caches when admin or storefront updates live data
if (typeof window !== 'undefined') {
  window.addEventListener('shop-pages-updated', () =>
    invalidateCachedJson(apiUrl('/api/shop-pages'))
  );
  window.addEventListener('sale-campaign-updated', () =>
    invalidateCachedJson(apiUrl('/api/sale'))
  );
  window.addEventListener('home-content-updated', () =>
    invalidateCachedJson(apiUrl('/api/home-content'))
  );
  window.addEventListener('products-updated', () =>
    invalidateCachedJson(apiUrl('/api/products'))
  );
}
