// ============================================================
// ModeloFabrica.js
// Cria e transforma modelos: modelo em branco, cópia, elemento
// novo de cada tipo e mudança de tamanho (escala os elementos).
// ============================================================

export class ModeloFabrica {
  novoId(prefixo = "m") {
    return `${prefixo}-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}`;
  }

  emBranco(largura = 30, altura = 20) {
    return {
      id: this.novoId(), nome: "Novo modelo", categoria: "Meus modelos", icone: "🏷️", largura, altura,
      campos: [{ chave: "titulo", rotulo: "Título", exemplo: "TÍTULO" }, { chave: "codigo", rotulo: "Código", exemplo: "123456" }],
      elementos: [
        this.elemento("texto", largura, altura, { texto: "{titulo}", y: 1, h: altura * 0.35 }),
        this.elemento("codigo", largura, altura, { texto: "{codigo}", y: altura * 0.42, h: altura * 0.4 }),
      ],
    };
  }

  duplicar(modelo) {
    const copia = JSON.parse(JSON.stringify(modelo));
    copia.id = this.novoId();
    copia.nome = `${modelo.nome} (cópia)`;
    delete copia.padrao;
    return copia;
  }

  /** Elemento novo, centralizado e com valores que já aparecem na etiqueta. */
  elemento(tipo, largura, altura, extra = {}) {
    const base = { id: this.novoId("e"), tipo, x: 1, y: 1, w: largura - 2, h: Math.min(5, altura - 2) };
    const porTipo = {
      texto: { texto: "Texto", fonte: 3.5, negrito: true, alinhar: "centro", vertical: "meio", ajustar: true, inverso: false, mono: false },
      codigo: { texto: "{codigo}", formato: "CODE128", h: Math.min(7, altura - 2) },
      qr: { texto: "{codigo}", w: Math.min(12, altura - 2), h: Math.min(12, altura - 2) },
      linha: { h: 0.4 },
      retangulo: { x: 0.5, y: 0.5, w: largura - 1, h: altura - 1, espessura: 0.4, preenchido: false },
    };
    return { ...base, ...(porTipo[tipo] || {}), ...extra };
  }

  /** Muda o tamanho da etiqueta escalando posição, tamanho e fonte dos elementos. */
  redimensionar(modelo, largura, altura) {
    const fx = largura / modelo.largura, fy = altura / modelo.altura, ff = Math.min(fx, fy);
    const arred = v => Math.round(v * 10) / 10;
    return {
      ...modelo, largura, altura,
      elementos: modelo.elementos.map(el => ({
        ...el, x: arred(el.x * fx), y: arred(el.y * fy), w: arred(el.w * fx), h: arred(el.h * fy),
        ...(el.fonte ? { fonte: arred(el.fonte * ff) } : {}),
        ...(el.espessura ? { espessura: arred(el.espessura * ff) } : {}),
      })),
    };
  }
}
