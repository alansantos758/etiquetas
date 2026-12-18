// ============================================================
// LoteService.js
// Monta as linhas de um lote: sequência numérada (ex.: CAB-0001 a
// CAB-0100) e colagem de uma planilha (Google Sheets / Excel).
// ============================================================

export const LIMITE_LINHAS_LOTE = 2000;

export class LoteService {
  /**
   * Sequência num campo; os outros campos recebem os valores fixos.
   * @param {{campo:string, prefixo:string, inicio:number, fim:number, digitos:number, sufixo:string, passo:number, fixos:object, copias:number}} p
   */
  sequencia(p) {
    const inicio = Number(p.inicio), fim = Number(p.fim), passo = Math.abs(Number(p.passo) || 1);
    if (!p.campo) throw new Error("Escolha o campo que recebe a sequência");
    if (!Number.isFinite(inicio) || !Number.isFinite(fim)) throw new Error("Início e fim precisam ser números");
    const quantidade = Math.floor(Math.abs(fim - inicio) / passo) + 1;
    if (quantidade > LIMITE_LINHAS_LOTE) throw new Error(`No máximo ${LIMITE_LINHAS_LOTE} etiquetas por lote`);
    const sentido = fim >= inicio ? 1 : -1, digitos = Math.max(0, Number(p.digitos) || 0);
    return Array.from({ length: quantidade }, (_, i) => {
      const n = String(inicio + sentido * i * passo).padStart(digitos, "0");
      return { dados: { ...(p.fixos || {}), [p.campo]: `${p.prefixo || ""}${n}${p.sufixo || ""}` }, copias: Number(p.copias) || 1 };
    });
  }

  /**
   * Texto colado (TAB do Sheets/Excel, ";" ou ","). Se a 1ª linha tiver os nomes dos campos (chave ou rótulo),
   * ela vira o cabeçalho; senão as colunas seguem a ordem dos campos. Coluna "cópias"/"qtd" vira as cópias.
   * @param {{chave:string, rotulo:string}[]} campos
   */
  colagem(texto, campos) {
    const linhas = String(texto || "").split(/\r?\n/).filter(l => l.trim() !== "");
    if (!linhas.length) return [];
    const sep = linhas[0].includes("\t") ? "\t" : linhas[0].includes(";") ? ";" : linhas.some(l => l.includes(",")) && campos.length > 1 ? "," : "\t";
    const celulas = linhas.map(l => l.split(sep).map(c => c.trim().replace(/^"(.*)"$/, "$1")));
    const normal = s => String(s).toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "").trim();
    const porNome = {};
    campos.forEach(c => { porNome[normal(c.chave)] = c.chave; porNome[normal(c.rotulo)] = c.chave; });
    ["copias", "copia", "qtd", "quantidade de etiquetas"].forEach(n => { if (!porNome[n]) porNome[n] = "__copias"; });

    const cabecalho = celulas[0].map(c => porNome[normal(c)] || null);
    const temCabecalho = cabecalho.some(Boolean);
    const colunas = temCabecalho ? cabecalho : campos.map(c => c.chave);
    const corpo = temCabecalho ? celulas.slice(1) : celulas;
    if (corpo.length > LIMITE_LINHAS_LOTE) throw new Error(`No máximo ${LIMITE_LINHAS_LOTE} etiquetas por lote`);

    return corpo.map(cel => {
      const dados = {}; let copias = 1;
      colunas.forEach((chave, i) => {
        if (!chave || cel[i] == null) return;
        if (chave === "__copias") copias = Math.max(1, parseInt(cel[i], 10) || 1);
        else dados[chave] = cel[i];
      });
      return { dados, copias };
    });
  }
}
