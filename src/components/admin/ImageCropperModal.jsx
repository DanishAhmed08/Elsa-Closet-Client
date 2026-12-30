import React, { useState, useRef, useEffect, useCallback } from 'react';
import { X, ZoomIn, ZoomOut, RotateCw, Check, Circle, Square, Sparkles } from 'lucide-react';
import './ImageCropperModal.css';

// Instagram & Facebook standard Profile Picture dimensions
const CROP_SIZE = 280; // Viewport crop box dimension (280x280 px)
const OUTPUT_SIZE = 1080; // High-res 1:1 HD export (1080x1080 px)

const ImageCropperModal = ({ isOpen, imageSrc, onClose, onSave, isUploading }) => {
  const [zoom, setZoom] = useState(1);
  const [position, setPosition] = useState({ x: 0, y: 0 });
  const [rotation, setRotation] = useState(0);
  const [cropShape, setCropShape] = useState('circle'); // 'circle' (Insta/FB DP) or 'square' (1:1)
  const [isDragging, setIsDragging] = useState(false);
  const [dragStart, setDragStart] = useState({ x: 0, y: 0 });
  const [naturalSize, setNaturalSize] = useState({ width: 0, height: 0 });

  const imgRef = useRef(null);
  const containerRef = useRef(null);

  // Reset transforms whenever a new image is loaded
  useEffect(() => {
    if (isOpen) {
      setZoom(1);
      setPosition({ x: 0, y: 0 });
      setRotation(0);
      setIsDragging(false);
    }
  }, [isOpen, imageSrc]);

  // Handle image load to capture actual dimensions
  const handleImageLoaded = (e) => {
    const { naturalWidth, naturalHeight } = e.target;
    setNaturalSize({ width: naturalWidth, height: naturalHeight });
  };

  // Calculate base display size to cover 1:1 crop box perfectly (object-fit: cover equivalent)
  const aspect = naturalSize.width && naturalSize.height
    ? naturalSize.width / naturalSize.height
    : 1;

  let baseW = CROP_SIZE;
  let baseH = CROP_SIZE;
  if (aspect >= 1) {
    // Landscape: fill height, expand width
    baseH = CROP_SIZE;
    baseW = CROP_SIZE * aspect;
  } else {
    // Portrait: fill width, expand height
    baseW = CROP_SIZE;
    baseH = CROP_SIZE / aspect;
  }

  // Mouse Drag handlers
  const handleMouseDown = (e) => {
    if (e.button !== 0) return; // Only left click
    setIsDragging(true);
    setDragStart({
      x: e.clientX - position.x,
      y: e.clientY - position.y,
    });
  };

  const handleMouseMove = useCallback((e) => {
    if (!isDragging) return;
    setPosition({
      x: e.clientX - dragStart.x,
      y: e.clientY - dragStart.y,
    });
  }, [isDragging, dragStart]);

  const handleMouseUp = useCallback(() => {
    setIsDragging(false);
  }, []);

  // Touch handlers for mobile / touchpads
  const handleTouchStart = (e) => {
    if (e.touches.length === 1) {
      setIsDragging(true);
      setDragStart({
        x: e.touches[0].clientX - position.x,
        y: e.touches[0].clientY - position.y,
      });
    }
  };

  const handleTouchMove = useCallback((e) => {
    if (!isDragging || e.touches.length !== 1) return;
    setPosition({
      x: e.touches[0].clientX - dragStart.x,
      y: e.touches[0].clientY - dragStart.y,
    });
  }, [isDragging, dragStart]);

  const handleTouchEnd = useCallback(() => {
    setIsDragging(false);
  }, []);

  // Mousewheel Zoom
  const handleWheel = (e) => {
    e.preventDefault();
    const zoomFactor = -e.deltaY * 0.0015;
    setZoom((prev) => Math.min(Math.max(1, prev + zoomFactor), 3.5));
  };

  // Attach global mouse listeners while dragging
  useEffect(() => {
    if (isDragging) {
      window.addEventListener('mousemove', handleMouseMove);
      window.addEventListener('mouseup', handleMouseUp);
      window.addEventListener('touchmove', handleTouchMove);
      window.addEventListener('touchend', handleTouchEnd);
    }
    return () => {
      window.removeEventListener('mousemove', handleMouseMove);
      window.removeEventListener('mouseup', handleMouseUp);
      window.removeEventListener('touchmove', handleTouchMove);
      window.removeEventListener('touchend', handleTouchEnd);
    };
  }, [isDragging, handleMouseMove, handleMouseUp, handleTouchMove, handleTouchEnd]);

  // Rotate by 90 degrees
  const handleRotate = () => {
    setRotation((prev) => (prev + 90) % 360);
  };

  // Perform canvas cropping and export as File with exact 1:1 Instagram/FB DP resolution
  const handleCropAndSave = () => {
    const img = imgRef.current;
    if (!img) return;

    const canvas = document.createElement('canvas');
    canvas.width = OUTPUT_SIZE;
    canvas.height = OUTPUT_SIZE;
    const ctx = canvas.getContext('2d');

    if (!ctx) return;

    // Enable high quality image smoothing
    ctx.imageSmoothingEnabled = true;
    ctx.imageSmoothingQuality = 'high';

    // Center canvas origin
    ctx.translate(OUTPUT_SIZE / 2, OUTPUT_SIZE / 2);
    ctx.rotate((rotation * Math.PI) / 180);

    // Exact scale ratio from display viewport to 1080x1080 canvas
    const scaleFactor = (OUTPUT_SIZE / CROP_SIZE) * zoom;
    ctx.scale(scaleFactor, scaleFactor);

    // Translate by user drag offset
    ctx.translate(position.x, position.y);

    // Draw image centered matching the screen layout exactly
    ctx.drawImage(img, -baseW / 2, -baseH / 2, baseW, baseH);

    canvas.toBlob((blob) => {
      if (!blob) return;
      const file = new File([blob], 'profile-avatar-1x1.jpg', {
        type: 'image/jpeg',
        lastModified: Date.now(),
      });
      onSave(file);
    }, 'image/jpeg', 0.95);
  };

  if (!isOpen || !imageSrc) return null;

  return (
    <div className="cropper-modal-overlay" onClick={() => !isUploading && onClose()}>
      <div className="cropper-modal-card" onClick={(e) => e.stopPropagation()}>
        
        {/* Header */}
        <div className="cropper-modal-header">
          <div className="cropper-header-info">
            <h3 className="cropper-modal-title">Adjust Profile Photo</h3>
            <div className="cropper-aspect-pill">
              <Sparkles size={11} />
              <span>1:1 Aspect Ratio (Instagram / Facebook DP)</span>
            </div>
          </div>
          <button
            type="button"
            className="cropper-close-btn"
            onClick={onClose}
            disabled={isUploading}
            aria-label="Close"
          >
            <X size={18} />
          </button>
        </div>

        {/* Shape Switcher: Circle (Insta/FB DP) vs Square (1:1) */}
        <div className="cropper-shape-bar">
          <span className="cropper-shape-label">Crop Mode:</span>
          <div className="cropper-shape-toggle-group">
            <button
              type="button"
              className={`cropper-shape-btn ${cropShape === 'circle' ? 'active' : ''}`}
              onClick={() => setCropShape('circle')}
              title="Instagram & Facebook Circular DP"
            >
              <Circle size={13} />
              <span>Circle DP</span>
            </button>
            <button
              type="button"
              className={`cropper-shape-btn ${cropShape === 'square' ? 'active' : ''}`}
              onClick={() => setCropShape('square')}
              title="Square 1:1 Standard"
            >
              <Square size={13} />
              <span>1:1 Square</span>
            </button>
          </div>
        </div>

        {/* Viewport with interactive draggable image */}
        <div
          ref={containerRef}
          className={`cropper-viewport-wrapper ${isDragging ? 'is-dragging' : ''}`}
          onMouseDown={handleMouseDown}
          onTouchStart={handleTouchStart}
          onWheel={handleWheel}
        >
          <img
            ref={imgRef}
            src={imageSrc}
            alt="Source for cropping"
            onLoad={handleImageLoaded}
            className="cropper-image-target"
            style={{
              width: `${baseW}px`,
              height: `${baseH}px`,
              left: '50%',
              top: '50%',
              marginLeft: `${-baseW / 2}px`,
              marginTop: `${-baseH / 2}px`,
              transform: `translate(${position.x}px, ${position.y}px) rotate(${rotation}deg) scale(${zoom})`,
            }}
            draggable={false}
          />

          {/* Mask: Circular or 1:1 Rounded Square */}
          <div
            className={`cropper-mask-window ${cropShape === 'circle' ? 'is-circle' : 'is-square'}`}
            style={{ width: `${CROP_SIZE}px`, height: `${CROP_SIZE}px` }}
          >
            {/* Rule-of-thirds grid */}
            <div className="cropper-grid-line h1" />
            <div className="cropper-grid-line h2" />
            <div className="cropper-grid-line v1" />
            <div className="cropper-grid-line v2" />
          </div>

          <span className="cropper-hint-text">Drag to re-center • Pinch / scroll to zoom</span>
        </div>

        {/* Controls Toolbar (Zoom Slider + Rotate + Reset) */}
        <div className="cropper-controls-toolbar">
          <div className="cropper-slider-row">
            <button
              type="button"
              className="cropper-icon-btn"
              onClick={() => setZoom((prev) => Math.max(1, prev - 0.2))}
              title="Zoom Out"
            >
              <ZoomOut size={16} />
            </button>
            <input
              type="range"
              min="1"
              max="3.5"
              step="0.05"
              value={zoom}
              onChange={(e) => setZoom(parseFloat(e.target.value))}
              className="cropper-range-slider"
              aria-label="Zoom slider"
            />
            <button
              type="button"
              className="cropper-icon-btn"
              onClick={() => setZoom((prev) => Math.min(3.5, prev + 0.2))}
              title="Zoom In"
            >
              <ZoomIn size={16} />
            </button>
          </div>

          <div className="cropper-actions-row">
            <div className="cropper-left-actions">
              <button
                type="button"
                className="cropper-tool-btn"
                onClick={handleRotate}
                title="Rotate 90 degrees"
              >
                <RotateCw size={13} />
                <span>Rotate 90°</span>
              </button>
            </div>

            <button
              type="button"
              className="cropper-tool-btn reset-btn"
              onClick={() => {
                setPosition({ x: 0, y: 0 });
                setZoom(1);
                setRotation(0);
              }}
              title="Reset position and zoom"
            >
              <span>Reset</span>
            </button>
          </div>
        </div>

        {/* Modal Footer */}
        <div className="cropper-modal-footer">
          <button
            type="button"
            className="cropper-cancel-btn"
            onClick={onClose}
            disabled={isUploading}
          >
            Cancel
          </button>
          <button
            type="button"
            className="cropper-save-btn"
            onClick={handleCropAndSave}
            disabled={isUploading}
          >
            {isUploading ? (
              <span>Saving HD Photo...</span>
            ) : (
              <>
                <Check size={15} />
                <span>Crop & Save (1:1 DP)</span>
              </>
            )}
          </button>
        </div>

      </div>
    </div>
  );
};

export default ImageCropperModal;
