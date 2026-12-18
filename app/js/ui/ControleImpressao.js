// ============================================================
// ControleImpressao.js
// Ponto único de impressão das telas: confirma lote grande,
// mostra o progresso com botão de cancelar e avisa o resultado.
// ============================================================

import { Dom } from "./Dom.js";

export class ControleImpressao {
  constructor(impressaoService, impressora, configuracoes, avisos) {
    this._servico = impressaoService;
    this._impressora = impressora;
    this._configuracoes = configuracoes;
    this._avisos = avisos;
    this._ouvintes = new Set();
  }

  /** fn(ocupada) — para as telas travarem os botões durante a impressão */
  aoMudar(fn) { this._ouvintes.add(fn); }

  get ocupada() { return this._servico.ocupada; }
  get conectada() { return this._impressora.conectada; }

  montar(container) {
    this._texto = Dom.el("span", {}, "");
    this._barra = Dom.el("progress", { max: 100, value: 0 });
    this._painel = Dom.el("div", { class: "progresso-impressao", hidden: true },
      this._texto, this._barra, Dom.el("button", { onclick: () => { this._servico.cancelar(); this._texto.textContent = "Cancelando após a etiqueta atual…"; } }, "⏹ Cancelar"));
    container.replaceChildren(this._painel);
  }

  /** @returns {Promise<boolean>} se imprimiu alguma */
  async imprimir(modelo, linhas) {
    if (!this._impressora.conectada) { this._avisos.erro("Conecte a impressora no topo da página (Bluetooth ou USB)."); return false; }
    const total = linhas.reduce((s, l) => s + (Number(l.copias) || 1), 0);
    const limite = Number(this._configuracoes.obter().confirmarAcima) || 0;
    if (limite && total > limite && !window.confirm(`Imprimir ${total} etiquetas do modelo "${modelo.nome}"?`)) return false;

    this._painel.hidden = false; this._barra.value = 0;
    this._texto.textContent = `Imprimindo 0 de ${linhas.length}…`;
    this._avisar(true);
    try {
      const r = await this._servico.imprimir(modelo, linhas, (feitas, de) => {
        this._barra.value = Math.round((feitas / de) * 100);
        this._texto.textContent = `Imprimindo ${feitas} de ${de}…`;
      });
      if (r.cancelado) this._avisos.info(`Cancelado: ${r.impressas} de ${r.total} impressas.`);
      else this._avisos.ok(`Impresso: ${total} etiqueta(s).`);
      return r.impressas > 0;
    } catch (e) {
      this._avisos.erro(`Erro na impressão: ${e.message}`);
      return false;
    } finally {
      this._painel.hidden = true;
      this._avisar(false);
    }
  }

  _avisar(ocupada) { this._ouvintes.forEach(fn => fn(ocupada)); }
}
