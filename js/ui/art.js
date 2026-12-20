/* ============================================================
   Ilustrações (frascos, ícones, logotipo)
   ------------------------------------------------------------
   Enquanto não há fotos definitivas, cada perfume é desenhado a
   partir de "art" (formato, vidro, líquido, tampa, tom).
   Quando o produto tiver fotos (images[]), elas são exibidas por
   cima e a ilustração fica apenas como reserva se a foto falhar.
   ============================================================ */
(function () {
  const A = window.Amirah;
  let uid = 0;
  const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  A.esc = esc;

  const CAPS = {
    gold: ['#f3e2b8', '#c9a163', '#8d6a35'],
    rose: ['#f6dcd2', '#d4a08f', '#a4705f'],
    silver: ['#f4f4f2', '#bfbfbd', '#7f8080'],
    black: ['#5a5552', '#2a2624', '#0f0d0c'],
    rouge: ['#e9877d', '#b8352d', '#7a1c17']
  };

  /* Silhuetas: corpo, gargalo e tampa (viewBox 400 × 500) */
  const SHAPES = {
    tall: {
      body: 'M134 196 Q134 172 158 170 L242 170 Q266 172 266 196 L266 424 Q266 444 246 444 L154 444 Q134 444 134 424 Z',
      neck: [182, 150, 36, 22], cap: 'M168 82 L232 82 L232 150 L168 150 Z', finial: [200, 70, 13], label: [158, 300, 84, 54]
    },
    square: {
      body: 'M112 214 Q112 200 126 200 L274 200 Q288 200 288 214 L288 430 Q288 444 274 444 L126 444 Q112 444 112 430 Z',
      neck: [178, 182, 44, 20], cap: 'M156 112 L244 112 L244 184 L156 184 Z', finial: null, label: [146, 300, 108, 60]
    },
    round: {
      body: 'M200 222 C276 222 314 278 314 336 C314 400 266 444 200 444 C134 444 86 400 86 336 C86 278 124 222 200 222 Z',
      neck: [182, 198, 36, 28], cap: 'M164 196 L236 196 L236 150 Q236 118 200 116 Q164 118 164 150 Z', finial: null, label: [156, 318, 88, 48]
    },
    facet: {
      body: 'M138 186 L262 186 L300 228 L300 402 L262 444 L138 444 L100 402 L100 228 Z',
      neck: [180, 164, 40, 24], cap: 'M200 54 L246 98 L232 166 L168 166 L154 98 Z', finial: null, label: [150, 296, 100, 58]
    },
    slim: {
      body: 'M160 168 Q160 154 174 154 L226 154 Q240 154 240 168 L240 430 Q240 444 226 444 L174 444 Q160 444 160 430 Z',
      neck: [186, 136, 28, 20], cap: 'M174 50 L226 50 L222 138 L178 138 Z', finial: [200, 42, 10], label: [166, 300, 68, 64]
    },
    drop: {
      body: 'M200 200 C252 248 300 302 300 360 C300 410 256 444 200 444 C144 444 100 410 100 360 C100 302 148 248 200 200 Z',
      neck: [184, 180, 32, 28], cap: 'M170 98 L230 98 L230 182 L170 182 Z', finial: [200, 86, 14], label: [160, 340, 80, 44]
    }
  };

  /* Rótulo curto: até 12 letras, sem palavras soltas no fim */
  function labelText(name) {
    const words = String(name || '').split(' ');
    let out = '';
    for (const w of words) { const next = out ? out + ' ' + w : w; if (next.length > 12) break; out = next; }
    out = out.replace(/\s+(for|de|al|of|the)$/i, '');
    return out || String(name).slice(0, 10);
  }

  /* variant: 'main' | 'side' | 'detail' */
  function bottle(p, { variant = 'main', label: showLabel = true } = {}) {
    const art = (p && p.art) || { shape: 'tall', glass: '#e6d3c3', liquid: '#d9bfa8', cap: 'gold', tone: '#f1e7de' };
    const s = SHAPES[art.shape] || SHAPES.tall;
    const cap = CAPS[art.cap] || CAPS.gold;
    const id = 'b' + (++uid);
    const vb = variant === 'detail' ? '96 30 208 270' : '36 22 328 448';
    const shift = variant === 'side' ? 'translate(18 6) rotate(-4 200 444)' : '';
    const [nx, ny, nw, nh] = s.neck;
    const [lx, ly, lw, lh] = s.label;
    const name = p ? esc(p.name) : '';
    const label = p ? esc(labelText(p.name)) : '';
    const fs = label.length > 9 ? 10.5 : 13;

    return `<svg class="bottle" viewBox="${vb}" role="img" aria-label="Ilustração do frasco ${name}" preserveAspectRatio="xMidYMid meet">
  <defs>
    <linearGradient id="${id}g" x1="0" x2="1"><stop offset="0" stop-color="${art.glass}" stop-opacity=".95"/><stop offset=".45" stop-color="${art.glass}" stop-opacity=".55"/><stop offset="1" stop-color="${art.glass}"/></linearGradient>
    <linearGradient id="${id}c" x1="0" x2="1"><stop offset="0" stop-color="${cap[2]}"/><stop offset=".35" stop-color="${cap[0]}"/><stop offset=".7" stop-color="${cap[1]}"/><stop offset="1" stop-color="${cap[2]}"/></linearGradient>
    <radialGradient id="${id}r" cx=".5" cy=".55" r=".5"><stop offset="0" stop-color="${art.tone}"/><stop offset="1" stop-color="${art.tone}" stop-opacity="0"/></radialGradient>
    <clipPath id="${id}k"><path d="${s.body}"/></clipPath>
    <filter id="${id}f" x="-20%" y="-50%" width="140%" height="200%"><feGaussianBlur stdDeviation="9"/></filter>
  </defs>
  <rect class="art-bg" x="-200" y="-100" width="800" height="700" style="fill:var(--tile)"/>
  <ellipse class="art-glow" cx="200" cy="300" rx="230" ry="250" fill="url(#${id}r)" opacity=".75"/>
  <path class="art-arch" d="M96 470 L96 170 Q96 58 200 40 Q304 58 304 170 L304 470" fill="none" stroke="#D6B98C" stroke-opacity=".55" stroke-width="1.1"/>
  <ellipse cx="200" cy="452" rx="${variant === 'side' ? 118 : 104}" ry="11" fill="#8C6258" opacity=".22" filter="url(#${id}f)"/>
  <g transform="${shift}">
    <rect x="${nx}" y="${ny}" width="${nw}" height="${nh}" rx="3" fill="url(#${id}c)" opacity=".9"/>
    <path d="${s.body}" fill="url(#${id}g)"/>
    <g clip-path="url(#${id}k)">
      <rect x="60" y="${ly - 40}" width="280" height="300" fill="${art.liquid}" opacity=".5"/>
      <rect x="60" y="${ly - 42}" width="280" height="3" fill="#fff" opacity=".35"/>
      <rect x="${lx - 14}" y="120" width="14" height="340" fill="#fff" opacity=".28"/>
      <rect x="${lx + lw + 6}" y="120" width="5" height="340" fill="#fff" opacity=".16"/>
    </g>
    <path d="${s.body}" fill="none" stroke="#fff" stroke-opacity=".55" stroke-width="1.6"/>
    <path d="${s.body}" fill="none" stroke="#2b211c" stroke-opacity=".12" stroke-width="1"/>
    ${showLabel ? `<rect x="${lx}" y="${ly}" width="${lw}" height="${lh}" rx="2" fill="#FFFDFA" fill-opacity=".88" stroke="${cap[1]}" stroke-width=".8"/>
    <text x="200" y="${ly + lh / 2 + 4}" text-anchor="middle" font-family="Cormorant Garamond, Georgia, serif" font-weight="600" font-size="${fs + 1}" fill="#302923">${label}</text>` : ''}
    <path d="${s.cap}" fill="url(#${id}c)"/>
    <path d="${s.cap}" fill="none" stroke="#fff" stroke-opacity=".45" stroke-width="1"/>
    ${s.finial ? `<circle cx="${s.finial[0]}" cy="${s.finial[1]}" r="${s.finial[2]}" fill="url(#${id}c)"/>` : ''}
  </g>
</svg>`;
  }

  /* Mídia do produto: foto (se houver) sobre a ilustração */
  function media(p, opts = {}) {
    const img = p && p.images && p.images[opts.index || 0];
    if (img) {
      /* Foto inteira (sem cortar o frasco) sobre um fundo desfocado da própria foto */
      const alt = esc(((p.brand ? p.brand + ' ' : '') + p.name).trim());
      /* Modo natural (cards e página do perfume): a foto original, inteira,
         na proporção dela — sem fundo, moldura ou preenchimento. */
      if (opts.natural) return `<span class="art has-photo natural">${bottle(p, opts)}<img class="ph" src="${esc(img)}" alt="${alt}" loading="lazy" decoding="async"></span>`;
      return `<span class="art has-photo">${bottle(p, opts)}<img class="ph-bg" src="${esc(img)}" alt="" aria-hidden="true" loading="lazy" decoding="async"><img class="ph" src="${esc(img)}" alt="${alt}" loading="lazy" decoding="async"></span>`;
    }
    return `<span class="art">${bottle(p, opts)}</span>`;
  }
  /* Foto quebrada → some e a ilustração aparece */
  document.addEventListener('error', (e) => {
    if (e.target && e.target.matches && e.target.matches('img.ph, img.ph-bg')) { const box = e.target.closest('.art'); if (box) { box.querySelectorAll('img').forEach((i) => i.remove()); box.classList.remove('natural', 'has-photo'); } }
  }, true);

  /* Ícones minimalistas (traço 1.5) */
  const P = {
    search: '<circle cx="11" cy="11" r="6.5"/><path d="m20 20-4.2-4.2"/>',
    bag: '<path d="M5 8h14l-1 12H6z"/><path d="M9 8a3 3 0 0 1 6 0"/>',
    plus: '<path d="M12 5v14M5 12h14"/>',
    minus: '<path d="M5 12h14"/>',
    close: '<path d="M6 6l12 12M18 6 6 18"/>',
    play: '<path d="M8 5.5v13l10.5-6.5z" fill="currentColor" stroke="none"/>',
    pause: '<path d="M8 5h3v14H8zM13 5h3v14h-3z" fill="currentColor" stroke="none"/>',
    volume: '<path d="M4 9h4l5-4v14l-5-4H4z"/><path d="M16 9a4 4 0 0 1 0 6M18.5 6.5a8 8 0 0 1 0 11"/>',
    mute: '<path d="M4 9h4l5-4v14l-5-4H4z"/><path d="m16 10 5 5M21 10l-5 5"/>',
    expand: '<path d="M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5"/>',
    arrow: '<path d="M5 12h14M13 6l6 6-6 6"/>',
    back: '<path d="M19 12H5M11 6l-6 6 6 6"/>',
    left: '<path d="m15 6-6 6 6 6"/>',
    right: '<path d="m9 6 6 6-6 6"/>',
    up: '<path d="m6 15 6-6 6 6"/>',
    down: '<path d="m6 9 6 6 6-6"/>',
    home: '<path d="M4 11 12 4l8 7v9h-5v-6H9v6H4z"/>',
    grid: '<rect x="4" y="4" width="7" height="7" rx="1"/><rect x="13" y="4" width="7" height="7" rx="1"/><rect x="4" y="13" width="7" height="7" rx="1"/><rect x="13" y="13" width="7" height="7" rx="1"/>',
    compass: '<circle cx="12" cy="12" r="8.5"/><path d="m15.5 8.5-2 5-5 2 2-5z"/>',
    help: '<circle cx="12" cy="12" r="8.5"/><path d="M9.6 9.5a2.5 2.5 0 1 1 3.4 2.3c-.6.3-1 .8-1 1.5v.4"/><circle cx="12" cy="16.8" r=".6" fill="currentColor"/>',
    check: '<path d="m5 12.5 4.5 4.5L19 7.5"/>',
    trash: '<path d="M5 7h14M10 7V5h4v2M7 7l1 13h8l1-13"/>',
    edit: '<path d="M4 20h4L19 9l-4-4L4 16z"/><path d="m13.5 6.5 4 4"/>',
    star: '<path d="m12 4 2.4 5 5.4.7-4 3.8 1 5.3L12 16.3 7.2 18.8l1-5.3-4-3.8 5.4-.7z"/>',
    video: '<rect x="3.5" y="6" width="12" height="12" rx="2"/><path d="m15.5 10 5-3v10l-5-3"/>',
    image: '<rect x="4" y="5" width="16" height="14" rx="2"/><circle cx="9" cy="10" r="1.6"/><path d="m5 17 4.5-4.5 3 3 2.5-2.5 4 4"/>',
    upload: '<path d="M12 16V5M7.5 9.5 12 5l4.5 4.5M5 19h14"/>',
    copy: '<rect x="8" y="8" width="11" height="11" rx="2"/><path d="M5 15V6a1 1 0 0 1 1-1h9"/>',
    settings: '<circle cx="12" cy="12" r="3"/><path d="M12 3.5v2.2M12 18.3v2.2M3.5 12h2.2M18.3 12h2.2M6 6l1.6 1.6M16.4 16.4 18 18M6 18l1.6-1.6M16.4 7.6 18 6"/>',
    tag: '<path d="M4 12V5a1 1 0 0 1 1-1h7l8 8-8 8z"/><circle cx="8.5" cy="8.5" r="1.3"/>',
    eye: '<path d="M2.5 12S6 5.5 12 5.5 21.5 12 21.5 12 18 18.5 12 18.5 2.5 12 2.5 12z"/><circle cx="12" cy="12" r="2.8"/>',
    share: '<path d="M12 4v11M7.5 8.5 12 4l4.5 4.5M6 13v6h12v-6"/>',
    menu: '<path d="M4 7h16M4 12h16M4 17h16"/>',
    filter: '<path d="M4 6h16M7 12h10M10 18h4"/>',
    instagram: '<rect x="4" y="4" width="16" height="16" rx="4.5"/><circle cx="12" cy="12" r="3.6"/><circle cx="16.9" cy="7.1" r=".7" fill="currentColor"/>',
    whatsapp: '<path d="M4.5 19.5 5.6 16A7.8 7.8 0 1 1 8.4 18.6z"/><path d="M9.3 8.6c.2-.4.4-.4.7-.4h.5c.2 0 .4.1.5.4l.6 1.5c.1.2 0 .5-.1.6l-.5.6c.6 1.1 1.4 1.9 2.5 2.5l.6-.5c.2-.2.4-.2.6-.1l1.5.6c.3.1.4.3.4.5v.5c0 .3-.1.5-.4.7-.5.3-1.2.4-1.9.2a8 8 0 0 1-5.1-5.1c-.2-.7-.1-1.4.1-1.9z" fill="currentColor" stroke="none"/>',
    drag: '<path d="M9 6h.01M15 6h.01M9 12h.01M15 12h.01M9 18h.01M15 18h.01" stroke-width="3"/>',
    sun: '<circle cx="12" cy="12" r="4"/><path d="M12 2.5v2M12 19.5v2M2.5 12h2M19.5 12h2M5.3 5.3l1.4 1.4M17.3 17.3l1.4 1.4M5.3 18.7l1.4-1.4M17.3 6.7l1.4-1.4"/>',
    moon: '<path d="M19.5 14.5A8 8 0 1 1 9.5 4.5a6.3 6.3 0 0 0 10 10z"/>',
    logout: '<path d="M14 5h4a1 1 0 0 1 1 1v12a1 1 0 0 1-1 1h-4M10 8l-4 4 4 4M6 12h9"/>'
  };
  const icon = (name, cls = '') => `<svg class="i ${cls}" viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round">${P[name] || ''}</svg>`;

  /* Ilustrações das dúvidas frequentes (traço dourado) */
  const FAQ = {
    hourglass: '<path d="M70 40h60M70 160h60M76 40c0 34 48 44 48 60s-48 26-48 60M124 40c0 34-48 44-48 60s48 26 48 60"/><path d="M88 150c4-10 20-10 24 0" />',
    seal: '<circle cx="100" cy="92" r="40"/><circle cx="100" cy="92" r="30" stroke-dasharray="3 5"/><path d="m86 92 9 9 19-20M82 128l-10 34 18-8 10 14 8-36M118 128l10 34-18-8"/>',
    drops: '<path d="M74 58c16 22 26 38 26 54a26 26 0 0 1-52 0c0-16 10-32 26-54z"/><path d="M130 78c11 15 18 26 18 37a18 18 0 0 1-36 0c0-11 7-22 18-37z"/><path d="M58 150h84"/>',
    compass: '<circle cx="100" cy="100" r="54"/><path d="m122 78-14 32-30 12 14-32z"/><path d="M100 40v10M100 150v10M40 100h10M150 100h10"/>',
    sunmoon: '<circle cx="78" cy="90" r="22"/><path d="M78 52v-10M78 138v-10M40 90h-10M126 90h-10M52 64l-7-7M104 116l7 7M52 116l-7 7"/><path d="M148 110a28 28 0 1 1-26-40 22 22 0 0 0 26 40z"/>',
    shade: '<rect x="76" y="70" width="48" height="84" rx="8"/><path d="M90 70V56h20v14M86 50h28"/><path d="M40 40l120 120" stroke-dasharray="4 6"/>',
    gift: '<rect x="52" y="86" width="96" height="68" rx="4"/><path d="M46 70h108v16H46zM100 70v84"/><path d="M100 70c-10-26-36-24-34-8 2 10 22 8 34 8zM100 70c10-26 36-24 34-8-2 10-22 8-34 8z"/>'
  };
  const faqArt = (key) => `<svg class="faq-art" viewBox="0 0 200 200" aria-hidden="true" fill="none" style="stroke:var(--rose)" stroke-opacity=".75" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round">${FAQ[key] || FAQ.compass}</svg>`;


  /* Seletor de tema (sol / lua) em Liquid Glass */
  const themeToggle = () => `<button class="theme-toggle" type="button" role="switch" aria-checked="false" aria-label="Ativar modo escuro" data-theme-toggle><span class="tt-knob" aria-hidden="true"></span><span class="tt-ic tt-sun" aria-hidden="true">${icon('sun')}</span><span class="tt-ic tt-moon" aria-hidden="true">${icon('moon')}</span></button>`;

  A.art = { bottle, media, icon, faqArt, themeToggle };
})();
