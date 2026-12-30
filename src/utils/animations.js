import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);

const ABOVE_FOLD_SELECTORS = [
  // Home
  '.hero-content > *',
  '.hero-metrics .metric-card',
  // Shop & New Arrival
  '.shop-hero-content > *',
  '.shop-topbar',
  // About
  '.about-hero-content > *',
  '.about-hero-image-wrap',
  // Product Details
  '.pd-gallery-col',
  '.pd-info-col > *',
  // Contact
  '.ct-info-col > *',
  '.ct-form-card',
  // Policy & FAQ pages (Terms, Privacy, Exchange, Shipping, FAQs)
  '.tc-back-btn',
  '.tc-title',
  '.tc-intro',
  // Checkout
  '.checkout-header',
  '.checkout-left > *',
  '.checkout-right',
  // 404
  '.nf-card > *',
].join(', ');

const HEADING_SELECTORS = [
  '.philosophy-title',
  '.shop-hero-title',
  '.about-serif-title',
  '.pd-serif-title',
  '.pd-related-title',
  '.section-heading',
  '.tc-heading',
  '.collections-title',
  '.testimonials-heading',
  '.insta-heading',
].join(', ');

const GRID_SELECTORS = [
  '.pd-related-grid',
  '.philosophy-grid',
  '.about-values-grid',
  '.ct-highlights',
  '.insta-grid',
  '.collections-stats-row',
].join(', ');

const SECTION_REVEAL_SELECTORS = [
  '.tc-section',
  '.faq-section',
  '.about-story-section',
  '.about-mission-section',
  '.about-stats-banner',
  '.about-final-cta-section',
  '.tc-closing',
].join(', ');

const IMAGE_REVEAL_SELECTORS = [
  '.philosophy-img',
  '.pd-main-img-wrap',
  '.about-story-img-arch',
  '.about-story-img-rect',
  '.about-mission-img',
].join(', ');

const PARALLAX_SELECTORS = [
  '.shop-editorial-banner',
  '.shop-hero-banner',
  '.about-hero-section',
].join(', ');

const MAGNETIC_SELECTORS = [
  '.btn-primary',
  '.btn-rose-pill',
  '.btn-black-pill',
  '.shop-add-to-cart-btn',
  '.pd-btn-add-cart',
  '.delivery-order-btn',
  '.talk-btn',
  '.ct-submit-btn',
].join(', ');

/**
 * Initializes fast, GPU-accelerated GSAP entrance & scroll animations across EVERY page.
 * Returns a cleanup function that reverts tweens, triggers, and event listeners cleanly.
 */
export function initAwwwardsAnimations(pathname = '') {
  // Respect OS reduced-motion preference
  if (
    typeof window !== 'undefined' &&
    window.matchMedia &&
    window.matchMedia('(prefers-reduced-motion: reduce)').matches
  ) {
    return () => {};
  }

  // Auth pages manage their own dedicated GSAP timeline (useAuthPageAnimation)
  const isAuthPage =
    pathname === '/login' ||
    pathname === '/signup' ||
    pathname === '/verify' ||
    pathname.startsWith('/reset-password') ||
    pathname.endsWith('/login');

  if (isAuthPage) {
    return () => {};
  }

  // Clear existing page ScrollTriggers without touching ProductDetails reviews marquee
  ScrollTrigger.getAll().forEach((st) => {
    if (st.vars.id !== 'reviews-marquee') {
      st.kill();
    }
  });

  const cleanups = [];

  const ctx = gsap.context(() => {
    const vh = window.innerHeight || 900;

    // ── 0. Admin Dashboard: Fast subtle entrance without ScrollTrigger overhead ──
    if (pathname === '/admin' || pathname.startsWith('/admin/')) {
      const adminTargets = document.querySelectorAll(
        '.admin-main-content > *, .anot-kpi-grid > *, .anot-toolbar-card, .anot-feed-card'
      );
      if (adminTargets.length > 0) {
        gsap.fromTo(
          adminTargets,
          { opacity: 0, y: 10 },
          {
            opacity: 1,
            y: 0,
            duration: 0.32,
            stagger: 0.03,
            ease: 'power2.out',
            force3D: true,
            clearProps: 'opacity,transform',
          }
        );
      }
      return;
    }

    // ── 1. Instant Above-the-Fold Page Entrance (Every Storefront & Policy Page) ──
    const aboveFoldCandidates = Array.from(document.querySelectorAll(ABOVE_FOLD_SELECTORS)).filter(
      (el) => {
        const rect = el.getBoundingClientRect();
        return rect.height > 0 && rect.top < vh * 1.05 && rect.bottom > 0;
      }
    );

    if (aboveFoldCandidates.length > 0) {
      gsap.fromTo(
        aboveFoldCandidates,
        { opacity: 0, y: 14 },
        {
          opacity: 1,
          y: 0,
          duration: 0.42,
          stagger: 0.035,
          ease: 'power3.out',
          force3D: true,
          clearProps: 'opacity,transform',
        }
      );
    }

    // ── 2. Below-the-Fold Editorial Headings Reveal ──────────────────────────────
    const headings = document.querySelectorAll(HEADING_SELECTORS);
    headings.forEach((heading) => {
      gsap.set(heading, { clearProps: 'opacity,transform' });
      const rect = heading.getBoundingClientRect();
      if (rect.top <= vh * 0.94) return;

      gsap.fromTo(
        heading,
        { opacity: 0, y: 20 },
        {
          opacity: 1,
          y: 0,
          duration: 0.48,
          ease: 'power3.out',
          force3D: true,
          clearProps: 'opacity,transform',
          scrollTrigger: {
            trigger: heading,
            start: 'top 95%',
            once: true,
          },
        }
      );
    });

    // ── 3. Section Block Reveals (Policies, FAQs, About, Footer) ────────────────
    const sections = document.querySelectorAll(SECTION_REVEAL_SELECTORS);
    sections.forEach((sec) => {
      gsap.set(sec, { clearProps: 'opacity,transform' });
      const rect = sec.getBoundingClientRect();
      if (rect.top <= vh * 0.94) {
        // Animate visible first policy/FAQ section gently on load
        if (sec.matches('.tc-section, .faq-section')) {
          gsap.fromTo(
            sec,
            { opacity: 0, y: 12 },
            {
              opacity: 1,
              y: 0,
              duration: 0.38,
              delay: 0.06,
              ease: 'power2.out',
              force3D: true,
              clearProps: 'opacity,transform',
            }
          );
        }
        return;
      }

      gsap.fromTo(
        sec,
        { opacity: 0, y: 18 },
        {
          opacity: 1,
          y: 0,
          duration: 0.45,
          ease: 'power2.out',
          force3D: true,
          clearProps: 'opacity,transform',
          scrollTrigger: {
            trigger: sec,
            start: 'top 95%',
            once: true,
          },
        }
      );
    });

    // ── 4. Card Grids Crisp Stagger Reveal ──────────────────────────────────────
    const gridContainers = document.querySelectorAll(GRID_SELECTORS);
    gridContainers.forEach((grid) => {
      const cards = Array.from(grid.children);
      if (cards.length === 0) return;

      gsap.set(cards, { clearProps: 'opacity,transform' });
      const rect = grid.getBoundingClientRect();
      if (rect.top <= vh * 0.94) {
        gsap.fromTo(
          cards,
          { opacity: 0, y: 14 },
          {
            opacity: 1,
            y: 0,
            duration: 0.4,
            stagger: 0.035,
            ease: 'power2.out',
            force3D: true,
            clearProps: 'opacity,transform',
          }
        );
        return;
      }

      gsap.fromTo(
        cards,
        { opacity: 0, y: 20, scale: 0.985 },
        {
          opacity: 1,
          y: 0,
          scale: 1,
          duration: 0.46,
          stagger: 0.04,
          ease: 'power2.out',
          force3D: true,
          clearProps: 'opacity,transform',
          scrollTrigger: {
            trigger: grid,
            start: 'top 94%',
            once: true,
          },
        }
      );
    });

    // ── 5. Subtle Parallax on Editorial Banners (Desktop only for max FPS) ──────
    if (window.innerWidth >= 768) {
      const parallaxBanners = document.querySelectorAll(PARALLAX_SELECTORS);
      parallaxBanners.forEach((banner) => {
        const img = banner.querySelector('img') || banner;
        gsap.fromTo(
          img,
          { yPercent: -3, scale: 1.03 },
          {
            yPercent: 3,
            scale: 1.0,
            ease: 'none',
            force3D: true,
            scrollTrigger: {
              trigger: banner,
              start: 'top bottom',
              end: 'bottom top',
              scrub: 0.6,
            },
          }
        );
      });
    }

    // ── 6. Below-the-Fold Image Scale-In ────────────────────────────────────────
    const images = document.querySelectorAll(IMAGE_REVEAL_SELECTORS);
    images.forEach((imgWrap) => {
      const rect = imgWrap.getBoundingClientRect();
      if (rect.top <= vh * 0.94) return;

      gsap.fromTo(
        imgWrap,
        { opacity: 0.55, scale: 0.97 },
        {
          opacity: 1,
          scale: 1,
          duration: 0.48,
          ease: 'power2.out',
          force3D: true,
          clearProps: 'opacity,transform',
          scrollTrigger: {
            trigger: imgWrap,
            start: 'top 95%',
            once: true,
          },
        }
      );
    });

    // ── 7. Zero-Allocation Magnetic Physics on Primary Buttons (Desktop Pointer) ─
    const isFinePointer = window.matchMedia && window.matchMedia('(pointer: fine)').matches;
    if (isFinePointer) {
      const magneticElements = document.querySelectorAll(MAGNETIC_SELECTORS);
      magneticElements.forEach((btn) => {
        const quickX = gsap.quickTo(btn, 'x', { duration: 0.18, ease: 'power2.out', force3D: true });
        const quickY = gsap.quickTo(btn, 'y', { duration: 0.18, ease: 'power2.out', force3D: true });

        const onMouseMove = (e) => {
          const rect = btn.getBoundingClientRect();
          const x = e.clientX - (rect.left + rect.width / 2);
          const y = e.clientY - (rect.top + rect.height / 2);
          quickX(x * 0.14);
          quickY(y * 0.14);
        };

        const onMouseLeave = () => {
          quickX(0);
          quickY(0);
        };

        btn.addEventListener('mousemove', onMouseMove, { passive: true });
        btn.addEventListener('mouseleave', onMouseLeave, { passive: true });
        cleanups.push(() => {
          btn.removeEventListener('mousemove', onMouseMove);
          btn.removeEventListener('mouseleave', onMouseLeave);
          gsap.set(btn, { clearProps: 'x,y' });
        });
      });
    }
  });

  return () => {
    cleanups.forEach((fn) => fn());
    ctx.revert();
  };
}
