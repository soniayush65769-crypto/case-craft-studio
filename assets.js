/* ==========================================================================
   CaseCraft Studio — Built-in Patterns, Stickers, Artwork, Fonts & Templates
   ========================================================================== */
(function (global) {
  const CaseCraft = (global.CaseCraft = global.CaseCraft || {});

  const SOLID_SWATCHES = [
    '#ffffff', '#f4f1ea', '#111216', '#232733', '#4f46e5', '#ff5a36',
    '#ec4899', '#8b5cf6', '#0ea5e9', '#10b981', '#f59e0b', '#e11d48',
    '#d9c5b2', '#8fa89b', '#a8b5e0', '#fbd5d5', '#fef08a', '#3b2f2f'
  ];

  const GRADIENT_PRESETS = [
    { id: 'aura-indigo', name: 'Electric Aura', c1: '#4f46e5', c2: '#ec4899', c3: '#ff5a36', angle: 135 },
    { id: 'sunset-peach', name: 'Peach Dusk', c1: '#ff9a8b', c2: '#ff6a88', c3: '#ff99ac', angle: 145 },
    { id: 'cyber-mint', name: 'Cyber Mint', c1: '#0f172a', c2: '#1e293b', c3: '#06b6d4', angle: 160 },
    { id: 'sage-mist', name: 'Sage Mist', c1: '#d8e2dc', c2: '#ece4db', c3: '#ffe5d9', angle: 180 },
    { id: 'violet-dream', name: 'Violet Dream', c1: '#c4b5fd', c2: '#f9a8d4', c3: '#fde68a', angle: 130 },
    { id: 'obsidian-gold', name: 'Noir Gold', c1: '#09090b', c2: '#27272a', c3: '#d97706', angle: 150 },
    { id: 'ocean-deep', name: 'Deep Tide', c1: '#0284c7', c2: '#38bdf8', c3: '#a5f3fc', angle: 165 },
    { id: 'berry-pop', name: 'Berry Pop', c1: '#7c3aed', c2: '#db2777', c3: '#fb7185', angle: 120 }
  ];

  const FONTS = [
    { id: 'sans', name: 'Modern Sans', css: "'Plus Jakarta Sans', 'Inter', sans-serif", weight: 700 },
    { id: 'display', name: 'Studio Grotesk', css: "'Space Grotesk', sans-serif", weight: 700 },
    { id: 'serif', name: 'Editorial Serif', css: "Georgia, 'Times New Roman', serif", weight: 700 },
    { id: 'mono', name: 'Tech Mono', css: "'JetBrains Mono', monospace", weight: 700 },
    { id: 'script', name: 'Brush Script', css: "'Brush Script MT', 'Segoe Script', cursive", weight: 400 }
  ];

  // Pattern SVG tile builder (pure vector SVG, safe for Canvas drawImage)
  function buildPatternTileSvg(patternId, color = '#111216', opacity = 0.22) {
    const c = color;
    const o = opacity;
    switch (patternId) {
      case 'none':
        return null;
      case 'checker':
        return `<svg xmlns="http://www.w3.org/2000/svg" width="40" height="40" viewBox="0 0 40 40"><rect width="20" height="20" fill="${c}" fill-opacity="${o}"/><rect x="20" y="20" width="20" height="20" fill="${c}" fill-opacity="${o}"/></svg>`;
      case 'dots':
        return `<svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24"><circle cx="12" cy="12" r="3.4" fill="${c}" fill-opacity="${o}"/></svg>`;
      case 'grid':
        return `<svg xmlns="http://www.w3.org/2000/svg" width="28" height="28" viewBox="0 0 28 28"><path d="M 28 0 L 0 0 0 28" fill="none" stroke="${c}" stroke-opacity="${o}" stroke-width="1.4"/></svg>`;
      case 'diagonal':
        return `<svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24"><path d="M-6 6 l12 -12 M0 24 l24 -24 M18 30 l12 -12" stroke="${c}" stroke-opacity="${o}" stroke-width="3.5"/></svg>`;
      case 'waves':
        return `<svg xmlns="http://www.w3.org/2000/svg" width="60" height="30" viewBox="0 0 60 30"><path d="M0 15 Q15 3 30 15 T60 15" fill="none" stroke="${c}" stroke-opacity="${o}" stroke-width="2.5"/></svg>`;
      case 'topo':
        return `<svg xmlns="http://www.w3.org/2000/svg" width="90" height="90" viewBox="0 0 90 90"><path d="M10 45 C20 15, 70 15, 80 45 C70 75, 20 75, 10 45 Z" fill="none" stroke="${c}" stroke-opacity="${o}" stroke-width="1.6"/><path d="M24 45 C30 28, 60 28, 66 45 C60 62, 30 62, 24 45 Z" fill="none" stroke="${c}" stroke-opacity="${o}" stroke-width="1.4"/><circle cx="45" cy="45" r="7" fill="none" stroke="${c}" stroke-opacity="${o}" stroke-width="1.4"/></svg>`;
      case 'terrazzo':
        return `<svg xmlns="http://www.w3.org/2000/svg" width="70" height="70" viewBox="0 0 70 70"><polygon points="10,12 22,8 18,22" fill="${c}" fill-opacity="${o}"/><polygon points="46,16 58,24 42,28" fill="#ff5a36" fill-opacity="${Math.min(1, o + 0.15)}"/><polygon points="16,48 28,44 26,58 12,56" fill="#4f46e5" fill-opacity="${Math.min(1, o + 0.15)}"/><polygon points="50,52 62,48 56,64" fill="${c}" fill-opacity="${o}"/><circle cx="34" cy="36" r="3" fill="${c}" fill-opacity="${o}"/></svg>`;
      case 'stars':
        return `<svg xmlns="http://www.w3.org/2000/svg" width="56" height="56" viewBox="0 0 56 56"><path d="M16 6 L18 13 L25 15 L18 17 L16 24 L14 17 L7 15 L14 13 Z" fill="${c}" fill-opacity="${o}"/><circle cx="44" cy="40" r="2.2" fill="${c}" fill-opacity="${o}"/><circle cx="40" cy="14" r="1.4" fill="${c}" fill-opacity="${o}"/></svg>`;
      case 'bauhaus':
        return `<svg xmlns="http://www.w3.org/2000/svg" width="60" height="60" viewBox="0 0 60 60"><rect width="30" height="30" fill="${c}" fill-opacity="${o}"/><circle cx="45" cy="15" r="12" fill="#ff5a36" fill-opacity="${o}"/><path d="M0 60 A30 30 0 0 1 30 30 L30 60 Z" fill="#4f46e5" fill-opacity="${o}"/></svg>`;
      default:
        return null;
    }
  }

  function svgToDataUri(svgStr) {
    return 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svgStr);
  }

  const PATTERNS = [
    { id: 'none', name: 'None' },
    { id: 'checker', name: 'Checker', size: 42 },
    { id: 'dots', name: 'Polka', size: 26 },
    { id: 'grid', name: 'Tech Grid', size: 30 },
    { id: 'diagonal', name: 'Stripes', size: 26 },
    { id: 'waves', name: 'Waves', size: 64 },
    { id: 'topo', name: 'Topo Map', size: 96 },
    { id: 'terrazzo', name: 'Terrazzo', size: 78 },
    { id: 'stars', name: 'Sparkles', size: 60 },
    { id: 'bauhaus', name: 'Bauhaus', size: 64 }
  ];

  // Built-in Curated Studio Artworks (pure vector SVG -> crisp at any print DPI!)
  const CURATED_ARTWORKS = [
    {
      id: 'art-cosmic',
      name: 'Cosmic Rings',
      svg: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 800"><defs><linearGradient id="g1" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#0f172a"/><stop offset="55%" stop-color="#312e81"/><stop offset="100%" stop-color="#db2777"/></linearGradient></defs><rect width="400" height="800" fill="url(#g1)"/><circle cx="200" cy="430" r="145" fill="none" stroke="#f9a8d4" stroke-opacity="0.45" stroke-width="2"/><circle cx="200" cy="430" r="110" fill="none" stroke="#a5b4fc" stroke-opacity="0.65" stroke-width="3"/><circle cx="200" cy="430" r="68" fill="#f472b6" fill-opacity="0.28"/><circle cx="315" cy="295" r="22" fill="#fde047" fill-opacity="0.9"/><circle cx="88" cy="605" r="12" fill="#38bdf8" fill-opacity="0.85"/></svg>`
    },
    {
      id: 'art-horizon',
      name: 'Desert Horizon',
      svg: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 800"><defs><linearGradient id="sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#ffedd5"/><stop offset="50%" stop-color="#fdba74"/><stop offset="100%" stop-color="#f97316"/></linearGradient></defs><rect width="400" height="800" fill="url(#sky)"/><circle cx="200" cy="370" r="88" fill="#fef08a"/><path d="M0 490 Q110 430 220 490 T400 470 L400 800 L0 800 Z" fill="#c2410c"/><path d="M0 580 Q140 530 270 595 T400 570 L400 800 L0 800 Z" fill="#7c2d12"/><path d="M0 680 Q160 635 400 695 L400 800 L0 800 Z" fill="#431407"/></svg>`
    },
    {
      id: 'art-botanical',
      name: 'Sage Botanical',
      svg: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 800"><rect width="400" height="800" fill="#f3efe6"/><path d="M200 760 C205 600, 185 450, 210 260" fill="none" stroke="#3f5e4d" stroke-width="6" stroke-linecap="round"/><ellipse cx="145" cy="540" rx="58" ry="26" transform="rotate(-28 145 540)" fill="#587d68"/><ellipse cx="262" cy="480" rx="62" ry="26" transform="rotate(24 262 480)" fill="#6f967f"/><ellipse cx="148" cy="390" rx="52" ry="23" transform="rotate(-24 148 390)" fill="#486956"/><ellipse cx="255" cy="335" rx="48" ry="21" transform="rotate(26 255 335)" fill="#84a993"/><circle cx="212" cy="240" r="24" fill="#e07a5f"/></svg>`
    },
    {
      id: 'art-cyber',
      name: 'Neon Grid',
      svg: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 800"><rect width="400" height="800" fill="#090a12"/><g stroke="#22d3ee" stroke-opacity="0.24" stroke-width="1.5"><line x1="0" y1="500" x2="400" y2="500"/><line x1="0" y1="550" x2="400" y2="550"/><line x1="0" y1="610" x2="400" y2="610"/><line x1="0" y1="680" x2="400" y2="680"/><line x1="200" y1="470" x2="-40" y2="800"/><line x1="200" y1="470" x2="100" y2="800"/><line x1="200" y1="470" x2="200" y2="800"/><line x1="200" y1="470" x2="300" y2="800"/><line x1="200" y1="470" x2="440" y2="800"/></g><circle cx="200" cy="380" r="95" fill="none" stroke="#f43f5e" stroke-width="5"/><circle cx="200" cy="380" r="78" fill="none" stroke="#a855f7" stroke-width="2.5"/></svg>`
    },
    {
      id: 'art-marble',
      name: 'Liquid Marble',
      svg: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 800"><rect width="400" height="800" fill="#faf6f0"/><path d="M-40 160 C120 260, 260 60, 440 180 L440 310 C270 190, 120 390, -40 280 Z" fill="#d6c2b0" fill-opacity="0.65"/><path d="M-40 420 C140 520, 250 320, 440 450 L440 580 C250 470, 120 670, -40 540 Z" fill="#a8907c" fill-opacity="0.52"/><path d="M-20 240 C150 340, 240 160, 420 260" fill="none" stroke="#b48a4e" stroke-width="2.5"/><path d="M-20 510 C150 610, 240 420, 420 520" fill="none" stroke="#b48a4e" stroke-width="2"/></svg>`
    },
    {
      id: 'art-bauhaus-poster',
      name: 'Bauhaus Geo',
      svg: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 800"><rect width="400" height="800" fill="#f4efe6"/><rect x="44" y="250" width="156" height="156" fill="#e63946"/><circle cx="278" cy="328" r="78" fill="#1d3557"/><path d="M44 580 A156 156 0 0 1 356 580 Z" fill="#f4a261"/><rect x="44" y="610" width="312" height="54" fill="#111216"/></svg>`
    }
  ];

  // Crisp Vector Stickers organized by category
  const STICKERS = [
    // Aesthetic & Y2K
    { id: 'stk-sparkle', cat: 'y2k', name: 'Chrome Star', svg: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100"><path d="M50 6 L60 40 L94 50 L60 60 L50 94 L40 60 L6 50 L40 40 Z" fill="#4f46e5" stroke="#111216" stroke-width="4" stroke-linejoin="round"/></svg>` },
    { id: 'stk-smiley', cat: 'y2k', name: 'Happy Smile', svg: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100"><circle cx="50" cy="50" r="44" fill="#fde047" stroke="#111216" stroke-width="5"/><ellipse cx="35" cy="40" rx="5" ry="9" fill="#111216"/><ellipse cx="65" cy="40" rx="5" ry="9" fill="#111216"/><path d="M29 58 Q50 79 71 58" fill="none" stroke="#111216" stroke-width="5.5" stroke-linecap="round"/></svg>` },
    { id: 'stk-heart', cat: 'y2k', name: 'Pop Heart', svg: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100"><path d="M50 86 C20 66, 8 46, 12 29 C16 14, 34 10, 50 26 C66 10, 84 14, 88 29 C92 46, 80 66, 50 86 Z" fill="#ff5a36" stroke="#111216" stroke-width="5" stroke-linejoin="round"/></svg>` },
    { id: 'stk-bolt', cat: 'y2k', name: 'Lightning', svg: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100"><polygon points="56,6 20,54 46,54 38,94 80,44 52,44" fill="#facc15" stroke="#111216" stroke-width="4.5" stroke-linejoin="round"/></svg>` },
    { id: 'stk-flame', cat: 'y2k', name: 'Retro Flame', svg: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100"><path d="M52 8 C66 28, 84 40, 80 66 C77 84, 62 92, 50 92 C32 92, 20 80, 20 62 C20 44, 32 34, 38 22 C41 32, 46 36, 48 32 C46 22, 49 14, 52 8 Z" fill="#ff5a36" stroke="#111216" stroke-width="4.5"/><path d="M51 45 C59 56, 65 65, 62 76 C59 84, 42 86, 39 75 C36 65, 45 55, 51 45 Z" fill="#fde047"/></svg>` },
    { id: 'stk-yinyang', cat: 'y2k', name: 'Yin Yang', svg: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100"><circle cx="50" cy="50" r="44" fill="#ffffff" stroke="#111216" stroke-width="5"/><path d="M50 6 A44 44 0 0 1 50 94 A22 22 0 0 1 50 50 A22 22 0 0 0 50 6 Z" fill="#111216"/><circle cx="50" cy="28" r="7" fill="#111216"/><circle cx="50" cy="72" r="7" fill="#ffffff"/></svg>` },
    { id: 'stk-butterfly', cat: 'y2k', name: 'Butterfly', svg: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100"><path d="M48 48 C28 16, 6 22, 12 44 C15 56, 32 58, 48 52 C28 60, 18 76, 30 86 C42 94, 48 74, 50 58 C52 74, 58 94, 70 86 C82 76, 72 60, 52 52 C68 58, 85 56, 88 44 C94 22, 72 16, 52 48 Z" fill="#a855f7" stroke="#111216" stroke-width="4"/><line x1="50" y1="30" x2="50" y2="74" stroke="#111216" stroke-width="5" stroke-linecap="round"/></svg>` },
    { id: 'stk-cherry', cat: 'y2k', name: 'Cherries', svg: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100"><path d="M32 62 C36 38, 48 22, 60 16 M68 66 C66 42, 62 28, 60 16" fill="none" stroke="#15803d" stroke-width="5" stroke-linecap="round"/><ellipse cx="68" cy="20" rx="14" ry="7" transform="rotate(-22 68 20)" fill="#22c55e" stroke="#111216" stroke-width="3.5"/><circle cx="30" cy="70" r="16" fill="#e11d48" stroke="#111216" stroke-width="4"/><circle cx="68" cy="74" r="16" fill="#e11d48" stroke="#111216" stroke-width="4"/></svg>` },

    // Nature & Cosmos
    { id: 'stk-saturn', cat: 'cosmos', name: 'Planet Saturn', svg: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 100"><ellipse cx="60" cy="52" rx="52" ry="16" transform="rotate(-18 60 52)" fill="none" stroke="#f59e0b" stroke-width="7"/><circle cx="60" cy="50" r="26" fill="#38bdf8" stroke="#111216" stroke-width="4"/><path d="M13 67 Q60 80 107 37" fill="none" stroke="#fbbf24" stroke-width="6" stroke-linecap="round"/></svg>` },
    { id: 'stk-moon', cat: 'cosmos', name: 'Crescent Moon', svg: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100"><path d="M62 12 C34 14, 16 38, 22 64 C28 86, 54 94, 78 80 C56 80, 42 64, 44 42 C45 27, 53 18, 62 12 Z" fill="#fef08a" stroke="#111216" stroke-width="4.5" stroke-linejoin="round"/></svg>` },
    { id: 'stk-sun', cat: 'cosmos', name: 'Retro Sun', svg: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100"><circle cx="50" cy="50" r="24" fill="#fb923c" stroke="#111216" stroke-width="4"/><g stroke="#111216" stroke-width="4.5" stroke-linecap="round"><line x1="50" y1="8" x2="50" y2="18"/><line x1="50" y1="82" x2="50" y2="92"/><line x1="8" y1="50" x2="18" y2="50"/><line x1="82" y1="50" x2="92" y2="50"/><line x1="20" y1="20" x2="27" y2="27"/><line x1="73" y1="73" x2="80" y2="80"/><line x1="80" y1="20" x2="73" y2="27"/><line x1="27" y1="73" x2="20" y2="80"/></g></svg>` },
    { id: 'stk-leaf', cat: 'cosmos', name: 'Botanical Leaf', svg: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100"><path d="M22 82 C20 40, 44 16, 84 16 C82 56, 62 80, 22 82 Z" fill="#10b981" stroke="#111216" stroke-width="4.5" stroke-linejoin="round"/><path d="M18 86 L68 34" stroke="#111216" stroke-width="4" stroke-linecap="round"/></svg>` },
    { id: 'stk-wave', cat: 'cosmos', name: 'Ocean Wave', svg: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100"><circle cx="50" cy="50" r="42" fill="#e0f2fe" stroke="#111216" stroke-width="4.5"/><path d="M12 58 Q30 34 50 56 T88 54 L88 76 A42 42 0 0 1 12 76 Z" fill="#0284c7" stroke="#111216" stroke-width="4"/></svg>` },
    { id: 'stk-flower', cat: 'cosmos', name: 'Daisy Bloom', svg: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100"><g fill="#ffffff" stroke="#111216" stroke-width="4"><circle cx="50" cy="22" r="14"/><circle cx="77" cy="40" r="14"/><circle cx="67" cy="72" r="14"/><circle cx="33" cy="72" r="14"/><circle cx="23" cy="40" r="14"/></g><circle cx="50" cy="50" r="15" fill="#facc15" stroke="#111216" stroke-width="4"/></svg>` },

    // Street & Tech
    { id: 'stk-barcode', cat: 'tech', name: 'Studio Barcode', svg: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 140 70"><rect x="2" y="2" width="136" height="66" rx="8" fill="#ffffff" stroke="#111216" stroke-width="3"/><g fill="#111216"><rect x="14" y="12" width="6" height="36"/><rect x="24" y="12" width="3" height="36"/><rect x="31" y="12" width="8" height="36"/><rect x="44" y="12" width="4" height="36"/><rect x="52" y="12" width="10" height="36"/><rect x="66" y="12" width="3" height="36"/><rect x="74" y="12" width="6" height="36"/><rect x="85" y="12" width="9" height="36"/><rect x="99" y="12" width="4" height="36"/><rect x="108" y="12" width="7" height="36"/><rect x="119" y="12" width="5" height="36"/></g><text x="70" y="60" text-anchor="middle" font-family="monospace" font-size="10" font-weight="bold" fill="#111216">CASECRAFT-01</text></svg>` },
    { id: 'stk-cassette', cat: 'tech', name: 'Mixtape', svg: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 80"><rect x="4" y="6" width="112" height="68" rx="8" fill="#27272a" stroke="#111216" stroke-width="4"/><rect x="14" y="15" width="92" height="32" rx="4" fill="#fde047"/><circle cx="40" cy="31" r="8" fill="#ffffff" stroke="#111216" stroke-width="3"/><circle cx="80" cy="31" r="8" fill="#ffffff" stroke="#111216" stroke-width="3"/><polygon points="30,74 38,56 82,56 90,74" fill="#52525b"/></svg>` },
    { id: 'stk-badge-pro', cat: 'tech', name: 'Edition Badge', svg: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 140 56"><rect x="3" y="3" width="134" height="50" rx="25" fill="#111216"/><rect x="8" y="8" width="124" height="40" rx="20" fill="none" stroke="#ffffff" stroke-width="2"/><text x="70" y="34" text-anchor="middle" font-family="sans-serif" font-size="15" font-weight="800" fill="#ffffff" letter-spacing="2">CUSTOM LAB</text></svg>` },
    { id: 'stk-camera', cat: 'tech', name: 'Film Cam', svg: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 110 86"><rect x="6" y="20" width="98" height="60" rx="12" fill="#e4e4e7" stroke="#111216" stroke-width="4.5"/><path d="M32 20 L40 8 L70 8 L78 20 Z" fill="#111216"/><circle cx="55" cy="50" r="19" fill="#3f3f46" stroke="#111216" stroke-width="4"/><circle cx="55" cy="50" r="9" fill="#38bdf8"/><circle cx="88" cy="32" r="5" fill="#ef4444"/></svg>` },
    { id: 'stk-globe', cat: 'tech', name: 'Wire Globe', svg: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100"><circle cx="50" cy="50" r="42" fill="#eef2ff" stroke="#4f46e5" stroke-width="4.5"/><ellipse cx="50" cy="50" rx="20" ry="42" fill="none" stroke="#4f46e5" stroke-width="3.5"/><line x1="8" y1="50" x2="92" y2="50" stroke="#4f46e5" stroke-width="3.5"/><line x1="16" y1="28" x2="84" y2="28" stroke="#4f46e5" stroke-width="3"/><line x1="16" y1="72" x2="84" y2="72" stroke="#4f46e5" stroke-width="3"/></svg>` },
    { id: 'stk-polaroid', cat: 'tech', name: 'Polaroid Frame', svg: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 110 130"><rect x="4" y="4" width="102" height="122" rx="4" fill="#ffffff" stroke="#111216" stroke-width="3.5"/><rect x="13" y="13" width="84" height="84" fill="#18181b" fill-opacity="0.1" stroke="#111216" stroke-width="2"/><text x="55" y="116" text-anchor="middle" font-family="monospace" font-size="11" fill="#52525b">MEMORIES</text></svg>` }
  ];

  // Editable Cover Templates (load straight into Studio!)
  const TEMPLATES = [
    {
      id: 'tpl-minimal-mono',
      name: 'Studio Monogram',
      subtitle: 'Clean editorial initial + date stamp',
      bgMode: 'solid',
      bgColor: '#f4f1ea',
      patternId: 'dots',
      patternColor: '#111216',
      patternOpacity: 0.12,
      caseTypeId: 'slim-matte',
      bumperId: 'obsidian',
      layers: [
        { type: 'text', text: 'A.K', fontId: 'serif', fontSize: 56, color: '#111216', strokeWidth: 0, strokeColor: '#ffffff', badgeBg: 'transparent', x: 0, y: 18, rotation: 0 },
        { type: 'text', text: 'EST. 2026 — EDITION', fontId: 'mono', fontSize: 12, color: '#525560', strokeWidth: 0, strokeColor: '#ffffff', badgeBg: 'transparent', x: 0, y: 66, rotation: 0 },
        { type: 'sticker', stickerId: 'stk-sparkle', width: 34, height: 34, x: 52, y: -6, rotation: 12 }
      ]
    },
    {
      id: 'tpl-y2k-pop',
      name: 'Y2K Sticker Pop',
      subtitle: 'Checkerboard energy with bold vector badges',
      bgMode: 'gradient',
      grad1: '#ff9a8b',
      grad2: '#ff6a88',
      grad3: '#fde047',
      gradAngle: 140,
      patternId: 'checker',
      patternColor: '#ffffff',
      patternOpacity: 0.18,
      caseTypeId: 'crystal-clear',
      bumperId: 'coral',
      layers: [
        { type: 'sticker', stickerId: 'stk-smiley', width: 76, height: 76, x: -38, y: 20, rotation: -14 },
        { type: 'sticker', stickerId: 'stk-bolt', width: 58, height: 58, x: 46, y: 58, rotation: 16 },
        { type: 'sticker', stickerId: 'stk-heart', width: 50, height: 50, x: 42, y: -22, rotation: 8 },
        { type: 'text', text: 'GOOD VIBES', fontId: 'display', fontSize: 22, color: '#111216', strokeWidth: 3, strokeColor: '#ffffff', badgeBg: 'transparent', x: 0, y: 108, rotation: -4 }
      ]
    },
    {
      id: 'tpl-cyber-lab',
      name: 'Cyber Tech Spec',
      subtitle: 'Blueprint grid + hardware serial tag',
      bgMode: 'solid',
      bgColor: '#0f172a',
      patternId: 'grid',
      patternColor: '#38bdf8',
      patternOpacity: 0.22,
      caseTypeId: 'magsafe-armor',
      bumperId: 'navy',
      layers: [
        { type: 'sticker', stickerId: 'stk-globe', width: 74, height: 74, x: 0, y: -16, rotation: 0 },
        { type: 'sticker', stickerId: 'stk-barcode', width: 112, height: 56, x: 0, y: 116, rotation: 0 },
        { type: 'text', text: 'PROTOTYPE // 09', fontId: 'mono', fontSize: 15, color: '#38bdf8', strokeWidth: 0, strokeColor: '#000000', badgeBg: 'rgba(56,189,248,0.14)', x: 0, y: 50, rotation: 0 }
      ]
    },
    {
      id: 'tpl-terrazzo-sage',
      name: 'Sage Terrazzo',
      subtitle: 'Organic stone speckles & botanical accent',
      bgMode: 'solid',
      bgColor: '#e8ede6',
      patternId: 'terrazzo',
      patternColor: '#3f5e4d',
      patternOpacity: 0.3,
      caseTypeId: 'eco-bio',
      bumperId: 'sage',
      layers: [
        { type: 'sticker', stickerId: 'stk-leaf', width: 74, height: 74, x: 0, y: 12, rotation: 10 },
        { type: 'text', text: 'slow mornings', fontId: 'serif', fontSize: 22, color: '#263a2f', strokeWidth: 0, strokeColor: '#ffffff', badgeBg: '#ffffff', x: 0, y: 84, rotation: 0 }
      ]
    },
    {
      id: 'tpl-cosmic-aura',
      name: 'Cosmic Aura',
      subtitle: 'Electric gradient with Saturn & crescent moon',
      bgMode: 'gradient',
      grad1: '#4f46e5',
      grad2: '#9333ea',
      grad3: '#ec4899',
      gradAngle: 155,
      patternId: 'stars',
      patternColor: '#ffffff',
      patternOpacity: 0.35,
      caseTypeId: 'crystal-clear',
      bumperId: 'lavender',
      layers: [
        { type: 'sticker', stickerId: 'stk-saturn', width: 98, height: 82, x: -16, y: 18, rotation: -10 },
        { type: 'sticker', stickerId: 'stk-moon', width: 48, height: 48, x: 52, y: -32, rotation: 12 },
        { type: 'text', text: 'STARDUST', fontId: 'display', fontSize: 24, color: '#ffffff', strokeWidth: 0, strokeColor: '#111216', badgeBg: 'transparent', x: 0, y: 98, rotation: 0 }
      ]
    },
    {
      id: 'tpl-topo-noir',
      name: 'Noir Topographic',
      subtitle: 'Elevation contour lines + bold orange badge',
      bgMode: 'solid',
      bgColor: '#16171d',
      patternId: 'topo',
      patternColor: '#ffffff',
      patternOpacity: 0.16,
      caseTypeId: 'impact-tough',
      bumperId: 'obsidian',
      layers: [
        { type: 'sticker', stickerId: 'stk-badge-pro', width: 118, height: 48, x: 0, y: 42, rotation: 0 },
        { type: 'text', text: 'ALT 4,810M', fontId: 'mono', fontSize: 16, color: '#ff5a36', strokeWidth: 0, strokeColor: '#000000', badgeBg: 'transparent', x: 0, y: 94, rotation: 0 },
        { type: 'sticker', stickerId: 'stk-sun', width: 52, height: 52, x: 46, y: -22, rotation: 0 }
      ]
    }
  ];

  function getStickerById(id) {
    return STICKERS.find((s) => s.id === id) || STICKERS[0];
  }

  function getFontById(id) {
    return FONTS.find((f) => f.id === id) || FONTS[0];
  }

  CaseCraft.Assets = {
    SOLID_SWATCHES,
    GRADIENT_PRESETS,
    FONTS,
    PATTERNS,
    CURATED_ARTWORKS,
    STICKERS,
    TEMPLATES,
    buildPatternTileSvg,
    svgToDataUri,
    getStickerById,
    getFontById
  };
})(window);
