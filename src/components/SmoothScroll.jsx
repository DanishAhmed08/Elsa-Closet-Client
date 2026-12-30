import React, { useEffect } from 'react';
import { useLocation } from 'react-router-dom';
import Lenis from 'lenis';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import 'lenis/dist/lenis.css';

import { initAwwwardsAnimations } from '../utils/animations';

gsap.registerPlugin(ScrollTrigger);

export default function SmoothScroll({ children }) {
  const location = useLocation();
  const isAdminRoute =
    location.pathname === '/admin' || location.pathname.startsWith('/admin/');

  useEffect(() => {
    // Keep Admin internal scroll panes native & zero-latency
    if (isAdminRoute) {
      window.lenis = null;
      return undefined;
    }

    // Snappy, responsive Lenis smooth scroll (silky yet zero sluggish drag)
    const lenis = new Lenis({
      duration: 0.72,
      easing: (t) => 1 - Math.pow(1 - t, 3),
      smoothWheel: true,
      wheelMultiplier: 1.15,
      touchMultiplier: 1.5,
      infinite: false,
    });

    window.lenis = lenis;

    lenis.on('scroll', ScrollTrigger.update);

    const tickerUpdate = (time) => {
      lenis.raf(time * 1000);
    };

    gsap.ticker.add(tickerUpdate);
    gsap.ticker.lagSmoothing(0);

    return () => {
      gsap.ticker.remove(tickerUpdate);
      lenis.destroy();
      window.lenis = null;
    };
  }, [isAdminRoute]);

  // On Mount & Route Change: Instant scroll-to-top + immediate GSAP initialization (0ms wait)
  useEffect(() => {
    if (window.lenis) {
      window.lenis.scrollTo(0, { immediate: true });
    } else {
      window.scrollTo(0, 0);
    }

    let revertAnimations = null;
    let rafId = null;
    let observer = null;
    let resizeObserver = null;
    let resizeDebounce = null;
    let fallbackTimer = null;

    const runAnimations = () => {
      if (typeof revertAnimations === 'function') {
        revertAnimations();
      }
      revertAnimations = initAwwwardsAnimations(location.pathname);
      ScrollTrigger.refresh();
    };

    // Keep ScrollTrigger positions accurate whenever async products/images resize page height
    if (typeof ResizeObserver !== 'undefined' && document.body) {
      resizeObserver = new ResizeObserver(() => {
        if (resizeDebounce) clearTimeout(resizeDebounce);
        resizeDebounce = setTimeout(() => {
          ScrollTrigger.refresh();
        }, 120);
      });
      resizeObserver.observe(document.body);
    }

    // Wait 1 animation frame so React's committed DOM is painted, then animate immediately
    rafId = requestAnimationFrame(() => {
      const hasLazyFallbackOnly = document.querySelector('[data-route-fallback="true"]');
      if (!hasLazyFallbackOnly) {
        runAnimations();
      } else {
        // Lazy chunk is still resolving: fire GSAP the exact frame it finishes mounting
        observer = new MutationObserver(() => {
          if (!document.querySelector('[data-route-fallback="true"]')) {
            observer.disconnect();
            observer = null;
            requestAnimationFrame(runAnimations);
          }
        });
        observer.observe(document.body, { childList: true, subtree: true });
        fallbackTimer = setTimeout(() => {
          if (observer) {
            observer.disconnect();
            observer = null;
          }
          runAnimations();
        }, 450);
      }
    });

    return () => {
      if (rafId) cancelAnimationFrame(rafId);
      if (fallbackTimer) clearTimeout(fallbackTimer);
      if (resizeDebounce) clearTimeout(resizeDebounce);
      if (observer) observer.disconnect();
      if (resizeObserver) resizeObserver.disconnect();
      if (typeof revertAnimations === 'function') {
        revertAnimations();
      }
    };
  }, [location.pathname]);

  return <>{children}</>;
}
