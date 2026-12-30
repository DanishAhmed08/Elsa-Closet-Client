import { useEffect, useRef } from 'react';
import { useLocation } from 'react-router-dom';
import { useSelector } from 'react-redux';
import { apiUrl } from '../config/api';

// Generate or retrieve persistent visitor ID
const getVisitorId = () => {
  let id = localStorage.getItem('boutique_visitor_id');
  if (!id) {
    id = 'vis_' + Math.random().toString(36).substring(2, 11) + Date.now().toString(36);
    localStorage.setItem('boutique_visitor_id', id);
  }
  return id;
};

// Detect detailed device, OS, and hardware model from real browser signals
const detectDeviceInfo = () => {
  const ua = navigator.userAgent || '';
  let type = 'Desktop';
  let model = 'Windows PC';
  let os = 'Windows 11';
  let browser = 'Chrome';

  const isTablet = /(ipad|tablet|(android(?!.*mobile))|(windows(?!.*phone)(.*touch)))/i.test(ua);

  if (isTablet) {
    type = 'Tablet';
    model = /iPad/i.test(ua) ? 'Apple iPad' : 'Android Tablet';
    os = /iPad/i.test(ua) ? 'iPadOS' : 'Android';
  } else if (/iPhone/i.test(ua)) {
    type = 'Mobile';
    const match = ua.match(/OS (\d+[_\d]*)/);
    const iosVer = match ? match[1].replace(/_/g, '.') : '';
    model = iosVer ? `iPhone (iOS ${iosVer})` : 'Apple iPhone';
    os = iosVer ? `iOS ${iosVer}` : 'iOS';
  } else if (/Android/i.test(ua)) {
    type = 'Mobile';
    const modelMatch = ua.match(/Android [^;]+;\s*([^)]+)\)/);
    const hw = modelMatch ? modelMatch[1].replace(/\s*Build\/.*/i, '').trim() : 'Android Phone';
    model = hw;
    const verMatch = ua.match(/Android (\d+(\.\d+)?)/);
    os = verMatch ? `Android ${verMatch[1]}` : 'Android';
  } else if (/Macintosh|Mac OS X/i.test(ua)) {
    type = 'Laptop';
    model = 'MacBook (macOS)';
    os = 'macOS';
  } else if (/Windows NT/i.test(ua)) {
    const isLaptopScreen = window.screen.width <= 1600;
    type = isLaptopScreen ? 'Laptop' : 'Desktop';
    os = /Windows NT 10\.0/i.test(ua) ? 'Windows 11' : 'Windows';
    model = isLaptopScreen ? `Laptop (${os})` : `Desktop PC (${os})`;
  } else if (/Linux/i.test(ua)) {
    type = 'Desktop';
    model = 'Linux PC';
    os = 'Linux';
  }

  // Parse exact browser and major version number
  const edgMatch = ua.match(/Edg\/(\d+)/);
  const chromeMatch = ua.match(/Chrome\/(\d+)/);
  const safMatch = ua.match(/Version\/(\d+)/);
  const ffMatch = ua.match(/Firefox\/(\d+)/);

  if (edgMatch) {
    browser = `Edge ${edgMatch[1]}`;
  } else if (chromeMatch) {
    browser = `Chrome ${chromeMatch[1]}`;
  } else if (/Safari\//i.test(ua) && safMatch) {
    browser = `Safari ${safMatch[1]}`;
  } else if (ffMatch) {
    browser = `Firefox ${ffMatch[1]}`;
  }

  return { type, model, os, browser };
};

// Infer approximate city/country from browser timezone
const detectLocationHint = () => {
  try {
    const tz = Intl.DateTimeFormat().resolvedOptions().timeZone || '';
    if (tz.includes('/')) {
      const parts = tz.split('/');
      const rawCity = parts[parts.length - 1].replace(/_/g, ' ');
      const countryMap = {
        Karachi: 'Pakistan',
        Lahore: 'Pakistan',
        Islamabad: 'Pakistan',
        Kolkata: 'India',
        Delhi: 'India',
        Mumbai: 'India',
        Dubai: 'UAE',
        Riyadh: 'Saudi Arabia',
        London: 'UK',
        'New York': 'USA',
        Chicago: 'USA',
        'Los Angeles': 'USA',
        Toronto: 'Canada',
        Sydney: 'Australia'
      };
      const country = countryMap[rawCity] || (parts[0] === 'Asia' ? 'Pakistan' : parts[0] === 'America' ? 'USA' : parts[0]);
      return { city: rawCity, country };
    }
  } catch {
    // ignore
  }
  return { city: 'Local / Direct', country: '' };
};

const sendTrackPayload = (payload) => {
  try {
    if (navigator.sendBeacon && payload.action === 'unload') {
      const blob = new Blob([JSON.stringify(payload)], { type: 'application/json' });
      navigator.sendBeacon(apiUrl('/api/track/activity'), blob);
      return;
    }
    fetch(apiUrl('/api/track/activity'), {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
      keepalive: true
    }).catch(() => {});
  } catch {
    // silently catch network disconnects
  }
};

export const useActivityTracker = () => {
  const location = useLocation();
  const { user } = useSelector((state) => state.auth);
  const pageEnterTimeRef = useRef(Date.now());
  const prevPathRef = useRef(null);
  const lastTrackedRef = useRef({ path: null, userId: null, time: 0 });

  useEffect(() => {
    // 1. Do NOT track internal portal routes or authenticated admin accounts
    if (location.pathname.startsWith('/admin') || (user && user.role === 'admin')) {
      return;
    }

    const now = Date.now();
    // Guard against rapid duplicate tracking calls within 1.5s on the same route & user
    if (
      lastTrackedRef.current.path === location.pathname &&
      lastTrackedRef.current.userId === (user?._id || null) &&
      (now - lastTrackedRef.current.time) < 1500
    ) {
      return;
    }

    lastTrackedRef.current = {
      path: location.pathname,
      userId: user?._id || null,
      time: now
    };

    const elapsedSeconds = prevPathRef.current
      ? Math.round((now - pageEnterTimeRef.current) / 1000)
      : 0;

    const visitorId = getVisitorId();
    const deviceInfo = detectDeviceInfo();
    const locationHint = detectLocationHint();

    sendTrackPayload({
      visitorId,
      userId: user?._id || null,
      path: location.pathname,
      prevPath: prevPathRef.current,
      durationSeconds: elapsedSeconds,
      action: `Viewed ${location.pathname === '/' ? 'Home page' : location.pathname}`,
      device: deviceInfo,
      locationHint
    });

    pageEnterTimeRef.current = now;
    prevPathRef.current = location.pathname;

    // 3. Lightweight heartbeat (every 35s) only while tab is actively visible to save CPU & network
    const interval = setInterval(() => {
      if (document.visibilityState !== 'visible') return;

      const hbNow = Date.now();
      const delta = Math.round((hbNow - pageEnterTimeRef.current) / 1000);
      if (delta >= 5) {
        pageEnterTimeRef.current = hbNow;
        sendTrackPayload({
          visitorId,
          userId: user?._id || null,
          path: location.pathname,
          prevPath: location.pathname,
          durationSeconds: delta,
          action: 'heartbeat',
          device: deviceInfo,
          locationHint
        });
      }
    }, 35000);

    // 4. Save final seconds when tab is closed or navigated away
    const handleUnload = () => {
      const unloadNow = Date.now();
      const delta = Math.round((unloadNow - pageEnterTimeRef.current) / 1000);
      if (delta > 2) {
        sendTrackPayload({
          visitorId,
          userId: user?._id || null,
          path: location.pathname,
          prevPath: location.pathname,
          durationSeconds: delta,
          action: 'unload',
          device: deviceInfo,
          locationHint
        });
      }
    };

    window.addEventListener('beforeunload', handleUnload);

    return () => {
      clearInterval(interval);
      window.removeEventListener('beforeunload', handleUnload);
    };
  }, [location.pathname, user]);
};

export default useActivityTracker;
