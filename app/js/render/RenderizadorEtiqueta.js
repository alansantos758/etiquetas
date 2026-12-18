// ============================================================
// RenderizadorEtiqueta.js
// Desenha um modelo com os dados num canvas, na resolução da
// impressora, só em preto e branco. Cada tipo de elemento tem o
// seu desenhista (tipo novo = desenhista novo, sem mexer aqui).
// ============================================================

const TIPOS_COM_TEXTO = new Set(["texto", "codigo", "qr"]);

export class RenderizadorEtiqueta {
  /**
   * @param {Object<string, {desenhar: Function}>} desenhistas por tipo de elemento
   * @param {import('../dominio/CamposModelo.js').CamposModelo} campos
   */
  constructor(desenhistas, campos, pontosPorMm, larguraMaximaMm) {
    this._desenhistas = desenhistas;
    this._campos = campos;
    this._p = pontosPorMm;
    this._larguraMaxima = larguraMaximaMm;
  }

  /**
   * @returns {string[]} avisos (texto cortado, código que não cabe…)
   * opcoes: { deslocamentoXmm, deslocamentoYmm, limiar }
   */
  renderizar(canvas, modelo, dados, opcoes = {}) {
    const p = this._p;
    // largura em múltiplos de 8 pontos (bytes inteiros por linha na impressora)
    const W = Math.ceil((modelo.largura * p) / 8) * 8, H = Math.round(modelo.altura * p);
    canvas.width = W; canvas.height = H;
    const ctx = canvas.getContext("2d", { willReadFrequently: true });
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.fillStyle = "#fff"; ctx.fillRect(0, 0, W, H);
    ctx.save();
    ctx.translate(Math.round((opcoes.deslocamentoXmm || 0) * p), Math.round((opcoes.deslocamentoYmm || 0) * p));
    ctx.fillStyle = "#000";

    const avisos = [];
    (modelo.elementos || []).forEach(el => {
      const desenhista = this._desenhistas[el.tipo];
      if (!desenhista) return;
      let texto = null;
      if (TIPOS_COM_TEXTO.has(el.tipo)) {
        texto = this._campos.textoDoElemento(el.texto, dados, { sempre: !!el.sempre });
        if (texto === null) return;
      }
      ctx.save();
      avisos.push(...(desenhista.desenhar(ctx, el, texto, p) || []));
      ctx.restore();
    });
    ctx.restore();

    if (modelo.largura > this._larguraMaxima) avisos.push(`A B1 imprime no máximo ${this._larguraMaxima} mm de largura`);
    this._binarizar(ctx, W, H, opcoes.limiar || 150);
    return [...new Set(avisos)];
  }

  /** Térmica: só preto ou branco (o antisserrilhado viraria cinza borrado). */
  _binarizar(ctx, W, H, limiar) {
    const img = ctx.getImageData(0, 0, W, H), d = img.data;
    for (let i = 0; i < d.length; i += 4) {
      const v = (d[i] + d[i + 1] + d[i + 2]) / 3 < limiar ? 0 : 255;
      d[i] = d[i + 1] = d[i + 2] = v; d[i + 3] = 255;
    }
    ctx.putImageData(img, 0, 0);
  }
}
