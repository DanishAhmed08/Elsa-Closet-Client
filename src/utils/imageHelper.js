const transparentLogoCache = new Map();
const pendingLogoCallbacks = new Map();
const decodedImageCache = new Set();
const inflightImageDecodes = new Map();

/**
 * Automatically injects Cloudinary on-the-fly format/quality/width optimization
 * (`f_auto,q_auto,w_<width>,c_limit`) for faster, crisp WebP/AVIF delivery
 * while leaving already-transformed or non-Cloudinary URLs untouched.
 */
export const optimizeCloudinaryUrl = (url = '', { width = 720 } = {}) => {
  if (!url || typeof url !== 'string') return url;
  const trimmed = url.trim();
  if (!trimmed.includes('res.cloudinary.com') || !trimmed.includes('/image/upload/')) {
    return trimmed;
  }
  const marker = '/image/upload/';
  const idx = trimmed.indexOf(marker);
  if (idx === -1) return trimmed;
  const after = trimmed.slice(idx + marker.length);
  // Skip if a custom transformation segment already exists before v12345/
  if (after.startsWith('f_') || after.startsWith('q_') || after.startsWith('w_') || after.startsWith('c_')) {
    return trimmed;
  }
  const transform = `f_auto,q_auto,w_${Math.max(200, Number(width) || 720)},c_limit`;
  return `${trimmed.slice(0, idx + marker.length)}${transform}/${after}`;
};

export const isImageDecoded = (url = '') => Boolean(url && decodedImageCache.has(url));

/**
 * Preloads AND decodes an image completely into browser memory before resolving.
 * Prevents partial top-to-bottom progressive painting when swapping images on hover or click.
 */
export const preloadDecodedImage = (url = '') => {
  if (!url || typeof url !== 'string') return Promise.resolve(false);
  if (decodedImageCache.has(url)) return Promise.resolve(true);
  if (inflightImageDecodes.has(url)) return inflightImageDecodes.get(url);

  const promise = new Promise((resolve) => {
    const img = new Image();
    img.decoding = 'async';

    const finish = (ok) => {
      inflightImageDecodes.delete(url);
      if (ok) decodedImageCache.add(url);
      resolve(ok);
    };

    img.onload = () => {
      if (typeof img.decode === 'function') {
        img.decode().then(() => finish(true)).catch(() => finish(true));
      } else {
        finish(true);
      }
    };
    img.onerror = () => finish(false);
    img.src = url;

    if (img.complete && img.naturalWidth > 0) {
      if (typeof img.decode === 'function') {
        img.decode().then(() => finish(true)).catch(() => finish(true));
      } else {
        finish(true);
      }
    }
  });

  inflightImageDecodes.set(url, promise);
  return promise;
};

export const getCachedTransparentLogo = (imgSrc) => {
  if (!imgSrc) return imgSrc;
  return transparentLogoCache.get(imgSrc) || imgSrc;
};

export const makeLogoTransparent = (imgSrc, callback) => {
  if (!imgSrc) return;
  if (transparentLogoCache.has(imgSrc)) {
    callback(transparentLogoCache.get(imgSrc));
    return;
  }

  // Deduplicate simultaneous calls (e.g. Navbar + Footer mounting together)
  if (pendingLogoCallbacks.has(imgSrc)) {
    pendingLogoCallbacks.get(imgSrc).push(callback);
    return;
  }

  pendingLogoCallbacks.set(imgSrc, [callback]);

  const flushCallbacks = (resultUrl) => {
    const cbs = pendingLogoCallbacks.get(imgSrc) || [];
    pendingLogoCallbacks.delete(imgSrc);
    cbs.forEach((cb) => {
      try {
        cb(resultUrl);
      } catch {
        // Ignore unmounted callbacks
      }
    });
  };

  const img = new Image();
  img.decoding = 'async';
  img.src = imgSrc;
  img.onload = () => {
    const canvas = document.createElement('canvas');
    canvas.width = img.width;
    canvas.height = img.height;
    const ctx = canvas.getContext('2d', { willReadFrequently: true });
    ctx.drawImage(img, 0, 0);
    const imgData = ctx.getImageData(0, 0, canvas.width, canvas.height);
    const data = imgData.data;

    let minX = canvas.width;
    let minY = canvas.height;
    let maxX = 0;
    let maxY = 0;
    let hasContent = false;

    for (let y = 0; y < canvas.height; y++) {
      for (let x = 0; x < canvas.width; x++) {
        const idx = (y * canvas.width + x) * 4;
        const r = data[idx];
        const g = data[idx + 1];
        const b = data[idx + 2];
        if (r > 230 && g > 230 && b > 230) {
          data[idx + 3] = 0;
        } else if (data[idx + 3] > 0) {
          if (x < minX) minX = x;
          if (x > maxX) maxX = x;
          if (y < minY) minY = y;
          if (y > maxY) maxY = y;
          hasContent = true;
        }
      }
    }
    ctx.putImageData(imgData, 0, 0);

    let resultUrl;
    if (hasContent) {
      const croppedCanvas = document.createElement('canvas');
      const croppedWidth = maxX - minX + 1;
      const croppedHeight = maxY - minY + 1;
      croppedCanvas.width = croppedWidth;
      croppedCanvas.height = croppedHeight;
      const croppedCtx = croppedCanvas.getContext('2d');
      croppedCtx.drawImage(
        canvas,
        minX,
        minY,
        croppedWidth,
        croppedHeight,
        0,
        0,
        croppedWidth,
        croppedHeight
      );
      resultUrl = croppedCanvas.toDataURL();
    } else {
      resultUrl = canvas.toDataURL();
    }

    transparentLogoCache.set(imgSrc, resultUrl);
    flushCallbacks(resultUrl);
  };
  img.onerror = () => {
    flushCallbacks(imgSrc);
  };
};
