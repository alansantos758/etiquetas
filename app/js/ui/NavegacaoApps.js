// ============================================================
// NavegacaoApps.js
// Menu de navegação entre os apps (mesmos links e cores da barra
// NavegacaoOperador.html dos apps Apps Script). Repassa o código
// da sessão do operador (?op=) que chegou no link.
// ============================================================

import { Dom } from "./Dom.js";

export class NavegacaoApps {
  constructor(definicao, local = window.location) {
    this._def = definicao;
    this._local = local;
  }

  montar(container) {
    const sessao = new URLSearchParams(this._local.search).get(this._def.PARAMETRO_SESSAO);
    const comSessao = url => (sessao ? `${url}${url.includes("?") ? "&" : "?"}${this._def.PARAMETRO_SESSAO}=${encodeURIComponent(sessao)}` : url);
    container.replaceChildren(Dom.el("nav", { class: "op-nav", "aria-label": "Apps do operador" },
      this._def.LINKS.map(l => l.traco ? Dom.el("span", { class: "op-nav-traco", "aria-hidden": "true" }) : Dom.el("a", {
        href: l.id === this._def.ATUAL ? "#" : comSessao(l.url),
        target: "_top",
        "data-nav": l.id,
        "aria-current": l.id === this._def.ATUAL ? "page" : null,
      }, l.rotulo))));
  }
}
