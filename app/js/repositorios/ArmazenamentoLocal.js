// ============================================================
// ArmazenamentoLocal.js
// Gateway do localStorage (JSON). Sem armazenamento disponível
// (modo privado, cota cheia) o app continua, só não guarda.
// ============================================================

export class ArmazenamentoLocal {
  constructor(armazenamento = window.localStorage) {
    this._armazenamento = armazenamento;
  }

  ler(chave, padrao) {
    try {
      const bruto = this._armazenamento.getItem(chave);
      return bruto == null ? padrao : JSON.parse(bruto);
    } catch (_) {
      return padrao;
    }
  }

  gravar(chave, valor) {
    try {
      this._armazenamento.setItem(chave, JSON.stringify(valor));
      return true;
    } catch (_) {
      return false;
    }
  }

  apagar(chave) {
    try { this._armazenamento.removeItem(chave); } catch (_) { /* sem armazenamento */ }
  }
}
