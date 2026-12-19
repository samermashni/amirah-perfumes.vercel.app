/* ============================================================
   Carrinho lateral — primeira versão (módulo independente)
   ------------------------------------------------------------
   • Computador (≥ 1280 px): aba lateral fixa à direita, ABERTA por
     padrão sempre que houver perfumes. Pode ser fechada; a escolha
     fica salva e uma lingueta "Carrinho" permite reabrir.
   • Celular e tablet: barra compacta acima do menu inferior, que
     abre a gaveta completa.
   Para mudar o design depois, basta trocar este arquivo e
   css/cart-panel.css — o restante do site só chama:
     Amirah.cartPanel.init() · sync() · open() · toggle() · isDocked()
   ============================================================ */
(function () {
  const A = window.Amirah;
  const KEY = 'cartPanel';            // 'open' | 'closed'
  const DOCK_MIN = 1280;
  let els = null, barDismissed = false, lastCount = 0;

  const $ = (s, r = document) => r.querySelector(s);
  const esc = (s) => A.esc(s);
  const icon = (n) => A.art.icon(n);
  const hidden = () => document.body.classList.contains('immersive') || /^#selecao/.test(location.hash);
  const userClosed = () => A.storage.get(KEY, 'open') === 'closed';

  function lines() { return A.site ? A.site.selectionLines().filter((l) => l.product) : []; }

  function build() {
    const panel = document.createElement('aside');
    panel.className = 'cpanel';
    panel.id = 'cpanel';
    panel.setAttribute('aria-label', 'Carrinho');
    panel.innerHTML = `
      <div class="cp-head"><div><h2>Carrinho</h2><small data-cp-sub></small></div>
        <button class="icon-btn" type="button" data-cp-close aria-label="Fechar carrinho">${icon('close')}</button></div>
      <div class="cp-list" data-cp-list></div>
      <div class="cp-foot" data-cp-foot></div>`;
    const tab = document.createElement('button');
    tab.type = 'button';
    tab.className = 'cpanel-tab';
    tab.setAttribute('aria-label', 'Abrir carrinho');
    const bar = document.createElement('div');
    bar.className = 'cbar';
    bar.setAttribute('role', 'region');
    bar.setAttribute('aria-label', 'Resumo do carrinho');
    document.body.append(panel, tab, bar);
    panel.addEventListener('click', (e) => { if (e.target.closest('[data-cp-close]')) close(); });
    tab.addEventListener('click', open);
    bar.addEventListener('click', (e) => {
      if (e.target.closest('[data-cb-close]')) { barDismissed = true; sync(); return; }
      if (e.target.closest('[data-cb-open]')) A.site.openDrawer();
    });
    return { panel, tab, bar };
  }

  function itemRow({ code, qty, product: p }) {
    return `<div class="cp-item${p.active ? '' : ' off'}">
      <a href="#perfume-${p.id}" class="cp-thumb" aria-label="${esc(p.name)}">${A.art.media(p, { variant: 'detail', label: false })}</a>
      <div class="cp-info">
        <a href="#perfume-${p.id}" class="cp-name">${esc(p.name)}</a>
        <span class="code">${p.code}</span>
        ${(() => { const pr = A.store.pricing(p); return pr ? `<span class="cp-price">${pr.pct ? `<s>${A.site.money(pr.ref)}</s> ` : ''}${A.site.money(pr.final)}</span>` : ''; })()}
        ${p.active ? '' : '<small class="cp-off">Indisponível no momento</small>'}
        <div class="cp-row">
          <div class="stepper cp-step" role="group" aria-label="Quantidade de ${esc(p.name)}">
            <button type="button" data-set="${code}" data-d="-1" aria-label="Diminuir">${icon('minus')}</button>
            <output>${qty}</output>
            <button type="button" data-set="${code}" data-d="1" aria-label="Aumentar">${icon('plus')}</button>
          </div>
          <button class="cp-rm" type="button" data-rm="${code}" aria-label="Remover ${esc(p.name)}">${icon('trash')}</button>
        </div>
      </div>
    </div>`;
  }

  function sync() {
    if (!els || !A.site) return;
    const list = lines();
    const units = A.selection.count();
    const docked = isDocked();
    const showPanel = docked && list.length > 0 && !userClosed() && !hidden();

    // Aba lateral (computador)
    els.panel.classList.toggle('open', showPanel);
    els.panel.setAttribute('aria-hidden', String(!showPanel));
    document.body.classList.toggle('cart-docked', showPanel);
    if (showPanel || (docked && list.length)) {
      $('[data-cp-sub]', els.panel).textContent = `${A.site.plural(units, 'unidade', 'unidades')} · ${A.site.plural(list.length, 'perfume', 'perfumes')}`;
      $('[data-cp-list]', els.panel).innerHTML = list.map(itemRow).join('');
      $('[data-cp-foot]', els.panel).innerHTML = `${A.site.waCartLink('Finalizar pelo WhatsApp')}
        <a class="btn btn-line btn-sm" href="#selecao">Ver carrinho completo</a>
        <p>Sem pagamento pelo site: finalize pelo WhatsApp.</p>`;
    }

    // Lingueta para reabrir
    const showTab = docked && list.length > 0 && userClosed() && !hidden();
    els.tab.classList.toggle('show', showTab);
    els.tab.innerHTML = `${icon('bag')}<span>Carrinho</span><b>${units}</b>`;

    // Barra compacta (celular / tablet)
    if (units > lastCount) barDismissed = false;   // novo item: mostra de novo
    lastCount = units;
    const showBar = !docked && list.length > 0 && !barDismissed && !hidden();
    els.bar.classList.toggle('show', showBar);
    document.body.classList.toggle('has-cbar', showBar);
    if (showBar) {
      els.bar.innerHTML = `
        <button class="cb-main" type="button" data-cb-open aria-label="Abrir carrinho">
          <span class="cb-thumbs">${list.slice(0, 3).map((l) => `<span>${A.art.media(l.product, { variant: 'detail', label: false })}</span>`).join('')}</span>
          <span class="cb-txt"><b>${A.site.plural(units, 'item', 'itens')} no carrinho</b><small>Toque para ver</small></span>
        </button>
        ${A.site.waCartLink('Finalizar', 'btn btn-wa cb-wa')}
        <button class="icon-btn cb-x" type="button" data-cb-close aria-label="Esconder resumo">${icon('close')}</button>`;
    }
  }

  function isDocked() { return window.innerWidth >= DOCK_MIN && !document.body.classList.contains('immersive'); }
  function open() { A.storage.set(KEY, 'open'); sync(); }
  function close() { A.storage.set(KEY, 'closed'); sync(); }
  function toggle() { userClosed() || !els.panel.classList.contains('open') ? open() : close(); }

  A.cartPanel = {
    init() {
      if (els) return sync();
      els = build();
      A.selection.onChange(sync);
      let t;
      window.addEventListener('resize', () => { clearTimeout(t); t = setTimeout(sync, 120); });
      sync();
    },
    sync, open, close, toggle, isDocked
  };
})();
