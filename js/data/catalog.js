/* ============================================================
   CATÁLOGO INICIAL — tabela comercial da Amirah (dez/2026)
   ------------------------------------------------------------
   • 69 itens: nome e categoria exatamente como na tabela.
   • As colunas de desconto (10%, 15%, 20%) da tabela foram
     ignoradas: nenhuma promoção foi criada a partir delas.
   • price: preço da coluna "Original" (vigente, sem desconto).
     refPrice: preço de referência ("De"). Começa igual ao price;
     só fica maior quando a loja REDUZ um preço pelo painel.
   • A tabela não informa marca, notas nem descrições. Onde não
     havia informação conferida, os campos ficam vazios e o item
     traz "review" com o que precisa de revisão manual.
   • "art" é a ilustração provisória do frasco (até chegarem as
     fotos reais). "Mais vendidos" e "destaques" são uma seleção
     inicial de exemplo, ajustável no painel.
   ============================================================ */
window.Amirah = window.Amirah || {};

Amirah.DEMO = {
  genders: { feminino: 'Feminino', masculino: 'Masculino', unissex: 'Unissex' },
  types: { perfume: 'Perfume', 'body-splash': 'Body splash', 'body-cream': 'Body cream', kit: 'Kit' },
  families: {
    gourmand: 'Doces & gourmand',
    especiado: 'Ambarados & especiados',
    frutado: 'Frutados',
    amadeirado: 'Amadeirados & oud',
    floral: 'Florais'
  },
  availability: { disponivel: 'Disponível', ultimas: 'Últimas unidades', consulta: 'Sob consulta', esgotado: 'Sem estoque' },

  products: [
  {
    "code": "AM001",
    "brand": "Lattafa",
    "name": "Yara",
    "gender": "feminino",
    "type": "perfume",
    "family": "gourmand",
    "concentration": "Eau de Parfum",
    "short": "Doce, cremoso e delicado.",
    "description": "Abre com orquídea, heliotrópio e tangerina, passa por um acorde gourmand com frutas tropicais e assenta em baunilha, almíscar e sândalo. Um perfume macio, de rastro doce e confortável.",
    "notes": {
      "top": [
        "Orquídea",
        "Heliotrópio",
        "Tangerina"
      ],
      "heart": [
        "Acorde gourmand",
        "Frutas tropicais"
      ],
      "base": [
        "Baunilha",
        "Almíscar",
        "Sândalo"
      ]
    },
    "price": 300.0,
    "refPrice": 300.0,
    "availability": "disponivel",
    "images": [
      "assets/produtos/am001-yara.jpg"
    ],
    "video": null,
    "art": {
      "shape": "tall",
      "glass": "#efb9c3",
      "liquid": "#f4a7b6",
      "cap": "rose",
      "tone": "#f6dadf"
    },
    "aliases": [
      "yara rosa"
    ],
    "active": true,
    "featured": false,
    "bestseller": 1,
    "explore": true,
    "promoExcluded": false,
    "review": [],
    "imageStatus": "foto"
  },
  {
    "code": "AM002",
    "brand": "",
    "name": "Yara Elixir",
    "gender": "feminino",
    "type": "perfume",
    "family": null,
    "concentration": null,
    "short": "Perfume feminino.",
    "description": "Descrição e notas olfativas serão adicionadas em breve.",
    "notes": null,
    "price": 270.0,
    "refPrice": 270.0,
    "availability": "disponivel",
    "images": [
      "assets/produtos/am002-yara-elixir.jpg"
    ],
    "video": null,
    "art": {
      "shape": "slim",
      "glass": "#8a3b46",
      "liquid": "#7a2f3a",
      "cap": "gold",
      "tone": "#efdadb"
    },
    "aliases": [],
    "active": true,
    "featured": false,
    "bestseller": 0,
    "explore": true,
    "promoExcluded": false,
    "review": [
      "Marca não informada na tabela."
    ],
    "imageStatus": "foto"
  },
  {
    "code": "AM003",
    "brand": "Lattafa",
    "name": "Yara Tous",
    "gender": "feminino",
    "type": "perfume",
    "family": "frutado",
    "concentration": "Eau de Parfum",
    "short": "Tropical e ensolarado: manga, coco e maracujá.",
    "description": "Manga, coco e maracujá dão uma saída suculenta e cremosa. No coração, jasmim, heliotrópio e flor de laranjeira; no fundo, baunilha, almíscar e cashmeran.",
    "notes": {
      "top": [
        "Manga",
        "Coco",
        "Maracujá"
      ],
      "heart": [
        "Jasmim",
        "Heliotrópio",
        "Flor de laranjeira"
      ],
      "base": [
        "Baunilha",
        "Almíscar",
        "Cashmeran"
      ]
    },
    "price": 280.0,
    "refPrice": 280.0,
    "availability": "disponivel",
    "images": [
      "assets/produtos/am003-yara-tous.jpg"
    ],
    "video": null,
    "art": {
      "shape": "tall",
      "glass": "#f3c27e",
      "liquid": "#f0a94e",
      "cap": "gold",
      "tone": "#f8e4c6"
    },
    "aliases": [],
    "active": true,
    "featured": true,
    "bestseller": 0,
    "explore": true,
    "promoExcluded": false,
    "review": [],
    "imageStatus": "foto"
  },
  {
    "code": "AM004",
    "brand": "",
    "name": "Durrat Al Aroos",
    "gender": "feminino",
    "type": "perfume",
    "family": null,
    "concentration": null,
    "short": "Perfume feminino.",
    "description": "Descrição e notas olfativas serão adicionadas em breve.",
    "notes": null,
    "price": 220.0,
    "refPrice": 220.0,
    "availability": "disponivel",
    "images": [
      "assets/produtos/am004-durrat-al-aroos.jpg"
    ],
    "video": null,
    "art": {
      "shape": "round",
      "glass": "#d9c3a5",
      "liquid": "#c9ab83",
      "cap": "gold",
      "tone": "#efe5d7"
    },
    "aliases": [],
    "active": true,
    "featured": false,
    "bestseller": 0,
    "explore": true,
    "promoExcluded": false,
    "review": [
      "Marca não informada na tabela."
    ],
    "imageStatus": "foto"
  },
  {
    "code": "AM005",
    "brand": "",
    "name": "Habik Rosa",
    "gender": "feminino",
    "type": "perfume",
    "family": null,
    "concentration": null,
    "short": "Perfume feminino.",
    "description": "Descrição e notas olfativas serão adicionadas em breve.",
    "notes": null,
    "price": 380.0,
    "refPrice": 380.0,
    "availability": "disponivel",
    "images": [],
    "video": null,
    "art": {
      "shape": "square",
      "glass": "#efb9c3",
      "liquid": "#f4a7b6",
      "cap": "rose",
      "tone": "#f6dadf"
    },
    "aliases": [],
    "active": true,
    "featured": true,
    "bestseller": 0,
    "explore": true,
    "promoExcluded": false,
    "review": [
      "Marca não informada na tabela."
    ]
  },
  {
    "code": "AM006",
    "brand": "",
    "name": "Sabah Garden",
    "gender": "feminino",
    "type": "perfume",
    "family": null,
    "concentration": null,
    "short": "Perfume feminino.",
    "description": "Descrição e notas olfativas serão adicionadas em breve.",
    "notes": null,
    "price": 340.0,
    "refPrice": 340.0,
    "availability": "disponivel",
    "images": [],
    "video": null,
    "art": {
      "shape": "drop",
      "glass": "#bcd3a8",
      "liquid": "#a5c48d",
      "cap": "gold",
      "tone": "#e9f0e1"
    },
    "aliases": [],
    "active": true,
    "featured": false,
    "bestseller": 0,
    "explore": true,
    "promoExcluded": false,
    "review": [
      "Marca não informada na tabela."
    ]
  },
  {
    "code": "AM007",
    "brand": "",
    "name": "Sabah Al Ward",
    "gender": "feminino",
    "type": "perfume",
    "family": null,
    "concentration": null,
    "short": "Perfume feminino.",
    "description": "Descrição e notas olfativas serão adicionadas em breve.",
    "notes": null,
    "price": 220.0,
    "refPrice": 220.0,
    "availability": "disponivel",
    "images": [
      "assets/produtos/am007-sabah-al-ward.jpg"
    ],
    "video": null,
    "art": {
      "shape": "tall",
      "glass": "#e8a8b5",
      "liquid": "#e08fa0",
      "cap": "rose",
      "tone": "#f5dbe0"
    },
    "aliases": [],
    "active": true,
    "featured": false,
    "bestseller": 0,
    "explore": true,
    "promoExcluded": false,
    "review": [
      "Marca não informada na tabela."
    ],
    "imageStatus": "foto"
  },
  {
    "code": "AM008",
    "brand": "",
    "name": "Ana Abiyedh Coral",
    "gender": "feminino",
    "type": "perfume",
    "family": null,
    "concentration": null,
    "short": "Perfume feminino.",
    "description": "Descrição e notas olfativas serão adicionadas em breve.",
    "notes": null,
    "price": 220.0,
    "refPrice": 220.0,
    "availability": "disponivel",
    "images": [
      "assets/produtos/am008-ana-abiyedh-coral-provisoria.png"
    ],
    "video": null,
    "art": {
      "shape": "round",
      "glass": "#f2a58e",
      "liquid": "#ee8d72",
      "cap": "rose",
      "tone": "#f8ded5"
    },
    "aliases": [],
    "active": true,
    "featured": false,
    "bestseller": 0,
    "explore": true,
    "promoExcluded": false,
    "review": [
      "Marca não informada na tabela.",
      "Foto provisória: imagem genérica com o nome da marca, sem o frasco. Substituir por uma foto real."
    ],
    "imageStatus": "provisoria"
  },
  {
    "code": "AM009",
    "brand": "Lattafa",
    "name": "Eclaire",
    "gender": "feminino",
    "type": "perfume",
    "family": "gourmand",
    "concentration": "Eau de Parfum",
    "short": "Caramelo, leite e mel — uma sobremesa em perfume.",
    "description": "Caramelo, leite e açúcar na saída; mel e flores brancas no coração; baunilha, praliné e almíscar no fundo. Gourmand, aconchegante e muito doce.",
    "notes": {
      "top": [
        "Caramelo",
        "Leite",
        "Açúcar"
      ],
      "heart": [
        "Mel",
        "Flores brancas"
      ],
      "base": [
        "Baunilha",
        "Praliné",
        "Almíscar"
      ]
    },
    "price": 365.0,
    "refPrice": 365.0,
    "availability": "disponivel",
    "images": [
      "assets/produtos/am009-eclaire.jpg"
    ],
    "video": null,
    "art": {
      "shape": "round",
      "glass": "#e4bf8f",
      "liquid": "#d9a462",
      "cap": "gold",
      "tone": "#f6e6d2"
    },
    "aliases": [
      "eclair",
      "éclair"
    ],
    "active": true,
    "featured": true,
    "bestseller": 0,
    "explore": true,
    "promoExcluded": false,
    "review": [],
    "imageStatus": "foto"
  },
  {
    "code": "AM010",
    "brand": "",
    "name": "Delilah Blanc",
    "gender": "feminino",
    "type": "perfume",
    "family": null,
    "concentration": null,
    "short": "Perfume feminino.",
    "description": "Descrição e notas olfativas serão adicionadas em breve.",
    "notes": null,
    "price": 290.0,
    "refPrice": 290.0,
    "availability": "disponivel",
    "images": [
      "assets/produtos/am010-delilah-blanc.jpg"
    ],
    "video": null,
    "art": {
      "shape": "facet",
      "glass": "#f4f0ea",
      "liquid": "#ece5dc",
      "cap": "gold",
      "tone": "#efebe6"
    },
    "aliases": [],
    "active": true,
    "featured": false,
    "bestseller": 0,
    "explore": true,
    "promoExcluded": false,
    "review": [
      "Marca não informada na tabela."
    ],
    "imageStatus": "foto"
  },
  {
    "code": "AM011",
    "brand": "",
    "name": "Royal Amber",
    "gender": "feminino",
    "type": "perfume",
    "family": null,
    "concentration": null,
    "short": "Perfume feminino.",
    "description": "Descrição e notas olfativas serão adicionadas em breve.",
    "notes": null,
    "price": 670.0,
    "refPrice": 670.0,
    "availability": "disponivel",
    "images": [
      "assets/produtos/am011-royal-amber.jpg"
    ],
    "video": null,
    "art": {
      "shape": "drop",
      "glass": "#c98a3a",
      "liquid": "#b9772a",
      "cap": "gold",
      "tone": "#f3e3cc"
    },
    "aliases": [],
    "active": true,
    "featured": true,
    "bestseller": 0,
    "explore": true,
    "promoExcluded": false,
    "review": [
      "Marca não informada na tabela."
    ],
    "imageStatus": "foto"
  },
  {
    "code": "AM012",
    "brand": "",
    "name": "Ajmal Ehsaas",
    "gender": "feminino",
    "type": "perfume",
    "family": null,
    "concentration": null,
    "short": "Perfume feminino.",
    "description": "Descrição e notas olfativas serão adicionadas em breve.",
    "notes": null,
    "price": 220.0,
    "refPrice": 220.0,
    "availability": "disponivel",
    "images": [],
    "video": null,
    "art": {
      "shape": "square",
      "glass": "#ead0d6",
      "liquid": "#e1b6c0",
      "cap": "rose",
      "tone": "#f5e3e7"
    },
    "aliases": [],
    "active": true,
    "featured": false,
    "bestseller": 0,
    "explore": true,
    "promoExcluded": false,
    "review": [
      "Marca não informada na tabela.",
      "A foto disponível é de outra versão (Ajmal Ehsaas Bloom). Confirme no painel antes de usar."
    ],
    "imageStatus": "variante",
    "variantImage": "assets/produtos/am012-ajmal-ehsaas.jpg"
  },
  {
    "code": "AM013",
    "brand": "",
    "name": "Couer Liv",
    "gender": "feminino",
    "type": "perfume",
    "family": null,
    "concentration": null,
    "short": "Perfume feminino.",
    "description": "Descrição e notas olfativas serão adicionadas em breve.",
    "notes": null,
    "price": 220.0,
    "refPrice": 220.0,
    "availability": "disponivel",
    "images": [],
    "video": null,
    "art": {
      "shape": "square",
      "glass": "#ead0d6",
      "liquid": "#e1b6c0",
      "cap": "rose",
      "tone": "#f5e3e7"
    },
    "aliases": [],
    "active": true,
    "featured": false,
    "bestseller": 0,
    "explore": true,
    "promoExcluded": false,
    "review": [
      "Grafia como na tabela (\"Couer\"); conferir se o correto é \"Coeur\".",
      "Marca não informada na tabela."
    ]
  },
  {
    "code": "AM014",
    "brand": "",
    "name": "Couer Blossom",
    "gender": "feminino",
    "type": "perfume",
    "family": null,
    "concentration": null,
    "short": "Perfume feminino.",
    "description": "Descrição e notas olfativas serão adicionadas em breve.",
    "notes": null,
    "price": 220.0,
    "refPrice": 220.0,
    "availability": "disponivel",
    "images": [],
    "video": null,
    "art": {
      "shape": "slim",
      "glass": "#e3c9b8",
      "liquid": "#d6ae95",
      "cap": "gold",
      "tone": "#f3e6dd"
    },
    "aliases": [],
    "active": true,
    "featured": false,
    "bestseller": 0,
    "explore": true,
    "promoExcluded": false,
    "review": [
      "Grafia como na tabela (\"Couer\"); conferir se o correto é \"Coeur\".",
      "Marca não informada na tabela."
    ]
  },
  {
    "code": "AM015",
    "brand": "",
    "name": "Club de Nuit Woman",
    "gender": "feminino",
    "type": "perfume",
    "family": null,
    "concentration": null,
    "short": "Perfume feminino.",
    "description": "Descrição e notas olfativas serão adicionadas em breve.",
    "notes": null,
    "price": 380.0,
    "refPrice": 380.0,
    "availability": "disponivel",
    "images": [
      "assets/produtos/am015-club-de-nuit-woman.jpg"
    ],
    "video": null,
    "art": {
      "shape": "facet",
      "glass": "#cdbfb4",
      "liquid": "#b9a798",
      "cap": "silver",
      "tone": "#ece6e1"
    },
    "aliases": [],
    "active": true,
    "featured": true,
    "bestseller": 0,
    "explore": true,
    "promoExcluded": false,
    "review": [
      "Marca não informada na tabela."
    ],
    "imageStatus": "foto"
  },
  {
    "code": "AM016",
    "brand": "",
    "name": "Pure Crystal",
    "gender": "feminino",
    "type": "perfume",
    "family": null,
    "concentration": null,
    "short": "Perfume feminino.",
    "description": "Descrição e notas olfativas serão adicionadas em breve.",
    "notes": null,
    "price": 320.0,
    "refPrice": 320.0,
    "availability": "disponivel",
    "images": [
      "assets/produtos/am016-pure-crystal.jpg"
    ],
    "video": null,
    "art": {
      "shape": "facet",
      "glass": "#e9ecef",
      "liquid": "#dfe5ea",
      "cap": "silver",
      "tone": "#edf0f2"
    },
    "aliases": [],
    "active": true,
    "featured": false,
    "bestseller": 0,
    "explore": true,
    "promoExcluded": false,
    "review": [
      "Marca não informada na tabela."
    ],
    "imageStatus": "foto"
  },
  {
    "code": "AM017",
    "brand": "",
    "name": "Mayar Rosa",
    "gender": "feminino",
    "type": "perfume",
    "family": null,
    "concentration": null,
    "short": "Perfume feminino.",
    "description": "Descrição e notas olfativas serão adicionadas em breve.",
    "notes": null,
    "price": 220.0,
    "refPrice": 220.0,
    "availability": "disponivel",
    "images": [],
    "video": null,
    "art": {
      "shape": "slim",
      "glass": "#efb9c3",
      "liquid": "#f4a7b6",
      "cap": "rose",
      "tone": "#f6dadf"
    },
    "aliases": [],
    "active": true,
    "featured": false,
    "bestseller": 0,
    "explore": true,
    "promoExcluded": false,
    "review": [
      "Marca não informada na tabela."
    ]
  },
  {
    "code": "AM018",
    "brand": "",
    "name": "Leonie",
    "gender": "feminino",
    "type": "perfume",
    "family": null,
    "concentration": null,
    "short": "Perfume feminino.",
    "description": "Descrição e notas olfativas serão adicionadas em breve.",
    "notes": null,
    "price": 316.0,
    "refPrice": 316.0,
    "availability": "disponivel",
    "images": [],
    "video": null,
    "art": {
      "shape": "slim",
      "glass": "#e3c9b8",
      "liquid": "#d6ae95",
      "cap": "gold",
      "tone": "#f3e6dd"
    },
    "aliases": [],
    "active": true,
    "featured": false,
    "bestseller": 0,
    "explore": true,
    "promoExcluded": false,
    "review": [
      "Marca não informada na tabela.",
      "A foto disponível é de outra versão (Leonie Intense). Confirme no painel antes de usar."
    ],
    "imageStatus": "variante",
    "variantImage": "assets/produtos/am018-leonie.jpg"
  },
  {
    "code": "AM019",
    "brand": "",
    "name": "Angham Second Song",
    "gender": "feminino",
    "type": "perfume",
    "family": null,
    "concentration": null,
    "short": "Perfume feminino.",
    "description": "Descrição e notas olfativas serão adicionadas em breve.",
    "notes": null,
    "price": 272.0,
    "refPrice": 272.0,
    "availability": "disponivel",
    "images": [
      "assets/produtos/am019-angham-second-song-provisoria.png"
    ],
    "video": null,
    "art": {
      "shape": "tall",
      "glass": "#e8d7c8",
      "liquid": "#dcc1a8",
      "cap": "gold",
      "tone": "#f1e7de"
    },
    "aliases": [],
    "active": true,
    "featured": false,
    "bestseller": 0,
    "explore": true,
    "promoExcluded": false,
    "review": [
      "Marca não informada na tabela.",
      "Foto provisória: imagem genérica com o nome da marca, sem o frasco. Substituir por uma foto real."
    ],
    "imageStatus": "provisoria"
  },
  {
    "code": "AM020",
    "brand": "",
    "name": "Kit Coral",
    "gender": "feminino",
    "type": "kit",
    "family": null,
    "concentration": null,
    "short": "Kit feminino.",
    "description": "Descrição e notas olfativas serão adicionadas em breve.",
    "notes": null,
    "price": 270.0,
    "refPrice": 270.0,
    "availability": "disponivel",
    "images": [],
    "video": null,
    "art": {
      "shape": "tall",
      "glass": "#f2a58e",
      "liquid": "#ee8d72",
      "cap": "rose",
      "tone": "#f8ded5"
    },
    "aliases": [],
    "active": true,
    "featured": false,
    "bestseller": 0,
    "explore": false,
    "promoExcluded": false,
    "review": [
      "Conferir o conteúdo do kit.",
      "Marca não informada na tabela."
    ]
  },
  {
    "code": "AM021",
    "brand": "",
    "name": "Ana Abiyedh Branco",
    "gender": "feminino",
    "type": "perfume",
    "family": null,
    "concentration": null,
    "short": "Perfume feminino.",
    "description": "Descrição e notas olfativas serão adicionadas em breve.",
    "notes": null,
    "price": 160.0,
    "refPrice": 160.0,
    "availability": "disponivel",
    "images": [],
    "video": null,
    "art": {
      "shape": "square",
      "glass": "#f3efe9",
      "liquid": "#ebe4da",
      "cap": "silver",
      "tone": "#eeeae5"
    },
    "aliases": [],
    "active": true,
    "featured": false,
    "bestseller": 0,
    "explore": true,
    "promoExcluded": false,
    "review": [
      "Marca não informada na tabela."
    ]
  },
  {
    "code": "AM022",
    "brand": "",
    "name": "Ana Abiyedh Passion",
    "gender": "feminino",
    "type": "perfume",
    "family": null,
    "concentration": null,
    "short": "Perfume feminino.",
    "description": "Descrição e notas olfativas serão adicionadas em breve.",
    "notes": null,
    "price": 180.0,
    "refPrice": 180.0,
    "availability": "disponivel",
    "images": [],
    "video": null,
    "art": {
      "shape": "facet",
      "glass": "#d9667a",
      "liquid": "#cc4f66",
      "cap": "rose",
      "tone": "#f5d9de"
    },
    "aliases": [],
    "active": true,
    "featured": false,
    "bestseller": 0,
    "explore": true,
    "promoExcluded": false,
    "review": [
      "Marca não informada na tabela."
    ]
  },
  {
    "code": "AM023",
    "brand": "",
    "name": "Maryam",
    "gender": "feminino",
    "type": "perfume",
    "family": null,
    "concentration": null,
    "short": "Perfume feminino.",
    "description": "Descrição e notas olfativas serão adicionadas em breve.",
    "notes": null,
    "price": 140.0,
    "refPrice": 140.0,
    "availability": "disponivel",
    "images": [],
    "video": null,
    "art": {
      "shape": "facet",
      "glass": "#cdbfb4",
      "liquid": "#b9a798",
      "cap": "silver",
      "tone": "#ece6e1"
    },
    "aliases": [],
    "active": true,
    "featured": false,
    "bestseller": 0,
    "explore": true,
    "promoExcluded": false,
    "review": [
      "Marca não informada na tabela."
    ]
  },
  {
    "code": "AM024",
    "brand": "",
    "name": "Happy Brush",
    "gender": "feminino",
    "type": "perfume",
    "family": null,
    "concentration": null,
    "short": "Perfume feminino.",
    "description": "Descrição e notas olfativas serão adicionadas em breve.",
    "notes": null,
    "price": 130.0,
    "refPrice": 130.0,
    "availability": "disponivel",
    "images": [],
    "video": null,
    "art": {
      "shape": "round",
      "glass": "#d9c3a5",
      "liquid": "#c9ab83",
      "cap": "gold",
      "tone": "#efe5d7"
    },
    "aliases": [],
    "active": true,
    "featured": false,
    "bestseller": 0,
    "explore": true,
    "promoExcluded": false,
    "review": [
      "Marca não informada na tabela."
    ]
  },
  {
    "code": "AM025",
    "brand": "",
    "name": "Narissa Ruby",
    "gender": "feminino",
    "type": "perfume",
    "family": null,
    "concentration": null,
    "short": "Perfume feminino.",
    "description": "Descrição e notas olfativas serão adicionadas em breve.",
    "notes": null,
    "price": 145.0,
    "refPrice": 145.0,
    "availability": "disponivel",
    "images": [],
    "video": null,
    "art": {
      "shape": "square",
      "glass": "#b8434f",
      "liquid": "#a7333f",
      "cap": "gold",
      "tone": "#f2dadb"
    },
    "aliases": [],
    "active": true,
    "featured": false,
    "bestseller": 0,
    "explore": true,
    "promoExcluded": false,
    "review": [
      "Marca não informada na tabela."
    ]
  },
  {
    "code": "AM026",
    "brand": "",
    "name": "Rave Nora",
    "gender": "feminino",
    "type": "perfume",
    "family": null,
    "concentration": null,
    "short": "Perfume feminino.",
    "description": "Descrição e notas olfativas serão adicionadas em breve.",
    "notes": null,
    "price": 190.0,
    "refPrice": 190.0,
    "availability": "disponivel",
    "images": [],
    "video": null,
    "art": {
      "shape": "tall",
      "glass": "#e8d7c8",
      "liquid": "#dcc1a8",
      "cap": "gold",
      "tone": "#f1e7de"
    },
    "aliases": [],
    "active": true,
    "featured": false,
    "bestseller": 0,
    "explore": true,
    "promoExcluded": false,
    "review": [
      "Marca não informada na tabela."
    ]
  },
  {
    "code": "AM027",
    "brand": "",
    "name": "Afterglow Petal Rush",
    "gender": "feminino",
    "type": "perfume",
    "family": null,
    "concentration": null,
    "short": "Perfume feminino.",
    "description": "Descrição e notas olfativas serão adicionadas em breve.",
    "notes": null,
    "price": 200.0,
    "refPrice": 200.0,
    "availability": "disponivel",
    "images": [],
    "video": null,
    "art": {
      "shape": "square",
      "glass": "#ead0d6",
      "liquid": "#e1b6c0",
      "cap": "rose",
      "tone": "#f5e3e7"
    },
    "aliases": [],
    "active": true,
    "featured": false,
    "bestseller": 0,
    "explore": true,
    "promoExcluded": false,
    "review": [
      "Marca não informada na tabela."
    ]
  },
  {
    "code": "AM028",
    "brand": "",
    "name": "Crystalite",
    "gender": "feminino",
    "type": "perfume",
    "family": null,
    "concentration": null,
    "short": "Perfume feminino.",
    "description": "Descrição e notas olfativas serão adicionadas em breve.",
    "notes": null,
    "price": 140.0,
    "refPrice": 140.0,
    "availability": "disponivel",
    "images": [],
    "video": null,
    "art": {
      "shape": "facet",
      "glass": "#e9ecef",
      "liquid": "#dfe5ea",
      "cap": "silver",
      "tone": "#edf0f2"
    },
    "aliases": [],
    "active": true,
    "featured": false,
    "bestseller": 0,
    "explore": true,
    "promoExcluded": false,
    "review": [
      "Marca não informada na tabela."
    ]
  },
  {
    "code": "AM029",
    "brand": "",
    "name": "Enchante Femme",
    "gender": "feminino",
    "type": "perfume",
    "family": null,
    "concentration": null,
    "short": "Perfume feminino.",
    "description": "Descrição e notas olfativas serão adicionadas em breve.",
    "notes": null,
    "price": 140.0,
    "refPrice": 140.0,
    "availability": "disponivel",
    "images": [],
    "video": null,
    "art": {
      "shape": "square",
      "glass": "#ead0d6",
      "liquid": "#e1b6c0",
      "cap": "rose",
      "tone": "#f5e3e7"
    },
    "aliases": [],
    "active": true,
    "featured": false,
    "bestseller": 0,
    "explore": true,
    "promoExcluded": false,
    "review": [
      "Marca não informada na tabela."
    ]
  },
  {
    "code": "AM030",
    "brand": "",
    "name": "Hopeful",
    "gender": "feminino",
    "type": "perfume",
    "family": null,
    "concentration": null,
    "short": "Perfume feminino.",
    "description": "Descrição e notas olfativas serão adicionadas em breve.",
    "notes": null,
    "price": 140.0,
    "refPrice": 140.0,
    "availability": "disponivel",
    "images": [],
    "video": null,
    "art": {
      "shape": "tall",
      "glass": "#e8d7c8",
      "liquid": "#dcc1a8",
      "cap": "gold",
      "tone": "#f1e7de"
    },
    "aliases": [],
    "active": true,
    "featured": false,
    "bestseller": 0,
    "explore": true,
    "promoExcluded": false,
    "review": [
      "Marca não informada na tabela."
    ]
  },
  {
    "code": "AM031",
    "brand": "",
    "name": "Body C. Safeer",
    "gender": "feminino",
    "type": "body-cream",
    "family": null,
    "concentration": null,
    "short": "Body cream feminino.",
    "description": "Descrição e notas olfativas serão adicionadas em breve.",
    "notes": null,
    "price": 128.0,
    "refPrice": 128.0,
    "availability": "disponivel",
    "images": [],
    "video": null,
    "art": {
      "shape": "round",
      "glass": "#e8d7c8",
      "liquid": "#dcc1a8",
      "cap": "gold",
      "tone": "#f1e7de"
    },
    "aliases": [],
    "active": true,
    "featured": false,
    "bestseller": 0,
    "explore": false,
    "promoExcluded": false,
    "review": [
      "Marca não informada na tabela."
    ]
  },
  {
    "code": "AM032",
    "brand": "",
    "name": "Body C. Pink",
    "gender": "feminino",
    "type": "body-cream",
    "family": null,
    "concentration": null,
    "short": "Body cream feminino.",
    "description": "Descrição e notas olfativas serão adicionadas em breve.",
    "notes": null,
    "price": 128.0,
    "refPrice": 128.0,
    "availability": "disponivel",
    "images": [],
    "video": null,
    "art": {
      "shape": "round",
      "glass": "#f2bccb",
      "liquid": "#ef9fb5",
      "cap": "rose",
      "tone": "#f7dde4"
    },
    "aliases": [],
    "active": true,
    "featured": false,
    "bestseller": 0,
    "explore": false,
    "promoExcluded": false,
    "review": [
      "Marca não informada na tabela."
    ]
  },
  {
    "code": "AM033",
    "brand": "",
    "name": "Body C. Athena",
    "gender": "feminino",
    "type": "body-cream",
    "family": null,
    "concentration": null,
    "short": "Body cream feminino.",
    "description": "Descrição e notas olfativas serão adicionadas em breve.",
    "notes": null,
    "price": 128.0,
    "refPrice": 128.0,
    "availability": "disponivel",
    "images": [],
    "video": null,
    "art": {
      "shape": "round",
      "glass": "#e8d7c8",
      "liquid": "#dcc1a8",
      "cap": "gold",
      "tone": "#f1e7de"
    },
    "aliases": [],
    "active": true,
    "featured": false,
    "bestseller": 0,
    "explore": false,
    "promoExcluded": false,
    "review": [
      "Marca não informada na tabela."
    ]
  },
  {
    "code": "AM034",
    "brand": "",
    "name": "Body Sp. Athena",
    "gender": "feminino",
    "type": "body-splash",
    "family": null,
    "concentration": null,
    "short": "Body splash feminino.",
    "description": "Descrição e notas olfativas serão adicionadas em breve.",
    "notes": null,
    "price": 120.0,
    "refPrice": 120.0,
    "availability": "disponivel",
    "images": [],
    "video": null,
    "art": {
      "shape": "slim",
      "glass": "#ead0d6",
      "liquid": "#e1b6c0",
      "cap": "rose",
      "tone": "#f5e3e7"
    },
    "aliases": [],
    "active": true,
    "featured": false,
    "bestseller": 0,
    "explore": false,
    "promoExcluded": false,
    "review": [
      "Marca não informada na tabela."
    ]
  },
  {
    "code": "AM035",
    "brand": "",
    "name": "Body Sp. Philos Rosso",
    "gender": "feminino",
    "type": "body-splash",
    "family": null,
    "concentration": null,
    "short": "Body splash feminino.",
    "description": "Descrição e notas olfativas serão adicionadas em breve.",
    "notes": null,
    "price": 120.0,
    "refPrice": 120.0,
    "availability": "disponivel",
    "images": [],
    "video": null,
    "art": {
      "shape": "slim",
      "glass": "#e8d7c8",
      "liquid": "#dcc1a8",
      "cap": "gold",
      "tone": "#f1e7de"
    },
    "aliases": [],
    "active": true,
    "featured": false,
    "bestseller": 0,
    "explore": false,
    "promoExcluded": false,
    "review": [
      "Marca não informada na tabela."
    ]
  },
  {
    "code": "AM036",
    "brand": "",
    "name": "Body Sp. Glacier Bella",
    "gender": "feminino",
    "type": "body-splash",
    "family": null,
    "concentration": null,
    "short": "Body splash feminino.",
    "description": "Descrição e notas olfativas serão adicionadas em breve.",
    "notes": null,
    "price": 120.0,
    "refPrice": 120.0,
    "availability": "disponivel",
    "images": [],
    "video": null,
    "art": {
      "shape": "slim",
      "glass": "#b8d3de",
      "liquid": "#9cc0cf",
      "cap": "silver",
      "tone": "#e3edf1"
    },
    "aliases": [],
    "active": true,
    "featured": false,
    "bestseller": 0,
    "explore": false,
    "promoExcluded": false,
    "review": [
      "Marca não informada na tabela."
    ]
  },
  {
    "code": "AM037",
    "brand": "",
    "name": "Fakhar Gold",
    "gender": "masculino",
    "type": "perfume",
    "family": null,
    "concentration": null,
    "short": "Perfume masculino.",
    "description": "Descrição e notas olfativas serão adicionadas em breve.",
    "notes": null,
    "price": 252.0,
    "refPrice": 252.0,
    "availability": "disponivel",
    "images": [
      "assets/produtos/am037-fakhar-gold.jpg"
    ],
    "video": null,
    "art": {
      "shape": "tall",
      "glass": "#d8b35f",
      "liquid": "#cfa041",
      "cap": "gold",
      "tone": "#f2e7cf"
    },
    "aliases": [],
    "active": true,
    "featured": false,
    "bestseller": 0,
    "explore": true,
    "promoExcluded": false,
    "review": [
      "Marca não informada na tabela."
    ],
    "imageStatus": "foto"
  },
  {
    "code": "AM038",
    "brand": "",
    "name": "Musamam Black Intense",
    "gender": "masculino",
    "type": "perfume",
    "family": null,
    "concentration": null,
    "short": "Perfume masculino.",
    "description": "Descrição e notas olfativas serão adicionadas em breve.",
    "notes": null,
    "price": 510.0,
    "refPrice": 510.0,
    "availability": "disponivel",
    "images": [
      "assets/produtos/am038-musamam-black-intense.jpg"
    ],
    "video": null,
    "art": {
      "shape": "facet",
      "glass": "#232027",
      "liquid": "#33303a",
      "cap": "silver",
      "tone": "#e6e2e4"
    },
    "aliases": [],
    "active": true,
    "featured": true,
    "bestseller": 0,
    "explore": true,
    "promoExcluded": false,
    "review": [
      "Marca não informada na tabela."
    ],
    "imageStatus": "foto"
  },
  {
    "code": "AM039",
    "brand": "",
    "name": "Niche Nadira",
    "gender": "masculino",
    "type": "perfume",
    "family": null,
    "concentration": null,
    "short": "Perfume masculino.",
    "description": "Descrição e notas olfativas serão adicionadas em breve.",
    "notes": null,
    "price": 272.0,
    "refPrice": 272.0,
    "availability": "disponivel",
    "images": [
      "assets/produtos/am039-niche-nadira.jpg"
    ],
    "video": null,
    "art": {
      "shape": "square",
      "glass": "#ead0d6",
      "liquid": "#e1b6c0",
      "cap": "rose",
      "tone": "#f5e3e7"
    },
    "aliases": [],
    "active": true,
    "featured": false,
    "bestseller": 0,
    "explore": true,
    "promoExcluded": false,
    "review": [
      "Marca não informada na tabela."
    ],
    "imageStatus": "foto"
  },
  {
    "code": "AM040",
    "brand": "",
    "name": "Niche Safeer",
    "gender": "masculino",
    "type": "perfume",
    "family": null,
    "concentration": null,
    "short": "Perfume masculino.",
    "description": "Descrição e notas olfativas serão adicionadas em breve.",
    "notes": null,
    "price": 306.0,
    "refPrice": 306.0,
    "availability": "disponivel",
    "images": [
      "assets/produtos/am040-niche-safeer.jpg"
    ],
    "video": null,
    "art": {
      "shape": "square",
      "glass": "#ead0d6",
      "liquid": "#e1b6c0",
      "cap": "rose",
      "tone": "#f5e3e7"
    },
    "aliases": [],
    "active": true,
    "featured": false,
    "bestseller": 0,
    "explore": true,
    "promoExcluded": false,
    "review": [
      "Marca não informada na tabela."
    ],
    "imageStatus": "foto"
  },
  {
    "code": "AM041",
    "brand": "",
    "name": "Khamrah Preto",
    "gender": "masculino",
    "type": "perfume",
    "family": null,
    "concentration": null,
    "short": "Perfume masculino.",
    "description": "Descrição e notas olfativas serão adicionadas em breve.",
    "notes": null,
    "price": 234.0,
    "refPrice": 234.0,
    "availability": "disponivel",
    "images": [],
    "video": null,
    "art": {
      "shape": "drop",
      "glass": "#2b2421",
      "liquid": "#3a2d26",
      "cap": "gold",
      "tone": "#ebe3da"
    },
    "aliases": [],
    "active": true,
    "featured": false,
    "bestseller": 0,
    "explore": true,
    "promoExcluded": false,
    "review": [
      "Marca não informada na tabela."
    ]
  },
  {
    "code": "AM042",
    "brand": "",
    "name": "Khamrah Waha",
    "gender": "masculino",
    "type": "perfume",
    "family": null,
    "concentration": null,
    "short": "Perfume masculino.",
    "description": "Descrição e notas olfativas serão adicionadas em breve.",
    "notes": null,
    "price": 360.0,
    "refPrice": 360.0,
    "availability": "disponivel",
    "images": [
      "assets/produtos/am042-khamrah-waha.jpg"
    ],
    "video": null,
    "art": {
      "shape": "facet",
      "glass": "#b0682e",
      "liquid": "#c9792f",
      "cap": "gold",
      "tone": "#f0dfcc"
    },
    "aliases": [],
    "active": true,
    "featured": true,
    "bestseller": 0,
    "explore": true,
    "promoExcluded": false,
    "review": [
      "Marca não informada na tabela."
    ],
    "imageStatus": "foto"
  },
  {
    "code": "AM043",
    "brand": "Lattafa",
    "name": "Khamrah Qahwa",
    "gender": "masculino",
    "type": "perfume",
    "family": "gourmand",
    "concentration": "Eau de Parfum",
    "short": "A versão com café árabe da linha Khamrah.",
    "description": "Canela, cardamomo e gengibre na saída; praliné, frutas cristalizadas e flores brancas no coração; baunilha, café, fava tonka, benjoim e almíscar no fundo.",
    "notes": {
      "top": [
        "Canela",
        "Cardamomo",
        "Gengibre"
      ],
      "heart": [
        "Praliné",
        "Frutas cristalizadas",
        "Flores brancas"
      ],
      "base": [
        "Baunilha",
        "Café",
        "Fava tonka",
        "Benjoim",
        "Almíscar"
      ]
    },
    "price": 221.0,
    "refPrice": 221.0,
    "availability": "disponivel",
    "images": [
      "assets/produtos/am043-khamrah-qahwa.jpg"
    ],
    "video": null,
    "art": {
      "shape": "facet",
      "glass": "#5d3b27",
      "liquid": "#6e4529",
      "cap": "gold",
      "tone": "#ebdccb"
    },
    "aliases": [
      "qahwa",
      "khamrah cafe"
    ],
    "active": true,
    "featured": false,
    "bestseller": 2,
    "explore": true,
    "promoExcluded": false,
    "review": [],
    "imageStatus": "foto"
  },
  {
    "code": "AM044",
    "brand": "",
    "name": "Asad Preto",
    "gender": "masculino",
    "type": "perfume",
    "family": null,
    "concentration": null,
    "short": "Perfume masculino.",
    "description": "Descrição e notas olfativas serão adicionadas em breve.",
    "notes": null,
    "price": 288.0,
    "refPrice": 288.0,
    "availability": "disponivel",
    "images": [
      "assets/produtos/am044-asad-preto.jpg"
    ],
    "video": null,
    "art": {
      "shape": "tall",
      "glass": "#2b2421",
      "liquid": "#3a2d26",
      "cap": "gold",
      "tone": "#ebe3da"
    },
    "aliases": [],
    "active": true,
    "featured": false,
    "bestseller": 0,
    "explore": true,
    "promoExcluded": false,
    "review": [
      "Marca não informada na tabela.",
      "Foto cadastrada na planilha como \"Asad\". Confirme que é a mesma versão de \"Asad Preto\"."
    ],
    "imageStatus": "foto"
  },
  {
    "code": "AM045",
    "brand": "",
    "name": "Asad Elixir",
    "gender": "masculino",
    "type": "perfume",
    "family": null,
    "concentration": null,
    "short": "Perfume masculino.",
    "description": "Descrição e notas olfativas serão adicionadas em breve.",
    "notes": null,
    "price": 315.0,
    "refPrice": 315.0,
    "availability": "disponivel",
    "images": [
      "assets/produtos/am045-asad-elixir.jpg"
    ],
    "video": null,
    "art": {
      "shape": "drop",
      "glass": "#8a3b46",
      "liquid": "#7a2f3a",
      "cap": "gold",
      "tone": "#efdadb"
    },
    "aliases": [],
    "active": true,
    "featured": true,
    "bestseller": 0,
    "explore": true,
    "promoExcluded": false,
    "review": [
      "Marca não informada na tabela."
    ],
    "imageStatus": "foto"
  },
  {
    "code": "AM046",
    "brand": "",
    "name": "Whinners Trophy",
    "gender": "masculino",
    "type": "perfume",
    "family": null,
    "concentration": null,
    "short": "Perfume masculino.",
    "description": "Descrição e notas olfativas serão adicionadas em breve.",
    "notes": null,
    "price": 233.0,
    "refPrice": 233.0,
    "availability": "disponivel",
    "images": [],
    "video": null,
    "art": {
      "shape": "facet",
      "glass": "#cdbfb4",
      "liquid": "#b9a798",
      "cap": "silver",
      "tone": "#ece6e1"
    },
    "aliases": [],
    "active": true,
    "featured": false,
    "bestseller": 0,
    "explore": true,
    "promoExcluded": false,
    "review": [
      "Grafia como na tabela (\"Whinners\"); conferir se o correto é \"Winners\".",
      "Marca não informada na tabela.",
      "A foto disponível é de outra versão (Winners Trophy Gold). Confirme no painel antes de usar."
    ],
    "imageStatus": "variante",
    "variantImage": "assets/produtos/am046-whinners-trophy.jpg"
  },
  {
    "code": "AM047",
    "brand": "",
    "name": "Whinners Trophy Silver",
    "gender": "masculino",
    "type": "perfume",
    "family": null,
    "concentration": null,
    "short": "Perfume masculino.",
    "description": "Descrição e notas olfativas serão adicionadas em breve.",
    "notes": null,
    "price": 250.0,
    "refPrice": 250.0,
    "availability": "disponivel",
    "images": [],
    "video": null,
    "art": {
      "shape": "tall",
      "glass": "#cfd2d4",
      "liquid": "#b9bdc0",
      "cap": "silver",
      "tone": "#e8e9ea"
    },
    "aliases": [],
    "active": true,
    "featured": false,
    "bestseller": 0,
    "explore": true,
    "promoExcluded": false,
    "review": [
      "Grafia como na tabela (\"Whinners\"); conferir se o correto é \"Winners\".",
      "Marca não informada na tabela."
    ]
  },
  {
    "code": "AM048",
    "brand": "Armaf",
    "name": "Club de Nuit Intense Man",
    "gender": "masculino",
    "type": "perfume",
    "family": "frutado",
    "concentration": null,
    "short": "Cítrico, frutado e amadeirado.",
    "description": "Limão, abacaxi, bergamota, groselha-preta e maçã na saída; bétula, jasmim e rosa no coração; almíscar, âmbar cinza, patchouli e baunilha no fundo.",
    "notes": {
      "top": [
        "Limão",
        "Abacaxi",
        "Bergamota",
        "Groselha-preta",
        "Maçã"
      ],
      "heart": [
        "Bétula",
        "Jasmim",
        "Rosa"
      ],
      "base": [
        "Almíscar",
        "Âmbar cinza",
        "Patchouli",
        "Baunilha"
      ]
    },
    "price": 344.0,
    "refPrice": 344.0,
    "availability": "disponivel",
    "images": [
      "assets/produtos/am048-club-de-nuit-intense-man-provisoria.png"
    ],
    "video": null,
    "art": {
      "shape": "slim",
      "glass": "#1e1e20",
      "liquid": "#2a2a2d",
      "cap": "black",
      "tone": "#e4e1dd"
    },
    "aliases": [
      "cdni",
      "club de nuit",
      "clube de nuit"
    ],
    "active": true,
    "featured": false,
    "bestseller": 3,
    "explore": true,
    "promoExcluded": false,
    "review": [
      "Foto provisória: imagem genérica com o nome da marca, sem o frasco. Substituir por uma foto real."
    ],
    "imageStatus": "provisoria"
  },
  {
    "code": "AM049",
    "brand": "",
    "name": "Al Noble Ameer",
    "gender": "masculino",
    "type": "perfume",
    "family": null,
    "concentration": null,
    "short": "Perfume masculino.",
    "description": "Descrição e notas olfativas serão adicionadas em breve.",
    "notes": null,
    "price": 190.0,
    "refPrice": 190.0,
    "availability": "disponivel",
    "images": [
      "assets/produtos/am049-al-noble-ameer.jpg"
    ],
    "video": null,
    "art": {
      "shape": "tall",
      "glass": "#e8d7c8",
      "liquid": "#dcc1a8",
      "cap": "gold",
      "tone": "#f1e7de"
    },
    "aliases": [],
    "active": true,
    "featured": false,
    "bestseller": 0,
    "explore": true,
    "promoExcluded": false,
    "review": [
      "Marca não informada na tabela."
    ],
    "imageStatus": "foto"
  },
  {
    "code": "AM050",
    "brand": "",
    "name": "Al Noble Wazeer",
    "gender": "masculino",
    "type": "perfume",
    "family": null,
    "concentration": null,
    "short": "Perfume masculino.",
    "description": "Descrição e notas olfativas serão adicionadas em breve.",
    "notes": null,
    "price": 190.0,
    "refPrice": 190.0,
    "availability": "disponivel",
    "images": [
      "assets/produtos/am050-al-noble-wazeer.jpg"
    ],
    "video": null,
    "art": {
      "shape": "slim",
      "glass": "#e3c9b8",
      "liquid": "#d6ae95",
      "cap": "gold",
      "tone": "#f3e6dd"
    },
    "aliases": [],
    "active": true,
    "featured": false,
    "bestseller": 0,
    "explore": true,
    "promoExcluded": false,
    "review": [
      "Marca não informada na tabela."
    ],
    "imageStatus": "foto"
  },
  {
    "code": "AM051",
    "brand": "",
    "name": "Attar Al Wesal",
    "gender": "masculino",
    "type": "perfume",
    "family": null,
    "concentration": null,
    "short": "Perfume masculino.",
    "description": "Descrição e notas olfativas serão adicionadas em breve.",
    "notes": null,
    "price": 200.0,
    "refPrice": 200.0,
    "availability": "disponivel",
    "images": [
      "assets/produtos/am051-attar-al-wesal.jpg"
    ],
    "video": null,
    "art": {
      "shape": "tall",
      "glass": "#e8d7c8",
      "liquid": "#dcc1a8",
      "cap": "gold",
      "tone": "#f1e7de"
    },
    "aliases": [],
    "active": true,
    "featured": false,
    "bestseller": 0,
    "explore": true,
    "promoExcluded": false,
    "review": [
      "Marca não informada na tabela."
    ],
    "imageStatus": "foto"
  },
  {
    "code": "AM052",
    "brand": "",
    "name": "Salvo Elixir",
    "gender": "masculino",
    "type": "perfume",
    "family": null,
    "concentration": null,
    "short": "Perfume masculino.",
    "description": "Descrição e notas olfativas serão adicionadas em breve.",
    "notes": null,
    "price": 216.0,
    "refPrice": 216.0,
    "availability": "disponivel",
    "images": [
      "assets/produtos/am052-salvo-elixir.jpg"
    ],
    "video": null,
    "art": {
      "shape": "tall",
      "glass": "#8a3b46",
      "liquid": "#7a2f3a",
      "cap": "gold",
      "tone": "#efdadb"
    },
    "aliases": [],
    "active": true,
    "featured": false,
    "bestseller": 0,
    "explore": true,
    "promoExcluded": false,
    "review": [
      "Marca não informada na tabela."
    ],
    "imageStatus": "foto"
  },
  {
    "code": "AM053",
    "brand": "",
    "name": "Black Sapphire",
    "gender": "masculino",
    "type": "perfume",
    "family": null,
    "concentration": null,
    "short": "Perfume masculino.",
    "description": "Descrição e notas olfativas serão adicionadas em breve.",
    "notes": null,
    "price": 140.0,
    "refPrice": 140.0,
    "availability": "disponivel",
    "images": [],
    "video": null,
    "art": {
      "shape": "facet",
      "glass": "#232027",
      "liquid": "#33303a",
      "cap": "silver",
      "tone": "#e6e2e4"
    },
    "aliases": [],
    "active": true,
    "featured": false,
    "bestseller": 0,
    "explore": true,
    "promoExcluded": false,
    "review": [
      "Marca não informada na tabela."
    ]
  },
  {
    "code": "AM054",
    "brand": "",
    "name": "Moondrift",
    "gender": "masculino",
    "type": "perfume",
    "family": null,
    "concentration": null,
    "short": "Perfume masculino.",
    "description": "Descrição e notas olfativas serão adicionadas em breve.",
    "notes": null,
    "price": 180.0,
    "refPrice": 180.0,
    "availability": "disponivel",
    "images": [],
    "video": null,
    "art": {
      "shape": "tall",
      "glass": "#e8d7c8",
      "liquid": "#dcc1a8",
      "cap": "gold",
      "tone": "#f1e7de"
    },
    "aliases": [],
    "active": true,
    "featured": false,
    "bestseller": 0,
    "explore": true,
    "promoExcluded": false,
    "review": [
      "Marca não informada na tabela."
    ]
  },
  {
    "code": "AM055",
    "brand": "",
    "name": "Drive for Men",
    "gender": "masculino",
    "type": "perfume",
    "family": null,
    "concentration": null,
    "short": "Perfume masculino.",
    "description": "Descrição e notas olfativas serão adicionadas em breve.",
    "notes": null,
    "price": 140.0,
    "refPrice": 140.0,
    "availability": "disponivel",
    "images": [],
    "video": null,
    "art": {
      "shape": "round",
      "glass": "#d9c3a5",
      "liquid": "#c9ab83",
      "cap": "gold",
      "tone": "#efe5d7"
    },
    "aliases": [],
    "active": true,
    "featured": false,
    "bestseller": 0,
    "explore": true,
    "promoExcluded": false,
    "review": [
      "Marca não informada na tabela."
    ]
  },
  {
    "code": "AM056",
    "brand": "",
    "name": "Hayaati Black Maison",
    "gender": "masculino",
    "type": "perfume",
    "family": null,
    "concentration": null,
    "short": "Perfume masculino.",
    "description": "Descrição e notas olfativas serão adicionadas em breve.",
    "notes": null,
    "price": 180.0,
    "refPrice": 180.0,
    "availability": "disponivel",
    "images": [
      "assets/produtos/am056-hayaati-black-maison.jpg"
    ],
    "video": null,
    "art": {
      "shape": "drop",
      "glass": "#232027",
      "liquid": "#33303a",
      "cap": "silver",
      "tone": "#e6e2e4"
    },
    "aliases": [],
    "active": true,
    "featured": false,
    "bestseller": 0,
    "explore": true,
    "promoExcluded": false,
    "review": [
      "Marca não informada na tabela.",
      "Foto cadastrada na planilha como \"Hayaati Black\". Confirme que é a mesma versão de \"Hayaati Black Maison\"."
    ],
    "imageStatus": "foto"
  },
  {
    "code": "AM057",
    "brand": "",
    "name": "Philos Centro",
    "gender": "masculino",
    "type": "perfume",
    "family": null,
    "concentration": null,
    "short": "Perfume masculino.",
    "description": "Descrição e notas olfativas serão adicionadas em breve.",
    "notes": null,
    "price": 140.0,
    "refPrice": 140.0,
    "availability": "disponivel",
    "images": [],
    "video": null,
    "art": {
      "shape": "slim",
      "glass": "#e3c9b8",
      "liquid": "#d6ae95",
      "cap": "gold",
      "tone": "#f3e6dd"
    },
    "aliases": [],
    "active": true,
    "featured": false,
    "bestseller": 0,
    "explore": true,
    "promoExcluded": false,
    "review": [
      "Marca não informada na tabela."
    ]
  },
  {
    "code": "AM058",
    "brand": "",
    "name": "Hadi",
    "gender": "masculino",
    "type": "perfume",
    "family": null,
    "concentration": null,
    "short": "Perfume masculino.",
    "description": "Descrição e notas olfativas serão adicionadas em breve.",
    "notes": null,
    "price": 140.0,
    "refPrice": 140.0,
    "availability": "disponivel",
    "images": [],
    "video": null,
    "art": {
      "shape": "tall",
      "glass": "#e8d7c8",
      "liquid": "#dcc1a8",
      "cap": "gold",
      "tone": "#f1e7de"
    },
    "aliases": [],
    "active": true,
    "featured": false,
    "bestseller": 0,
    "explore": true,
    "promoExcluded": false,
    "review": [
      "Marca não informada na tabela."
    ]
  },
  {
    "code": "AM059",
    "brand": "",
    "name": "Nº 2 Men",
    "gender": "masculino",
    "type": "perfume",
    "family": null,
    "concentration": null,
    "short": "Perfume masculino.",
    "description": "Descrição e notas olfativas serão adicionadas em breve.",
    "notes": null,
    "price": 200.0,
    "refPrice": 200.0,
    "availability": "disponivel",
    "images": [
      "assets/produtos/am059-n-2-men.jpg"
    ],
    "video": null,
    "art": {
      "shape": "square",
      "glass": "#ead0d6",
      "liquid": "#e1b6c0",
      "cap": "rose",
      "tone": "#f5e3e7"
    },
    "aliases": [],
    "active": true,
    "featured": false,
    "bestseller": 0,
    "explore": true,
    "promoExcluded": false,
    "review": [
      "Marca não informada na tabela."
    ],
    "imageStatus": "foto"
  },
  {
    "code": "AM060",
    "brand": "",
    "name": "Evento",
    "gender": "masculino",
    "type": "perfume",
    "family": null,
    "concentration": null,
    "short": "Perfume masculino.",
    "description": "Descrição e notas olfativas serão adicionadas em breve.",
    "notes": null,
    "price": 140.0,
    "refPrice": 140.0,
    "availability": "disponivel",
    "images": [],
    "video": null,
    "art": {
      "shape": "facet",
      "glass": "#cdbfb4",
      "liquid": "#b9a798",
      "cap": "silver",
      "tone": "#ece6e1"
    },
    "aliases": [],
    "active": true,
    "featured": false,
    "bestseller": 0,
    "explore": true,
    "promoExcluded": false,
    "review": [
      "Marca não informada na tabela."
    ]
  },
  {
    "code": "AM061",
    "brand": "",
    "name": "Glacier Bold",
    "gender": "masculino",
    "type": "perfume",
    "family": null,
    "concentration": null,
    "short": "Perfume masculino.",
    "description": "Descrição e notas olfativas serão adicionadas em breve.",
    "notes": null,
    "price": 170.0,
    "refPrice": 170.0,
    "availability": "disponivel",
    "images": [
      "assets/produtos/am061-glacier-bold.jpg"
    ],
    "video": null,
    "art": {
      "shape": "round",
      "glass": "#b8d3de",
      "liquid": "#9cc0cf",
      "cap": "silver",
      "tone": "#e3edf1"
    },
    "aliases": [],
    "active": true,
    "featured": false,
    "bestseller": 0,
    "explore": true,
    "promoExcluded": false,
    "review": [
      "Marca não informada na tabela."
    ],
    "imageStatus": "foto"
  },
  {
    "code": "AM062",
    "brand": "",
    "name": "Rave Black",
    "gender": "masculino",
    "type": "perfume",
    "family": null,
    "concentration": null,
    "short": "Perfume masculino.",
    "description": "Descrição e notas olfativas serão adicionadas em breve.",
    "notes": null,
    "price": 188.0,
    "refPrice": 188.0,
    "availability": "disponivel",
    "images": [],
    "video": null,
    "art": {
      "shape": "square",
      "glass": "#232027",
      "liquid": "#33303a",
      "cap": "silver",
      "tone": "#e6e2e4"
    },
    "aliases": [],
    "active": true,
    "featured": false,
    "bestseller": 0,
    "explore": true,
    "promoExcluded": false,
    "review": [
      "Marca não informada na tabela."
    ]
  },
  {
    "code": "AM063",
    "brand": "",
    "name": "Jorge Di Profumo",
    "gender": "masculino",
    "type": "perfume",
    "family": null,
    "concentration": null,
    "short": "Perfume masculino.",
    "description": "Descrição e notas olfativas serão adicionadas em breve.",
    "notes": null,
    "price": 207.0,
    "refPrice": 207.0,
    "availability": "disponivel",
    "images": [
      "assets/produtos/am063-jorge-di-profumo.jpg"
    ],
    "video": null,
    "art": {
      "shape": "facet",
      "glass": "#cdbfb4",
      "liquid": "#b9a798",
      "cap": "silver",
      "tone": "#ece6e1"
    },
    "aliases": [],
    "active": true,
    "featured": false,
    "bestseller": 0,
    "explore": true,
    "promoExcluded": false,
    "review": [
      "Marca não informada na tabela."
    ],
    "imageStatus": "foto"
  },
  {
    "code": "AM064",
    "brand": "",
    "name": "Body Sp. Coral",
    "gender": "masculino",
    "type": "body-splash",
    "family": null,
    "concentration": null,
    "short": "Body splash masculino.",
    "description": "Descrição e notas olfativas serão adicionadas em breve.",
    "notes": null,
    "price": 120.0,
    "refPrice": 120.0,
    "availability": "disponivel",
    "images": [],
    "video": null,
    "art": {
      "shape": "slim",
      "glass": "#f2a58e",
      "liquid": "#ee8d72",
      "cap": "rose",
      "tone": "#f8ded5"
    },
    "aliases": [],
    "active": true,
    "featured": false,
    "bestseller": 0,
    "explore": false,
    "promoExcluded": false,
    "review": [
      "Listado em Masculinos na tabela; conferir a categoria.",
      "Marca não informada na tabela."
    ]
  },
  {
    "code": "AM065",
    "brand": "",
    "name": "Body Sp. Sceptre",
    "gender": "masculino",
    "type": "body-splash",
    "family": null,
    "concentration": null,
    "short": "Body splash masculino.",
    "description": "Descrição e notas olfativas serão adicionadas em breve.",
    "notes": null,
    "price": 120.0,
    "refPrice": 120.0,
    "availability": "disponivel",
    "images": [],
    "video": null,
    "art": {
      "shape": "slim",
      "glass": "#c9a46a",
      "liquid": "#b98a4c",
      "cap": "gold",
      "tone": "#efe4d4"
    },
    "aliases": [],
    "active": true,
    "featured": false,
    "bestseller": 0,
    "explore": false,
    "promoExcluded": false,
    "review": [
      "Marca não informada na tabela."
    ]
  },
  {
    "code": "AM066",
    "brand": "",
    "name": "Body Sp. Yeah Man",
    "gender": "masculino",
    "type": "body-splash",
    "family": null,
    "concentration": null,
    "short": "Body splash masculino.",
    "description": "Descrição e notas olfativas serão adicionadas em breve.",
    "notes": null,
    "price": 120.0,
    "refPrice": 120.0,
    "availability": "disponivel",
    "images": [],
    "video": null,
    "art": {
      "shape": "slim",
      "glass": "#e3c9b8",
      "liquid": "#d6ae95",
      "cap": "gold",
      "tone": "#f3e6dd"
    },
    "aliases": [],
    "active": true,
    "featured": false,
    "bestseller": 0,
    "explore": false,
    "promoExcluded": false,
    "review": [
      "Marca não informada na tabela."
    ]
  },
  {
    "code": "AM067",
    "brand": "",
    "name": "Body Sp. Nº Men",
    "gender": "masculino",
    "type": "body-splash",
    "family": null,
    "concentration": null,
    "short": "Body splash masculino.",
    "description": "Descrição e notas olfativas serão adicionadas em breve.",
    "notes": null,
    "price": 120.0,
    "refPrice": 120.0,
    "availability": "disponivel",
    "images": [],
    "video": null,
    "art": {
      "shape": "slim",
      "glass": "#ead0d6",
      "liquid": "#e1b6c0",
      "cap": "rose",
      "tone": "#f5e3e7"
    },
    "aliases": [],
    "active": true,
    "featured": false,
    "bestseller": 0,
    "explore": false,
    "promoExcluded": false,
    "review": [
      "Marca não informada na tabela."
    ]
  },
  {
    "code": "AM068",
    "brand": "",
    "name": "Body C. Salvo",
    "gender": "masculino",
    "type": "body-cream",
    "family": null,
    "concentration": null,
    "short": "Body cream masculino.",
    "description": "Descrição e notas olfativas serão adicionadas em breve.",
    "notes": null,
    "price": 128.0,
    "refPrice": 128.0,
    "availability": "disponivel",
    "images": [],
    "video": null,
    "art": {
      "shape": "round",
      "glass": "#c9a46a",
      "liquid": "#b98a4c",
      "cap": "gold",
      "tone": "#efe4d4"
    },
    "aliases": [],
    "active": true,
    "featured": false,
    "bestseller": 0,
    "explore": false,
    "promoExcluded": false,
    "review": [
      "Marca não informada na tabela."
    ]
  },
  {
    "code": "AM069",
    "brand": "",
    "name": "Body C. Leonie",
    "gender": "masculino",
    "type": "body-cream",
    "family": null,
    "concentration": null,
    "short": "Body cream masculino.",
    "description": "Descrição e notas olfativas serão adicionadas em breve.",
    "notes": null,
    "price": 128.0,
    "refPrice": 128.0,
    "availability": "disponivel",
    "images": [],
    "video": null,
    "art": {
      "shape": "round",
      "glass": "#ead0d6",
      "liquid": "#e1b6c0",
      "cap": "rose",
      "tone": "#f5e3e7"
    },
    "aliases": [],
    "active": true,
    "featured": false,
    "bestseller": 0,
    "explore": false,
    "promoExcluded": false,
    "review": [
      "Listado em Masculinos na tabela; conferir a categoria (Leonie está em Femininos).",
      "Marca não informada na tabela."
    ]
  }
],

  faq: [
    { id: 'q1', question: 'Quanto tempo dura a fixação de um perfume?', icon: 'hourglass', answer: '', video: null, active: true },
    { id: 'q2', question: 'Os perfumes são originais?', icon: 'seal', answer: '', video: null, active: true },
    { id: 'q3', question: 'Qual a diferença entre Eau de Parfum e Eau de Toilette?', icon: 'drops', answer: '', video: null, active: true },
    { id: 'q4', question: 'Como escolher um perfume?', icon: 'compass', answer: '', video: null, active: true },
    { id: 'q5', question: 'Os perfumes são indicados para o dia ou para a noite?', icon: 'sunmoon', answer: '', video: null, active: true },
    { id: 'q6', question: 'Como conservar corretamente um perfume?', icon: 'shade', answer: '', video: null, active: true },
    { id: 'q7', question: 'Como escolher um perfume para presentear?', icon: 'gift', answer: '', video: null, active: true }
  ],

  promotions: [],

  settings: {
    whatsapp: '551144321875',   // oficial: +55 11 4432-1875
    instagram: 'zei.chami'
  }
};
