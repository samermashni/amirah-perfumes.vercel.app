/* ============================================================
   AMIRAH PERFUMES ÁRABES — Configuração geral
   ------------------------------------------------------------
   Tudo que for "pendente" está marcado com PENDENTE.
   Nunca coloque chaves privadas (service_role, tokens) aqui:
   este arquivo é público no navegador.
   ============================================================ */
window.Amirah = window.Amirah || {};

Amirah.config = {
  storeName: 'Amirah Perfumes Árabes',

  /* WhatsApp oficial de atendimento e pedidos: +55 11 4432-1875.
     Formato internacional só com dígitos. Pode ser trocado no
     painel (Ajustes), que tem prioridade sobre este valor. */
  whatsappNumber: '551144321875',

  instagram: 'zei.chami',

  /* Quantidade de perfumes exibidos por vez no catálogo
     (botão "Ver mais" carrega o próximo bloco). */
  pageSize: 12,

  /* Prefixo das chaves salvas no navegador (seleção do cliente,
     dados demonstrativos do painel). */
  storagePrefix: 'amirah.v3.',   // v3: preços públicos no catálogo

  /* Integração futura com Supabase.
     Use SOMENTE a chave pública "anon" — as regras de acesso
     (RLS) protegem preços e dados administrativos. */
  supabase: { url: '', anonKey: '', bucket: 'produtos' }
};
