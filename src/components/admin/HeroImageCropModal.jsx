import React, { useState, useRef, useEffect, useCallback } from 'react';
import {
  X,
  ZoomIn,
  ZoomOut,
  RotateCcw,
  Crop,
  Eye,
  EyeOff,
  Move
} from 'lucide-react';

const HeroImageCropModal = ({
  imageSrc,
  mode = 'hero',
  aspectRatio = 16 / 9,
  outputWidth = 1920,
  outputHeight = 1080,
  modalTitle = 'Crop Hero Image',
  sizeBadge = '16:9 • 1920 × 1080 px',
  filePrefix = 'hero-slide',
  slideNumber = 1,
  slideBadge = 'New Season',
  slideTitleLines = ['Elegance Is Not', "A Style — It's", 'A Feeling.'],
  slideSubtitle = '',
  primaryBtnText = 'View Our Collection',
  secondaryBtnText = 'Explore Collections',
  metrics = [],
  collectionBadge = 'New Season',
  collectionCaption = '',
  onCancel,
  onApply
}) => {
  const viewportRef = useRef(null);
  const imgRef = useRef(null);

  const [imgSize, setImgSize] = useState({ width: 0, height: 0 });
  const [vpSize, setVpSize] = useState({ width: 640, height: 360 });
  const [zoom, setZoom] = useState(1);
  const [pan, setPan] = useState({ x: 0, y: 0 });
  const [dragging, setDragging] = useState(false);
  const [showGuide, setShowGuide] = useState(true);
  const [processing, setProcessing] = useState(false);
  const [cropError, setCropError] = useState('');
  const dragStartRef = useRef({ pointerX: 0, pointerY: 0, panX: 0, panY: 0 });

  // Measure responsive 16:9 viewport box
  useEffect(() => {
    const updateViewportSize = () => {
      if (!viewportRef.current) return;
      const rect = viewportRef.current.getBoundingClientRect();
      if (rect.width > 0 && rect.height > 0) {
        setVpSize({ width: rect.width, height: rect.height });
      }
    };
    updateViewportSize();
    const ro = typeof ResizeObserver !== 'undefined' ? new ResizeObserver(updateViewportSize) : null;
    if (ro && viewportRef.current) ro.observe(viewportRef.current);
    window.addEventListener('resize', updateViewportSize);
    return () => {
      if (ro) ro.disconnect();
      window.removeEventListener('resize', updateViewportSize);
    };
  }, []);

  // Lock background scroll & support Escape key while modal is open
  useEffect(() => {
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const onKeyDown = (e) => {
      if (e.key === 'Escape') onCancel?.();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [onCancel]);

  const getScale = useCallback(
    (z = zoom) => {
      if (!imgSize.width || !imgSize.height || !vpSize.width || !vpSize.height) return 1;
      const base = Math.max(vpSize.width / imgSize.width, vpSize.height / imgSize.height);
      return base * z;
    },
    [imgSize.width, imgSize.height, vpSize.width, vpSize.height, zoom]
  );

  const clampPan = useCallback(
    (nextX, nextY, z = zoom) => {
      if (!imgSize.width || !imgSize.height) return { x: 0, y: 0 };
      const scale = getScale(z);
      const dw = imgSize.width * scale;
      const dh = imgSize.height * scale;
      const maxX = Math.max(0, (dw - vpSize.width) / 2);
      const maxY = Math.max(0, (dh - vpSize.height) / 2);
      return {
        x: Math.min(maxX, Math.max(-maxX, nextX)),
        y: Math.min(maxY, Math.max(-maxY, nextY))
      };
    },
    [getScale, imgSize.width, imgSize.height, vpSize.width, vpSize.height, zoom]
  );

  // Re-clamp pan whenever zoom or viewport size changes
  useEffect(() => {
    setPan((prev) => clampPan(prev.x, prev.y, zoom));
  }, [zoom, vpSize.width, vpSize.height, imgSize.width, imgSize.height, clampPan]);

  const handleImageLoad = (e) => {
    const el = e.currentTarget;
    if (el.naturalWidth && el.naturalHeight) {
      setImgSize({ width: el.naturalWidth, height: el.naturalHeight });
      setZoom(1);
      setPan({ x: 0, y: 0 });
    }
  };

  const handleZoomChange = (nextZoom) => {
    const clampedZ = Math.min(3, Math.max(1, Number(nextZoom)));
    setZoom(clampedZ);
    setPan((prev) => clampPan(prev.x, prev.y, clampedZ));
  };

  const handleWheel = (e) => {
    e.preventDefault();
    const delta = e.deltaY < 0 ? 0.1 : -0.1;
    handleZoomChange(Number((zoom + delta).toFixed(2)));
  };

  const handlePointerDown = (e) => {
    if (e.button !== 0 && e.pointerType === 'mouse') return;
    e.currentTarget.setPointerCapture?.(e.pointerId);
    setDragging(true);
    dragStartRef.current = {
      pointerX: e.clientX,
      pointerY: e.clientY,
      panX: pan.x,
      panY: pan.y
    };
  };

  const handlePointerMove = (e) => {
    if (!dragging) return;
    const dx = e.clientX - dragStartRef.current.pointerX;
    const dy = e.clientY - dragStartRef.current.pointerY;
    setPan(clampPan(dragStartRef.current.panX + dx, dragStartRef.current.panY + dy, zoom));
  };

  const handlePointerUp = (e) => {
    if (!dragging) return;
    e.currentTarget.releasePointerCapture?.(e.pointerId);
    setDragging(false);
  };

  const handleReset = () => {
    setZoom(1);
    setPan({ x: 0, y: 0 });
  };

  const handleApplyCrop = async () => {
    const imgEl = imgRef.current;
    if (!imgEl || !imgSize.width || !imgSize.height) return;

    try {
      setProcessing(true);
      setCropError('');
      const scale = getScale(zoom);
      const dw = imgSize.width * scale;
      const dh = imgSize.height * scale;
      const imgLeft = (vpSize.width - dw) / 2 + pan.x;
      const imgTop = (vpSize.height - dh) / 2 + pan.y;

      const sx = Math.max(0, -imgLeft / scale);
      const sy = Math.max(0, -imgTop / scale);
      const sw = Math.min(imgSize.width - sx, vpSize.width / scale);
      const sh = Math.min(imgSize.height - sy, vpSize.height / scale);

      const canvas = document.createElement('canvas');
      canvas.width = outputWidth;
      canvas.height = outputHeight;
      const ctx = canvas.getContext('2d');
      ctx.imageSmoothingEnabled = true;
      ctx.imageSmoothingQuality = 'high';
      ctx.drawImage(imgEl, sx, sy, sw, sh, 0, 0, outputWidth, outputHeight);

      const dataUrl = canvas.toDataURL('image/jpeg', 0.92);
      const blob = await new Promise((resolve) =>
        canvas.toBlob((b) => resolve(b), 'image/jpeg', 0.92)
      );

      if (!blob) {
        throw new Error('Could not generate cropped image.');
      }

      const file = new File([blob], `${filePrefix}-${slideNumber}-cropped.jpg`, {
        type: 'image/jpeg'
      });

      onApply({ file, previewUrl: dataUrl });
    } catch (err) {
      console.error('Hero image crop error:', err);
      setCropError('Could not crop this remote image directly. Please upload the image file from your device to crop it.');
    } finally {
      setProcessing(false);
    }
  };

  const scale = getScale(zoom);
  const dw = imgSize.width * scale;
  const dh = imgSize.height * scale;
  const imgLeft = (vpSize.width - dw) / 2 + pan.x;
  const imgTop = (vpSize.height - dh) / 2 + pan.y;

  const cropNaturalW = imgSize.width && scale ? Math.round(vpSize.width / scale) : 0;
  const cropNaturalH = imgSize.height && scale ? Math.round(vpSize.height / scale) : 0;

  return (
    <div className="aehp-crop-backdrop" role="dialog" aria-modal="true" aria-label="Crop Hero Image">
      <div className="aehp-crop-modal">
        {/* Header */}
        <div className="aehp-crop-header">
          <div>
            <h3 className="aehp-crop-title">
              {modalTitle} <span className="aehp-crop-badge">{sizeBadge}</span>
            </h3>
            <p className="aehp-crop-sub">
              Drag image to adjust framing &amp; use zoom so it fits the exact storefront frame size.
            </p>
          </div>
          <button
            type="button"
            className="aehp-crop-close"
            onClick={onCancel}
            aria-label="Close crop modal"
          >
            <X size={18} />
          </button>
        </div>

        {/* Interactive Crop Viewport */}
        <div className="aehp-crop-stage-wrap">
          <div
            ref={viewportRef}
            className={`aehp-crop-viewport ${mode === 'collection' || mode === 'plain' ? 'portrait' : ''} ${dragging ? 'dragging' : ''}`}
            style={{ aspectRatio: String(aspectRatio) }}
            onPointerDown={handlePointerDown}
            onPointerMove={handlePointerMove}
            onPointerUp={handlePointerUp}
            onPointerCancel={handlePointerUp}
            onWheel={handleWheel}
          >
            <img
              ref={imgRef}
              src={imageSrc}
              alt="Crop preview"
              crossOrigin="anonymous"
              draggable={false}
              onLoad={handleImageLoad}
              className="aehp-crop-img"
              style={
                imgSize.width
                  ? {
                      width: `${dw}px`,
                      height: `${dh}px`,
                      left: `${imgLeft}px`,
                      top: `${imgTop}px`
                    }
                  : { opacity: 0 }
              }
            />

            {/* Rule-of-thirds grid lines */}
            <div className="aehp-crop-grid" aria-hidden="true">
              <span className="aehp-cg-v v1" />
              <span className="aehp-cg-v v2" />
              <span className="aehp-cg-h h1" />
              <span className="aehp-cg-h h2" />
            </div>

            {/* Live Safe-Area Text Guide */}
            {showGuide && mode === 'hero' && (
              <div className="aehp-crop-hero-guide" aria-hidden="true">
                <div className="aehp-crop-guide-overlay" />
                <div className="aehp-crop-guide-left">
                  <span className="aehp-crop-g-badge">• {slideBadge || 'New Season'}</span>
                  <div className="aehp-crop-g-title">
                    {(slideTitleLines.length > 0 ? slideTitleLines : ['Hero Headline']).map((line, i) => (
                      <span key={i}>{line}</span>
                    ))}
                  </div>
                  {slideSubtitle && <p className="aehp-crop-g-sub">{slideSubtitle}</p>}
                  <div className="aehp-crop-g-btns">
                    <span className="aehp-crop-g-btn primary">{primaryBtnText || 'View Our Collection'}</span>
                    <span className="aehp-crop-g-btn secondary">{secondaryBtnText || 'Explore Collections'}</span>
                  </div>
                </div>
                {metrics.length > 0 && (
                  <div className="aehp-crop-guide-metrics">
                    {metrics.slice(0, 3).map((m, idx) => (
                      <div key={idx} className="aehp-crop-g-metric">
                        <strong>
                          {m.value}
                          {m.showStar ? ' ★' : ''}
                        </strong>
                        <span>{m.label}</span>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}

            {showGuide && mode === 'collection' && (
              <div className="aehp-crop-col-guide" aria-hidden="true">
                <span className="aehp-crop-col-badge">{collectionBadge || 'New Season'}</span>
                <div className="aehp-crop-col-caption">
                  {collectionCaption || 'Collection caption appears here.'}
                </div>
              </div>
            )}

            {/* Drag hint pill */}
            <span className="aehp-crop-drag-hint">
              <Move size={12} />
              <span>Drag to position</span>
            </span>
          </div>
        </div>

        {/* Controls Bar */}
        <div className="aehp-crop-controls">
          <div className="aehp-crop-zoom-group">
            <button
              type="button"
              className="aehp-crop-icon-btn"
              onClick={() => handleZoomChange(Number((zoom - 0.15).toFixed(2)))}
              disabled={zoom <= 1}
              aria-label="Zoom out"
            >
              <ZoomOut size={15} />
            </button>
            <input
              type="range"
              min="1"
              max="3"
              step="0.02"
              value={zoom}
              onChange={(e) => handleZoomChange(parseFloat(e.target.value))}
              className="aehp-crop-slider"
              aria-label="Zoom level"
            />
            <button
              type="button"
              className="aehp-crop-icon-btn"
              onClick={() => handleZoomChange(Number((zoom + 0.15).toFixed(2)))}
              disabled={zoom >= 3}
              aria-label="Zoom in"
            >
              <ZoomIn size={15} />
            </button>
            <span className="aehp-crop-zoom-val">{Math.round(zoom * 100)}%</span>
          </div>

          <div className="aehp-crop-meta-actions">
            {cropNaturalW > 0 && (
              <span className="aehp-crop-dims">
                Selected area: {cropNaturalW} × {cropNaturalH} px
              </span>
            )}
            {(mode === 'hero' || mode === 'collection') && (
              <button
                type="button"
                className={`aehp-crop-toggle-btn ${showGuide ? 'active' : ''}`}
                onClick={() => setShowGuide((g) => !g)}
              >
                {showGuide ? <Eye size={14} /> : <EyeOff size={14} />}
                <span>Layout Guide</span>
              </button>
            )}
            <button type="button" className="aehp-crop-toggle-btn" onClick={handleReset}>
              <RotateCcw size={13} />
              <span>Reset</span>
            </button>
          </div>
        </div>

        {/* Footer Actions */}
        {cropError && (
          <div className="aehp-toast error" style={{ margin: '10px 22px 0' }}>
            {cropError}
          </div>
        )}
        <div className="aehp-crop-footer">
          <button type="button" className="aehp-crop-cancel-btn" onClick={onCancel} disabled={processing}>
            Cancel
          </button>
          <button
            type="button"
            className="aehp-crop-apply-btn"
            onClick={handleApplyCrop}
            disabled={processing || !imgSize.width}
          >
            <Crop size={15} />
            <span>{processing ? 'Applying Crop...' : 'Apply Cropped Image'}</span>
          </button>
        </div>
      </div>
    </div>
  );
};

export default HeroImageCropModal;
