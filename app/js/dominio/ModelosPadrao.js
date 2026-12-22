// ============================================================
// ModelosPadrao.js
// Modelos prontos para a organização do estoque e da bancada.
// Todos em 30×20 mm (o rolo da B1). Posições e tamanhos em mm.
// Podem ser editados no app: a edição fica guardada por cima do
// original e "Restaurar original" volta para este desenho.
// ============================================================

const T = (texto, x, y, w, h, o = {}) => ({ tipo: "texto", texto, x, y, w, h, fonte: 3.5, negrito: true, alinhar: "centro", vertical: "meio", ajustar: true, inverso: false, mono: false, ...o });
const C = (texto, x, y, w, h, o = {}) => ({ tipo: "codigo", texto, x, y, w, h, formato: "CODE128", ...o });
const Q = (texto, x, y, lado) => ({ tipo: "qr", texto, x, y, w: lado, h: lado });
const L = (x, y, w, h) => ({ tipo: "linha", x, y, w, h });
const R = (x, y, w, h, espessura = 0.4) => ({ tipo: "retangulo", x, y, w, h, espessura, preenchido: false });
const campo = (chave, rotulo, exemplo) => ({ chave, rotulo, exemplo });

/** Faixa preta no topo com o título (padrão visual dos modelos de estoque). */
const faixa = (texto, h = 5, fonte = 4.2, sempre = false) => T(texto, 0.5, 0.5, 29, h, { inverso: true, fonte, sempre });
/** Código de barras + o código escrito embaixo, com a data de emissão (pedido do usuário, 22/12/2026). */
const codigoComTexto = (y, h) => [C("{codigo}", 1.5, y, 27, h), T("{codigo} · {data}", 1, y + h + 0.4, 28, 19.6 - (y + h + 0.4), { fonte: 2.6, mono: true })];

const MODELOS = [
  // ── Cabos e fontes ──
  { id: "cabo-hdmi", nome: "Cabo HDMI", categoria: "Cabos e fontes", icone: "📺",
    campos: [campo("versao", "Versão", "2.1"), campo("comprimento", "Comprimento", "1,8 m"), campo("detalhe", "Detalhe", "4K 120Hz"), campo("codigo", "Código", "CAB-0001")],
    elementos: [faixa("HDMI {versao}", 5, 4.2, true), T("{comprimento} · {detalhe}", 1, 6, 28, 3.6, { fonte: 3 }), ...codigoComTexto(10, 6)] },
  { id: "cabo", nome: "Cabo (USB, AV, rede…)", categoria: "Cabos e fontes", icone: "🔌",
    campos: [campo("tipo", "Tipo", "USB-C"), campo("comprimento", "Comprimento", "1 m"), campo("detalhe", "Detalhe", "Carga rápida"), campo("codigo", "Código", "CAB-0002")],
    elementos: [faixa("{tipo}"), T("{comprimento} · {detalhe}", 1, 6, 28, 3.6, { fonte: 3 }), ...codigoComTexto(10, 6)] },
  { id: "cabo-bandeira", nome: "Cabo — bandeira (dobra no fio)", categoria: "Cabos e fontes", icone: "🚩",
    campos: [campo("tipo", "Tipo", "HDMI"), campo("comprimento", "Comprimento", "2 m"), campo("destino", "Destino / uso", "TV bancada")],
    elementos: [
      T("{tipo}", 0.5, 1, 14, 7.5, { fonte: 4.5 }), T("{comprimento}", 0.5, 9, 14, 4, { fonte: 3 }), T("{destino}", 0.5, 13.5, 14, 5.5, { fonte: 2.6, negrito: false }),
      L(14.85, 1, 0.3, 18),
      T("{tipo}", 15.5, 1, 14, 7.5, { fonte: 4.5 }), T("{comprimento}", 15.5, 9, 14, 4, { fonte: 3 }), T("{destino}", 15.5, 13.5, 14, 5.5, { fonte: 2.6, negrito: false }),
    ] },
  { id: "fonte", nome: "Fonte / carregador", categoria: "Cabos e fontes", icone: "🔋",
    campos: [campo("aparelho", "Aparelho", "PS4 Slim"), campo("saida", "Saída", "12V 2A"), campo("codigo", "Código", "FNT-0001")],
    elementos: [faixa("FONTE", 4.2, 3.4), T("{aparelho}", 1, 5, 28, 4.4, { fonte: 3.6 }), T("{saida}", 1, 9.5, 28, 3.2, { fonte: 2.8, negrito: false }), ...codigoComTexto(13, 4)] },

  // ── Consoles, controles e jogos ──
  { id: "console", nome: "Console", categoria: "Consoles e jogos", icone: "🎮",
    campos: [campo("modelo", "Modelo", "PS4 Slim 1TB"), campo("serie", "Nº de série", "MB123456789"), campo("condicao", "Condição", "Revisado"), campo("codigo", "Código", "450100123")],
    elementos: [faixa("{modelo}"), T("S/N {serie}", 1, 5.8, 28, 3.2, { fonte: 2.6, mono: true }), C("{codigo}", 1.5, 9.3, 27, 6), T("{codigo} · {condicao} · {data}", 1, 15.7, 28, 3.8, { fonte: 2.8 })] },
  { id: "controle", nome: "Controle", categoria: "Consoles e jogos", icone: "🕹️",
    campos: [campo("modelo", "Modelo", "DualShock 4"), campo("cor", "Cor", "Preto"), campo("placa", "Placa", "JDM-040"), campo("codigo", "Código", "450100456")],
    elementos: [faixa("{modelo}"), T("{cor} · {placa}", 1, 5.8, 28, 3.4, { fonte: 2.8 }), ...codigoComTexto(9.6, 6)] },
  { id: "jogo", nome: "Jogo (SKU)", categoria: "Consoles e jogos", icone: "💿",
    campos: [campo("nome", "Nome do jogo", "God of War Ragnarök"), campo("plataforma", "Plataforma", "PS5"), campo("codigo", "Código / SKU", "711719548970")],
    elementos: [T("{nome}", 1, 0.5, 28, 6.5, { fonte: 3.2 }), T("{plataforma}", 0.5, 7.2, 29, 3.4, { inverso: true, fonte: 2.8 }), ...codigoComTexto(11, 5.4)] },
  { id: "acessorio", nome: "Acessório", categoria: "Consoles e jogos", icone: "🎧",
    campos: [campo("nome", "Acessório", "Headset Pulse 3D"), campo("plataforma", "Plataforma", "PS5"), campo("codigo", "Código", "ACS-0001")],
    elementos: [T("{nome}", 1, 0.5, 28, 6.5, { fonte: 3.4 }), T("{plataforma}", 1, 7.2, 28, 3, { fonte: 2.6, negrito: false }), ...codigoComTexto(10.6, 5.6)] },

  // ── Manutenção ──
  { id: "peca", nome: "Peça de manutenção", categoria: "Manutenção", icone: "🔧",
    campos: [campo("peca", "Peça", "Analógico 3D"), campo("compativel", "Compatível com", "DualShock 4"), campo("codigo", "Código", "PEC-0001")],
    elementos: [faixa("{peca}"), T("p/ {compativel}", 1, 5.8, 28, 3.4, { fonte: 2.6, negrito: false }), ...codigoComTexto(9.6, 6)] },
  { id: "gaveta-pecas", nome: "Gaveta de peças", categoria: "Manutenção", icone: "🗄️",
    campos: [campo("peca", "Peça", "Botões R1/L1"), campo("compativel", "Compatível com", "DualSense"), campo("local", "Gaveta", "G-07")],
    elementos: [T("{peca}", 1, 1, 28, 11, { fonte: 6 }), L(1, 12.6, 28, 0.4), T("{compativel}", 1, 13.3, 20, 6, { fonte: 2.8, negrito: false, alinhar: "esquerda" }), T("{local}", 21, 13.3, 8, 6, { fonte: 3, mono: true, alinhar: "direita" })] },
  { id: "os", nome: "Item em manutenção (OS)", categoria: "Manutenção", icone: "🛠️",
    campos: [campo("os", "Nº da OS", "1234"), campo("defeito", "Defeito", "Sem imagem, liga e desliga")],
    elementos: [faixa("OS {os}", 5.5, 4.5, true), T("{defeito}", 1, 6.4, 28, 9.4, { fonte: 3, negrito: false, alinhar: "esquerda", vertical: "topo" }), T("Entrada {data}", 1, 16.2, 28, 3.2, { fonte: 2.4 })] },
  { id: "ferramenta", nome: "Ferramenta da bancada", categoria: "Manutenção", icone: "🪛",
    campos: [campo("ferramenta", "Ferramenta", "Chave Philips 00"), campo("local", "Lugar", "Painel 2")],
    elementos: [T("{ferramenta}", 1, 1, 28, 11, { fonte: 5 }), L(1, 12.8, 28, 0.4), T("Lugar: {local}", 1, 13.6, 28, 5.6, { fonte: 3 })] },

  // ── Organização ──
  { id: "local", nome: "Local / prateleira (com QR)", categoria: "Organização", icone: "📍",
    campos: [campo("local", "Local", "A-01-03"), campo("descricao", "Descrição", "Controles PS4")],
    elementos: [T("{local}", 1, 1, 17, 12, { fonte: 7, mono: true }), Q("{local}", 18.5, 1.5, 11), T("{descricao}", 1, 13.8, 28, 5.6, { fonte: 2.8, negrito: false })] },
  { id: "caixa", nome: "Caixa de estoque", categoria: "Organização", icone: "📦",
    campos: [campo("conteudo", "Conteúdo", "Cabos HDMI 1,8 m"), campo("quantidade", "Quantidade", "25"), campo("codigo", "Código", "CX-0001")],
    elementos: [T("{conteudo}", 1, 0.5, 28, 8, { fonte: 4 }), T("QTD {quantidade}", 1, 8.8, 15, 5, { fonte: 3.6, alinhar: "esquerda" }), T("{data}", 16, 8.8, 13, 5, { fonte: 2.6, negrito: false, alinhar: "direita" }), C("{codigo}", 1.5, 14.2, 27, 5.2)] },
  { id: "categoria", nome: "Categoria da prateleira", categoria: "Organização", icone: "🗂️",
    campos: [campo("categoria", "Categoria", "CONSOLES"), campo("detalhe", "Detalhe", "Revisados · prontos p/ venda")],
    elementos: [faixa("{categoria}", 11, 7), T("{detalhe}", 1, 12.2, 28, 7, { fonte: 3, negrito: false })] },
  { id: "aviso", nome: "Aviso (frágil, não mexer…)", categoria: "Organização", icone: "⚠️",
    campos: [campo("aviso", "Aviso", "FRÁGIL"), campo("detalhe", "Detalhe", "Manusear com cuidado")],
    elementos: [R(0.5, 0.5, 29, 19, 0.6), T("{aviso}", 1.5, 1.5, 27, 11, { fonte: 6 }), T("{detalhe}", 1.5, 12.8, 27, 6, { fonte: 2.8, negrito: false })] },

  // ── Geral ──
  { id: "so-codigo", nome: "Só código de barras", categoria: "Geral", icone: "▥",
    campos: [campo("codigo", "Código", "7891234567895")],
    elementos: [C("{codigo}", 1.5, 1.5, 27, 12), T("{codigo} · {data}", 1, 14, 28, 5, { fonte: 3.4, mono: true })] },
  { id: "qr-texto", nome: "QR code + texto", categoria: "Geral", icone: "🔳",
    campos: [campo("link", "Conteúdo do QR", "https://playgorila.com"), campo("titulo", "Texto", "Manual do produto")],
    elementos: [Q("{link}", 1, 1.5, 17), T("{titulo}", 19, 1.5, 10, 17, { fonte: 3 })] },
  { id: "texto-livre", nome: "Texto livre", categoria: "Geral", icone: "✏️",
    campos: [campo("linha1", "Linha 1", "TEXTO"), campo("linha2", "Linha 2", "complemento")],
    elementos: [T("{linha1}", 1, 1, 28, 11, { fonte: 6 }), T("{linha2}", 1, 12.5, 28, 6.5, { fonte: 3.2, negrito: false })] },
];

export class ModelosPadrao {
  /** Cópias novas (o app pode alterar sem mexer nos originais). */
  todos() {
    return MODELOS.map((m, i) => JSON.parse(JSON.stringify({
      largura: 30, altura: 20, ...m, padrao: true,
      elementos: m.elementos.map((el, k) => ({ id: `${m.id}-${k}`, ...el })),
      ordem: i,
    })));
  }
}
