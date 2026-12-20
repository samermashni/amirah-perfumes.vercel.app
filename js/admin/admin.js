/* ============================================================
   AMIRAH — Painel administrativo
   Rotas: #painel  #perfumes  #perfumes-<filtro>  #precos
          #videos  #duvidas  #ajustes
   Prévia sem login: o acesso com usuário e senha será feito
   pelo Supabase Auth na integração (nenhuma senha no código).
   ============================================================ */
(function () {
  'use strict';
  const A = window.Amirah, S = A.store, PR = A.prices, art = A.art, esc = A.esc, icon = art.icon;
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const main = $('#a-main');
  const state = { filter: 'todos', q: '', bulk: false, picked: new Set(), priceFilter: 'todos', priceQ: '', scope: 'todos', pricePicked: new Set(), histOpen: new Set() };
  const fmtDate = (iso) => { try { return new Date(iso).toLocaleString('pt-BR', { day: '2-digit', month: '2-digit', year: 'numeric', hour: '2-digit', minute: '2-digit' }); } catch (e) { return iso; } };
  const pad = (n) => String(n).padStart(2, '0');

  const NAV = [
    ['painel', 'Painel', 'home'], ['perfumes', 'Perfumes', 'grid'], ['precos', 'Preços', 'tag'], ['promocoes', 'Promoções', 'star'],
    ['videos', 'Vídeos', 'video'], ['duvidas', 'Dúvidas', 'help'], ['ajustes', 'Ajustes', 'settings']
  ];
  const FILTERS = {
    todos: ['Todos', () => true],
    ativos: ['Ativos', (p) => p.active],
    'sem-estoque': ['Sem estoque', (p) => p.availability === 'esgotado'],
    'sem-preco': ['Sem preço', (p) => !PR.has(p.code)],
    destaques: ['Destaques', (p) => p.featured],
    'mais-vendidos': ['Mais vendidos', (p) => p.bestseller > 0],
    'com-video': ['Com vídeo', (p) => !!p.video],
    revisar: ['A revisar', (p) => (p.review || []).length > 0],
    'foto-pendente': ['Foto pendente', (p) => !(p.images || []).length || p.imageStatus === 'provisoria' || p.imageStatus === 'variante']
  };

  /* ---------- Utilidades ---------- */
  function toast(msg, action) {
    const t = document.createElement('div');
    t.className = 'toast';
    t.innerHTML = `<span>${esc(msg)}</span>${action ? `<button class="btn" type="button">${esc(action.label)}</button>` : ''}`;
    if (action) t.querySelector('button').onclick = () => { action.run(); t.remove(); };
    $('#toasts').append(t);
    setTimeout(() => t.remove(), 3200);
  }
  function confirmDialog({ title, text, ok = 'Confirmar', danger = false, body = '' }) {
    return new Promise((resolve) => {
      const back = document.createElement('div');
      back.className = 'dialog-back';
      back.innerHTML = `<div class="dialog" role="alertdialog" aria-modal="true" aria-labelledby="cd-t"><h3 id="cd-t">${esc(title)}</h3>${text ? `<p>${esc(text)}</p>` : ''}${body}<div class="row"><button class="btn btn-line" type="button" data-r="0">Cancelar</button><button class="btn btn-dark" type="button" data-r="1" ${danger ? 'style="background:var(--danger)"' : ''}>${esc(ok)}</button></div></div>`;
      const done = (v) => { back.remove(); document.removeEventListener('keydown', onKey); resolve(v ? back : null); };
      const onKey = (e) => { if (e.key === 'Escape') done(false); };
      back.addEventListener('click', (e) => { const b = e.target.closest('[data-r]'); if (b) done(b.dataset.r === '1'); else if (e.target === back) done(false); });
      document.addEventListener('keydown', onKey);
      document.body.append(back);
      $('[data-r="1"]', back).focus();
      // devolve o nó para quem precisar ler campos antes de remover
      back._read = () => back;
    });
  }
  const sw = (id, checked, label, attrs = '') => `<label class="switch" title="${esc(label)}"><input type="checkbox" role="switch" ${id ? `id="${id}"` : ''} ${checked ? 'checked' : ''} aria-label="${esc(label)}" ${attrs}><span></span></label>`;
  const counts = () => {
    const all = S.products({ includeInactive: true });
    return {
      total: all.length,
      ativos: all.filter((p) => p.active).length,
      semEstoque: all.filter((p) => p.availability === 'esgotado').length,
      semPreco: all.filter((p) => !PR.has(p.code)).length,
      destaques: all.filter((p) => p.featured).length,
      video: all.filter((p) => p.video).length,
      faq: S.faq({ includeInactive: true }).length
    };
  };
  const demoBar = (text) => `<div class="demo-bar">${icon('help')}<span>${text}</span></div>`;

  /* ======================================================
     PAINEL (resumo)
     ====================================================== */
  function viewDashboard() {
    const c = counts();
    const best = S.bestsellers();
    const noPrice = S.products({ includeInactive: true }).filter((p) => !PR.has(p.code)).slice(0, 5);
    main.innerHTML = `
      <div class="a-head"><div><h2>Olá, Zei</h2><p>Resumo do catálogo da Amirah.</p></div></div>
      ${demoBar('Catálogo e preços carregados da tabela comercial. Nesta prévia, as alterações ficam salvas neste navegador e aparecem no site na hora. O acesso com login e o salvamento no banco de dados entram na integração com o Supabase.')}
      <div class="tiles">
        <a class="tile lead" href="#perfumes"><b>${c.total}</b><span>Perfumes no total</span></a>
        <a class="tile" href="#perfumes-ativos"><b>${c.ativos}</b><span>${icon('eye')}Ativos no site</span></a>
        <a class="tile" href="#perfumes-sem-estoque"><b>${c.semEstoque}</b><span>Sem estoque</span></a>
        <a class="tile ${c.semPreco ? 'alert' : ''}" href="#perfumes-sem-preco"><b>${c.semPreco}</b><span>${icon('tag')}Sem preço</span></a>
        <a class="tile" href="#perfumes-destaques"><b>${c.destaques}</b><span>${icon('star')}Em destaque</span></a>
        <a class="tile" href="#perfumes-com-video"><b>${c.video}</b><span>${icon('video')}Com vídeo</span></a>
        <a class="tile" href="#duvidas"><b>${c.faq}</b><span>${icon('help')}Dúvidas cadastradas</span></a>
        ${(() => { const pr = S.featuredPromotion(); return `<a class="tile ${pr ? 'promo-on' : ''}" href="#promocoes"><b>${pr ? pr.percent + '%' : '—'}</b><span>${icon('star')}${pr ? esc(pr.name) : 'Nenhuma promoção ativa'}</span></a>`; })()}
      </div>
      ${(() => { const pend = S.products({ includeInactive: true }).filter((p) => (p.review || []).length).length; return pend ? `<a class="box review-box" href="#perfumes-revisar"><div class="box-head" style="margin:0"><div><h3>${pend} perfumes com pendências</h3><p>Itens da tabela com informação a confirmar (marca, grafia, categoria). Toque para revisar.</p></div>${icon('arrow')}</div></a>` : ''; })()}
      <div class="box">
        <div class="box-head"><div><h3>Mais vendidos</h3><p>Os três perfumes exibidos no início do site.</p></div><button class="btn btn-line btn-sm" type="button" id="edit-best">${icon('edit')} Alterar</button></div>
        <div class="best-slots">${[0, 1, 2].map((i) => { const p = best[i]; return `<div class="slot"><b>${i + 1}</b>${p ? art.media(p, { variant: 'detail', label: false }) : '<span class="art"></span>'}<div>${p ? `<strong>${esc(p.name)}</strong><small>${p.code} · ${esc(p.brand)}</small>` : '<small>Vazio</small>'}</div></div>`; }).join('')}</div>
      </div>
      <div class="box">
        <div class="box-head"><div><h3>Precisa de atenção</h3><p>Perfumes sem preço interno cadastrado.</p></div><a class="btn btn-line btn-sm" href="#precos">Ir para preços</a></div>
        ${noPrice.length ? `<div>${noPrice.map((p) => `<div class="slot" style="padding:6px 0"><span>${icon('tag')}</span>${art.media(p, { variant: 'detail', label: false })}<div><strong>${esc(p.name)}</strong><small>${p.code}</small></div></div>`).join('')}</div>` : '<p class="a-empty">Todos os perfumes têm preço. 👌</p>'.replace(' 👌', '')}
      </div>`;
    $('#edit-best').addEventListener('click', editBestsellers);
  }

  async function editBestsellers() {
    const all = S.products();
    const cur = S.bestsellers().map((p) => p.code);
    const opt = (sel) => `<option value="">— vazio —</option>${all.map((p) => `<option value="${p.code}" ${p.code === sel ? 'selected' : ''}>${p.code} · ${esc(p.name)}</option>`).join('')}`;
    const back = await confirmDialog({
      title: 'Mais vendidos', ok: 'Salvar',
      body: `<div style="display:grid;gap:10px">${[0, 1, 2].map((i) => `<label class="field"><span>Posição ${i + 1}</span><select class="input" data-best="${i}">${opt(cur[i])}</select></label>`).join('')}<p class="hint">Somente perfumes ativos aparecem na lista.</p></div>`
    });
    if (!back) return;
    const codes = [...new Set($$('[data-best]', back).map((s) => s.value).filter(Boolean))];
    const rest = S.bestsellerCodes().slice(3).filter((c) => !codes.includes(c));
    S.setBestsellers([...codes, ...rest]);
    toast('Mais vendidos atualizados');
    route();
  }

  /* ======================================================
     PERFUMES
     ====================================================== */
  function viewProducts(filter) {
    if (filter === 'desativados') filter = 'sem-estoque';
    if (filter && FILTERS[filter]) state.filter = filter;
    const all = S.products({ includeInactive: true });
    main.innerHTML = `
      <div class="a-head"><div><h2>Perfumes</h2><p>${all.length} cadastrados · toque em um perfume para editar.</p></div>
        <div style="display:flex;gap:8px"><button class="btn btn-line btn-sm" type="button" id="bulk-toggle">${state.bulk ? 'Cancelar' : 'Selecionar'}</button><button class="btn btn-dark btn-sm" type="button" id="new-p">${icon('plus')} Novo</button></div></div>
      <div class="a-tools">
        <div class="row"><div class="a-search">${icon('search')}<label class="sr" for="pq">Pesquisar perfumes</label><input class="input" id="pq" type="search" placeholder="Nome ou código" value="${esc(state.q)}" autocomplete="off"></div></div>
        <div class="a-chips scroll" role="group" aria-label="Filtrar">${Object.entries(FILTERS).map(([k, [l, fn]]) => `<button class="chip" type="button" data-f="${k}" aria-pressed="${state.filter === k}">${l} <span class="n">${all.filter(fn).length}</span></button>`).join('')}</div>
      </div>
      <div id="plist"></div>`;
    $('#pq').addEventListener('input', (e) => { state.q = e.target.value; renderList(); });
    $$('[data-f]').forEach((b) => b.addEventListener('click', () => { state.filter = b.dataset.f; history.replaceState(null, '', '#perfumes' + (b.dataset.f === 'todos' ? '' : '-' + b.dataset.f)); $$('[data-f]').forEach((x) => x.setAttribute('aria-pressed', x === b)); renderList(); }));
    $('#bulk-toggle').addEventListener('click', () => { state.bulk = !state.bulk; state.picked.clear(); viewProducts(); });
    $('#new-p').addEventListener('click', () => openEditor(null));
    renderList();
  }

  function renderList() {
    const box = $('#plist');
    const mode = state.filter === 'destaques' ? 'feat' : state.filter === 'mais-vendidos' ? 'best' : state.filter === 'sem-estoque' ? 'stock' : '';
    let list = S.products({ includeInactive: true });
    if (mode === 'feat') list = list.filter((p) => p.featured).concat(list.filter((p) => !p.featured));
    else if (mode === 'best') list = list.filter((p) => p.bestseller > 0).sort((a, b) => a.bestseller - b.bestseller).concat(list.filter((p) => !(p.bestseller > 0)));
    else list = list.filter(FILTERS[state.filter][1]);
    refreshChips();
    if (state.q.trim()) list = A.search.search(state.q, list, { limit: 999 }).results.map((r) => r.product);
    box.className = state.bulk ? 'bulk' : '';
    box.innerHTML = list.length ? `<div class="plist">${list.map((p) => `
      <div class="prow ${p.active ? '' : 'off'} ${state.bulk ? 'has-check' : ''}" data-code="${p.code}">
        ${state.bulk ? `<input class="pcheck" type="checkbox" data-pick="${p.code}" ${state.picked.has(p.code) ? 'checked' : ''} aria-label="Selecionar ${esc(p.name)}">` : ''}
        ${art.media(p, { variant: 'detail', label: false })}
        <button class="p-main" type="button" data-edit="${p.code}">
          <span class="p-name">${esc(p.name)}</span>
          <span class="p-sub"><span class="code">${p.code}</span>${esc(p.brand)}
            ${p.featured ? `<span class="pill gold">${icon('star')}Destaque</span>` : ''}
            ${p.bestseller ? `<span class="pill gold">${icon('star')}Mais vendido</span>` : ''}
            ${p.availability === 'esgotado' ? '<span class="pill warn">Sem estoque</span>' : ''}
            ${p.video ? `<span class="pill">${icon('video')}Vídeo</span>` : ''}
            ${PR.has(p.code) ? '' : '<span class="pill warn">Sem preço</span>'}
            ${p.active ? '' : '<span class="pill">Desativado</span>'}
            ${p.imageStatus === 'provisoria' ? `<span class="pill warn">${icon('image')}Foto provisória</span>` : p.imageStatus === 'variante' ? `<span class="pill warn">${icon('image')}Foto a confirmar</span>` : !(p.images || []).length ? `<span class="pill">${icon('image')}Sem foto</span>` : ''}
            ${(p.review || []).length ? '<span class="pill warn">Revisar</span>' : ''}
          </span>
        </button>
        ${mode === 'feat' ? `<span class="row-sw"><small>Destaque</small>${sw('', p.featured, (p.featured ? 'Tirar dos destaques: ' : 'Colocar em destaque: ') + p.name, `data-featsw="${p.code}"`)}</span>`
          : mode === 'best' ? `<span class="row-sw"><small>Mais vendido</small>${sw('', p.bestseller > 0, (p.bestseller ? 'Tirar dos mais vendidos: ' : 'Marcar como mais vendido: ') + p.name, `data-bestsw="${p.code}"`)}</span>`
          : mode === 'stock' ? `<button class="btn btn-line btn-sm" type="button" data-restock="${p.code}">Voltou ao estoque</button>`
          : sw('', p.active, (p.active ? 'Desativar ' : 'Ativar ') + p.name, `data-active="${p.code}"`)}
      </div>`).join('')}${mode === 'feat' || mode === 'best' ? '' : ''}</div>`
      : `<div class="plist"><p class="a-empty">Nenhum perfume neste filtro.</p></div>`;
    renderBulkBar();
  }

  function refreshChips() {
    const all = S.products({ includeInactive: true });
    $$('[data-f]').forEach((b) => { const n = b.querySelector('.n'); if (n && FILTERS[b.dataset.f]) n.textContent = all.filter(FILTERS[b.dataset.f][1]).length; });
  }

  function renderBulkBar() {
    $('.bulkbar')?.remove();
    document.body.classList.toggle('has-bulk', state.bulk);
    if (!state.bulk) return;
    const n = state.picked.size;
    const bar = document.createElement('div');
    bar.className = 'bulkbar';
    bar.innerHTML = `<span>${n} selecionado${n === 1 ? '' : 's'}</span>
      <button class="btn" type="button" data-bulk="all">Todos</button>
      <button class="btn" type="button" data-bulk="on" ${n ? '' : 'disabled'}>Ativar</button>
      <button class="btn" type="button" data-bulk="feat" ${n ? '' : 'disabled'}>Destacar</button>
      <button class="btn primary" type="button" data-bulk="off" ${n ? '' : 'disabled'}>Desativar</button>`;
    document.body.append(bar);
  }

  /* ---------- Editor de perfume ---------- */
  function openEditor(code) {
    const isNew = !code;
    const base = isNew
      ? { code: S.nextCode(), brand: '', name: '', gender: 'feminino', type: 'perfume', promoExcluded: false, price: null, refPrice: null, review: [], family: null, concentration: null, short: '', description: '', notes: null, availability: 'disponivel', images: [], video: null, art: { shape: 'tall', glass: '#e8d7c8', liquid: '#dcc1a8', cap: 'gold', tone: '#f1e7de' }, aliases: [], active: false, featured: false, bestseller: 0, explore: false }
      : JSON.parse(JSON.stringify(S.product(code)));
    const p = base;
    let images = (p.images || []).slice();
    const price = PR.get(p.code);
    const notes = p.notes || { top: [], heart: [], base: [] };
    const opts = (obj, cur, empty) => `${empty ? `<option value="">${empty}</option>` : ''}${Object.entries(obj).map(([k, v]) => `<option value="${k}" ${k === cur ? 'selected' : ''}>${esc(v)}</option>`).join('')}`;

    const back = document.createElement('div'); back.className = 'sheet-back';
    const sheet = document.createElement('section');
    sheet.className = 'sheet'; sheet.setAttribute('role', 'dialog'); sheet.setAttribute('aria-modal', 'true'); sheet.setAttribute('aria-labelledby', 'ed-t');
    sheet.innerHTML = `
      <div class="sheet-head"><h3 id="ed-t">${isNew ? 'Novo perfume' : esc(p.name)}</h3><button class="icon-btn" type="button" data-x aria-label="Fechar">${icon('close')}</button></div>
      <form class="sheet-body" id="ed-form" novalidate>
        <div class="fs">
          <h4>${icon('eye')}Exibição no site</h4>
          <div class="toggle-row"><div><b>Ativo</b><small>Desativado some do site, mas continua salvo.</small></div>${sw('e-active', p.active, 'Ativo no site')}</div>
          <div class="toggle-row"><div><b>Em destaque</b><small>Aparece em “Perfumes em destaque”.</small></div>${sw('e-feat', p.featured, 'Em destaque')}</div>
          <div class="toggle-row"><div><b>Mostrar no Explorar</b><small>Entra na aba estilo reels.</small></div>${sw('e-explore', p.explore, 'Mostrar no Explorar')}</div>
          <div class="toggle-row"><div><b>Participa de promoções</b><small>Desligado, o perfume fica fora das promoções gerais.</small></div>${sw('e-promo', !p.promoExcluded, 'Participa de promoções')}</div>
          <div class="toggle-row"><div><b>Mais vendido</b><small>Aparece em “Mais vendidos”. Independe de destaque e de estoque.</small></div>${sw('e-best', p.bestseller > 0, 'Mais vendido')}</div>
        </div>

        ${(p.review || []).length ? `<div class="fs review-fs"><h4>${icon('help')}Pendências para revisão</h4><ul>${p.review.map((r) => `<li>${esc(r)}</li>`).join('')}</ul><label class="toggle-row" style="justify-content:flex-start;gap:10px"><input type="checkbox" id="e-reviewed"> Já revisei este perfume</label></div>` : ''}
        <div class="fs">
          <h4>${icon('edit')}Informações</h4>
          <div class="two">
            <label class="field"><span>Código</span><input class="input" id="e-code" value="${esc(p.code)}" ${isNew ? '' : 'readonly'} autocapitalize="characters"></label>
            <label class="field"><span>Disponibilidade</span><select class="input" id="e-av">${opts(A.DEMO.availability, p.availability)}</select></label>
          </div>
          <label class="field"><span>Nome do perfume *</span><input class="input" id="e-name" value="${esc(p.name)}" required></label>
          <label class="field"><span>Marca</span><input class="input" id="e-brand" value="${esc(p.brand)}" placeholder="A confirmar"></label>
          <div class="two">
            <label class="field"><span>Categoria</span><select class="input" id="e-gender">${opts(A.DEMO.genders, p.gender)}</select></label>
            <label class="field"><span>Tipo</span><select class="input" id="e-type">${opts(A.DEMO.types, p.type || 'perfume')}</select></label>
            <label class="field"><span>Família olfativa</span><select class="input" id="e-family">${opts(A.DEMO.families, p.family, 'A confirmar')}</select></label>
          </div>
          <label class="field"><span>Concentração</span><select class="input" id="e-conc"><option value="">A confirmar</option>${['Eau de Parfum', 'Eau de Toilette', 'Extrait de Parfum', 'Óleo perfumado'].map((c) => `<option ${p.concentration === c ? 'selected' : ''}>${c}</option>`).join('')}</select></label>
          <label class="field"><span>Frase curta (cards e Explorar)</span><input class="input" id="e-short" value="${esc(p.short)}" maxlength="90"></label>
          <label class="field"><span>Descrição</span><textarea class="input" id="e-desc">${esc(p.description)}</textarea></label>
          <label class="field"><span>Outros nomes para a pesquisa</span><input class="input" id="e-alias" value="${esc((p.aliases || []).join(', '))}" placeholder="Ex.: kamrah, khamra"><small class="hint">Separe por vírgula. Ajuda quem digita o nome de outro jeito.</small></label>
          <p class="err" id="e-err" hidden></p>
        </div>

        <div class="fs">
          <h4>${icon('compass')}Notas olfativas</h4>
          <label class="field"><span>Saída</span><input class="input" id="e-top" value="${esc(notes.top.join(', '))}" placeholder="Separe por vírgula"></label>
          <label class="field"><span>Coração</span><input class="input" id="e-heart" value="${esc(notes.heart.join(', '))}"></label>
          <label class="field"><span>Fundo</span><input class="input" id="e-base" value="${esc(notes.base.join(', '))}"></label>
          <small class="hint">Deixe em branco se ainda não tiver as notas confirmadas.</small>
        </div>

        <div class="fs">
          <h4>${icon('image')}Fotos</h4>
          ${p.imageStatus === 'provisoria' ? '<p class="hint warn-hint">A foto atual é provisória (imagem genérica, sem o frasco). Substitua por uma foto real quando tiver.</p>' : ''}
          ${p.variantImage && !images.includes(p.variantImage) ? `<div class="variant-box" id="e-variant"><img src="${esc(p.variantImage)}" alt="Foto de outra versão"><div><b>Foto de outra versão disponível</b><small>${esc((p.review || []).find((r) => r.startsWith('A foto disponível')) || 'Confirme se é o mesmo perfume antes de usar.')}</small><button class="btn btn-line btn-sm" type="button" id="e-use-variant">Usar esta foto</button></div></div>` : ''}
          <div class="imgs" id="e-imgs"></div>
          <div class="add-row"><label class="sr" for="e-url">Link da foto</label><input class="input" id="e-url" type="url" placeholder="Colar link da foto (https://…)"><button class="btn btn-line btn-sm" type="button" id="e-addurl">Adicionar</button></div>
          <div class="up-row"><button class="btn btn-dark btn-sm" type="button" id="e-upload">${icon('upload')} Enviar imagem</button><input type="file" id="e-file" accept="${A.media.accept}" multiple hidden aria-label="Escolher imagens do computador"><small class="hint">JPG, JPEG, PNG ou WebP. A imagem é otimizada automaticamente antes de salvar.</small></div>
          <small class="hint">A primeira foto é a principal. Sem fotos, o site mostra a ilustração do frasco. ${A.media.remote() ? 'As imagens enviadas ficam no armazenamento on-line da loja.' : 'Por enquanto as imagens enviadas ficam salvas neste navegador.'}</small>
        </div>

        <div class="fs">
          <h4>${icon('video')}Vídeo demonstrativo</h4>
          <label class="field"><span>Link do vídeo (MP4, vertical 9:16)</span><input class="input" id="e-video" type="url" value="${esc(p.video || '')}" placeholder="https://…/video.mp4"></label>
          <small class="hint">Usado na página do perfume e no Explorar.</small>
        </div>

        <div class="fs">
          <h4>${icon('tag')}Preço</h4>
          <div class="price-field"><span class="cur">R$</span><label class="sr" for="e-price">Preço</label><input class="input" id="e-price" inputmode="decimal" value="${price != null ? price.toFixed(2).replace('.', ',') : ''}" placeholder="0,00"></div>
          ${p.refPrice > p.price ? `<div class="toggle-row"><div><b>Mostrar preço riscado</b><small>No site: De ${PR.format(p.refPrice)} por ${PR.format(p.price)}. Desligue para mostrar só o preço atual.</small></div>${sw('e-ref', true, 'Mostrar preço riscado')}</div>` : ''}
          <span class="lock">${icon('eye')}Aparece no site. Aumento muda o preço sem nenhum aviso; redução aparece como “De / Por”. O WhatsApp nunca leva preços. Toda alteração fica no histórico.</span>
        </div>
      </form>
      <div class="sheet-foot"><button class="btn btn-line" type="button" data-x>Cancelar</button><button class="btn btn-dark" type="submit" form="ed-form">${isNew ? 'Criar perfume' : 'Salvar alterações'}</button></div>`;

    document.body.append(back, sheet);
    document.body.style.overflow = 'hidden';
    const close = () => { back.remove(); sheet.remove(); document.body.style.overflow = ''; document.removeEventListener('keydown', onKey); };
    const onKey = (e) => { if (e.key === 'Escape') close(); };
    document.addEventListener('keydown', onKey);
    back.addEventListener('click', close);
    $$('[data-x]', sheet).forEach((b) => b.addEventListener('click', close));
    setTimeout(() => $(isNew ? '#e-name' : '[data-x]', sheet).focus(), 50);

    const pending = new Map(); // índice → prévia local enquanto otimiza/envia
    const paintImgs = () => {
      $('#e-imgs', sheet).innerHTML = images.length
        ? images.map((src, i) => pending.has(i)
          ? `<figure class="busy"><img src="${esc(pending.get(i))}" alt="Prévia ${i + 1}"><figcaption>Otimizando…</figcaption></figure>`
          : `<figure><img src="${esc(src)}" alt="Foto ${i + 1}">${i === 0 ? '<figcaption>Principal</figcaption>' : ''}<div class="img-acts"><button class="icon-btn" type="button" data-repimg="${i}" aria-label="Substituir foto ${i + 1}" title="Substituir">${icon('upload')}</button><button class="icon-btn" type="button" data-rmimg="${i}" aria-label="Remover foto ${i + 1}" title="Remover">${icon('trash')}</button></div></figure>`).join('')
        : `<figure>${art.media(p)}<figcaption>Ilustração</figcaption></figure>`;
    };
    paintImgs();
    let imageStatus = p.imageStatus || ((p.images || []).length ? 'foto' : null);
    $('#e-use-variant', sheet)?.addEventListener('click', () => {
      images = [p.variantImage]; imageStatus = 'foto'; paintImgs();
      $('#e-variant', sheet).remove();
      toast('Foto da variante aplicada. Salve para confirmar.');
    });
    let replaceAt = null;
    const fileIn = $('#e-file', sheet);
    $('#e-imgs', sheet).addEventListener('click', (e) => {
      const b = e.target.closest('[data-rmimg]');
      if (b) { images.splice(Number(b.dataset.rmimg), 1); paintImgs(); return; }
      const r = e.target.closest('[data-repimg]');
      if (r) { replaceAt = Number(r.dataset.repimg); fileIn.multiple = false; fileIn.click(); }
    });
    $('#e-upload', sheet).addEventListener('click', () => { replaceAt = null; fileIn.multiple = true; fileIn.click(); });
    $('#e-addurl', sheet).addEventListener('click', () => {
      const u = $('#e-url', sheet).value.trim();
      if (!/^https?:\/\//i.test(u)) { toast('Cole um link começando com https://'); return; }
      images.push(u); imageStatus = 'foto'; $('#e-url', sheet).value = ''; paintImgs();
    });
    const saveBtn = () => $('[type=submit]', sheet);
    fileIn.addEventListener('change', async () => {
      const files = [...fileIn.files]; fileIn.value = '';
      if (!files.length) return;
      for (const f of files) {
        const bad = A.media.validate(f);
        if (bad) { toast(`${f.name}: ${bad}`); continue; }
        const at = replaceAt != null ? replaceAt : images.length;
        const old = images[at];
        const preview = URL.createObjectURL(f);
        if (replaceAt == null) images.push(preview);
        pending.set(at, preview); paintImgs();
        saveBtn().disabled = true;
        try {
          const up = await A.media.upload(f, $('#e-code', sheet).value || p.code, $('#e-name', sheet).value || p.name);
          images[at] = up.url; imageStatus = 'foto';
          toast(`Imagem ${replaceAt != null ? 'substituída' : 'adicionada'} e otimizada: ${A.media.kb(up.before)} → ${A.media.kb(up.after)}. Salve para confirmar.`);
        } catch (ex) {
          if (replaceAt == null) images.splice(at, 1); else images[at] = old;
          toast(ex.message || 'Não foi possível enviar a imagem.');
        } finally {
          pending.delete(at); URL.revokeObjectURL(preview); paintImgs();
          saveBtn().disabled = pending.size > 0;
        }
        if (replaceAt != null) break;
      }
      replaceAt = null;
    });

    $('#ed-form', sheet).addEventListener('submit', async (e) => {
      e.preventDefault();
      const v = (id) => $(id, sheet).value.trim();
      const list = (id) => v(id).split(',').map((x) => x.trim()).filter(Boolean);
      const err = $('#e-err', sheet);
      const newCode = v('#e-code').toUpperCase();
      let msg = '';
      if (!v('#e-name')) msg = 'Preencha o nome do perfume.';
      else if (isNew && !/^AM\d{3,}$/.test(newCode)) msg = 'O código deve seguir o padrão AM001.';
      else if (isNew && S.product(newCode)) msg = `O código ${newCode} já está em uso.`;
      const priceVal = PR.parse(v('#e-price'));
      if (!msg && Number.isNaN(priceVal)) msg = 'Preço inválido. Use o formato 189,90.';
      if (msg) { err.textContent = msg; err.hidden = false; err.scrollIntoView({ block: 'center', behavior: 'smooth' }); return; }

      const top = list('#e-top'), heart = list('#e-heart'), baseN = list('#e-base');
      const data = {
        ...p, code: newCode, name: v('#e-name'), brand: v('#e-brand'),
        gender: v('#e-gender'), family: v('#e-family') || null, concentration: v('#e-conc') || null,
        availability: v('#e-av'), short: v('#e-short'), description: v('#e-desc'),
        aliases: list('#e-alias'),
        notes: top.length || heart.length || baseN.length ? { top, heart, base: baseN } : null,
        images, video: v('#e-video') || null,
        active: $('#e-active', sheet).checked, featured: $('#e-feat', sheet).checked, explore: $('#e-explore', sheet).checked,
        type: v('#e-type') || 'perfume', promoExcluded: !$('#e-promo', sheet).checked,
        imageStatus: images.length ? (imageStatus === 'provisoria' && images.includes((p.images || [])[0]) ? 'provisoria' : imageStatus === 'variante' ? 'variante' : 'foto') : null,
        review: $('#e-reviewed', sheet)?.checked ? [] : (p.review || []).filter((r) => !(r.startsWith('Marca') && v('#e-brand')))
          .filter((r) => !(images.length && imageStatus === 'foto' && (r.startsWith('A foto disponível') || (r.startsWith('Foto provisória') && !images.includes((p.images || [])[0])))))
      };
      delete data._idx;
      const bestOn = $('#e-best', sheet).checked;
      const btn = $('[type=submit]', sheet);
      btn.disabled = true; btn.textContent = 'Salvando…';
      try {
        await S.saveProduct(data);
        PR.set(newCode, priceVal, 'Editado na ficha do perfume');
        if ($('#e-ref', sheet) && !$('#e-ref', sheet).checked) PR.clearReference(newCode);
        if (bestOn !== (p.bestseller > 0)) S.setBestseller(newCode, bestOn);
        close();
        toast(isNew ? 'Perfume criado' : 'Alterações salvas');
        route();
      } catch (ex) {
        console.error(ex);
        err.textContent = ex && ex.message === 'quota' ? 'Sem espaço para salvar neste navegador. Remova fotos enviadas de outros perfumes ou use links de imagem.' : 'Não foi possível salvar. Tente novamente.'; err.hidden = false;
        btn.disabled = false; btn.textContent = 'Salvar alterações';
      }
    });
  }

  /* ======================================================
     GERENCIAMENTO DE PREÇOS
     ====================================================== */
  const scopeList = () => {
    const all = S.products({ includeInactive: true });
    if (state.scope === 'feminino' || state.scope === 'masculino') return all.filter((p) => p.gender === state.scope);
    if (state.scope === 'selecionados') return all.filter((p) => state.pricePicked.has(p.code));
    return all;
  };
  const brl = (v) => (v == null ? '—' : PR.format(v));

  function viewPrices() {
    const all = S.products({ includeInactive: true });
    const missing = all.filter((p) => !PR.has(p.code)).length;
    const count = (k) => (k === 'todos' ? all.length : k === 'selecionados' ? state.pricePicked.size : all.filter((p) => p.gender === k).length);
    const promo = S.featuredPromotion();
    main.innerHTML = `
      <div class="a-head"><div><h2>Gerenciamento de preços</h2><p>Altere muitos preços de uma vez, com prévia e histórico.</p></div></div>
      <div class="demo-bar">${icon('eye')}<span>Os preços aparecem no site. <b>Aumentos</b> mudam o preço sem nenhum aviso ao cliente. <b>Reduções</b> aparecem como “De / Por” e somam com a promoção geral. A mensagem do WhatsApp nunca leva preços.</span></div>

      <div class="box">
        <div class="box-head"><div><h3>Aplicar em</h3><p>Escolha quais perfumes serão alterados.</p></div></div>
        <div class="seg" role="radiogroup" aria-label="Perfumes que serão alterados">
          ${[['todos', 'Todos'], ['feminino', 'Femininos'], ['masculino', 'Masculinos'], ['selecionados', 'Selecionados']].map(([k, l]) => `<button type="button" role="radio" aria-checked="${state.scope === k}" data-scope="${k}">${l} <span class="n">${count(k)}</span></button>`).join('')}
        </div>
        ${state.scope === 'selecionados' ? `<p class="hint" style="margin-top:10px">Marque os perfumes na lista abaixo. ${state.pricePicked.size ? `<button class="link" type="button" id="pick-none">Limpar seleção</button>` : ''}</p>` : ''}
        <div class="bulk-actions">
          <button class="btn btn-up" type="button" data-bulk-price="up">${icon('up')} Aumentar preços</button>
          <button class="btn btn-down" type="button" data-bulk-price="down">${icon('down')} Diminuir preços</button>
        </div>
      </div>

      <div class="a-tools" style="margin-top:18px">
        <div class="row"><div class="a-search">${icon('search')}<label class="sr" for="prq">Pesquisar</label><input class="input" id="prq" type="search" placeholder="Nome ou código" value="${esc(state.priceQ)}"></div></div>
        <div class="a-chips scroll"><button class="chip" type="button" data-pf="todos" aria-pressed="${state.priceFilter === 'todos'}">Todos <span class="n">${all.length}</span></button><button class="chip" type="button" data-pf="sem" aria-pressed="${state.priceFilter === 'sem'}">Sem preço <span class="n">${missing}</span></button><button class="chip" type="button" data-pf="feminino" aria-pressed="${state.priceFilter === 'feminino'}">Femininos</button><button class="chip" type="button" data-pf="masculino" aria-pressed="${state.priceFilter === 'masculino'}">Masculinos</button></div>
      </div>
      ${promo ? `<p class="hint" style="margin:-4px 0 10px">Promoção ativa: <b>${esc(promo.name)}</b> (${promo.percent}%). O valor “No site” já inclui a promoção; o preço salvo não muda.</p>` : ''}
      <div class="plist ${state.scope === 'selecionados' ? 'picking' : ''}" id="prlist"></div>

      <div class="box" style="margin-top:18px">
        <div class="box-head"><div><h3>Histórico de preços</h3><p>Cada alteração fica registrada com o preço anterior, o novo, o percentual e a data.</p></div></div>
        <div id="hist"></div>
      </div>`;

    const paint = () => {
      let list = S.products({ includeInactive: true });
      if (state.priceFilter === 'sem') list = list.filter((p) => !PR.has(p.code));
      if (state.priceFilter === 'feminino' || state.priceFilter === 'masculino') list = list.filter((p) => p.gender === state.priceFilter);
      if (state.priceQ.trim()) list = A.search.search(state.priceQ, list, { limit: 999 }).results.map((r) => r.product);
      $('#prlist').innerHTML = list.length ? list.map((p) => {
        const v = PR.get(p.code);
        const fp = PR.finalPrice(p.code);
        return `<div class="price-row">
          ${state.scope === 'selecionados' ? `<input class="pcheck" style="display:block" type="checkbox" data-ppick="${p.code}" ${state.pricePicked.has(p.code) ? 'checked' : ''} aria-label="Selecionar ${esc(p.name)}">` : ''}
          ${art.media(p, { variant: 'detail', label: false })}
          <div><span class="p-name">${esc(p.name)}</span><div class="p-sub"><span class="code">${p.code}</span>${esc(S.labels.gender(p.gender))}${p.active ? '' : '<span class="pill">Desativado</span>'}${PR.has(p.code) ? '' : '<span class="pill warn">Sem preço</span>'}${fp && fp.pct ? `<span class="pill ${fp.promo ? 'gold' : 'ok'}">No site: <s>${brl(fp.ref)}</s> ${brl(fp.final)} (−${fp.pct}%)</span>` : ''}</div></div>
          <div><div class="price-field"><span class="cur">R$</span><label class="sr" for="pr-${p.code}">Preço de ${esc(p.name)}</label><input class="input" id="pr-${p.code}" data-price="${p.code}" inputmode="decimal" placeholder="Sem preço" value="${v != null ? v.toFixed(2).replace('.', ',') : ''}"></div><span class="saved" data-saved="${p.code}"></span></div>
        </div>`;
      }).join('') : '<p class="a-empty">Nenhum perfume encontrado.</p>';
    };
    paint();
    paintHistory();

    $('#prq').addEventListener('input', (e) => { state.priceQ = e.target.value; paint(); });
    $$('[data-pf]').forEach((b) => b.addEventListener('click', () => { state.priceFilter = b.dataset.pf; viewPrices(); }));
    $$('[data-scope]').forEach((b) => b.addEventListener('click', () => { state.scope = b.dataset.scope; viewPrices(); }));
    $('#pick-none')?.addEventListener('click', () => { state.pricePicked.clear(); viewPrices(); });
    $$('[data-bulk-price]').forEach((b) => b.addEventListener('click', () => openBulkDialog(b.dataset.bulkPrice === 'up' ? 1 : -1)));
    const list = $('#prlist');
    list.addEventListener('change', (e) => {
      const pk = e.target.closest('[data-ppick]');
      if (pk) {
        pk.checked ? state.pricePicked.add(pk.dataset.ppick) : state.pricePicked.delete(pk.dataset.ppick);
        $('[data-scope="selecionados"] .n').textContent = state.pricePicked.size;
        return;
      }
      const inp = e.target.closest('[data-price]'); if (!inp) return;
      const val = PR.parse(inp.value);
      const label = $(`[data-saved="${inp.dataset.price}"]`);
      if (Number.isNaN(val)) { label.textContent = 'Valor inválido'; label.style.color = 'var(--danger)'; return; }
      const entry = PR.set(inp.dataset.price, val);
      inp.value = val != null ? val.toFixed(2).replace('.', ',') : '';
      label.style.color = ''; label.textContent = entry ? (val != null ? 'Salvo' : 'Removido') : '';
      setTimeout(() => { label.textContent = ''; }, 1800);
      if (entry) paintHistory();
    });
    list.addEventListener('keydown', (e) => { if (e.key === 'Enter' && e.target.matches('[data-price]')) e.target.blur(); });
  }

  function paintHistory() {
    const box = $('#hist'); if (!box) return;
    const hist = PR.history();
    const name = (c) => { const p = S.product(c); return p ? p.name : c; };
    box.innerHTML = hist.length ? `<div class="hist">${hist.slice(0, 40).map((h) => {
      const open = state.histOpen.has(h.id);
      const canUndo = ['aumento', 'reducao', 'manual'].includes(h.type) && !h.undoneAt;
      return `<div class="hrow">
        <div class="hmain">
          <span class="pill ${h.type === 'aumento' ? 'up' : h.type === 'reducao' ? 'ok' : h.type === 'desfazer' ? 'warn' : ''}">${esc(PR.typeLabel(h.type))}${h.percent ? ' ' + String(h.percent).replace('.', ',') + '%' : ''}</span>
          <div><b>${h.items.length} ${h.items.length === 1 ? 'perfume' : 'perfumes'}</b><small>${fmtDate(h.at)}${h.note ? ' · ' + esc(h.note) : ''}${h.undoneAt ? ' · desfeita em ' + fmtDate(h.undoneAt) : ''}</small></div>
          <div class="hacts">${canUndo ? `<button class="btn btn-line btn-sm" type="button" data-undo="${h.id}">Desfazer</button>` : ''}<button class="icon-btn" type="button" data-hopen="${h.id}" aria-expanded="${open}" aria-label="Ver detalhes">${icon(open ? 'up' : 'down')}</button></div>
        </div>
        ${open ? `<div class="hdetail">${h.items.map((it) => `<div><span>${esc(name(it.code))} <span class="code">${it.code}</span></span><span>${brl(it.before)} → <b>${brl(it.after)}</b></span></div>`).join('')}</div>` : ''}
      </div>`;
    }).join('')}</div>` : '<p class="a-empty">Nenhuma alteração ainda.</p>';
    box.onclick = async (e) => {
      const o = e.target.closest('[data-hopen]');
      if (o) { state.histOpen.has(o.dataset.hopen) ? state.histOpen.delete(o.dataset.hopen) : state.histOpen.add(o.dataset.hopen); paintHistory(); return; }
      const u = e.target.closest('[data-undo]');
      if (u) {
        const h = PR.history().find((x) => x.id === u.dataset.undo);
        const ok = await confirmDialog({ title: 'Desfazer esta alteração?', text: `Os ${h.items.length} preço(s) voltam ao valor anterior. Preços alterados depois disso não são mexidos.`, ok: 'Desfazer' });
        if (!ok) return;
        const r = PR.undo(h.id);
        toast(`${r.restored} preço(s) restaurado(s)${r.skipped ? ` · ${r.skipped} mantido(s) por terem mudado depois` : ''}`);
        viewPrices();
      }
    };
  }

  /* Janela de aumento/redução em massa: % → prévia → confirmação */
  function openBulkDialog(sign) {
    const targets = scopeList();
    const up = sign > 0;
    if (!targets.length) { toast(state.scope === 'selecionados' ? 'Marque ao menos um perfume na lista' : 'Nenhum perfume neste grupo'); return; }
    let pct = null;
    const scopeName = { todos: 'todos os perfumes', feminino: 'os perfumes femininos', masculino: 'os perfumes masculinos', selecionados: 'os perfumes selecionados' }[state.scope];
    const back = document.createElement('div');
    back.className = 'dialog-back';
    back.innerHTML = `<div class="dialog bulk-dialog ${up ? 'is-up' : 'is-down'}" role="dialog" aria-modal="true" aria-labelledby="bd-t">
      <h3 id="bd-t">${up ? 'Aumentar preços' : 'Diminuir preços'}</h3>
      <p>Aplicar em ${scopeName}. Escolha o percentual:</p>
      <div class="pct-row" role="radiogroup" aria-label="Percentual">${[5, 10, 15, 20].map((n) => `<button class="chip" type="button" role="radio" aria-checked="false" data-pct="${n}">${n}%</button>`).join('')}<button class="chip" type="button" role="radio" aria-checked="false" data-pct="custom">Outro</button></div>
      <label class="field" id="custom-wrap" hidden><span>Percentual personalizado</span><div class="price-field"><input class="input" id="custom-pct" inputmode="decimal" placeholder="Ex.: 7,5" style="padding-left:14px"><span class="cur" style="left:auto;right:14px">%</span></div></label>
      <div id="bd-preview"><p class="hint">Escolha um percentual para ver a prévia.</p></div>
      <label class="confirm-row" id="bd-confirm-row" hidden><input type="checkbox" id="bd-confirm"> <span id="bd-confirm-txt"></span></label>
      <div class="row"><button class="btn btn-line" type="button" data-bd="cancel">Cancelar</button><button class="btn ${up ? 'btn-up' : 'btn-down'}" type="button" data-bd="ok" disabled>Aplicar</button></div>
    </div>`;
    document.body.append(back);
    const close = () => { back.remove(); document.removeEventListener('keydown', onKey); };
    const onKey = (e) => { if (e.key === 'Escape') close(); };
    document.addEventListener('keydown', onKey);
    const okBtn = $('[data-bd="ok"]', back), conf = $('#bd-confirm', back);
    const refresh = () => {
      const box = $('#bd-preview', back);
      if (!(pct > 0)) { box.innerHTML = '<p class="hint">Escolha um percentual para ver a prévia.</p>'; $('#bd-confirm-row', back).hidden = true; okBtn.disabled = true; return; }
      const { items, skipped } = PR.preview(targets.map((p) => p.code), sign * pct);
      const nm = (c) => esc((S.product(c) || {}).name || c);
      box.innerHTML = `<div class="bd-sum"><b>${items.length}</b> ${items.length === 1 ? 'perfume será alterado' : 'perfumes serão alterados'} em <b>${up ? '+' : '−'}${String(pct).replace('.', ',')}%</b>${skipped.length ? ` · ${skipped.length} sem preço ficam de fora` : ''}</div>
        <div class="bd-table">${items.map((it) => `<div><span>${nm(it.code)} <span class="code">${it.code}</span></span><span>${brl(it.before)} → <b>${brl(it.after)}</b></span></div>`).join('')}</div>`;
      $('#bd-confirm-row', back).hidden = !items.length;
      $('#bd-confirm-txt', back).textContent = `Confirmo ${up ? 'o aumento' : 'a redução'} de ${items.length} ${items.length === 1 ? 'preço' : 'preços'}`;
      conf.checked = false; okBtn.disabled = true;
      okBtn.textContent = `Aplicar em ${items.length}`;
    };
    $$('[data-pct]', back).forEach((b) => b.addEventListener('click', () => {
      $$('[data-pct]', back).forEach((x) => x.setAttribute('aria-checked', x === b));
      const custom = b.dataset.pct === 'custom';
      $('#custom-wrap', back).hidden = !custom;
      if (custom) { pct = null; $('#custom-pct', back).focus(); } else pct = Number(b.dataset.pct);
      refresh();
    }));
    $('#custom-pct', back).addEventListener('input', (e) => {
      const n = PR.parse(e.target.value);
      pct = n > 0 && n <= (up ? 300 : 90) ? n : null;
      refresh();
    });
    conf.addEventListener('change', () => { okBtn.disabled = !conf.checked; });
    back.addEventListener('click', (e) => {
      if (e.target === back || e.target.closest('[data-bd="cancel"]')) { close(); return; }
      if (e.target.closest('[data-bd="ok"]') && conf.checked && pct > 0) {
        const entry = PR.applyBulk(targets.map((p) => p.code), sign * pct);
        close();
        if (entry) toast(`${entry.items.length} preços ${up ? 'aumentados' : 'reduzidos'} em ${String(pct).replace('.', ',')}%`, { label: 'Desfazer', run: () => { PR.undo(entry.id); toast('Alteração desfeita'); viewPrices(); } });
        viewPrices();
      }
    });
    $('[data-pct]', back).focus();
  }

  /* ======================================================
     PROMOÇÕES
     ====================================================== */
  let promoTimer = null;
  function countdownParts(ms) {
    const t = Math.max(0, Math.floor(ms / 1000));
    return { d: Math.floor(t / 86400), h: Math.floor((t % 86400) / 3600), m: Math.floor((t % 3600) / 60), s: t % 60 };
  }
  function viewPromos() {
    const list = S.promotions();
    const now = Date.now();
    const active = list.filter((p) => S.promoStatus(p, now) === 'ativa');
    const scheduled = list.filter((p) => S.promoStatus(p, now) === 'agendada');
    const past = list.filter((p) => ['encerrada', 'cancelada'].includes(S.promoStatus(p, now)));
    const eligible = S.products().filter((p) => !p.promoExcluded).length;
    const card = (pr) => {
      const st = S.promoStatus(pr, now);
      return `<div class="promo-card st-${st}">
        <div class="pc-top"><span class="pill ${st === 'ativa' ? 'ok' : st === 'agendada' ? 'gold' : ''}">${st[0].toUpperCase() + st.slice(1)}</span><span class="pc-pct">${pr.percent}% OFF</span></div>
        <h3>${esc(pr.name)}</h3>${pr.description ? `<p>${esc(pr.description)}</p>` : ''}
        <div class="pc-meta"><span>Início: ${fmtDate(pr.startAt)}</span><span>Fim: ${fmtDate(pr.endAt)}</span><span>${pr.scope === 'all' ? `Toda a loja (${eligible} perfumes elegíveis)` : `${(pr.products || []).length} perfumes`}</span>${pr.cancelledAt ? `<span>Cancelada em ${fmtDate(pr.cancelledAt)}</span>` : ''}</div>
        ${st === 'ativa' ? `<div class="pc-clock" data-end="${esc(pr.endAt)}"></div>` : ''}
        ${st === 'ativa' || st === 'agendada' ? `<div class="row"><button class="btn btn-line btn-sm" type="button" data-cancel-promo="${esc(pr.id)}">${st === 'ativa' ? 'Encerrar agora' : 'Cancelar'}</button></div>` : ''}
      </div>`;
    };
    main.innerHTML = `
      <div class="a-head"><div><h2>Promoções</h2><p>Descontos com prazo. O preço salvo nunca muda: a promoção só vale enquanto durar.</p></div><button class="btn btn-dark btn-sm" type="button" id="promo-new">${icon('plus')} Nova promoção</button></div>
      <div class="demo-bar">${icon('eye')}<span>Durante a promoção, o site mostra o nome, o percentual, o cronômetro e os preços “De / Por” já com o desconto. Se o perfume também teve redução de preço, os dois descontos se somam. Quando o prazo acaba, ela encerra sozinha e fica guardada no histórico.</span></div>
      <h4 class="a-sub">Ativa agora</h4>
      ${active.length ? active.map(card).join('') : '<div class="plist"><p class="a-empty">Nenhuma promoção ativa.</p></div>'}
      ${scheduled.length ? `<h4 class="a-sub">Agendadas</h4>${scheduled.map(card).join('')}` : ''}
      <h4 class="a-sub">Histórico</h4>
      ${past.length ? past.map(card).join('') : '<div class="plist"><p class="a-empty">Nenhuma promoção encerrada ainda.</p></div>'}`;
    $('#promo-new').addEventListener('click', openPromoForm);
    main.onclick = async (e) => {
      const c = e.target.closest('[data-cancel-promo]');
      if (!c) return;
      const ok = await confirmDialog({ title: 'Encerrar a promoção?', text: 'O desconto deixa de valer e o cronômetro some do site. A promoção fica no histórico.', ok: 'Encerrar', danger: true });
      if (ok) { S.cancelPromotion(c.dataset.cancelPromo); toast('Promoção encerrada'); viewPromos(); }
    };
    clearInterval(promoTimer);
    const tick = () => {
      if (!document.body.contains(main.querySelector('.pc-clock')) && !main.querySelector('.promo-card')) { clearInterval(promoTimer); return; }
      let ended = false;
      $$('.pc-clock', main).forEach((el) => {
        const ms = Date.parse(el.dataset.end) - Date.now();
        if (ms <= 0) { ended = true; return; }
        const t = countdownParts(ms);
        el.innerHTML = `Termina em <b>${pad(t.d)}d ${pad(t.h)}h ${pad(t.m)}m ${pad(t.s)}s</b>`;
      });
      const started = scheduled.some((p) => Date.parse(p.startAt) <= Date.now());
      if (ended || started) viewPromos();
    };
    tick();
    promoTimer = setInterval(tick, 1000);
  }

  function openPromoForm() {
    const now = new Date();
    const local = `${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(now.getDate())}T${pad(now.getHours())}:${pad(now.getMinutes())}`;
    const back = document.createElement('div'); back.className = 'sheet-back';
    const sheet = document.createElement('section');
    sheet.className = 'sheet'; sheet.setAttribute('role', 'dialog'); sheet.setAttribute('aria-modal', 'true'); sheet.setAttribute('aria-labelledby', 'pf-t');
    sheet.innerHTML = `
      <div class="sheet-head"><h3 id="pf-t">Nova promoção</h3><button class="icon-btn" type="button" data-x aria-label="Fechar">${icon('close')}</button></div>
      <form class="sheet-body" id="pf-form" novalidate>
        <div class="fs">
          <label class="field"><span>Nome da promoção *</span><input class="input" id="pf-name" placeholder="Ex.: Promoção especial" maxlength="60"></label>
          <label class="field"><span>Descrição (opcional)</span><textarea class="input" id="pf-desc" maxlength="200" placeholder="Aparece no painel"></textarea></label>
          <label class="field"><span>Desconto *</span><div class="price-field"><input class="input" id="pf-pct" inputmode="decimal" placeholder="20" style="padding-left:14px"><span class="cur" style="left:auto;right:14px">%</span></div></label>
        </div>
        <div class="fs">
          <label class="field"><span>Início (data e horário) *</span><input class="input" id="pf-start" type="datetime-local" value="${local}"></label>
          <label class="field"><span>Duração: <b id="pf-days-l">10 dias</b></span><input id="pf-days-r" type="range" min="1" max="365" value="10" class="range"><input class="input" id="pf-days" type="number" min="1" max="365" value="10" inputmode="numeric" aria-label="Duração em dias"></label>
          <p class="hint" id="pf-end"></p>
        </div>
        <div class="fs">
          <h4>${icon('grid')}Produtos participantes</h4>
          <label class="radio-row"><input type="radio" name="pf-scope" value="all" checked> <span><b>Toda a loja</b><small>Todos os perfumes ativos que participam de promoções.</small></span></label>
          <label class="radio-row is-off"><input type="radio" name="pf-scope" value="products" disabled> <span><b>Perfumes específicos</b><small>Em breve. O sistema já está preparado para esta opção.</small></span></label>
        </div>
        <p class="err" id="pf-err" hidden></p>
      </form>
      <div class="sheet-foot"><button class="btn btn-line" type="button" data-x>Cancelar</button><button class="btn btn-dark" type="submit" form="pf-form">Criar promoção</button></div>`;
    document.body.append(back, sheet);
    document.body.style.overflow = 'hidden';
    const close = () => { back.remove(); sheet.remove(); document.body.style.overflow = ''; document.removeEventListener('keydown', onKey); };
    const onKey = (e) => { if (e.key === 'Escape') close(); };
    document.addEventListener('keydown', onKey);
    back.addEventListener('click', close);
    $$('[data-x]', sheet).forEach((b) => b.addEventListener('click', close));
    const days = $('#pf-days', sheet), range = $('#pf-days-r', sheet);
    const endText = () => {
      const st = new Date($('#pf-start', sheet).value);
      const d = Math.min(365, Math.max(1, parseInt(days.value, 10) || 1));
      $('#pf-days-l', sheet).textContent = d === 1 ? '1 dia' : `${d} dias`;
      $('#pf-end', sheet).textContent = isNaN(st) ? '' : `Termina em ${fmtDate(new Date(st.getTime() + d * 86400000).toISOString())}.`;
    };
    range.addEventListener('input', () => { days.value = range.value; endText(); });
    days.addEventListener('input', () => { range.value = days.value; endText(); });
    $('#pf-start', sheet).addEventListener('input', endText);
    endText();
    setTimeout(() => $('#pf-name', sheet).focus(), 50);

    $('#pf-form', sheet).addEventListener('submit', async (e) => {
      e.preventDefault();
      const err = $('#pf-err', sheet);
      const name = $('#pf-name', sheet).value.trim();
      const pct = PR.parse($('#pf-pct', sheet).value);
      const st = new Date($('#pf-start', sheet).value);
      const d = parseInt(days.value, 10);
      let msg = '';
      if (!name) msg = 'Dê um nome para a promoção.';
      else if (!(pct >= 1 && pct <= 90)) msg = 'O desconto deve ficar entre 1% e 90%.';
      else if (isNaN(st)) msg = 'Informe a data e o horário de início.';
      else if (!(d >= 1 && d <= 365)) msg = 'A duração deve ficar entre 1 e 365 dias.';
      const startAt = isNaN(st) ? null : st.toISOString();
      const endAt = isNaN(st) ? null : new Date(st.getTime() + d * 86400000).toISOString();
      if (!msg) {
        const clash = S.promotions().find((p) => p.scope === 'all' && ['ativa', 'agendada'].includes(S.promoStatus(p)) && Date.parse(p.startAt) < Date.parse(endAt) && Date.parse(startAt) < Date.parse(p.endAt));
        if (clash) msg = `Já existe a promoção “${clash.name}” para toda a loja nesse período. Encerre-a ou escolha outras datas — assim os descontos não se acumulam.`;
      }
      if (msg) { err.textContent = msg; err.hidden = false; return; }
      const ok = await confirmDialog({ title: 'Criar promoção?', text: `${name}: ${String(pct).replace('.', ',')}% em toda a loja, de ${fmtDate(startAt)} até ${fmtDate(endAt)}.`, ok: 'Criar promoção' });
      if (!ok) return;
      S.savePromotion({ id: 'pr' + Date.now().toString(36), name, description: $('#pf-desc', sheet).value.trim(), percent: pct, startAt, endAt, scope: 'all', products: [], cancelledAt: null });
      close();
      toast('Promoção criada');
      viewPromos();
    });
  }

  /* ======================================================
     VÍDEOS & EXPLORAR
     ====================================================== */
  function viewVideos() {
    const order = S.explore();
    const all = S.products({ includeInactive: true });
    const outside = S.products().filter((p) => !p.explore);
    main.innerHTML = `
      <div class="a-head"><div><h2>Vídeos & Explorar</h2><p>Ordem da aba Explorar e vídeos de cada perfume.</p></div></div>
      <div class="box">
        <div class="box-head"><div><h3>Ordem do Explorar</h3><p>${order.length} perfumes · o primeiro aparece primeiro.</p></div></div>
        <div class="plist">${order.length ? order.map((p, i) => `<div class="orow"><b>${i + 1}</b>${art.media(p, { variant: 'detail', label: false })}<div><span class="p-name">${esc(p.name)}</span><div class="p-sub"><span class="code">${p.code}</span>${p.video ? `<span class="pill gold">${icon('video')}Com vídeo</span>` : '<span class="pill">Prévia animada</span>'}</div></div>
          <div class="acts"><button class="icon-btn" type="button" data-move="${p.code}" data-d="-1" aria-label="Subir" ${i === 0 ? 'disabled' : ''}>${icon('up')}</button><button class="icon-btn" type="button" data-move="${p.code}" data-d="1" aria-label="Descer" ${i === order.length - 1 ? 'disabled' : ''}>${icon('down')}</button><button class="icon-btn" type="button" data-unex="${p.code}" aria-label="Tirar do Explorar">${icon('close')}</button></div></div>`).join('') : '<p class="a-empty">Nenhum perfume no Explorar.</p>'}</div>
        ${outside.length ? `<div class="add-row" style="margin-top:12px"><label class="sr" for="ex-add">Adicionar ao Explorar</label><select class="input" id="ex-add">${outside.map((p) => `<option value="${p.code}">${p.code} · ${esc(p.name)}</option>`).join('')}</select><button class="btn btn-dark btn-sm" type="button" id="ex-add-btn">Adicionar</button></div>` : ''}
      </div>
      <div class="box">
        <div class="box-head"><div><h3>Vídeos dos perfumes</h3><p>Cadastre, troque ou remova o vídeo de cada perfume.</p></div></div>
        <div class="plist">${all.map((p) => `<div class="orow" style="grid-template-columns:44px minmax(0,1fr) auto">${art.media(p, { variant: 'detail', label: false })}<div><span class="p-name">${esc(p.name)}</span><div class="p-sub"><span class="code">${p.code}</span>${p.video ? `<span class="pill gold">${icon('video')}Vídeo cadastrado</span>` : '<span class="pill">Sem vídeo</span>'}</div></div><button class="btn btn-line btn-sm" type="button" data-vid="${p.code}">${p.video ? 'Editar' : 'Adicionar'}</button></div>`).join('')}</div>
      </div>`;

    main.onclick = async (e) => {
      const mv = e.target.closest('[data-move]');
      if (mv) {
        const codes = S.explore().map((p) => p.code), i = codes.indexOf(mv.dataset.move), j = i + Number(mv.dataset.d);
        [codes[i], codes[j]] = [codes[j], codes[i]];
        S.setExploreOrder(codes); viewVideos(); return;
      }
      const un = e.target.closest('[data-unex]');
      if (un) { S.setFlag([un.dataset.unex], 'explore', false); toast('Removido do Explorar', { label: 'Desfazer', run: () => { S.setFlag([un.dataset.unex], 'explore', true); viewVideos(); } }); viewVideos(); return; }
      if (e.target.closest('#ex-add-btn')) { S.setFlag([$('#ex-add').value], 'explore', true); toast('Adicionado ao Explorar'); viewVideos(); return; }
      const vb = e.target.closest('[data-vid]');
      if (vb) editVideo(vb.dataset.vid);
    };
  }

  async function editVideo(code) {
    const p = S.product(code);
    const back = await confirmDialog({
      title: `Vídeo — ${p.name}`, ok: 'Salvar',
      body: `<label class="field"><span>Link do vídeo (MP4, vertical 9:16)</span><input class="input" id="v-url" type="url" value="${esc(p.video || '')}" placeholder="https://…/video.mp4"></label>
        ${p.video ? `<div class="vid-prev"><video src="${esc(p.video)}" muted playsinline controls preload="metadata"></video></div><label class="toggle-row" style="justify-content:flex-start;gap:10px"><input type="checkbox" id="v-rm"> Remover vídeo</label>` : ''}
        <p class="hint">Na versão final, o vídeo poderá ser enviado direto do celular.</p>`
    });
    if (!back) return;
    const url = $('#v-url', back).value.trim();
    const rm = $('#v-rm', back)?.checked;
    if (url && !/^https?:\/\//i.test(url)) { toast('O link precisa começar com https://'); return; }
    await S.saveProduct({ code, video: rm ? null : (url || null) });
    toast(rm || !url ? 'Vídeo removido' : 'Vídeo salvo');
    viewVideos();
  }

  /* ======================================================
     DÚVIDAS FREQUENTES
     ====================================================== */
  function viewFaq() {
    const list = S.faq({ includeInactive: true });
    main.innerHTML = `
      <div class="a-head"><div><h2>Dúvidas frequentes</h2><p>${list.length} perguntas · ${list.filter((q) => q.active).length} visíveis no site.</p></div><button class="btn btn-dark btn-sm" type="button" id="faq-new">${icon('plus')} Nova pergunta</button></div>
      <div class="plist">${list.length ? list.map((q, i) => `<div class="qrow ${q.active ? '' : 'off'}"><b>${i + 1}</b>
        <button class="q" type="button" data-qedit="${esc(q.id)}">${esc(q.question)}<span class="p-sub" style="font-family:var(--sans)">${q.video ? `<span class="pill gold">${icon('video')}Vídeo</span>` : '<span class="pill">Vídeo em breve</span>'}${q.answer ? '<span class="pill">Texto</span>' : ''}</span></button>
        <div class="acts"><button class="icon-btn" type="button" data-qmove="${esc(q.id)}" data-d="-1" aria-label="Subir" ${i === 0 ? 'disabled' : ''}>${icon('up')}</button><button class="icon-btn" type="button" data-qmove="${esc(q.id)}" data-d="1" aria-label="Descer" ${i === list.length - 1 ? 'disabled' : ''}>${icon('down')}</button>${sw('', q.active, (q.active ? 'Ocultar ' : 'Mostrar ') + 'pergunta', `data-qactive="${esc(q.id)}"`)}</div></div>`).join('') : '<p class="a-empty">Nenhuma pergunta cadastrada.</p>'}</div>`;
    $('#faq-new').addEventListener('click', () => editFaq(null));
    main.onclick = (e) => {
      const ed = e.target.closest('[data-qedit]'); if (ed) { editFaq(ed.dataset.qedit); return; }
      const mv = e.target.closest('[data-qmove]'); if (mv) { S.moveFaq(mv.dataset.qmove, Number(mv.dataset.d)); viewFaq(); }
    };
  }

  async function editFaq(id) {
    const q = id ? S.faq({ includeInactive: true }).find((x) => x.id === id) : { id: 'q' + Date.now().toString(36), question: '', answer: '', video: null, icon: 'compass', active: true };
    const icons = { hourglass: 'Ampulheta', seal: 'Selo', drops: 'Gotas', compass: 'Bússola', sunmoon: 'Sol e lua', shade: 'Frasco', gift: 'Presente' };
    const back = await confirmDialog({
      title: id ? 'Editar pergunta' : 'Nova pergunta', ok: 'Salvar',
      body: `<div style="display:grid;gap:12px">
        <label class="field"><span>Pergunta *</span><input class="input" id="f-q" value="${esc(q.question)}"></label>
        <label class="field"><span>Resposta em texto (opcional)</span><textarea class="input" id="f-a" placeholder="Aparece ao lado do vídeo">${esc(q.answer || '')}</textarea></label>
        <label class="field"><span>Link do vídeo da Zei</span><input class="input" id="f-v" type="url" value="${esc(q.video || '')}" placeholder="https://…/resposta.mp4"></label>
        <label class="field"><span>Ilustração do card</span><select class="input" id="f-i">${Object.entries(icons).map(([k, l]) => `<option value="${k}" ${q.icon === k ? 'selected' : ''}>${l}</option>`).join('')}</select></label>
        ${id ? '<label class="toggle-row" style="justify-content:flex-start;gap:10px"><input type="checkbox" id="f-del"> Excluir esta pergunta</label>' : ''}
      </div>`
    });
    if (!back) return;
    if ($('#f-del', back)?.checked) {
      const ok = await confirmDialog({ title: 'Excluir pergunta?', text: 'Ela será removida do painel e do site.', ok: 'Excluir', danger: true });
      if (ok) { S.removeFaq(q.id); toast('Pergunta excluída'); viewFaq(); }
      return;
    }
    const question = $('#f-q', back).value.trim();
    const video = $('#f-v', back).value.trim();
    if (!question) { toast('Escreva a pergunta'); return; }
    if (video && !/^https?:\/\//i.test(video)) { toast('O link do vídeo precisa começar com https://'); return; }
    S.saveFaq({ ...q, question, answer: $('#f-a', back).value.trim(), video: video || null, icon: $('#f-i', back).value });
    toast('Pergunta salva');
    viewFaq();
  }

  /* ======================================================
     AJUSTES
     ====================================================== */
  function viewSettings() {
    const s = S.settings();
    main.innerHTML = `
      <div class="a-head"><div><h2>Ajustes</h2><p>Contato da loja e dados da prévia.</p></div></div>
      <form class="box" id="set-form" novalidate>
        <div class="box-head"><h3>Contato</h3></div>
        <div style="display:grid;gap:14px">
          <label class="field"><span>WhatsApp da loja</span><input class="input" id="s-wa" inputmode="tel" value="${esc(s.whatsapp || '')}" placeholder="55 48 99999-9999"><small class="hint">${s.whatsapp ? 'Configurado. Os pedidos (Comprar agora e Finalizar carrinho) chegam neste número.' : 'Pendente. Enquanto estiver vazio, o site mostra a mensagem pronta para copiar.'} Use o código do país e o DDD.</small></label>
          <label class="field"><span>Instagram</span><input class="input" id="s-ig" value="${esc(s.instagram || '')}" placeholder="zei.chami"></label>
          <p class="err" id="s-err" hidden></p>
          <div><button class="btn btn-dark" type="submit">Salvar</button></div>
        </div>
      </form>
      <div class="box">
        <div class="box-head"><div><h3>Dados da prévia</h3><p>Use para conferir ou recomeçar a demonstração.</p></div></div>
        <div style="display:flex;gap:10px;flex-wrap:wrap"><button class="btn btn-line btn-sm" type="button" id="s-export">${icon('copy')} Copiar dados (JSON)</button><button class="btn btn-line btn-sm" type="button" id="s-reset" style="color:var(--danger)">Restaurar dados iniciais</button></div>
      </div>
      <div class="box">
        <div class="box-head"><h3>Acesso</h3></div>
        <p class="hint" style="font-size:14px">Nesta prévia o painel abre sem senha. Na versão final, a entrada será com e-mail e senha da proprietária, e cada alteração ficará salva no banco de dados.</p>
      </div>`;
    $('#set-form').addEventListener('submit', (e) => {
      e.preventDefault();
      const digits = $('#s-wa').value.replace(/\D/g, '');
      const err = $('#s-err');
      if (digits && (digits.length < 12 || digits.length > 13)) { err.textContent = 'Número incompleto. Exemplo: 55 48 99999-9999.'; err.hidden = false; return; }
      err.hidden = true;
      S.saveSettings({ whatsapp: digits, instagram: $('#s-ig').value.replace(/^@/, '').trim() });
      toast('Ajustes salvos');
      viewSettings();
    });
    $('#s-export').addEventListener('click', () => {
      const data = JSON.stringify(S.exportData(), null, 2);
      navigator.clipboard?.writeText(data).then(() => toast('Dados copiados')).catch(() => toast('Não foi possível copiar'));
    });
    $('#s-reset').addEventListener('click', async () => {
      const ok = await confirmDialog({ title: 'Restaurar dados iniciais?', text: 'Volta ao catálogo e aos preços da tabela comercial. Alterações, histórico de preços e promoções feitos nesta prévia serão apagados.', ok: 'Restaurar', danger: true });
      if (!ok) return;
      S.resetDemo(); PR.reset(); state.pricePicked.clear();
      toast('Dados restaurados');
      route();
    });
  }

  /* ======================================================
     NAVEGAÇÃO
     ====================================================== */
  function route() {
    $('.bulkbar')?.remove();
    document.body.classList.remove('has-bulk');
    main.onclick = null;
    const h = location.hash.slice(1).toLowerCase() || 'painel';
    let view = h, sub = '';
    if (h.startsWith('perfumes-')) { view = 'perfumes'; sub = h.slice(9); }
    if (view !== 'perfumes') { state.bulk = false; state.picked.clear(); }
    $$('#a-nav a').forEach((a) => (a.dataset.v === view ? a.setAttribute('aria-current', 'page') : a.removeAttribute('aria-current')));
    clearInterval(promoTimer);
    const map = { painel: viewDashboard, perfumes: () => viewProducts(sub || 'todos'), precos: viewPrices, promocoes: viewPromos, videos: viewVideos, duvidas: viewFaq, ajustes: viewSettings };
    try { (map[view] || viewDashboard)(); }
    catch (err) { console.error(err); main.innerHTML = '<div class="box"><h3>Algo deu errado</h3><p class="hint">Recarregue a página. Se continuar, restaure os dados demonstrativos em Ajustes.</p></div>'; }
    window.scrollTo(0, 0);
  }

  /* Eventos da lista de perfumes (interruptores, edição, seleção em lote) */
  document.addEventListener('change', (e) => {
    const act = e.target.closest('[data-active]');
    if (act) {
      const code = act.dataset.active, on = act.checked, p = S.product(code);
      S.setActive([code], on);
      act.closest('.prow')?.classList.toggle('off', !on);
      toast(`${p.name} ${on ? 'ativado' : 'desativado'}`, { label: 'Desfazer', run: () => { S.setActive([code], !on); route(); } });
      return;
    }
    const fs = e.target.closest('[data-featsw]');
    if (fs) { const p = S.product(fs.dataset.featsw); S.setFlag([p.code], 'featured', fs.checked); toast(fs.checked ? `${p.name} em destaque` : `${p.name} saiu dos destaques`); renderList(); return; }
    const bs = e.target.closest('[data-bestsw]');
    if (bs) { const p = S.product(bs.dataset.bestsw); S.setBestseller(p.code, bs.checked); toast(bs.checked ? `${p.name} nos mais vendidos` : `${p.name} saiu dos mais vendidos`); renderList(); return; }
    const qa = e.target.closest('[data-qactive]');
    if (qa) { S.saveFaq({ id: qa.dataset.qactive, active: qa.checked }); toast(qa.checked ? 'Pergunta visível no site' : 'Pergunta oculta'); viewFaq(); return; }
    const pick = e.target.closest('[data-pick]');
    if (pick) { pick.checked ? state.picked.add(pick.dataset.pick) : state.picked.delete(pick.dataset.pick); renderBulkBar(); }
  });
  document.addEventListener('click', (e) => {
    const ed = e.target.closest('[data-edit]');
    if (ed) {
      if (state.bulk) { const c = ed.dataset.edit; state.picked.has(c) ? state.picked.delete(c) : state.picked.add(c); renderList(); }
      else openEditor(ed.dataset.edit);
      return;
    }
    const rs = e.target.closest('[data-restock]');
    if (rs) { const code = rs.dataset.restock, p = S.product(code); S.setStock(code, true); toast(`${p.name} voltou ao estoque`, { label: 'Desfazer', run: () => { S.setStock(code, false); route(); } }); renderList(); return; }
    const bk = e.target.closest('[data-bulk]');
    if (bk) {
      const codes = [...state.picked];
      if (bk.dataset.bulk === 'all') { $$('[data-pick]').forEach((c) => state.picked.add(c.dataset.pick)); renderList(); return; }
      if (bk.dataset.bulk === 'off') { S.setActive(codes, false); toast(`${codes.length} desativado(s)`, { label: 'Desfazer', run: () => { S.setActive(codes, true); route(); } }); }
      if (bk.dataset.bulk === 'on') { S.setActive(codes, true); toast(`${codes.length} ativado(s)`); }
      if (bk.dataset.bulk === 'feat') { S.setFlag(codes, 'featured', true); toast(`${codes.length} em destaque`); }
      state.bulk = false; state.picked.clear();
      viewProducts();
    }
  });

  function paintShell() {
    $('#a-logo').innerHTML = '<img class="logo-img" src="assets/logo-wordmark.jpg" width="663" height="181" alt="Amirah Perfumes">';
    $('#view-site').innerHTML = `Ver site ${icon('arrow')}`;
    $('#gear').innerHTML = icon('settings');
    $('#gear').insertAdjacentHTML('beforebegin', art.themeToggle());
    A.theme && A.theme.sync();
    $('#a-nav').innerHTML = NAV.map(([v, l, ic]) => `<a href="#${v}" data-v="${v}" class="${v === 'ajustes' ? 'settings-link' : ''}">${icon(ic)}<span>${l}</span></a>`).join('');
  }

  async function boot() {
    paintShell();
    try { await S.init(); }
    catch (err) { main.innerHTML = '<div class="box"><h3>Não foi possível carregar os dados</h3><p class="hint">Verifique a conexão e recarregue a página.</p></div>'; return; }
    window.addEventListener('hashchange', route);
    route();
  }
  boot();
})();
