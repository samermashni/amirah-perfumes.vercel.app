# Amirah Perfumes Árabes — primeira versão (interface)

Site estático (HTML + CSS + JavaScript puro, sem build). Funciona direto na Vercel.

## Estrutura

```
index.html              Site público (início, catálogo, perfume, Explorar, dúvidas, seleção)
admin.html              Painel administrativo (mobile-first)
css/base.css            Cores, tipografia e componentes compartilhados
css/site.css            Estilos do site
css/admin.css           Estilos do painel
css/glass.css           Liquid Glass (botões e elementos interativos) — carregado por último
js/config.js            Configurações (WhatsApp, Instagram, Supabase público)
js/data/catalog.js      Catálogo da tabela comercial (69 itens com preço) + dúvidas
js/core/store.js        Camada de dados (trocar por Supabase aqui)
js/core/theme.js        Modo claro/escuro (preferência salva no navegador)
js/core/search.js       Pesquisa com tolerância a erros e busca por código
js/core/selection.js    Carrinho + mensagens do WhatsApp (Comprar agora / Finalizar), sem preços
js/ui/cart-panel.js     Carrinho lateral (módulo independente) + css/cart-panel.css
js/ui/art.js            Ilustrações dos frascos, ícones e logotipo provisório
js/site.js              Páginas e interações do site
js/admin/prices.js      Ajustes de preço em massa, histórico e desfazer (SÓ painel)
js/admin/admin.js       Painel
```

## Temas

Modo claro é o padrão. O modo escuro é ativado por `<html data-mode="dark">`; as cores noturnas ficam no fim de `css/base.css`
e os ajustes do vidro no topo de `css/glass.css`. A escolha do cliente fica salva e volta na próxima visita.

## Rotas

Site: `#inicio`, `#catalogo`, `#catalogo-feminino` (também masculino, unissex, gourmand, especiado, frutado, amadeirado),
`#perfume-am001`, `#explorar`, `#explorar-am004`, `#duvidas`, `#selecao`, `#zei`.

Painel: `admin.html#painel`, `#perfumes`, `#perfumes-sem-preco`, `#precos`, `#videos`, `#duvidas`, `#ajustes`.

## Logotipo

`assets/logo-amirah-oficial.png` é o arquivo original enviado pela loja, sem alterações.
`logo-amirah-640.jpg` (rodapé) é o mesmo arquivo reduzido; `logo-wordmark.jpg` (cabeçalho e painel)
e `favicon.png` são recortes do próprio arquivo original.

## Fotos dos perfumes

Fotos em `assets/produtos/` (nome = código + perfume, ex.: `am001-yara.jpg`), associadas pelo NOME do perfume
usando a planilha e a relação de imagens (script `tools/photos.py`, mapa em `tools/photo_map.json`).
- 26 fotos específicas, 3 imagens provisórias (genéricas, marcadas "Foto provisória" no painel):
  Ana Abiyedh Coral, Angham Second Song, Club de Nuit Intense Man.
- 3 fotos de outra versão aguardam confirmação (não aparecem no site até a loja aprovar no painel, botão
  "Usar esta foto"): Ajmal Ehsaas (foto: Ehsaas Bloom), Leonie (Leonie Intense), Whinners Trophy (Winners Trophy Gold).
- Painel → Perfumes → filtro "Foto pendente" lista o que falta.

## Preços e promoções

- Os preços aparecem no site (cards, página do perfume, carrinho e Explorar), vindos da coluna "Original" da tabela.
- **Aumento** (em massa ou manual): muda o preço sem nenhum aviso ao cliente — sem preço riscado, sem selo.
- **Redução**: aparece como “De R$ X por R$ Y” com o selo do % de desconto.
- **Promoção geral**: aplicada por cima do preço já reduzido; os descontos se somam em sequência.
  Ex.: R$ 100 → redução de 10% = R$ 90 → promoção de 20% = R$ 72 (“De R$ 100 por R$ 72”, −28%).
- Duas promoções gerais não podem valer no mesmo período (não acumulam entre si).
- **Gerenciamento de preços** (`admin.html#precos`): aumentar (vermelho) ou diminuir (verde) em 5, 10, 15, 20%
  ou personalizado, para todos, uma categoria ou selecionados, com prévia, confirmação, histórico e desfazer.
- **Promoções** (`admin.html#promocoes`): nome, descrição, %, início, duração (1–365 dias), cronômetro no site,
  encerramento automático ou antecipado, histórico. O modelo já aceita `scope: 'products'`.

## WhatsApp

Número oficial: +55 11 4432-1875 (`551144321875`), em `js/config.js` e em Painel → Ajustes.
- Comprar agora: só o perfume da página. Finalizar carrinho: todos os perfumes. Nome, código e quantidade — nunca preços (eles podem mudar).
- O site apenas abre a conversa com o texto pronto; quem envia é o cliente.

## Pendências

- **Revisão do catálogo:** o painel lista "A revisar" (marca não informada na tabela, grafias como "Couer" e
  "Whinners", itens de corpo listados em Masculinos, conteúdo do Kit Coral).
- **Fotos e vídeos:** cadastrar no painel. Sem foto, o site exibe a ilustração do frasco.
- **Mais vendidos e destaques:** seleção inicial de exemplo; ajustar no painel.
- **Login do painel:** nesta prévia o painel abre sem senha e as alterações ficam no navegador. Na integração com o
  Supabase: login da proprietária, preços com escrita só para admin e histórico privado.

## Integração futura com Supabase (sugestão)

| Tabela | Acesso público | Acesso admin |
|---|---|---|
| `products` (com `price` e `ref_price`) | leitura onde `active = true` | leitura/escrita |
| `faq_items` | leitura onde `active = true` | leitura/escrita |
| `store_settings` | leitura | escrita |
| `promotions` | leitura | leitura/escrita |
| `price_history` | **nenhum** | leitura/escrita |

Fotos e vídeos: Supabase Storage. No frontend, apenas a chave `anon` — nunca `service_role`.
Basta reimplementar as funções de `Amirah.store` (e `Amirah.prices`) com as consultas; as páginas não mudam.

## Publicar na Vercel

Importar a pasta como projeto estático (sem framework, sem comando de build). `index.html` é a página inicial.
