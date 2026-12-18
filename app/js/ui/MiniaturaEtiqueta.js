// ============================================================
// MiniaturaEtiqueta.js
// Canvas de prévia de uma etiqueta (o mesmo desenho que vai para
// a impressora), mostrado numa escala de tela.
// ============================================================

import { Dom } from "./Dom.js";

export class MiniaturaEtiqueta {
  constructor(renderizador, configuracoes, ajusteRolo) {
    this._ajusteRolo = ajusteRolo;
    this._renderizador = renderizador;
    this._configuracoes = configuracoes;
  }

  /** @returns {{canvas: HTMLCanvasElement, avisos: string[]}} */
  criar(modelo, dados, pxPorMmNaTela = 5) {
    const canvas = Dom.el("canvas", { class: "etiqueta" });
    const avisos = this.desenhar(canvas, modelo, dados, pxPorMmNaTela);
    return { canvas, avisos };
  }

  desenhar(canvas, original, dados, pxPorMmNaTela = 5) {
    const modelo = this._ajusteRolo ? this._ajusteRolo.ajustar(original) : original;   // prévia igual ao que sai no rolo
    const avisos = this._renderizador.renderizar(canvas, modelo, dados, { limiar: Number(this._configuracoes.obter().limiarPretoBranco) || 150 });
    // cabe no cartão mesmo num rolo maior (a proporção vem do próprio canvas)
    canvas.style.width = `${modelo.largura * pxPorMmNaTela}px`;
    canvas.style.maxWidth = "100%";
    canvas.style.height = "auto";
    return avisos;
  }
}
