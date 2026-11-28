/* ==========================================================================
   CaseCraft Studio — Comprehensive Phone Brands, Models & Hardware Catalog
   ========================================================================== */
(function (global) {
  const CaseCraft = (global.CaseCraft = global.CaseCraft || {});

  const BRANDS = [
    { id: 'all', name: 'All Brands' },
    { id: 'apple', name: 'Apple' },
    { id: 'samsung', name: 'Samsung' },
    { id: 'google', name: 'Google Pixel' },
    { id: 'oneplus', name: 'OnePlus' },
    { id: 'xiaomi', name: 'Xiaomi / Redmi / POCO' },
    { id: 'vivo', name: 'Vivo / iQOO' },
    { id: 'oppo', name: 'OPPO / Realme' },
    { id: 'nothing', name: 'Nothing' },
    { id: 'motorola', name: 'Motorola' },
    { id: 'sony', name: 'Sony & Asus' },
    { id: 'huawei', name: 'Huawei & Honor' }
  ];

  // Camera layout types rendered parametrically in phoneRenderer.js:
  // 'apple-pro-3' | 'apple-vert-2' | 'apple-diag-2' | 'apple-single'
  // 'samsung-ultra-5' | 'samsung-vert-3' | 'samsung-flip' | 'samsung-fold'
  // 'pixel-visor-pill' | 'pixel-bar' | 'pixel-fold'
  // 'circle-offset' | 'circle-center-large' | 'square-matrix-4' | 'vert-pill-3'
  // 'nothing-center-pill' | 'nothing-top-pill' | 'huawei-triangle' | 'moto-corner-square' | 'gamer-polygon'

  const PHONE_MODELS = [
    // --- APPLE ---
    { id: 'iphone-16-pro-max', brand: 'apple', brandName: 'Apple', name: 'iPhone 16 Pro Max', screen: '6.9"', widthMm: 77.6, heightMm: 163.0, cornerRadiusPct: 16, camera: 'apple-pro-3', magsafe: true, popular: true },
    { id: 'iphone-16-pro', brand: 'apple', brandName: 'Apple', name: 'iPhone 16 Pro', screen: '6.3"', widthMm: 71.5, heightMm: 149.6, cornerRadiusPct: 16.5, camera: 'apple-pro-3', magsafe: true, popular: true },
    { id: 'iphone-16-plus', brand: 'apple', brandName: 'Apple', name: 'iPhone 16 Plus', screen: '6.7"', widthMm: 77.8, heightMm: 160.9, cornerRadiusPct: 16, camera: 'apple-vert-2', magsafe: true },
    { id: 'iphone-16', brand: 'apple', brandName: 'Apple', name: 'iPhone 16', screen: '6.1"', widthMm: 71.6, heightMm: 147.6, cornerRadiusPct: 16.5, camera: 'apple-vert-2', magsafe: true, popular: true },
    { id: 'iphone-15-pro-max', brand: 'apple', brandName: 'Apple', name: 'iPhone 15 Pro Max', screen: '6.7"', widthMm: 76.7, heightMm: 159.9, cornerRadiusPct: 16, camera: 'apple-pro-3', magsafe: true },
    { id: 'iphone-15-pro', brand: 'apple', brandName: 'Apple', name: 'iPhone 15 Pro', screen: '6.1"', widthMm: 70.6, heightMm: 146.6, cornerRadiusPct: 16.5, camera: 'apple-pro-3', magsafe: true },
    { id: 'iphone-15', brand: 'apple', brandName: 'Apple', name: 'iPhone 15 / 15 Plus', screen: '6.1"', widthMm: 71.6, heightMm: 147.6, cornerRadiusPct: 16.5, camera: 'apple-diag-2', magsafe: true },
    { id: 'iphone-14-pro-max', brand: 'apple', brandName: 'Apple', name: 'iPhone 14 Pro / Max', screen: '6.7"', widthMm: 77.6, heightMm: 160.7, cornerRadiusPct: 16, camera: 'apple-pro-3', magsafe: true },
    { id: 'iphone-14', brand: 'apple', brandName: 'Apple', name: 'iPhone 14 / 13', screen: '6.1"', widthMm: 71.5, heightMm: 146.7, cornerRadiusPct: 16, camera: 'apple-diag-2', magsafe: true },
    { id: 'iphone-12', brand: 'apple', brandName: 'Apple', name: 'iPhone 12 / 12 Pro', screen: '6.1"', widthMm: 71.5, heightMm: 146.7, cornerRadiusPct: 15, camera: 'apple-vert-2', magsafe: true },
    { id: 'iphone-11', brand: 'apple', brandName: 'Apple', name: 'iPhone 11', screen: '6.1"', widthMm: 75.7, heightMm: 150.9, cornerRadiusPct: 17, camera: 'apple-vert-2', magsafe: false },
    { id: 'iphone-se-3', brand: 'apple', brandName: 'Apple', name: 'iPhone SE (3rd Gen)', screen: '4.7"', widthMm: 67.3, heightMm: 138.4, cornerRadiusPct: 15, camera: 'apple-single', magsafe: false },

    // --- SAMSUNG ---
    { id: 's25-ultra', brand: 'samsung', brandName: 'Samsung', name: 'Galaxy S25 Ultra', screen: '6.9"', widthMm: 77.6, heightMm: 162.8, cornerRadiusPct: 10, camera: 'samsung-ultra-5', magsafe: true, popular: true },
    { id: 's24-ultra', brand: 'samsung', brandName: 'Samsung', name: 'Galaxy S24 Ultra', screen: '6.8"', widthMm: 79.0, heightMm: 162.3, cornerRadiusPct: 7, camera: 'samsung-ultra-5', magsafe: false, popular: true },
    { id: 's24-plus', brand: 'samsung', brandName: 'Samsung', name: 'Galaxy S24 / S24+', screen: '6.7"', widthMm: 75.9, heightMm: 158.5, cornerRadiusPct: 14, camera: 'samsung-vert-3', magsafe: false },
    { id: 's25', brand: 'samsung', brandName: 'Samsung', name: 'Galaxy S25 / S25+', screen: '6.2"', widthMm: 70.5, heightMm: 146.9, cornerRadiusPct: 14.5, camera: 'samsung-vert-3', magsafe: true },
    { id: 's23-ultra', brand: 'samsung', brandName: 'Samsung', name: 'Galaxy S23 Ultra', screen: '6.8"', widthMm: 78.1, heightMm: 163.4, cornerRadiusPct: 7, camera: 'samsung-ultra-5', magsafe: false },
    { id: 'z-flip-6', brand: 'samsung', brandName: 'Samsung', name: 'Galaxy Z Flip 6', screen: '6.7"', widthMm: 71.9, heightMm: 165.1, cornerRadiusPct: 13, camera: 'samsung-flip', magsafe: false, popular: true },
    { id: 'z-fold-6', brand: 'samsung', brandName: 'Samsung', name: 'Galaxy Z Fold 6', screen: '7.6"', widthMm: 68.1, heightMm: 153.5, cornerRadiusPct: 9, camera: 'samsung-fold', magsafe: false },
    { id: 'a55-5g', brand: 'samsung', brandName: 'Samsung', name: 'Galaxy A55 / A35 5G', screen: '6.6"', widthMm: 77.4, heightMm: 161.1, cornerRadiusPct: 13.5, camera: 'samsung-vert-3', magsafe: false },

    // --- GOOGLE PIXEL ---
    { id: 'pixel-9-pro-xl', brand: 'google', brandName: 'Google', name: 'Pixel 9 Pro XL', screen: '6.8"', widthMm: 76.6, heightMm: 162.8, cornerRadiusPct: 15, camera: 'pixel-visor-pill', magsafe: false, popular: true },
    { id: 'pixel-9-pro', brand: 'google', brandName: 'Google', name: 'Pixel 9 / 9 Pro', screen: '6.3"', widthMm: 72.0, heightMm: 152.8, cornerRadiusPct: 15.5, camera: 'pixel-visor-pill', magsafe: false },
    { id: 'pixel-8-pro', brand: 'google', brandName: 'Google', name: 'Pixel 8 Pro', screen: '6.7"', widthMm: 76.5, heightMm: 162.6, cornerRadiusPct: 14, camera: 'pixel-bar', magsafe: false },
    { id: 'pixel-8a', brand: 'google', brandName: 'Google', name: 'Pixel 8 / 8a', screen: '6.1"', widthMm: 72.7, heightMm: 152.1, cornerRadiusPct: 15, camera: 'pixel-bar', magsafe: false },
    { id: 'pixel-9-fold', brand: 'google', brandName: 'Google', name: 'Pixel 9 Pro Fold', screen: '8.0"', widthMm: 77.1, heightMm: 155.2, cornerRadiusPct: 11, camera: 'pixel-fold', magsafe: false },

    // --- ONEPLUS ---
    { id: 'oneplus-13', brand: 'oneplus', brandName: 'OnePlus', name: 'OnePlus 13', screen: '6.82"', widthMm: 76.5, heightMm: 162.9, cornerRadiusPct: 13, camera: 'circle-offset', magsafe: true, popular: true },
    { id: 'oneplus-12', brand: 'oneplus', brandName: 'OnePlus', name: 'OnePlus 12 / 12R', screen: '6.82"', widthMm: 75.8, heightMm: 164.3, cornerRadiusPct: 13, camera: 'circle-offset', magsafe: false },
    { id: 'oneplus-nord-4', brand: 'oneplus', brandName: 'OnePlus', name: 'OnePlus Nord 4', screen: '6.74"', widthMm: 75.0, heightMm: 162.6, cornerRadiusPct: 13, camera: 'vert-pill-3', magsafe: false },
    { id: 'oneplus-open', brand: 'oneplus', brandName: 'OnePlus', name: 'OnePlus Open', screen: '7.82"', widthMm: 73.3, heightMm: 153.4, cornerRadiusPct: 10, camera: 'circle-center-large', magsafe: false },

    // --- XIAOMI / REDMI / POCO ---
    { id: 'xiaomi-14-ultra', brand: 'xiaomi', brandName: 'Xiaomi', name: 'Xiaomi 14 Ultra', screen: '6.73"', widthMm: 75.3, heightMm: 161.4, cornerRadiusPct: 13.5, camera: 'circle-center-large', magsafe: false, popular: true },
    { id: 'xiaomi-14', brand: 'xiaomi', brandName: 'Xiaomi', name: 'Xiaomi 14 / 14 Pro', screen: '6.36"', widthMm: 71.5, heightMm: 152.8, cornerRadiusPct: 13.5, camera: 'square-matrix-4', magsafe: false },
    { id: 'redmi-note-14-pro', brand: 'xiaomi', brandName: 'Redmi', name: 'Redmi Note 14 Pro+', screen: '6.67"', widthMm: 74.7, heightMm: 162.5, cornerRadiusPct: 14, camera: 'circle-center-large', magsafe: false },
    { id: 'redmi-note-13-pro', brand: 'xiaomi', brandName: 'Redmi', name: 'Redmi Note 13 Pro', screen: '6.67"', widthMm: 74.2, heightMm: 161.2, cornerRadiusPct: 13, camera: 'square-matrix-4', magsafe: false },
    { id: 'poco-x6-pro', brand: 'xiaomi', brandName: 'POCO', name: 'POCO X6 Pro / F6', screen: '6.67"', widthMm: 74.3, heightMm: 160.5, cornerRadiusPct: 13, camera: 'square-matrix-4', magsafe: false },

    // --- VIVO / IQOO ---
    { id: 'vivo-x200-pro', brand: 'vivo', brandName: 'Vivo', name: 'Vivo X200 Pro / X100', screen: '6.78"', widthMm: 76.0, heightMm: 162.4, cornerRadiusPct: 13.5, camera: 'circle-center-large', magsafe: false, popular: true },
    { id: 'vivo-v40-pro', brand: 'vivo', brandName: 'Vivo', name: 'Vivo V40 / V40 Pro', screen: '6.78"', widthMm: 75.1, heightMm: 164.2, cornerRadiusPct: 14, camera: 'vert-pill-3', magsafe: false },
    { id: 'iqoo-13', brand: 'vivo', brandName: 'iQOO', name: 'iQOO 13 / Neo 9 Pro', screen: '6.82"', widthMm: 76.7, heightMm: 163.4, cornerRadiusPct: 13, camera: 'square-matrix-4', magsafe: false },

    // --- OPPO / REALME ---
    { id: 'oppo-find-x8', brand: 'oppo', brandName: 'OPPO', name: 'OPPO Find X8 Pro', screen: '6.78"', widthMm: 76.6, heightMm: 162.3, cornerRadiusPct: 13.5, camera: 'circle-center-large', magsafe: true },
    { id: 'oppo-reno-12', brand: 'oppo', brandName: 'OPPO', name: 'OPPO Reno 12 Pro', screen: '6.7"', widthMm: 74.8, heightMm: 161.5, cornerRadiusPct: 13.5, camera: 'vert-pill-3', magsafe: false },
    { id: 'realme-gt6', brand: 'oppo', brandName: 'Realme', name: 'Realme GT 6 / 13 Pro+', screen: '6.78"', widthMm: 75.1, heightMm: 162.0, cornerRadiusPct: 13.5, camera: 'circle-center-large', magsafe: false },

    // --- NOTHING ---
    { id: 'nothing-2', brand: 'nothing', brandName: 'Nothing', name: 'Nothing Phone (2)', screen: '6.7"', widthMm: 76.4, heightMm: 162.1, cornerRadiusPct: 14.5, camera: 'nothing-top-pill', magsafe: false, popular: true },
    { id: 'nothing-2a', brand: 'nothing', brandName: 'Nothing', name: 'Nothing Phone (2a)', screen: '6.7"', widthMm: 76.3, heightMm: 161.7, cornerRadiusPct: 15, camera: 'nothing-center-pill', magsafe: false },

    // --- MOTOROLA ---
    { id: 'moto-edge-50-ultra', brand: 'motorola', brandName: 'Motorola', name: 'Moto Edge 50 Ultra', screen: '6.7"', widthMm: 72.4, heightMm: 161.1, cornerRadiusPct: 13.5, camera: 'moto-corner-square', magsafe: false },
    { id: 'moto-razr-50', brand: 'motorola', brandName: 'Motorola', name: 'Motorola Razr 50 Ultra', screen: '6.9"', widthMm: 74.0, heightMm: 171.4, cornerRadiusPct: 13, camera: 'samsung-flip', magsafe: false },

    // --- SONY & ASUS ---
    { id: 'sony-xperia-1-vi', brand: 'sony', brandName: 'Sony', name: 'Sony Xperia 1 VI', screen: '6.5"', widthMm: 74.0, heightMm: 162.0, cornerRadiusPct: 11, camera: 'vert-pill-3', magsafe: false },
    { id: 'asus-rog-8', brand: 'sony', brandName: 'Asus', name: 'Asus ROG Phone 8 Pro', screen: '6.78"', widthMm: 76.8, heightMm: 163.8, cornerRadiusPct: 12, camera: 'gamer-polygon', magsafe: false },

    // --- HUAWEI & HONOR ---
    { id: 'huawei-pura-70', brand: 'huawei', brandName: 'Huawei', name: 'Huawei Pura 70 Ultra', screen: '6.8"', widthMm: 75.1, heightMm: 162.6, cornerRadiusPct: 13.5, camera: 'huawei-triangle', magsafe: false },
    { id: 'honor-magic-6', brand: 'huawei', brandName: 'Honor', name: 'Honor Magic 6 Pro', screen: '6.8"', widthMm: 75.8, heightMm: 162.5, cornerRadiusPct: 14, camera: 'circle-center-large', magsafe: false }
  ];

  const CASE_TYPES = [
    { id: 'slim-matte', name: 'Slim Matte', price: 24, badge: 'Soft-Touch', desc: 'Ultra-thin 1.2mm velvet matte shell', finishClass: 'finish-matte', bumperPad: 9 },
    { id: 'crystal-clear', name: 'Crystal Clear', price: 22, badge: 'Anti-Yellow', desc: 'Optical TPU with glossy showcase back', finishClass: 'finish-glossy', bumperPad: 10 },
    { id: 'impact-tough', name: 'Impact Tough', price: 32, badge: '10ft Drop', desc: 'Dual-layer shock bumper + hard shell', finishClass: 'finish-matte', bumperPad: 13 },
    { id: 'magsafe-armor', name: 'MagSafe Pro', price: 36, badge: 'N52 Magnet', desc: 'Embedded magnetic array + raised lip', finishClass: 'finish-matte', bumperPad: 11 },
    { id: 'vegan-leather', name: 'Vegan Leather', price: 38, badge: 'Pebbled Grain', desc: 'Tactile micro-textured luxury wrap', finishClass: 'finish-leather', bumperPad: 11 },
    { id: 'eco-bio', name: 'Eco Plant-Based', price: 28, badge: '100% Bio', desc: 'Compostable flax & plant polymer shell', finishClass: 'finish-matte', bumperPad: 10 }
  ];

  const BUMPER_COLORS = [
    { id: 'obsidian', name: 'Obsidian Black', hex: '#18191e', border: '#2f323d' },
    { id: 'frosted', name: 'Frosted Clear', hex: '#e7eaef', border: '#cbd2dc' },
    { id: 'titanium', name: 'Natural Titanium', hex: '#8b8882', border: '#6f6c66' },
    { id: 'navy', name: 'Midnight Navy', hex: '#1d2d4e', border: '#31497a' },
    { id: 'sage', name: 'Sage Olive', hex: '#546b5c', border: '#3d4f43' },
    { id: 'coral', name: 'Sunset Coral', hex: '#e95d47', border: '#c44632' },
    { id: 'terracotta', name: 'Terracotta', hex: '#b85c42', border: '#954732' },
    { id: 'lavender', name: 'Lavender Mist', hex: '#b6a7d6', border: '#9383b6' }
  ];

  const CUSTOM_CAMERA_OPTIONS = [
    { id: 'apple-pro-3', label: 'Corner Square (Triple / Pro)' },
    { id: 'apple-vert-2', label: 'Corner Pill (Vertical Dual)' },
    { id: 'samsung-vert-3', label: 'Corner Vertical Triple Lenses' },
    { id: 'circle-center-large', label: 'Center Circular Halo Ring' },
    { id: 'circle-offset', label: 'Offset Circular Dial' },
    { id: 'pixel-visor-pill', label: 'Horizontal Visor Bar' },
    { id: 'square-matrix-4', label: 'Corner Matrix (Quad / Square)' },
    { id: 'nothing-center-pill', label: 'Center Horizontal Pill' }
  ];

  function getModelById(id, customModels = []) {
    return PHONE_MODELS.find((m) => m.id === id) || customModels.find((m) => m.id === id) || PHONE_MODELS[0];
  }

  function getCaseTypeById(id) {
    return CASE_TYPES.find((c) => c.id === id) || CASE_TYPES[0];
  }

  function getBumperById(id) {
    return BUMPER_COLORS.find((b) => b.id === id) || BUMPER_COLORS[0];
  }

  function createCustomPhoneModel({ brandName, modelName, screenSize, cameraType }) {
    const cleanBrand = (brandName || 'Custom').trim();
    const cleanModel = (modelName || 'Universal Phone').trim();
    const screenNum = parseFloat(screenSize) || 6.6;
    const widthMm = Math.round((64 + (screenNum - 5.5) * 8.2) * 10) / 10;
    const heightMm = Math.round((136 + (screenNum - 5.5) * 20.5) * 10) / 10;
    return {
      id: 'custom-' + Date.now(),
      brand: 'custom',
      brandName: cleanBrand,
      name: cleanModel,
      screen: `${screenNum.toFixed(1)}"`,
      widthMm: Math.max(66, Math.min(82, widthMm)),
      heightMm: Math.max(138, Math.min(174, heightMm)),
      cornerRadiusPct: 14,
      camera: cameraType || 'apple-pro-3',
      magsafe: true,
      isCustom: true
    };
  }

  CaseCraft.Catalog = {
    BRANDS,
    PHONE_MODELS,
    CASE_TYPES,
    BUMPER_COLORS,
    CUSTOM_CAMERA_OPTIONS,
    getModelById,
    getCaseTypeById,
    getBumperById,
    createCustomPhoneModel
  };
})(window);
