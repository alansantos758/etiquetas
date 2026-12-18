// ============================================================
// PainelPropriedades.js
// Formulário do elemento selecionado no editor: posição, tamanho
// e as opções de cada tipo (texto, código de barras, QR, linha,
// moldura).
// ============================================================

import { Dom } from "./Dom.js";

const NOMES_TIPO = { texto: "Texto", codigo: "Código de barras", qr: "QR code", linha: "Linha", retangulo: "Moldura / retângulo" };
const FORMATOS = ["CODE128", "EAN13", "EAN8", "UPC", "CODE39", "ITF14"].map(f => ({ id: f, rotulo: f }));
const ALINHAR = [{ id: "esquerda", rotulo: "Esquerda" }, { id: "centro", rotulo: "Centro" }, { id: "direita", rotulo: "Direita" }];
const VERTICAL = [{ id: "topo", rotulo: "Topo" }, { id: "meio", rotulo: "Meio" }, { id: "base", rotulo: "Base" }];

export class PainelPropriedades {
  montar(container) {
    this._container = container;
    this._entradas = {};
  }

  /** @param {Function} aoMudar chamado a cada alteração (o editor redesenha) */
  mostrar(elemento, aoMudar) {
    this._entradas = {};
    if (!elemento) {
      this._container.replaceChildren(Dom.el("p", { class: "vazio" }, "Clique num elemento da etiqueta, ou adicione um."));
      return;
    }
    const mudar = (chave, valor) => { elemento[chave] = valor; aoMudar(); };
    const num = (chave, rotulo, opcoes) => {
      const input = Dom.numero(elemento[chave], v => mudar(chave, v), opcoes);
      this._entradas[chave] = input;
      return Dom.campo(rotulo, input);
    };
    const t = elemento.tipo;
    const textoVariavel = ["texto", "codigo", "qr"].includes(t)
      ? Dom.campo(t === "texto" ? "Texto" : "Conteúdo", Dom.el("textarea", { rows: t === "texto" ? 3 : 2, value: elemento.texto || "", oninput: e => mudar("texto", e.target.value) }),
        "Use {campo} para o que muda a cada etiqueta, ex.: {codigo}. Automáticos: {data}, {hora}.")
      : null;

    this._container.replaceChildren(Dom.el("div", {},
      Dom.el("h3", {}, NOMES_TIPO[t] || t),
      textoVariavel,
      Dom.el("div", { class: "grade-2" }, num("x", "X (mm)"), num("y", "Y (mm)"), num("w", "Largura (mm)"), num("h", t === "linha" ? "Espessura (mm)" : "Altura (mm)", { passo: t === "linha" ? 0.1 : 0.5 })),
      t === "texto" ? [
        Dom.el("div", { class: "grade-2" }, num("fonte", "Fonte máx. (mm)", { passo: 0.1, min: 1 }),
          Dom.campo("Alinhar", Dom.selecao(ALINHAR, elemento.alinhar, v => mudar("alinhar", v))),
          Dom.campo("Vertical", Dom.selecao(VERTICAL, elemento.vertical, v => mudar("vertical", v)))),
        Dom.el("div", { class: "marcadores" },
          Dom.marcador("Negrito", elemento.negrito, v => mudar("negrito", v)),
          Dom.marcador("Ajustar ao espaço", elemento.ajustar !== false, v => mudar("ajustar", v)),
          Dom.marcador("Invertido (branco no preto)", elemento.inverso, v => mudar("inverso", v)),
          Dom.marcador("Fonte de código (mono)", elemento.mono, v => mudar("mono", v))),
      ] : null,
      t === "codigo" ? Dom.campo("Formato", Dom.selecao(FORMATOS, elemento.formato || "CODE128", v => mudar("formato", v)), "EAN13/UPC só aceitam números com o tamanho certo.") : null,
      t === "retangulo" ? Dom.el("div", { class: "grade-2" }, num("espessura", "Espessura (mm)", { passo: 0.1, min: 0.1 }),
        Dom.marcador("Preenchido", elemento.preenchido, v => mudar("preenchido", v))) : null,
      textoVariavel ? Dom.marcador("Mostrar mesmo com os campos vazios", !!elemento.sempre, v => mudar("sempre", v)) : null));
  }

  /** Atualiza os números depois de arrastar, sem refazer o formulário. */
  atualizarGeometria(elemento) {
    ["x", "y", "w", "h"].forEach(k => { const i = this._entradas[k]; if (i && document.activeElement !== i) i.value = elemento[k]; });
  }
}
