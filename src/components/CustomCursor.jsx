import React, { useEffect, useRef } from 'react';
import gsap from 'gsap';
import './CustomCursor.css';

export default function CustomCursor() {
  const dotRef = useRef(null);
  const ringRef = useRef(null);

  useEffect(() => {
    // Only run on fine-pointer desktop devices
    if (window.matchMedia('(pointer: coarse)').matches) return;

    const dot = dotRef.current;
    const ring = ringRef.current;
    if (!dot || !ring) return;

    // Zero-allocation GPU-composited quickTo setters (120fps, no GC churn)
    const dotX = gsap.quickTo(dot, 'x', { duration: 0.05, ease: 'none', force3D: true });
    const dotY = gsap.quickTo(dot, 'y', { duration: 0.05, ease: 'none', force3D: true });
    const ringX = gsap.quickTo(ring, 'x', { duration: 0.22, ease: 'power2.out', force3D: true });
    const ringY = gsap.quickTo(ring, 'y', { duration: 0.22, ease: 'power2.out', force3D: true });

    const onMouseMove = (e) => {
      dotX(e.clientX);
      dotY(e.clientY);
      ringX(e.clientX);
      ringY(e.clientY);
    };

    const handleMouseOver = (e) => {
      const target = e.target;
      const isInteractive =
        target &&
        typeof target.closest === 'function' &&
        target.closest(
          'a, button, input, select, textarea, .shop-product-card, .pd-thumb-btn, .pd-bottom-thumb-card, .social-icon-circle, .faq-trigger'
        );

      ring.classList.toggle('cursor-hovered', Boolean(isInteractive));
    };

    window.addEventListener('mousemove', onMouseMove, { passive: true });
    document.addEventListener('mouseover', handleMouseOver, { passive: true });

    return () => {
      window.removeEventListener('mousemove', onMouseMove);
      document.removeEventListener('mouseover', handleMouseOver);
    };
  }, []);

  return (
    <>
      <div ref={dotRef} className="custom-cursor-dot" />
      <div ref={ringRef} className="custom-cursor-ring" />
    </>
  );
}
