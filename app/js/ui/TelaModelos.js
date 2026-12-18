// ============================================================
// TelaModelos.js
// Galeria dos modelos (prontos e do usuário) por categoria, com
// busca. Escolhido um modelo: preencher os campos, ver a prévia,
// imprimir, mandar para o lote, editar, duplicar ou excluir.
// ============================================================

import { Dom } from "./Dom.js";

export class TelaModelos {
  constructor({ modelos, campos, fabrica, miniatura, controleImpressao, avisos, acoes }) {
    this._modelos = modelos;
    this._campos = campos;
    this._fabrica = fabrica;
    this._miniatura = miniatura;
    this._impressao = controleImpressao;
    this._avisos = avisos;
    this._acoes = acoes; // { editar(modelo), adicionarAoLote(modelo, linhas) }
    this._categoria = "Todas";
    this._busca = "";
    this._selecionadoId = null;
    this._valores = {}; // últimos valores digitados por modelo (nesta sessão)
  }

  montar(secao) {
    this._busca$ = Dom.el("input", { type: "search", placeholder: "Buscar modelo…", oninput: e => { this._busca = e.target.value; this._desenharGaleria(); } });
    this._chips = Dom.el("div", { class: "chips" });
    this._galeria = Dom.el("div", { class: "galeria" });
    this._painel = Dom.el("div", { class: "card painel-imprimir" });
    secao.append(Dom.el("div", { class: "modelos-layout" },
      Dom.el("div", {},
        Dom.el("div", { class: "linha" }, this._busca$, Dom.el("button", { onclick: () => this._novo() }, "➕ Novo modelo")),
        this._chips, this._galeria),
      this._painel));
    this._impressao.aoMudar(() => this._desenharPainel());
  }

  aoMostrar() {
    const lista = this._modelos.listar();
    if (!this._selecionadoId || !lista.some(m => m.id === this._selecionadoId)) this._selecionadoId = lista[0] ? lista[0].id : null;
    this._desenharChips(lista);
    this._desenharGaleria();
    this._desenharPainel();
  }

  _desenharChips(lista) {
    const categorias = ["Todas", ...new Set(lista.map(m => m.categoria || "Geral"))];
    if (!categorias.includes(this._categoria)) this._categoria = "Todas";
    this._chips.replaceChildren(...categorias.map(c => Dom.el("button", {
      class: `chip${c === this._categoria ? " ativo" : ""}`,
      onclick: () => { this._categoria = c; this._desenharChips(lista); this._desenharGaleria(); },
    }, c)));
  }

  _desenharGaleria() {
    const busca = this._busca.trim().toLowerCase();
    const lista = this._modelos.listar().filter(m =>
      (this._categoria === "Todas" || (m.categoria || "Geral") === this._categoria) &&
      (!busca || `${m.nome} ${m.categoria}`.toLowerCase().includes(busca)));
    if (!lista.length) { this._galeria.replaceChildren(Dom.el("p", { class: "vazio" }, "Nenhum modelo encontrado.")); return; }
    this._galeria.replaceChildren(...lista.map(m => {
      const { canvas } = this._miniatura.criar(m, this._campos.exemplos(m), 4);
      return Dom.el("button", { class: `cartao-modelo${m.id === this._selecionadoId ? " selecionado" : ""}`, onclick: () => { this._selecionadoId = m.id; this._desenharGaleria(); this._desenharPainel(); } },
        canvas,
        Dom.el("span", { class: "nome-modelo" }, `${m.icone || "🏷️"} ${m.nome}`),
        Dom.el("small", { class: "dica" }, `${m.largura}×${m.altura} mm · ${m.padrao ? (m.alterado ? "pronto (editado)" : "pronto") : "meu modelo"}`));
    }));
  }

  _desenharPainel() {
    const modelo = this._selecionadoId && this._modelos.obter(this._selecionadoId);
    if (!modelo) { this._painel.replaceChildren(Dom.el("p", { class: "vazio" }, "Escolha um modelo.")); return; }
    const campos = this._campos.extrair(modelo);
    const valores = (this._valores[modelo.id] = this._valores[modelo.id] || this._campos.exemplos(modelo));
    let copias = 1;
    const previa = Dom.el("canvas", { class: "etiqueta grande" });
    const avisos$ = Dom.el("ul", { class: "avisos-render" });
    const redesenhar = () => {
      const avisos = this._miniatura.desenhar(previa, modelo, valores, 9);
      avisos$.replaceChildren(...avisos.map(a => Dom.el("li", {}, `⚠ ${a}`)));
    };
    const ocupada = this._impressao.ocupada;

    this._painel.replaceChildren(
      Dom.el("h2", {}, `${modelo.icone || "🏷️"} ${modelo.nome}`),
      Dom.el("div", { class: "previa" }, previa), avisos$,
      Dom.el("div", { class: "form-campos" },
        campos.map(c => Dom.campo(c.rotulo, Dom.el("input", { value: valores[c.chave] || "", placeholder: c.exemplo, oninput: e => { valores[c.chave] = e.target.value; redesenhar(); } }))),
        Dom.campo("Cópias", Dom.numero(1, v => { copias = Math.max(1, Math.round(v)); }, { passo: 1, min: 1, max: 99 }))),
      Dom.el("div", { class: "linha acoes" },
        Dom.el("button", { class: "pri", disabled: ocupada, onclick: () => this._impressao.imprimir(modelo, [{ dados: { ...valores }, copias }]) }, "🖨️ Imprimir"),
        Dom.el("button", { onclick: () => { this._acoes.adicionarAoLote(modelo, [{ dados: { ...valores }, copias }]); } }, "➕ Adicionar ao lote"),
        Dom.el("button", { onclick: () => { this._valores[modelo.id] = this._campos.exemplos(modelo); this._desenharPainel(); } }, "↺ Exemplo")),
      Dom.el("div", { class: "linha acoes secundarias" },
        Dom.el("button", { onclick: () => this._acoes.editar(modelo) }, "✏️ Editar modelo"),
        Dom.el("button", { onclick: () => this._duplicar(modelo) }, "⧉ Duplicar"),
        modelo.padrao
          ? (modelo.alterado ? Dom.el("button", { onclick: () => this._restaurar(modelo) }, "↩ Restaurar original") : null)
          : Dom.el("button", { class: "perigo", onclick: () => this._excluir(modelo) }, "🗑 Excluir")),
      Dom.el("p", { class: "dica" }, "Campos vazios somem da etiqueta. {data} e {hora} são preenchidos sozinhos."));
    redesenhar();
  }

  _novo() {
    const modelo = this._fabrica.emBranco();
    this._acoes.editar(modelo);
  }

  _duplicar(modelo) {
    const copia = this._modelos.salvar(this._fabrica.duplicar(modelo));
    this._selecionadoId = copia.id;
    this._avisos.ok(`Criado "${copia.nome}".`);
    this.aoMostrar();
  }

  _restaurar(modelo) {
    if (!window.confirm(`Voltar "${modelo.nome}" ao desenho original? A sua edição será perdida.`)) return;
    this._modelos.excluir(modelo.id);
    this.aoMostrar();
  }

  _excluir(modelo) {
    if (!window.confirm(`Excluir o modelo "${modelo.nome}"?`)) return;
    this._modelos.excluir(modelo.id);
    this._selecionadoId = null;
    this.aoMostrar();
  }
}
