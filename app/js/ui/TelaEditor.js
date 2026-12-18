// ============================================================
// TelaEditor.js
// Editor de modelos: dados do modelo (nome, categoria, tamanho),
// lista de elementos, palco com arrastar/redimensionar, painel de
// propriedades, campos com rótulo/exemplo e salvar.
// ============================================================

import { Dom } from "./Dom.js";

const TIPOS_NOVOS = [
  { tipo: "texto", rotulo: "🔤 Texto" }, { tipo: "codigo", rotulo: "▥ Código de barras" }, { tipo: "qr", rotulo: "🔳 QR code" },
  { tipo: "linha", rotulo: "➖ Linha" }, { tipo: "retangulo", rotulo: "▭ Moldura" },
];
const ZOOMS = [8, 10, 12, 16, 20].map(z => ({ id: z, rotulo: `${z * 10}%` }));

export class TelaEditor {
  constructor({ modelos, campos, fabrica, configuracoes, palco, propriedades, controleImpressao, avisos, acoes }) {
    this._modelos = modelos;
    this._campos = campos;
    this._fabrica = fabrica;
    this._configuracoes = configuracoes;
    this._palco = palco;
    this._propriedades = propriedades;
    this._impressao = controleImpressao;
    this._avisos = avisos;
    this._acoes = acoes; // { aposSalvar(modelo) }
    this._modelo = null;
    this._selecionadoId = null;
    this._sujo = false;
    this._zoom = 12;
  }

  get temAlteracoes() { return this._sujo; }

  montar(secao) {
    this._topo = Dom.el("div", { class: "card editor-topo" });
    this._lista = Dom.el("div", { class: "lista-elementos" });
    this._avisos$ = Dom.el("ul", { class: "avisos-render" });
    const propriedades = Dom.el("div", { class: "card" });
    this._camposTabela = Dom.el("div", { class: "card" });
    const centro = Dom.el("div", { class: "editor-centro" });
    secao.append(this._topo, Dom.el("div", { class: "editor-layout" },
      Dom.el("div", { class: "card editor-esquerda" },
        Dom.el("h3", {}, "Adicionar"), Dom.el("div", { class: "botoes-adicionar" }, TIPOS_NOVOS.map(t => Dom.el("button", { onclick: () => this._adicionar(t.tipo) }, t.rotulo))),
        Dom.el("h3", {}, "Elementos"), this._lista,
        Dom.el("p", { class: "dica" }, "Arraste na etiqueta para mover; puxe o quadradinho do canto para mudar o tamanho. Setas movem 0,5 mm (Shift + setas: tamanho). Delete apaga.")),
      Dom.el("div", {}, centro, this._avisos$),
      Dom.el("div", { class: "editor-direita" }, propriedades, this._camposTabela)));
    this._palco.montar(centro);
    this._propriedades.montar(propriedades);
    this._palco.aoSelecionar = id => { this._selecionadoId = id; this._desenharLista(); this._mostrarPropriedades(); };
    this._palco.aoAlterar = final => {
      const el = this._selecionado();
      if (el) this._propriedades.atualizarGeometria(el);
      this._marcarSujo();
      if (final) this._desenharAvisos();
    };
    document.addEventListener("keydown", e => this._teclado(e, secao));
    window.addEventListener("beforeunload", e => { if (this._sujo) { e.preventDefault(); e.returnValue = ""; } });
  }

  aoMostrar() {
    if (!this._modelo) { const primeiro = this._modelos.listar()[0]; if (primeiro) this.abrir(primeiro, { semPerguntar: true }); }
  }

  /** Abre um modelo para edição (cópia de trabalho; só grava ao salvar). */
  abrir(modelo, { semPerguntar = false } = {}) {
    if (!semPerguntar && this._sujo && !window.confirm("Há alterações não salvas no editor. Descartar?")) return false;
    this._modelo = JSON.parse(JSON.stringify(modelo));
    this._modelo.elementos.forEach(el => { if (!el.id) el.id = this._fabrica.novoId("e"); });
    this._novo = !this._modelos.obter(modelo.id);
    this._selecionadoId = null;
    this._sujo = this._novo;
    this._desenharTudo();
    return true;
  }

  _desenharTudo() {
    this._desenharTopo();
    this._desenharLista();
    this._mostrarPropriedades();
    this._desenharCampos();
    this._redesenhar();
  }

  _desenharTopo() {
    const m = this._modelo;
    const lista = this._modelos.listar();
    const categorias = [...new Set(lista.map(x => x.categoria || "Geral"))];
    const tamanhos = this._configuracoes.tamanhos();
    if (!tamanhos.some(t => t.largura === m.largura && t.altura === m.altura)) tamanhos.unshift({ largura: m.largura, altura: m.altura });
    const opcoesTamanho = [...tamanhos.map(t => ({ id: `${t.largura}x${t.altura}`, rotulo: `${t.largura} × ${t.altura} mm` })), { id: "outro", rotulo: "Outro tamanho…" }];

    this._topo.replaceChildren(
      Dom.el("div", { class: "linha" },
        Dom.campo("Modelo em edição", Dom.selecao([{ id: "", rotulo: this._novo ? `${m.nome} (novo)` : "— escolher —" }, ...lista.map(x => ({ id: x.id, rotulo: `${x.icone || ""} ${x.nome}` }))],
          this._novo ? "" : m.id, id => { const alvo = id && this._modelos.obter(id); if (alvo && !this.abrir(alvo)) this._desenharTopo(); })),
        Dom.campo("Nome", Dom.el("input", { value: m.nome, oninput: e => { m.nome = e.target.value; this._marcarSujo(); } })),
        Dom.campo("Categoria", Dom.el("input", { value: m.categoria || "", list: "lista-categorias", oninput: e => { m.categoria = e.target.value; this._marcarSujo(); } })),
        Dom.el("datalist", { id: "lista-categorias" }, categorias.map(c => Dom.el("option", { value: c }))),
        Dom.campo("Ícone", Dom.el("input", { class: "curto", value: m.icone || "", maxlength: 4, oninput: e => { m.icone = e.target.value; this._marcarSujo(); } })),
        Dom.campo("Tamanho", Dom.selecao(opcoesTamanho, `${m.largura}x${m.altura}`, v => this._mudarTamanho(v))),
        Dom.campo("Zoom", Dom.selecao(ZOOMS, this._zoom, v => { this._zoom = Number(v); this._redesenhar(); }))),
      Dom.el("div", { class: "linha acoes" },
        Dom.el("button", { class: "pri", onclick: () => this._salvar() }, "💾 Salvar"),
        Dom.el("button", { onclick: () => this._salvarComoNovo() }, "⧉ Salvar como novo"),
        Dom.el("button", { onclick: () => this._descartar() }, "↺ Descartar alterações"),
        Dom.el("button", { onclick: () => this._impressao.imprimir(this._modelo, [{ dados: this._campos.exemplos(this._modelo), copias: 1 }]) }, "🖨️ Imprimir teste"),
        Dom.el("span", { class: `estado ${this._sujo ? "erro" : "ok"}`, id: "editor-estado" }, this._sujo ? "● Não salvo" : "✓ Salvo")));
  }

  _desenharLista() {
    const els = this._modelo.elementos;
    if (!els.length) { this._lista.replaceChildren(Dom.el("p", { class: "vazio" }, "Sem elementos.")); return; }
    this._lista.replaceChildren(...els.map((el, i) => Dom.el("div", { class: `item-elemento${el.id === this._selecionadoId ? " selecionado" : ""}` },
      Dom.el("button", { class: "nome-elemento", onclick: () => this._selecionar(el.id) }, this._resumo(el)),
      Dom.el("button", { title: "Para trás", disabled: i === 0, onclick: () => this._reordenar(i, -1) }, "↑"),
      Dom.el("button", { title: "Para frente", disabled: i === els.length - 1, onclick: () => this._reordenar(i, 1) }, "↓"),
      Dom.el("button", { title: "Duplicar", onclick: () => this._duplicarElemento(el) }, "⧉"),
      Dom.el("button", { title: "Apagar", class: "perigo", onclick: () => this._apagar(el.id) }, "🗑"))));
  }

  _resumo(el) {
    const icone = { texto: "🔤", codigo: "▥", qr: "🔳", linha: "➖", retangulo: "▭" }[el.tipo] || "•";
    const texto = el.texto ? ` ${String(el.texto).slice(0, 22)}` : el.tipo === "linha" ? " linha" : el.tipo === "retangulo" ? " moldura" : "";
    return `${icone}${texto}`;
  }

  _mostrarPropriedades() {
    this._propriedades.mostrar(this._selecionado(), () => { this._marcarSujo(); this._redesenhar(); this._desenharLista(); this._desenharCampos(); });
  }

  /** Rótulo e exemplo de cada campo usado (os exemplos aparecem nas prévias e no "Imprimir teste"). */
  _desenharCampos() {
    const m = this._modelo, campos = this._campos.extrair(m);
    m.campos = campos.map(c => ({ ...c }));
    const atualizar = (chave, prop, valor) => { const c = m.campos.find(x => x.chave === chave); if (c) c[prop] = valor; this._marcarSujo(); if (prop === "exemplo") this._redesenhar(); };
    this._camposTabela.replaceChildren(Dom.el("h3", {}, "Campos do modelo"),
      campos.length ? Dom.el("table", { class: "tabela" },
        Dom.el("thead", {}, Dom.el("tr", {}, Dom.el("th", {}, "Campo"), Dom.el("th", {}, "Nome na tela"), Dom.el("th", {}, "Exemplo"))),
        Dom.el("tbody", {}, campos.map(c => Dom.el("tr", {},
          Dom.el("td", { class: "mono" }, `{${c.chave}}`),
          Dom.el("td", {}, Dom.el("input", { value: c.rotulo, oninput: e => atualizar(c.chave, "rotulo", e.target.value) })),
          Dom.el("td", {}, Dom.el("input", { value: c.exemplo, oninput: e => atualizar(c.chave, "exemplo", e.target.value) })))))) :
        Dom.el("p", { class: "vazio" }, "Nenhum campo variável. Escreva {nome} num texto para criar um."));
  }

  _redesenhar() {
    this._palco.definir(this._modelo, this._selecionadoId, this._zoom);
    this._desenharAvisos();
  }

  _desenharAvisos() {
    this._avisos$.replaceChildren(...this._palco.avisos.map(a => Dom.el("li", {}, `⚠ ${a}`)));
  }

  _selecionado() { return this._modelo && this._modelo.elementos.find(e => e.id === this._selecionadoId); }

  _selecionar(id) { this._selecionadoId = id; this._desenharLista(); this._mostrarPropriedades(); this._redesenhar(); }

  _adicionar(tipo) {
    const el = this._fabrica.elemento(tipo, this._modelo.largura, this._modelo.altura);
    this._modelo.elementos.push(el);
    this._marcarSujo();
    this._selecionar(el.id);
    this._desenharCampos();
  }

  _duplicarElemento(el) {
    const copia = { ...JSON.parse(JSON.stringify(el)), id: this._fabrica.novoId("e"), x: el.x + 1, y: el.y + 1 };
    this._modelo.elementos.push(copia);
    this._marcarSujo();
    this._selecionar(copia.id);
  }

  _apagar(id) {
    this._modelo.elementos = this._modelo.elementos.filter(e => e.id !== id);
    if (this._selecionadoId === id) this._selecionadoId = null;
    this._marcarSujo();
    this._desenharLista(); this._mostrarPropriedades(); this._desenharCampos(); this._redesenhar();
  }

  _reordenar(i, delta) {
    const els = this._modelo.elementos, [el] = els.splice(i, 1);
    els.splice(i + delta, 0, el);
    this._marcarSujo();
    this._desenharLista(); this._redesenhar();
  }

  _mudarTamanho(valor) {
    let largura, altura;
    if (valor === "outro") {
      const resposta = window.prompt("Tamanho da etiqueta em mm (largura x altura):", `${this._modelo.largura}x${this._modelo.altura}`);
      if (!resposta) { this._desenharTopo(); return; }
      [largura, altura] = resposta.toLowerCase().replace(",", ".").split("x").map(Number);
    } else [largura, altura] = valor.split("x").map(Number);
    if (!(largura > 0 && altura > 0)) { this._avisos.erro("Tamanho inválido."); this._desenharTopo(); return; }
    const escalar = window.confirm("Ajustar os elementos ao novo tamanho (proporcional)?\nOK = ajustar · Cancelar = manter as posições");
    this._modelo = escalar ? this._fabrica.redimensionar(this._modelo, largura, altura) : { ...this._modelo, largura, altura };
    this._marcarSujo();
    this._desenharTudo();
  }

  _validar() {
    if (!this._modelo.nome.trim()) { this._avisos.erro("Dê um nome ao modelo."); return false; }
    if (!this._modelo.elementos.length) { this._avisos.erro("O modelo não tem nenhum elemento."); return false; }
    return true;
  }

  _salvar() {
    if (!this._validar()) return;
    const salvo = this._modelos.salvar(this._modelo);
    this._modelo = JSON.parse(JSON.stringify(salvo));
    this._novo = false; this._sujo = false;
    this._avisos.ok(`Modelo "${salvo.nome}" salvo.`);
    this._desenharTopo();
    this._acoes.aposSalvar(salvo);
  }

  _salvarComoNovo() {
    if (!this._validar()) return;
    const copia = this._fabrica.duplicar(this._modelo);
    copia.nome = this._modelo.nome.replace(/ \(cópia\)$/, "") + (this._novo ? "" : " (cópia)");
    this._modelo = copia;
    this._novo = true;
    this._salvar();
  }

  _descartar() {
    if (!this._sujo) return;
    if (!window.confirm("Descartar as alterações?")) return;
    const original = this._modelos.obter(this._modelo.id);
    this._sujo = false;
    if (original) this.abrir(original, { semPerguntar: true });
    else { this._modelo = null; this.aoMostrar(); }
  }

  _marcarSujo() {
    this._sujo = true;
    const s = document.getElementById("editor-estado");
    if (s) { s.textContent = "● Não salvo"; s.className = "estado erro"; }
  }

  _teclado(e, secao) {
    if (secao.hidden || !this._selecionado()) return;
    const alvo = e.target, digitando = alvo && (alvo.tagName === "INPUT" || alvo.tagName === "TEXTAREA" || alvo.tagName === "SELECT");
    if (digitando) return;
    const passo = 0.5, mapa = { ArrowLeft: [-passo, 0], ArrowRight: [passo, 0], ArrowUp: [0, -passo], ArrowDown: [0, passo] };
    if (mapa[e.key]) { e.preventDefault(); this._palco.deslocar(...mapa[e.key], e.shiftKey); this._propriedades.atualizarGeometria(this._selecionado()); }
    else if (e.key === "Delete") { e.preventDefault(); this._apagar(this._selecionadoId); }
  }
}
