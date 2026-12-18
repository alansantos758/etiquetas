// ============================================================
// DesenhistaTexto.js
// Texto dentro de uma caixa (mm): quebra de linha, alinhamento,
// faixa invertida (branco no preto) e ajuste automático da fonte
// para o texto inteiro caber.
// ============================================================

const ENTRELINHA = 1.12;
const FONTE_MINIMA_MM = 1.4;

export class DesenhistaTexto {
  desenhar(ctx, el, texto, p) {
    const x = el.x * p, y = el.y * p, w = el.w * p, h = el.h * p;
    const folga = el.inverso ? Math.max(2, 0.4 * p) : 0, larguraUtil = w - 2 * folga;
    if (el.inverso) { ctx.fillStyle = "#000"; ctx.fillRect(x, y, w, h); }
    if (!texto) { ctx.fillStyle = "#000"; return []; }

    const { tamanho, linhas, cortado } = this._medir(ctx, el, texto, larguraUtil, h, p);
    const altLinha = tamanho * ENTRELINHA, total = linhas.length * altLinha;
    let topo = y;
    if (el.vertical === "meio") topo = y + (h - total) / 2;
    else if (el.vertical === "base") topo = y + h - total;

    ctx.fillStyle = el.inverso ? "#fff" : "#000";
    ctx.textBaseline = "middle";
    ctx.textAlign = { esquerda: "left", direita: "right" }[el.alinhar] || "center";
    const xTexto = el.alinhar === "esquerda" ? x + folga : el.alinhar === "direita" ? x + w - folga : x + w / 2;
    linhas.forEach((linha, i) => ctx.fillText(linha, xTexto, topo + i * altLinha + altLinha / 2));
    ctx.fillStyle = "#000"; ctx.textAlign = "left";
    return cortado ? ["Texto cortado: aumente a caixa ou diminua a fonte"] : [];
  }

  _fonte(el, tamanho) {
    return `${el.negrito ? "bold " : ""}${Math.round(tamanho)}px ${el.mono ? "Consolas, 'Courier New', monospace" : "Arial, Helvetica, sans-serif"}`;
  }

  /** Maior fonte (até a definida) em que o texto cabe; sem ajuste, usa a definida e corta o que sobrar. */
  _medir(ctx, el, texto, largura, altura, p) {
    const maxima = Math.max(1, (el.fonte || 3) * p), minima = Math.min(maxima, FONTE_MINIMA_MM * p);
    if (el.ajustar !== false) {
      for (let t = maxima; t >= minima; t -= 1) {
        ctx.font = this._fonte(el, t);
        const linhas = this._quebrar(ctx, texto, largura);
        if (linhas.length * t * ENTRELINHA <= altura + 0.5 && linhas.every(l => ctx.measureText(l).width <= largura)) return { tamanho: t, linhas, cortado: false };
      }
    }
    const t = el.ajustar !== false ? minima : maxima;
    ctx.font = this._fonte(el, t);
    const cabem = Math.max(1, Math.floor((altura + 0.5) / (t * ENTRELINHA)));
    const todas = this._quebrar(ctx, texto, largura);
    const linhas = todas.slice(0, cabem).map(l => this._cortar(ctx, l, largura));
    if (todas.length > cabem) linhas[cabem - 1] = this._cortar(ctx, todas.slice(cabem - 1).join(" ") + "…", largura);
    return { tamanho: t, linhas, cortado: todas.length > cabem || todas.some(l => ctx.measureText(l).width > largura) };
  }

  _quebrar(ctx, texto, largura) {
    const linhas = [];
    String(texto).split(/\n/).forEach(paragrafo => {
      let atual = "";
      paragrafo.split(/\s+/).filter(Boolean).forEach(palavra => {
        const teste = atual ? `${atual} ${palavra}` : palavra;
        if (atual && ctx.measureText(teste).width > largura) { linhas.push(atual); atual = palavra; } else atual = teste;
      });
      linhas.push(atual);
    });
    return linhas;
  }

  _cortar(ctx, t, largura) {
    if (ctx.measureText(t).width <= largura) return t;
    let s = t.replace(/…$/, "");
    while (s.length > 1 && ctx.measureText(`${s}…`).width > largura) s = s.slice(0, -1);
    return `${s}…`;
  }
}
