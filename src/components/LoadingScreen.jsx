import React, { useEffect, useState, useRef, useId } from 'react';
import logo from '../assets/Logo Without BG.png';
import { makeLogoTransparent, getCachedTransparentLogo } from '../utils/imageHelper';
import './LoadingScreen.css';

/**
 * Refined couture butterfly SVG with true 3D-perspective left/right wing strokes
 * in Elsa Closet's signature dusty-rose & champagne-gold palette.
 */
export function CoutureButterfly({ className = '', size = 44, wingAngle = null }) {
  const uid = useId();
  const mainId = `ecWingMain-${uid}`;
  const lowerId = `ecWingLower-${uid}`;
  const sheenId = `ecWingSheen-${uid}`;

  // When driven by physics RAF, apply exact realistic 3D wing angle; otherwise CSS smooth flutter
  const leftStyle =
    typeof wingAngle === 'number'
      ? { transform: `rotateY(${wingAngle.toFixed(1)}deg) rotateZ(${(wingAngle * 0.1).toFixed(1)}deg)` }
      : undefined;
  const rightStyle =
    typeof wingAngle === 'number'
      ? { transform: `rotateY(${(-wingAngle).toFixed(1)}deg) rotateZ(${(-wingAngle * 0.1).toFixed(1)}deg)` }
      : undefined;

  return (
    <span
      className={`ec-butterfly ${typeof wingAngle === 'number' ? 'is-physics' : ''} ${className}`}
      style={{ width: size, height: size }}
      aria-hidden="true"
    >
      <svg viewBox="0 0 80 80" fill="none" xmlns="http://www.w3.org/2000/svg" className="ec-bf-svg">
        <defs>
          <linearGradient id={mainId} x1="10" y1="12" x2="40" y2="62" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#E4B5AD" />
            <stop offset="50%" stopColor="#B76E69" />
            <stop offset="100%" stopColor="#8E4843" />
          </linearGradient>
          <linearGradient id={lowerId} x1="14" y1="42" x2="39" y2="68" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#EDC9C2" />
            <stop offset="100%" stopColor="#A95F5A" />
          </linearGradient>
          <linearGradient id={sheenId} x1="12" y1="14" x2="36" y2="44" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#FFF8F4" stopOpacity="0.68" />
            <stop offset="100%" stopColor="#FFF8F4" stopOpacity="0" />
          </linearGradient>
        </defs>

        {/* Left Wing Pair */}
        <g className="ec-bf-wing ec-bf-wing--left" style={leftStyle}>
          <path
            d="M39 38 C32 22, 16 10, 9 19 C4 26, 12 39, 25 43 C31 45, 36 43, 39 40 Z"
            fill={`url(#${mainId})`}
            fillOpacity="0.94"
          />
          <path
            d="M36 37 C30 25, 18 16, 13 21 C10 25, 16 35, 26 39 C30 40, 34 39, 36 37 Z"
            fill={`url(#${sheenId})`}
          />
          <path
            d="M38 43 C30 43, 18 48, 17 58 C16 66, 26 67, 33 59 C37 54, 39 48, 39 44 Z"
            fill={`url(#${lowerId})`}
            fillOpacity="0.89"
          />
          <circle cx="20" cy="27" r="2.1" fill="#FFF6F1" fillOpacity="0.6" />
          <circle cx="24" cy="54" r="1.5" fill="#FFF6F1" fillOpacity="0.5" />
        </g>

        {/* Right Wing Pair */}
        <g className="ec-bf-wing ec-bf-wing--right" style={rightStyle}>
          <path
            d="M41 38 C48 22, 64 10, 71 19 C76 26, 68 39, 55 43 C49 45, 44 43, 41 40 Z"
            fill={`url(#${mainId})`}
            fillOpacity="0.94"
          />
          <path
            d="M44 37 C50 25, 62 16, 67 21 C70 25, 64 35, 54 39 C50 40, 46 39, 44 37 Z"
            fill={`url(#${sheenId})`}
          />
          <path
            d="M42 43 C50 43, 62 48, 63 58 C64 66, 54 67, 47 59 C43 54, 41 48, 41 44 Z"
            fill={`url(#${lowerId})`}
            fillOpacity="0.89"
          />
          <circle cx="60" cy="27" r="2.1" fill="#FFF6F1" fillOpacity="0.6" />
          <circle cx="56" cy="54" r="1.5" fill="#FFF6F1" fillOpacity="0.5" />
        </g>

        {/* Slender Body & Antennae */}
        <ellipse cx="40" cy="43" rx="1.75" ry="11.5" fill="#5D3532" />
        <circle cx="40" cy="30.5" r="2.05" fill="#5D3532" />
        <path
          d="M39 29 C37 24, 34 21, 32 20"
          stroke="#7A4945"
          strokeWidth="1.15"
          strokeLinecap="round"
        />
        <path
          d="M41 29 C43 24, 46 21, 48 20"
          stroke="#7A4945"
          strokeWidth="1.15"
          strokeLinecap="round"
        />
        <circle cx="31.7" cy="19.8" r="1" fill="#B76E69" />
        <circle cx="48.3" cy="19.8" r="1" fill="#B76E69" />
      </svg>
    </span>
  );
}

// Smooth cubic Bezier point & tangent evaluator for natural organic curves
const evalCubic = (t, p0, p1, p2, p3) => {
  const u = 1 - t;
  const tt = t * t;
  const uu = u * u;
  return uu * u * p0 + 3 * uu * t * p1 + 3 * u * tt * p2 + tt * t * p3;
};

const evalCubicDeriv = (t, p0, p1, p2, p3) => {
  const u = 1 - t;
  return 3 * u * u * (p1 - p0) + 6 * u * t * (p2 - p1) + 3 * t * t * (p3 - p2);
};

// Realistic butterfly wingbeat curve: crisp downstroke + soft lingering open glide
const evalButterflyFlap = (phase) => {
  const s = (Math.sin(phase) + 1) * 0.5; // 0..1
  // Asymmetric ease: spends slightly more time gliding open, brisk graceful closure
  const shaped = Math.pow(s, 1.45);
  return {
    wingDeg: 10 + shaped * 64, // 10deg (wide open) -> 74deg (folded gracefully)
    liftOffsetPx: -Math.cos(phase - 0.55) * 8.5 // natural aerodynamic rise on downstroke
  };
};

/**
 * Luxury Elsa Closet initial splash loading screen & reusable route loader
 * with smooth 60/120fps physics-driven butterfly flight, organic flap-lift bobbing,
 * tangent-aligned heading rotation, and soft shimmering dust trail.
 */
export default function LoadingScreen({ mode = 'splash', onRevealStart, onComplete }) {
  const [cleanLogo, setCleanLogo] = useState(() => getCachedTransparentLogo(logo));
  const [progress, setProgress] = useState(mode === 'splash' ? 6 : 100);
  const [phase, setPhase] = useState(mode === 'route' ? 'delayed' : 'active'); // delayed | active | exiting | done
  const completedRef = useRef(false);
  const onRevealStartRef = useRef(onRevealStart);
  const onCompleteRef = useRef(onComplete);
  onRevealStartRef.current = onRevealStart;
  onCompleteRef.current = onComplete;

  // Direct DOM refs for butter-smooth 60/120fps zero-re-render butterfly physics
  const heroGliderRef = useRef(null);
  const heroLeftWingRef = useRef(null);
  const heroRightWingRef = useRef(null);
  const compGliderRef = useRef(null);
  const compLeftWingRef = useRef(null);
  const compRightWingRef = useRef(null);
  const sparklesLayerRef = useRef(null);

  useEffect(() => {
    makeLogoTransparent(logo, (transparentUrl) => {
      setCleanLogo(transparentUrl);
    });
  }, []);

  // Route-chunk fallback mode: only appear if chunk takes >160ms
  useEffect(() => {
    if (mode !== 'route') return undefined;
    const delayTimer = setTimeout(() => {
      setPhase('active');
    }, 160);
    return () => clearTimeout(delayTimer);
  }, [mode]);

  // Physics-driven real-life butterfly flight + progress lifecycle
  useEffect(() => {
    if (mode !== 'splash') return undefined;

    const prefersReducedMotion =
      typeof window !== 'undefined' &&
      window.matchMedia &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    let rafId = 0;
    let exitTimer = 0;
    let unmountTimer = 0;
    let hardCapTimer = 0;
    let readyToFinish = false;
    let lastSparkleAt = 0;
    const startTime = performance.now();
    const FLIGHT_DURATION_MS = 1850;
    const MIN_DISPLAY_MS = prefersReducedMotion ? 550 : 1580;
    const MAX_WAIT_MS = 2100;

    const markReady = () => {
      readyToFinish = true;
    };

    const waitForDocument = () => {
      if (document.readyState === 'complete') {
        const fontsReady = document.fonts?.ready
          ? Promise.race([document.fonts.ready, new Promise((r) => setTimeout(r, 450))])
          : Promise.resolve();
        fontsReady.then(markReady).catch(markReady);
      } else {
        const onLoad = () => {
          window.removeEventListener('load', onLoad);
          markReady();
        };
        window.addEventListener('load', onLoad, { once: true });
      }
    };

    waitForDocument();
    hardCapTimer = setTimeout(markReady, MAX_WAIT_MS);

    const spawnSparkle = (xPx, yPx) => {
      const container = sparklesLayerRef.current;
      if (!container) return;
      const dot = document.createElement('span');
      dot.className = 'ec-live-sparkle';
      const size = 4 + Math.random() * 4.5;
      const jitterX = (Math.random() - 0.5) * 14;
      const jitterY = (Math.random() - 0.5) * 14;
      dot.style.width = `${size}px`;
      dot.style.height = `${size}px`;
      dot.style.left = `${xPx + jitterX}px`;
      dot.style.top = `${yPx + jitterY}px`;
      container.appendChild(dot);
      setTimeout(() => {
        dot.remove();
      }, 900);
    };

    const applyWings = (leftEl, rightEl, wingDeg) => {
      if (leftEl) {
        leftEl.style.transform = `rotateY(${wingDeg.toFixed(1)}deg) rotateZ(${(wingDeg * 0.09).toFixed(1)}deg)`;
      }
      if (rightEl) {
        rightEl.style.transform = `rotateY(${(-wingDeg).toFixed(1)}deg) rotateZ(${(-wingDeg * 0.09).toFixed(1)}deg)`;
      }
    };

    // Grab the SVG wing groups once mounted for zero-React-overhead 120fps animation
    const resolveWingNodes = () => {
      if (heroGliderRef.current && !heroLeftWingRef.current) {
        heroLeftWingRef.current = heroGliderRef.current.querySelector('.ec-bf-wing--left');
        heroRightWingRef.current = heroGliderRef.current.querySelector('.ec-bf-wing--right');
      }
      if (compGliderRef.current && !compLeftWingRef.current) {
        compLeftWingRef.current = compGliderRef.current.querySelector('.ec-bf-wing--left');
        compRightWingRef.current = compGliderRef.current.querySelector('.ec-bf-wing--right');
      }
    };

    const tick = (now) => {
      const elapsed = now - startTime;
      const vw = window.innerWidth || 1280;
      const vh = window.innerHeight || 720;

      if (!prefersReducedMotion) {
        resolveWingNodes();

        // ── Hero Butterfly: silky sweeping S-curve with natural flap-lift bobbing ──
        const rawT = Math.min(1, elapsed / FLIGHT_DURATION_MS);
        // Smooth ease-in-out with gentle deceleration as it glides past center
        const t = rawT < 0.5
          ? 2 * rawT * rawT
          : 1 - Math.pow(-2 * rawT + 2, 2) / 2;

        // Sweeping graceful arc from lower-left -> gentle rise around logo -> floating out upper-right
        const hx = evalCubic(t, -0.05 * vw, 0.28 * vw, 0.66 * vw, 1.07 * vw);
        const hyBase = evalCubic(t, 0.66 * vh, 0.30 * vh, 0.50 * vh, 0.16 * vh);
        const hdx = evalCubicDeriv(t, -0.05 * vw, 0.28 * vw, 0.66 * vw, 1.07 * vw);
        const hdyBase = evalCubicDeriv(t, 0.66 * vh, 0.30 * vh, 0.50 * vh, 0.16 * vh);

        // Natural butterfly wingbeat frequency (~3.4 beats/sec) with slight organic speed variation
        const heroPhase = (elapsed / 1000) * Math.PI * 2 * 3.35;
        const { wingDeg: hWing, liftOffsetPx: hLift } = evalButterflyFlap(heroPhase);
        const hy = hyBase + hLift;

        // Tangent heading angle (SVG butterfly head faces UP = -90deg, so add +90deg)
        // Plus gentle wingbeat pitch sway (+/- 3.5 deg) for true living feel
        const headingDeg = (Math.atan2(hdyBase + Math.sin(heroPhase) * 18, hdx) * 180) / Math.PI + 90;
        const heroScale = 0.88 + Math.sin(t * Math.PI) * 0.2;
        const heroOpacity = t < 0.08 ? t / 0.08 : t > 0.9 ? Math.max(0, (1 - t) / 0.1) : 1;

        if (heroGliderRef.current) {
          heroGliderRef.current.style.opacity = heroOpacity.toFixed(3);
          heroGliderRef.current.style.transform = `translate3d(${hx.toFixed(1)}px, ${hy.toFixed(1)}px, 0) translate(-50%, -50%) rotate(${headingDeg.toFixed(1)}deg) scale(${heroScale.toFixed(3)})`;
        }
        applyWings(heroLeftWingRef.current, heroRightWingRef.current, hWing);

        // Emit soft stardust trail behind the flying butterfly
        if (heroOpacity > 0.4 && now - lastSparkleAt > 85) {
          lastSparkleAt = now;
          spawnSparkle(hx - 10, hy + 8);
        }

        // ── Soft Companion Butterfly trailing gently along a secondary wave ──
        const compElapsed = Math.max(0, elapsed - 220);
        const rawCT = Math.min(1, compElapsed / (FLIGHT_DURATION_MS + 140));
        const ct = rawCT < 0.5
          ? 2 * rawCT * rawCT
          : 1 - Math.pow(-2 * rawCT + 2, 2) / 2;

        const cx = evalCubic(ct, -0.06 * vw, 0.32 * vw, 0.72 * vw, 1.08 * vw);
        const cyBase = evalCubic(ct, 0.74 * vh, 0.52 * vh, 0.34 * vh, 0.26 * vh);
        const cdx = evalCubicDeriv(ct, -0.06 * vw, 0.32 * vw, 0.72 * vw, 1.08 * vw);
        const cdyBase = evalCubicDeriv(ct, 0.74 * vh, 0.52 * vh, 0.34 * vh, 0.26 * vh);

        const compPhase = (compElapsed / 1000) * Math.PI * 2 * 4.0 + 1.2;
        const { wingDeg: cWing, liftOffsetPx: cLift } = evalButterflyFlap(compPhase);
        const cy = cyBase + cLift * 0.75;
        const cHeading = (Math.atan2(cdyBase + Math.sin(compPhase) * 14, cdx) * 180) / Math.PI + 90;
        const cOpacity =
          compElapsed <= 0
            ? 0
            : ct < 0.12
              ? (ct / 0.12) * 0.8
              : ct > 0.88
                ? Math.max(0, ((1 - ct) / 0.12) * 0.8)
                : 0.8;

        if (compGliderRef.current) {
          compGliderRef.current.style.opacity = cOpacity.toFixed(3);
          compGliderRef.current.style.transform = `translate3d(${cx.toFixed(1)}px, ${cy.toFixed(1)}px, 0) translate(-50%, -50%) rotate(${cHeading.toFixed(1)}deg)`;
        }
        applyWings(compLeftWingRef.current, compRightWingRef.current, cWing);
      }

      // ── Smooth Progress & Graceful Exit ──
      if (readyToFinish && elapsed >= MIN_DISPLAY_MS) {
        setProgress(100);
        if (!completedRef.current) {
          completedRef.current = true;
          exitTimer = setTimeout(() => {
            setPhase('exiting');
            if (typeof onRevealStartRef.current === 'function') onRevealStartRef.current();
            unmountTimer = setTimeout(() => {
              setPhase('done');
              if (typeof onCompleteRef.current === 'function') onCompleteRef.current();
            }, 500);
          }, 160);
        }
        // Keep butterflies gliding smoothly during exit fade!
        if (elapsed < FLIGHT_DURATION_MS + 420) {
          rafId = requestAnimationFrame(tick);
        }
        return;
      }

      const ratio = Math.min(1, elapsed / MIN_DISPLAY_MS);
      const eased = 1 - Math.pow(1 - ratio, 2.2);
      const nextVal = readyToFinish
        ? Math.min(99, Math.round(6 + eased * 93))
        : Math.min(92, Math.round(6 + eased * 86));
      setProgress(nextVal);
      rafId = requestAnimationFrame(tick);
    };

    rafId = requestAnimationFrame(tick);

    return () => {
      cancelAnimationFrame(rafId);
      clearTimeout(exitTimer);
      clearTimeout(unmountTimer);
      clearTimeout(hardCapTimer);
    };
  }, [mode]);

  if (phase === 'done') return null;

  if (mode === 'route') {
    return (
      <div
        data-route-fallback="true"
        className={`ec-loader ec-loader--route ${phase === 'active' ? 'is-visible' : 'is-hidden'}`}
        role="status"
        aria-live="polite"
        aria-label="Loading page"
      >
        <div className="ec-loader-inner ec-loader-inner--compact">
          <div className="ec-loader-emblem ec-loader-emblem--sm">
            <img src={cleanLogo} alt="Elsa Closet" className="ec-loader-logo" />
            <CoutureButterfly className="ec-bf--route" size={24} />
          </div>
          <span className="ec-loader-caption">Loading</span>
        </div>
      </div>
    );
  }

  return (
    <div
      className={`ec-loader ec-loader--splash ${phase === 'exiting' ? 'is-exiting' : ''}`}
      role="status"
      aria-live="polite"
      aria-label="Loading Elsa Closet"
    >
      <div className="ec-loader-glow" aria-hidden="true" />

      {/* 60/120fps Organic Butterfly Flight Layer + Live Stardust Trail */}
      <div className="ec-flight-stage" aria-hidden="true">
        <div ref={sparklesLayerRef} className="ec-sparkles-layer" />

        <div ref={heroGliderRef} className="ec-bf-glider ec-bf-glider--hero">
          <CoutureButterfly className="ec-bf--hero" size={56} wingAngle={16} />
        </div>

        <div ref={compGliderRef} className="ec-bf-glider ec-bf-glider--companion">
          <CoutureButterfly className="ec-bf--companion" size={32} wingAngle={24} />
        </div>
      </div>

      {/* Centered Elsa Closet Brand Emblem & Progress */}
      <div className="ec-loader-inner">
        <div className="ec-loader-emblem">
          <img src={cleanLogo} alt="Elsa Closet" className="ec-loader-logo" />
        </div>

        <div className="ec-loader-brand" aria-label="Elsa Closet">
          <span className="ec-loader-brand-main">Elsa</span>
          <span className="ec-loader-brand-accent">Closet</span>
        </div>

        <div className="ec-loader-progress-wrap" aria-hidden="true">
          <div className="ec-loader-progress-stage">
            <div className="ec-loader-progress-track">
              <div
                className="ec-loader-progress-fill"
                style={{ transform: `scaleX(${progress / 100})` }}
              />
            </div>
            {/* Delicate mini butterfly gently fluttering along the progress tip */}
            <div
              className="ec-progress-bf-rider"
              style={{ left: `${progress}%` }}
            >
              <CoutureButterfly className="ec-bf--progress" size={24} />
            </div>
          </div>

          <div className="ec-loader-meta">
            <span className="ec-loader-caption">Curating Your Wardrobe</span>
            <span className="ec-loader-percent">{progress}%</span>
          </div>
        </div>
      </div>
    </div>
  );
}

/**
 * Post-Load Grand Reveal Butterfly:
 * Launches over the live website (`pointer-events: none`) the exact moment the loading screen
 * opens — flying smoothly from bottom-left to top-right while gracefully shrinking with
 * realistic 3D perspective depth, tangent heading rotation, and flap-lift physics.
 */
export function GrandRevealButterfly({ onDone }) {
  const gliderRef = useRef(null);
  const sparklesRef = useRef(null);
  const onDoneRef = useRef(onDone);
  onDoneRef.current = onDone;
  const [finished, setFinished] = useState(false);

  useEffect(() => {
    const prefersReducedMotion =
      typeof window !== 'undefined' &&
      window.matchMedia &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    if (prefersReducedMotion) {
      setFinished(true);
      if (typeof onDoneRef.current === 'function') onDoneRef.current();
      return undefined;
    }

    let rafId = 0;
    let lastSparkleAt = 0;
    let leftWingEl = null;
    let rightWingEl = null;
    const startTime = performance.now();
    const DURATION_MS = 2450;

    const spawnDust = (xPx, yPx, scale) => {
      const container = sparklesRef.current;
      if (!container) return;
      const dot = document.createElement('span');
      dot.className = 'ec-live-sparkle ec-live-sparkle--grand';
      const size = Math.max(3, (4 + Math.random() * 4.5) * Math.min(1.3, scale));
      const jitterX = (Math.random() - 0.5) * 20 * scale;
      const jitterY = (Math.random() - 0.5) * 18 * scale;
      dot.style.width = `${size.toFixed(1)}px`;
      dot.style.height = `${size.toFixed(1)}px`;
      dot.style.left = `${(xPx + jitterX).toFixed(1)}px`;
      dot.style.top = `${(yPx + jitterY).toFixed(1)}px`;
      container.appendChild(dot);
      setTimeout(() => dot.remove(), 950);
    };

    const tick = (now) => {
      const elapsed = now - startTime;
      const rawT = Math.min(1, elapsed / DURATION_MS);

      if (gliderRef.current && !leftWingEl) {
        leftWingEl = gliderRef.current.querySelector('.ec-bf-wing--left');
        rightWingEl = gliderRef.current.querySelector('.ec-bf-wing--right');
      }

      const vw = window.innerWidth || 1280;
      const vh = window.innerHeight || 720;
      const isMobile = vw < 640;

      // Silky natural flight ease (gentle confident entry, effortless dreamy glide into distance)
      const t = 1 - Math.pow(1 - rawT, 1.85);

      // Sweeping diagonal S-curve from bottom-left -> graceful lift across viewport -> top-right sky
      const x = evalCubic(t, -0.06 * vw, 0.28 * vw, 0.66 * vw, 1.07 * vw);
      const yBase = evalCubic(t, 0.96 * vh, 0.68 * vh, 0.28 * vh, -0.07 * vh);
      const dx = evalCubicDeriv(t, -0.06 * vw, 0.28 * vw, 0.66 * vw, 1.07 * vw);
      const dyBase = evalCubicDeriv(t, 0.96 * vh, 0.68 * vh, 0.28 * vh, -0.07 * vh);

      // Majestic slower wingbeat for a larger butterfly (~2.7 beats/sec) with natural aerodynamic lift
      const phase = (elapsed / 1000) * Math.PI * 2 * 2.75 + 0.4;
      const { wingDeg, liftOffsetPx } = evalButterflyFlap(phase);

      // Smooth continuous perspective shrink: LARGE up close at bottom-left -> TINY far away at top-right
      const startScale = isMobile ? 1.55 : 2.15;
      const endScale = isMobile ? 0.22 : 0.24;
      const scale = startScale + (endScale - startScale) * Math.pow(rawT, 0.92);

      // Scale lift bobbing proportionally to apparent distance
      const y = yBase + liftOffsetPx * (0.45 + scale * 0.55);

      // Natural heading tangent + gentle living pitch sway
      const headingDeg =
        (Math.atan2(dyBase + Math.sin(phase) * 16, dx) * 180) / Math.PI + 90;

      // Soft entrance & distant fade-out near top-right edge
      const opacity =
        rawT < 0.08
          ? rawT / 0.08
          : rawT > 0.84
            ? Math.max(0, (1 - rawT) / 0.16)
            : 0.98;

      if (gliderRef.current) {
        gliderRef.current.style.opacity = opacity.toFixed(3);
        gliderRef.current.style.transform = `translate3d(${x.toFixed(1)}px, ${y.toFixed(1)}px, 0) translate(-50%, -50%) rotate(${headingDeg.toFixed(1)}deg) scale(${scale.toFixed(3)})`;
      }

      if (leftWingEl) {
        leftWingEl.style.transform = `rotateY(${wingDeg.toFixed(1)}deg) rotateZ(${(wingDeg * 0.09).toFixed(1)}deg)`;
      }
      if (rightWingEl) {
        rightWingEl.style.transform = `rotateY(${(-wingDeg).toFixed(1)}deg) rotateZ(${(-wingDeg * 0.09).toFixed(1)}deg)`;
      }

      if (opacity > 0.25 && now - lastSparkleAt > 68) {
        lastSparkleAt = now;
        spawnDust(x - 14 * scale, y + 12 * scale, scale);
      }

      if (rawT < 1) {
        rafId = requestAnimationFrame(tick);
      } else {
        setFinished(true);
        if (typeof onDoneRef.current === 'function') onDoneRef.current();
      }
    };

    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, []);

  if (finished) return null;

  return (
    <div className="ec-grand-reveal-overlay" aria-hidden="true">
      <div ref={sparklesRef} className="ec-sparkles-layer" />
      <div ref={gliderRef} className="ec-bf-glider ec-bf-glider--grand">
        <CoutureButterfly className="ec-bf--grand" size={88} wingAngle={14} />
      </div>
    </div>
  );
}
