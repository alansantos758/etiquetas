# Etiquetas Niimbot

Duas páginas no GitHub Pages que imprimem direto na Niimbot (B1) pelo Bluetooth ou USB do navegador (Chrome/Edge no computador). O iframe do Apps Script bloqueia o Bluetooth, por isso ficam aqui.

## `app/` — interface de criação de etiquetas
https://alansantos758.github.io/etiquetas/app/

- **Modelos** prontos (30×20 mm) para organizar o estoque e a bancada: cabos, HDMI, bandeira de cabo, fontes, consoles, controles, jogos, acessórios, peças, gavetas, OS, ferramentas, local com QR, caixa, categoria, aviso, código de barras, QR e texto livre.
- **Editor** visual: texto, código de barras, QR, linha e moldura; arrastar, redimensionar, campos `{variáveis}` (`{data}` e `{hora}` automáticos).
- **Lote**: linhas à mão, colagem do Google Sheets/Excel ou sequência numerada; prévia e impressão de tudo ou só das marcadas, em blocos, com cancelar.
- **Histórico** para reimprimir e **Configurações** (densidade, tipo de etiqueta, calibração, tamanhos, tema, backup JSON).
- Tudo fica no navegador (localStorage). Para outro PC: Configurações → Exportar / Importar.
- Código em módulos ES (uma classe por arquivo): `js/Container.js` compõe; `dominio/`, `repositorios/`, `render/`, `impressora/`, `servicos/`, `ui/`.

## `index.html` — impressão automática dos outros apps
Recebe as etiquetas no endereço (`#d=` JSON em base64url) ou por `postMessage` (modo `#auto=1`) do app de Compras e do Painel do Estoque. Não alterar o formato sem atualizar esses apps.

Bibliotecas: [NiimBlueLib](https://github.com/MultiMote/niimbluelib) 0.49.0, JsBarcode 3.11.6, qrcode-generator 1.4.4 (todas MIT).
