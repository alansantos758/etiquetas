// ============================================================
// LoteRepository.js
// Lote em montagem: fica guardado para não se perder ao recarregar
// a página ou trocar de aba.
// ============================================================

export class LoteRepository {
  constructor(armazenamento, chave) {
    this._armazenamento = armazenamento;
    this._chave = chave;
  }

  obter() {
    return this._armazenamento.ler(this._chave, null) || { modeloId: "", linhas: [] };
  }

  salvar(lote) {
    this._armazenamento.gravar(this._chave, lote);
  }
}
