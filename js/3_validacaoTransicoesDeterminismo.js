// Funções auxiliares de limpeza e normalização da transição
const limparTexto = (valor) => {
    if (valor === null || valor === undefined) {
        return "";
    }
    return valor.trim();
};

const normalizarTransicao = (dadosFormulario) => {
    const estadoAtual = limparTexto(dadosFormulario.estadoAtual);
    const proximoEstado = limparTexto(dadosFormulario.proximoEstado);
    const lidoFitaLimpo = limparTexto(dadosFormulario.lidoFita);
    const lidoPilhaLimpo = limparTexto(dadosFormulario.lidoPilha);
    const gravadoPilha = limparTexto(dadosFormulario.gravadoPilha);

    // Campos de leitura vazios significam teste de vazio ("?")
    const lidoFita = lidoFitaLimpo === "" ? "?" : lidoFitaLimpo;
    const lidoPilha = lidoPilhaLimpo === "" ? "?" : lidoPilhaLimpo;

    return {
        estadoAtual: estadoAtual,
        proximoEstado: proximoEstado,
        lidoFita: lidoFita,
        lidoPilha: lidoPilha,
        gravadoPilha: gravadoPilha
    };
};

// Regras matemáticas de determinismo (APD)
const condicaoFitaConflita = (fitaNova, fitaExistente) => {
    const saoIguais = fitaNova === fitaExistente;
    const algumaEhEpsilon = fitaNova === "e" || fitaExistente === "e";

    return saoIguais || algumaEhEpsilon;
};

const condicaoPilhaConflita = (pilhaNova, pilhaExistente) => {
    const saoIguais = pilhaNova === pilhaExistente;
    const algumaEhEpsilon = pilhaNova === "e" || pilhaExistente === "e";

    return saoIguais || algumaEhEpsilon;
};

// Verifica se a nova transição gera duplicata ou não determinismo com as já cadastradas
export const verificarConflitoDeterministico = (novaTransicao, listaTransicoes) => {
    for (const transicaoAtual of listaTransicoes) {
        // Ignora transições de outros estados, pois não disputam a mesma escolha
        if (transicaoAtual.estadoAtual !== novaTransicao.estadoAtual) {
            continue;
        }

        // 1. Bloqueia transições idênticas (mesma leitura de fita e de pilha)
        const mesmaFita = transicaoAtual.lidoFita === novaTransicao.lidoFita;
        const mesmaPilha = transicaoAtual.lidoPilha === novaTransicao.lidoPilha;

        if (mesmaFita === true && mesmaPilha === true) {
            return {
                temConflito: true,
                mensagem: `Transição duplicada no estado "${novaTransicao.estadoAtual}".`
            };
        }

        // 2. Bloqueia sobreposição (ex.: conflito com épsilon) quando fita e pilha podem casar ao mesmo tempo
        const conflitoNaFita = condicaoFitaConflita(novaTransicao.lidoFita, transicaoAtual.lidoFita);
        const conflitoNaPilha = condicaoPilhaConflita(novaTransicao.lidoPilha, transicaoAtual.lidoPilha);

        if (conflitoNaFita === true && conflitoNaPilha === true) {
            return {
                temConflito: true,
                mensagem: `Conflito não determinístico no estado "${novaTransicao.estadoAtual}": já existe transição com fita "${transicaoAtual.lidoFita}" e pilha "${transicaoAtual.lidoPilha}".`
            };
        }
    }

    // Nenhuma regra existente entrou em conflito
    return { temConflito: false };
};

// Validação completa de uma nova transição
export const validarNovaTransicao = (dadosFormulario, dadosAutomato, listaTransicoes) => {
    if (dadosAutomato === null) {
        return { valido: false, mensagem: "Confirme os dados do autômato primeiro." };
    }

    const transicao = normalizarTransicao(dadosFormulario);

    if (transicao.estadoAtual === "" || transicao.proximoEstado === "") {
        return { valido: false, mensagem: "Os estados da transição não podem ser vazios." };
    }

    if (dadosAutomato.estados.includes(transicao.estadoAtual) === false) {
        return { valido: false, mensagem: `Estado atual "${transicao.estadoAtual}" não existe na lista de estados.` };
    }

    if (dadosAutomato.estados.includes(transicao.proximoEstado) === false) {
        return { valido: false, mensagem: `Próximo estado "${transicao.proximoEstado}" não existe na lista de estados.` };
    }

    const lidoFitaValido =
        transicao.lidoFita === "?" ||
        transicao.lidoFita === "e" ||
        dadosAutomato.alfabetoEntrada.includes(transicao.lidoFita) === true;

    if (lidoFitaValido === false) {
        return { valido: false, mensagem: `Símbolo "${transicao.lidoFita}" não pertence ao alfabeto de entrada.` };
    }

    const lidoPilhaValido =
        transicao.lidoPilha === "?" ||
        transicao.lidoPilha === "e" ||
        dadosAutomato.alfabetoPilha.includes(transicao.lidoPilha) === true;

    if (lidoPilhaValido === false) {
        return { valido: false, mensagem: `Símbolo "${transicao.lidoPilha}" não pertence ao alfabeto da pilha.` };
    }

    if (transicao.gravadoPilha === "") {
        return { valido: false, mensagem: "O campo 'Gravado na pilha' não pode estar vazio. Use 'e' para épsilon." };
    }

    if (transicao.gravadoPilha !== "e") {
        for (const simbolo of transicao.gravadoPilha) {
            if (dadosAutomato.alfabetoPilha.includes(simbolo) === false) {
                return { valido: false, mensagem: `Símbolo "${simbolo}" em 'Gravado na pilha' não pertence ao alfabeto da pilha.` };
            }
        }
    }

    const resultadoDeterminismo = verificarConflitoDeterministico(transicao, listaTransicoes);
    if (resultadoDeterminismo.temConflito === true) {
        return { valido: false, mensagem: resultadoDeterminismo.mensagem };
    }

    return { valido: true, transicao: transicao };
};

// Validação mínima antes de iniciar a simulação
export const validarTransicoesParaExecucao = (dadosAutomato, listaTransicoes) => {
    if (dadosAutomato === null) {
        return { valido: false, mensagem: "Autômato não foi configurado." };
    }

    if (listaTransicoes.length === 0) {
        return { valido: false, mensagem: "Deve haver pelo menos uma transição para executar o autômato." };
    }

    return { valido: true };
};