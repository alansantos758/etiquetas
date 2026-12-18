// ============================================================
// Abas.js
// Troca de telas (Modelos, Editor, Lote, Histórico, Configurações)
// e lembra a última aberta neste computador.
// ============================================================

import { Dom } from "./Dom.js";

export class Abas {
  /** @param {{id:string, rotulo:string, tela:{montar:Function, aoMostrar?:Function}}[]} definicoes */
  constructor(definicoes, armazenamento, chave = "etq-app-aba") {
    this._defs = definicoes;
    this._armazenamento = armazenamento;
    this._chave = chave;
    this._secoes = {};
    this._botoes = {};
  }

  montar(barra, conteudo) {
    barra.replaceChildren(...this._defs.map(d => (this._botoes[d.id] = Dom.el("button", { class: "aba", role: "tab", onclick: () => this.mostrar(d.id) }, d.rotulo))));
    conteudo.replaceChildren(...this._defs.map(d => {
      const secao = (this._secoes[d.id] = Dom.el("section", { class: "tela", id: `tela-${d.id}`, role: "tabpanel", hidden: true }));
      d.tela.montar(secao);
      return secao;
    }));
    const ultima = this._armazenamento.ler(this._chave, null);
    this.mostrar(this._defs.some(d => d.id === ultima) ? ultima : this._defs[0].id);
  }

  /** Redesenha a tela aberta (ex.: trocou o rolo e as prévias mudam). */
  atualizar() {
    const aberta = this._defs.find(d => !this._secoes[d.id].hidden);
    if (aberta && aberta.tela.aoMostrar) aberta.tela.aoMostrar();
  }

  mostrar(id) {
    this._defs.forEach(d => {
      const ativa = d.id === id;
      this._secoes[d.id].hidden = !ativa;
      this._botoes[d.id].setAttribute("aria-selected", String(ativa));
      if (ativa && d.tela.aoMostrar) d.tela.aoMostrar();
    });
    this._armazenamento.gravar(this._chave, id);
    window.scrollTo({ top: 0 });
  }
}
