/* ==========================================================================
   CaseCraft Studio — Parametric Hardware & Camera Island SVG Renderer
   ========================================================================== */
(function (global) {
  const CaseCraft = (global.CaseCraft = global.CaseCraft || {});

  function lensSvg(cx, cy, r, accent = '#3b82f6') {
    return `
      <circle cx="${cx}" cy="${cy}" r="${r}" fill="#14151a" stroke="#3f4350" stroke-width="1.6"/>
      <circle cx="${cx}" cy="${cy}" r="${r * 0.72}" fill="#090a0e" stroke="#272a34" stroke-width="1"/>
      <circle cx="${cx}" cy="${cy}" r="${r * 0.36}" fill="#16233d"/>
      <circle cx="${cx - r * 0.16}" cy="${cy - r * 0.16}" r="${Math.max(1.4, r * 0.15)}" fill="${accent}" fill-opacity="0.72"/>
    `;
  }

  /**
   * Returns SVG markup (viewBox 0 0 240 490) for the camera cutout/module
   * and normalized keep-out rectangle (0..1) for smart camera-overlap detection.
   */
  function getCameraSpec(cameraType, bumperColor = '#18191e') {
    const bumpStroke = 'rgba(255,255,255,0.22)';
    let svgInner = '';
    let keepOut = { x1: 0.05, y1: 0.03, x2: 0.48, y2: 0.24 };

    switch (cameraType) {
      case 'apple-pro-3':
        keepOut = { x1: 0.05, y1: 0.03, x2: 0.50, y2: 0.25 };
        svgInner = `
          <rect x="14" y="14" width="96" height="98" rx="22" fill="${bumperColor}" fill-opacity="0.92" stroke="${bumpStroke}" stroke-width="1.5"/>
          <rect x="19" y="19" width="86" height="88" rx="18" fill="#181920" stroke="#2d303a" stroke-width="1"/>
          ${lensSvg(41, 41, 16)}
          ${lensSvg(41, 83, 16)}
          ${lensSvg(82, 62, 16)}
          <circle cx="82" cy="34" r="6" fill="#fef3c7" stroke="#52525b" stroke-width="1"/>
          <circle cx="82" cy="91" r="6.5" fill="#111216" stroke="#3f3f46" stroke-width="1"/>
        `;
        break;

      case 'apple-vert-2':
        keepOut = { x1: 0.05, y1: 0.03, x2: 0.36, y2: 0.25 };
        svgInner = `
          <rect x="15" y="15" width="52" height="94" rx="26" fill="${bumperColor}" stroke="${bumpStroke}" stroke-width="1.5"/>
          <rect x="19" y="19" width="44" height="86" rx="22" fill="#181920"/>
          ${lensSvg(41, 41, 15.5)}
          ${lensSvg(41, 83, 15.5)}
          <circle cx="80" cy="62" r="5.5" fill="#fef3c7" stroke="#52525b" stroke-width="1"/>
        `;
        break;

      case 'apple-diag-2':
        keepOut = { x1: 0.05, y1: 0.03, x2: 0.45, y2: 0.22 };
        svgInner = `
          <rect x="14" y="14" width="84" height="84" rx="20" fill="${bumperColor}" stroke="${bumpStroke}" stroke-width="1.5"/>
          <rect x="19" y="19" width="74" height="74" rx="16" fill="#181920"/>
          ${lensSvg(39, 39, 14.5)}
          ${lensSvg(73, 73, 14.5)}
          <circle cx="74" cy="36" r="5.5" fill="#fef3c7" stroke="#52525b" stroke-width="1"/>
          <circle cx="38" cy="74" r="2.5" fill="#3f3f46"/>
        `;
        break;

      case 'apple-single':
        keepOut = { x1: 0.05, y1: 0.03, x2: 0.34, y2: 0.14 };
        svgInner = `
          <rect x="16" y="16" width="60" height="36" rx="18" fill="#14151a" stroke="${bumpStroke}" stroke-width="1.5"/>
          ${lensSvg(34, 34, 11.5)}
          <circle cx="60" cy="34" r="5" fill="#fef3c7"/>
        `;
        break;

      case 'samsung-ultra-5':
        keepOut = { x1: 0.05, y1: 0.03, x2: 0.42, y2: 0.30 };
        svgInner = `
          <rect x="14" y="14" width="78" height="122" rx="16" fill="${bumperColor}" fill-opacity="0.32" stroke="${bumpStroke}" stroke-width="1"/>
          ${lensSvg(34, 34, 14)}
          ${lensSvg(34, 72, 14)}
          ${lensSvg(34, 110, 14)}
          ${lensSvg(70, 53, 9.5, '#ef4444')}
          <circle cx="70" cy="76" r="5" fill="#fef3c7" stroke="#52525b" stroke-width="1"/>
          ${lensSvg(70, 99, 9.5)}
        `;
        break;

      case 'samsung-vert-3':
      case 'vert-pill-3':
        keepOut = { x1: 0.05, y1: 0.03, x2: 0.34, y2: 0.28 };
        svgInner = `
          <rect x="16" y="16" width="44" height="114" rx="22" fill="${bumperColor}" stroke="${bumpStroke}" stroke-width="1.4"/>
          ${lensSvg(38, 36, 13)}
          ${lensSvg(38, 72, 13)}
          ${lensSvg(38, 108, 13)}
          <circle cx="72" cy="54" r="4.5" fill="#fef3c7" stroke="#52525b" stroke-width="1"/>
        `;
        break;

      case 'samsung-flip':
        keepOut = { x1: 0.04, y1: 0.02, x2: 0.96, y2: 0.44 };
        svgInner = `
          <rect x="14" y="14" width="212" height="176" rx="18" fill="#101116" stroke="${bumpStroke}" stroke-width="1.8"/>
          <rect x="20" y="20" width="200" height="164" rx="14" fill="#181b24"/>
          ${lensSvg(146, 46, 13)}
          ${lensSvg(186, 46, 13)}
          <line x1="8" y1="245" x2="232" y2="245" stroke="rgba(255,255,255,0.22)" stroke-dasharray="5 4" stroke-width="1.5"/>
          <text x="120" y="114" text-anchor="middle" font-family="monospace" font-size="10" fill="#64748b">COVER DISPLAY</text>
        `;
        break;

      case 'samsung-fold':
        keepOut = { x1: 0.05, y1: 0.03, x2: 0.32, y2: 0.29 };
        svgInner = `
          <rect x="15" y="15" width="42" height="118" rx="21" fill="#14151a" stroke="${bumpStroke}" stroke-width="1.5"/>
          ${lensSvg(36, 36, 13)}
          ${lensSvg(36, 73, 13)}
          ${lensSvg(36, 110, 13)}
          <circle cx="68" cy="36" r="5" fill="#fef3c7"/>
        `;
        break;

      case 'pixel-visor-pill':
        keepOut = { x1: 0.04, y1: 0.07, x2: 0.96, y2: 0.24 };
        svgInner = `
          <rect x="16" y="42" width="208" height="58" rx="29" fill="#272932" stroke="${bumpStroke}" stroke-width="1.8"/>
          <rect x="26" y="50" width="144" height="42" rx="21" fill="#0f1015"/>
          ${lensSvg(52, 71, 14)}
          ${lensSvg(94, 71, 14)}
          ${lensSvg(138, 71, 13.5)}
          <circle cx="195" cy="71" r="6.5" fill="#fef3c7"/>
        `;
        break;

      case 'pixel-bar':
        keepOut = { x1: 0.0, y1: 0.07, x2: 1.0, y2: 0.23 };
        svgInner = `
          <rect x="0" y="42" width="240" height="56" rx="4" fill="#2b2e37" stroke="${bumpStroke}" stroke-width="1.5"/>
          <rect x="24" y="52" width="114" height="36" rx="18" fill="#0d0e12"/>
          ${lensSvg(48, 70, 13)}
          ${lensSvg(84, 70, 13)}
          ${lensSvg(118, 70, 11)}
          <circle cx="176" cy="70" r="6" fill="#fef3c7"/>
        `;
        break;

      case 'pixel-fold':
        keepOut = { x1: 0.05, y1: 0.04, x2: 0.56, y2: 0.21 };
        svgInner = `
          <rect x="16" y="20" width="118" height="68" rx="18" fill="#24262f" stroke="${bumpStroke}" stroke-width="1.6"/>
          <rect x="24" y="28" width="102" height="24" rx="12" fill="#0e0f14"/>
          <rect x="24" y="57" width="102" height="24" rx="12" fill="#0e0f14"/>
          ${lensSvg(42, 40, 9)}
          ${lensSvg(72, 40, 9)}
          ${lensSvg(42, 69, 9)}
          <circle cx="106" cy="69" r="5" fill="#fef3c7"/>
        `;
        break;

      case 'circle-center-large':
        keepOut = { x1: 0.20, y1: 0.06, x2: 0.80, y2: 0.36 };
        svgInner = `
          <circle cx="120" cy="100" r="62" fill="#181920" stroke="#71717a" stroke-width="3"/>
          <circle cx="120" cy="100" r="54" fill="#0f1015" stroke="#27272a" stroke-width="1.5"/>
          ${lensSvg(98, 82, 14.5)}
          ${lensSvg(142, 82, 14.5)}
          ${lensSvg(98, 122, 14.5)}
          <rect x="128" y="108" width="26" height="24" rx="6" fill="#1b1e28" stroke="#3f3f46" stroke-width="1.2"/>
          <circle cx="120" cy="62" r="4.5" fill="#fef3c7"/>
        `;
        break;

      case 'circle-offset':
        keepOut = { x1: 0.06, y1: 0.04, x2: 0.58, y2: 0.29 };
        svgInner = `
          <circle cx="76" cy="76" r="52" fill="#181920" stroke="#71717a" stroke-width="2.5"/>
          <circle cx="76" cy="76" r="45" fill="#0f1015"/>
          ${lensSvg(58, 60, 12.5)}
          ${lensSvg(94, 60, 12.5)}
          ${lensSvg(58, 94, 12.5)}
          <circle cx="94" cy="94" r="7" fill="#fef3c7" stroke="#52525b" stroke-width="1"/>
        `;
        break;

      case 'square-matrix-4':
      case 'moto-corner-square':
        keepOut = { x1: 0.05, y1: 0.03, x2: 0.48, y2: 0.24 };
        svgInner = `
          <rect x="16" y="16" width="90" height="90" rx="18" fill="#17181e" stroke="${bumpStroke}" stroke-width="1.8"/>
          ${lensSvg(41, 41, 14)}
          ${lensSvg(81, 41, 14)}
          ${lensSvg(41, 81, 14)}
          <circle cx="81" cy="81" r="8" fill="#fef3c7" stroke="#52525b" stroke-width="1.2"/>
        `;
        break;

      case 'nothing-top-pill':
        keepOut = { x1: 0.05, y1: 0.03, x2: 0.34, y2: 0.22 };
        svgInner = `
          <rect x="16" y="16" width="44" height="84" rx="22" fill="#181920" stroke="${bumpStroke}" stroke-width="1.5"/>
          ${lensSvg(38, 38, 14)}
          ${lensSvg(38, 78, 14)}
          <path d="M96 36 A50 50 0 0 1 164 78" fill="none" stroke="rgba(255,255,255,0.5)" stroke-width="4" stroke-linecap="round"/>
          <circle cx="78" cy="36" r="4.5" fill="#fef3c7"/>
        `;
        break;

      case 'nothing-center-pill':
        keepOut = { x1: 0.24, y1: 0.12, x2: 0.76, y2: 0.28 };
        svgInner = `
          <circle cx="120" cy="100" r="48" fill="none" stroke="rgba(255,255,255,0.45)" stroke-width="3.5" stroke-dasharray="32 14"/>
          <rect x="74" y="78" width="92" height="44" rx="22" fill="#181920" stroke="${bumpStroke}" stroke-width="1.6"/>
          ${lensSvg(98, 100, 14.5)}
          ${lensSvg(142, 100, 14.5)}
          <circle cx="182" cy="82" r="5" fill="#fef3c7"/>
        `;
        break;

      case 'huawei-triangle':
        keepOut = { x1: 0.05, y1: 0.03, x2: 0.48, y2: 0.24 };
        svgInner = `
          <path d="M26 16 L88 16 Q104 16 104 34 L104 88 Q104 106 86 100 L26 78 Q14 72 14 54 L14 32 Q14 16 26 16 Z" fill="#181920" stroke="${bumpStroke}" stroke-width="1.6"/>
          ${lensSvg(42, 42, 16.5)}
          ${lensSvg(82, 42, 12.5)}
          ${lensSvg(80, 78, 12.5)}
        `;
        break;

      case 'gamer-polygon':
        keepOut = { x1: 0.05, y1: 0.03, x2: 0.50, y2: 0.22 };
        svgInner = `
          <polygon points="18,16 108,16 94,88 18,88" fill="#181920" stroke="#ef4444" stroke-width="1.6"/>
          ${lensSvg(42, 42, 13, '#ef4444')}
          ${lensSvg(78, 42, 13, '#ef4444')}
          ${lensSvg(42, 70, 10, '#ef4444')}
          <circle cx="74" cy="70" r="5" fill="#fef3c7"/>
        `;
        break;

      default:
        svgInner = `
          <rect x="16" y="16" width="84" height="84" rx="20" fill="#181920" stroke="${bumpStroke}" stroke-width="1.5"/>
          ${lensSvg(40, 40, 14)}
          ${lensSvg(40, 76, 14)}
          ${lensSvg(76, 58, 14)}
        `;
    }

    const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 240 490" width="100%" height="100%">${svgInner}</svg>`;
    return { svg, svgInner, keepOut };
  }

  /**
   * Builds MagSafe translucent / metallic ring SVG overlay (viewBox 0 0 240 490)
   */
  function getMagSafeSvg(mode = 'none') {
    if (!mode || mode === 'none') return '';
    const strokeMap = {
      white: 'rgba(255,255,255,0.78)',
      black: 'rgba(20,22,28,0.72)',
      frost: 'rgba(203,213,225,0.65)'
    };
    const stroke = strokeMap[mode] || strokeMap.white;
    return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 240 490" width="100%" height="100%">
      <circle cx="120" cy="252" r="54" fill="none" stroke="${stroke}" stroke-width="10"/>
      <line x1="120" y1="322" x2="120" y2="356" stroke="${stroke}" stroke-width="10" stroke-linecap="round"/>
    </svg>`;
  }

  /**
   * Mini silhouette SVG for Model Directory & Cards
   */
  function renderModelThumbnailSvg(model) {
    const aspect = model.widthMm / model.heightMm;
    const h = 112;
    const w = Math.round(h * aspect);
    const rx = Math.round((model.cornerRadiusPct / 100) * w);
    const camSpec = getCameraSpec(model.camera, '#1e2028');
    // Scale 240x490 camera spec into miniature phone frame
    return `
      <svg xmlns="http://www.w3.org/2000/svg" width="${w + 10}" height="${h + 10}" viewBox="0 0 240 490">
        <rect x="4" y="4" width="232" height="482" rx="${Math.round((model.cornerRadiusPct / 100) * 232)}" fill="#262933" stroke="#525666" stroke-width="8"/>
        <rect x="14" y="14" width="212" height="462" rx="${Math.max(12, Math.round((model.cornerRadiusPct / 100) * 212))}" fill="#ffffff"/>
        ${camSpec.svgInner}
      </svg>
    `;
  }

  CaseCraft.PhoneRenderer = {
    getCameraSpec,
    getMagSafeSvg,
    renderModelThumbnailSvg
  };
})(window);
