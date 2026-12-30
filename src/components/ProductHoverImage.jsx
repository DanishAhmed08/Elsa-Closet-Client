import React, { useState, useEffect, useMemo, useRef } from 'react';
import {
  optimizeCloudinaryUrl,
  isImageDecoded,
  preloadDecodedImage
} from '../utils/imageHelper';
import './ProductHoverImage.css';

/**
 * ProductHoverImage
 * - Optimizes Cloudinary delivery (`f_auto,q_auto,w_720`) so card photos load ~10-20x faster.
 * - Shows a smooth shimmer skeleton screen until an image is 100% downloaded & decoded
 *   (NEVER shows a half-loaded / progressive top-to-bottom painting image).
 * - On hover, preloads & decodes every gallery view before ever switching slides,
 *   showing a subtle skeleton shimmer if a hover view is still downloading.
 */
const ProductHoverImage = ({
  images = [],
  fallbackImage = '',
  alt = 'Product',
  className = '',
  imgStyle = {},
  hovered, // optional controlled boolean from parent card
  intervalMs = 1350,
  cloudinaryWidth = 720
}) => {
  const [internalHover, setInternalHover] = useState(false);
  const [activeIndex, setActiveIndex] = useState(0);
  const [loadedMap, setLoadedMap] = useState({});
  const [pendingHoverLoad, setPendingHoverLoad] = useState(false);
  const activeIndexRef = useRef(0);
  activeIndexRef.current = activeIndex;

  const isHovered = typeof hovered === 'boolean' ? hovered : internalHover;

  const gallery = useMemo(() => {
    const raw = Array.isArray(images) && images.length > 0 ? images : [fallbackImage];
    const seen = new Set();
    const clean = [];
    for (const src of raw) {
      if (typeof src === 'string' && src.trim()) {
        const optimized = optimizeCloudinaryUrl(src.trim(), { width: cloudinaryWidth });
        if (!seen.has(optimized)) {
          seen.add(optimized);
          clean.push(optimized);
        }
      }
    }
    if (clean.length === 0 && fallbackImage) {
      clean.push(optimizeCloudinaryUrl(fallbackImage, { width: cloudinaryWidth }));
    }
    return clean;
  }, [images, fallbackImage, cloudinaryWidth]);

  const galleryKey = gallery.join('|');
  const hasMultiple = gallery.length > 1;
  const primarySrc = gallery[0] || '';

  // Reset & decode primary image immediately whenever gallery changes
  useEffect(() => {
    let active = true;
    setActiveIndex(0);
    setPendingHoverLoad(false);

    const initialMap = {};
    gallery.forEach((src) => {
      if (isImageDecoded(src)) initialMap[src] = true;
    });
    setLoadedMap(initialMap);

    if (primarySrc && !isImageDecoded(primarySrc)) {
      preloadDecodedImage(primarySrc).then((ok) => {
        if (active && ok) {
          setLoadedMap((prev) => (prev[primarySrc] ? prev : { ...prev, [primarySrc]: true }));
        }
      });
    }

    return () => {
      active = false;
    };
  }, [galleryKey, primarySrc, gallery]);

  // Preload & decode extra hover images on hover and NEVER swap until target slide is 100% decoded
  useEffect(() => {
    if (!hasMultiple || !isHovered) {
      setActiveIndex(0);
      setPendingHoverLoad(false);
      return undefined;
    }

    let cancelled = false;
    let cycleTimer = null;

    // Kick off parallel decode of all extra views immediately on hover
    const extraViews = gallery.slice(1);
    extraViews.forEach((src) => {
      if (!isImageDecoded(src)) {
        preloadDecodedImage(src).then((ok) => {
          if (!cancelled && ok) {
            setLoadedMap((prev) => (prev[src] ? prev : { ...prev, [src]: true }));
          }
        });
      }
    });

    const scheduleNext = (delay) => {
      cycleTimer = setTimeout(async () => {
        if (cancelled) return;
        const nextIdx = (activeIndexRef.current + 1) % gallery.length;
        const nextSrc = gallery[nextIdx];

        if (!isImageDecoded(nextSrc)) {
          setPendingHoverLoad(true);
          const ok = await preloadDecodedImage(nextSrc);
          if (cancelled) return;
          setPendingHoverLoad(false);
          if (ok) {
            setLoadedMap((prev) => (prev[nextSrc] ? prev : { ...prev, [nextSrc]: true }));
            setActiveIndex(nextIdx);
          }
        } else {
          setPendingHoverLoad(false);
          setActiveIndex(nextIdx);
        }

        if (!cancelled) {
          scheduleNext(intervalMs);
        }
      }, delay);
    };

    // If 2nd view is not decoded yet, show subtle skeleton shimmer right away and flip the instant it finishes
    const secondSrc = gallery[1];
    if (secondSrc && !isImageDecoded(secondSrc)) {
      setPendingHoverLoad(true);
      preloadDecodedImage(secondSrc).then((ok) => {
        if (cancelled) return;
        setPendingHoverLoad(false);
        if (ok) {
          setLoadedMap((prev) => (prev[secondSrc] ? prev : { ...prev, [secondSrc]: true }));
          setActiveIndex(1);
          scheduleNext(intervalMs);
        }
      });
    } else {
      scheduleNext(180);
    }

    return () => {
      cancelled = true;
      if (cycleTimer) clearTimeout(cycleTimer);
    };
  }, [isHovered, hasMultiple, gallery, galleryKey, intervalMs]);

  const activeSrc = gallery[activeIndex] || primarySrc;
  const isPrimaryReady = Boolean(primarySrc && (loadedMap[primarySrc] || isImageDecoded(primarySrc)));
  const isActiveReady = Boolean(activeSrc && (loadedMap[activeSrc] || isImageDecoded(activeSrc)));

  // Only mount images that are 100% decoded (prevents progressive half-painted images!)
  const readySlides = gallery
    .map((src, idx) => ({ src, idx }))
    .filter(({ src }) => Boolean(loadedMap[src] || isImageDecoded(src)));

  return (
    <div
      className="phi-container"
      onMouseEnter={typeof hovered === 'boolean' ? undefined : () => setInternalHover(true)}
      onMouseLeave={typeof hovered === 'boolean' ? undefined : () => setInternalHover(false)}
    >
      {/* Full shimmer skeleton until the primary image is 100% decoded */}
      {(!isPrimaryReady || !isActiveReady) && (
        <div className="phi-skeleton" aria-hidden="true" />
      )}

      {/* Subtle shimmer skeleton overlay when hovering and waiting for next view to finish decoding */}
      {isPrimaryReady && pendingHoverLoad && (
        <div className="phi-skeleton phi-skeleton--hover" aria-hidden="true">
          <span className="phi-skeleton-pill" />
        </div>
      )}

      {readySlides.map(({ src, idx }) => (
        <img
          key={`${src}-${idx}`}
          src={src}
          alt={idx === 0 ? alt : `${alt} view ${idx + 1}`}
          className={`phi-img ${className} ${idx === activeIndex ? 'active' : ''}`}
          style={imgStyle}
          decoding="async"
        />
      ))}

      {/* Subtle hover view indicators when multiple images exist */}
      {hasMultiple && isHovered && isPrimaryReady && (
        <div className="phi-dots" aria-hidden="true">
          {gallery.map((_, idx) => (
            <span
              key={idx}
              className={`phi-dot ${idx === activeIndex ? 'is-active' : ''}`}
            />
          ))}
        </div>
      )}
    </div>
  );
};

export default ProductHoverImage;
