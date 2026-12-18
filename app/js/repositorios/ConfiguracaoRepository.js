// ============================================================
// ConfiguracaoRepository.js
// Configurações deste computador (impressora, calibração, lote,
// tema). Valor ausente usa o padrão do Config.
// ============================================================

export class ConfiguracaoRepository {
  constructor(armazenamento, chave, padrao) {
    this._armazenamento = armazenamento;
    this._chave = chave;
    this._padrao = padrao;
  }

  obter() {
    return { ...this._padrao, ...(this._armazenamento.ler(this._chave, {}) || {}) };
  }

  salvar(parcial) {
    const nova = { ...this.obter(), ...parcial };
    this._armazenamento.gravar(this._chave, nova);
    return nova;
  }

  restaurarPadrao() {
    this._armazenamento.apagar(this._chave);
    return this.obter();
  }

  /** Tamanhos de etiqueta que o usuário tem ("30x20, 40x30") → [{largura, altura}] */
  tamanhos() {
    return String(this.obter().tamanhos || "")
      .split(/[,;\s]+/)
      .map(t => t.toLowerCase().split("x").map(Number))
      .filter(([l, a]) => l > 0 && a > 0)
      .map(([largura, altura]) => ({ largura, altura }));
  }
}
