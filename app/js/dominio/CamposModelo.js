// ============================================================
// CamposModelo.js
// Campos variáveis de um modelo: os textos dos elementos usam
// {chave}. Descobre os campos, preenche os valores e resolve os
// campos automáticos ({data}, {hora}).
// ============================================================

const PADRAO_CAMPO = /\{([a-z0-9_]+)\}/gi;

export class CamposModelo {
  /** @param {() => Date} relogio permite testar sem depender da hora real */
  constructor(relogio = () => new Date()) {
    this._relogio = relogio;
  }

  /** Campos que o operador preenche: os declarados no modelo e os achados nos textos (sem os automáticos). */
  extrair(modelo) {
    const declarados = (modelo.campos || []).map(c => ({ chave: c.chave, rotulo: c.rotulo || c.chave, exemplo: c.exemplo || "" }));
    const conhecidas = new Set(declarados.map(c => c.chave));
    (modelo.elementos || []).forEach(el => {
      for (const [, chave] of String(el.texto || "").matchAll(PADRAO_CAMPO)) {
        const k = chave.toLowerCase();
        if (!conhecidas.has(k) && !this._automaticos()[k]) { conhecidas.add(k); declarados.push({ chave: k, rotulo: k, exemplo: "" }); }
      }
    });
    const usadas = this._chavesUsadas(modelo);
    return declarados.filter(c => usadas.has(c.chave));
  }

  /** Valores de exemplo do modelo, para as prévias. */
  exemplos(modelo) {
    return Object.fromEntries(this.extrair(modelo).map(c => [c.chave, c.exemplo]));
  }

  /** Troca {chave} pelo valor; campo sem valor vira vazio. */
  preencher(texto, dados) {
    const automaticos = this._automaticos();
    return String(texto || "").replace(PADRAO_CAMPO, (_, chave) => {
      const k = chave.toLowerCase();
      if (dados && dados[k] != null && dados[k] !== "") return String(dados[k]);
      return automaticos[k] != null ? automaticos[k] : "";
    });
  }

  /**
   * Texto pronto de um elemento, ou null quando ele deve sumir: todos os campos dele estão vazios
   * (ex.: "S/N {serie}" sem série), a não ser que o elemento seja "sempre" (ex.: "HDMI {versao}"). Separadores " · " que sobram nas pontas são tirados.
   */
  textoDoElemento(texto, dados, { sempre = false } = {}) {
    const chaves = [...String(texto || "").matchAll(PADRAO_CAMPO)].map(m => m[1].toLowerCase());
    if (!sempre && chaves.length && chaves.every(k => this.preencher(`{${k}}`, dados) === "")) return null;
    return this.preencher(texto, dados)
      .replace(/(\s*·\s*){2,}/g, " · ")
      .replace(/^\s*·\s*|\s*·\s*$/g, "")
      .trim();
  }

  _chavesUsadas(modelo) {
    const usadas = new Set();
    (modelo.elementos || []).forEach(el => { for (const [, chave] of String(el.texto || "").matchAll(PADRAO_CAMPO)) usadas.add(chave.toLowerCase()); });
    return usadas;
  }

  _automaticos() {
    const agora = this._relogio(), dois = n => String(n).padStart(2, "0");
    return {
      data: `${dois(agora.getDate())}/${dois(agora.getMonth() + 1)}/${agora.getFullYear()}`,
      hora: `${dois(agora.getHours())}:${dois(agora.getMinutes())}`,
    };
  }
}
