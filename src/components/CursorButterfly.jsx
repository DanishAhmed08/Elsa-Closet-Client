import React, { useEffect, useRef, useState } from 'react';
import { CoutureButterfly } from './LoadingScreen';
import './LoadingScreen.css';

const BUTTON_SELECTOR = [
  'button:not(:disabled)',
  '[role="button"]',
  'a[class*="btn"]',
  'a[class*="pill"]',
  'a[class*="cta"]',
  '.delivery-order-btn',
  '.social-icon-circle',
  'input[type="submit"]'
].join(', ');

const shortestAngleDelta = (from, to) => {
  let diff = ((to - from + 540) % 360) - 180;
  if (diff < -180) diff += 360;
  return diff;
};

/**
 * True ONLY on devices with a real mouse/trackpad hover cursor.
 * Strictly returns false on phones, tablets, touch-only screens, and reduced-motion setups.
 */
const supportsFineHoverCursor = () => {
  if (typeof window === 'undefined' || !window.matchMedia) return false;
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return false;

  const hasFineHover = window.matchMedia('(hover: hover) and (pointer: fine)').matches;
  const isCoarsePrimary = window.matchMedia('(pointer: coarse)').matches;
  const noHover = window.matchMedia('(hover: none)').matches;
  const isMobileTouchViewport =
    (navigator.maxTouchPoints > 0 || 'ontouchstart' in window) && window.innerWidth < 1024;

  return hasFineHover && !isCoarsePrimary && !noHover && !isMobileTouchViewport;
};

/**
 * Interactive Website Cursor Butterfly:
 * - Strictly desktop/fine-mouse only (never mounts or renders on mobile/touch devices).
 * - Smoothly follows the user's mouse cursor with organic velocity-aligned flight & 3D wingbeats.
 * - Whenever the mouse hovers ANY button, it flies smoothly to that edge and perches gently.
 * - Strictly `pointer-events: none` so clicks and interactions remain 100% instant.
 */
export default function CursorButterfly() {
  const wrapRef = useRef(null);
  const [enabled, setEnabled] = useState(() => supportsFineHoverCursor());

  useEffect(() => {
    if (typeof window === 'undefined' || !window.matchMedia) return undefined;

    const queries = [
      window.matchMedia('(hover: hover) and (pointer: fine)'),
      window.matchMedia('(pointer: coarse)'),
      window.matchMedia('(prefers-reduced-motion: reduce)')
    ];
    const evaluate = () => setEnabled(supportsFineHoverCursor());

    queries.forEach((mq) => mq.addEventListener?.('change', evaluate));
    window.addEventListener('resize', evaluate, { passive: true });
    return () => {
      queries.forEach((mq) => mq.removeEventListener?.('change', evaluate));
      window.removeEventListener('resize', evaluate);
    };
  }, []);

  useEffect(() => {
    if (!enabled || typeof window === 'undefined') return undefined;

    const el = wrapRef.current;
    if (!el) return undefined;

    const leftWing = el.querySelector('.ec-bf-wing--left');
    const rightWing = el.querySelector('.ec-bf-wing--right');

    let visible = false;
    let mouseX = window.innerWidth * 0.5;
    let mouseY = window.innerHeight * 0.5;
    let x = mouseX;
    let y = mouseY;
    let vx = 0;
    let vy = 0;
    let angle = -24;
    let wingPhase = 0;
    let hoveredBtn = null;
    let rafId = 0;
    let lastTime = performance.now();

    const hideImmediately = () => {
      visible = false;
      hoveredBtn = null;
      el.style.opacity = '0';
    };

    const onPointerMove = (e) => {
      // Strictly ignore touch/pen pointers (e.g. hybrid touchscreens, tablets, phones)
      if (e.pointerType && e.pointerType !== 'mouse') {
        hideImmediately();
        return;
      }

      mouseX = e.clientX;
      mouseY = e.clientY;
      if (!visible) {
        visible = true;
        x = mouseX + 20;
        y = mouseY - 18;
      }

      // Live hit check for hovered button (handles dynamic DOM changes cleanly)
      const target = e.target;
      if (target && typeof target.closest === 'function') {
        const btn = target.closest(BUTTON_SELECTOR);
        if (btn && btn.isConnected) {
          hoveredBtn = btn;
        } else {
          hoveredBtn = null;
        }
      }
    };

    const onPointerDown = (e) => {
      if (e.pointerType && e.pointerType !== 'mouse') {
        hideImmediately();
        return;
      }
      // Gentle flutter takeoff cue on mouse click
      wingPhase += 1.4;
    };

    window.addEventListener('pointermove', onPointerMove, { passive: true });
    document.addEventListener('mouseleave', hideImmediately);
    window.addEventListener('pointerdown', onPointerDown, { passive: true });
    window.addEventListener('touchstart', hideImmediately, { passive: true });

    const tick = (now) => {
      const dt = Math.min(0.05, Math.max(0.008, (now - lastTime) / 1000));
      lastTime = now;

      if (!visible) {
        rafId = requestAnimationFrame(tick);
        return;
      }

      // Clear stale button ref if unmounted or hidden
      let perchTarget = null;
      if (hoveredBtn && hoveredBtn.isConnected) {
        const rect = hoveredBtn.getBoundingClientRect();
        if (rect.width > 12 && rect.height > 12 && rect.bottom > 0 && rect.top < window.innerHeight) {
          const relX = Math.min(1, Math.max(0, (mouseX - rect.left) / rect.width));
          const relY = Math.min(1, Math.max(0, (mouseY - rect.top) / rect.height));
          const clampedX = Math.min(rect.right - 10, Math.max(rect.left + 10, mouseX));
          const clampedY = Math.min(rect.bottom - 6, Math.max(rect.top + 6, mouseY));

          if (relX < 0.34) {
            perchTarget = { x: rect.left - 2, y: clampedY, restAngle: 32 };
          } else if (relX > 0.66) {
            perchTarget = { x: rect.right + 2, y: clampedY, restAngle: -32 };
          } else if (relY <= 0.5) {
            perchTarget = { x: clampedX, y: rect.top - 3, restAngle: relX < 0.5 ? 16 : -16 };
          } else {
            perchTarget = { x: clampedX, y: rect.bottom + 3, restAngle: relX < 0.5 ? 16 : -16 };
          }
        } else {
          hoveredBtn = null;
        }
      } else {
        hoveredBtn = null;
      }

      const idleFloatX = Math.sin(now * 0.0022) * 5;
      const idleFloatY = Math.cos(now * 0.0031) * 4.5;
      const targetX = perchTarget ? perchTarget.x : mouseX + 20 + idleFloatX;
      const targetY = perchTarget ? perchTarget.y : mouseY - 18 + idleFloatY;

      const dx = targetX - x;
      const dy = targetY - y;
      const dist = Math.hypot(dx, dy);
      const isPerched = Boolean(perchTarget && dist < 6);

      const followRate = perchTarget ? 1 - Math.exp(-7.2 * dt) : 1 - Math.exp(-6.8 * dt);
      const nextX = x + dx * followRate;
      const nextY = y + dy * followRate;
      vx = (nextX - x) / dt;
      vy = (nextY - y) / dt;
      x = nextX;
      y = nextY;

      const speed = Math.hypot(vx, vy);

      const freq = isPerched
        ? 0.55
        : Math.min(5.6, 2.7 + speed * 0.0035);
      wingPhase += dt * Math.PI * 2 * freq;

      let wingDeg;
      let bobY = 0;
      if (isPerched) {
        const breath = (Math.sin(wingPhase) + 1) * 0.5;
        wingDeg = 14 + Math.pow(breath, 1.35) * 44;
      } else {
        const s = (Math.sin(wingPhase) + 1) * 0.5;
        wingDeg = 10 + Math.pow(s, 1.4) * 64;
        bobY = -Math.cos(wingPhase - 0.5) * Math.min(4.5, 1.8 + speed * 0.004);
      }

      let desiredAngle = angle;
      if (isPerched) {
        desiredAngle = (perchTarget?.restAngle ?? -22) + Math.sin(wingPhase * 0.5) * 2.5;
      } else if (speed > 28) {
        desiredAngle = (Math.atan2(vy, vx) * 180) / Math.PI + 90;
      } else if (!perchTarget) {
        desiredAngle = -26 + Math.sin(now * 0.0024) * 6;
      }

      const angleLerp = 1 - Math.exp(-(isPerched ? 9 : 11) * dt);
      angle += shortestAngleDelta(angle, desiredAngle) * angleLerp;

      const scale = isPerched ? 0.94 : Math.min(1.08, 0.96 + speed * 0.00018);

      el.style.opacity = '0.96';
      el.style.transform = `translate3d(${x.toFixed(1)}px, ${(y + bobY).toFixed(1)}px, 0) translate(-50%, -50%) rotate(${angle.toFixed(1)}deg) scale(${scale.toFixed(3)})`;

      if (leftWing) {
        leftWing.style.transform = `rotateY(${wingDeg.toFixed(1)}deg) rotateZ(${(wingDeg * 0.09).toFixed(1)}deg)`;
      }
      if (rightWing) {
        rightWing.style.transform = `rotateY(${(-wingDeg).toFixed(1)}deg) rotateZ(${(-wingDeg * 0.09).toFixed(1)}deg)`;
      }

      rafId = requestAnimationFrame(tick);
    };

    rafId = requestAnimationFrame(tick);

    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener('pointermove', onPointerMove);
      document.removeEventListener('mouseleave', hideImmediately);
      window.removeEventListener('pointerdown', onPointerDown);
      window.removeEventListener('touchstart', hideImmediately);
    };
  }, [enabled]);

  if (!enabled) return null;

  return (
    <div
      ref={wrapRef}
      className="ec-cursor-butterfly"
      aria-hidden="true"
    >
      <CoutureButterfly className="ec-bf--cursor" size={34} wingAngle={18} />
    </div>
  );
}
