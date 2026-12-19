/* ============================================================
   Tema claro / escuro
   • Claro é o padrão. A escolha fica salva no navegador e é
     restaurada na próxima visita (o <head> aplica antes de
     desenhar a página, então não pisca).
   • A troca usa View Transitions quando o navegador suporta;
     nos demais, um esmaecimento curto de cores.
   ============================================================ */
(function () {
  const A = window.Amirah;
  const KEY = 'theme';
  const root = document.documentElement;
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const COLORS = { light: '#FAF7F2', dark: '#382E29' };

  const current = () => (root.dataset.mode === 'dark' ? 'dark' : 'light');

  function apply(mode) {
    if (mode === 'dark') root.dataset.mode = 'dark'; else delete root.dataset.mode;
    const meta = document.querySelector('meta[name="theme-color"]');
    if (meta) meta.content = COLORS[mode] || COLORS.light;
    document.querySelectorAll('[data-theme-toggle]').forEach((b) => {
      b.setAttribute('aria-checked', String(mode === 'dark'));
      b.setAttribute('aria-label', mode === 'dark' ? 'Ativar modo claro' : 'Ativar modo escuro');
      b.title = mode === 'dark' ? 'Modo escuro ativo' : 'Modo claro ativo';
    });
  }

  function set(mode) {
    A.storage.set(KEY, mode);
    if (reduced) return apply(mode);
    if (document.startViewTransition) { document.startViewTransition(() => apply(mode)); return; }
    root.classList.add('theme-fade');
    apply(mode);
    setTimeout(() => root.classList.remove('theme-fade'), 480);
  }

  A.theme = { current, set, apply, toggle: () => set(current() === 'dark' ? 'light' : 'dark'), sync: () => apply(current()) };

  document.addEventListener('click', (e) => { if (e.target.closest('[data-theme-toggle]')) A.theme.toggle(); });
  window.addEventListener('storage', (e) => {
    if (e.key === A.config.storagePrefix + KEY) { try { apply(JSON.parse(e.newValue) === 'dark' ? 'dark' : 'light'); } catch (err) { apply('light'); } }
  });
  apply(current());
})();
