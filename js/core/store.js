/* ============================================================
   Camada de dados
   ------------------------------------------------------------
   Nesta primeira versão os dados vêm de js/data/demo-catalog.js
   e as alterações feitas no painel ficam salvas no navegador
   (localStorage). Toda a interface conversa apenas com
   Amirah.store — na integração com Supabase, basta trocar a
   implementação destas funções por consultas às tabelas:

     products        (público, somente active = true via RLS)
     faq_items       (público, somente active = true via RLS)
     store_settings  (público: whatsapp, instagram)
     promotions      (público: nome, %, início e fim)
     price_history   (PRIVADO: só para admin)
   Preços: products.price (vigente) e products.ref_price ("De").

   Regras de preço (ver pricing abaixo):
   • aumento pelo painel: muda price e refPrice juntos → o
     cliente só vê o novo preço, sem aviso de reajuste;
   • redução pelo painel: muda só price → o site mostra
     "De refPrice por price";
   • promoção geral: aplicada por cima do price, nunca o altera.
   ============================================================ */
(function () {
  const A = window.Amirah;
  const PREFIX = A.config.storagePrefix;

  /* localStorage pode não existir ou lançar erro (modo privado,
     iframes). Tudo é protegido e o site continua funcionando. */
  const storage = {
    get(key, fallback) {
      try { const v = localStorage.getItem(PREFIX + key); return v ? JSON.parse(v) : fallback; }
      catch (e) { return fallback; }
    },
    set(key, value) {
      try { localStorage.setItem(PREFIX + key, JSON.stringify(value)); return true; }
      catch (e) { return false; }
    },
    remove(key) { try { localStorage.removeItem(PREFIX + key); } catch (e) { /* ignore */ } }
  };
  A.storage = storage;

  const clone = (o) => JSON.parse(JSON.stringify(o));
  const wait = (value, ms) => new Promise((r) => setTimeout(() => r(value), ms));

  let db = null;
  const listeners = new Set();

  function seed() {
    const products = clone(A.DEMO.products).map((p, i) => ({ ...p, id: p.code.toLowerCase(), order: i, demo: true }));
    return {
      version: 1,
      products,
      faq: clone(A.DEMO.faq).map((q, i) => ({ ...q, order: i })),
      promotions: clone(A.DEMO.promotions || []),
      exploreOrder: products.filter((p) => p.explore).map((p) => p.code),
      settings: clone(A.DEMO.settings)
    };
  }

  function load() {
    const saved = storage.get('db', null);
    db = saved && Array.isArray(saved.products) ? saved : seed();
    if (!Array.isArray(db.promotions)) db.promotions = [];
    if (saved) migratePhotos();
    if (!saved) persist(false);
  }

  /* Fotos novas do catálogo chegam a quem já tinha dados salvos,
     sem apagar alterações feitas no painel */
  function migratePhotos() {
    let changed = false;
    (A.DEMO.products || []).forEach((seedP) => {
      const p = db.products.find((x) => x.code === seedP.code);
      if (!p || p.imageStatus || !seedP.imageStatus || (p.images && p.images.length)) return;
      p.images = (seedP.images || []).slice();
      p.imageStatus = seedP.imageStatus;
      if (seedP.variantImage) p.variantImage = seedP.variantImage;
      const extra = (seedP.review || []).filter((r) => !(p.review || []).includes(r) && /foto/i.test(r));
      p.review = [...(p.review || []), ...extra];
      changed = true;
    });
    if (changed) persist(false);
  }

  function persist(notify = true) {
    const ok = storage.set('db', db);
    if (notify) listeners.forEach((fn) => fn());
    return ok;
  }
  /* Estoque é independente de "ativo": esgotado some do catálogo público
     e volta sozinho quando o estoque é reposto. */
  const inStock = (p) => p.availability !== 'esgotado';

  /* Outra aba (ex.: painel aberto ao lado do site) alterou dados */
  window.addEventListener('storage', (e) => {
    if (e.key === PREFIX + 'db') { load(); listeners.forEach((fn) => fn()); }
  });

  const byOrder = (a, b) => (a.order ?? 0) - (b.order ?? 0);

  A.store = {
    /* Simula a latência de uma API para exercitar os estados de
       carregamento. Na integração real: await supabase.from(...) */
    async init() {
      load();
      if (!db || !Array.isArray(db.products)) throw new Error('Catálogo indisponível');
      return wait(true, 380);
    },

    onChange(fn) { listeners.add(fn); return () => listeners.delete(fn); },

    labels: {
      gender: (k) => A.DEMO.genders[k] || '',
      type: (k) => (A.DEMO.types || {})[k] || '',
      family: (k) => A.DEMO.families[k] || '',
      availability: (k) => A.DEMO.availability[k] || ''
    },

    /* ---------- Leitura pública ---------- */
    products({ includeInactive = false } = {}) {
      return db.products.filter((p) => includeInactive || (p.active && inStock(p))).sort(byOrder);
    },
    product(code) {
      if (!code) return null;
      const c = String(code).toUpperCase();
      return db.products.find((p) => p.code === c) || null;
    },
    bestsellers() {
      return db.products.filter((p) => p.active && inStock(p) && p.bestseller > 0).sort((a, b) => a.bestseller - b.bestseller);
    },
    featured() { return this.products().filter((p) => p.featured); },
    explore() {
      const order = db.exploreOrder || [];
      return order.map((c) => this.product(c)).filter((p) => p && p.active && inStock(p) && p.explore);
    },
    faq({ includeInactive = false } = {}) {
      return db.faq.filter((q) => includeInactive || q.active).sort(byOrder);
    },
    settings() { return { ...db.settings }; },
    whatsappNumber() {
      return (db.settings.whatsapp || A.config.whatsappNumber || '').replace(/\D/g, '');
    },

    /* ---------- Escrita (painel) ---------- */
    saveProduct(data) {
      const i = db.products.findIndex((p) => p.code === data.code);
      if (i >= 0) db.products[i] = { ...db.products[i], ...data };
      else db.products.push({ ...data, id: data.code.toLowerCase(), order: db.products.length });
      this.syncExplore();
      if (!persist()) return Promise.reject(new Error('quota'));
      return wait(this.product(data.code), 120);
    },
    setActive(codes, active) {
      codes.forEach((c) => { const p = this.product(c); if (p) p.active = active; });
      persist();
    },
    setFlag(codes, flag, value) {
      codes.forEach((c) => { const p = this.product(c); if (p) p[flag] = value; });
      if (flag === 'explore') this.syncExplore();
      persist();
    },
    /* Mais vendidos: lista ordenada (sem limite). bestseller = posição, 0 = fora */
    setBestsellers(codes) {
      db.products.forEach((p) => { p.bestseller = 0; });
      codes.forEach((c, i) => { const p = this.product(c); if (p) p.bestseller = i + 1; });
      persist();
    },
    bestsellerCodes() {
      return db.products.filter((p) => p.bestseller > 0).sort((a, b) => a.bestseller - b.bestseller).map((p) => p.code);
    },
    setBestseller(code, on) {
      const codes = this.bestsellerCodes().filter((c) => c !== code);
      if (on) codes.push(code);
      this.setBestsellers(codes);
    },
    inStock,
    setStock(code, available) {
      const p = this.product(code); if (!p) return;
      p.availability = available ? 'disponivel' : 'esgotado';
      persist();
    },
    nextCode() {
      const max = db.products.reduce((m, p) => Math.max(m, parseInt(p.code.slice(2), 10) || 0), 0);
      return 'AM' + String(max + 1).padStart(3, '0');
    },
    syncExplore() {
      const order = (db.exploreOrder || []).filter((c) => { const p = this.product(c); return p && p.explore; });
      db.products.forEach((p) => { if (p.explore && !order.includes(p.code)) order.push(p.code); });
      db.exploreOrder = order;
    },
    setExploreOrder(codes) { db.exploreOrder = codes.slice(); persist(); },

    saveFaq(item) {
      const i = db.faq.findIndex((q) => q.id === item.id);
      if (i >= 0) db.faq[i] = { ...db.faq[i], ...item };
      else db.faq.push({ ...item, order: db.faq.length });
      persist();
    },
    removeFaq(id) { db.faq = db.faq.filter((q) => q.id !== id); persist(); },
    moveFaq(id, dir) {
      const list = db.faq.sort(byOrder);
      const i = list.findIndex((q) => q.id === id), j = i + dir;
      if (i < 0 || j < 0 || j >= list.length) return;
      [list[i].order, list[j].order] = [list[j].order, list[i].order];
      persist();
    },
    saveSettings(s) { db.settings = { ...db.settings, ...s }; persist(); },

    /* ---------- Promoções ----------
       Uma promoção é uma camada temporária sobre o preço vigente:
       nunca altera o preço salvo. Modelo:
         { id, name, description, percent, startAt, endAt,
           scope: 'all' | 'products', products: [códigos],
           createdAt, cancelledAt }
       scope 'products' (promoção por produto) já é suportado no
       cálculo; a tela de criação libera só 'all' nesta etapa.
       Regra contra descontos duplicados: se mais de uma promoção
       valer para o mesmo perfume ao mesmo tempo, vale só a de
       maior percentual — promoções nunca se somam. */
    promotions() { return (db.promotions || []).slice().sort((a, b) => String(b.startAt).localeCompare(String(a.startAt))); },
    promoStatus(pr, now = Date.now()) {
      if (pr.cancelledAt) return 'cancelada';
      const s = Date.parse(pr.startAt), e = Date.parse(pr.endAt);
      if (now < s) return 'agendada';
      if (now >= e) return 'encerrada';
      return 'ativa';
    },
    activePromotions(now = Date.now()) { return (db.promotions || []).filter((pr) => this.promoStatus(pr, now) === 'ativa'); },
    /* Promoção geral em destaque no site (a de maior % entre as gerais ativas) */
    featuredPromotion(now = Date.now()) {
      return this.activePromotions(now).filter((pr) => pr.scope === 'all').sort((a, b) => b.percent - a.percent)[0] || null;
    },
    /* Melhor promoção válida para um perfume agora (ou null) */
    promotionFor(code, now = Date.now()) {
      const p = this.product(code);
      if (!p || p.promoExcluded) return null;
      return this.activePromotions(now)
        .filter((pr) => pr.scope === 'all' || (pr.products || []).includes(p.code))
        .sort((a, b) => b.percent - a.percent)[0] || null;
    },
    /* ---------- Preço exibido ao cliente ----------
       final = price × (1 − promoção)   (a redução já está no price)
       Ex.: 100 → redução de 10% (price 90, De 100) → promoção 20%
            → final 72, mostrado como "De R$ 100 por R$ 72" (−28%). */
    pricing(code, now = Date.now()) {
      const p = typeof code === 'object' ? code : this.product(code);
      if (!p || typeof p.price !== 'number' || p.price <= 0) return null;
      const r2 = (n) => Math.round(n * 100) / 100;
      const ref = Math.max(typeof p.refPrice === 'number' ? p.refPrice : p.price, p.price);
      const promo = this.promotionFor(p.code, now);
      const final = promo ? r2(p.price * (1 - promo.percent / 100)) : p.price;
      const pct = ref > final ? Math.round((1 - final / ref) * 100) : 0;
      return { ref, price: p.price, final, promo, pct, reduced: ref > p.price };
    },
    /* Grava vários preços de uma vez: [{ code, price, refPrice }] */
    setPrices(changes) {
      changes.forEach((c) => { const p = this.product(c.code); if (p) { p.price = c.price; p.refPrice = c.refPrice; } });
      persist();
    },

    savePromotion(pr) {
      const i = (db.promotions || []).findIndex((x) => x.id === pr.id);
      if (i >= 0) db.promotions[i] = { ...db.promotions[i], ...pr };
      else db.promotions.push({ ...pr, createdAt: new Date().toISOString() });
      persist();
    },
    cancelPromotion(id) {
      const pr = (db.promotions || []).find((x) => x.id === id);
      if (pr && !pr.cancelledAt) { pr.cancelledAt = new Date().toISOString(); persist(); }
    },

    exportData() { return clone(db); },
    resetDemo() { db = seed(); persist(); }
  };
})();
