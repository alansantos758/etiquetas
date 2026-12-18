// ============================================================
// Avisos.js
// Mensagens rápidas no canto da tela (ok, erro, info).
// ============================================================

import { Dom } from "./Dom.js";

export class Avisos {
  constructor(container) {
    this._container = container;
  }

  ok(texto) { this._mostrar(texto, "ok"); }
  erro(texto) { this._mostrar(texto, "erro", 7000); }
  info(texto) { this._mostrar(texto, "info"); }

  _mostrar(texto, tipo, ms = 3500) {
    const no = Dom.el("div", { class: `aviso aviso-${tipo}`, role: tipo === "erro" ? "alert" : "status" }, texto);
    this._container.append(no);
    setTimeout(() => no.classList.add("saindo"), ms);
    setTimeout(() => no.remove(), ms + 400);
  }
}
