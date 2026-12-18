// ============================================================
// ImpressaoService.js
// Imprime uma lista de etiquetas de um modelo: desenha cada uma
// com a calibração do computador, manda em blocos (lote grande
// não fica numa tarefa só), permite cancelar e grava o histórico.
// ============================================================

export class ImpressaoService {
  constructor(impressora, renderizador, configuracoes, historico, ajusteRolo, criarCanvas = () => document.createElement("canvas")) {
    this._ajusteRolo = ajusteRolo;
    this._impressora = impressora;
    this._renderizador = renderizador;
    this._configuracoes = configuracoes;
    this._historico = historico;
    this._criarCanvas = criarCanvas;
    this._cancelar = false;
    this.ocupada = false;
  }

  cancelar() { this._cancelar = true; }

  /**
   * @param {object} modelo
   * @param {{dados: object, copias: number}[]} linhas
   * @param {(feitas:number, total:number) => void} aoProgresso
   * @returns {Promise<{impressas:number, total:number, cancelado:boolean}>}
   */
  async imprimir(original, linhas, aoProgresso = () => {}) {
    const modelo = this._ajusteRolo ? this._ajusteRolo.ajustar(original) : original;   // no tamanho do rolo da impressora
    if (this.ocupada) throw new Error("Já existe uma impressão em andamento");
    if (!this._impressora.conectada) throw new Error("Conecte a impressora primeiro");
    const validas = linhas.map(l => ({ dados: l.dados || {}, copias: Math.max(1, Math.min(99, Number(l.copias) || 1)) }));
    if (!validas.length) throw new Error("Nenhuma etiqueta para imprimir");

    const cfg = this._configuracoes.obter();
    const bloco = Math.max(1, Number(cfg.tamanhoBloco) || 50);
    this.ocupada = true; this._cancelar = false;
    let impressas = 0;
    try {
      for (let ini = 0; ini < validas.length && !this._cancelar; ini += bloco) {
        const paginas = validas.slice(ini, ini + bloco).map(l => ({ canvas: this._desenhar(modelo, l.dados, cfg), copias: l.copias }));
        impressas += await this._impressora.imprimir(paginas, {
          densidade: cfg.densidade, tipoEtiqueta: cfg.tipoEtiqueta,
          cancelado: () => this._cancelar,
          aoProgresso: feitas => aoProgresso(ini + feitas, validas.length),
        });
      }
    } finally {
      this.ocupada = false;
      if (impressas) this._historico.registrar({ modeloId: modelo.id, modeloNome: modelo.nome, linhas: validas.slice(0, impressas) });
    }
    return { impressas, total: validas.length, cancelado: this._cancelar };
  }

  _desenhar(modelo, dados, cfg) {
    const canvas = this._criarCanvas();
    this._renderizador.renderizar(canvas, modelo, dados, {
      deslocamentoXmm: Number(cfg.deslocamentoXmm) || 0,
      deslocamentoYmm: Number(cfg.deslocamentoYmm) || 0,
      limiar: Number(cfg.limiarPretoBranco) || 150,
    });
    return canvas;
  }
}
