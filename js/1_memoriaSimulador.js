// Dados principais guardados em memória
let dadosAutomato = null;
let listaTransicoes = [];
let execucao = null;
let historicoPassos = [];

// Funções de leitura dos dados
export const obterDadosAutomato = () => dadosAutomato;
export const obterListaTransicoes = () => listaTransicoes;
export const obterExecucao = () => execucao;
export const obterHistoricoPassos = () => historicoPassos;
export const execucaoEstaEmAndamento = () => {
    if (execucao === null) {
        return false;
    }

    if (execucao.concluida === true) {
        return false;
    }

    return true;
};

// Gerenciamento do autômato e das transições
export const salvarDadosAutomato = (novoAutomato) => {
    dadosAutomato = novoAutomato;
    listaTransicoes = [];
    limparExecucao();
};

export const adicionarTransicaoNaLista = (novaTransicao) => {
    listaTransicoes.push(novaTransicao);
};

export const removerTransicaoDaLista = (indice) => {
    if (indice >= 0 && indice < listaTransicoes.length) {
        listaTransicoes.splice(indice, 1);
    }
};

// Gerenciamento da execução e do histórico de passos
export const iniciarNovaExecucao = (sentenca) => {
    execucao = {
        estado: dadosAutomato.estadoInicial,
        entrada: sentenca,
        pilha: [],
        concluida: false,
        aceita: null
    };
    historicoPassos = [];
};

export const atualizarExecucao = (novoEstado, novaEntrada, novaPilha) => {
    if (execucao === null) {
        return;
    }

    execucao.estado = novoEstado;
    execucao.entrada = novaEntrada;
    execucao.pilha = novaPilha;
};

export const registrarPassoNoHistorico = (descricaoTransicao) => {
    if (execucao === null) {
        return;
    }

    const copiaPilha = Array.from(execucao.pilha);

    historicoPassos.push({
        estado: execucao.estado,
        entrada: execucao.entrada,
        pilha: copiaPilha,
        transicao: descricaoTransicao
    });
};

export const finalizarExecucao = (foiAceita) => {
    if (execucao === null) {
        return;
    }

    execucao.concluida = true;
    execucao.aceita = foiAceita;
};

// Funções de limpeza da memória
export const limparExecucao = () => {
    execucao = null;
    historicoPassos = [];
};

export const limparTodaMemoria = () => {
    dadosAutomato = null;
    listaTransicoes = [];
    limparExecucao();
};