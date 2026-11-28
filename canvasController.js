/* ==========================================================================
   CaseCraft Studio — Interactive Live Phone Canvas Controller
   ========================================================================== */
(function (global) {
  const CaseCraft = (global.CaseCraft = global.CaseCraft || {});

  function initCanvasController() {
    const Store = CaseCraft.Store;
    const Catalog = CaseCraft.Catalog;
    const Assets = CaseCraft.Assets;
    const PhoneRenderer = CaseCraft.PhoneRenderer;

    const stageEl = document.getElementById('studio-stage');
    const perspectiveWrap = document.getElementById('stage-perspective-wrap');
    const assemblyEl = document.getElementById('phone-assembly');
    const bumperEl = document.getElementById('phone-bumper');
    const artboardEl = document.getElementById('cover-artboard');
    const bgLayerEl = document.getElementById('artboard-bg-layer');
    const patternLayerEl = document.getElementById('artboard-pattern-layer');
    const layersRootEl = document.getElementById('artboard-layers-root');
    const magsafeLayerEl = document.getElementById('artboard-magsafe-layer');
    const finishOverlayEl = document.getElementById('artboard-finish-overlay');
    const cameraOverlayEl = document.getElementById('artboard-camera-overlay');
    const guidesOverlayEl = document.getElementById('artboard-guides-overlay');
    const snapVEl = document.getElementById('snap-line-v');
    const snapHEl = document.getElementById('snap-line-h');
    const selectionBoxEl = document.getElementById('selection-overlay-box');
    const cameraWarningEl = document.getElementById('camera-overlap-warning');
    const activeModelBadgeEl = document.getElementById('stage-model-badge');

    if (!artboardEl) return;

    const ART_WIDTH = 240;
    let activeKeepOut = { x1: 0, y1: 0, x2: 0.45, y2: 0.25 };
    let artHeight = 490;

    // Pointer Drag / Resize / Rotate state
    let interaction = null; // { mode: 'move'|'resize'|'rotate', layerId, startX, startY, orig: {...} }

    function renderArtboard() {
      const state = Store.state;
      const d = state.design;
      const model = Catalog.getModelById(d.modelId, state.customModels);
      const caseType = Catalog.getCaseTypeById(d.caseTypeId);
      const bumper = Catalog.getBumperById(d.bumperId);

      const aspect = model.widthMm / model.heightMm;
      artHeight = Math.round(ART_WIDTH / aspect);
      const bumperPad = caseType.bumperPad || 10;

      const totalW = ART_WIDTH + bumperPad * 2;
      const totalH = artHeight + bumperPad * 2;
      const outerRadius = Math.round((model.cornerRadiusPct / 100) * totalW);
      const innerRadius = Math.max(10, outerRadius - Math.round(bumperPad * 0.72));

      assemblyEl.style.width = totalW + 'px';
      assemblyEl.style.height = totalH + 'px';

      bumperEl.style.padding = bumperPad + 'px';
      bumperEl.style.borderRadius = outerRadius + 'px';
      bumperEl.style.background = bumper.hex;
      bumperEl.style.border = `1.5px solid ${bumper.border}`;

      artboardEl.style.borderRadius = innerRadius + 'px';

      if (activeModelBadgeEl) {
        activeModelBadgeEl.textContent = `${model.brandName} ${model.name} • ${model.widthMm}×${model.heightMm}mm`;
      }

      // Stage backdrop class
      stageEl.classList.remove('backdrop-desk', 'backdrop-dark', 'backdrop-aura');
      if (state.backdrop !== 'dots') {
        stageEl.classList.add('backdrop-' + state.backdrop);
      }

      // Background Fill
      if (d.bgMode === 'transparent') {
        bgLayerEl.style.background =
          'repeating-conic-gradient(rgba(128,128,128,0.12) 0% 25%, transparent 0% 50%) 50% / 16px 16px';
      } else if (d.bgMode === 'gradient') {
        bgLayerEl.style.background = `linear-gradient(${d.gradAngle || 135}deg, ${d.grad1 || '#4f46e5'}, ${d.grad2 || '#9333ea'} 50%, ${d.grad3 || '#ff5a36'})`;
      } else {
        bgLayerEl.style.background = d.bgColor || '#ffffff';
      }

      // Pattern Layer
      if (d.patternId && d.patternId !== 'none') {
        const svgStr = Assets.buildPatternTileSvg(d.patternId, d.patternColor || '#111216', d.patternOpacity ?? 0.2);
        const meta = Assets.PATTERNS.find((p) => p.id === d.patternId);
        const size = meta?.size || 48;
        patternLayerEl.style.backgroundImage = svgStr ? `url("${Assets.svgToDataUri(svgStr)}")` : 'none';
        patternLayerEl.style.backgroundSize = `${size}px ${size}px`;
      } else {
        patternLayerEl.style.backgroundImage = 'none';
      }

      // Finish Class
      finishOverlayEl.className = 'artboard-finish-overlay ' + (caseType.finishClass || 'finish-matte');

      // MagSafe Overlay
      magsafeLayerEl.innerHTML = PhoneRenderer.getMagSafeSvg(d.magsafeRing);

      // Camera Overlay
      const camSpec = PhoneRenderer.getCameraSpec(model.camera, bumper.hex);
      activeKeepOut = camSpec.keepOut;
      cameraOverlayEl.innerHTML = camSpec.svg;

      // Guides visibility
      const bleedRect = guidesOverlayEl.querySelector('.bleed-guide-rect');
      if (bleedRect) {
        bleedRect.style.display = state.showGuides ? 'block' : 'none';
      }

      // Render User Layers (reuse existing DOM nodes when order matches to eliminate flicker)
      const layers = d.layers || [];
      const existingNodes = Array.from(layersRootEl.children);
      const canReuse =
        existingNodes.length === layers.length &&
        existingNodes.every((el, idx) => el.dataset.layerId === layers[idx].id);

      if (!canReuse) {
        layersRootEl.innerHTML = '';
      }

      let overlapsCamera = false;
      const keepX1 = activeKeepOut.x1 * ART_WIDTH;
      const keepY1 = activeKeepOut.y1 * artHeight;
      const keepX2 = activeKeepOut.x2 * ART_WIDTH;
      const keepY2 = activeKeepOut.y2 * artHeight;

      layers.forEach((layer, idx) => {
        const w = layer.width || 80;
        const h = layer.height || 80;
        const cx = ART_WIDTH / 2 + (layer.x || 0);
        const cy = artHeight / 2 + (layer.y || 0);

        // Camera keep-out check for text & stickers
        if (layer.type === 'text' || layer.type === 'sticker') {
          const lx1 = cx - w / 2;
          const ly1 = cy - h / 2;
          const lx2 = cx + w / 2;
          const ly2 = cy + h / 2;
          if (lx1 < keepX2 && lx2 > keepX1 && ly1 < keepY2 && ly2 > keepY1) {
            overlapsCamera = true;
          }
        }

        let node = canReuse ? existingNodes[idx] : null;
        if (!node) {
          node = document.createElement('div');
          node.dataset.layerId = layer.id;
          const inner = document.createElement('div');
          inner.className = 'canvas-layer-inner';

          if (layer.type === 'image' && layer.src) {
            const img = document.createElement('img');
            img.src = layer.src;
            img.alt = layer.name || 'Uploaded image';
            inner.appendChild(img);
          } else if (layer.type === 'sticker' && layer.stickerId) {
            const stk = Assets.getStickerById(layer.stickerId);
            inner.innerHTML = stk ? stk.svg : '';
          } else if (layer.type === 'text') {
            const span = document.createElement('div');
            span.className = 'canvas-text-node';
            inner.appendChild(span);
          }

          node.appendChild(inner);
          layersRootEl.appendChild(node);
        }

        node.className = 'canvas-layer' + (layer.locked ? ' locked' : '');
        node.style.width = w + 'px';
        node.style.height = h + 'px';
        node.style.left = cx - w / 2 + 'px';
        node.style.top = cy - h / 2 + 'px';
        node.style.opacity = layer.opacity ?? 1;
        node.style.transform = `rotate(${layer.rotation || 0}deg)${layer.flipX ? ' scaleX(-1)' : ''}`;

        if (layer.type === 'image') {
          const img = node.querySelector('img');
          if (img) {
            const b = layer.brightness ?? 100;
            const c = layer.contrast ?? 100;
            const s = layer.saturate ?? 100;
            const g = layer.grayscale ?? 0;
            img.style.filter = `brightness(${b}%) contrast(${c}%) saturate(${s}%) grayscale(${g}%)`;
            img.style.borderRadius = layer.cornerRadius ? layer.cornerRadius + 'px' : '';
          }
        } else if (layer.type === 'text') {
          const span = node.querySelector('.canvas-text-node');
          if (span) {
            const fontObj = Assets.getFontById(layer.fontId);
            span.textContent = layer.text || '';
            span.style.fontFamily = fontObj.css;
            span.style.fontWeight = fontObj.weight;
            span.style.fontSize = (layer.fontSize || 24) + 'px';
            span.style.color = layer.color || '#111216';
            span.style.letterSpacing = (layer.letterSpacing || 0) + 'px';
            span.style.background = layer.badgeBg && layer.badgeBg !== 'transparent' ? layer.badgeBg : 'transparent';
            span.style.borderRadius = layer.badgeBg && layer.badgeBg !== 'transparent' ? '8px' : '';
            span.style.padding = layer.badgeBg && layer.badgeBg !== 'transparent' ? '5px 12px' : '4px 8px';
            span.style.webkitTextStroke =
              layer.strokeWidth > 0 ? `${layer.strokeWidth}px ${layer.strokeColor || '#111216'}` : '';
            span.style.textShadow = layer.shadow ? '0 3px 10px rgba(0,0,0,0.38)' : 'none';
          }
        }
      });

      if (cameraWarningEl) {
        cameraWarningEl.style.display = overlapsCamera ? 'inline-flex' : 'none';
      }

      updateSelectionBox();
    }

    function updateSelectionBox() {
      const state = Store.state;
      const layer = state.design.layers.find((l) => l.id === state.selectedLayerId);
      if (!layer) {
        selectionBoxEl.classList.remove('visible');
        return;
      }
      const w = layer.width || 80;
      const h = layer.height || 80;
      const cx = ART_WIDTH / 2 + (layer.x || 0);
      const cy = artHeight / 2 + (layer.y || 0);

      selectionBoxEl.style.width = w + 'px';
      selectionBoxEl.style.height = h + 'px';
      selectionBoxEl.style.left = cx - w / 2 + 'px';
      selectionBoxEl.style.top = cy - h / 2 + 'px';
      selectionBoxEl.style.transform = `rotate(${layer.rotation || 0}deg)`;
      selectionBoxEl.classList.add('visible');
    }

    // Direct Canvas Pointer Interactions
    artboardEl.addEventListener('pointerdown', (e) => {
      const handleEl = e.target.closest('.sel-handle');
      if (handleEl && Store.state.selectedLayerId) {
        const layer = Store.state.design.layers.find((l) => l.id === Store.state.selectedLayerId);
        if (!layer || layer.locked) return;
        e.preventDefault();
        e.stopPropagation();

        const rect = artboardEl.getBoundingClientRect();
        const centerClientX = rect.left + rect.width / 2 + (layer.x || 0);
        const centerClientY = rect.top + rect.height / 2 + (layer.y || 0);

        interaction = {
          mode: handleEl.dataset.handle === 'rot' ? 'rotate' : 'resize',
          corner: handleEl.dataset.handle,
          layerId: layer.id,
          startX: e.clientX,
          startY: e.clientY,
          centerX: centerClientX,
          centerY: centerClientY,
          orig: { ...layer },
          snapshotSaved: false
        };
        artboardEl.setPointerCapture(e.pointerId);
        return;
      }

      const layerEl = e.target.closest('.canvas-layer');
      if (layerEl) {
        const id = layerEl.dataset.layerId;
        Store.selectLayer(id);
        const layer = Store.state.design.layers.find((l) => l.id === id);
        if (!layer || layer.locked) return;
        e.preventDefault();
        interaction = {
          mode: 'move',
          layerId: id,
          startX: e.clientX,
          startY: e.clientY,
          orig: { ...layer },
          snapshotSaved: false
        };
        artboardEl.setPointerCapture(e.pointerId);
      } else {
        Store.selectLayer(null);
      }
    });

    artboardEl.addEventListener('pointermove', (e) => {
      if (!interaction) return;
      const layer = Store.state.design.layers.find((l) => l.id === interaction.layerId);
      if (!layer) return;

      const dx = e.clientX - interaction.startX;
      const dy = e.clientY - interaction.startY;

      if (!interaction.snapshotSaved && (Math.abs(dx) > 2 || Math.abs(dy) > 2)) {
        // Record history once per drag gesture
        Store.updateLayer(layer.id, {}, true);
        interaction.snapshotSaved = true;
      }

      if (interaction.mode === 'move') {
        let nx = Math.round(interaction.orig.x + dx);
        let ny = Math.round(interaction.orig.y + dy);

        // Snap to center X and Y
        const snapThresh = 6;
        if (Math.abs(nx) <= snapThresh) {
          nx = 0;
          snapVEl.classList.add('visible');
        } else {
          snapVEl.classList.remove('visible');
        }
        if (Math.abs(ny) <= snapThresh) {
          ny = 0;
          snapHEl.classList.add('visible');
        } else {
          snapHEl.classList.remove('visible');
        }

        Store.updateLayer(layer.id, { x: nx, y: ny }, false);
      } else if (interaction.mode === 'resize') {
        const signX = interaction.corner.includes('w') ? -1 : 1;
        const signY = interaction.corner.includes('n') ? -1 : 1;
        const delta = (dx * signX + dy * signY) * 0.85;
        const ratio = (interaction.orig.height || 80) / (interaction.orig.width || 80);
        const newW = Math.max(24, Math.min(360, Math.round(interaction.orig.width + delta)));
        const newH = layer.type === 'text'
          ? Math.max(24, Math.min(260, Math.round(interaction.orig.height + dy * signY)))
          : Math.max(24, Math.round(newW * ratio));

        const patch = { width: newW, height: newH };
        if (layer.type === 'text' && interaction.orig.fontSize) {
          const scaleRatio = newW / (interaction.orig.width || 120);
          patch.fontSize = Math.max(10, Math.min(96, Math.round(interaction.orig.fontSize * scaleRatio)));
        }
        Store.updateLayer(layer.id, patch, false);
      } else if (interaction.mode === 'rotate') {
        const angle = Math.atan2(e.clientY - interaction.centerY, e.clientX - interaction.centerX);
        const deg = Math.round((angle * 180) / Math.PI + 90);
        Store.updateLayer(layer.id, { rotation: deg }, false);
      }
    });

    function endInteraction() {
      if (!interaction) return;
      interaction = null;
      snapVEl.classList.remove('visible');
      snapHEl.classList.remove('visible');
    }

    artboardEl.addEventListener('pointerup', endInteraction);
    artboardEl.addEventListener('pointercancel', endInteraction);

    // Double click text layer to jump to Text tool & focus textarea
    artboardEl.addEventListener('dblclick', (e) => {
      const layerEl = e.target.closest('.canvas-layer');
      if (!layerEl) return;
      const layer = Store.state.design.layers.find((l) => l.id === layerEl.dataset.layerId);
      if (layer && layer.type === 'text') {
        Store.setStudioTab('text');
        const input = document.getElementById('text-edit-content');
        if (input) {
          input.focus();
          input.select();
        }
      }
    });

    // 3D Tilt Inspection on Stage
    stageEl.addEventListener('pointermove', (e) => {
      if (!Store.state.tilt3d || interaction) return;
      const rect = stageEl.getBoundingClientRect();
      const rx = ((e.clientY - rect.top) / rect.height - 0.5) * -22;
      const ry = ((e.clientX - rect.left) / rect.width - 0.5) * 26;
      assemblyEl.style.transform = `rotateX(${rx.toFixed(1)}deg) rotateY(${ry.toFixed(1)}deg) scale(1.02)`;
    });

    stageEl.addEventListener('pointerleave', () => {
      if (Store.state.tilt3d) {
        assemblyEl.style.transform = 'rotateX(0deg) rotateY(0deg)';
      }
    });

    // Keyboard shortcuts when Studio is active
    window.addEventListener('keydown', (e) => {
      if (Store.state.view !== 'studio') return;
      const tag = (e.target.tagName || '').toLowerCase();
      if (tag === 'input' || tag === 'textarea' || tag === 'select') return;

      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'z') {
        e.preventDefault();
        if (e.shiftKey) Store.redo();
        else Store.undo();
        return;
      }
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'y') {
        e.preventDefault();
        Store.redo();
        return;
      }

      const selId = Store.state.selectedLayerId;
      if (!selId) return;
      const layer = Store.state.design.layers.find((l) => l.id === selId);
      if (!layer) return;

      if (e.key === 'Delete' || e.key === 'Backspace') {
        e.preventDefault();
        Store.deleteLayer(selId);
      } else if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight'].includes(e.key) && !layer.locked) {
        e.preventDefault();
        const step = e.shiftKey ? 8 : 2;
        const patch = {};
        if (e.key === 'ArrowUp') patch.y = (layer.y || 0) - step;
        if (e.key === 'ArrowDown') patch.y = (layer.y || 0) + step;
        if (e.key === 'ArrowLeft') patch.x = (layer.x || 0) - step;
        if (e.key === 'ArrowRight') patch.x = (layer.x || 0) + step;
        Store.updateLayer(selId, patch, true);
      }
    });

    Store.subscribe((state, reason) => {
      if (!state.tilt3d) {
        assemblyEl.style.transform = 'rotateX(0deg) rotateY(0deg)';
      }
      if (reason === 'selection') {
        updateSelectionBox();
      } else {
        renderArtboard();
      }
    });

    renderArtboard();
  }

  CaseCraft.CanvasController = { initCanvasController };
})(window);
