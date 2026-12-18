// ============================================================
// NavegacaoApps.js
// Menu de navegação entre os apps (mesmos links e cores da barra
// NavegacaoOperador.html dos apps Apps Script). Repassa o código
// da sessão do operador (?op=) que chegou no link. Os links do
// gestor só aparecem quando a barra dos apps mandou ?gestor=1 (a
// página estática não sabe a conta Google); fica lembrado aqui.
// ============================================================

import { Dom } from "./Dom.js";

export class NavegacaoApps {
  constructor(definicao, armazenamento, chaveGestor, local = window.location) {
    this._def = definicao;
    this._armazenamento = armazenamento;
    this._chaveGestor = chaveGestor;
    this._local = local;
  }

  montar(container) {
    const parametros = new URLSearchParams(this._local.search);
    const sessao = parametros.get(this._def.PARAMETRO_SESSAO);
    const gestor = this._ehGestor(parametros.get(this._def.PARAMETRO_GESTOR));
    const comSessao = url => (sessao ? `${url}${url.includes("?") ? "&" : "?"}${this._def.PARAMETRO_SESSAO}=${encodeURIComponent(sessao)}` : url);
    const links = this._def.LINKS.filter(l => gestor || !l.gestor);
    container.replaceChildren(Dom.el("nav", { class: "op-nav", "aria-label": "Apps" },
      links.map(l => l.traco ? Dom.el("span", { class: "op-nav-traco", "aria-hidden": "true" }) : Dom.el("a", {
        href: l.id === this._def.ATUAL ? "#" : comSessao(l.url),
        target: "_top",
        "data-nav": l.id,
        "aria-current": l.id === this._def.ATUAL ? "page" : null,
      }, l.rotulo))));
  }

  /** "1"/"0" no link atualiza o que fica lembrado; sem o parâmetro vale o último recebido (padrão: não). */
  _ehGestor(valor) {
    if (valor === "1" || valor === "0") this._armazenamento.gravar(this._chaveGestor, valor === "1");
    return this._armazenamento.ler(this._chaveGestor, false) === true;
  }
}
