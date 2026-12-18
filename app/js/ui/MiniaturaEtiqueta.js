// ============================================================
// MiniaturaEtiqueta.js
// Canvas de prévia de uma etiqueta (o mesmo desenho que vai para
// a impressora), mostrado numa escala de tela.
// ============================================================

import { Dom } from "./Dom.js";

export class MiniaturaEtiqueta {
  constructor(renderizador, configuracoes) {
    this._renderizador = renderizador;
    this._configuracoes = configuracoes;
  }

  /** @returns {{canvas: HTMLCanvasElement, avisos: string[]}} */
  criar(modelo, dados, pxPorMmNaTela = 5) {
    const canvas = Dom.el("canvas", { class: "etiqueta" });
    const avisos = this.desenhar(canvas, modelo, dados, pxPorMmNaTela);
    return { canvas, avisos };
  }

  desenhar(canvas, modelo, dados, pxPorMmNaTela = 5) {
    const avisos = this._renderizador.renderizar(canvas, modelo, dados, { limiar: Number(this._configuracoes.obter().limiarPretoBranco) || 150 });
    canvas.style.width = `${modelo.largura * pxPorMmNaTela}px`;
    canvas.style.height = `${modelo.altura * pxPorMmNaTela}px`;
    return avisos;
  }
}
