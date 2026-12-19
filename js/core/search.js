/* ============================================================
   Pesquisa inteligente
   ------------------------------------------------------------
   • correspondência parcial ("khamr" → Khamrah)
   • tolerância a erros de digitação ("Yarah" → Yara)
   • busca por código ("AM004", "am4", "004")
   • ignora acentos, maiúsculas e pontuação
   Funciona 100% no navegador; com o catálogo real (100+ itens)
   continua instantânea.
   ============================================================ */
(function () {
  const A = window.Amirah;
  const STOP = new Set(['de', 'da', 'do', 'e', 'o', 'a', 'perfume', 'perfumes', 'the']);

  const norm = (s) => (s || '').toString().normalize('NFD').replace(/[\u0300-\u036f]/g, '')
    .toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim();

  /* Distância de Damerau-Levenshtein (com transposição) */
  function dist(a, b) {
    const m = a.length, n = b.length;
    if (!m) return n; if (!n) return m;
    const d = Array.from({ length: m + 1 }, (_, i) => [i]);
    for (let j = 1; j <= n; j++) d[0][j] = j;
    for (let i = 1; i <= m; i++) {
      for (let j = 1; j <= n; j++) {
        const cost = a[i - 1] === b[j - 1] ? 0 : 1;
        d[i][j] = Math.min(d[i - 1][j] + 1, d[i][j - 1] + 1, d[i - 1][j - 1] + cost);
        if (i > 1 && j > 1 && a[i - 1] === b[j - 2] && a[i - 2] === b[j - 1]) d[i][j] = Math.min(d[i][j], d[i - 2][j - 2] + 1);
      }
    }
    return d[m][n];
  }
  const tolerance = (len) => (len <= 3 ? 0 : len <= 5 ? 1 : 2);

  function tokenScore(q, tokens) {
    let best = 0;
    const tol = tolerance(q.length);
    for (const t of tokens) {
      if (t === q) return 1;
      if (t.startsWith(q)) { best = Math.max(best, q.length >= 2 ? 0.92 : 0.5); continue; }
      const full = dist(q, t);
      const pref = t.length > q.length ? dist(q, t.slice(0, q.length)) : 99;
      const d = Math.min(full, pref);
      if (d <= tol) best = Math.max(best, 0.8 - d * 0.12 - (pref < full ? 0.04 : 0));
      else if (q.length === 3 && t.length <= 4 && full === 1) best = Math.max(best, 0.6);
    }
    return best;
  }

  function index(p) {
    if (p._idx && p._idx.src === p.brand + p.name + (p.aliases || []).join()) return p._idx;
    const name = norm(p.name), full = norm(p.brand + ' ' + p.name);
    const aliases = (p.aliases || []).map(norm);
    const idx = {
      src: p.brand + p.name + (p.aliases || []).join(),
      name, full, aliases,
      compact: name.replace(/ /g, ''),
      tokens: [...new Set((full + ' ' + aliases.join(' ')).split(' ').filter(Boolean))]
    };
    Object.defineProperty(p, '_idx', { value: idx, writable: true, enumerable: false, configurable: true });
    return idx;
  }

  function codeMatch(qc, code) {
    const c = code.toLowerCase();
    const m = qc.match(/^(am)?0*(\d{1,3})$/);
    if (!m) return 0;
    const num = String(parseInt(c.slice(2), 10));
    if (c === qc || num === m[2]) return 100;
    if (qc.startsWith('am') && c.startsWith(qc)) return 86;
    if (num.startsWith(m[2]) && m[2].length >= 1 && !qc.startsWith('am')) return 70;
    return 0;
  }

  /* Retorna { results:[{product, score, exact}], suggestion } */
  function search(query, products, { limit = 20 } = {}) {
    const q = norm(query);
    if (!q) return { results: [], suggestion: null };
    const qc = q.replace(/ /g, '');
    const qTokens = q.split(' ').filter((t) => t && !STOP.has(t));
    const out = [];

    for (const p of products) {
      const ix = index(p);
      let score = codeMatch(qc, p.code), exact = score > 0;

      if (!score) {
        if (ix.name === q) score = 98;
        else if (ix.name.startsWith(q)) score = 95;
        else if (ix.full.includes(q)) score = 90 - ix.full.indexOf(q) * 0.05;
        else if (ix.aliases.some((a) => a.includes(q))) score = 88;
        exact = score > 0;
      }

      if (!score && qTokens.length) {
        const parts = qTokens.map((t) => tokenScore(t, ix.tokens));
        if (parts.every((s) => s > 0)) score = 50 + (parts.reduce((a, b) => a + b, 0) / parts.length) * 30;
        const d = dist(qc, ix.compact);
        if (d <= tolerance(qc.length)) score = Math.max(score, 80 - d * 8);
        exact = parts.every((s) => s >= 0.92) && score > 0;
      }

      if (score > 0) out.push({ product: p, score: score - Math.min(Math.abs(ix.name.length - q.length), Math.abs(ix.full.length - q.length)) * 0.25, exact });
    }

    out.sort((a, b) => b.score - a.score);
    const results = out.slice(0, limit);
    const suggestion = results.length && !results.some((r) => r.exact) ? results[0].product : null;
    return { results, suggestion };
  }

  A.search = { search, norm, dist };
})();
