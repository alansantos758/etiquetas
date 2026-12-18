// ============================================================
// DesenhistaCodigoBarras.js
// Código de barras (JsBarcode) com a barra mais larga que couber
// na caixa, em pontos inteiros (nítido na térmica).
// ============================================================

const MODULO_MAXIMO = 4;

export class DesenhistaCodigoBarras {
  /** @param {Function} jsBarcode biblioteca JsBarcode (global da página) */
  constructor(jsBarcode) {
    this._jsBarcode = jsBarcode;
  }

  desenhar(ctx, el, texto, p) {
    if (!texto) return [];
    const x = el.x * p, y = el.y * p, w = el.w * p, h = Math.max(4, el.h * p);
    let melhor = null;
    for (let modulo = MODULO_MAXIMO; modulo >= 1; modulo--) {
      const cv = this._gerar(texto, el.formato || "CODE128", modulo, h);
      if (!cv) return this._invalido(ctx, x, y, w, h, el.formato);
      melhor = cv;
      if (cv.width <= w) break;
    }
    if (melhor.width <= w) {
      ctx.drawImage(melhor, Math.round(x + (w - melhor.width) / 2), Math.round(y));
      return [];
    }
    ctx.drawImage(melhor, Math.round(x), Math.round(y), Math.round(w), Math.round(h));
    return [`Código "${texto}" não cabe na largura: as barras ficam finas demais para ler`];
  }

  _gerar(texto, formato, modulo, altura) {
    const cv = document.createElement("canvas");
    try {
      this._jsBarcode(cv, texto, { format: formato, displayValue: false, margin: 0, height: Math.round(altura), width: modulo });
      return cv;
    } catch (_) {
      return null;
    }
  }

  _invalido(ctx, x, y, w, h, formato) {
    ctx.fillRect(x, y, w, 1); ctx.fillRect(x, y + h - 1, w, 1); ctx.fillRect(x, y, 1, h); ctx.fillRect(x + w - 1, y, 1, h);
    return [`Valor inválido para ${formato || "CODE128"}`];
  }
}
