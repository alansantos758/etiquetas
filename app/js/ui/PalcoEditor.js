// ============================================================
// PalcoEditor.js
// Área de desenho do editor: mostra a etiqueta ampliada, seleciona
// elemento com clique, arrasta para mover e puxa o canto para
// redimensionar (com grade em mm).
// ============================================================

import { Dom } from "./Dom.js";

const ALCA_MM = 1.6;

export class PalcoEditor {
  constructor(renderizador, campos, passoGradeMm) {
    this._renderizador = renderizador;
    this._campos = campos;
    this._passo = passoGradeMm;
    this._modelo = null;
    this._selecionadoId = null;
    this._zoom = 12;
    this._arrasto = null;
    this.aoSelecionar = () => {};
    this.aoAlterar = () => {}; // (final:boolean)
    this.avisos = [];
  }

  montar(container) {
    this._canvas = Dom.el("canvas", { class: "etiqueta palco-etiqueta" });
    this._sobreposicao = Dom.el("canvas", { class: "palco-sobreposicao", tabindex: 0 });
    this._sobreposicao.addEventListener("pointerdown", e => this._iniciar(e));
    this._sobreposicao.addEventListener("pointermove", e => this._mover(e));
    this._sobreposicao.addEventListener("pointerup", e => this._terminar(e));
    this._sobreposicao.addEventListener("pointercancel", e => this._terminar(e));
    container.append(Dom.el("div", { class: "palco" }, Dom.el("div", { class: "palco-quadro" }, this._canvas, this._sobreposicao)));
  }

  definir(modelo, selecionadoId, zoom) {
    this._modelo = modelo;
    this._selecionadoId = selecionadoId;
    if (zoom) this._zoom = zoom;
    this.desenhar();
  }

  desenhar() {
    if (!this._modelo) return;
    const m = this._modelo, z = this._zoom, dpr = window.devicePixelRatio || 1;
    this.avisos = this._renderizador.renderizar(this._canvas, m, this._campos.exemplos(m), {});
    const w = m.largura * z, h = m.altura * z;
    [this._canvas, this._sobreposicao].forEach(c => { c.style.width = `${w}px`; c.style.height = `${h}px`; });
    this._sobreposicao.width = Math.round(w * dpr); this._sobreposicao.height = Math.round(h * dpr);
    const ctx = this._sobreposicao.getContext("2d");
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, w, h);
    m.elementos.forEach(el => {
      const sel = el.id === this._selecionadoId;
      ctx.setLineDash(sel ? [] : [3, 3]);
      ctx.strokeStyle = sel ? "#1a73e8" : "rgba(26,115,232,.35)";
      ctx.lineWidth = sel ? 2 : 1;
      ctx.strokeRect(el.x * z, el.y * z, Math.max(2, el.w * z), Math.max(2, el.h * z));
      if (sel) { ctx.fillStyle = "#1a73e8"; const a = ALCA_MM * z * 0.6; ctx.fillRect((el.x + el.w) * z - a / 2, (el.y + el.h) * z - a / 2, a, a); }
    });
  }

  /** Move o selecionado com o teclado (setas), em passos da grade. */
  deslocar(dx, dy, redimensionar = false) {
    const el = this._selecionado();
    if (!el) return;
    if (redimensionar) { el.w = this._arred(Math.max(this._passo, el.w + dx)); el.h = this._arred(Math.max(0.2, el.h + dy)); }
    else { el.x = this._arred(el.x + dx); el.y = this._arred(el.y + dy); }
    this.desenhar();
    this.aoAlterar(true);
  }

  _selecionado() {
    return this._modelo && this._modelo.elementos.find(e => e.id === this._selecionadoId);
  }

  _emMm(e) {
    const r = this._sobreposicao.getBoundingClientRect();
    return { x: (e.clientX - r.left) / this._zoom, y: (e.clientY - r.top) / this._zoom };
  }

  _iniciar(e) {
    if (!this._modelo) return;
    const p = this._emMm(e), sel = this._selecionado();
    this._sobreposicao.focus();
    if (sel && Math.abs(p.x - (sel.x + sel.w)) <= ALCA_MM && Math.abs(p.y - (sel.y + sel.h)) <= ALCA_MM) {
      this._arrasto = { modo: "tamanho", el: sel, x0: p.x, y0: p.y, w0: sel.w, h0: sel.h };
    } else {
      const folga = 0.8;
      const alvo = [...this._modelo.elementos].reverse().find(el => p.x >= el.x - folga && p.x <= el.x + el.w + folga && p.y >= el.y - folga && p.y <= el.y + el.h + folga);
      this._selecionadoId = alvo ? alvo.id : null;
      this.aoSelecionar(this._selecionadoId);
      this._arrasto = alvo ? { modo: "mover", el: alvo, x0: p.x, y0: p.y, ex: alvo.x, ey: alvo.y } : null;
      this.desenhar();
    }
    if (this._arrasto) this._sobreposicao.setPointerCapture(e.pointerId);
  }

  _mover(e) {
    const p = this._emMm(e);
    if (!this._arrasto) {
      const sel = this._selecionado();
      const naAlca = sel && Math.abs(p.x - (sel.x + sel.w)) <= ALCA_MM && Math.abs(p.y - (sel.y + sel.h)) <= ALCA_MM;
      this._sobreposicao.style.cursor = naAlca ? "nwse-resize" : "default";
      return;
    }
    const a = this._arrasto, dx = p.x - a.x0, dy = p.y - a.y0;
    if (a.modo === "mover") { a.el.x = this._arred(a.ex + dx); a.el.y = this._arred(a.ey + dy); }
    else { a.el.w = this._arred(Math.max(this._passo, a.w0 + dx)); a.el.h = this._arred(Math.max(0.2, a.h0 + dy)); }
    this.desenhar();
    this.aoAlterar(false);
  }

  _terminar(e) {
    if (!this._arrasto) return;
    try { this._sobreposicao.releasePointerCapture(e.pointerId); } catch (_) { /* já solto */ }
    this._arrasto = null;
    this.aoAlterar(true);
  }

  _arred(v) {
    return Math.round(v / this._passo) * this._passo;
  }
}
