// ============================================================
// TelaHistorico.js
// Últimas impressões deste computador: reimprimir ou levar para o
// lote para ajustar antes.
// ============================================================

import { Dom } from "./Dom.js";

export class TelaHistorico {
  constructor({ historico, modelos, controleImpressao, avisos, acoes }) {
    this._historico = historico;
    this._modelos = modelos;
    this._impressao = controleImpressao;
    this._avisos = avisos;
    this._acoes = acoes; // { abrirNoLote(modelo, linhas) }
  }

  montar(secao) {
    this._lista = Dom.el("div", { class: "card" });
    secao.append(this._lista);
  }

  aoMostrar() {
    const registros = this._historico.listar();
    const cabecalho = Dom.el("div", { class: "linha" }, Dom.el("h2", {}, "Histórico de impressões"), Dom.el("span", { class: "espaco" }),
      registros.length ? Dom.el("button", { class: "perigo", onclick: () => { if (window.confirm("Apagar o histórico deste computador?")) { this._historico.limpar(); this.aoMostrar(); } } }, "🗑 Limpar histórico") : null);
    if (!registros.length) { this._lista.replaceChildren(cabecalho, Dom.el("p", { class: "vazio" }, "Nada impresso ainda neste computador.")); return; }
    const formato = new Intl.DateTimeFormat("pt-BR", { dateStyle: "short", timeStyle: "short" });
    this._lista.replaceChildren(cabecalho, Dom.el("div", { class: "rolagem" }, Dom.el("table", { class: "tabela" },
      Dom.el("thead", {}, Dom.el("tr", {}, ["Quando", "Modelo", "Etiquetas", "Conteúdo", ""].map(t => Dom.el("th", {}, t)))),
      Dom.el("tbody", {}, registros.map(r => {
        const modelo = this._modelos.obter(r.modeloId);
        const resumo = r.linhas.slice(0, 3).map(l => Object.values(l.dados).filter(Boolean).slice(0, 2).join(" · ")).join(" | ") + (r.linhas.length > 3 ? " …" : "");
        return Dom.el("tr", {},
          Dom.el("td", {}, formato.format(new Date(r.em))),
          Dom.el("td", {}, modelo ? r.modeloNome : `${r.modeloNome} (excluído)`),
          Dom.el("td", {}, String(r.total)),
          Dom.el("td", { class: "dica" }, resumo),
          Dom.el("td", { class: "acoes-linha" },
            Dom.el("button", { disabled: !modelo, onclick: () => this._impressao.imprimir(modelo, r.linhas) }, "🖨️ Reimprimir"),
            Dom.el("button", { disabled: !modelo, onclick: () => this._acoes.abrirNoLote(modelo, r.linhas) }, "📋 Abrir no lote")));
      })))));
  }
}
