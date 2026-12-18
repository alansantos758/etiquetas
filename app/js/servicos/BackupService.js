// ============================================================
// BackupService.js
// Exporta e importa (JSON) os modelos e as configurações, para
// levar a outro computador ou guardar uma cópia.
// ============================================================

export class BackupService {
  constructor(modelos, configuracoes, versaoApp) {
    this._modelos = modelos;
    this._configuracoes = configuracoes;
    this._versao = versaoApp;
  }

  exportar() {
    return JSON.stringify({ app: "etiquetas-niimbot", versao: this._versao, em: new Date().toISOString(), modelos: this._modelos.exportar(), configuracao: this._configuracoes.obter() }, null, 2);
  }

  /** @returns {{modelos:number}} quantos modelos vieram */
  importar(texto, { comConfiguracao = true } = {}) {
    let dados;
    try { dados = JSON.parse(texto); } catch (_) { throw new Error("Arquivo inválido: não é um JSON"); }
    if (!dados || dados.app !== "etiquetas-niimbot") throw new Error("Este arquivo não é um backup do app Etiquetas Niimbot");
    const modelos = dados.modelos || {};
    Object.values(modelos).forEach(m => {
      if (!m || !m.id || !m.nome || !Array.isArray(m.elementos) || !(m.largura > 0) || !(m.altura > 0)) throw new Error(`Modelo inválido no arquivo: ${m && m.nome ? m.nome : "sem nome"}`);
    });
    this._modelos.importar(modelos);
    if (comConfiguracao && dados.configuracao) this._configuracoes.salvar(dados.configuracao);
    return { modelos: Object.keys(modelos).length };
  }
}
