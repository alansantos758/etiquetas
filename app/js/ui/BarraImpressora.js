// ============================================================
// BarraImpressora.js
// Topo do app: conectar/desconectar a Niimbot (Bluetooth ou USB)
// o rolo que está na impressora (30×20 / 50×30) e o estado da conexão.
// ============================================================

import { Dom } from "./Dom.js";

export class BarraImpressora {
  constructor(impressora, configuracoes, avisos, ajusteRolo, aoMudarRolo = () => {}) {
    this._ajusteRolo = ajusteRolo;
    this._aoMudarRolo = aoMudarRolo;
    this._impressora = impressora;
    this._configuracoes = configuracoes;
    this._avisos = avisos;
  }

  montar(container) {
    this._estado = Dom.el("span", { class: "estado" }, "Impressora não conectada");
    const preferida = this._configuracoes.obter().conexao;
    this._btBt = Dom.el("button", { class: preferida === "usb" ? "" : "pri", onclick: () => this._conectar("bluetooth") }, "🔵 Bluetooth");
    this._btUsb = Dom.el("button", { class: preferida === "usb" ? "pri" : "", onclick: () => this._conectar("usb") }, "🔌 USB");
    this._btSair = Dom.el("button", { onclick: () => this._impressora.desconectar(), disabled: true }, "Desconectar");
    const rolo = Dom.campo("Rolo", Dom.selecao(this._ajusteRolo.rolos().map(r => ({ id: r.id, rotulo: r.rotulo })), this._ajusteRolo.atual().id, v => {
      this._configuracoes.salvar({ rolo: v });
      this._avisos.ok(`Rolo: ${this._ajusteRolo.atual().rotulo}`);
      this._aoMudarRolo();
    }));
    rolo.classList.add("rolo");
    container.replaceChildren(Dom.el("div", { class: "barra-impressora" }, Dom.el("span", { class: "rotulo-conectar" }, "Impressora:"), this._btBt, this._btUsb, this._btSair, rolo, this._estado));
    this._impressora.aoMudar(e => this._atualizar(e));
  }

  async _conectar(tipo) {
    this._estado.textContent = "Conectando…"; this._estado.className = "estado";
    try {
      await this._impressora.conectar(tipo);
      this._configuracoes.salvar({ conexao: tipo });
    } catch (e) {
      this._estado.textContent = "Não conectou"; this._estado.className = "estado erro";
      if (!/cancel/i.test(e.message)) this._avisos.erro(`Não conectou: ${e.message}`);
    }
  }

  _atualizar({ conectada, descricao }) {
    this._btBt.disabled = this._btUsb.disabled = conectada;
    this._btSair.disabled = !conectada;
    this._estado.textContent = conectada ? `● Conectada: ${descricao}` : "Impressora não conectada";
    this._estado.className = `estado ${conectada ? "ok" : ""}`;
  }
}
