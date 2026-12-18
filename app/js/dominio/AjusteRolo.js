// ============================================================
// AjusteRolo.js
// Rolo que está na impressora (30×20 ou 50×30, escolhido na barra
// do topo): na hora de imprimir e na prévia, o modelo é ajustado
// proporcionalmente a esse tamanho. "Tamanho do modelo" não ajusta.
// ============================================================

export class AjusteRolo {
  /**
   * @param {import("./ModeloFabrica.js").ModeloFabrica} fabrica
   * @param {{id:string, rotulo:string, largura?:number, altura?:number}[]} rolos
   * @param {{obter: () => {rolo?: string}}} configuracoes
   */
  constructor(fabrica, rolos, configuracoes) {
    this._fabrica = fabrica;
    this._rolos = rolos;
    this._configuracoes = configuracoes;
  }

  rolos() { return this._rolos; }

  atual() {
    const id = this._configuracoes.obter().rolo;
    return this._rolos.find(r => r.id === id) || this._rolos[0];
  }

  /** Modelo no tamanho do rolo atual (o original não muda). */
  ajustar(modelo) {
    const rolo = this.atual();
    if (!modelo || !rolo.largura || !rolo.altura) return modelo;
    if (modelo.largura === rolo.largura && modelo.altura === rolo.altura) return modelo;
    return this._fabrica.redimensionar(modelo, rolo.largura, rolo.altura);
  }
}
