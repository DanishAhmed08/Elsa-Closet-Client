export const makeLogoTransparent = (imgSrc, callback) => {
  const img = new Image();
  img.src = imgSrc;
  img.onload = () => {
    const canvas = document.createElement("canvas");
    canvas.width = img.width;
    canvas.height = img.height;
    const ctx = canvas.getContext("2d");
    ctx.drawImage(img, 0, 0);
    const imgData = ctx.getImageData(0, 0, canvas.width, canvas.height);
    const data = imgData.data;
    
    // First pass: Make white transparent
    for (let i = 0; i < data.length; i += 4) {
      const r = data[i];
      const g = data[i+1];
      const b = data[i+2];
      if (r > 230 && g > 230 && b > 230) {
        data[i+3] = 0;
      }
    }
    ctx.putImageData(imgData, 0, 0);

    // Second pass: Calculate bounding box of non-transparent content
    let minX = canvas.width;
    let minY = canvas.height;
    let maxX = 0;
    let maxY = 0;
    let hasContent = false;

    for (let y = 0; y < canvas.height; y++) {
      for (let x = 0; x < canvas.width; x++) {
        const alpha = data[(y * canvas.width + x) * 4 + 3];
        if (alpha > 0) {
          if (x < minX) minX = x;
          if (x > maxX) maxX = x;
          if (y < minY) minY = y;
          if (y > maxY) maxY = y;
          hasContent = true;
        }
      }
    }

    if (hasContent) {
      // Create cropped canvas
      const croppedCanvas = document.createElement("canvas");
      const croppedWidth = maxX - minX + 1;
      const croppedHeight = maxY - minY + 1;
      croppedCanvas.width = croppedWidth;
      croppedCanvas.height = croppedHeight;
      const croppedCtx = croppedCanvas.getContext("2d");
      
      // Draw cropped area
      croppedCtx.drawImage(canvas, minX, minY, croppedWidth, croppedHeight, 0, 0, croppedWidth, croppedHeight);
      callback(croppedCanvas.toDataURL());
    } else {
      callback(canvas.toDataURL());
    }
  };
  img.onerror = () => {
    callback(imgSrc);
  };
};
