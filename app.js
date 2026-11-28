/* ==========================================================================
   CaseCraft Studio — Main Application Bootstrapper & Event Router
   ========================================================================== */
(function (global) {
  const CaseCraft = (global.CaseCraft = global.CaseCraft || {});

  document.addEventListener('DOMContentLoaded', () => {
    const Store = CaseCraft.Store;
    const Views = CaseCraft.Views;
    const Catalog = CaseCraft.Catalog;
    const Assets = CaseCraft.Assets;
    const ExportEngine = CaseCraft.ExportEngine;

    // Apply saved theme immediately
    document.documentElement.setAttribute('data-theme', Store.state.theme);

    // Initialize Home, Studio Canvas & Controls
    Views.initHomeShowcase();
    CaseCraft.CanvasController.initCanvasController();
    Views.initStudioControls();
    Views.renderModelsDirectory();
    Views.renderTemplatesGallery();
    Views.renderSavedGallery();
    Views.renderCart();

    // Theme Toggle
    const themeBtn = document.getElementById('btn-theme-toggle');
    const updateThemeIcon = () => {
      if (!themeBtn) return;
      themeBtn.title = Store.state.theme === 'dark' ? 'Switch to Light Studio' : 'Switch to Dark Studio';
      themeBtn.textContent = Store.state.theme === 'dark' ? '☀' : '☾';
    };
    updateThemeIcon();
    themeBtn?.addEventListener('click', () => {
      Store.setTheme(Store.state.theme === 'dark' ? 'light' : 'dark');
      updateThemeIcon();
    });

    // Top View Navigation Sync
    function syncViewUI() {
      const view = Store.state.view;
      document.querySelectorAll('.view-section').forEach((sec) => {
        sec.classList.toggle('active', sec.id === 'view-' + view);
      });
      document.querySelectorAll('[data-nav-view]').forEach((btn) => {
        btn.classList.toggle('active', btn.dataset.navView === view);
      });
      if (view === 'models') Views.renderModelsDirectory();
      if (view === 'templates') Views.renderTemplatesGallery();
      if (view === 'saved') Views.renderSavedGallery();
    }

    document.addEventListener('click', (e) => {
      const navBtn = e.target.closest('[data-nav-view]');
      if (navBtn) {
        e.preventDefault();
        Store.setView(navBtn.dataset.navView);
      }
    });

    // Studio Left Rail Tab Switching
    const tabMeta = {
      device: { title: 'Device & Case Shell', desc: 'Choose any phone brand, model, protection & bumper.' },
      bg: { title: 'Background & Patterns', desc: 'Solid colors, gradients & procedural vector patterns.' },
      upload: { title: 'Photos & Artwork', desc: 'Upload your own photos or pick curated studio art.' },
      text: { title: 'Custom Typography', desc: 'Add names, monograms, quotes & custom badges.' },
      stickers: { title: 'Stickers & Badges', desc: 'Crisp vector decals — drag, resize & rotate on case.' }
    };

    function syncStudioTabUI() {
      const tab = Store.state.studioTab;
      document.querySelectorAll('.rail-btn').forEach((b) => {
        b.classList.toggle('active', b.dataset.studioTab === tab);
      });
      document.querySelectorAll('.tool-pane').forEach((p) => {
        p.classList.toggle('active', p.id === 'pane-' + tab);
      });
      const meta = tabMeta[tab];
      const titleEl = document.getElementById('drawer-tab-title');
      const descEl = document.getElementById('drawer-tab-desc');
      if (meta && titleEl && descEl) {
        titleEl.textContent = meta.title;
        descEl.textContent = meta.desc;
      }
    }

    document.querySelectorAll('.rail-btn').forEach((btn) => {
      btn.addEventListener('click', () => Store.setStudioTab(btn.dataset.studioTab));
    });

    // Directory Actions
    document.getElementById('directory-brand-tabs')?.addEventListener('click', (e) => {
      const tab = e.target.closest('.filter-tab');
      if (!tab) return;
      window.CaseCraftDirectoryBrand = tab.dataset.brand;
      Views.renderModelsDirectory();
    });

    document.getElementById('directory-search-input')?.addEventListener('input', () => {
      Views.renderModelsDirectory();
    });

    document.getElementById('models-directory-grid')?.addEventListener('click', (e) => {
      const pick = e.target.closest('[data-pick-model]');
      if (pick) {
        Store.updateDesign({ modelId: pick.dataset.pickModel });
        Store.setView('studio');
        Views.showToast('Device loaded into Cover Studio!');
      } else if (e.target.closest('#open-custom-model-from-dir')) {
        openCustomModelModal();
      }
    });

    // Templates Gallery Actions
    document.getElementById('templates-gallery-grid')?.addEventListener('click', (e) => {
      const btn = e.target.closest('[data-use-template]');
      if (!btn) return;
      const tpl = Assets.TEMPLATES.find((t) => t.id === btn.dataset.useTemplate);
      if (tpl) {
        Store.loadTemplate(tpl, true);
        Store.setView('studio');
        Views.showToast(`Loaded "${tpl.name}" template!`);
      }
    });

    // Saved Gallery Actions
    document.getElementById('saved-designs-grid')?.addEventListener('click', (e) => {
      const loadBtn = e.target.closest('[data-load-saved]');
      const delBtn = e.target.closest('[data-delete-saved]');
      if (loadBtn) {
        Store.loadSavedDesign(loadBtn.dataset.loadSaved);
        Store.setView('studio');
        Views.showToast('Design loaded into Studio!');
      } else if (delBtn) {
        Store.deleteSavedDesign(delBtn.dataset.deleteSaved);
        Views.showToast('Saved design removed.');
      }
    });

    // Studio Bottom Floating Toolbar
    document.getElementById('btn-undo')?.addEventListener('click', () => Store.undo());
    document.getElementById('btn-redo')?.addEventListener('click', () => Store.redo());

    const guidesBtn = document.getElementById('btn-toggle-guides');
    guidesBtn?.addEventListener('click', () => {
      const next = !Store.state.showGuides;
      Store.setStageOptions({ showGuides: next });
      guidesBtn.classList.toggle('active', next);
    });

    const tiltBtn = document.getElementById('btn-toggle-tilt');
    tiltBtn?.addEventListener('click', () => {
      const next = !Store.state.tilt3d;
      Store.setStageOptions({ tilt3d: next });
      tiltBtn.classList.toggle('active', next);
      Views.showToast(next ? '3D Tilt Inspect ON — move cursor over canvas!' : '2D Flat Edit Mode');
    });

    document.getElementById('btn-cycle-backdrop')?.addEventListener('click', () => {
      const order = ['dots', 'desk', 'dark', 'aura'];
      const idx = (order.indexOf(Store.state.backdrop) + 1) % order.length;
      Store.setStageOptions({ backdrop: order[idx] });
    });

    document.getElementById('btn-randomize-design')?.addEventListener('click', () => {
      const tpl = Assets.TEMPLATES[Math.floor(Math.random() * Assets.TEMPLATES.length)];
      Store.loadTemplate(tpl, true);
      Views.showToast(`Inspired by "${tpl.name}"!`);
    });

    document.getElementById('btn-reset-canvas')?.addEventListener('click', () => {
      Store.resetDesign();
      Views.showToast('Canvas cleared to blank shell.');
    });

    // Export PNG Buttons
    document.getElementById('btn-export-mockup')?.addEventListener('click', async () => {
      Views.showToast('Rendering high-res mockup PNG...');
      await ExportEngine.downloadPng(Store.state.design, Store.state.customModels, 'mockup');
      Views.showToast('Mockup PNG downloaded!');
    });

    document.getElementById('btn-export-print')?.addEventListener('click', async () => {
      Views.showToast('Rendering print-ready cover PNG...');
      await ExportEngine.downloadPng(Store.state.design, Store.state.customModels, 'print');
      Views.showToast('Print-ready PNG downloaded!');
    });

    // Save Design & Add to Cart
    document.getElementById('btn-save-design')?.addEventListener('click', async () => {
      const model = Catalog.getModelById(Store.state.design.modelId, Store.state.customModels);
      const thumb = await ExportEngine.renderThumbnailDataUrl(Store.state.design, Store.state.customModels);
      Store.saveCurrentDesign(`${model.name} Custom`, thumb);
      Views.showToast('Saved to My Designs!');
    });

    document.getElementById('btn-add-to-cart')?.addEventListener('click', async () => {
      const thumb = await ExportEngine.renderThumbnailDataUrl(Store.state.design, Store.state.customModels);
      Store.addToCart(thumb);
      openCartDrawer();
      Views.showToast('Custom cover added to bag!');
    });

    // Cart Drawer Logic
    const cartBackdrop = document.getElementById('cart-backdrop');
    const cartDrawer = document.getElementById('cart-drawer');

    function openCartDrawer() {
      cartBackdrop?.classList.add('open');
      cartDrawer?.classList.add('open');
    }
    function closeCartDrawer() {
      cartBackdrop?.classList.remove('open');
      cartDrawer?.classList.remove('open');
    }

    document.getElementById('btn-open-cart')?.addEventListener('click', openCartDrawer);
    document.getElementById('btn-close-cart')?.addEventListener('click', closeCartDrawer);
    cartBackdrop?.addEventListener('click', closeCartDrawer);

    document.getElementById('cart-items-list')?.addEventListener('click', (e) => {
      const minus = e.target.closest('[data-qty-minus]');
      const plus = e.target.closest('[data-qty-plus]');
      const rem = e.target.closest('[data-remove-cart]');
      const goStudio = e.target.closest('#cart-go-studio');

      if (minus) Store.updateCartQty(minus.dataset.qtyMinus, -1);
      else if (plus) Store.updateCartQty(plus.dataset.qtyPlus, 1);
      else if (rem) Store.removeCartItem(rem.dataset.removeCart);
      else if (goStudio) {
        closeCartDrawer();
        Store.setView('studio');
      }
    });

    document.getElementById('cart-promo-input')?.addEventListener('input', () => Views.renderCart());

    // Checkout Modal
    const checkoutModal = document.getElementById('checkout-modal');
    document.getElementById('btn-open-checkout')?.addEventListener('click', () => {
      if (!Store.state.cart.length) {
        Views.showToast('Add a custom cover to your bag first.', 'warning');
        return;
      }
      closeCartDrawer();
      const total = document.getElementById('cart-total')?.textContent || '$0.00';
      const coTotal = document.getElementById('checkout-total-label');
      if (coTotal) coTotal.textContent = total;
      document.getElementById('checkout-form-view').style.display = 'block';
      document.getElementById('checkout-success-view').style.display = 'none';
      checkoutModal?.classList.add('open');
    });

    document.getElementById('btn-close-checkout')?.addEventListener('click', () => checkoutModal?.classList.remove('open'));
    document.getElementById('checkout-form')?.addEventListener('submit', (e) => {
      e.preventDefault();
      const orderNum = 'CC-' + Math.floor(100000 + Math.random() * 899999);
      document.getElementById('checkout-order-id').textContent = orderNum;
      document.getElementById('checkout-form-view').style.display = 'none';
      document.getElementById('checkout-success-view').style.display = 'block';
      Store.clearCart();
    });
    document.getElementById('btn-checkout-done')?.addEventListener('click', () => {
      checkoutModal?.classList.remove('open');
    });

    // Custom Any-Phone Model Modal
    const customModal = document.getElementById('custom-model-modal');
    const customCamSel = document.getElementById('custom-camera-select');
    if (customCamSel) {
      customCamSel.innerHTML = Catalog.CUSTOM_CAMERA_OPTIONS.map(
        (o) => `<option value="${o.id}">${o.label}</option>`
      ).join('');
    }

    function openCustomModelModal() {
      customModal?.classList.add('open');
    }
    document.getElementById('btn-studio-custom-model')?.addEventListener('click', openCustomModelModal);
    document.getElementById('btn-nav-custom-model')?.addEventListener('click', openCustomModelModal);
    document.getElementById('btn-close-custom-modal')?.addEventListener('click', () => customModal?.classList.remove('open'));

    document.getElementById('custom-model-form')?.addEventListener('submit', (e) => {
      e.preventDefault();
      const brandName = document.getElementById('custom-brand-input').value;
      const modelName = document.getElementById('custom-model-input').value;
      const screenSize = document.getElementById('custom-screen-input').value;
      const cameraType = document.getElementById('custom-camera-select').value;
      const newModel = Catalog.createCustomPhoneModel({ brandName, modelName, screenSize, cameraType });
      Store.addCustomModel(newModel);
      customModal?.classList.remove('open');
      e.target.reset();
      Store.setView('studio');
      Views.showToast(`Created custom cover template for ${newModel.brandName} ${newModel.name}!`);
    });

    // Hash routing support (#studio, #models, #templates, #saved, #home)
    const applyHash = () => {
      const h = (location.hash || '').replace('#', '');
      if (['home', 'studio', 'models', 'templates', 'saved'].includes(h)) {
        Store.setView(h);
      }
    };
    window.addEventListener('hashchange', applyHash);
    applyHash();

    Store.subscribe((state, reason) => {
      if (reason === 'view') syncViewUI();
      if (reason === 'studioTab') syncStudioTabUI();
    });

    syncViewUI();
    syncStudioTabUI();
  });
})(window);
