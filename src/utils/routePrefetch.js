// Memoized route chunk loaders so every page can be prefetched on hover/idle
// Result: 0ms instant navigation when clicking any Navbar, Footer, or CTA button

export const routeLoaders = {
  signUp: () => import('../pages/SignUp'),
  verify: () => import('../pages/Verify'),
  login: () => import('../pages/Login'),
  resetPassword: () => import('../pages/ResetPassword'),
  shop: () => import('../pages/Shop'),
  about: () => import('../pages/About'),
  terms: () => import('../pages/TermsAndConditions'),
  privacy: () => import('../pages/PrivacyPolicy'),
  exchange: () => import('../pages/ExchangePolicy'),
  shipping: () => import('../pages/ShippingDeliveryPolicy'),
  faqs: () => import('../pages/FAQs'),
  contact: () => import('../pages/Contact'),
  trackOrder: () => import('../pages/TrackOrder'),
  productDetails: () => import('../pages/ProductDetails'),
  checkout: () => import('../pages/Checkout'),
};

const prefetched = new Set();

const resolveKeyFromPath = (path = '') => {
  const clean = String(path).split('?')[0].split('#')[0].toLowerCase();
  if (clean === '/unstitched' || clean.startsWith('/shop')) return 'shop';
  if (clean === '/about') return 'about';
  if (clean === '/contact') return 'contact';
  if (clean === '/track-order') return 'trackOrder';
  if (clean === '/faqs') return 'faqs';
  if (clean === '/checkout') return 'checkout';
  if (clean.startsWith('/product/')) return 'productDetails';
  if (clean === '/terms-and-conditions') return 'terms';
  if (clean === '/privacy-policy') return 'privacy';
  if (clean === '/exchange-policy' || clean === '/refund-return-policy') return 'exchange';
  if (clean === '/shipping-delivery-policy') return 'shipping';
  if (clean === '/login') return 'login';
  if (clean === '/signup') return 'signUp';
  return null;
};

export const prefetchRoute = (pathOrKey) => {
  const key = routeLoaders[pathOrKey] ? pathOrKey : resolveKeyFromPath(pathOrKey);
  if (!key || prefetched.has(key)) return;
  prefetched.add(key);
  routeLoaders[key]().catch(() => {
    prefetched.delete(key);
  });
};

// Warm up high-traffic storefront routes during browser idle time after initial paint
export const warmUpCoreRoutes = () => {
  const keys = ['shop', 'about', 'contact', 'productDetails', 'faqs'];
  const run = () => {
    keys.forEach((k) => prefetchRoute(k));
  };

  if (typeof window === 'undefined') return;
  if ('requestIdleCallback' in window) {
    window.requestIdleCallback(run, { timeout: 1500 });
  } else {
    setTimeout(run, 600);
  }
};
