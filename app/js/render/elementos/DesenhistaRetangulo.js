// ============================================================
// DesenhistaRetangulo.js
// Moldura (contorno com espessura em mm) ou retângulo cheio.
// ============================================================

export class DesenhistaRetangulo {
  desenhar(ctx, el, _texto, p) {
    const x = Math.round(el.x * p), y = Math.round(el.y * p), w = Math.round(el.w * p), h = Math.round(el.h * p);
    if (el.preenchido) { ctx.fillRect(x, y, w, h); return []; }
    const e = Math.max(1, Math.round((el.espessura || 0.4) * p));
    ctx.fillRect(x, y, w, e); ctx.fillRect(x, y + h - e, w, e);
    ctx.fillRect(x, y, e, h); ctx.fillRect(x + w - e, y, e, h);
    return [];
  }
}
