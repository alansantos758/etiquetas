// ============================================================
// main.js
// Entrada da página: só compõe e inicia (sem regra aqui).
// ============================================================

import { Container } from "./Container.js";

Container.criar({ niimbluelib: window.niimbluelib, JsBarcode: window.JsBarcode, qrcode: window.qrcode }).iniciar();
