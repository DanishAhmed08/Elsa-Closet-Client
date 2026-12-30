import { useEffect } from 'react';
import gsap from 'gsap';

/**
 * Custom hook for Awwwards-tier luxury cinematic entrance animation
 * on Login, SignUp, and AdminLogin pages.
 */
export function useAuthPageAnimation({ bgRef, leftRef, cardRef, backRef }) {
  useEffect(() => {
    const ctx = gsap.context(() => {
      const tl = gsap.timeline({ defaults: { ease: 'power3.out' } });

      // 1. Subtle camera zoom on background image (Cinema Focus)
      if (bgRef && bgRef.current) {
        tl.fromTo(
          bgRef.current,
          { scale: 1.07 },
          { scale: 1.0, duration: 1.6, ease: 'power2.out' },
          0
        );
      }

      // 2. Top-Left Back Button Entrance
      if (backRef && backRef.current) {
        tl.fromTo(
          backRef.current,
          { opacity: 0, x: -25 },
          { opacity: 1, x: 0, duration: 0.8 },
          0.2
        );
      }

      // 3. Left Side Editorial Typography Cascade
      if (leftRef && leftRef.current) {
        const dash = leftRef.current.querySelector('.auth-dash, [class*="dash"]');
        const mainTitle = leftRef.current.querySelector('.auth-title-main, [class*="title-main"]');
        const subTitle = leftRef.current.querySelector('.auth-title-sub, [class*="title-sub"]');
        const subtitle = leftRef.current.querySelector('.auth-subtitle, [class*="subtitle"]');

        if (dash) {
          tl.fromTo(
            dash,
            { scaleX: 0, transformOrigin: 'left center' },
            { scaleX: 1, duration: 0.75 },
            0.15
          );
        }

        if (mainTitle) {
          tl.fromTo(
            mainTitle,
            { opacity: 0, y: 35 },
            { opacity: 1, y: 0, duration: 0.95 },
            0.25
          );
        }

        if (subTitle) {
          tl.fromTo(
            subTitle,
            { opacity: 0, y: 35 },
            { opacity: 1, y: 0, duration: 1.0 },
            0.35
          );
        }

        if (subtitle) {
          tl.fromTo(
            subtitle,
            { opacity: 0, y: 20 },
            { opacity: 1, y: 0, duration: 0.85 },
            0.45
          );
        }
      }

      // 4. Glossy Card Luxurious Float & Defrost
      if (cardRef && cardRef.current) {
        tl.fromTo(
          cardRef.current,
          {
            opacity: 0,
            y: 45,
            scale: 0.95,
          },
          {
            opacity: 1,
            y: 0,
            scale: 1,
            duration: 1.15,
            ease: 'power3.out',
          },
          0.3
        );

        // Stagger inner card elements (inputs, buttons, divider, etc.)
        const children = cardRef.current.querySelectorAll(
          '.auth-card-title, [class*="card-title"], [class*="card-dash"], [class*="title-dash"], .auth-title-dash, [class*="input-group"], .signup-name-row, [class*="options-row"], [class*="forgot-row"], [class*="submit-btn"], [class*="divider"], [class*="google-btn"], [class*="auth-divider"], [class*="footer-text"]'
        );

        if (children && children.length > 0) {
          tl.fromTo(
            children,
            { opacity: 0, y: 18 },
            {
              opacity: 1,
              y: 0,
              duration: 0.65,
              stagger: 0.05,
              ease: 'power2.out',
            },
            0.5
          );
        }
      }
    });

    return () => ctx.revert();
  }, [bgRef, leftRef, cardRef, backRef]);
}
