/* ==========================================================================
   CaseCraft Studio — Reactive State Store, Undo/Redo & Persistence
   ========================================================================== */
(function (global) {
  const CaseCraft = (global.CaseCraft = global.CaseCraft || {});

  const STORAGE_KEYS = {
    SAVED: 'casecraft_saved_designs_v1',
    CART: 'casecraft_cart_v1',
    CUSTOM_MODELS: 'casecraft_custom_models_v1',
    THEME: 'casecraft_theme_v1'
  };

  function safeParse(key, fallback) {
    try {
      const raw = localStorage.getItem(key);
      return raw ? JSON.parse(raw) : fallback;
    } catch (_) {
      return fallback;
    }
  }

  function safeSave(key, val) {
    try {
      localStorage.setItem(key, JSON.stringify(val));
    } catch (_) {
      // Ignore storage quota issues gracefully
    }
  }

  function createDefaultDesign() {
    return {
      modelId: 'iphone-16-pro',
      caseTypeId: 'slim-matte',
      bumperId: 'obsidian',
      magsafeRing: 'none',
      bgMode: 'gradient', // 'solid' | 'gradient' | 'transparent'
      bgColor: '#f4f1ea',
      grad1: '#4f46e5',
      grad2: '#9333ea',
      grad3: '#ff5a36',
      gradAngle: 140,
      patternId: 'dots',
      patternColor: '#ffffff',
      patternOpacity: 0.16,
      layers: [
        {
          id: 'lyr-init-1',
          type: 'sticker',
          name: 'Chrome Star',
          stickerId: 'stk-sparkle',
          x: 42,
          y: -18,
          width: 48,
          height: 48,
          rotation: 12,
          opacity: 1,
          locked: false
        },
        {
          id: 'lyr-init-2',
          type: 'text',
          name: 'CUSTOM STUDIO',
          text: 'CUSTOM\nSTUDIO',
          fontId: 'display',
          fontSize: 28,
          color: '#ffffff',
          strokeWidth: 0,
          strokeColor: '#111216',
          badgeBg: 'transparent',
          shadow: true,
          letterSpacing: 1,
          x: 0,
          y: 66,
          width: 170,
          height: 76,
          rotation: 0,
          opacity: 1,
          locked: false
        }
      ]
    };
  }

  const listeners = new Set();
  const history = [];
  const future = [];
  let layerSeq = 100;

  const state = {
    view: 'home', // 'home' | 'studio' | 'models' | 'templates' | 'saved'
    studioTab: 'device', // 'device' | 'bg' | 'upload' | 'text' | 'stickers'
    theme: localStorage.getItem(STORAGE_KEYS.THEME) || 'light',
    backdrop: 'dots', // 'dots' | 'desk' | 'dark' | 'aura'
    showGuides: false,
    tilt3d: false,
    selectedLayerId: null,
    design: createDefaultDesign(),
    customModels: safeParse(STORAGE_KEYS.CUSTOM_MODELS, []),
    savedDesigns: safeParse(STORAGE_KEYS.SAVED, []),
    cart: safeParse(STORAGE_KEYS.CART, [])
  };

  function cloneDesign(d) {
    return JSON.parse(JSON.stringify(d));
  }

  function pushHistory() {
    history.push(cloneDesign(state.design));
    if (history.length > 40) history.shift();
    future.length = 0;
  }

  function notify(reason = 'update') {
    listeners.forEach((fn) => fn(state, reason));
  }

  function subscribe(fn) {
    listeners.add(fn);
    return () => listeners.delete(fn);
  }

  function setView(viewName) {
    state.view = viewName;
    notify('view');
  }

  function setStudioTab(tabName) {
    state.studioTab = tabName;
    notify('studioTab');
  }

  function setTheme(theme) {
    state.theme = theme;
    localStorage.setItem(STORAGE_KEYS.THEME, theme);
    document.documentElement.setAttribute('data-theme', theme);
    notify('theme');
  }

  function selectLayer(id) {
    state.selectedLayerId = id;
    notify('selection');
  }

  function updateDesign(patch, recordHistory = true) {
    if (recordHistory) pushHistory();
    Object.assign(state.design, patch);
    notify('design');
  }

  function addLayer(layerInput) {
    pushHistory();
    layerSeq += 1;
    const id = 'lyr-' + Date.now() + '-' + layerSeq;
    const layer = Object.assign(
      {
        id,
        x: 0,
        y: 25,
        width: 90,
        height: 90,
        rotation: 0,
        opacity: 1,
        locked: false,
        flipX: false
      },
      layerInput
    );
    state.design.layers.push(layer);
    state.selectedLayerId = id;
    notify('layers');
    return layer;
  }

  function updateLayer(id, patch, recordHistory = true) {
    const idx = state.design.layers.findIndex((l) => l.id === id);
    if (idx === -1) return;
    if (recordHistory) pushHistory();
    Object.assign(state.design.layers[idx], patch);
    notify('layers');
  }

  function deleteLayer(id) {
    const idx = state.design.layers.findIndex((l) => l.id === id);
    if (idx === -1) return;
    pushHistory();
    state.design.layers.splice(idx, 1);
    if (state.selectedLayerId === id) {
      state.selectedLayerId = null;
    }
    notify('layers');
  }

  function duplicateLayer(id) {
    const src = state.design.layers.find((l) => l.id === id);
    if (!src) return;
    const copy = JSON.parse(JSON.stringify(src));
    delete copy.id;
    copy.x = (copy.x || 0) + 14;
    copy.y = (copy.y || 0) + 14;
    copy.locked = false;
    return addLayer(copy);
  }

  function moveLayerOrder(id, direction) {
    const layers = state.design.layers;
    const idx = layers.findIndex((l) => l.id === id);
    if (idx === -1) return;
    const targetIdx = direction === 'up' ? idx + 1 : idx - 1;
    if (targetIdx < 0 || targetIdx >= layers.length) return;
    pushHistory();
    const [item] = layers.splice(idx, 1);
    layers.splice(targetIdx, 0, item);
    notify('layers');
  }

  function undo() {
    if (!history.length) return false;
    future.push(cloneDesign(state.design));
    state.design = history.pop();
    if (!state.design.layers.some((l) => l.id === state.selectedLayerId)) {
      state.selectedLayerId = null;
    }
    notify('design');
    return true;
  }

  function redo() {
    if (!future.length) return false;
    history.push(cloneDesign(state.design));
    state.design = future.pop();
    notify('design');
    return true;
  }

  function canUndo() {
    return history.length > 0;
  }

  function canRedo() {
    return future.length > 0;
  }

  function resetDesign() {
    pushHistory();
    const modelId = state.design.modelId;
    state.design = createDefaultDesign();
    state.design.modelId = modelId;
    state.design.layers = [];
    state.design.bgMode = 'solid';
    state.design.bgColor = '#ffffff';
    state.design.patternId = 'none';
    state.selectedLayerId = null;
    notify('design');
  }

  function loadTemplate(tpl, keepCurrentModel = true) {
    pushHistory();
    const currentModelId = state.design.modelId;
    state.design = Object.assign(createDefaultDesign(), {
      modelId: keepCurrentModel ? currentModelId : 'iphone-16-pro',
      caseTypeId: tpl.caseTypeId || 'slim-matte',
      bumperId: tpl.bumperId || 'obsidian',
      bgMode: tpl.bgMode || 'solid',
      bgColor: tpl.bgColor || '#ffffff',
      grad1: tpl.grad1 || '#4f46e5',
      grad2: tpl.grad2 || '#9333ea',
      grad3: tpl.grad3 || '#ff5a36',
      gradAngle: tpl.gradAngle || 135,
      patternId: tpl.patternId || 'none',
      patternColor: tpl.patternColor || '#111216',
      patternOpacity: tpl.patternOpacity ?? 0.2,
      layers: (tpl.layers || []).map((l, i) => {
        layerSeq += 1;
        return Object.assign(
          {
            id: 'lyr-tpl-' + Date.now() + '-' + i + '-' + layerSeq,
            x: 0,
            y: 0,
            width: l.type === 'text' ? 165 : 70,
            height: l.type === 'text' ? 54 : 70,
            rotation: 0,
            opacity: 1,
            locked: false,
            shadow: false,
            letterSpacing: 0
          },
          l
        );
      })
    });
    state.selectedLayerId = null;
    notify('design');
  }

  function addCustomModel(model) {
    state.customModels.unshift(model);
    safeSave(STORAGE_KEYS.CUSTOM_MODELS, state.customModels);
    updateDesign({ modelId: model.id });
    notify('customModels');
  }

  function saveCurrentDesign(title, thumbnailDataUrl) {
    const model = CaseCraft.Catalog.getModelById(state.design.modelId, state.customModels);
    const entry = {
      id: 'des-' + Date.now(),
      title: title || `${model.name} Custom`,
      savedAt: new Date().toISOString(),
      thumbnail: thumbnailDataUrl,
      design: cloneDesign(state.design)
    };
    state.savedDesigns.unshift(entry);
    safeSave(STORAGE_KEYS.SAVED, state.savedDesigns);
    notify('saved');
    return entry;
  }

  function loadSavedDesign(id) {
    const found = state.savedDesigns.find((d) => d.id === id);
    if (!found) return false;
    pushHistory();
    state.design = cloneDesign(found.design);
    state.selectedLayerId = null;
    notify('design');
    return true;
  }

  function deleteSavedDesign(id) {
    state.savedDesigns = state.savedDesigns.filter((d) => d.id !== id);
    safeSave(STORAGE_KEYS.SAVED, state.savedDesigns);
    notify('saved');
  }

  function addToCart(thumbnailDataUrl) {
    const model = CaseCraft.Catalog.getModelById(state.design.modelId, state.customModels);
    const caseType = CaseCraft.Catalog.getCaseTypeById(state.design.caseTypeId);
    const bumper = CaseCraft.Catalog.getBumperById(state.design.bumperId);
    const item = {
      id: 'cart-' + Date.now(),
      modelName: `${model.brandName} ${model.name}`,
      caseTypeName: caseType.name,
      bumperName: bumper.name,
      magsafeRing: state.design.magsafeRing,
      price: caseType.price + (state.design.magsafeRing !== 'none' ? 4 : 0),
      qty: 1,
      thumbnail: thumbnailDataUrl,
      design: cloneDesign(state.design)
    };
    state.cart.unshift(item);
    safeSave(STORAGE_KEYS.CART, state.cart);
    notify('cart');
    return item;
  }

  function updateCartQty(id, delta) {
    const item = state.cart.find((c) => c.id === id);
    if (!item) return;
    item.qty = Math.max(1, Math.min(20, item.qty + delta));
    safeSave(STORAGE_KEYS.CART, state.cart);
    notify('cart');
  }

  function removeCartItem(id) {
    state.cart = state.cart.filter((c) => c.id !== id);
    safeSave(STORAGE_KEYS.CART, state.cart);
    notify('cart');
  }

  function clearCart() {
    state.cart = [];
    safeSave(STORAGE_KEYS.CART, state.cart);
    notify('cart');
  }

  function setStageOptions(patch) {
    Object.assign(state, patch);
    notify('stage');
  }

  CaseCraft.Store = {
    state,
    subscribe,
    setView,
    setStudioTab,
    setTheme,
    selectLayer,
    updateDesign,
    addLayer,
    updateLayer,
    deleteLayer,
    duplicateLayer,
    moveLayerOrder,
    undo,
    redo,
    canUndo,
    canRedo,
    resetDesign,
    loadTemplate,
    addCustomModel,
    saveCurrentDesign,
    loadSavedDesign,
    deleteSavedDesign,
    addToCart,
    updateCartQty,
    removeCartItem,
    clearCart,
    setStageOptions
  };
})(window);
