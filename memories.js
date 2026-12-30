/* ==========================================================================
   between us — Memories Gallery & Wallpaper Engine (IndexedDB + Auto WebP + Crop)
   • Stores unlimited 3:4 cropped WebP photos in IndexedDB
   • Stores custom App Wallpaper (WebP) in IndexedDB
   • Interactive Touch Drag + Pinch Zoom + Slider Cropper
   ========================================================================== */

(function () {
  'use strict';

  const DB_NAME = 'between_us_media_db';
  const DB_VERSION = 1;
  const STORE_PHOTOS = 'photos';
  const STORE_WALLPAPER = 'wallpaper';

  function openMediaDB() {
    return new Promise((resolve, reject) => {
      const req = indexedDB.open(DB_NAME, DB_VERSION);
      req.onupgradeneeded = (e) => {
        const db = e.target.result;
        if (!db.objectStoreNames.contains(STORE_PHOTOS)) {
          db.createObjectStore(STORE_PHOTOS, { keyPath: 'id' });
        }
        if (!db.objectStoreNames.contains(STORE_WALLPAPER)) {
          db.createObjectStore(STORE_WALLPAPER, { keyPath: 'id' });
        }
      };
      req.onsuccess = () => resolve(req.result);
      req.onerror = () => reject(req.error);
    });
  }

  async function getAllPhotos() {
    try {
      const db = await openMediaDB();
      return await new Promise((resolve, reject) => {
        const tx = db.transaction(STORE_PHOTOS, 'readonly');
        const req = tx.objectStore(STORE_PHOTOS).getAll();
        req.onsuccess = () => {
          const list = req.result || [];
          list.sort((a, b) => a.addedAt - b.addedAt);
          resolve(list);
        };
        req.onerror = () => reject(req.error);
      });
    } catch {
      return [];
    }
  }

  async function savePhotoRecord(record) {
    const db = await openMediaDB();
    return new Promise((resolve, reject) => {
      const tx = db.transaction(STORE_PHOTOS, 'readwrite');
      tx.objectStore(STORE_PHOTOS).put(record);
      tx.oncomplete = () => resolve();
      tx.onerror = () => reject(tx.error);
    });
  }

  async function deletePhotoRecord(id) {
    const db = await openMediaDB();
    return new Promise((resolve, reject) => {
      const tx = db.transaction(STORE_PHOTOS, 'readwrite');
      tx.objectStore(STORE_PHOTOS).delete(id);
      tx.oncomplete = () => resolve();
      tx.onerror = () => reject(tx.error);
    });
  }

  async function getWallpaperRecord() {
    try {
      const db = await openMediaDB();
      return await new Promise((resolve, reject) => {
        const tx = db.transaction(STORE_WALLPAPER, 'readonly');
        const req = tx.objectStore(STORE_WALLPAPER).get('current');
        req.onsuccess = () => resolve(req.result || null);
        req.onerror = () => reject(req.error);
      });
    } catch {
      return null;
    }
  }

  async function saveWallpaperRecord(blob) {
    const db = await openMediaDB();
    return new Promise((resolve, reject) => {
      const tx = db.transaction(STORE_WALLPAPER, 'readwrite');
      tx.objectStore(STORE_WALLPAPER).put({
        id: 'current',
        blob,
        sizeBytes: blob.size,
        mime: blob.type,
        updatedAt: Date.now()
      });
      tx.oncomplete = () => resolve();
      tx.onerror = () => reject(tx.error);
    });
  }

  async function clearWallpaperRecord() {
    const db = await openMediaDB();
    return new Promise((resolve, reject) => {
      const tx = db.transaction(STORE_WALLPAPER, 'readwrite');
      tx.objectStore(STORE_WALLPAPER).delete('current');
      tx.oncomplete = () => resolve();
      tx.onerror = () => reject(tx.error);
    });
  }

  function loadImageFromFile(file) {
    return new Promise((resolve, reject) => {
      const url = URL.createObjectURL(file);
      const img = new Image();
      img.onload = () => {
        URL.revokeObjectURL(url);
        resolve(img);
      };
      img.onerror = (err) => {
        URL.revokeObjectURL(url);
        reject(err);
      };
      img.src = url;
    });
  }

  /**
   * Encodes a canvas to compact WebP (quality 0.80), with compact JPEG fallback
   * for older WebKit builds that return image/png when asked for image/webp.
   */
  function canvasToCompactWebP(canvas, quality = 0.80) {
    return new Promise((resolve, reject) => {
      canvas.toBlob((blob) => {
        if (blob && blob.type === 'image/webp') {
          resolve(blob);
          return;
        }
        // Fallback so we never store huge PNGs on older WebKit
        canvas.toBlob((jpgBlob) => {
          if (jpgBlob) resolve(jpgBlob);
          else if (blob) resolve(blob);
          else reject(new Error('Canvas encode failed'));
        }, 'image/jpeg', 0.82);
      }, 'image/webp', quality);
    });
  }

  /**
   * Center-crops an image automatically to targetOutWidth x targetOutHeight WebP
   * (used when user taps "Auto-fit All" on a large batch of selected photos).
   */
  async function autoCenterCropToWebP(file, outW = 540, outH = 720) {
    const img = await loadImageFromFile(file);
    const iw = img.naturalWidth || img.width;
    const ih = img.naturalHeight || img.height;
    const targetAspect = outW / outH;
    const imgAspect = iw / ih;

    let sx = 0;
    let sy = 0;
    let sw = iw;
    let sh = ih;

    if (imgAspect > targetAspect) {
      sw = ih * targetAspect;
      sx = (iw - sw) / 2;
    } else {
      sh = iw / targetAspect;
      sy = (ih - sh) / 2;
    }

    const canvas = document.createElement('canvas');
    canvas.width = outW;
    canvas.height = outH;
    const ctx = canvas.getContext('2d');
    ctx.imageSmoothingEnabled = true;
    ctx.imageSmoothingQuality = 'high';
    ctx.drawImage(img, sx, sy, sw, sh, 0, 0, outW, outH);
    return canvasToCompactWebP(canvas, 0.80);
  }

  /**
   * Interactive Cropper Controller attached to #cropViewport & #cropCanvas
   * Supports mouse drag, 1-finger touch pan, 2-finger pinch zoom, and zoom range slider.
   */
  function createInteractiveCropper(dom) {
    const ctx = dom.canvas.getContext('2d');
    let activeImg = null;
    let mode = 'memory'; // 'memory' (3:4 -> 540x720) | 'wallpaper' (9:18 -> 720x1440)
    let outW = 540;
    let outH = 720;

    // Transform state in output-canvas coordinate space
    let minScale = 1;
    let zoomFactor = 1; // 1.0 .. 3.5
    let panX = 0;       // center offset in output pixels
    let panY = 0;

    function clampPan() {
      if (!activeImg) return;
      const iw = activeImg.naturalWidth || activeImg.width;
      const ih = activeImg.naturalHeight || activeImg.height;
      const scale = minScale * zoomFactor;
      const drawnW = iw * scale;
      const drawnH = ih * scale;
      const maxX = Math.max(0, (drawnW - outW) / 2);
      const maxY = Math.max(0, (drawnH - outH) / 2);
      panX = Math.max(-maxX, Math.min(maxX, panX));
      panY = Math.max(-maxY, Math.min(maxY, panY));
    }

    function draw() {
      if (!activeImg) return;
      clampPan();
      ctx.clearRect(0, 0, outW, outH);
      ctx.imageSmoothingEnabled = true;
      ctx.imageSmoothingQuality = 'high';

      const iw = activeImg.naturalWidth || activeImg.width;
      const ih = activeImg.naturalHeight || activeImg.height;
      const scale = minScale * zoomFactor;
      const drawnW = iw * scale;
      const drawnH = ih * scale;
      const dx = (outW - drawnW) / 2 + panX;
      const dy = (outH - drawnH) / 2 + panY;

      ctx.drawImage(activeImg, dx, dy, drawnW, drawnH);
    }

    async function loadFile(file, cropMode = 'memory') {
      mode = cropMode;
      if (mode === 'wallpaper') {
        const isMobileScreen = window.innerWidth <= 480 && window.innerHeight > window.innerWidth;
        const ratio = isMobileScreen
          ? Math.min(0.62, Math.max(0.40, window.innerWidth / window.innerHeight))
          : (9 / 19.5);
        outW = 720;
        outH = Math.round(720 / ratio);
        dom.viewport.setAttribute('data-aspect', 'wallpaper');
        dom.viewport.style.aspectRatio = `${outW} / ${outH}`;
      } else {
        outW = 540;
        outH = 720;
        dom.viewport.setAttribute('data-aspect', 'memory');
        dom.viewport.style.aspectRatio = '3 / 4';
      }

      dom.canvas.width = outW;
      dom.canvas.height = outH;

      activeImg = await loadImageFromFile(file);
      const iw = activeImg.naturalWidth || activeImg.width;
      const ih = activeImg.naturalHeight || activeImg.height;
      minScale = Math.max(outW / iw, outH / ih);
      zoomFactor = 1;
      panX = 0;
      panY = 0;
      dom.zoomSlider.value = '100';
      draw();
    }

    function setZoomPercent(pct) {
      zoomFactor = Math.max(1, Math.min(3.5, pct / 100));
      draw();
    }

    dom.zoomSlider.addEventListener('input', () => {
      setZoomPercent(Number(dom.zoomSlider.value));
    });

    // Mouse & Touch Drag + Pinch-to-Zoom
    let isDragging = false;
    let lastX = 0;
    let lastY = 0;
    let pinchStartDist = 0;
    let pinchStartZoom = 1;

    function clientToCanvasRatio() {
      const rect = dom.canvas.getBoundingClientRect();
      return rect.width > 0 ? outW / rect.width : 1;
    }

    dom.viewport.addEventListener('mousedown', (e) => {
      isDragging = true;
      lastX = e.clientX;
      lastY = e.clientY;
    });

    window.addEventListener('mousemove', (e) => {
      if (!isDragging || !activeImg) return;
      const ratio = clientToCanvasRatio();
      panX += (e.clientX - lastX) * ratio;
      panY += (e.clientY - lastY) * ratio;
      lastX = e.clientX;
      lastY = e.clientY;
      draw();
    });

    window.addEventListener('mouseup', () => {
      isDragging = false;
    });

    dom.viewport.addEventListener('touchstart', (e) => {
      if (!activeImg) return;
      if (e.touches.length === 1) {
        isDragging = true;
        lastX = e.touches[0].clientX;
        lastY = e.touches[0].clientY;
      } else if (e.touches.length === 2) {
        isDragging = false;
        pinchStartDist = Math.hypot(
          e.touches[0].clientX - e.touches[1].clientX,
          e.touches[0].clientY - e.touches[1].clientY
        );
        pinchStartZoom = zoomFactor;
      }
    }, { passive: true });

    dom.viewport.addEventListener('touchmove', (e) => {
      if (!activeImg) return;
      if (e.touches.length === 1 && isDragging) {
        e.preventDefault();
        const ratio = clientToCanvasRatio();
        panX += (e.touches[0].clientX - lastX) * ratio;
        panY += (e.touches[0].clientY - lastY) * ratio;
        lastX = e.touches[0].clientX;
        lastY = e.touches[0].clientY;
        draw();
      } else if (e.touches.length === 2 && pinchStartDist > 0) {
        e.preventDefault();
        const dist = Math.hypot(
          e.touches[0].clientX - e.touches[1].clientX,
          e.touches[0].clientY - e.touches[1].clientY
        );
        zoomFactor = Math.max(1, Math.min(3.5, pinchStartZoom * (dist / pinchStartDist)));
        dom.zoomSlider.value = String(Math.round(zoomFactor * 100));
        draw();
      }
    }, { passive: false });

    dom.viewport.addEventListener('touchend', () => {
      isDragging = false;
      pinchStartDist = 0;
    });

    // Mouse wheel zoom support for desktop preview
    dom.viewport.addEventListener('wheel', (e) => {
      if (!activeImg) return;
      e.preventDefault();
      const delta = e.deltaY < 0 ? 0.08 : -0.08;
      zoomFactor = Math.max(1, Math.min(3.5, zoomFactor + delta));
      dom.zoomSlider.value = String(Math.round(zoomFactor * 100));
      draw();
    }, { passive: false });

    async function exportWebPBlob() {
      draw();
      return canvasToCompactWebP(dom.canvas, 0.80);
    }

    function clear() {
      activeImg = null;
    }

    return {
      loadFile,
      exportWebPBlob,
      clear
    };
  }

  window.BetweenUsMedia = {
    getAllPhotos,
    savePhotoRecord,
    deletePhotoRecord,
    getWallpaperRecord,
    saveWallpaperRecord,
    clearWallpaperRecord,
    autoCenterCropToWebP,
    createInteractiveCropper
  };
})();
