// ============================================================
// Dom.js
// Ajudantes de DOM sem innerHTML com dados (evita injeção):
// criar elementos, campos de formulário e baixar arquivos.
// ============================================================

export class Dom {
  /** Dom.el("button", {class:"pri", onclick: fn}, "Texto", outroNo) */
  static el(tag, atributos, ...filhos) {
    const no = document.createElement(tag);
    Object.entries(atributos || {}).forEach(([nome, valor]) => {
      if (valor === false || valor == null) return;
      if (nome.startsWith("on") && typeof valor === "function") no.addEventListener(nome.slice(2), valor);
      else if (nome === "value") no.value = valor;
      else if (nome === "checked") no.checked = !!valor;
      else no.setAttribute(nome, valor === true ? "" : valor);
    });
    filhos.flat(Infinity).forEach(f => { if (f != null && f !== false) no.append(f); });
    return no;
  }

  static porId(id) { return document.getElementById(id); }

  /** Rótulo + controle, no padrão dos formulários do app. */
  static campo(rotulo, controle, dica) {
    return Dom.el("label", { class: "campo" }, Dom.el("span", { class: "campo-rotulo" }, rotulo), controle, dica ? Dom.el("small", { class: "dica" }, dica) : null);
  }

  static numero(valor, aoMudar, { passo = 0.5, min, max } = {}) {
    return Dom.el("input", { type: "number", step: passo, min, max, value: valor, oninput: e => { const v = parseFloat(e.target.value); if (Number.isFinite(v)) aoMudar(v); } });
  }

  static selecao(opcoes, valor, aoMudar) {
    return Dom.el("select", { onchange: e => aoMudar(e.target.value) },
      opcoes.map(o => Dom.el("option", { value: o.id, selected: String(o.id) === String(valor) }, o.rotulo)));
  }

  static marcador(rotulo, marcado, aoMudar) {
    return Dom.el("label", { class: "marcador" }, Dom.el("input", { type: "checkbox", checked: marcado, onchange: e => aoMudar(e.target.checked) }), rotulo);
  }

  static baixar(nomeArquivo, conteudo, tipo = "application/json") {
    const url = URL.createObjectURL(new Blob([conteudo], { type: tipo }));
    const a = Dom.el("a", { href: url, download: nomeArquivo });
    document.body.append(a); a.click(); a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  }
}
