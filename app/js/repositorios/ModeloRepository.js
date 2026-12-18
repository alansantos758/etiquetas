// ============================================================
// ModeloRepository.js
// Modelos de etiqueta: os prontos (ModelosPadrao) mais os do
// usuário. Editar um pronto grava uma versão por cima, com o
// mesmo id; "restaurar" apaga essa versão.
// ============================================================

export class ModeloRepository {
  constructor(armazenamento, modelosPadrao, chave) {
    this._armazenamento = armazenamento;
    this._padrao = modelosPadrao;
    this._chave = chave;
  }

  listar() {
    const guardados = this._guardados();
    const originais = this._padrao.todos();
    const idsOriginais = new Set(originais.map(m => m.id));
    const prontos = originais.map(m => (guardados[m.id] ? { ...guardados[m.id], padrao: true, alterado: true, ordem: m.ordem } : m));
    const meus = Object.values(guardados).filter(m => !idsOriginais.has(m.id)).sort((a, b) => a.nome.localeCompare(b.nome, "pt-BR"));
    return [...prontos, ...meus];
  }

  obter(id) {
    return this.listar().find(m => m.id === id) || null;
  }

  salvar(modelo) {
    const guardados = this._guardados();
    const limpo = JSON.parse(JSON.stringify(modelo));
    delete limpo.alterado; delete limpo.ordem;
    guardados[limpo.id] = limpo;
    this._armazenamento.gravar(this._chave, guardados);
    return this.obter(limpo.id);
  }

  /** Apaga um modelo do usuário, ou desfaz a edição de um pronto. */
  excluir(id) {
    const guardados = this._guardados();
    delete guardados[id];
    this._armazenamento.gravar(this._chave, guardados);
  }

  ehPronto(id) {
    return this._padrao.todos().some(m => m.id === id);
  }

  exportar() {
    return this._guardados();
  }

  importar(guardados) {
    this._armazenamento.gravar(this._chave, { ...this._guardados(), ...(guardados || {}) });
  }

  _guardados() {
    return this._armazenamento.ler(this._chave, {}) || {};
  }
}
