/* ============================================================
   AMIRAH — Envio de imagens do painel
   ------------------------------------------------------------
   1. Otimiza no próprio navegador: redimensiona para no máximo
      1200 px e converte para WebP (JPEG se o navegador não
      suportar WebP). Uma foto de 3–5 MB vira algo entre 80 e 250 KB.
   2. Guarda a imagem:
      - Com Supabase configurado (config.supabase.url, anonKey e
        bucket): envia para o Supabase Storage e devolve a URL
        pública permanente.
      - Sem Supabase (situação atual): guarda a imagem otimizada
        junto com os dados do painel, neste navegador.
   ============================================================ */
(function (A) {
  'use strict';

  const TYPES = ['image/jpeg', 'image/png', 'image/webp'];
  const EXT = /\.(jpe?g|png|webp)$/i;
  const MAX_SIDE = 1200;
  const MAX_INPUT = 15 * 1024 * 1024;

  const cfg = () => A.config.supabase || {};
  const remote = () => !!(cfg().url && cfg().anonKey && cfg().bucket);

  function validate(file) {
    if (!file) return 'Nenhum arquivo selecionado.';
    if (!TYPES.includes(file.type) && !EXT.test(file.name)) return 'Formato não aceito. Use JPG, JPEG, PNG ou WebP.';
    if (file.size > MAX_INPUT) return 'Arquivo muito grande (máximo 15 MB).';
    return '';
  }

  function loadImage(file) {
    return new Promise((resolve, reject) => {
      const url = URL.createObjectURL(file);
      const img = new Image();
      img.onload = () => { URL.revokeObjectURL(url); resolve(img); };
      img.onerror = () => { URL.revokeObjectURL(url); reject(new Error('Não foi possível ler a imagem.')); };
      img.src = url;
    });
  }

  const toBlob = (canvas, type, q) => new Promise((r) => canvas.toBlob(r, type, q));

  async function optimize(file) {
    const img = await loadImage(file);
    const scale = Math.min(1, MAX_SIDE / Math.max(img.naturalWidth, img.naturalHeight));
    const w = Math.round(img.naturalWidth * scale), h = Math.round(img.naturalHeight * scale);
    const canvas = document.createElement('canvas');
    canvas.width = w; canvas.height = h;
    const ctx = canvas.getContext('2d');
    ctx.imageSmoothingQuality = 'high';
    ctx.drawImage(img, 0, 0, w, h);
    let blob = await toBlob(canvas, 'image/webp', 0.82);
    if (!blob || blob.type !== 'image/webp') blob = await toBlob(canvas, 'image/jpeg', 0.84);
    if (!blob) throw new Error('Não foi possível otimizar a imagem.');
    return { blob, width: w, height: h, before: file.size, after: blob.size };
  }

  const toDataUrl = (blob) => new Promise((resolve, reject) => {
    const r = new FileReader();
    r.onload = () => resolve(r.result);
    r.onerror = () => reject(new Error('Não foi possível ler a imagem.'));
    r.readAsDataURL(blob);
  });

  const slug = (s) => String(s || 'foto').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');

  async function store(blob, code, name) {
    if (!remote()) return { url: await toDataUrl(blob), where: 'local' };
    const { url, anonKey, bucket } = cfg();
    const ext = blob.type === 'image/webp' ? 'webp' : 'jpg';
    const path = `produtos/${slug(code)}-${slug(name)}-${Date.now().toString(36)}.${ext}`;
    const res = await fetch(`${url}/storage/v1/object/${bucket}/${path}`, {
      method: 'POST',
      headers: { Authorization: `Bearer ${anonKey}`, apikey: anonKey, 'Content-Type': blob.type, 'x-upsert': 'false', 'cache-control': '31536000' },
      body: blob
    });
    if (!res.ok) throw new Error('O armazenamento recusou o envio. Tente novamente.');
    return { url: `${url}/storage/v1/object/public/${bucket}/${path}`, where: 'remote' };
  }

  /* Fluxo completo: valida → otimiza → guarda. */
  async function upload(file, code, name) {
    const problem = validate(file);
    if (problem) throw new Error(problem);
    const opt = await optimize(file);
    const saved = await store(opt.blob, code, name);
    return { ...saved, before: opt.before, after: opt.after, width: opt.width, height: opt.height };
  }

  const kb = (n) => n >= 1024 * 1024 ? (n / 1024 / 1024).toFixed(1).replace('.', ',') + ' MB' : Math.max(1, Math.round(n / 1024)) + ' KB';

  A.media = { upload, validate, kb, remote, accept: '.jpg,.jpeg,.png,.webp,image/jpeg,image/png,image/webp' };
})(window.Amirah);
