/* ==========================================================================
   CaseCraft Studio — Views, Directory, Templates, Cart & Studio UI Bindings
   ========================================================================== */
(function (global) {
  const CaseCraft = (global.CaseCraft = global.CaseCraft || {});

  function showToast(message, type = 'success') {
    const container = document.getElementById('toast-container');
    if (!container) return;
    const el = document.createElement('div');
    el.className = `toast ${type}`;
    el.textContent = message;
    container.appendChild(el);
    setTimeout(() => {
      el.style.opacity = '0';
      el.style.transform = 'translateY(8px)';
      el.style.transition = 'all 180ms ease';
      setTimeout(() => el.remove(), 200);
    }, 2800);
  }

  function escapeHtml(str) {
    return String(str || '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  // Render an inline miniature phone preview HTML for Templates & Hero
  function buildMiniPreviewMarkup(tpl, model) {
    const m = model || CaseCraft.Catalog.PHONE_MODELS[0];
    const camSpec = CaseCraft.PhoneRenderer.getCameraSpec(m.camera, '#18191e');
    let bgStyle = `background:${tpl.bgColor || '#ffffff'};`;
    if (tpl.bgMode === 'gradient') {
      bgStyle = `background:linear-gradient(${tpl.gradAngle || 135}deg, ${tpl.grad1}, ${tpl.grad2}, ${tpl.grad3});`;
    }
    let patStyle = '';
    if (tpl.patternId && tpl.patternId !== 'none') {
      const svgStr = CaseCraft.Assets.buildPatternTileSvg(tpl.patternId, tpl.patternColor || '#111216', tpl.patternOpacity ?? 0.2);
      if (svgStr) {
        patStyle = `background-image:url("${CaseCraft.Assets.svgToDataUri(svgStr)}");background-size:28px 28px;`;
      }
    }
    const layersHtml = (tpl.layers || [])
      .map((l) => {
        const leftPct = 50 + ((l.x || 0) / 240) * 100;
        const topPct = 50 + ((l.y || 0) / 490) * 100;
        if (l.type === 'sticker') {
          const stk = CaseCraft.Assets.getStickerById(l.stickerId);
          const wPct = ((l.width || 60) / 240) * 100;
          return `<div style="position:absolute;left:${leftPct}%;top:${topPct}%;width:${wPct}%;transform:translate(-50%,-50%) rotate(${l.rotation || 0}deg);pointer-events:none;">${stk.svg}</div>`;
        }
        if (l.type === 'text') {
          const fontObj = CaseCraft.Assets.getFontById(l.fontId);
          const scaledFs = Math.max(7, Math.round((l.fontSize || 20) * 0.45));
          const bg = l.badgeBg && l.badgeBg !== 'transparent' ? `background:${l.badgeBg};padding:2px 6px;border-radius:4px;` : '';
          return `<div style="position:absolute;left:${leftPct}%;top:${topPct}%;transform:translate(-50%,-50%) rotate(${l.rotation || 0}deg);font-family:${fontObj.css};font-weight:${fontObj.weight};font-size:${scaledFs}px;color:${l.color || '#111'};white-space:pre;text-align:center;${bg}">${escapeHtml(l.text)}</div>`;
        }
        return '';
      })
      .join('');

    return `
      <div style="width:108px;height:218px;border-radius:18px;padding:5px;background:#1e2027;box-shadow:0 14px 28px rgba(0,0,0,0.22);position:relative;">
        <div style="position:relative;width:100%;height:100%;border-radius:14px;overflow:hidden;${bgStyle}">
          <div style="position:absolute;inset:0;${patStyle}"></div>
          <div style="position:absolute;inset:0;">${layersHtml}</div>
          <div style="position:absolute;inset:0;pointer-events:none;">${camSpec.svg}</div>
        </div>
      </div>
    `;
  }

  function initHomeShowcase() {
    const Catalog = CaseCraft.Catalog;
    const Store = CaseCraft.Store;
    const Assets = CaseCraft.Assets;

    const brandSel = document.getElementById('hero-brand-select');
    const modelSel = document.getElementById('hero-model-select');
    const launchBtn = document.getElementById('hero-launch-btn');
    const brandStrip = document.getElementById('home-brands-strip');
    const heroCard = document.getElementById('hero-floating-card');
    const heroChips = document.getElementById('hero-showcase-controls');
    const heroStage = document.getElementById('hero-showcase-stage');

    if (brandSel && modelSel) {
      brandSel.innerHTML = Catalog.BRANDS.map((b) => `<option value="${b.id}">${b.name}</option>`).join('');
      const populateHeroModels = () => {
        const bId = brandSel.value;
        const all = [...Store.state.customModels, ...Catalog.PHONE_MODELS];
        const filtered = bId === 'all' ? all : all.filter((m) => m.brand === bId);
        modelSel.innerHTML = filtered
          .map((m) => `<option value="${m.id}">${m.brandName} — ${m.name}</option>`)
          .join('');
      };
      brandSel.addEventListener('change', populateHeroModels);
      populateHeroModels();

      launchBtn.addEventListener('click', () => {
        Store.updateDesign({ modelId: modelSel.value }, false);
        Store.setView('studio');
      });
    }

    if (brandStrip) {
      brandStrip.innerHTML = Catalog.BRANDS.filter((b) => b.id !== 'all')
        .map(
          (b) => `<button type="button" class="brand-pill-btn" data-brand="${b.id}">${escapeHtml(b.name)}</button>`
        )
        .join('');
      brandStrip.addEventListener('click', (e) => {
        const btn = e.target.closest('.brand-pill-btn');
        if (!btn) return;
        const bId = btn.dataset.brand;
        window.CaseCraftDirectoryBrand = bId;
        Store.setView('models');
      });
    }

    // Hero Interactive 3D Floating Preview
    const heroPresets = [
      { label: 'Cosmic Aura', tpl: Assets.TEMPLATES[4], modelId: 'iphone-16-pro' },
      { label: 'Cyber Tech', tpl: Assets.TEMPLATES[2], modelId: 's24-ultra' },
      { label: 'Y2K Pop', tpl: Assets.TEMPLATES[1], modelId: 'pixel-9-pro-xl' },
      { label: 'Sage Eco', tpl: Assets.TEMPLATES[3], modelId: 'nothing-2a' }
    ];
    let activeHeroIdx = 0;

    function renderHeroCard(idx) {
      activeHeroIdx = idx;
      const preset = heroPresets[idx];
      const model = Catalog.getModelById(preset.modelId);
      const tpl = preset.tpl;
      const camSpec = CaseCraft.PhoneRenderer.getCameraSpec(model.camera, '#18191e');
      let bg = `background:${tpl.bgColor || '#fff'};`;
      if (tpl.bgMode === 'gradient') {
        bg = `background:linear-gradient(${tpl.gradAngle}deg, ${tpl.grad1}, ${tpl.grad2}, ${tpl.grad3});`;
      }
      const patSvg = Assets.buildPatternTileSvg(tpl.patternId, tpl.patternColor, tpl.patternOpacity);
      const patCss = patSvg ? `background-image:url("${Assets.svgToDataUri(patSvg)}");background-size:48px 48px;` : '';
      const layersMarkup = (tpl.layers || [])
        .map((l) => {
          const left = 50 + ((l.x || 0) / 240) * 100;
          const top = 50 + ((l.y || 0) / 490) * 100;
          if (l.type === 'sticker') {
            const stk = Assets.getStickerById(l.stickerId);
            const w = ((l.width || 60) / 240) * 100;
            return `<div style="position:absolute;left:${left}%;top:${top}%;width:${w}%;transform:translate(-50%,-50%) rotate(${l.rotation || 0}deg);">${stk.svg}</div>`;
          }
          if (l.type === 'text') {
            const f = Assets.getFontById(l.fontId);
            const bgPill = l.badgeBg && l.badgeBg !== 'transparent' ? `background:${l.badgeBg};padding:4px 10px;border-radius:8px;` : '';
            return `<div style="position:absolute;left:${left}%;top:${top}%;transform:translate(-50%,-50%) rotate(${l.rotation || 0}deg);font-family:${f.css};font-weight:${f.weight};font-size:${l.fontSize}px;color:${l.color};white-space:pre;text-align:center;${bgPill}">${escapeHtml(l.text)}</div>`;
          }
          return '';
        })
        .join('');

      heroCard.innerHTML = `
        <div style="width:236px;height:476px;border-radius:36px;padding:10px;background:#191b22;border:1.5px solid #353947;position:relative;">
          <div style="position:relative;width:100%;height:100%;border-radius:27px;overflow:hidden;${bg}">
            <div style="position:absolute;inset:0;${patCss}"></div>
            <div style="position:absolute;inset:0;">${layersMarkup}</div>
            <div style="position:absolute;inset:0;background:linear-gradient(135deg,rgba(255,255,255,0.22),transparent 45%);pointer-events:none;"></div>
            <div style="position:absolute;inset:0;pointer-events:none;">${camSpec.svg}</div>
          </div>
        </div>
        <div style="text-align:center;margin-top:10px;font-family:var(--font-mono);font-size:0.75rem;color:var(--text-secondary);">
          ${model.brandName} ${model.name}
        </div>
      `;

      heroChips.innerHTML = heroPresets
        .map(
          (p, i) =>
            `<button type="button" class="hero-chip-btn ${i === idx ? 'active' : ''}" data-idx="${i}">${p.label}</button>`
        )
        .join('');
    }

    if (heroCard && heroChips) {
      renderHeroCard(0);
      heroChips.addEventListener('click', (e) => {
        const btn = e.target.closest('.hero-chip-btn');
        if (!btn) return;
        renderHeroCard(Number(btn.dataset.idx));
      });
    }

    if (heroStage && heroCard) {
      heroStage.addEventListener('pointermove', (e) => {
        const r = heroStage.getBoundingClientRect();
        const rx = ((e.clientY - r.top) / r.height - 0.5) * -18;
        const ry = ((e.clientX - r.left) / r.width - 0.5) * 20;
        heroCard.style.transform = `rotateX(${rx.toFixed(1)}deg) rotateY(${ry.toFixed(1)}deg)`;
      });
      heroStage.addEventListener('pointerleave', () => {
        heroCard.style.transform = 'rotateX(0deg) rotateY(0deg)';
      });
    }
  }

  function renderModelsDirectory() {
    const Catalog = CaseCraft.Catalog;
    const Store = CaseCraft.Store;
    const tabsEl = document.getElementById('directory-brand-tabs');
    const gridEl = document.getElementById('models-directory-grid');
    const searchEl = document.getElementById('directory-search-input');
    if (!tabsEl || !gridEl) return;

    const activeBrand = window.CaseCraftDirectoryBrand || 'all';
    const q = (searchEl?.value || '').trim().toLowerCase();

    const brandsList = [
      ...Catalog.BRANDS,
      ...(Store.state.customModels.length ? [{ id: 'custom', name: 'My Custom Models' }] : [])
    ];

    tabsEl.innerHTML = brandsList
      .map(
        (b) =>
          `<button type="button" class="filter-tab ${activeBrand === b.id ? 'active' : ''}" data-brand="${b.id}">${escapeHtml(b.name)}</button>`
      )
      .join('');

    const allModels = [...Store.state.customModels, ...Catalog.PHONE_MODELS];
    const filtered = allModels.filter((m) => {
      const brandOk = activeBrand === 'all' || m.brand === activeBrand;
      const qOk =
        !q ||
        m.name.toLowerCase().includes(q) ||
        m.brandName.toLowerCase().includes(q) ||
        m.screen.toLowerCase().includes(q);
      return brandOk && qOk;
    });

    let html = filtered
      .map(
        (m) => `
        <article class="model-card">
          <div class="model-card-preview">
            <span class="model-brand-chip">${escapeHtml(m.brandName)}</span>
            ${CaseCraft.PhoneRenderer.renderModelThumbnailSvg(m)}
          </div>
          <div>
            <h3 class="model-card-title">${escapeHtml(m.name)}</h3>
            <div class="model-card-meta">${m.screen} Display • ${m.widthMm}×${m.heightMm}mm ${m.magsafe ? '• MagSafe' : ''}</div>
          </div>
          <button type="button" class="btn btn-primary btn-sm" data-pick-model="${m.id}">
            Design for Model →
          </button>
        </article>
      `
      )
      .join('');

    html += `
      <article class="model-card" style="border-style:dashed;justify-content:center;align-items:center;text-align:center;">
        <div style="width:48px;height:48px;border-radius:12px;background:var(--accent-soft);color:var(--accent);display:grid;place-items:center;font-size:1.5rem;font-weight:700;">+</div>
        <div>
          <h3 class="model-card-title">Don't See Your Phone?</h3>
          <p style="margin:6px 0 0;font-size:0.82rem;color:var(--text-secondary);">Create an instant custom-fit cover spec for any phone brand or model worldwide.</p>
        </div>
        <button type="button" class="btn btn-outline btn-sm" id="open-custom-model-from-dir">Add Custom Model</button>
      </article>
    `;

    gridEl.innerHTML = html;
  }

  function renderTemplatesGallery() {
    const gridEl = document.getElementById('templates-gallery-grid');
    if (!gridEl) return;
    const activeModel = CaseCraft.Catalog.getModelById(
      CaseCraft.Store.state.design.modelId,
      CaseCraft.Store.state.customModels
    );

    gridEl.innerHTML = CaseCraft.Assets.TEMPLATES.map(
      (tpl) => `
      <article class="template-card">
        <div class="template-preview-box">
          ${buildMiniPreviewMarkup(tpl, activeModel)}
        </div>
        <div class="template-card-body">
          <div>
            <h3 style="margin:0;font-family:var(--font-display);font-size:1.05rem;">${escapeHtml(tpl.name)}</h3>
            <p style="margin:4px 0 0;font-size:0.82rem;color:var(--text-secondary);">${escapeHtml(tpl.subtitle)}</p>
          </div>
          <button type="button" class="btn btn-dark btn-sm" data-use-template="${tpl.id}">
            Customize Template →
          </button>
        </div>
      </article>
    `
    ).join('');
  }

  function renderSavedGallery() {
    const gridEl = document.getElementById('saved-designs-grid');
    const navBadge = document.getElementById('nav-saved-count');
    const saved = CaseCraft.Store.state.savedDesigns;

    if (navBadge) {
      navBadge.textContent = saved.length;
      navBadge.style.display = saved.length ? 'inline-block' : 'none';
    }
    if (!gridEl) return;

    if (!saved.length) {
      gridEl.innerHTML = `
        <div class="empty-state" style="grid-column:1 / -1;">
          <h3 style="margin:0 0 8px;">No Saved Cover Designs Yet</h3>
          <p style="margin:0 0 18px;">Create a custom phone cover in the Studio and click <strong>Save Design</strong> to store it in your personal gallery.</p>
          <button type="button" class="btn btn-primary" onclick="CaseCraft.Store.setView('studio')">Open Cover Studio</button>
        </div>
      `;
      return;
    }

    gridEl.innerHTML = saved
      .map((item) => {
        const model = CaseCraft.Catalog.getModelById(item.design.modelId, CaseCraft.Store.state.customModels);
        const dateStr = new Date(item.savedAt).toLocaleDateString();
        return `
        <article class="template-card">
          <div class="template-preview-box">
            <img src="${item.thumbnail}" alt="${escapeHtml(item.title)}" style="max-height:215px;object-fit:contain;border-radius:12px;">
          </div>
          <div class="template-card-body">
            <div>
              <h3 style="margin:0;font-family:var(--font-display);font-size:1rem;">${escapeHtml(item.title)}</h3>
              <p style="margin:4px 0 0;font-size:0.78rem;color:var(--text-muted);">${escapeHtml(model.brandName)} ${escapeHtml(model.name)} • ${dateStr}</p>
            </div>
            <div style="display:grid;grid-template-columns:1fr auto;gap:8px;">
              <button type="button" class="btn btn-primary btn-sm" data-load-saved="${item.id}">Edit in Studio</button>
              <button type="button" class="btn btn-danger btn-sm" data-delete-saved="${item.id}" title="Delete">✕</button>
            </div>
          </div>
        </article>
      `;
      })
      .join('');
  }

  function renderCart() {
    const cart = CaseCraft.Store.state.cart;
    const countPill = document.getElementById('cart-count-pill');
    const itemsEl = document.getElementById('cart-items-list');
    const subtotalEl = document.getElementById('cart-subtotal');
    const totalEl = document.getElementById('cart-total');
    const discountRow = document.getElementById('cart-discount-row');
    const discountValEl = document.getElementById('cart-discount-val');
    const promoInput = document.getElementById('cart-promo-input');

    const totalQty = cart.reduce((acc, item) => acc + item.qty, 0);
    if (countPill) {
      countPill.textContent = totalQty;
      countPill.style.display = totalQty > 0 ? 'grid' : 'none';
    }
    if (!itemsEl) return;

    if (!cart.length) {
      itemsEl.innerHTML = `
        <div class="empty-state">
          <p style="margin:0 0 12px;">Your studio bag is empty.</p>
          <button type="button" class="btn btn-primary btn-sm" id="cart-go-studio">Design a Cover</button>
        </div>
      `;
    } else {
      itemsEl.innerHTML = cart
        .map(
          (item) => `
          <div class="cart-item">
            <img class="cart-thumb" src="${item.thumbnail}" alt="${escapeHtml(item.modelName)}">
            <div style="display:flex;flex-direction:column;justify-content:space-between;gap:6px;">
              <div>
                <div style="font-weight:700;font-size:0.9rem;">${escapeHtml(item.modelName)}</div>
                <div style="font-size:0.76rem;color:var(--text-secondary);">
                  ${escapeHtml(item.caseTypeName)} • ${escapeHtml(item.bumperName)}
                  ${item.magsafeRing !== 'none' ? '• MagSafe Ring' : ''}
                </div>
              </div>
              <div style="display:flex;align-items:center;justify-content:space-between;">
                <div style="display:inline-flex;align-items:center;gap:6px;background:var(--bg-surface);border:1px solid var(--border-subtle);border-radius:6px;padding:2px 6px;">
                  <button type="button" data-qty-minus="${item.id}" style="width:20px;font-weight:700;">−</button>
                  <span style="font-family:var(--font-mono);font-size:0.8rem;">${item.qty}</span>
                  <button type="button" data-qty-plus="${item.id}" style="width:20px;font-weight:700;">+</button>
                </div>
                <div style="display:flex;align-items:center;gap:10px;">
                  <strong style="font-family:var(--font-mono);">$${(item.price * item.qty).toFixed(2)}</strong>
                  <button type="button" data-remove-cart="${item.id}" style="color:var(--danger);font-size:0.8rem;font-weight:600;">Remove</button>
                </div>
              </div>
            </div>
          </div>
        `
        )
        .join('');
    }

    const subtotal = cart.reduce((acc, i) => acc + i.price * i.qty, 0);
    const hasPromo = (promoInput?.value || '').trim().toUpperCase() === 'STUDIO15';
    const discount = hasPromo ? subtotal * 0.15 : 0;
    if (subtotalEl) subtotalEl.textContent = `$${subtotal.toFixed(2)}`;
    if (discountRow && discountValEl) {
      discountRow.style.display = hasPromo && subtotal > 0 ? 'flex' : 'none';
      discountValEl.textContent = `-$${discount.toFixed(2)}`;
    }
    if (totalEl) totalEl.textContent = `$${(subtotal - discount).toFixed(2)}`;
  }

  function initStudioControls() {
    const Store = CaseCraft.Store;
    const Catalog = CaseCraft.Catalog;
    const Assets = CaseCraft.Assets;

    // Populate Left Studio Panels
    const brandSel = document.getElementById('studio-brand-filter');
    const modelSearch = document.getElementById('studio-model-search');
    const modelListEl = document.getElementById('studio-model-list');
    const caseTypeGridEl = document.getElementById('studio-case-types');
    const bumperSwatchesEl = document.getElementById('studio-bumper-swatches');
    const magsafeSel = document.getElementById('studio-magsafe-select');

    const solidSwatchesEl = document.getElementById('studio-solid-swatches');
    const gradPresetsEl = document.getElementById('studio-grad-presets');
    const patternGridEl = document.getElementById('studio-pattern-grid');
    const curatedArtGridEl = document.getElementById('studio-curated-art-grid');
    const stickerGridEl = document.getElementById('studio-sticker-grid');
    const stickerFilterEl = document.getElementById('studio-sticker-filter');
    const fontSelectEl = document.getElementById('text-font-select');

    if (brandSel) {
      brandSel.innerHTML = Catalog.BRANDS.map((b) => `<option value="${b.id}">${b.name}</option>`).join('');
    }

    if (fontSelectEl) {
      fontSelectEl.innerHTML = Assets.FONTS.map((f) => `<option value="${f.id}">${f.name}</option>`).join('');
    }

    function renderStudioModelsList() {
      if (!modelListEl) return;
      const bId = brandSel?.value || 'all';
      const q = (modelSearch?.value || '').trim().toLowerCase();
      const all = [...Store.state.customModels, ...Catalog.PHONE_MODELS];
      const filtered = all.filter((m) => {
        const bOk = bId === 'all' || m.brand === bId;
        const qOk = !q || m.name.toLowerCase().includes(q) || m.brandName.toLowerCase().includes(q);
        return bOk && qOk;
      });
      modelListEl.innerHTML =
        filtered
          .map(
            (m) => `
          <button type="button" class="studio-model-item ${Store.state.design.modelId === m.id ? 'active' : ''}" data-studio-model="${m.id}">
            <span>${escapeHtml(m.brandName)} ${escapeHtml(m.name)}</span>
            <span style="font-family:var(--font-mono);font-size:0.7rem;opacity:0.75;">${m.screen}</span>
          </button>
        `
          )
          .join('') || '<div style="font-size:0.82rem;color:var(--text-muted);padding:8px;">No match — add a Custom Model below!</div>';
    }

    function renderCaseAndBumper() {
      const d = Store.state.design;
      if (caseTypeGridEl) {
        caseTypeGridEl.innerHTML = Catalog.CASE_TYPES.map(
          (c) => `
          <button type="button" class="case-type-card ${d.caseTypeId === c.id ? 'active' : ''}" data-case-type="${c.id}">
            <div style="display:flex;justify-content:space-between;align-items:center;">
              <strong>${c.name}</strong>
              <span style="font-family:var(--font-mono);color:var(--accent);font-weight:700;">$${c.price}</span>
            </div>
            <span>${c.badge} • ${c.desc}</span>
          </button>
        `
        ).join('');
      }
      if (bumperSwatchesEl) {
        bumperSwatchesEl.innerHTML = Catalog.BUMPER_COLORS.map(
          (b) => `
          <button type="button" class="swatch-btn ${d.bumperId === b.id ? 'active' : ''}" data-bumper="${b.id}" title="${b.name}" style="background:${b.hex};"></button>
        `
        ).join('');
      }
      if (magsafeSel) magsafeSel.value = d.magsafeRing || 'none';
    }

    function renderBgControls() {
      const d = Store.state.design;
      if (solidSwatchesEl) {
        solidSwatchesEl.innerHTML =
          `<button type="button" class="swatch-btn swatch-clear ${d.bgMode === 'transparent' ? 'active' : ''}" data-bg-transparent="true" title="Transparent / Clear"></button>` +
          Assets.SOLID_SWATCHES.map(
            (hex) =>
              `<button type="button" class="swatch-btn ${d.bgMode === 'solid' && d.bgColor === hex ? 'active' : ''}" data-bg-solid="${hex}" style="background:${hex};"></button>`
          ).join('');
      }
      if (gradPresetsEl) {
        gradPresetsEl.innerHTML = Assets.GRADIENT_PRESETS.map(
          (g) => `
          <button type="button" class="swatch-btn" data-grad-preset="${g.id}" title="${g.name}" style="background:linear-gradient(${g.angle}deg, ${g.c1}, ${g.c2}, ${g.c3});aspect-ratio:1.6;"></button>
        `
        ).join('');
      }
      if (patternGridEl) {
        patternGridEl.innerHTML = Assets.PATTERNS.map((p) => {
          const svg = Assets.buildPatternTileSvg(p.id, '#4f46e5', 0.4);
          const bg = svg ? `background-image:url("${Assets.svgToDataUri(svg)}");background-size:20px 20px;` : '';
          return `
            <button type="button" class="pattern-btn ${d.patternId === p.id ? 'active' : ''}" data-pattern="${p.id}">
              <div class="pattern-preview-dot" style="${bg}"></div>
              <span>${p.name}</span>
            </button>
          `;
        }).join('');
      }

      const g1 = document.getElementById('grad-color-1');
      const g2 = document.getElementById('grad-color-2');
      const g3 = document.getElementById('grad-color-3');
      const gAng = document.getElementById('grad-angle-slider');
      const pCol = document.getElementById('pattern-color-input');
      const pOp = document.getElementById('pattern-opacity-slider');
      if (g1) g1.value = d.grad1 || '#4f46e5';
      if (g2) g2.value = d.grad2 || '#9333ea';
      if (g3) g3.value = d.grad3 || '#ff5a36';
      if (gAng) gAng.value = d.gradAngle || 135;
      if (pCol) pCol.value = d.patternColor || '#111216';
      if (pOp) pOp.value = Math.round((d.patternOpacity ?? 0.2) * 100);
    }

    if (curatedArtGridEl) {
      curatedArtGridEl.innerHTML = Assets.CURATED_ARTWORKS.map(
        (a) => `
        <button type="button" class="asset-thumb-btn" data-curated-art="${a.id}" title="Add ${a.name}">
          ${a.svg}
        </button>
      `
      ).join('');
    }

    function renderStickersGrid() {
      if (!stickerGridEl) return;
      const cat = stickerFilterEl?.value || 'all';
      const list = cat === 'all' ? Assets.STICKERS : Assets.STICKERS.filter((s) => s.cat === cat);
      stickerGridEl.innerHTML = list
        .map(
          (s) => `
        <button type="button" class="asset-thumb-btn" data-add-sticker="${s.id}" title="${s.name}">
          ${s.svg}
        </button>
      `
        )
        .join('');
    }

    // Right Inspector: Selected Layer & Layer Stack + Price Summary
    let lastRenderedPropKey = '';

    function renderInspector() {
      const state = Store.state;
      const d = state.design;
      const model = Catalog.getModelById(d.modelId, state.customModels);
      const caseType = Catalog.getCaseTypeById(d.caseTypeId);
      const bumper = Catalog.getBumperById(d.bumperId);

      // Selected Layer Properties
      const propBox = document.getElementById('selected-layer-props');
      const selLayer = d.layers.find((l) => l.id === state.selectedLayerId);

      if (propBox) {
        if (!selLayer) {
          lastRenderedPropKey = '';
          propBox.innerHTML = `<div style="font-size:0.8rem;color:var(--text-muted);">Click any photo, sticker, or text on the phone cover to resize, rotate, filter, or adjust opacity.</div>`;
        } else {
          const propKey = `${selLayer.id}:${selLayer.type}:${selLayer.grayscale ? 1 : 0}`;
          if (lastRenderedPropKey === propKey) {
            // Update values in place so sliders and textareas never lose drag state or focus
            const syncVal = (id, val) => {
              const el = document.getElementById(id);
              if (el && document.activeElement !== el) el.value = val;
            };
            const syncText = (id, txt) => {
              const el = document.getElementById(id);
              if (el) el.textContent = txt;
            };
            syncVal('insp-rotate', selLayer.rotation || 0);
            syncText('insp-rotate-val', `${selLayer.rotation || 0}°`);
            syncVal('insp-opacity', Math.round((selLayer.opacity ?? 1) * 100));
            syncText('insp-opacity-val', `${Math.round((selLayer.opacity ?? 1) * 100)}%`);
            syncVal('insp-brightness', selLayer.brightness ?? 100);
            syncText('insp-brightness-val', `${selLayer.brightness ?? 100}%`);
            syncVal('insp-contrast', selLayer.contrast ?? 100);
            syncText('insp-contrast-val', `${selLayer.contrast ?? 100}%`);
            syncVal('insp-saturate', selLayer.saturate ?? 100);
            syncText('insp-saturate-val', `${selLayer.saturate ?? 100}%`);
            syncVal('insp-text-size', selLayer.fontSize || 24);
            syncText('insp-text-size-val', `${selLayer.fontSize || 24}`);
            syncVal('insp-text-color', selLayer.color || '#ffffff');
            syncVal('insp-text-val', selLayer.text || '');
          } else {
            lastRenderedPropKey = propKey;
            let extraControls = '';
            if (selLayer.type === 'image') {
              extraControls = `
                <div class="control-group">
                  <label class="control-label">Brightness <span class="mono-val" id="insp-brightness-val">${selLayer.brightness ?? 100}%</span></label>
                  <input type="range" class="range-slider" id="insp-brightness" min="40" max="160" value="${selLayer.brightness ?? 100}">
                </div>
                <div class="control-group">
                  <label class="control-label">Contrast <span class="mono-val" id="insp-contrast-val">${selLayer.contrast ?? 100}%</span></label>
                  <input type="range" class="range-slider" id="insp-contrast" min="50" max="170" value="${selLayer.contrast ?? 100}">
                </div>
                <div class="control-group">
                  <label class="control-label">Saturation <span class="mono-val" id="insp-saturate-val">${selLayer.saturate ?? 100}%</span></label>
                  <input type="range" class="range-slider" id="insp-saturate" min="0" max="200" value="${selLayer.saturate ?? 100}">
                </div>
                <div style="display:flex;gap:6px;flex-wrap:wrap;">
                  <button type="button" class="btn btn-outline btn-sm" id="insp-fit-full">Fill Cover</button>
                  <button type="button" class="btn btn-outline btn-sm" id="insp-toggle-bw">${selLayer.grayscale ? 'Color' : 'B&W Filter'}</button>
                </div>
              `;
            } else if (selLayer.type === 'text') {
              extraControls = `
                <div class="control-group">
                  <label class="control-label">Text Content</label>
                  <textarea class="input-field" id="insp-text-val" rows="2">${escapeHtml(selLayer.text || '')}</textarea>
                </div>
                <div style="display:grid;grid-template-columns:1fr 1fr;gap:8px;">
                  <div class="control-group">
                    <label class="control-label">Size <span class="mono-val" id="insp-text-size-val">${selLayer.fontSize || 24}</span></label>
                    <input type="range" class="range-slider" id="insp-text-size" min="10" max="72" value="${selLayer.fontSize || 24}">
                  </div>
                  <div class="control-group">
                    <label class="control-label">Color</label>
                    <input type="color" class="input-field" id="insp-text-color" style="height:34px;padding:2px;" value="${selLayer.color || '#ffffff'}">
                  </div>
                </div>
              `;
            }

            propBox.innerHTML = `
              <div style="display:flex;align-items:center;justify-content:space-between;">
                <strong style="font-size:0.86rem;">${escapeHtml(selLayer.name || selLayer.type.toUpperCase())}</strong>
                <div style="display:flex;gap:4px;">
                  <button type="button" class="btn btn-outline btn-sm" id="insp-center-layer" title="Center">Center</button>
                  <button type="button" class="btn btn-outline btn-sm" id="insp-dup-layer" title="Duplicate">Copy</button>
                  <button type="button" class="btn btn-danger btn-sm" id="insp-del-layer" title="Delete">✕</button>
                </div>
              </div>
              <div style="display:grid;grid-template-columns:1fr 1fr;gap:8px;">
                <div class="control-group">
                  <label class="control-label">Rotate <span class="mono-val" id="insp-rotate-val">${selLayer.rotation || 0}°</span></label>
                  <input type="range" class="range-slider" id="insp-rotate" min="-180" max="180" value="${selLayer.rotation || 0}">
                </div>
                <div class="control-group">
                  <label class="control-label">Opacity <span class="mono-val" id="insp-opacity-val">${Math.round((selLayer.opacity ?? 1) * 100)}%</span></label>
                  <input type="range" class="range-slider" id="insp-opacity" min="10" max="100" value="${Math.round((selLayer.opacity ?? 1) * 100)}">
                </div>
              </div>
              ${extraControls}
            `;

            // Bind live inspector listeners (pointerdown/focus saves undo snapshot once per gesture)
            const bindSlider = (id, fn) => {
              const el = document.getElementById(id);
              if (!el) return;
              let snapped = false;
              el.addEventListener('pointerdown', () => { snapped = false; });
              el.addEventListener('focus', () => { snapped = false; });
              el.addEventListener('input', () => {
                const record = !snapped;
                snapped = true;
                fn(el.value, record);
              });
            };
            bindSlider('insp-rotate', (v, rec) => Store.updateLayer(selLayer.id, { rotation: Number(v) }, rec));
            bindSlider('insp-opacity', (v, rec) => Store.updateLayer(selLayer.id, { opacity: Number(v) / 100 }, rec));
            bindSlider('insp-brightness', (v, rec) => Store.updateLayer(selLayer.id, { brightness: Number(v) }, rec));
            bindSlider('insp-contrast', (v, rec) => Store.updateLayer(selLayer.id, { contrast: Number(v) }, rec));
            bindSlider('insp-saturate', (v, rec) => Store.updateLayer(selLayer.id, { saturate: Number(v) }, rec));
            bindSlider('insp-text-size', (v, rec) => Store.updateLayer(selLayer.id, { fontSize: Number(v) }, rec));
            bindSlider('insp-text-color', (v, rec) => Store.updateLayer(selLayer.id, { color: v }, rec));
            bindSlider('insp-text-val', (v, rec) => Store.updateLayer(selLayer.id, { text: v, name: v.slice(0, 18) || 'Text' }, rec));

            document.getElementById('insp-center-layer')?.addEventListener('click', () => Store.updateLayer(selLayer.id, { x: 0, y: 0 }, true));
            document.getElementById('insp-dup-layer')?.addEventListener('click', () => Store.duplicateLayer(selLayer.id));
            document.getElementById('insp-del-layer')?.addEventListener('click', () => Store.deleteLayer(selLayer.id));
            document.getElementById('insp-fit-full')?.addEventListener('click', () => {
              const curModel = Catalog.getModelById(Store.state.design.modelId, Store.state.customModels);
              const h = Math.round(240 / (curModel.widthMm / curModel.heightMm));
              Store.updateLayer(selLayer.id, { x: 0, y: 0, width: 244, height: h + 4, rotation: 0 }, true);
            });
            document.getElementById('insp-toggle-bw')?.addEventListener('click', () => {
              Store.updateLayer(selLayer.id, { grayscale: selLayer.grayscale ? 0 : 100 }, true);
            });
          }
        }
      }

      // Layer Stack List (Top to Bottom)
      const stackEl = document.getElementById('studio-layer-list');
      if (stackEl) {
        if (!d.layers.length) {
          stackEl.innerHTML = `<div style="font-size:0.78rem;color:var(--text-muted);">No layers yet. Add photos, text, or stickers!</div>`;
        } else {
          const reversed = [...d.layers].reverse();
          stackEl.innerHTML = reversed
            .map((l) => {
              const icon = l.type === 'text' ? 'T' : l.type === 'image' ? '🖼' : '★';
              return `
              <div class="layer-row ${state.selectedLayerId === l.id ? 'active' : ''}" data-select-layer="${l.id}">
                <span style="font-family:var(--font-mono);font-size:0.75rem;opacity:0.7;">${icon}</span>
                <span class="layer-row-title">${escapeHtml(l.name || l.text || l.type)}</span>
                <div class="layer-mini-actions">
                  <button type="button" class="layer-mini-btn" data-layer-up="${l.id}" title="Bring Forward">↑</button>
                  <button type="button" class="layer-mini-btn" data-layer-down="${l.id}" title="Send Backward">↓</button>
                  <button type="button" class="layer-mini-btn" data-layer-lock="${l.id}" title="${l.locked ? 'Unlock' : 'Lock'}">${l.locked ? '🔒' : '🔓'}</button>
                </div>
              </div>
            `;
            })
            .join('');
        }
      }

      // Order Summary
      const summarySpecEl = document.getElementById('inspector-spec-summary');
      const priceEl = document.getElementById('inspector-total-price');
      const magExtra = d.magsafeRing && d.magsafeRing !== 'none' ? 4 : 0;
      const total = caseType.price + magExtra;
      if (summarySpecEl) {
        summarySpecEl.textContent = `${model.brandName} ${model.name} • ${caseType.name} (${bumper.name})`;
      }
      if (priceEl) {
        priceEl.textContent = `$${total.toFixed(2)}`;
      }

      // Undo/Redo buttons state
      const undoBtn = document.getElementById('btn-undo');
      const redoBtn = document.getElementById('btn-redo');
      if (undoBtn) undoBtn.disabled = !Store.canUndo();
      if (redoBtn) redoBtn.disabled = !Store.canRedo();
    }

    // Event Bindings inside Studio
    brandSel?.addEventListener('change', renderStudioModelsList);
    modelSearch?.addEventListener('input', renderStudioModelsList);
    stickerFilterEl?.addEventListener('change', renderStickersGrid);

    modelListEl?.addEventListener('click', (e) => {
      const btn = e.target.closest('[data-studio-model]');
      if (!btn) return;
      Store.updateDesign({ modelId: btn.dataset.studioModel });
      showToast('Phone model updated!');
    });

    caseTypeGridEl?.addEventListener('click', (e) => {
      const btn = e.target.closest('[data-case-type]');
      if (btn) Store.updateDesign({ caseTypeId: btn.dataset.caseType });
    });

    bumperSwatchesEl?.addEventListener('click', (e) => {
      const btn = e.target.closest('[data-bumper]');
      if (btn) Store.updateDesign({ bumperId: btn.dataset.bumper });
    });

    magsafeSel?.addEventListener('change', () => {
      Store.updateDesign({ magsafeRing: magsafeSel.value });
    });

    solidSwatchesEl?.addEventListener('click', (e) => {
      const t = e.target.closest('.swatch-btn');
      if (!t) return;
      if (t.dataset.bgTransparent) {
        Store.updateDesign({ bgMode: 'transparent' });
      } else if (t.dataset.bgSolid) {
        Store.updateDesign({ bgMode: 'solid', bgColor: t.dataset.bgSolid });
      }
    });

    gradPresetsEl?.addEventListener('click', (e) => {
      const btn = e.target.closest('[data-grad-preset]');
      if (!btn) return;
      const g = Assets.GRADIENT_PRESETS.find((x) => x.id === btn.dataset.gradPreset);
      if (g) {
        Store.updateDesign({ bgMode: 'gradient', grad1: g.c1, grad2: g.c2, grad3: g.c3, gradAngle: g.angle });
      }
    });

    ['grad-color-1', 'grad-color-2', 'grad-color-3', 'grad-angle-slider'].forEach((id) => {
      document.getElementById(id)?.addEventListener('input', () => {
        Store.updateDesign(
          {
            bgMode: 'gradient',
            grad1: document.getElementById('grad-color-1').value,
            grad2: document.getElementById('grad-color-2').value,
            grad3: document.getElementById('grad-color-3').value,
            gradAngle: Number(document.getElementById('grad-angle-slider').value)
          },
          false
        );
      });
    });

    document.getElementById('bg-custom-picker')?.addEventListener('input', (e) => {
      Store.updateDesign({ bgMode: 'solid', bgColor: e.target.value }, false);
    });

    patternGridEl?.addEventListener('click', (e) => {
      const btn = e.target.closest('[data-pattern]');
      if (btn) Store.updateDesign({ patternId: btn.dataset.pattern });
    });

    document.getElementById('pattern-color-input')?.addEventListener('input', (e) => {
      Store.updateDesign({ patternColor: e.target.value }, false);
    });
    document.getElementById('pattern-opacity-slider')?.addEventListener('input', (e) => {
      Store.updateDesign({ patternOpacity: Number(e.target.value) / 100 }, false);
    });

    // Curated Artworks
    curatedArtGridEl?.addEventListener('click', (e) => {
      const btn = e.target.closest('[data-curated-art]');
      if (!btn) return;
      const art = Assets.CURATED_ARTWORKS.find((a) => a.id === btn.dataset.curatedArt);
      if (!art) return;
      const model = Catalog.getModelById(Store.state.design.modelId, Store.state.customModels);
      const artH = Math.round(240 / (model.widthMm / model.heightMm));
      Store.addLayer({
        type: 'image',
        name: art.name,
        src: Assets.svgToDataUri(art.svg),
        x: 0,
        y: 0,
        width: 242,
        height: artH + 2
      });
      showToast(`Applied "${art.name}" artwork!`);
    });

    // Stickers
    stickerGridEl?.addEventListener('click', (e) => {
      const btn = e.target.closest('[data-add-sticker]');
      if (!btn) return;
      const stk = Assets.getStickerById(btn.dataset.addSticker);
      Store.addLayer({
        type: 'sticker',
        name: stk.name,
        stickerId: stk.id,
        x: 0,
        y: 35,
        width: 68,
        height: 68
      });
    });

    // Add Text Layer Button
    document.getElementById('btn-add-text-layer')?.addEventListener('click', () => {
      const txt = document.getElementById('text-edit-content')?.value.trim() || 'YOUR TEXT';
      const fontId = document.getElementById('text-font-select')?.value || 'display';
      const color = document.getElementById('text-color-input')?.value || '#111216';
      const strokeColor = document.getElementById('text-stroke-input')?.value || '#ffffff';
      const strokeWidth = Number(document.getElementById('text-stroke-width')?.value || 0);
      const badgeBg = document.getElementById('text-badge-check')?.checked ? '#ffffff' : 'transparent';

      Store.addLayer({
        type: 'text',
        name: txt.slice(0, 18),
        text: txt,
        fontId,
        fontSize: 26,
        color,
        strokeWidth,
        strokeColor,
        badgeBg,
        shadow: true,
        x: 0,
        y: 45,
        width: 170,
        height: 64
      });
    });

    // Layer List Actions
    document.getElementById('studio-layer-list')?.addEventListener('click', (e) => {
      const up = e.target.closest('[data-layer-up]');
      const down = e.target.closest('[data-layer-down]');
      const lock = e.target.closest('[data-layer-lock]');
      const row = e.target.closest('[data-select-layer]');

      if (up) {
        e.stopPropagation();
        Store.moveLayerOrder(up.dataset.layerUp, 'up');
      } else if (down) {
        e.stopPropagation();
        Store.moveLayerOrder(down.dataset.layerDown, 'down');
      } else if (lock) {
        e.stopPropagation();
        const l = Store.state.design.layers.find((x) => x.id === lock.dataset.layerLock);
        if (l) Store.updateLayer(l.id, { locked: !l.locked });
      } else if (row) {
        Store.selectLayer(row.dataset.selectLayer);
      }
    });

    // Image Upload Dropzone
    const dropzone = document.getElementById('upload-dropzone');
    const fileInput = document.getElementById('image-upload-input');

    function handleImageFile(file) {
      if (!file || !file.type.startsWith('image/')) {
        showToast('Please select a PNG, JPG, SVG, or WebP image.', 'warning');
        return;
      }
      const reader = new FileReader();
      reader.onload = (ev) => {
        const img = new Image();
        img.onload = () => {
          // Downscale huge photos cleanly to keep localStorage & canvas fast
          const maxDim = 1400;
          let srcUrl = ev.target.result;
          let w = img.width;
          let h = img.height;
          if (w > maxDim || h > maxDim) {
            const ratio = Math.min(maxDim / w, maxDim / h);
            const c = document.createElement('canvas');
            c.width = Math.round(w * ratio);
            c.height = Math.round(h * ratio);
            c.getContext('2d').drawImage(img, 0, 0, c.width, c.height);
            srcUrl = c.toDataURL('image/jpeg', 0.9);
            w = c.width;
            h = c.height;
          }
          const targetW = 190;
          const targetH = Math.round(targetW * (h / w));
          Store.addLayer({
            type: 'image',
            name: file.name.slice(0, 20),
            src: srcUrl,
            x: 0,
            y: 20,
            width: targetW,
            height: Math.min(440, Math.max(60, targetH)),
            brightness: 100,
            contrast: 100,
            saturate: 100,
            grayscale: 0,
            cornerRadius: 0
          });
          showToast('Photo added! Drag handles to resize or fill.');
        };
        img.src = ev.target.result;
      };
      reader.readAsDataURL(file);
    }

    dropzone?.addEventListener('click', () => fileInput?.click());
    fileInput?.addEventListener('change', (e) => {
      if (e.target.files?.[0]) handleImageFile(e.target.files[0]);
      fileInput.value = '';
    });
    dropzone?.addEventListener('dragover', (e) => {
      e.preventDefault();
      dropzone.classList.add('dragover');
    });
    dropzone?.addEventListener('dragleave', () => dropzone.classList.remove('dragover'));
    dropzone?.addEventListener('drop', (e) => {
      e.preventDefault();
      dropzone.classList.remove('dragover');
      if (e.dataTransfer.files?.[0]) handleImageFile(e.dataTransfer.files[0]);
    });

    // Subscribe to updates
    Store.subscribe((state, reason) => {
      renderStudioModelsList();
      renderCaseAndBumper();
      renderBgControls();
      renderInspector();
      if (reason === 'saved') renderSavedGallery();
      if (reason === 'cart') renderCart();
    });

    renderStudioModelsList();
    renderCaseAndBumper();
    renderBgControls();
    renderStickersGrid();
    renderInspector();
  }

  CaseCraft.Views = {
    showToast,
    initHomeShowcase,
    renderModelsDirectory,
    renderTemplatesGallery,
    renderSavedGallery,
    renderCart,
    initStudioControls
  };
})(window);
