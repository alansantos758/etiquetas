// ============================================================
// ImpressoraNiimbot.js
// Gateway da impressora Niimbot (B1) pelo navegador: Web Bluetooth
// ou USB (Web Serial), via NiimBlueLib (MIT). Mesma sequência de
// impressão da página index.html, que já roda em produção.
// ============================================================

export class ImpressoraNiimbot {
  /** @param {object} niimbluelib biblioteca (global da página) */
  constructor(niimbluelib) {
    this._lib = niimbluelib;
    this._cliente = null;
    this._ouvintes = new Set();
    this.descricao = "";
  }

  get conectada() { return !!this._cliente; }

  /** fn({conectada, descricao}) — chamado a cada conexão ou queda */
  aoMudar(fn) { this._ouvintes.add(fn); return () => this._ouvintes.delete(fn); }

  suportado(tipo) {
    return tipo === "usb" ? !!navigator.serial : !!navigator.bluetooth;
  }

  async conectar(tipo) {
    if (!this._lib) throw new Error("A biblioteca da impressora não carregou (sem internet?)");
    if (!this.suportado(tipo)) throw new Error(`Este navegador não tem ${tipo === "usb" ? "USB serial" : "Bluetooth"} web: use o Chrome ou o Edge no computador.`);
    const cliente = tipo === "usb" ? new this._lib.NiimbotSerialClient() : new this._lib.NiimbotBluetoothClient();
    cliente.on("disconnect", () => { this._cliente = null; this.descricao = ""; this._avisar(); });
    const info = await cliente.connect();
    this._cliente = cliente;
    const modelo = (cliente.getModelMetadata() || {}).model || "?";
    this.descricao = `${info.deviceName || modelo} (${modelo})`;
    this._avisar();
    return this.descricao;
  }

  async desconectar() {
    if (this._cliente) await this._cliente.disconnect();
  }

  /**
   * Imprime as páginas numa tarefa só.
   * @param {{canvas: HTMLCanvasElement, copias: number}[]} paginas
   * @param {{densidade:number, tipoEtiqueta:string, aoProgresso?:Function, cancelado?:() => boolean}} opcoes
   * @returns {Promise<number>} quantas páginas saíram
   */
  async imprimir(paginas, opcoes) {
    if (!this._cliente) throw new Error("Impressora não conectada");
    const lib = this._lib, cliente = this._cliente;
    const meta = cliente.getModelMetadata() || {};
    const tarefa = cliente.getPrintTaskType() || "B1";
    const direcao = meta.printDirection || "top";
    const totalPages = paginas.reduce((s, pg) => s + pg.copias, 0);
    const labelType = lib.LabelType[opcoes.tipoEtiqueta] != null ? lib.LabelType[opcoes.tipoEtiqueta] : lib.LabelType.WithGaps;
    const task = cliente.protocol.newPrintTask(tarefa, { totalPages, density: Number(opcoes.densidade) || 3, labelType });
    let feitas = 0;
    try {
      await task.printInit();
      for (const pg of paginas) {
        if (opcoes.cancelado && opcoes.cancelado()) break;
        const img = lib.ImageEncoder.encodeCanvas(pg.canvas, lib.PageColorType.SingleColor, direcao);
        await task.printPage(img, pg.copias);
        await task.waitForPageFinished();
        feitas++;
        if (opcoes.aoProgresso) opcoes.aoProgresso(feitas, paginas.length);
      }
      await task.waitForFinished();
    } finally {
      try { await task.printEnd(); } catch (_) { /* impressora já encerrou */ }
    }
    return feitas;
  }

  _avisar() {
    const estado = { conectada: this.conectada, descricao: this.descricao };
    this._ouvintes.forEach(fn => fn(estado));
  }
}
