/* ============================================================
   Seleção de perfumes (sacola) + mensagem do WhatsApp
   ------------------------------------------------------------
   Não existe checkout nem pagamento. O cliente monta o carrinho
   e envia nome, código e quantidade pelo WhatsApp oficial.
   O site só ABRE a conversa com o texto pronto; quem envia é o
   cliente.
   NUNCA há preços ou totais nesta mensagem.
   A seleção fica salva no navegador (sobrevive a recarregar).
   ============================================================ */
(function () {
  const A = window.Amirah;
  const KEY = 'selection';
  const MAX_QTY = 20;
  const listeners = new Set();

  const read = () => {
    const v = A.storage.get(KEY, []);
    return Array.isArray(v) ? v.filter((i) => i && i.code && i.qty > 0) : [];
  };
  let items = read();

  function save() {
    A.storage.set(KEY, items);
    listeners.forEach((fn) => fn(items));
  }

  window.addEventListener('storage', (e) => {
    if (e.key === A.config.storagePrefix + KEY) { items = read(); listeners.forEach((fn) => fn(items)); }
  });

  A.selection = {
    items: () => items.slice(),
    count: () => items.reduce((n, i) => n + i.qty, 0),
    qty: (code) => (items.find((i) => i.code === code) || {}).qty || 0,
    onChange(fn) { listeners.add(fn); return () => listeners.delete(fn); },

    add(code, qty = 1) {
      const it = items.find((i) => i.code === code);
      if (it) it.qty = Math.min(MAX_QTY, it.qty + qty);
      else items.push({ code, qty: Math.min(MAX_QTY, qty) });
      save();
    },
    setQty(code, qty) {
      if (qty <= 0) return this.remove(code);
      const it = items.find((i) => i.code === code);
      if (it) { it.qty = Math.min(MAX_QTY, qty); save(); }
    },
    remove(code) { items = items.filter((i) => i.code !== code); save(); },
    clear() { items = []; save(); },

    /* Linha de cada perfume: "1x Lattafa Yara — AM001"
       (sem marca cadastrada: "1x Yara — AM001"). Nunca preços. */
    line(product, qty) { return `${qty}x ${product.brand ? product.brand + ' ' : ''}${product.name} — ${product.code}`; },

    /* Caminho 2 — finalizar o carrinho (vários perfumes) */
    message(list) {
      return [
        'Olá! Gostaria de consultar a disponibilidade dos seguintes perfumes:',
        '',
        ...list.map(({ product, qty }) => this.line(product, qty)),
        '',
        'Gostaria de receber informações sobre os valores e a disponibilidade!'
      ].join('\n');
    },

    /* Caminho 1 — comprar agora (só o perfume da página) */
    buyNowMessage(product, qty = 1) {
      return [
        'Olá! Gostaria de consultar a disponibilidade:',
        '',
        this.line(product, qty),
        '',
        'Aguardo informações sobre valor e disponibilidade!'
      ].join('\n');
    },

    /* Sem número configurado, o WhatsApp abre e o próprio cliente
       escolhe o contato (útil apenas na prévia). */
    whatsappUrl(text, number) {
      const n = (number || '').replace(/\D/g, '');
      return `https://wa.me/${n}?text=${encodeURIComponent(text)}`;
    }
  };
})();
