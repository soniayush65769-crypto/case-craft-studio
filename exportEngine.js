/* ==========================================================================
   CaseCraft Studio — High-Resolution HTML5 Canvas Export & Thumbnail Engine
   ========================================================================== */
(function (global) {
  const CaseCraft = (global.CaseCraft = global.CaseCraft || {});

  function loadImage(src) {
    return new Promise((resolve, reject) => {
      const img = new Image();
      img.onload = () => resolve(img);
      img.onerror = (err) => reject(err);
      img.src = src;
    });
  }

  function drawRoundedRectPath(ctx, x, y, w, h, r) {
    const radius = Math.min(r, w / 2, h / 2);
    ctx.beginPath();
    ctx.moveTo(x + radius, y);
    ctx.lineTo(x + w - radius, y);
    ctx.quadraticCurveTo(x + w, y, x + w, y + radius);
    ctx.lineTo(x + w, y + h - radius);
    ctx.quadraticCurveTo(x + w, y + h, x + w - radius, y + h);
    ctx.lineTo(x + radius, y + h);
    ctx.quadraticCurveTo(x, y + h, x, y + h - radius);
    ctx.lineTo(x, y + radius);
    ctx.quadraticCurveTo(x, y, x + radius, y);
    ctx.closePath();
  }

  async function renderDesignToCanvas(design, customModels = [], options = {}) {
    const includeMockupFrame = options.includeMockupFrame !== false;
    const targetHeight = options.height || 1600;

    const model = CaseCraft.Catalog.getModelById(design.modelId, customModels);
    const bumper = CaseCraft.Catalog.getBumperById(design.bumperId);
    const caseType = CaseCraft.Catalog.getCaseTypeById(design.caseTypeId);
    const aspect = model.widthMm / model.heightMm;

    // Match the studio artboard reference height (approx 490px at 240px width)
    const refW = 240;
    const refH = Math.round(refW / aspect);

    const artH = includeMockupFrame ? Math.round(targetHeight * 0.88) : targetHeight;
    const artW = Math.round(artH * aspect);
    const scale = artW / refW;

    const bumperPad = includeMockupFrame ? Math.round((caseType.bumperPad || 10) * scale) : 0;
    const outerPad = includeMockupFrame ? Math.round(targetHeight * 0.04) : 0;

    const canvasW = artW + bumperPad * 2 + outerPad * 2;
    const canvasH = artH + bumperPad * 2 + outerPad * 2;

    const canvas = document.createElement('canvas');
    canvas.width = canvasW;
    canvas.height = canvasH;
    const ctx = canvas.getContext('2d');

    const outerX = outerPad;
    const outerY = outerPad;
    const outerW = artW + bumperPad * 2;
    const outerH = artH + bumperPad * 2;
    const outerRadius = (model.cornerRadiusPct / 100) * outerW;

    const artX = outerX + bumperPad;
    const artY = outerY + bumperPad;
    const artRadius = Math.max(8 * scale, outerRadius - bumperPad * 0.7);

    // 1. Optional Studio Mockup Backdrop & Bumper Shell
    if (includeMockupFrame) {
      ctx.fillStyle = '#f3f3f0';
      ctx.fillRect(0, 0, canvasW, canvasH);

      ctx.save();
      ctx.shadowColor = 'rgba(17, 18, 22, 0.28)';
      ctx.shadowBlur = 32 * scale;
      ctx.shadowOffsetY = 14 * scale;
      drawRoundedRectPath(ctx, outerX, outerY, outerW, outerH, outerRadius);
      ctx.fillStyle = bumper.hex;
      ctx.fill();
      ctx.restore();

      drawRoundedRectPath(ctx, outerX, outerY, outerW, outerH, outerRadius);
      ctx.lineWidth = Math.max(1.5, 1.5 * scale);
      ctx.strokeStyle = bumper.border;
      ctx.stroke();
    }

    // 2. Clip to Artboard Surface
    ctx.save();
    drawRoundedRectPath(ctx, artX, artY, artW, artH, artRadius);
    ctx.clip();

    // 2a. Background Fill
    if (design.bgMode === 'transparent') {
      ctx.fillStyle = 'rgba(255,255,255,0.18)';
      ctx.fillRect(artX, artY, artW, artH);
    } else if (design.bgMode === 'gradient') {
      const rad = ((design.gradAngle || 135) - 90) * (Math.PI / 180);
      const cx = artX + artW / 2;
      const cy = artY + artH / 2;
      const len = Math.hypot(artW, artH) / 2;
      const gx1 = cx - Math.cos(rad) * len;
      const gy1 = cy - Math.sin(rad) * len;
      const gx2 = cx + Math.cos(rad) * len;
      const gy2 = cy + Math.sin(rad) * len;
      const grad = ctx.createLinearGradient(gx1, gy1, gx2, gy2);
      grad.addColorStop(0, design.grad1 || '#4f46e5');
      grad.addColorStop(0.5, design.grad2 || '#9333ea');
      grad.addColorStop(1, design.grad3 || '#ff5a36');
      ctx.fillStyle = grad;
      ctx.fillRect(artX, artY, artW, artH);
    } else {
      ctx.fillStyle = design.bgColor || '#ffffff';
      ctx.fillRect(artX, artY, artW, artH);
    }

    // 2b. Procedural Pattern Overlay
    if (design.patternId && design.patternId !== 'none') {
      const svgStr = CaseCraft.Assets.buildPatternTileSvg(
        design.patternId,
        design.patternColor || '#111216',
        design.patternOpacity ?? 0.2
      );
      if (svgStr) {
        try {
          const patImg = await loadImage(CaseCraft.Assets.svgToDataUri(svgStr));
          const patMeta = CaseCraft.Assets.PATTERNS.find((p) => p.id === design.patternId);
          const tilePx = (patMeta?.size || 48) * scale;
          const off = document.createElement('canvas');
          off.width = Math.max(12, Math.round(tilePx));
          off.height = Math.max(12, Math.round(tilePx));
          off.getContext('2d').drawImage(patImg, 0, 0, off.width, off.height);
          const pat = ctx.createPattern(off, 'repeat');
          if (pat) {
            ctx.fillStyle = pat;
            ctx.fillRect(artX, artY, artW, artH);
          }
        } catch (_) {}
      }
    }

    // 2c. Render User Layers
    const centerX = artX + artW / 2;
    const centerY = artY + artH / 2;

    for (const layer of design.layers || []) {
      ctx.save();
      ctx.globalAlpha = layer.opacity ?? 1;
      const lx = centerX + (layer.x || 0) * scale;
      const ly = centerY + (layer.y || 0) * scale;
      ctx.translate(lx, ly);
      ctx.rotate(((layer.rotation || 0) * Math.PI) / 180);
      if (layer.flipX) ctx.scale(-1, 1);

      const lw = (layer.width || 80) * scale;
      const lh = (layer.height || 80) * scale;

      if (layer.type === 'image' && layer.src) {
        try {
          const img = await loadImage(layer.src);
          const b = layer.brightness ?? 100;
          const c = layer.contrast ?? 100;
          const s = layer.saturate ?? 100;
          const g = layer.grayscale ?? 0;
          if ('filter' in ctx) {
            ctx.filter = `brightness(${b}%) contrast(${c}%) saturate(${s}%) grayscale(${g}%)`;
          }
          // Object-fit cover crop calculation
          const imgRatio = img.width / img.height;
          const boxRatio = lw / lh;
          let sx = 0, sy = 0, sw = img.width, sh = img.height;
          if (imgRatio > boxRatio) {
            sw = img.height * boxRatio;
            sx = (img.width - sw) / 2;
          } else {
            sh = img.width / boxRatio;
            sy = (img.height - sh) / 2;
          }
          if (layer.cornerRadius) {
            drawRoundedRectPath(ctx, -lw / 2, -lh / 2, lw, lh, layer.cornerRadius * scale);
            ctx.clip();
          }
          ctx.drawImage(img, sx, sy, sw, sh, -lw / 2, -lh / 2, lw, lh);
          ctx.filter = 'none';
        } catch (_) {}
      } else if (layer.type === 'sticker' && layer.stickerId) {
        const stk = CaseCraft.Assets.getStickerById(layer.stickerId);
        if (stk) {
          try {
            const img = await loadImage(CaseCraft.Assets.svgToDataUri(stk.svg));
            ctx.drawImage(img, -lw / 2, -lh / 2, lw, lh);
          } catch (_) {}
        }
      } else if (layer.type === 'text') {
        const fontObj = CaseCraft.Assets.getFontById(layer.fontId);
        const fSize = (layer.fontSize || 24) * scale;
        ctx.font = `${fontObj.weight} ${fSize}px ${fontObj.css}`;
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';

        const lines = String(layer.text || '').split('\n');
        const lineHeight = fSize * 1.15;
        const totalH = lines.length * lineHeight;

        // Optional badge pill background
        if (layer.badgeBg && layer.badgeBg !== 'transparent') {
          let maxW = 0;
          lines.forEach((line) => {
            maxW = Math.max(maxW, ctx.measureText(line).width);
          });
          const padX = 14 * scale;
          const padY = 8 * scale;
          drawRoundedRectPath(
            ctx,
            -maxW / 2 - padX,
            -totalH / 2 - padY,
            maxW + padX * 2,
            totalH + padY * 2,
            10 * scale
          );
          ctx.fillStyle = layer.badgeBg;
          ctx.fill();
        }

        if (layer.shadow) {
          ctx.shadowColor = 'rgba(0,0,0,0.38)';
          ctx.shadowBlur = 8 * scale;
          ctx.shadowOffsetY = 3 * scale;
        }

        lines.forEach((line, idx) => {
          const yOff = -totalH / 2 + lineHeight * (idx + 0.5);
          if (layer.strokeWidth > 0) {
            ctx.lineWidth = layer.strokeWidth * 2 * scale;
            ctx.strokeStyle = layer.strokeColor || '#111216';
            ctx.lineJoin = 'round';
            ctx.strokeText(line, 0, yOff);
          }
          ctx.fillStyle = layer.color || '#111216';
          ctx.fillText(line, 0, yOff);
        });
      }

      ctx.restore();
    }

    // 2d. Optional MagSafe Ring Overlay
    if (design.magsafeRing && design.magsafeRing !== 'none') {
      const magSvg = CaseCraft.PhoneRenderer.getMagSafeSvg(design.magsafeRing);
      if (magSvg) {
        try {
          const mImg = await loadImage(CaseCraft.Assets.svgToDataUri(magSvg));
          ctx.drawImage(mImg, artX, artY, artW, artH);
        } catch (_) {}
      }
    }

    // 2e. Camera Module Cutout Overlay
    if (includeMockupFrame || options.includeCameraCutout) {
      const camSpec = CaseCraft.PhoneRenderer.getCameraSpec(model.camera, bumper.hex);
      try {
        const camImg = await loadImage(CaseCraft.Assets.svgToDataUri(camSpec.svg));
        ctx.drawImage(camImg, artX, artY, artW, artH);
      } catch (_) {}
    }

    ctx.restore();
    return canvas;
  }

  async function renderThumbnailDataUrl(design, customModels = []) {
    const canvas = await renderDesignToCanvas(design, customModels, {
      includeMockupFrame: true,
      height: 360
    });
    return canvas.toDataURL('image/png');
  }

  async function downloadPng(design, customModels = [], mode = 'mockup') {
    const model = CaseCraft.Catalog.getModelById(design.modelId, customModels);
    const includeMockupFrame = mode === 'mockup';
    const canvas = await renderDesignToCanvas(design, customModels, {
      includeMockupFrame,
      includeCameraCutout: true,
      height: 1800
    });
    const url = canvas.toDataURL('image/png');
    const a = document.createElement('a');
    const slug = `${model.brandName}-${model.name}`.toLowerCase().replace(/[^a-z0-9]+/g, '-');
    a.href = url;
    a.download = `casecraft-${slug}-${mode}.png`;
    document.body.appendChild(a);
    a.click();
    a.remove();
  }

  CaseCraft.ExportEngine = {
    renderDesignToCanvas,
    renderThumbnailDataUrl,
    downloadPng
  };
})(window);
