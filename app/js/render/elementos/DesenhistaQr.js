// ============================================================
// DesenhistaQr.js
// QR code (qrcode-generator) quadrado, no maior tamanho inteiro
// de ponto por módulo que couber na caixa.
// ============================================================

export class DesenhistaQr {
  /** @param {Function} qrcode biblioteca qrcode-generator (global da página) */
  constructor(qrcode) {
    this._qrcode = qrcode;
    if (qrcode && qrcode.stringToBytesFuncs && qrcode.stringToBytesFuncs["UTF-8"]) qrcode.stringToBytes = qrcode.stringToBytesFuncs["UTF-8"];
  }

  desenhar(ctx, el, texto, p) {
    if (!texto) return [];
    const lado = Math.min(el.w, el.h) * p;
    let qr;
    try {
      qr = this._qrcode(0, "M");
      qr.addData(texto);
      qr.make();
    } catch (_) {
      return ["Texto grande demais para o QR code"];
    }
    const n = qr.getModuleCount(), modulo = Math.floor(lado / n);
    if (modulo < 1) return ["QR code pequeno demais: aumente a caixa ou encurte o texto"];
    const tam = n * modulo, x0 = Math.round(el.x * p + (el.w * p - tam) / 2), y0 = Math.round(el.y * p + (el.h * p - tam) / 2);
    for (let r = 0; r < n; r++) for (let c = 0; c < n; c++) if (qr.isDark(r, c)) ctx.fillRect(x0 + c * modulo, y0 + r * modulo, modulo, modulo);
    return modulo < 2 ? ["QR code com módulos de 1 ponto: pode não ler"] : [];
  }
}
