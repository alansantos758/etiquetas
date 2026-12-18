// ============================================================
// TelaLote.js
// Impressão em lote: escolhe o modelo, monta a lista (à mão,
// colando da planilha ou com uma sequência), confere a prévia e
// imprime tudo ou só as linhas marcadas.
// ============================================================

import { Dom } from "./Dom.js";

export class TelaLote {
  constructor({ modelos, campos, loteService, loteRepo, miniatura, controleImpressao, avisos, previaMaxima }) {
    this._modelos = modelos;
    this._campos = campos;
    this._servico = loteService;
    this._repo = loteRepo;
    this._miniatura = miniatura;
    this._impressao = controleImpressao;
    this._avisos = avisos;
    this._previaMaxima = previaMaxima;
    this._lote = this._repo.obter();
    this._marcadas = new Set();
  }

  /** Chamado pela tela de Modelos/Histórico ("Adicionar ao lote"). */
  adicionar(modelo, linhas) {
    if (this._lote.modeloId && this._lote.modeloId !== modelo.id && this._lote.linhas.length) {
      if (!window.confirm(`O lote atual é de outro modelo. Trocar para "${modelo.nome}" e começar um lote novo?`)) return false;
      this._lote = { modeloId: modelo.id, linhas: [] };
    }
    this._lote.modeloId = modelo.id;
    this._lote.linhas.push(...linhas.map(l => ({ dados: { ...l.dados }, copias: l.copias || 1 })));
    this._gravar();
    this._avisos.ok(`${linhas.length} linha(s) no lote (${this._lote.linhas.length} no total).`);
    return true;
  }

  montar(secao) {
    this._topo = Dom.el("div", { class: "card" });
    this._ferramentas = Dom.el("div", { class: "card ferramentas-lote", hidden: true });
    this._tabela = Dom.el("div", { class: "card tabela-lote" });
    this._previa = Dom.el("div", { class: "card" });
    secao.append(this._topo, this._ferramentas, this._tabela, this._previa);
    this._impressao.aoMudar(() => this._desenharTopo());
  }

  aoMostrar() {
    const lista = this._modelos.listar();
    if (!this._modelo() && lista.length) { this._lote.modeloId = lista[0].id; this._gravar(false); }
    this._desenharTudo();
  }

  _modelo() { return this._lote.modeloId ? this._modelos.obter(this._lote.modeloId) : null; }

  _desenharTudo() { this._desenharTopo(); this._desenharTabela(); this._desenharPrevia(); }

  _desenharTopo() {
    const modelo = this._modelo(), linhas = this._lote.linhas;
    const total = linhas.reduce((s, l) => s + (Number(l.copias) || 1), 0);
    const marcadas = this._marcadas.size, ocupada = this._impressao.ocupada;
    this._topo.replaceChildren(
      Dom.el("div", { class: "linha" },
        Dom.campo("Modelo do lote", Dom.selecao(this._modelos.listar().map(m => ({ id: m.id, rotulo: `${m.icone || ""} ${m.nome} (${m.largura}×${m.altura})` })), this._lote.modeloId, id => { this._lote.modeloId = id; this._gravar(); })),
        Dom.el("div", { class: "resumo-lote" }, Dom.el("b", {}, `${linhas.length}`), " linha(s) · ", Dom.el("b", {}, `${total}`), " etiqueta(s)")),
      Dom.el("div", { class: "linha acoes" },
        Dom.el("button", { onclick: () => this._novaLinha() }, "➕ Linha"),
        Dom.el("button", { onclick: () => this._abrirFerramenta("colar") }, "📋 Colar da planilha"),
        Dom.el("button", { onclick: () => this._abrirFerramenta("sequencia") }, "🔢 Sequência"),
        Dom.el("button", { class: "perigo", disabled: !linhas.length, onclick: () => this._limpar() }, "🗑 Limpar lote"),
        Dom.el("span", { class: "espaco" }),
        Dom.el("button", { disabled: ocupada || !marcadas, onclick: () => this._imprimir(true) }, `🖨️ Imprimir marcadas (${marcadas})`),
        Dom.el("button", { class: "pri", disabled: ocupada || !linhas.length || !modelo, onclick: () => this._imprimir(false) }, `🖨️ Imprimir lote (${total})`)));
  }

  _abrirFerramenta(qual) {
    const modelo = this._modelo();
    if (!modelo) return;
    const campos = this._campos.extrair(modelo);
    const fechar = Dom.el("button", { onclick: () => { this._ferramentas.hidden = true; } }, "Fechar");
    this._ferramentas.hidden = false;
    if (qual === "colar") {
      const area = Dom.el("textarea", { rows: 8, placeholder: `Copie as células no Google Sheets/Excel e cole aqui.\nColunas: ${campos.map(c => c.rotulo).join(" | ")} | Cópias (opcional)\nA 1ª linha pode ser o cabeçalho com esses nomes.` });
      this._ferramentas.replaceChildren(Dom.el("h3", {}, "📋 Colar da planilha"), area,
        Dom.el("div", { class: "linha acoes" },
          Dom.el("button", { class: "pri", onclick: () => this._aplicarColagem(area.value, campos) }, "Adicionar ao lote"), fechar));
      area.focus();
      return;
    }
    const p = { campo: (campos.find(c => c.chave === "codigo") || campos[0] || {}).chave, prefixo: "", inicio: 1, fim: 10, digitos: 4, sufixo: "", passo: 1, copias: 1, fixos: {} };
    const exemplo = Dom.el("span", { class: "dica" });
    const atualizarExemplo = () => { const n = d => `${p.prefixo}${String(d).padStart(p.digitos, "0")}${p.sufixo}`; exemplo.textContent = `Exemplo: ${n(p.inicio)} … ${n(p.fim)}`; };
    const texto = (chave, rotulo) => Dom.campo(rotulo, Dom.el("input", { value: p[chave], oninput: e => { p[chave] = e.target.value; atualizarExemplo(); } }));
    const num = (chave, rotulo) => Dom.campo(rotulo, Dom.numero(p[chave], v => { p[chave] = v; atualizarExemplo(); }, { passo: 1 }));
    const fixos = Dom.el("div", { class: "grade-3" });
    const desenharFixos = () => fixos.replaceChildren(...campos.filter(c => c.chave !== p.campo).map(c => Dom.campo(`${c.rotulo} (fixo)`, Dom.el("input", { value: p.fixos[c.chave] || "", placeholder: `ex.: ${c.exemplo}`, oninput: e => { p.fixos[c.chave] = e.target.value; } }))));
    this._ferramentas.replaceChildren(Dom.el("h3", {}, "🔢 Sequência"),
      Dom.el("div", { class: "grade-3" },
        Dom.campo("Campo da sequência", Dom.selecao(campos.map(c => ({ id: c.chave, rotulo: c.rotulo })), p.campo, v => { p.campo = v; desenharFixos(); })),
        texto("prefixo", "Prefixo"), num("inicio", "Início"), num("fim", "Fim"), num("digitos", "Dígitos (zeros à esquerda)"), texto("sufixo", "Sufixo"), num("passo", "Passo"), num("copias", "Cópias de cada")),
      exemplo, Dom.el("h4", {}, "Valores iguais em todas"), fixos,
      Dom.el("div", { class: "linha acoes" }, Dom.el("button", { class: "pri", onclick: () => this._aplicarSequencia(p) }, "Gerar no lote"), fechar));
    desenharFixos(); atualizarExemplo();
  }

  _aplicarColagem(texto, campos) {
    try {
      const linhas = this._servico.colagem(texto, campos);
      if (!linhas.length) return this._avisos.erro("Nada para colar.");
      this._lote.linhas.push(...linhas);
      this._ferramentas.hidden = true;
      this._gravar();
      this._avisos.ok(`${linhas.length} linha(s) adicionadas.`);
    } catch (e) { this._avisos.erro(e.message); }
  }

  _aplicarSequencia(p) {
    try {
      const linhas = this._servico.sequencia(p);
      this._lote.linhas.push(...linhas);
      this._ferramentas.hidden = true;
      this._gravar();
      this._avisos.ok(`${linhas.length} etiqueta(s) geradas.`);
    } catch (e) { this._avisos.erro(e.message); }
  }

  _desenharTabela() {
    const modelo = this._modelo();
    if (!modelo) { this._tabela.replaceChildren(Dom.el("p", { class: "vazio" }, "Escolha um modelo.")); return; }
    const campos = this._campos.extrair(modelo), linhas = this._lote.linhas;
    if (!linhas.length) { this._tabela.replaceChildren(Dom.el("p", { class: "vazio" }, "Lote vazio. Adicione linhas, cole da planilha ou gere uma sequência.")); return; }
    const todas = Dom.el("input", { type: "checkbox", checked: this._marcadas.size === linhas.length, onchange: e => { this._marcadas = new Set(e.target.checked ? linhas.map((_, i) => i) : []); this._desenharTabela(); this._desenharTopo(); } });
    this._tabela.replaceChildren(Dom.el("div", { class: "rolagem" }, Dom.el("table", { class: "tabela" },
      Dom.el("thead", {}, Dom.el("tr", {}, Dom.el("th", {}, todas), Dom.el("th", {}, "#"), campos.map(c => Dom.el("th", {}, c.rotulo)), Dom.el("th", {}, "Cópias"), Dom.el("th", {}, ""))),
      Dom.el("tbody", {}, linhas.map((l, i) => Dom.el("tr", {},
        Dom.el("td", {}, Dom.el("input", { type: "checkbox", checked: this._marcadas.has(i), onchange: e => { if (e.target.checked) this._marcadas.add(i); else this._marcadas.delete(i); this._desenharTopo(); } })),
        Dom.el("td", { class: "dica" }, String(i + 1)),
        campos.map(c => Dom.el("td", {}, Dom.el("input", { value: l.dados[c.chave] || "", placeholder: "—", oninput: e => { l.dados[c.chave] = e.target.value; this._gravar(false); this._agendarPrevia(); } }))),
        Dom.el("td", {}, Dom.el("input", { class: "curto", type: "number", min: 1, max: 99, value: l.copias || 1, oninput: e => { l.copias = Math.max(1, parseInt(e.target.value, 10) || 1); this._gravar(false); this._desenharTopo(); } })),
        Dom.el("td", {}, Dom.el("button", { class: "perigo", title: "Remover", onclick: () => this._remover(i) }, "✕"))))))));
  }

  _desenharPrevia() {
    const modelo = this._modelo(), linhas = this._lote.linhas;
    if (!modelo || !linhas.length) { this._previa.replaceChildren(); return; }
    const mostradas = linhas.slice(0, this._previaMaxima);
    this._previa.replaceChildren(Dom.el("h3", {}, "Prévia"),
      Dom.el("div", { class: "grade-previa" }, mostradas.map((l, i) => {
        const { canvas, avisos } = this._miniatura.criar(modelo, l.dados, 5);
        return Dom.el("figure", { class: avisos.length ? "com-aviso" : "", title: avisos.join("\n") }, canvas, Dom.el("figcaption", {}, `#${i + 1}${l.copias > 1 ? ` × ${l.copias}` : ""}${avisos.length ? " ⚠" : ""}`));
      })),
      ...(linhas.length > mostradas.length ? [Dom.el("p", { class: "dica" }, `Mostrando ${mostradas.length} de ${linhas.length}.`)] : []));
  }

  _agendarPrevia() {
    clearTimeout(this._timerPrevia);
    this._timerPrevia = setTimeout(() => this._desenharPrevia(), 400);
  }

  _novaLinha() {
    const modelo = this._modelo();
    if (!modelo) return;
    const ultima = this._lote.linhas[this._lote.linhas.length - 1];
    this._lote.linhas.push({ dados: ultima ? { ...ultima.dados } : {}, copias: 1 });
    this._gravar();
  }

  _remover(i) {
    this._lote.linhas.splice(i, 1);
    this._marcadas = new Set([...this._marcadas].filter(k => k !== i).map(k => (k > i ? k - 1 : k)));
    this._gravar();
  }

  _limpar() {
    if (!window.confirm("Apagar todas as linhas do lote?")) return;
    this._lote.linhas = []; this._marcadas.clear();
    this._gravar();
  }

  async _imprimir(soMarcadas) {
    const modelo = this._modelo();
    const linhas = soMarcadas ? this._lote.linhas.filter((_, i) => this._marcadas.has(i)) : this._lote.linhas;
    await this._impressao.imprimir(modelo, linhas);
  }

  _gravar(redesenhar = true) {
    this._repo.salvar(this._lote);
    if (redesenhar) this._desenharTudo();
  }
}
