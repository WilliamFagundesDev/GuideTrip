// Places database with real coordinates under 1km from user hotels in each city

export const placesDb = {
  'Roma': {
    restaurants: [
      { name: 'Trattoria Vecchia Roma', desc: 'Famosa carbonara flambada no queijo pecorino', coords: [12.5042, 41.8906], dist: 'a 540m', rating: '4.8 ★' },
      { name: 'Tempio di Mecenate', desc: 'Pratos clássicos romanos em ambiente elegante', coords: [12.5015, 41.8940], dist: 'a 280m', rating: '4.6 ★' },
      { name: 'Pizzeria da Baffetto 2', desc: 'Pizza tradicional de forno a lenha', coords: [12.5030, 41.8970], dist: 'a 190m', rating: '4.5 ★' },
      { name: 'Mercato Centrale Roma', desc: 'Praça de alimentação gourmet com massas e vinhos', coords: [12.5020, 41.9015], dist: 'a 680m', rating: '4.7 ★' }
    ],
    markets: [
      { name: 'Conad City Via Merulana', desc: 'Supermercado de bairro completo para mantimentos', coords: [12.5035, 41.8935], dist: 'a 220m', type: 'Supermercado' },
      { name: 'Coop Supermercato', desc: 'Preços excelentes e boa variedade de lanches', coords: [12.5010, 41.8980], dist: 'a 380m', type: 'Supermercado' },
      { name: 'Carrefour Express Via Gioberti', desc: 'Prático para água, frutos e snacks rápidos', coords: [12.5005, 41.8995], dist: 'a 510m', type: 'Express' }
    ]
  },
  'Florença': {
    restaurants: [
      { name: "Chianineria Trattoria dall'Oste", desc: "Famosa bisteca fiorentina de alta qualidade", coords: [11.2450, 43.7785], dist: 'a 130m', rating: '4.8 ★' },
      { name: 'Trattoria Zà Zà', desc: 'Massas com trufas e carnes em ambiente temático', coords: [11.2530, 43.7768], dist: 'a 580m', rating: '4.7 ★' },
      { name: 'Osteria Pastella', desc: 'Massa flambada dentro do queijo parmesão na sua frente', coords: [11.2505, 43.7735], dist: 'a 650m', rating: '4.9 ★' }
    ],
    markets: [
      { name: 'Conad Sapori & Dintorni SMN', desc: 'Especialidades gourmet, queijos toscanos e vinhos', coords: [11.2480, 43.7780], dist: 'a 150m', type: 'Gourmet' },
      { name: 'Carrefour Express Nazionale', desc: 'Produtos rápidos de mercearia e bebidas', coords: [11.2490, 43.7795], dist: 'a 210m', type: 'Express' }
    ]
  },
  'Veneza': {
    restaurants: [
      { name: 'Osteria al Cicheto', desc: 'Cicheti venezianos clássicos e vinhos locais', coords: [12.3228, 45.4428], dist: 'a 160m', rating: '4.7 ★' },
      { name: 'Trattoria Bar Pontini', desc: 'Massas com frutos do mar abundantes ao lado do canal', coords: [12.3245, 45.4440], dist: 'a 330m', rating: '4.6 ★' },
      { name: 'Ristorante La Zucca', desc: 'Cozinha veneziana focada em vegetais frescos e abóbora', coords: [12.3280, 45.4400], dist: 'a 490m', rating: '4.8 ★' }
    ],
    markets: [
      { name: 'Supermercato Coop', desc: 'Supermercado conveniente bem próximo ao hotel', coords: [12.3250, 45.4410], dist: 'a 200m', type: 'Supermercado' },
      { name: 'Despar Teatro Italia', desc: 'Supermercado espetacular em um antigo teatro preservado', coords: [12.3315, 45.4435], dist: 'a 740m', type: 'Gourmet' }
    ]
  },
  'Milão': {
    restaurants: [
      { name: 'Terrazza Gallia', desc: 'Restaurante na cobertura com vista para a estação central', coords: [9.2030, 45.4850], dist: 'a 90m', rating: '4.7 ★' },
      { name: 'Osteria Fara', desc: 'Risoto milanês tradicional com ossobuco', coords: [9.1990, 45.4830], dist: 'a 340m', rating: '4.5 ★' },
      { name: 'Pizzium Via Vitruvio', desc: 'Excelente pizza napolitana em ambiente acolhedor', coords: [9.2045, 45.4820], dist: 'a 390m', rating: '4.6 ★' }
    ],
    markets: [
      { name: 'Carrefour Express Vitruvio', desc: 'Prático para mantimentos diários rápidos', coords: [9.2010, 45.4850], dist: 'a 140m', type: 'Express' },
      { name: 'Pam Local Napo Torriani', desc: 'Fácil acesso a bebidas e lanches rápidos', coords: [9.2025, 45.4830], dist: 'a 240m', type: 'Express' }
    ]
  },
  'St. Moritz': {
    restaurants: [
      { name: 'Restaurante San Gian', desc: 'Especialidades suíças, fondues e massas finas', coords: [9.8315, 46.4839], dist: 'a 10m (Hotel)', rating: '4.5 ★' },
      { name: 'Veltlinerkeller', desc: 'Tradição local de St. Moritz em ambiente histórico', coords: [9.8385, 46.4912], dist: 'a 850m', rating: '4.6 ★' }
    ],
    markets: [
      { name: 'Coop Supermarkt St. Moritz Bad', desc: 'Grande supermercado conveniente para lanches e bebidas', coords: [9.8335, 46.4852], dist: 'a 250m', type: 'Supermercado' }
    ]
  },
  'Zurich': {
    restaurants: [
      { name: 'Raclette Factory', desc: 'Queijo raclette derretido tradicional suíço', coords: [8.5445, 47.3728], dist: 'a 480m', rating: '4.6 ★' },
      { name: 'Zeughauskeller', desc: 'Cozinha típica de Zurique com salsichas e carnes', coords: [8.5412, 47.3705], dist: 'a 750m', rating: '4.7 ★' }
    ],
    markets: [
      { name: 'Coop Supermarkt Limmatquai', desc: 'Tudo o que você precisa perto do rio', coords: [8.5435, 47.3755], dist: 'a 180m', type: 'Supermercado' },
      { name: 'Migros Partner', desc: 'Snacks e chocolates suíços com ótimos preços', coords: [8.5455, 47.3780], dist: 'a 200m', type: 'Supermercado' }
    ]
  }
}
