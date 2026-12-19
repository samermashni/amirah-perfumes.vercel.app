/* ============================================================
   PREÇOS — ferramentas do painel administrativo
   ------------------------------------------------------------
   Os preços ficam no catálogo (Amirah.store) e aparecem no site.
   Este módulo cuida das alterações e do histórico (só painel).

   Regras
   • AUMENTO (em massa ou manual): price e refPrice passam a ser o
     novo valor. O cliente vê apenas o preço novo — nenhum aviso
     de reajuste, nenhum preço riscado.
   • REDUÇÃO: só o price diminui; o refPrice guarda o valor "De".
     O site mostra "De … por …" e o selo com o % de desconto.
     Reduções seguidas continuam usando o primeiro "De".
   • PROMOÇÃO geral: aplicada por cima do price reduzido, então as
     duas reduções se somam: 100 → −10% = 90 → promoção 20% = 72.
   • WhatsApp nunca leva preços (js/core/selection.js).

   Supabase: products.price / products.ref_price (leitura pública,
   escrita só admin) + price_history (só admin).
   ============================================================ */
(function () {
  const A = window.Amirah;
  const HKEY = 'priceHistory';
  const round2 = (n) => Math.round(n * 100) / 100;
  const S = () => A.store;

  let history = A.storage.get(HKEY, null);
  const save = () => A.storage.set(HKEY, history);
  const uid = () => 'h' + Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
  const fmt = new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' });

  /* Histórico começa com o cadastro da tabela (chamado após store.init) */
  function ensureHistory() {
    if (Array.isArray(history)) return;
    const all = S().products({ includeInactive: true });
    history = [{
      id: 'h-inicial', at: new Date().toISOString(), type: 'cadastro', percent: null,
      note: 'Cadastro inicial pela tabela comercial (coluna "Original")',
      items: all.filter((p) => typeof p.price === 'number').map((p) => ({ code: p.code, before: null, after: p.price, refBefore: null, refAfter: p.refPrice }))
    }];
    save();
  }

  const cur = (code) => { const p = S().product(code); return p ? { price: typeof p.price === 'number' ? p.price : null, ref: typeof p.refPrice === 'number' ? p.refPrice : null } : { price: null, ref: null }; };

  /* Calcula o novo par (preço, "De") conforme a regra */
  function nextPair(before, ref, after) {
    if (after == null) return { price: null, refPrice: null };
    if (before == null || after >= before) return { price: after, refPrice: after };   // aumento ou novo: sem "De"
    return { price: after, refPrice: Math.max(ref ?? before, before) };                  // redução: guarda o "De"
  }

  function log(type, percent, items, note) {
    ensureHistory();
    const entry = { id: uid(), at: new Date().toISOString(), type, percent, items, note: note || '' };
    history.unshift(entry);
    save();
    return entry;
  }

  A.prices = {
    get: (code) => cur(code).price,
    ref: (code) => cur(code).ref,
    has: (code) => { const v = cur(code).price; return typeof v === 'number' && v > 0; },
    history: () => { ensureHistory(); return history.slice(); },
    format: (v) => (typeof v === 'number' ? fmt.format(v) : ''),

    parse(text) {
      const t = String(text ?? '').replace(/[^\d,.-]/g, '');
      if (!t) return null;
      const n = t.includes(',') ? Number(t.replace(/\./g, '').replace(',', '.')) : Number(t);
      return isFinite(n) && n >= 0 ? n : NaN;
    },

    /* Edição manual de um preço */
    set(code, value, note) {
      const { price: before, ref } = cur(code);
      const after = value === null || value === '' || Number.isNaN(value) ? null : round2(Number(value));
      if (before === after) return null;
      const pair = nextPair(before, ref, after);
      S().setPrices([{ code, ...pair }]);
      return log('manual', null, [{ code, before, after, refBefore: ref, refAfter: pair.refPrice }], note);
    },

    /* Remove o "De" (deixa de mostrar o preço riscado) */
    clearReference(code) {
      const { price, ref } = cur(code);
      if (price == null || ref === price) return null;
      S().setPrices([{ code, price, refPrice: price }]);
      return log('manual', null, [{ code, before: price, after: price, refBefore: ref, refAfter: price }], 'Removeu o preço riscado (De)');
    },

    preview(codes, percent) {
      const items = [], skipped = [];
      codes.forEach((code) => {
        const { price: before, ref } = cur(code);
        if (before == null || before <= 0) { skipped.push(code); return; }
        const after = round2(before * (1 + percent / 100));
        const pair = nextPair(before, ref, after);
        items.push({ code, before, after, refBefore: ref, refAfter: pair.refPrice });
      });
      return { items, skipped };
    },

    applyBulk(codes, percent) {
      const { items } = this.preview(codes, percent);
      if (!items.length) return null;
      S().setPrices(items.map((it) => ({ code: it.code, price: it.after, refPrice: it.refAfter })));
      return log(percent > 0 ? 'aumento' : 'reducao', Math.abs(percent), items);
    },

    /* Desfaz: volta preço e "De" apenas onde ainda estão como aquela alteração deixou */
    undo(id) {
      ensureHistory();
      const entry = history.find((h) => h.id === id);
      if (!entry || entry.type === 'cadastro' || entry.undoneAt) return { restored: 0, skipped: 0 };
      const back = [], items = [];
      let skipped = 0;
      entry.items.forEach((it) => {
        const c = cur(it.code);
        if (c.price === it.after && c.ref === it.refAfter) {
          back.push({ code: it.code, price: it.before, refPrice: it.refBefore });
          items.push({ code: it.code, before: it.after, after: it.before, refBefore: it.refAfter, refAfter: it.refBefore });
        } else skipped++;
      });
      if (back.length) S().setPrices(back);
      entry.undoneAt = new Date().toISOString();
      if (items.length) log('desfazer', entry.percent, items, `Desfez: ${A.prices.typeLabel(entry.type)}${entry.percent ? ' ' + entry.percent + '%' : ''}`);
      else save();
      return { restored: items.length, skipped };
    },

    /* Mesmo cálculo que o cliente vê no site */
    finalPrice(code, now = Date.now()) { return S().pricing(code, now); },

    typeLabel: (t) => ({ cadastro: 'Cadastro inicial', manual: 'Edição manual', aumento: 'Aumento', reducao: 'Redução', desfazer: 'Desfazer' }[t] || t),
    reset() { history = null; A.storage.remove(HKEY); }
  };
})();
