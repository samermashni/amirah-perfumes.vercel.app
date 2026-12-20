/* ============================================================
   AMIRAH — Site público (roteamento, páginas e interações)
   Rotas (hash): #inicio  #catalogo  #catalogo-<filtro>
                 #perfume-am001  #explorar  #explorar-am001
                 #duvidas  #selecao  #zei
   Preços: exibidos com Amirah.store.pricing() (De/Por com reduções
   e promoções). As mensagens do WhatsApp nunca levam preços.
   ============================================================ */
(function () {
  'use strict';
  const A = window.Amirah, S = A.store, sel = A.selection, art = A.art, esc = A.esc, icon = art.icon;
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const app = $('#app');
  const plural = (n, one, many) => `${n} ${n === 1 ? one : many}`;
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  const FILTERS = {
    feminino: { gender: 'feminino', title: 'Perfumes femininos' },
    masculino: { gender: 'masculino', title: 'Perfumes masculinos' },
    unissex: { gender: 'unissex', title: 'Perfumes unissex' },
    corpo: { type: 'corpo', title: 'Body splash & cream' },
    gourmand: { family: 'gourmand', title: 'Doces & gourmand' },
    especiado: { family: 'especiado', title: 'Ambarados & especiados' },
    frutado: { family: 'frutado', title: 'Frutados' },
    amadeirado: { family: 'amadeirado', title: 'Amadeirados & oud' },
    floral: { family: 'floral', title: 'Florais' }
  };
  const isBody = (p) => p.type === 'body-splash' || p.type === 'body-cream';
  const freshCatalog = () => ({ q: '', gender: '', type: '', family: '', avail: false, sort: 'relevancia', limit: A.config.pageSize });
  const state = { ready: false, catalog: freshCatalog(), muted: true, cleanup: [] };

  /* ---------- Promoção: cronômetro ---------- */
  const pad2 = (n) => String(n).padStart(2, '0');
  const fmtEnd = (iso) => { try { return new Date(iso).toLocaleString('pt-BR', { day: '2-digit', month: '2-digit', year: 'numeric', hour: '2-digit', minute: '2-digit' }).replace(',', ' às'); } catch (e) { return ''; } };
  const parts = (ms) => { const t = Math.max(0, Math.floor(ms / 1000)); return { d: Math.floor(t / 86400), h: Math.floor((t % 86400) / 3600), m: Math.floor((t % 3600) / 60), s: t % 60 }; };
  const clockHtml = (endAt, big) => {
    const t = parts(Date.parse(endAt) - Date.now());
    const u = [['d', t.d, 'dias'], ['h', t.h, 'horas'], ['m', t.m, 'minutos'], ['s', t.s, 'segundos']];
    return big
      ? `<div class="cd-big" data-end="${esc(endAt)}" role="timer" aria-label="Tempo restante">${u.map(([k, v, l]) => `<div><b data-cd="${k}">${pad2(v)}</b><span>${l}</span></div>`).join('<i aria-hidden="true">:</i>')}</div>`
      : `<span class="cd-mini" data-end="${esc(endAt)}" role="timer">${u.slice(0, 4).map(([k, v, l]) => `<b data-cd="${k}">${pad2(v)}</b>${l[0]}`).join(' : ')}</span>`;
  };
  let promoKey = null;
  function renderPromoBand() {
    const band = $('#promo-band');
    const pr = S.featuredPromotion();
    promoKey = pr ? pr.id + pr.endAt + (pr.cancelledAt || '') : null;
    if (!band) return;
    if (!pr) { band.hidden = true; band.innerHTML = ''; return; }
    band.hidden = false;
    band.innerHTML = `<a class="wrap pb-row" href="#catalogo"><span class="pb-name">${esc(pr.name)}</span><b class="pb-pct">${pr.percent}% OFF</b><span class="pb-ends">Termina em</span>${clockHtml(pr.endAt)}<small class="pb-date">até ${fmtEnd(pr.endAt)}</small></a>`;
  }
  function tickPromo() {
    const pr = S.featuredPromotion();
    const key = pr ? pr.id + pr.endAt + (pr.cancelledAt || '') : null;
    if (key !== promoKey) { renderPromoBand(); if (state.ready && parse().view !== 'explore') render(true); return; }
    $$('[data-end]').forEach((el) => {
      const t = parts(Date.parse(el.dataset.end) - Date.now());
      $$('[data-cd]', el).forEach((b) => { const v = pad2(t[b.dataset.cd]); if (b.textContent !== v) b.textContent = v; });
    });
  }

  /* ---------- Ícones estáticos ---------- */
  function paintIcons(root = document) {
    $$('[data-icon]', root).forEach((el) => { el.outerHTML = icon(el.dataset.icon); });
  }
  function paintLogo() {
    $('#logo').innerHTML = '<img class="logo-img" src="assets/logo-wordmark.jpg" width="663" height="181" alt="Amirah Perfumes">';
    $$('[data-logo]').forEach((el) => { el.innerHTML = '<img class="logo-full" src="assets/logo-amirah-640.jpg" width="640" height="640" alt="Amirah Perfumes — Sinta o luxo, viva sua essência." loading="lazy">'; });
    $('#year').textContent = new Date().getFullYear();
  }

  /* ---------- Avisos e diálogos ---------- */
  function toast(msg, action) {
    const t = document.createElement('div');
    t.className = 'toast';
    t.innerHTML = `<span>${esc(msg)}</span>${action ? `<button class="btn" type="button">${esc(action.label)}</button>` : ''}`;
    if (action) t.querySelector('button').onclick = () => { action.run(); t.remove(); };
    $('#toasts').append(t);
    setTimeout(() => t.remove(), 3400);
  }
  function dialog({ title, text, body = '', actions = [] }) {
    const back = document.createElement('div');
    back.className = 'dialog-back';
    back.innerHTML = `<div class="dialog" role="alertdialog" aria-modal="true" aria-labelledby="dlg-t"><h3 id="dlg-t">${esc(title)}</h3>${text ? `<p>${esc(text)}</p>` : ''}${body}<div class="row"></div></div>`;
    const row = back.querySelector('.row');
    const close = () => { back.remove(); document.removeEventListener('keydown', onKey); };
    const onKey = (e) => { if (e.key === 'Escape') close(); };
    actions.forEach((a) => {
      const el = document.createElement(a.href ? 'a' : 'button');
      el.className = 'btn ' + (a.cls || 'btn-line');
      el.innerHTML = a.html || esc(a.label);
      if (a.href) { el.href = a.href; el.target = '_blank'; el.rel = 'noopener'; }
      else el.type = 'button';
      el.addEventListener('click', () => { if (a.run) a.run(); if (a.close !== false) close(); });
      row.append(el);
    });
    back.addEventListener('click', (e) => { if (e.target === back) close(); });
    document.addEventListener('keydown', onKey);
    document.body.append(back);
    (row.querySelector('.btn-dark, .btn-wa') || row.firstChild)?.focus();
    return close;
  }

  /* ---------- Componentes ---------- */
  const BRL = new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' });
  const money = (v) => BRL.format(v);
  /* Preço para o cliente: "De R$ 100,00 por R$ 72,00" quando há redução/promoção */
  function priceHtml(p, cls = 'card-price') {
    const pr = S.pricing(p);
    if (!pr) return `<p class="${cls} none">Consulte o valor</p>`;
    if (cls === 'pdp-price') {
      return `<div class="pdp-price">${pr.pct ? `<span class="was">De <s>${money(pr.ref)}</s></span>` : ''}<span class="now">${pr.pct ? 'Por ' : ''}<b>${money(pr.final)}</b></span>${pr.pct ? `<span class="off">−${pr.pct}%</span>` : ''}</div>
        <small class="price-note">Preço sujeito a alteração. Disponibilidade confirmada pelo WhatsApp.</small>`;
    }
    return `<p class="${cls}">${pr.pct ? `<s>${money(pr.ref)}</s>` : ''}<b>${money(pr.final)}</b></p>`;
  }

  const tagFor = (p) => {
    const pr = S.promotionFor(p.code);
    const pc = S.pricing(p);
    if (pc && pc.pct) return `<span class="card-tag ${pr ? 'promo' : 'reduced'}">−${pc.pct}%</span>`;
    if (pr) return `<span class="card-tag promo">−${pr.percent}%</span>`;
    if (p.availability === 'ultimas') return '<span class="card-tag">Últimas unidades</span>';
    if (p.availability === 'consulta') return '<span class="card-tag">Sob consulta</span>';
    if (p.bestseller) return '<span class="card-tag gold">Mais vendido</span>';
    return '';
  };
  const addBtn = (p) => {
    const inSel = sel.qty(p.code) > 0;
    return `<button class="add${inSel ? ' in' : ''}" type="button" data-add="${p.code}" aria-label="Adicionar ${esc(p.name)} ao carrinho">${icon(inSel ? 'check' : 'plus')}</button>`;
  };
  function card(p, { desc = false, rank = 0, i = 0 } = {}) {
    return `<article class="card" style="animation-delay:${Math.min(i, 8) * 45}ms">
      <div class="card-mediawrap">
        <a class="card-media" href="#perfume-${p.id}" aria-label="${esc(p.brand + ' ' + p.name)}">${art.media(p, { natural: true })}${rank ? `<span class="rank"><small>Mais vendido</small>Nº ${rank}</span>` : tagFor(p)}</a>
        ${addBtn(p)}
      </div>
      <div class="card-body">
        <p class="card-brand">${esc(p.brand || S.labels.type(p.type))}</p>
        <h3 class="card-name"><a href="#perfume-${p.id}">${esc(p.name)}</a></h3>
        <p class="card-meta"><span class="code">${p.code}</span><span>·</span><span>${esc(S.labels.gender(p.gender))}</span></p>
        ${priceHtml(p)}
        ${desc ? `<p class="card-desc">${esc(p.short)}</p>` : ''}
      </div>
    </article>`;
  }
  const skeletonGrid = (n = 8) => `<div class="grid">${Array.from({ length: n }, () => '<div><div class="sk" style="aspect-ratio:4/5"></div><div class="sk" style="height:14px;width:40%;margin-top:14px"></div><div class="sk" style="height:20px;width:70%;margin-top:8px"></div></div>').join('')}</div>`;
  const empty = ({ ic = 'search', title, text, actions = '' }) => `<div class="empty"><span class="em-icon">${icon(ic)}</span><h3>${esc(title)}</h3><p>${esc(text)}</p>${actions ? `<div class="row">${actions}</div>` : ''}</div>`;

  function faqCard(q) {
    return `<button class="faq-card" type="button" data-faq="${esc(q.id)}" aria-label="Assistir: ${esc(q.question)}">
      <span class="faq-thumb">${art.faqArt(q.icon)}<span class="faq-play">${icon('play')}</span></span>
      <span class="faq-body"><h3>${esc(q.question)}</h3><small>${icon('video')}${q.video ? 'Assistir resposta' : 'Vídeo de resposta em breve'}</small></span>
    </button>`;
  }

  /* Carrossel horizontal com botões e setas do teclado */
  function carousel(id, inner, cls) {
    return `<div class="${cls} scroll" id="${id}" tabindex="0" aria-label="Lista rolável">${inner}</div>`;
  }
  const carouselBtns = (id) => `<div style="display:flex;gap:8px"><button class="icon-btn" type="button" data-scroll="${id}" data-dir="-1" aria-label="Anterior" style="border:1px solid var(--line-strong);color:var(--rose)">${icon('left')}</button><button class="icon-btn" type="button" data-scroll="${id}" data-dir="1" aria-label="Próximo" style="border:1px solid var(--line-strong);color:var(--rose)">${icon('right')}</button></div>`;

  /* ======================================================
     PÁGINA INICIAL
     ====================================================== */
  function viewHome() {
    const all = S.products();
    /* Vitrine da página inicial: respeita as escolhas manuais (mais vendidos
       e destaques), mas mostra primeiro quem tem foto própria e evita repetir
       o mesmo perfume em várias seções. */
    const hasPhoto = (p) => !!(p && (p.images || []).length && p.imageStatus !== 'provisoria');
    const photoFirst = (list) => list.filter(hasPhoto).concat(list.filter((p) => !hasPhoto(p)));
    const best = photoFirst(S.bestsellers()).slice(0, 6);
    /* Destaques: os marcados no painel (com foto) vêm primeiro; se faltar foto
       para fechar a vitrine, completa com outros perfumes com foto antes de
       usar destaques sem foto. */
    const featMarked = S.featured().filter((p) => !best.includes(p));
    const featPhoto = featMarked.filter(hasPhoto);
    const extraPhoto = all.filter((p) => hasPhoto(p) && !p.featured && !best.includes(p));
    const featPool = [...featPhoto, ...extraPhoto, ...featMarked.filter((p) => !hasPhoto(p))];
    const featured = featPool.slice(0, featPool.length >= 8 ? 8 : 4);
    const used = new Set([...best, ...featured].map((p) => p.code));
    const explore = S.explore().map((p, i) => ({ p, i })).sort((a, b) => (hasPhoto(b.p) - hasPhoto(a.p)) || (used.has(a.p.code) - used.has(b.p.code)) || a.i - b.i).map((x) => x.p).slice(0, 3);
    explore.forEach((p) => used.add(p.code));
    const catUsed = new Set();
    const catPick = (list) => {
      const p = list.find((x) => hasPhoto(x) && !catUsed.has(x.code) && !used.has(x.code))
        || list.find((x) => hasPhoto(x) && !catUsed.has(x.code))
        || list.find(hasPhoto) || list[0];
      catUsed.add(p.code);
      return p;
    };
    const faq = S.faq();
    const orn = `<div class="ornament" aria-hidden="true"><svg viewBox="0 0 12 12"><path d="M6 0 7.4 4.6 12 6 7.4 7.4 6 12 4.6 7.4 0 6 4.6 4.6z" fill="currentColor"/></svg></div>`;

    const cats = [
      ...['feminino', 'masculino', 'unissex'].map((g) => ({ key: g, label: { feminino: 'Femininos', masculino: 'Masculinos', unissex: 'Unissex' }[g], list: all.filter((p) => p.gender === g) })),
      { key: 'corpo', label: 'Body splash & cream', list: all.filter(isBody) },
      ...Object.keys(A.DEMO.families).map((f) => ({ key: f, label: A.DEMO.families[f], list: all.filter((p) => p.family === f) }))
    ].filter((c) => c.list.length);

    app.innerHTML = `
    <div class="hero">
      <section class="wrap intro" aria-labelledby="h-intro">
        <span class="eyebrow">Perfumaria árabe · apresentada por Zei Chami</span>
        <h1 id="h-intro">A delicadeza da perfumaria árabe, <em>em cada detalhe</em></h1>
        <p>Explore o catálogo, monte seu carrinho e finalize seu pedido diretamente pelo WhatsApp.</p>
        <form class="intro-search" role="search" id="intro-form">
          ${icon('search')}
          <label class="sr" for="iq">Pesquisar perfumes</label>
          <input class="input" id="iq" type="search" placeholder="Nome ou código" autocomplete="off" role="combobox" aria-expanded="false" aria-controls="iq-list" aria-autocomplete="list">
          <button class="btn btn-dark" type="submit">Buscar</button>
          <div class="suggest" id="iq-list" role="listbox" aria-label="Sugestões"></div>
        </form>
        <div class="intro-hints"><span>Mais procurados</span>${best.slice(0, 4).map((p) => `<button type="button" data-fill="${esc(p.name)}">${esc(p.name)}</button>`).join('')}</div>
      </section>
      <section class="wrap hero-cats" aria-label="Categorias">
        <div class="cats scroll">
          ${cats.map((c) => `<a class="cat" href="#catalogo-${c.key}">${art.media(catPick(c.list), { label: false })}<b>${esc(c.label)}</b><small>${plural(c.list.length, 'perfume', 'perfumes')}</small></a>`).join('')}
        </div>
      </section>
    </div>

    ${(() => { const pr = S.featuredPromotion(); return pr ? `<section class="wrap promo-feature" aria-labelledby="h-promo">
      <div class="pf-text"><span class="kicker">Por tempo limitado</span><h2 id="h-promo">${esc(pr.name)}</h2><p class="pf-pct">${pr.percent}% OFF</p><p class="pf-sub">Em toda a loja, até ${fmtEnd(pr.endAt)}. Os preços já aparecem com o desconto.</p></div>
      <div class="pf-clock"><span class="pf-ends">Termina em</span>${clockHtml(pr.endAt, true)}<a class="btn btn-dark" href="#catalogo">Ver perfumes ${icon('arrow')}</a></div>
    </section>` : ''; })()}

    ${best.length ? `<section class="sec" aria-labelledby="h-best">
      <div class="wrap">
        <div class="sec-head center"><span class="kicker">Os favoritos das clientes</span><h2 id="h-best">Mais vendidos</h2>${orn}</div>
        <div class="best scroll">${best.map((p, i) => card(p, { desc: true, rank: i + 1, i })).join('')}</div>
      </div>
    </section>` : ''}

    ${featured.length ? `<section class="sec" style="padding-top:0" aria-labelledby="h-feat">
      <div class="wrap">
        <div class="sec-head"><div><span class="kicker">Seleção da casa</span><h2 id="h-feat">Perfumes em destaque</h2></div><a class="more" href="#catalogo">Ver catálogo completo ${icon('arrow')}</a></div>
        <div class="grid">${featured.map((p, i) => card(p, { i })).join('')}</div>
      </div>
    </section>` : ''}

    ${explore.length ? `<section class="band" aria-labelledby="h-ex">
      <div class="wrap">
        <div>
          <span class="kicker">Explorar</span>
          <h2 id="h-ex">Está na dúvida? Descubra seu próximo perfume favorito.</h2>
          <p>Deslize por apresentações curtas de cada fragrância, no ritmo dos reels. Gostou? Adicione ao carrinho sem sair do vídeo.</p>
          <a class="btn btn-dark" href="#explorar">${icon('compass')} Abrir o Explorar</a>
        </div>
        <div class="reel-row">
          ${explore.map((p) => `<a class="reel-mini" href="#explorar-${p.id}" aria-label="Explorar ${esc(p.name)}">${art.media(p, { label: false })}${icon('play')}<span class="t">${esc(p.name)}</span></a>`).join('')}
        </div>
      </div>
    </section>` : ''}

    <section class="sec" id="zei" aria-labelledby="h-zei">
      <div class="wrap zei">
        <figure class="zei-photo">
          <img src="assets/zei-chami.jpg" width="520" height="482" alt="Zei Chami, proprietária da Amirah, sorrindo diante de uma coleção de perfumes árabes" decoding="async">
          <figcaption>${icon('instagram')}@zei.chami</figcaption>
        </figure>
        <div class="zei-text">
          <span class="kicker">Quem apresenta</span>
          <h2 id="h-zei">Zei Chami</h2>
          <p class="role">Proprietária da Amirah Perfumes Árabes</p>
          <p>Criadora de conteúdo de beleza e lifestyle e maquiadora, Zei está à frente da Amirah e é quem apresenta os perfumes da casa.</p>
          <p style="margin-top:12px">Acompanhe as novidades e as apresentações de cada fragrância no Instagram.</p>
          <a class="btn btn-line" href="https://www.instagram.com/zei.chami/" target="_blank" rel="noopener">${icon('instagram')} Seguir @zei.chami</a>
        </div>
      </div>
    </section>

    ${faq.length ? `<section class="sec" style="padding-top:0" aria-labelledby="h-faq">
      <div class="wrap">
        <div class="sec-head"><div><span class="kicker">Respostas da Zei em vídeo</span><h2 id="h-faq">Dúvidas frequentes</h2></div>${carouselBtns('faq-row')}</div>
        ${carousel('faq-row', faq.map(faqCard).join(''), 'faq-row')}
        <p style="margin-top:22px"><a class="more" href="#duvidas">Ver todas as dúvidas ${icon('arrow')}</a></p>
      </div>
    </section>` : ''}

    <section class="sec" style="padding-top:0">
      <div class="wrap">
        <div class="cta">
          <span class="kicker">Como funciona</span>
          <h2>Conheça o catálogo completo</h2>
          <div class="steps">
            <div class="step">${icon('search')}<div><b>Escolha</b><span>${plural(all.length, 'perfume', 'perfumes')} com código e notas olfativas</span></div></div>
            <div class="step">${icon('bag')}<div><b>Monte seu carrinho</b><span>Quantos quiser, nas quantidades que preferir</span></div></div>
            <div class="step">${icon('whatsapp')}<div><b>Finalize pelo WhatsApp</b><span>E confirme a disponibilidade com a Amirah</span></div></div>
          </div>
          <a class="btn btn-dark" href="#catalogo">Ver catálogo ${icon('arrow')}</a>
        </div>
      </div>
    </section>`;

    const input = $('#iq');
    attachSearch(input, $('#iq-list'));
    $('#intro-form').addEventListener('submit', (e) => { e.preventDefault(); goSearch(input.value); });
    $$('[data-fill]').forEach((b) => b.addEventListener('click', () => { input.value = b.dataset.fill; input.focus(); input.dispatchEvent(new Event('input')); }));
  }

  /* ======================================================
     CATÁLOGO
     ====================================================== */
  function viewCatalog(route) {
    if (route.filter) {
      const f = FILTERS[route.filter] || {};
      state.catalog = { ...freshCatalog(), gender: f.gender || '', family: f.family || '', type: f.type || '' };
    }
    const c = state.catalog;
    const title = route.filter && FILTERS[route.filter] ? FILTERS[route.filter].title : 'Catálogo';
    const fam = Object.entries(A.DEMO.families).filter(([k]) => S.products().some((p) => p.family === k));

    app.innerHTML = `
    <section class="page-head">
      <div class="wrap">
        <nav class="crumbs" aria-label="Você está em"><a href="#inicio">Início</a><span>/</span><span>Catálogo</span></nav>
        <h1 id="cat-title">${esc(title)}</h1>
        <p>Toque no + para adicionar ao carrinho. No final, envie tudo pelo WhatsApp para confirmar a disponibilidade.</p>
      </div>
    </section>
    <div class="wrap">
      <div class="toolbar">
        <div class="tool-row">
          <div class="tool-search">
            ${icon('search')}
            <label class="sr" for="cq">Filtrar por nome ou código</label>
            <input class="input" id="cq" type="search" placeholder="Filtrar por nome ou código" value="${esc(c.q)}" autocomplete="off">
          </div>
        </div>
        <div class="tool-row filters">
          <div class="chips scroll" role="group" aria-label="Categoria">
            ${[['', 'Todos'], ['feminino', 'Femininos'], ['masculino', 'Masculinos'], ['unissex', 'Unissex']].filter(([k]) => !k || S.products().some((p) => p.gender === k)).map(([k, l]) => `<button class="chip" type="button" data-gender="${k}" aria-pressed="${c.gender === k}">${l}</button>`).join('')}
            ${S.products().some(isBody) ? `<button class="chip" type="button" data-body aria-pressed="${c.type === 'corpo'}">Body splash & cream</button>` : ''}
            <button class="chip" type="button" data-avail aria-pressed="${c.avail}">Disponíveis</button>
          </div>
        </div>
        <div class="tool-row" style="grid-column:1/-1;flex-wrap:wrap">
          <label class="sr" for="cf">Família olfativa</label>
          <select class="input" id="cf"><option value="">Todas as famílias</option>${fam.map(([k, l]) => `<option value="${k}" ${c.family === k ? 'selected' : ''}>${esc(l)}</option>`).join('')}</select>
          <label class="sr" for="cs">Ordenar</label>
          <select class="input" id="cs">
            <option value="relevancia" ${c.sort === 'relevancia' ? 'selected' : ''}>Destaques primeiro</option>
            <option value="nome" ${c.sort === 'nome' ? 'selected' : ''}>Nome (A–Z)</option>
            <option value="codigo" ${c.sort === 'codigo' ? 'selected' : ''}>Código</option>
            <option value="menor" ${c.sort === 'menor' ? 'selected' : ''}>Menor preço</option>
            <option value="maior" ${c.sort === 'maior' ? 'selected' : ''}>Maior preço</option>
          </select>
        </div>
      </div>
      <div id="results"></div>
      <p class="demo-note">Catálogo demonstrativo: produtos, ilustrações e informações serão substituídos pelo catálogo oficial.</p>
    </div>`;

    const input = $('#cq');
    let t;
    input.addEventListener('input', () => { clearTimeout(t); t = setTimeout(() => { c.q = input.value; c.limit = A.config.pageSize; renderResults(); }, 120); });
    $$('[data-gender]').forEach((b) => b.addEventListener('click', () => { c.gender = b.dataset.gender; c.limit = A.config.pageSize; syncCatalogUI(); renderResults(); }));
    $('[data-body]')?.addEventListener('click', (e) => { c.type = c.type === 'corpo' ? '' : 'corpo'; c.limit = A.config.pageSize; e.currentTarget.setAttribute('aria-pressed', c.type === 'corpo'); renderResults(); });
    $('[data-avail]').addEventListener('click', (e) => { c.avail = !c.avail; e.currentTarget.setAttribute('aria-pressed', c.avail); renderResults(); });
    $('#cf').addEventListener('change', (e) => { c.family = e.target.value; c.limit = A.config.pageSize; renderResults(); });
    $('#cs').addEventListener('change', (e) => { c.sort = e.target.value; renderResults(); });
    renderResults();
  }

  function syncCatalogUI() {
    const c = state.catalog;
    $$('[data-gender]').forEach((b) => b.setAttribute('aria-pressed', b.dataset.gender === c.gender));
    const f = c.gender ? FILTERS[c.gender] : null;
    $('#cat-title').textContent = f && !c.family ? f.title : 'Catálogo';
  }

  function filterCatalog() {
    const c = state.catalog;
    let list = S.products().filter((p) =>
      (!c.gender || p.gender === c.gender) && (!c.family || p.family === c.family) && (!c.type || isBody(p)) && (!c.avail || p.availability !== 'consulta'));
    let suggestion = null;
    if (c.q.trim()) {
      const r = A.search.search(c.q, list, { limit: 999 });
      list = r.results.map((x) => x.product);
      suggestion = r.suggestion;
    } else if (c.sort === 'relevancia') {
      list = list.slice().sort((a, b) => (b.featured - a.featured) || ((a.bestseller || 999) - (b.bestseller || 999)) || a.order - b.order);
    }
    if (c.sort === 'nome') list = list.slice().sort((a, b) => a.name.localeCompare(b.name, 'pt'));
    if (c.sort === 'codigo') list = list.slice().sort((a, b) => a.code.localeCompare(b.code));
    if (c.sort === 'menor' || c.sort === 'maior') {
      const fv = (p) => { const pr = S.pricing(p); return pr ? pr.final : Infinity; };
      list = list.slice().sort((a, b) => (c.sort === 'menor' ? fv(a) - fv(b) : (fv(b) === Infinity ? -1 : fv(a) === Infinity ? 1 : fv(b) - fv(a))));
    }
    return { list, suggestion };
  }

  function renderResults() {
    const box = $('#results');
    if (!box) return;
    const c = state.catalog;
    const { list, suggestion } = filterCatalog();
    const shown = list.slice(0, c.limit);
    const hasFilters = c.q || c.gender || c.family || c.avail || c.type;

    if (!list.length) {
      const near = c.q ? A.search.search(c.q, S.products(), { limit: 3 }).results.map((r) => r.product) : [];
      box.innerHTML = empty({
        title: c.q ? `Nenhum perfume para “${c.q.trim()}”` : 'Nenhum perfume com esses filtros',
        text: near.length ? 'Talvez você esteja procurando um destes:' : 'Tente outro nome, um código (ex.: AM004) ou limpe os filtros.',
        actions: near.map((p) => `<a class="btn btn-line btn-sm" href="#perfume-${p.id}">${esc(p.name)}</a>`).join('') + (hasFilters ? '<button class="btn btn-dark btn-sm" type="button" data-clear>Limpar filtros</button>' : '')
      });
    } else {
      box.innerHTML = `
        ${suggestion ? `<p class="didyou">Mostrando resultados para <button type="button" data-q="${esc(suggestion.name)}">${esc(suggestion.name)}</button> — você digitou “${esc(c.q.trim())}”.</p>` : ''}
        <div class="result-line"><span>${plural(list.length, 'perfume', 'perfumes')}${hasFilters ? ' encontrados' : ''}</span>${hasFilters ? '<button class="link" type="button" data-clear>Limpar filtros</button>' : ''}</div>
        <div class="grid">${shown.map((p, i) => card(p, { i })).join('')}</div>
        ${list.length > shown.length ? `<div class="load-more"><button class="btn btn-line" type="button" data-more>Ver mais perfumes</button><span>Mostrando ${shown.length} de ${list.length}</span></div>` : ''}`;
    }
    $$('[data-clear]', box).forEach((b) => b.addEventListener('click', () => { state.catalog = freshCatalog(); viewCatalog({}); history.replaceState(null, '', '#catalogo'); }));
    $$('[data-q]', box).forEach((b) => b.addEventListener('click', () => { c.q = b.dataset.q; $('#cq').value = c.q; renderResults(); }));
    const more = $('[data-more]', box);
    if (more) more.addEventListener('click', () => { c.limit += A.config.pageSize; renderResults(); });
  }

  function goSearch(q) {
    state.catalog = { ...freshCatalog(), q: q || '' };
    closeSearchSheet();
    if (location.hash === '#catalogo') render(); else location.hash = '#catalogo';
  }

  /* ======================================================
     PÁGINA DO PERFUME
     ====================================================== */
  function viewProduct(code) {
    const p = S.product(code);
    if (!p || !p.active) {
      app.innerHTML = `<div class="wrap" style="padding-block:56px">${empty({ ic: 'search', title: 'Perfume não encontrado', text: 'Este perfume não está disponível no catálogo agora. Veja outras opções ou pesquise pelo nome.', actions: '<a class="btn btn-dark" href="#catalogo">Ver catálogo</a>' })}</div>`;
      return;
    }
    document.title = `${p.brand ? p.brand + ' ' : ''}${p.name} · Amirah Perfumes Árabes`;
    const photos = (p.images || []).map((_, i) => ({ kind: 'photo', html: art.media(p, { index: i, natural: true }) }));
    const slides = (photos.length ? photos : [
      { kind: 'art', html: art.media(p) },
      { kind: 'art', html: art.media(p, { variant: 'side' }) },
      { kind: 'art', html: art.media(p, { variant: 'detail', label: false }) }
    ]).slice(0, 6);
    const n = p.notes;
    const related = S.products().filter((x) => x !== p && (x.family === p.family || x.gender === p.gender)).slice(0, 4);
    const specs = [
      ['Marca', p.brand || 'A confirmar'], ['Código', p.code], ['Categoria', S.labels.gender(p.gender)], ['Tipo', S.labels.type(p.type) || 'Perfume'],
      ['Família olfativa', S.labels.family(p.family) || 'A confirmar'], ['Concentração', p.concentration || 'A confirmar'],
      ['Disponibilidade', S.labels.availability(p.availability)]
    ];
    let qty = 1;
    const promo = S.promotionFor(p.code);
    const buyHref = () => waHref(sel.buyNowMessage(p, qty));
    const inCartText = () => (sel.qty(p.code) ? `Você já tem ${plural(sel.qty(p.code), 'unidade', 'unidades')} no carrinho.` : 'Sem pagamento pelo site: o WhatsApp abre com a mensagem pronta para confirmar a disponibilidade.');

    app.innerHTML = `
    <div class="wrap">
      <nav class="crumbs" aria-label="Você está em" style="margin-top:22px"><a href="#inicio">Início</a><span>/</span><a href="#catalogo">Catálogo</a><span>/</span><span>${esc(p.name)}</span></nav>
      <div class="pdp">
        <div class="gallery${slides.length === 1 ? ' single' : ''}">
          <div class="g-main" id="g-main" tabindex="0" aria-label="Galeria de imagens">${slides.map((s, i) => `<div data-slide="${i}" role="group" aria-label="Imagem ${i + 1} de ${slides.length}">${s.html}</div>`).join('')}</div>
          ${slides.length > 1 ? `<div class="g-thumbs" role="tablist" aria-label="Escolher imagem">${slides.map((s, i) => `<button type="button" data-thumb="${i}" aria-current="${i === 0}" aria-label="Ver imagem ${i + 1}">${s.html}</button>`).join('')}</div>` : ''}
        </div>
        <div class="pdp-info">
          <p class="pdp-brand">${esc(p.brand || `${S.labels.type(p.type) || 'Perfume'} ${S.labels.gender(p.gender).toLowerCase()}`)}</p>
          <h1>${esc(p.name)}</h1>
          <div class="pdp-meta"><span class="code">Código ${p.code}</span><span class="dot ${p.availability}">${esc(S.labels.availability(p.availability))}</span><span class="dot" style="--ok:var(--gold)">${esc(S.labels.gender(p.gender))}</span></div>
          <p class="pdp-desc">${esc(p.description)}</p>
          ${promo ? `<div class="pdp-promo"><span>${esc(promo.name)}</span><b>${promo.percent}% OFF</b><small>até ${fmtEnd(promo.endAt)}</small></div>` : ''}
          ${priceHtml(p, 'pdp-price')}
          <div class="buy">
            <span class="buy-label" id="qty-l">Quantidade</span>
            <div class="stepper" role="group" aria-labelledby="qty-l">
              <button type="button" data-q="-1" aria-label="Diminuir quantidade">${icon('minus')}</button>
              <output id="qty" aria-live="polite">1</output>
              <button type="button" data-q="1" aria-label="Aumentar quantidade">${icon('plus')}</button>
            </div>
          </div>
          <div class="buy-2">
            <a class="btn btn-dark" id="buy-now" href="${esc(buyHref())}" target="_blank" rel="noopener">${icon('whatsapp')} Comprar agora</a>
            <button class="btn btn-gold" type="button" id="add-main">${icon('bag')} Adicionar ao carrinho</button>
          </div>
          <p class="buy-note" id="in-sel">${inCartText()}</p>
          <dl class="specs">${specs.map(([k, v]) => `<div><dt>${k}</dt><dd>${esc(v)}</dd></div>`).join('')}</dl>
        </div>
      </div>

      <div class="pdp-lower">
        <section class="notes" aria-labelledby="h-notes">
          <h2 id="h-notes">Notas olfativas</h2>
          ${n ? [['Saída', n.top], ['Coração', n.heart], ['Fundo', n.base]].filter(([, l]) => l && l.length).map(([k, l]) => `<div class="note-row"><span>${k}</span><ul>${l.map((x) => `<li>${esc(x)}</li>`).join('')}</ul></div>`).join('')
            : '<p class="soft-empty">As notas olfativas deste perfume serão adicionadas com o catálogo oficial.</p>'}
        </section>
        <section class="pdp-block" aria-labelledby="h-vid">
          <h2 id="h-vid">Vídeo</h2>
          <div class="pdp-video" style="margin-top:12px">
            ${p.video ? `<video src="${esc(p.video)}" controls playsinline preload="metadata"></video>`
              : `${art.media(p, { label: false })}<div><span class="faq-play">${icon('video')}</span><b>Vídeo em breve</b><span>A apresentação deste perfume será publicada aqui.</span><a class="btn btn-line btn-sm" style="margin-top:6px" href="#explorar-${p.id}">Ver no Explorar</a></div>`}
          </div>
        </section>
      </div>

      ${related.length ? `<section class="sec" style="padding-bottom:0" aria-labelledby="h-rel"><div class="sec-head"><h2 id="h-rel">Você também pode gostar</h2></div><div class="grid">${related.map((x, i) => card(x, { i })).join('')}</div></section>` : ''}
    </div>`;

    const out = $('#qty');
    const buy = $('#buy-now');
    const setQty = (n) => { qty = Math.max(1, Math.min(20, n)); out.textContent = qty; buy.href = buyHref(); };
    $$('[data-q]').forEach((b) => b.addEventListener('click', () => setQty(qty + Number(b.dataset.q))));
    $('#add-main').addEventListener('click', () => {
      sel.add(p.code, qty);
      $('#in-sel').textContent = inCartText();
      toast(`${p.name} adicionado ao carrinho (${qty}×)`, { label: 'Ver carrinho', run: openCart });
      setQty(1);
    });

    const main = $('#g-main');
    $$('[data-thumb]').forEach((b) => b.addEventListener('click', () => {
      const slide = main.children[Number(b.dataset.thumb)];
      main.scrollTo({ left: slide.offsetLeft - main.offsetLeft, behavior: reduced ? 'auto' : 'smooth' });
    }));
    const io = new IntersectionObserver((ents) => ents.forEach((e) => {
      if (e.isIntersecting) $$('[data-thumb]').forEach((b) => b.setAttribute('aria-current', b.dataset.thumb === e.target.dataset.slide));
    }), { root: main, threshold: 0.6 });
    [...main.children].forEach((c) => io.observe(c));
    main.addEventListener('keydown', (e) => {
      if (e.key !== 'ArrowRight' && e.key !== 'ArrowLeft') return;
      const w = main.clientWidth; main.scrollBy({ left: e.key === 'ArrowRight' ? w : -w, behavior: 'smooth' });
    });
    state.cleanup.push(() => io.disconnect());
  }

  /* ======================================================
     EXPLORAR (estilo reels)
     ====================================================== */
  const NOTE_SPOTS = [['14%', '30%'], ['58%', '38%'], ['20%', '56%']];
  function viewExplore(startCode) {
    const list = S.explore();
    document.title = 'Explorar · Amirah Perfumes Árabes';
    const anyVideo = list.some((p) => p.video);

    app.innerHTML = `
    <section class="ex" aria-label="Explorar perfumes">
      <div class="ex-top">
        <a class="icon-btn" href="#inicio" aria-label="Voltar ao início">${icon('back')}</a>
        <div class="ex-title"><b>Explorar</b><small>Está na dúvida? Descubra seu próximo perfume favorito.</small></div>
        <div class="right">
          <span class="ex-count" id="ex-count"></span>
          ${art.themeToggle()}
          ${anyVideo ? `<button class="icon-btn" type="button" id="ex-sound" aria-label="Ativar som">${icon('mute')}</button>` : ''}
          <button class="icon-btn" type="button" data-open-sel aria-label="Abrir meu carrinho">${icon('bag')}<span class="badge${sel.count() ? ' on' : ''}" data-count aria-hidden="true">${sel.count()}</span></button>
        </div>
      </div>
      <div class="ex-side">
        <span class="kicker">Amirah</span>
        <h1>Explorar</h1>
        <p>Está na dúvida? Descubra seu próximo perfume favorito. Role para ver o próximo, ou use as setas do teclado.</p>
        <p class="demo-note" style="text-align:left">Prévias demonstrativas. Os vídeos da Zei entram aqui quando forem gravados.</p>
        <a class="btn btn-line btn-sm back" href="#inicio">${icon('back')} Voltar à loja</a>
      </div>
      <div class="ex-nav"><button type="button" data-step="-1" aria-label="Perfume anterior">${icon('up')}</button><button type="button" data-step="1" aria-label="Próximo perfume">${icon('down')}</button></div>
      <div class="feed" id="feed" tabindex="0">
        ${list.length ? list.map((p, i) => reel(p, i, list.length)).join('') : ''}
        <div class="ex-end">${list.length
          ? `<div><h2>Você viu todos</h2><p>Continue no catálogo completo ou revise seu carrinho.</p><a class="btn btn-dark" href="#catalogo">Ver catálogo</a></div>`
          : `<div><h2>Em breve</h2><p>Nenhum perfume foi adicionado ao Explorar ainda.</p><a class="btn btn-dark" href="#catalogo">Ver catálogo</a></div>`}</div>
      </div>
    </section>`;

    const feed = $('#feed');
    const reels = $$('.reel', feed);
    const count = $('#ex-count');
    const setActive = (el) => {
      reels.forEach((r) => {
        const on = r === el;
        r.classList.toggle('active', on);
        const v = $('video', r);
        if (v) { v.muted = state.muted; if (on) v.play().catch(() => {}); else v.pause(); }
      });
      if (el) count.textContent = `${Number(el.dataset.i) + 1} / ${reels.length}`;
    };
    const io = new IntersectionObserver((ents) => ents.forEach((e) => { if (e.isIntersecting) setActive(e.target); }), { root: feed, threshold: 0.6 });
    reels.forEach((r) => io.observe(r));
    state.cleanup.push(() => io.disconnect());

    const step = (d) => {
      const cur = reels.findIndex((r) => r.classList.contains('active'));
      const target = d > 0 ? (reels[cur + 1] || $('.ex-end', feed)) : reels[Math.max(0, cur - 1)];
      target && target.scrollIntoView({ behavior: reduced ? 'auto' : 'smooth' });
    };
    $$('[data-step]').forEach((b) => b.addEventListener('click', () => step(Number(b.dataset.step))));
    const onKey = (e) => {
      if (e.target.closest('input, textarea, select')) return;
      if (e.key === 'ArrowDown' || e.key === 'PageDown') { e.preventDefault(); step(1); }
      if (e.key === 'ArrowUp' || e.key === 'PageUp') { e.preventDefault(); step(-1); }
    };
    document.addEventListener('keydown', onKey);
    state.cleanup.push(() => document.removeEventListener('keydown', onKey));

    const sound = $('#ex-sound');
    if (sound) sound.addEventListener('click', () => {
      state.muted = !state.muted;
      sound.innerHTML = icon(state.muted ? 'mute' : 'volume');
      sound.setAttribute('aria-label', state.muted ? 'Ativar som' : 'Desativar som');
      $$('video', feed).forEach((v) => { v.muted = state.muted; });
    });

    feed.addEventListener('click', (e) => {
      const share = e.target.closest('[data-share]');
      if (share) {
        const url = location.href.split('#')[0] + '#perfume-' + share.dataset.share;
        navigator.clipboard?.writeText(url).then(() => toast('Link do perfume copiado')).catch(() => toast('Não foi possível copiar o link'));
      }
    });

    const start = startCode ? reels.find((r) => r.dataset.code === startCode) : null;
    requestAnimationFrame(() => {
      if (start) start.scrollIntoView({ behavior: 'auto' });
      setActive(start || reels[0]);
      feed.focus({ preventScroll: true });
    });
  }

  function reel(p, i) {
    const notes = p.notes ? [...(p.notes.top || []).slice(0, 2), ...(p.notes.base || []).slice(0, 1)] : [];
    const inSel = sel.qty(p.code);
    return `<article class="reel" data-code="${p.code}" data-i="${i}" aria-label="${esc(p.brand + ' ' + p.name)}">
      <div class="reel-frame">
        <div class="reel-stage" style="--tone:${esc(p.art?.tone || '#F2EAE3')}">
          ${p.video ? `<video src="${esc(p.video)}" muted loop playsinline preload="metadata" poster=""></video>` : `${art.media(p, { label: false })}<span class="sweep"></span>`}
        </div>
        ${!p.video && notes.length ? `<div class="reel-notes" aria-hidden="true">${notes.map((x, k) => `<span style="left:${NOTE_SPOTS[k][0]};top:${NOTE_SPOTS[k][1]}">${esc(x)}</span>`).join('')}</div>` : ''}
        ${!p.video ? '<span class="reel-tag">Prévia · vídeo em breve</span>' : ''}
        <div class="reel-info">
          <span class="code">${p.code} · ${esc(p.brand || S.labels.type(p.type))}</span>
          <h2>${esc(p.name)}</h2>
          ${priceHtml(p, 'card-price reel-price')}
          <p>${esc(p.short)}</p>
          <a class="btn btn-line" href="#perfume-${p.id}">Ver detalhes ${icon('arrow')}</a>
        </div>
        <div class="reel-rail">
          <button type="button" class="${inSel ? 'in' : ''}" data-add="${p.code}" aria-label="Adicionar ${esc(p.name)} ao carrinho"><span class="ring">${icon(inSel ? 'check' : 'plus')}</span><span data-qty="${p.code}">${inSel ? inSel + ' no carrinho' : 'Adicionar'}</span></button>
          <a href="#perfume-${p.id}"><span class="ring">${icon('eye')}</span>Detalhes</a>
          <button type="button" data-share="${p.id}" aria-label="Copiar link de ${esc(p.name)}"><span class="ring">${icon('share')}</span>Copiar link</button>
        </div>
      </div>
    </article>`;
  }

  /* ======================================================
     DÚVIDAS FREQUENTES + PLAYER
     ====================================================== */
  function viewFaq() {
    const faq = S.faq();
    document.title = 'Dúvidas frequentes · Amirah Perfumes Árabes';
    app.innerHTML = `
    <section class="page-head"><div class="wrap">
      <nav class="crumbs" aria-label="Você está em"><a href="#inicio">Início</a><span>/</span><span>Dúvidas</span></nav>
      <h1>Dúvidas frequentes</h1>
      <p>A Zei vai responder cada pergunta em um vídeo curto. Enquanto as gravações não ficam prontas, cada card mostra como o player vai funcionar.</p>
    </div></section>
    <div class="wrap" style="margin-top:28px">
      ${faq.length ? `<div class="faq-grid">${faq.map(faqCard).join('')}</div>` : empty({ ic: 'help', title: 'Nenhuma dúvida publicada', text: 'As perguntas frequentes aparecerão aqui.' })}
      <div class="cta" style="margin-top:48px">
        <h2>Ficou alguma dúvida?</h2>
        <p>Monte seu carrinho e envie pelo WhatsApp. A Amirah responde com a disponibilidade e indicações.</p>
        <a class="btn btn-dark" href="#catalogo">Ver catálogo</a>
      </div>
    </div>`;
  }

  function openFaq(id) {
    const q = S.faq().find((x) => x.id === id);
    if (!q) return;
    const back = document.createElement('div');
    back.className = 'modal-back';
    back.innerHTML = `
      <div class="modal" role="dialog" aria-modal="true" aria-labelledby="m-t">
        <button class="icon-btn modal-close" type="button" aria-label="Fechar">${icon('close')}</button>
        <div class="player" id="player">
          ${q.video ? `<video src="${esc(q.video)}" playsinline preload="metadata"></video>` : `<div class="player-poster"><div>${art.faqArt(q.icon)}<h3>${esc(q.question)}</h3><p>Vídeo de resposta em breve</p></div></div>`}
          <button class="player-big" type="button" data-pp aria-label="Reproduzir">${icon('play')}</button>
          <div class="player-ui">
            <div class="player-bar" role="slider" aria-label="Progresso do vídeo" aria-valuemin="0" aria-valuemax="100" aria-valuenow="0" tabindex="0"><i></i></div>
            <div class="player-ctrls">
              <button class="icon-btn" type="button" data-pp aria-label="Reproduzir">${icon('play')}</button>
              <span class="time">0:00 / ${q.video ? '--:--' : '0:30'}</span>
              <button class="icon-btn sp" type="button" data-mute aria-label="Ativar som">${icon('mute')}</button>
              <button class="icon-btn" type="button" data-fs aria-label="Tela cheia">${icon('expand')}</button>
            </div>
          </div>
        </div>
        <div class="modal-side">
          <span class="kicker">Dúvidas frequentes</span>
          <h2 id="m-t">${esc(q.question)}</h2>
          <p>${q.answer ? esc(q.answer) : (q.video ? '' : 'A Zei vai gravar a resposta para esta pergunta. Quando o vídeo estiver pronto, ele aparece neste player com som, pausa e tela cheia.')}</p>
          <div class="row"><a class="btn btn-line" href="#catalogo" data-close-modal>Ver catálogo</a></div>
        </div>
      </div>`;
    document.body.append(back);
    document.body.style.overflow = 'hidden';

    const player = $('#player', back), bar = $('.player-bar i', back), time = $('.time', back), video = $('video', back);
    let playing = false, muted = true, pos = 0, timer = null;
    const DURATION = 30;
    const fmt = (s) => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, '0')}`;
    const paint = () => {
      const dur = video ? (video.duration || 0) : DURATION;
      const cur = video ? video.currentTime : pos;
      const pct = dur ? (cur / dur) * 100 : 0;
      bar.style.width = pct + '%';
      $('.player-bar', back).setAttribute('aria-valuenow', Math.round(pct));
      time.textContent = `${fmt(cur)} / ${dur ? fmt(dur) : '--:--'}`;
      player.classList.toggle('playing', playing);
      $$('[data-pp]', back).forEach((b) => { b.innerHTML = icon(playing ? 'pause' : 'play'); b.setAttribute('aria-label', playing ? 'Pausar' : 'Reproduzir'); });
    };
    const toggle = () => {
      playing = !playing;
      if (video) { playing ? video.play().catch(() => { playing = false; paint(); }) : video.pause(); }
      else if (playing) {
        if (!$('.player-toast', back)) player.insertAdjacentHTML('afterbegin', '<div class="player-toast">Prévia do player — o vídeo da Zei aparecerá aqui</div>');
        timer = setInterval(() => { pos += 0.25; if (pos >= DURATION) { pos = 0; playing = false; clearInterval(timer); } paint(); }, 250);
      } else clearInterval(timer);
      paint();
    };
    $$('[data-pp]', back).forEach((b) => b.addEventListener('click', toggle));
    $('[data-mute]', back).addEventListener('click', (e) => {
      muted = !muted;
      if (video) video.muted = muted;
      e.currentTarget.innerHTML = icon(muted ? 'mute' : 'volume');
      e.currentTarget.setAttribute('aria-label', muted ? 'Ativar som' : 'Desativar som');
    });
    $('[data-fs]', back).addEventListener('click', () => {
      const el = video || player;
      (el.requestFullscreen ? el.requestFullscreen() : Promise.reject()).catch(() => toast('Tela cheia indisponível neste navegador'));
    });
    $('.player-bar', back).addEventListener('click', (e) => {
      const r = e.currentTarget.getBoundingClientRect(), f = (e.clientX - r.left) / r.width;
      if (video && video.duration) video.currentTime = f * video.duration; else pos = f * DURATION;
      paint();
    });
    if (video) { video.muted = true; video.addEventListener('timeupdate', paint); video.addEventListener('loadedmetadata', paint); video.addEventListener('ended', () => { playing = false; paint(); }); }

    const close = () => { clearInterval(timer); video && video.pause(); back.remove(); document.body.style.overflow = ''; document.removeEventListener('keydown', onKey); };
    const onKey = (e) => { if (e.key === 'Escape') close(); if (e.key === ' ' && e.target === document.body) { e.preventDefault(); toggle(); } };
    document.addEventListener('keydown', onKey);
    back.addEventListener('click', (e) => { if (e.target === back || e.target.closest('.modal-close, [data-close-modal]')) close(); });
    $('.modal-close', back).focus();
    paint();
  }

  /* ======================================================
     SELEÇÃO + WHATSAPP
     ====================================================== */
  function selectionLines() {
    return sel.items().map((it) => ({ ...it, product: S.product(it.code) }));
  }
  function selItem({ code, qty, product: p }) {
    if (!p) return '';
    const off = !p.active;
    return `<div class="sel-item">
      <a href="#perfume-${p.id}" data-close-sel>${art.media(p, { label: false })}</a>
      <div>
        <span class="code">${p.code}</span>
        <h3>${esc(p.name)}</h3>
        <span class="card-brand">${esc(p.brand || S.labels.type(p.type))}</span>
        ${priceHtml(p, 'card-price sel-price')}
        ${off ? '<p class="off">Indisponível no momento — não será incluído na mensagem</p>' : ''}
        <div class="row">
          <div class="stepper" role="group" aria-label="Quantidade de ${esc(p.name)}">
            <button type="button" data-set="${code}" data-d="-1" aria-label="Diminuir">${icon('minus')}</button>
            <output>${qty}</output>
            <button type="button" data-set="${code}" data-d="1" aria-label="Aumentar">${icon('plus')}</button>
          </div>
          <button class="rm" type="button" data-rm="${code}">Remover</button>
        </div>
      </div>
    </div>`;
  }
  const emptySel = () => empty({ ic: 'bag', title: 'Seu carrinho está vazio', text: 'Adicione perfumes pelo catálogo ou pelo Explorar. Depois, é só enviar pelo WhatsApp.', actions: '<a class="btn btn-dark btn-sm" href="#catalogo" data-close-sel>Ver catálogo</a><a class="btn btn-line btn-sm" href="#explorar" data-close-sel>Explorar</a>' });

  function renderDrawer() {
    const lines = selectionLines().filter((l) => l.product);
    const n = sel.count();
    $('#drawer-sub').textContent = n ? plural(n, 'unidade', 'unidades') + ` · ${plural(lines.length, 'perfume', 'perfumes')}` : '';
    $('#drawer-body').innerHTML = lines.length ? lines.map(selItem).join('') : `<div style="padding-top:20px">${emptySel()}</div>`;
    $('#drawer-foot').innerHTML = lines.length
      ? `${waCartLink('Finalizar pelo WhatsApp')}
         <a class="btn btn-line btn-sm" href="#selecao" data-close-sel>Ver carrinho completo</a>
         <p>Sem pagamento pelo site: finalize e confirme a disponibilidade pelo WhatsApp.</p>`
      : '';
    $('#drawer-foot').hidden = !lines.length;
  }

  function viewSelection() {
    document.title = 'Meu carrinho · Amirah Perfumes Árabes';
    const lines = selectionLines().filter((l) => l.product);
    const valid = lines.filter((l) => l.product.active);
    app.innerHTML = `
    <section class="page-head"><div class="wrap">
      <nav class="crumbs" aria-label="Você está em"><a href="#inicio">Início</a><span>/</span><span>Meu carrinho</span></nav>
      <h1>Meu carrinho</h1>
      <p>Revise os perfumes e as quantidades. Ao finalizar, o WhatsApp da Amirah abre com a mensagem pronta para você enviar.</p>
    </div></section>
    <div class="wrap" style="margin-top:24px">
      ${lines.length ? `<div class="sel-page">
        <div>${lines.map(selItem).join('')}<p style="margin-top:18px"><button class="link" type="button" data-clear-sel>Limpar carrinho</button></p></div>
        <aside class="panel" aria-labelledby="h-msg">
          <h2 id="h-msg" style="font-size:24px">Mensagem que será enviada</h2>
          <div class="preview-msg">${esc(sel.message(valid))}</div>
          ${waCartLink('Finalizar pelo WhatsApp')}
          <button class="btn btn-line btn-sm" type="button" data-copy-msg>${icon('copy')} Copiar mensagem</button>
          <p class="buy-note">A mensagem contém apenas nome, código e quantidade de cada perfume.</p>
        </aside>
      </div>` : emptySel()}
    </div>`;
  }

  /* ---------- WhatsApp oficial ----------
     Todos os botões são links que só ABREM a conversa com o texto
     pronto; o cliente é quem envia. Nunca há preços no texto. */
  const waHref = (text) => sel.whatsappUrl(text, S.whatsappNumber());
  const validLines = () => selectionLines().filter((l) => l.product && l.product.active);
  const waCartLink = (label, cls = 'btn btn-wa') => {
    const v = validLines();
    return v.length ? `<a class="${cls}" href="${esc(waHref(sel.message(v)))}" target="_blank" rel="noopener" data-wa-cart>${icon('whatsapp')} ${label}</a>` : `<span class="${cls}" aria-disabled="true" style="opacity:.45">${icon('whatsapp')} ${label}</span>`;
  };

  /* Abre o carrinho: aba lateral no computador, gaveta no celular */
  function openCart() {
    if (A.cartPanel && A.cartPanel.isDocked()) { A.cartPanel.open(); return; }
    openDrawer();
  }

  let lastFocus = null;
  function openDrawer() {
    $('#toasts').innerHTML = '';
    renderDrawer();
    lastFocus = document.activeElement;
    $('#drawer').classList.add('open'); $('#drawer-back').classList.add('open');
    $('#drawer').setAttribute('aria-hidden', 'false');
    $('#drawer .icon-btn').focus();
  }
  function closeDrawer() {
    if (!$('#drawer').classList.contains('open')) return;
    $('#drawer').classList.remove('open'); $('#drawer-back').classList.remove('open');
    $('#drawer').setAttribute('aria-hidden', 'true');
    lastFocus && lastFocus.focus && lastFocus.focus({ preventScroll: true });
  }

  function paintCounts(bump) {
    const n = sel.count();
    $$('[data-count]').forEach((b) => {
      b.textContent = n > 99 ? '99+' : n;
      b.classList.toggle('on', n > 0);
      if (bump) { b.classList.remove('bump'); void b.offsetWidth; b.classList.add('bump'); }
    });
    $$('.add[data-add], .reel-rail [data-add]').forEach((b) => {
      const q = sel.qty(b.dataset.add);
      b.classList.toggle('in', q > 0);
      const ring = $('.ring', b);
      if (ring) { ring.innerHTML = icon(q ? 'check' : 'plus'); const l = $('[data-qty]', b); if (l) l.textContent = q ? `${q} no carrinho` : 'Adicionar'; }
      else b.innerHTML = icon(q ? 'check' : 'plus');
    });
  }

  /* ======================================================
     PESQUISA COM SUGESTÕES
     ====================================================== */
  function highlight(text, q) {
    const nt = A.search.norm(text), nq = A.search.norm(q);
    const i = nq ? nt.indexOf(nq) : -1;
    if (i < 0 || nt.length !== text.length) return esc(text);
    return esc(text.slice(0, i)) + '<mark>' + esc(text.slice(i, i + nq.length)) + '</mark>' + esc(text.slice(i + nq.length));
  }

  function attachSearch(input, box, { always = false } = {}) {
    let opts = [], active = -1;
    const open = (v) => { box.classList.toggle('open', v || always); input.setAttribute('aria-expanded', v || always); };
    const update = () => {
      const q = input.value.trim();
      active = -1;
      if (!q) { box.innerHTML = ''; open(false); opts = []; return; }
      const { results, suggestion } = A.search.search(q, S.products(), { limit: 6 });
      opts = results.map((r) => r.product);
      box.innerHTML = `
        ${suggestion ? `<div class="sug-hint">Você quis dizer <b>${esc(suggestion.name)}</b>?</div>` : ''}
        ${opts.length ? `<div class="sug-label">Perfumes</div>${opts.map((p, i) => `<div class="sug" role="option" id="${box.id}-o${i}" data-i="${i}" aria-selected="false">${art.media(p, { variant: 'detail', label: false })}<div><b>${highlight(p.name, q)}</b><small>${esc(p.brand || S.labels.type(p.type))} · ${esc(S.labels.gender(p.gender))}</small></div><span class="code">${p.code}</span></div>`).join('')}`
          : `<div class="sug-empty">Nenhum perfume encontrado para “${esc(q)}”. Tente o nome sem acentos ou o código (ex.: AM004).</div>`}
        <div class="sug-all" role="option" id="${box.id}-all" data-i="all" aria-selected="false"><span>Ver todos os resultados para “${esc(q)}”</span>${icon('arrow')}</div>`;
      open(true);
    };
    const choose = (i) => {
      if (i === 'all' || i === -1 || i === opts.length) { goSearch(input.value); input.blur(); open(false); return; }
      const p = opts[i];
      if (p) { input.value = ''; open(false); input.blur(); closeSearchSheet(); location.hash = '#perfume-' + p.id; }
    };
    const mark = () => {
      const els = $$('[role=option]', box);
      els.forEach((el, k) => el.setAttribute('aria-selected', k === active));
      const cur = els[active];
      input.setAttribute('aria-activedescendant', cur ? cur.id : '');
      cur && cur.scrollIntoView({ block: 'nearest' });
    };
    input.addEventListener('input', update);
    input.addEventListener('focus', () => { if (input.value.trim()) update(); });
    input.addEventListener('keydown', (e) => {
      const total = opts.length + 1;
      if (e.key === 'ArrowDown') { e.preventDefault(); active = (active + 1) % total; mark(); }
      else if (e.key === 'ArrowUp') { e.preventDefault(); active = (active - 1 + total) % total; mark(); }
      else if (e.key === 'Enter') { e.preventDefault(); if (!input.value.trim()) return; choose(active === -1 ? 'all' : active); }
      else if (e.key === 'Escape') { open(false); input.blur(); }
    });
    box.addEventListener('mousedown', (e) => e.preventDefault());
    box.addEventListener('click', (e) => { const o = e.target.closest('[data-i]'); if (o) choose(o.dataset.i === 'all' ? 'all' : Number(o.dataset.i)); });
    input.addEventListener('blur', () => setTimeout(() => open(false), 120));
  }

  function openSearchSheet() {
    const sheet = $('#search-sheet');
    const best = S.bestsellers();
    $('#mq-quick').innerHTML = `<span class="sug-label" style="padding:0">Mais procurados</span><div class="chips">${best.slice(0, 6).map((p) => `<a class="chip" href="#perfume-${p.id}" data-close-search>${esc(p.name)}</a>`).join('')}</div><span class="sug-label" style="padding:0;margin-top:8px">Categorias</span><div class="chips">${['feminino', 'masculino', 'unissex'].map((k) => `<a class="chip" href="#catalogo-${k}" data-close-search>${FILTERS[k].title.replace('Perfumes ', '')}</a>`).join('')}</div>`;
    sheet.classList.add('open');
    document.body.style.overflow = 'hidden';
    setTimeout(() => $('#mq').focus(), 30);
  }
  function closeSearchSheet() {
    const sheet = $('#search-sheet');
    if (!sheet.classList.contains('open')) return;
    sheet.classList.remove('open');
    document.body.style.overflow = '';
    $('#mq').value = ''; $('#mq-list').innerHTML = '';
  }

  /* ======================================================
     ROTEAMENTO
     ====================================================== */
  function parse() {
    const h = decodeURIComponent(location.hash.slice(1)).toLowerCase();
    let m;
    if (!h || h === 'inicio') return { view: 'home' };
    if (h === 'zei') return { view: 'home', anchor: 'zei' };
    if (h === 'catalogo') return { view: 'catalog' };
    if ((m = h.match(/^catalogo-([a-z]+)$/)) && FILTERS[m[1]]) return { view: 'catalog', filter: m[1] };
    if ((m = h.match(/^perfume-(am\d{3,})$/))) return { view: 'product', code: m[1].toUpperCase() };
    if (h === 'explorar') return { view: 'explore' };
    if ((m = h.match(/^explorar-(am\d{3,})$/))) return { view: 'explore', code: m[1].toUpperCase() };
    if (h === 'duvidas') return { view: 'faq' };
    if (h === 'selecao') return { view: 'selection' };
    if (h === 'app') return { view: 'home' };
    return { view: 'notfound' };
  }

  function render(keepScroll) {
    if (!state.ready) return;
    const y = window.scrollY;
    state.cleanup.forEach((fn) => fn()); state.cleanup = [];
    closeDrawer(); closeSearchSheet();
    const r = parse();
    document.body.classList.toggle('immersive', r.view === 'explore');
    const navView = r.anchor === 'zei' ? 'zei' : r.filter === 'feminino' ? 'fem' : r.filter === 'masculino' ? 'masc' : r.view === 'product' ? 'catalog' : r.view;
    $$('.nav [data-nav]').forEach((a) => (a.dataset.nav === navView ? a.setAttribute('aria-current', 'page') : a.removeAttribute('aria-current')));
    const tabView = ['fem', 'masc', 'product'].includes(navView) || r.view === 'catalog' ? 'catalog' : r.view;
    $$('.tabbar [data-nav]').forEach((a) => (a.dataset.nav === tabView ? a.setAttribute('aria-current', 'page') : a.removeAttribute('aria-current')));
    document.title = 'Amirah Perfumes Árabes';

    try {
      if (r.view === 'home') viewHome();
      else if (r.view === 'catalog') viewCatalog(r);
      else if (r.view === 'product') viewProduct(r.code);
      else if (r.view === 'explore') viewExplore(r.code);
      else if (r.view === 'faq') viewFaq();
      else if (r.view === 'selection') viewSelection();
      else app.innerHTML = `<div class="wrap" style="padding-block:56px">${empty({ ic: 'compass', title: 'Página não encontrada', text: 'O endereço pode ter mudado. Volte ao início ou veja o catálogo.', actions: '<a class="btn btn-dark" href="#inicio">Ir para o início</a><a class="btn btn-line" href="#catalogo">Catálogo</a>' })}</div>`;
    } catch (err) {
      console.error(err);
      showError();
      return;
    }
    paintCounts();
    A.theme && A.theme.sync();
    if (keepScroll === true) window.scrollTo(0, y);
    else if (r.anchor) requestAnimationFrame(() => document.getElementById(r.anchor)?.scrollIntoView());
    else window.scrollTo(0, 0);
    A.cartPanel && A.cartPanel.sync();
  }

  function showError() {
    app.innerHTML = `<div class="wrap" style="padding-block:56px">${empty({ ic: 'help', title: 'Não foi possível carregar o catálogo', text: 'Verifique sua conexão e tente novamente.', actions: '<button class="btn btn-dark" type="button" id="retry">Tentar novamente</button>' })}</div>`;
    $('#retry').addEventListener('click', boot);
  }

  /* ---------- Eventos globais (delegação) ---------- */
  document.addEventListener('click', (e) => {
    const t = e.target;
    const add = t.closest('[data-add]');
    if (add) {
      e.preventDefault();
      const p = S.product(add.dataset.add);
      if (!p) return;
      sel.add(p.code, 1);
      toast(`${p.name} adicionado ao carrinho`, { label: 'Ver carrinho', run: openCart });
      return;
    }
    if (t.closest('[data-open-sel]')) { e.preventDefault(); if (A.cartPanel && A.cartPanel.isDocked()) A.cartPanel.toggle(); else openDrawer(); return; }
    if (t.closest('[data-close-sel]')) { closeDrawer(); }
    if (t.closest('[data-open-search]')) { openSearchSheet(); return; }
    if (t.closest('[data-close-search]')) { closeSearchSheet(); }
    const faq = t.closest('[data-faq]');
    if (faq) { openFaq(faq.dataset.faq); return; }
    const setq = t.closest('[data-set]');
    if (setq) { sel.setQty(setq.dataset.set, sel.qty(setq.dataset.set) + Number(setq.dataset.d)); return; }
    const rm = t.closest('[data-rm]');
    if (rm) {
      const code = rm.dataset.rm, q = sel.qty(code), p = S.product(code);
      sel.remove(code);
      toast(`${p ? p.name : code} removido`, { label: 'Desfazer', run: () => sel.add(code, q) });
      return;
    }
    if (t.closest('[data-copy-msg]')) {
      navigator.clipboard?.writeText(sel.message(validLines())).then(() => toast('Mensagem copiada')).catch(() => toast('Não foi possível copiar'));
      return;
    }
    if (t.closest('[data-clear-sel]')) {
      dialog({ title: 'Limpar carrinho?', text: 'Todos os perfumes serão removidos do seu carrinho.', actions: [{ label: 'Cancelar' }, { label: 'Limpar', cls: 'btn-dark', run: () => sel.clear() }] });
      return;
    }
    const sc = t.closest('[data-scroll]');
    if (sc) { const row = document.getElementById(sc.dataset.scroll); row && row.scrollBy({ left: Number(sc.dataset.dir) * row.clientWidth * 0.8, behavior: reduced ? 'auto' : 'smooth' }); }
  });
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') { closeDrawer(); closeSearchSheet(); }
    if (e.key === '/' && !e.target.closest('input, textarea, select')) { e.preventDefault(); const hq = $('#hq'); if (hq.offsetParent) hq.focus(); else openSearchSheet(); }
    const row = e.target.closest && e.target.closest('.faq-row');
    if (row && (e.key === 'ArrowRight' || e.key === 'ArrowLeft')) row.scrollBy({ left: (e.key === 'ArrowRight' ? 1 : -1) * row.clientWidth * 0.8, behavior: 'smooth' });
  });

  sel.onChange(() => {
    paintCounts(true);
    if ($('#drawer').classList.contains('open')) renderDrawer();
    if (parse().view === 'selection') viewSelection();
  });
  S.onChange(() => { renderPromoBand(); if (parse().view !== 'explore') render(true); });
  window.addEventListener('hashchange', render);
  window.addEventListener('scroll', () => $('#header').classList.toggle('scrolled', window.scrollY > 8), { passive: true });

  /* ---------- Inicialização ---------- */
  async function boot() {
    try {
      await S.init();
      state.ready = true;
      A.site = { openDrawer, openCart, waHref, waCartLink, selectionLines, validLines, toast, plural, money };
      renderPromoBand();
      setInterval(tickPromo, 1000);
      A.cartPanel && A.cartPanel.init();
      const num = S.whatsappNumber();
      const pretty = num.length === 12 ? `(${num.slice(2, 4)}) ${num.slice(4, 8)}-${num.slice(8)}` : num.length === 13 ? `(${num.slice(2, 4)}) ${num.slice(4, 9)}-${num.slice(9)}` : num;
      $('#f-wa').innerHTML = num ? `<a href="https://wa.me/${num}" target="_blank" rel="noopener">WhatsApp ${pretty}</a>` : '<span class="pending">WhatsApp: número pendente</span>';
      render();
    } catch (err) {
      console.error(err);
      showError();
    }
  }

  paintIcons();
  paintLogo();
  A.theme && A.theme.sync();
  attachSearch($('#hq'), $('#hq-list'));
  attachSearch($('#mq'), $('#mq-list'), { always: true });
  boot();
})();
