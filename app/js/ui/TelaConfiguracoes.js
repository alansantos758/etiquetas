// ============================================================
// TelaConfiguracoes.js
// Painel de configurações deste computador: impressão (densidade,
// tipo de etiqueta), calibração com etiqueta de teste, lote,
// tamanhos de etiqueta, tema e backup (exportar/importar).
// ============================================================

import { Dom } from "./Dom.js";

export class TelaConfiguracoes {
  constructor({ configuracoes, backup, controleImpressao, avisos, tiposEtiqueta, versao, aplicarTema, aoImportar }) {
    this._configuracoes = configuracoes;
    this._backup = backup;
    this._impressao = controleImpressao;
    this._avisos = avisos;
    this._tipos = tiposEtiqueta;
    this._versao = versao;
    this._aplicarTema = aplicarTema;
    this._aoImportar = aoImportar;
  }

  montar(secao) {
    this._secao = secao;
  }

  aoMostrar() {
    const cfg = this._configuracoes.obter();
    const salvar = (chave, valor) => { this._configuracoes.salvar({ [chave]: valor }); if (chave === "tema") this._aplicarTema(valor); this._avisos.ok("Configuração salva."); };
    const num = (chave, rotulo, opcoes, dica) => Dom.campo(rotulo, Dom.numero(cfg[chave], v => salvar(chave, v), opcoes), dica);
    const arquivo = Dom.el("input", { type: "file", accept: ".json,application/json", hidden: true, onchange: e => this._importar(e.target.files[0]) });

    this._secao.replaceChildren(
      Dom.el("div", { class: "card" }, Dom.el("h2", {}, "🖨️ Impressão"),
        Dom.el("div", { class: "grade-3" },
          Dom.campo("Densidade (escuro)", Dom.selecao([1, 2, 3, 4, 5].map(n => ({ id: n, rotulo: n === 3 ? "3 (padrão)" : String(n) })), cfg.densidade, v => salvar("densidade", Number(v))), "Aumente se a impressão sair clara."),
          Dom.campo("Tipo de etiqueta", Dom.selecao(this._tipos, cfg.tipoEtiqueta, v => salvar("tipoEtiqueta", v))),
          Dom.campo("Conexão preferida", Dom.selecao([{ id: "bluetooth", rotulo: "Bluetooth" }, { id: "usb", rotulo: "USB" }], cfg.conexao, v => salvar("conexao", v))),
          num("limiarPretoBranco", "Corte preto/branco (0–255)", { passo: 5, min: 50, max: 230 }, "Maior = textos finos mais grossos."))),

      Dom.el("div", { class: "card" }, Dom.el("h2", {}, "🎯 Calibração"),
        Dom.el("p", { class: "dica" }, "Se a impressão sair deslocada na etiqueta, imprima o teste e ajuste. Positivo move para a direita / para baixo."),
        Dom.el("div", { class: "grade-3" },
          num("deslocamentoXmm", "Deslocar X (mm)", { passo: 0.25 }), num("deslocamentoYmm", "Deslocar Y (mm)", { passo: 0.25 }),
          Dom.campo("Tamanho do teste", Dom.selecao(this._configuracoes.tamanhos().map(t => ({ id: `${t.largura}x${t.altura}`, rotulo: `${t.largura} × ${t.altura} mm` })), this._tamanhoTeste || "30x20", v => { this._tamanhoTeste = v; }))),
        Dom.el("button", { onclick: () => this._imprimirTeste() }, "🖨️ Imprimir etiqueta de calibração")),

      Dom.el("div", { class: "card" }, Dom.el("h2", {}, "📋 Lote e tamanhos"),
        Dom.el("div", { class: "grade-3" },
          num("confirmarAcima", "Confirmar lotes acima de (etiquetas)", { passo: 1, min: 0 }, "0 = nunca perguntar."),
          num("tamanhoBloco", "Etiquetas por envio à impressora", { passo: 1, min: 1, max: 200 }, "Lotes grandes vão em blocos."),
          Dom.campo("Tamanhos de etiqueta que você tem", Dom.el("input", { value: cfg.tamanhos, onchange: e => salvar("tamanhos", e.target.value) }), "Largura x altura em mm, separados por vírgula. A B1 imprime até 48 mm de largura."))),

      Dom.el("div", { class: "card" }, Dom.el("h2", {}, "🎨 Aparência"),
        Dom.campo("Tema", Dom.selecao([{ id: "auto", rotulo: "Automático (do sistema)" }, { id: "light", rotulo: "Claro" }, { id: "dark", rotulo: "Escuro" }], cfg.tema, v => salvar("tema", v)))),

      Dom.el("div", { class: "card" }, Dom.el("h2", {}, "💾 Backup e outros computadores"),
        Dom.el("p", { class: "dica" }, "Modelos, configurações e histórico ficam neste navegador. Para usar os mesmos modelos em outro PC, exporte aqui e importe lá."),
        Dom.el("div", { class: "linha acoes" },
          Dom.el("button", { class: "pri", onclick: () => this._exportar() }, "⬇️ Exportar modelos e configurações"),
          Dom.el("button", { onclick: () => arquivo.click() }, "⬆️ Importar backup"), arquivo,
          Dom.el("button", { class: "perigo", onclick: () => this._restaurar() }, "↺ Configurações padrão"))),

      Dom.el("p", { class: "dica rodape" }, `Etiquetas Niimbot v${this._versao} · Bluetooth: ${navigator.bluetooth ? "sim" : "não"} · USB: ${navigator.serial ? "sim" : "não"} · Use Chrome ou Edge no computador.`));
  }

  _imprimirTeste() {
    const [largura, altura] = (this._tamanhoTeste || "30x20").split("x").map(Number);
    const meio = { x: largura / 2, y: altura / 2 };
    const modelo = {
      id: "calibracao", nome: "Calibração", largura, altura,
      elementos: [
        { tipo: "retangulo", x: 0.5, y: 0.5, w: largura - 1, h: altura - 1, espessura: 0.3 },
        { tipo: "linha", x: meio.x - 0.1, y: 2, w: 0.25, h: altura - 4 },
        { tipo: "linha", x: 2, y: meio.y - 0.1, w: largura - 4, h: 0.25 },
        { tipo: "texto", texto: `${largura}×${altura}`, x: 1.2, y: 1.2, w: largura / 2 - 2, h: altura / 2 - 2, fonte: 3, negrito: true, alinhar: "esquerda", vertical: "topo", ajustar: true },
      ],
    };
    this._impressao.imprimir(modelo, [{ dados: {}, copias: 1 }]);
  }

  _exportar() {
    const data = new Date().toISOString().slice(0, 10);
    Dom.baixar(`etiquetas-niimbot-backup-${data}.json`, this._backup.exportar());
  }

  async _importar(arquivo) {
    if (!arquivo) return;
    try {
      const r = this._backup.importar(await arquivo.text());
      this._avisos.ok(`Backup importado: ${r.modelos} modelo(s).`);
      this._aplicarTema(this._configuracoes.obter().tema);
      this._aoImportar();
      this.aoMostrar();
    } catch (e) { this._avisos.erro(e.message); }
  }

  _restaurar() {
    if (!window.confirm("Voltar todas as configurações ao padrão? (Os modelos não mudam.)")) return;
    const cfg = this._configuracoes.restaurarPadrao();
    this._aplicarTema(cfg.tema);
    this.aoMostrar();
  }
}
