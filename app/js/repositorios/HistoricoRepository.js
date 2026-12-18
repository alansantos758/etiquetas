// ============================================================
// HistoricoRepository.js
// Últimas impressões (para reimprimir). Guarda o modelo usado e
// as linhas com os dados; o mais recente fica primeiro.
// ============================================================

export class HistoricoRepository {
  constructor(armazenamento, chave, maximo) {
    this._armazenamento = armazenamento;
    this._chave = chave;
    this._maximo = maximo;
  }

  listar() {
    return this._armazenamento.ler(this._chave, []) || [];
  }

  registrar({ modeloId, modeloNome, linhas }) {
    const total = linhas.reduce((s, l) => s + (Number(l.copias) || 1), 0);
    const registro = { id: `h-${Date.now().toString(36)}`, em: new Date().toISOString(), modeloId, modeloNome, linhas, total };
    this._armazenamento.gravar(this._chave, [registro, ...this.listar()].slice(0, this._maximo));
    return registro;
  }

  limpar() {
    this._armazenamento.gravar(this._chave, []);
  }
}
