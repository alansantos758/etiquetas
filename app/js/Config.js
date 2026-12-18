// ============================================================
// Config.js
// Configuração central do app Etiquetas Niimbot: resolução da
// impressora, chaves do armazenamento local, valores padrão das
// configurações e links do menu de navegação entre os apps.
// ============================================================

export const CONFIG = Object.freeze({
  TITULO: "Etiquetas Niimbot",
  VERSAO: "1.0.0",

  // Niimbot B1: 203 dpi = 8 pontos por mm; a cabeça imprime no máximo 48 mm (384 pontos)
  PONTOS_POR_MM: 8,
  LARGURA_MAXIMA_IMPRESSAO_MM: 48,

  // Armazenamento local (por computador). O backup em JSON leva tudo para outro PC.
  CHAVES: {
    MODELOS: "etq-app-modelos",
    CONFIGURACAO: "etq-app-config",
    HISTORICO: "etq-app-historico",
    LOTE: "etq-app-lote",
    GESTOR: "etq-app-gestor",
  },

  HISTORICO_MAXIMO: 100,
  PREVIA_LOTE_MAXIMA: 60,
  PASSO_GRADE_MM: 0.5,

  // Rolos da barra do topo. 50×30: a B1 imprime só 48 mm de largura, então a área útil é 48×30 (centralizada).
  ROLOS: Object.freeze([
    { id: "30x20", rotulo: "30 × 20 mm", largura: 30, altura: 20 },
    { id: "50x30", rotulo: "50 × 30 mm", largura: 48, altura: 30 },
    { id: "modelo", rotulo: "Tamanho de cada modelo" },
  ]),

  CONFIGURACAO_PADRAO: Object.freeze({
    densidade: 3,
    tipoEtiqueta: "WithGaps",
    conexao: "bluetooth",
    deslocamentoXmm: 0,
    deslocamentoYmm: 0,
    limiarPretoBranco: 150,
    tamanhoBloco: 50,
    confirmarAcima: 20,
    tamanhos: "30x20, 40x30, 50x30, 50x15",
    rolo: "30x20",
    tema: "auto",
  }),

  TIPOS_ETIQUETA: [
    { id: "WithGaps", rotulo: "Com espaçamento (gap) — padrão" },
    { id: "Black", rotulo: "Marca preta no verso" },
    { id: "Continuous", rotulo: "Contínua (sem gap)" },
    { id: "Transparent", rotulo: "Transparente" },
  ],

  // Menu entre os apps: mesmos links da barra NavegacaoOperador.html dos apps Apps Script.
  // O código da sessão do operador (?op=) chega no link e é repassado para os outros apps.
  NAVEGACAO: {
    PARAMETRO_SESSAO: "op",
    PARAMETRO_GESTOR: "gestor",
    ATUAL: "etiquetas",
    LINKS: [
      { id: "inicio", rotulo: "Início", url: "https://script.google.com/macros/s/AKfycbwPZiOGaTBfYhFGsjVXDxjz9NinHB97qtPQikFG6VWIKjxGtaaYyGbUPIOFrL-klQZx/exec" },
      { id: "envios", rotulo: "Vendas", url: "https://script.google.com/macros/s/AKfycby35jnWGoi7j3z0EjDlmQgZs496DjIeLRNuQIguIC7mHwHGFru8CYMlPyqYIBALF1U19Q/exec?atividade=envios" },
      { id: "limpeza", rotulo: "Limpeza", url: "https://script.google.com/macros/s/AKfycbwF9fRKabnIy0PUU5oQIObvgQWo61fIScU47jqOyH5uUt7bfsKj2JXWNkP3IMQU_lz1mA/exec?atividade=limpeza" },
      { id: "conciliacao", rotulo: "Conciliação", url: "https://script.google.com/macros/s/AKfycbwtKzAS5lcvbPK8bM9k8q7Pp3JPM1hMLmX-Lu-5glPpZ0phY-D5VYkv-rFn2ZvWjMC7/exec?atividade=conciliacao" },
      { id: "mesa", rotulo: "Mesa in place", url: "https://script.google.com/macros/s/AKfycbwPZiOGaTBfYhFGsjVXDxjz9NinHB97qtPQikFG6VWIKjxGtaaYyGbUPIOFrL-klQZx/exec?atividade=mesa" },
      { id: "manutencao", rotulo: "Manutenção", url: "https://script.google.com/macros/s/AKfycbzu9nYIoWnaiHTJnVTanHnxHTinzbjp1vD7furC9BJZfUlLRKAUBw-jwlDBxuFzHJpa/exec" },
      { id: "estoque", rotulo: "Estoque", url: "https://script.google.com/macros/s/AKfycbxxpvxcCgFxYLybMqgcOm8gAitT7oplBLjFQlAiTX-X5ZzKkE1NtpqqfdKc1znlwC-_XA/exec" },
      { id: "etiquetas", rotulo: "Etiquetas", url: "https://alansantos758.github.io/etiquetas/app/" },
      { traco: true, gestor: true }, // depois do traço: apps do gestor, só para o gestor (?gestor=1 vindo da barra dos apps)
      { id: "compras", gestor: true, rotulo: "Compras", url: "https://script.google.com/macros/s/AKfycbxKzEU-wA7d0xLB8vlFnjiw7bxmFUrevmepQOaPDgDE9IpmA_WVxansdQyjWMZ_LddB/exec" },
      { id: "mmrg", gestor: true, rotulo: "MMRG", url: "https://script.google.com/macros/s/AKfycbwKItwC5PIy3arigJA0fylm_WzoRSHsBvWH_MwAEuWDX-FiatWsuBhpXqXimSRt5hvSgg/exec" },
      { id: "gestor", gestor: true, rotulo: "CAPEX e OPEX", url: "https://script.google.com/macros/s/AKfycbw_k4KqIh1aw6fjgNh7g2KSNOA54EV0i75-8y7cjK61tqpQ9i5enhKAmngCvC2-afAlSw/exec" },
      { id: "gargalo", gestor: true, rotulo: "Gargalo", url: "https://script.google.com/macros/s/AKfycbxvMGUEKk_Zjqu-jsXmNTI8RIKjc2jmzk0UsmTdnfDK_KxbdblArjsWUISPKZAtoTpB/exec" },
      { id: "dashboard", gestor: true, rotulo: "Dashboard", url: "https://script.google.com/macros/s/AKfycbw29FNZz45TrhkDizngNH5r_sfp7kaLlrUcJ6QQ3UYnLvYd_cf6mLmh36BxQvJrlZP6Pw/exec" },
    ],
  },
});
