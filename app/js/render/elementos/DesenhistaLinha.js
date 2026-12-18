// ============================================================
// DesenhistaLinha.js
// Linha cheia (horizontal ou vertical): a própria caixa pintada.
// ============================================================

export class DesenhistaLinha {
  desenhar(ctx, el, _texto, p) {
    ctx.fillRect(Math.round(el.x * p), Math.round(el.y * p), Math.max(1, Math.round(el.w * p)), Math.max(1, Math.round(el.h * p)));
    return [];
  }
}
