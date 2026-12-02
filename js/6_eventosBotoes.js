import * as Memoria from "./1_memoriaSimulador.js";
import * as ValidacaoAutomato from "./2_validacaoDefinicaoAutomato.js";
import * as ValidacaoTransicoes from "./3_validacaoTransicoesDeterminismo.js";
import * as Execucao from "./4_execucaoPassoAPasso.js";
import * as Tela from "./5_manipulacaoTela.js";

// Valida e salva os dados do autômato ao clicar em "Confirmar Dados"
const confirmarDadosAutomato = () => {
    if (Memoria.execucaoEstaEmAndamento() === true) {
        Tela.exibirAlerta("Não é possível alterar os dados do autômato durante a execução. Aguarde a conclusão ou use o botão Reiniciar Autômato.");
        return;
    }

    const dadosFormulario = Tela.lerFormularioAutomato();
    const validacao = ValidacaoAutomato.validarDefinicaoAutomato(dadosFormulario);

    if (validacao.valido === false) {
        Tela.exibirAlerta(validacao.mensagem);
        return;
    }

    Memoria.salvarDadosAutomato(validacao.automato);
    atualizarTabelaTransicoesNaTela();
    Tela.limparExibicaoExecucao();
    Tela.exibirAlerta("Autômato confirmado com sucesso!");
};

// Valida o determinismo e cadastra uma nova transição ao clicar em "Adicionar"
const adicionarTransicao = () => {
    if (Memoria.execucaoEstaEmAndamento() === true) {
        Tela.exibirAlerta("Não é possível adicionar transições durante a execução. Aguarde a conclusão ou use o botão Reiniciar Autômato.");
        return;
    }

    const dadosFormulario = Tela.lerFormularioTransicao();
    const dadosAutomato = Memoria.obterDadosAutomato();
    const listaTransicoes = Memoria.obterListaTransicoes();

    const validacao = ValidacaoTransicoes.validarNovaTransicao(dadosFormulario, dadosAutomato, listaTransicoes);
    if (validacao.valido === false) {
        Tela.exibirAlerta(validacao.mensagem);
        return;
    }

    Memoria.adicionarTransicaoNaLista(validacao.transicao);
    atualizarTabelaTransicoesNaTela();
    Tela.limparFormularioTransicao();
};

// Exclui uma transição cadastrada pelo índice ao clicar em "Remover"
const removerTransicao = (indice) => {
    if (Memoria.execucaoEstaEmAndamento() === true) {
        Tela.exibirAlerta("Não é possível remover transições durante a execução. Aguarde a conclusão ou use o botão Reiniciar Autômato.");
        return;
    }

    Memoria.removerTransicaoDaLista(indice);
    atualizarTabelaTransicoesNaTela();
};

// Valida o autômato, as transições e a sentença para preparar a simulação ao clicar em "Iniciar Execução"
const iniciarExecucao = () => {
    const dadosAutomato = Memoria.obterDadosAutomato();
    const listaTransicoes = Memoria.obterListaTransicoes();

    const validacaoTransicoes = ValidacaoTransicoes.validarTransicoesParaExecucao(dadosAutomato, listaTransicoes);
    if (validacaoTransicoes.valido === false) {
        Tela.exibirAlerta(validacaoTransicoes.mensagem);
        return;
    }

    const sentenca = Tela.lerSentenca();
    const validacaoSentenca = Execucao.validarSentenca(sentenca, dadosAutomato);
    if (validacaoSentenca.valido === false) {
        Tela.exibirAlerta(validacaoSentenca.mensagem);
        return;
    }

    Memoria.iniciarNovaExecucao(sentenca);
    Tela.bloquearCamposDuranteExecucao();
    atualizarTabelaTransicoesNaTela();
    Tela.limparExibicaoExecucao();
    Tela.atualizarBotaoProximoPasso(Memoria.obterExecucao());
};

// Avança um passo da simulação, atualiza o histórico e verifica a conclusão ao clicar em "Próximo Passo"
const executarProximoPasso = () => {
    const execucaoAtual = Memoria.obterExecucao();

    if (execucaoAtual === null) {
        Tela.exibirAlerta("Inicie a execução primeiro.");
        return;
    }

    if (execucaoAtual.concluida === true) {
        Tela.exibirAlerta("A análise já foi concluída. Use o botão 'Reiniciar Autômato' para começar uma nova execução.");
        return;
    }

    if (Memoria.obterHistoricoPassos().length === 0) {
        Memoria.registrarPassoNoHistorico("Estado inicial");
    }

    const dadosAutomato = Memoria.obterDadosAutomato();
    const listaTransicoes = Memoria.obterListaTransicoes();
    const resultadoPasso = Execucao.executarUmPasso(execucaoAtual, dadosAutomato, listaTransicoes);

    if (resultadoPasso.aplicouTransicao === true) {
        Memoria.atualizarExecucao(resultadoPasso.novoEstado, resultadoPasso.novaEntrada, resultadoPasso.novaPilha);
    }

    Memoria.registrarPassoNoHistorico(resultadoPasso.descricaoPasso);

    if (resultadoPasso.encerrar === true) {
        Memoria.finalizarExecucao(resultadoPasso.aceita);
        Tela.desbloquearCamposAposExecucao();
        atualizarTabelaTransicoesNaTela();
    }

    Tela.exibirExecucaoCompleta(Memoria.obterExecucao(), Memoria.obterHistoricoPassos());

    if (resultadoPasso.mensagemAlerta !== null) {
        Tela.exibirAlerta(resultadoPasso.mensagemAlerta);
    }
};

// Limpa o estado da execução atual e libera os campos da tela ao clicar em "Reiniciar Autômato"
const reiniciarAutomato = () => {
    Memoria.limparExecucao();
    Tela.limparExibicaoExecucao();
    Tela.desbloquearTodosCampos();
    atualizarTabelaTransicoesNaTela();
};

// Redesenha a tabela de transições na tela vinculando o botão de remover
const atualizarTabelaTransicoesNaTela = () => {
    const listaTransicoes = Memoria.obterListaTransicoes();
    const emAndamento = Memoria.execucaoEstaEmAndamento();

    Tela.exibirTabelaTransicoes(listaTransicoes, emAndamento, removerTransicao);
};

// Vinculação dos botões e estado inicial da página
document.getElementById("botaoConfirmarAutomato").onclick = confirmarDadosAutomato;
document.getElementById("botaoAdicionarTransicao").onclick = adicionarTransicao;
document.getElementById("botaoIniciarExecucao").onclick = iniciarExecucao;
document.getElementById("botaoProximoPasso").onclick = executarProximoPasso;
document.getElementById("botaoResetar").onclick = reiniciarAutomato;

atualizarTabelaTransicoesNaTela();
Tela.atualizarBotaoProximoPasso(null);