// ============================================================
// Container.js
// Composição das dependências (único ponto que conhece as classes
// concretas). As bibliotecas de terceiros chegam como globais da
// página e são injetadas aqui.
// ============================================================

import { CONFIG } from "./Config.js";
import { CamposModelo } from "./dominio/CamposModelo.js";
import { ModeloFabrica } from "./dominio/ModeloFabrica.js";
import { ModelosPadrao } from "./dominio/ModelosPadrao.js";
import { AjusteRolo } from "./dominio/AjusteRolo.js";
import { ArmazenamentoLocal } from "./repositorios/ArmazenamentoLocal.js";
import { ModeloRepository } from "./repositorios/ModeloRepository.js";
import { ConfiguracaoRepository } from "./repositorios/ConfiguracaoRepository.js";
import { HistoricoRepository } from "./repositorios/HistoricoRepository.js";
import { LoteRepository } from "./repositorios/LoteRepository.js";
import { RenderizadorEtiqueta } from "./render/RenderizadorEtiqueta.js";
import { DesenhistaTexto } from "./render/elementos/DesenhistaTexto.js";
import { DesenhistaCodigoBarras } from "./render/elementos/DesenhistaCodigoBarras.js";
import { DesenhistaQr } from "./render/elementos/DesenhistaQr.js";
import { DesenhistaLinha } from "./render/elementos/DesenhistaLinha.js";
import { DesenhistaRetangulo } from "./render/elementos/DesenhistaRetangulo.js";
import { ImpressoraNiimbot } from "./impressora/ImpressoraNiimbot.js";
import { ImpressaoService } from "./servicos/ImpressaoService.js";
import { LoteService } from "./servicos/LoteService.js";
import { BackupService } from "./servicos/BackupService.js";
import { Avisos } from "./ui/Avisos.js";
import { NavegacaoApps } from "./ui/NavegacaoApps.js";
import { BarraImpressora } from "./ui/BarraImpressora.js";
import { ControleImpressao } from "./ui/ControleImpressao.js";
import { MiniaturaEtiqueta } from "./ui/MiniaturaEtiqueta.js";
import { PalcoEditor } from "./ui/PalcoEditor.js";
import { PainelPropriedades } from "./ui/PainelPropriedades.js";
import { TelaModelos } from "./ui/TelaModelos.js";
import { TelaEditor } from "./ui/TelaEditor.js";
import { TelaLote } from "./ui/TelaLote.js";
import { TelaHistorico } from "./ui/TelaHistorico.js";
import { TelaConfiguracoes } from "./ui/TelaConfiguracoes.js";
import { Abas } from "./ui/Abas.js";

export class Container {
  /** @param {{niimbluelib:object, JsBarcode:Function, qrcode:Function}} bibliotecas */
  static criar(bibliotecas) {
    const armazenamento = new ArmazenamentoLocal();
    const campos = new CamposModelo();
    const fabrica = new ModeloFabrica();
    const modelos = new ModeloRepository(armazenamento, new ModelosPadrao(), CONFIG.CHAVES.MODELOS);
    const configuracoes = new ConfiguracaoRepository(armazenamento, CONFIG.CHAVES.CONFIGURACAO, CONFIG.CONFIGURACAO_PADRAO);
    const historico = new HistoricoRepository(armazenamento, CONFIG.CHAVES.HISTORICO, CONFIG.HISTORICO_MAXIMO);
    const loteRepo = new LoteRepository(armazenamento, CONFIG.CHAVES.LOTE);

    const renderizador = new RenderizadorEtiqueta({
      texto: new DesenhistaTexto(),
      codigo: new DesenhistaCodigoBarras(bibliotecas.JsBarcode),
      qr: new DesenhistaQr(bibliotecas.qrcode),
      linha: new DesenhistaLinha(),
      retangulo: new DesenhistaRetangulo(),
    }, campos, CONFIG.PONTOS_POR_MM, CONFIG.LARGURA_MAXIMA_IMPRESSAO_MM);

    const impressora = new ImpressoraNiimbot(bibliotecas.niimbluelib);
    const ajusteRolo = new AjusteRolo(fabrica, CONFIG.ROLOS, configuracoes);
    const impressaoService = new ImpressaoService(impressora, renderizador, configuracoes, historico, ajusteRolo);
    const avisos = new Avisos(document.getElementById("avisos"));
    const controleImpressao = new ControleImpressao(impressaoService, impressora, configuracoes, avisos);
    const miniatura = new MiniaturaEtiqueta(renderizador, configuracoes, ajusteRolo);

    // ações entre telas (resolvidas depois que as telas existem)
    let abas, telaEditor, telaLote, telaModelos;
    const acoes = {
      editar: modelo => { if (telaEditor.abrir(modelo)) abas.mostrar("editor"); },
      adicionarAoLote: (modelo, linhas) => telaLote.adicionar(modelo, linhas),
      abrirNoLote: (modelo, linhas) => { if (telaLote.adicionar(modelo, linhas)) abas.mostrar("lote"); },
      aposSalvar: () => {},
    };

    telaModelos = new TelaModelos({ modelos, campos, fabrica, miniatura, controleImpressao, avisos, acoes });
    telaEditor = new TelaEditor({ modelos, campos, fabrica, configuracoes, palco: new PalcoEditor(renderizador, campos, CONFIG.PASSO_GRADE_MM), propriedades: new PainelPropriedades(), controleImpressao, avisos, acoes });
    telaLote = new TelaLote({ modelos, campos, loteService: new LoteService(), loteRepo, miniatura, controleImpressao, avisos, previaMaxima: CONFIG.PREVIA_LOTE_MAXIMA });
    const telaHistorico = new TelaHistorico({ historico, modelos, controleImpressao, avisos, acoes });
    const aplicarTema = tema => { if (tema === "auto") delete document.documentElement.dataset.theme; else document.documentElement.dataset.theme = tema; };
    const telaConfiguracoes = new TelaConfiguracoes({
      configuracoes, backup: new BackupService(modelos, configuracoes, CONFIG.VERSAO), controleImpressao, avisos,
      tiposEtiqueta: CONFIG.TIPOS_ETIQUETA, versao: CONFIG.VERSAO, aplicarTema, aoImportar: () => {},
    });

    abas = new Abas([
      { id: "modelos", rotulo: "🏷️ Modelos", tela: telaModelos },
      { id: "editor", rotulo: "✏️ Editor", tela: telaEditor },
      { id: "lote", rotulo: "📋 Lote", tela: telaLote },
      { id: "historico", rotulo: "🕘 Histórico", tela: telaHistorico },
      { id: "config", rotulo: "⚙️ Configurações", tela: telaConfiguracoes },
    ], armazenamento);

    return {
      iniciar() {
        aplicarTema(configuracoes.obter().tema);
        new NavegacaoApps(CONFIG.NAVEGACAO, armazenamento, CONFIG.CHAVES.GESTOR).montar(document.getElementById("nav"));
        new BarraImpressora(impressora, configuracoes, avisos, ajusteRolo, () => abas.atualizar()).montar(document.getElementById("impressora"));
        controleImpressao.montar(document.getElementById("progresso"));
        abas.montar(document.getElementById("abas"), document.getElementById("conteudo"));
      },
    };
  }
}
