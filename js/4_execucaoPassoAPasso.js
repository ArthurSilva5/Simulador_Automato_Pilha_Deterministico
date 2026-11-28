// Validação da sentença digitada antes de iniciar a simulação
export const validarSentenca = (sentenca, dadosAutomato) => {
    if (dadosAutomato === null) {
        return { valido: false, mensagem: "Autômato não foi configurado." };
    }

    if (sentenca === null || sentenca === undefined || sentenca === "") {
        return { valido: false, mensagem: "Digite uma sentença para verificar." };
    }

    for (const simbolo of sentenca) {
        if (dadosAutomato.alfabetoEntrada.includes(simbolo) === false) {
            return { valido: false, mensagem: `Símbolo "${simbolo}" não pertence ao alfabeto de entrada.` };
        }
    }

    return { valido: true };
};

// Leitura do topo da pilha e verificação das condições de fita e pilha
export const obterTopoPilha = (pilha) => {
    if (pilha.length === 0) {
        return null;
    }

    return pilha[pilha.length - 1];
};

export const verificarCondicaoEntrada = (transicao, entradaAtual) => {
    if (transicao.lidoFita === "?") {
        return entradaAtual === "";
    }

    if (transicao.lidoFita === "e") {
        return true;
    }

    return entradaAtual.length > 0 && entradaAtual[0] === transicao.lidoFita;
};

export const verificarCondicaoPilha = (transicao, topoPilha) => {
    if (transicao.lidoPilha === "?") {
        return topoPilha === null;
    }

    if (transicao.lidoPilha === "e") {
        return true;
    }

    return topoPilha === transicao.lidoPilha;
};

// Busca determinística da única transição aplicável ao estado atual
export const buscarTransicaoAplicavel = (execucaoAtual, listaTransicoes) => {
    const topoPilha = obterTopoPilha(execucaoAtual.pilha);
    const transicoesAplicaveis = [];

    for (const transicao of listaTransicoes) {
        const mesmoEstado = transicao.estadoAtual === execucaoAtual.estado;
        const entradaCompativel = verificarCondicaoEntrada(transicao, execucaoAtual.entrada);
        const pilhaCompativel = verificarCondicaoPilha(transicao, topoPilha);

        if (mesmoEstado === true && entradaCompativel === true && pilhaCompativel === true) {
            transicoesAplicaveis.push(transicao);
        }
    }

    if (transicoesAplicaveis.length === 0) {
        return { status: "NENHUMA", transicao: null };
    }

    if (transicoesAplicaveis.length > 1) {
        return { status: "CONFLITO", transicao: null };
    }

    return { status: "ENCONTRADA", transicao: transicoesAplicaveis[0] };
};

// Aplicação da transição sobre a fita, a pilha e o estado atual
export const aplicarTransicao = (execucaoAtual, transicao) => {
    let novaEntrada = execucaoAtual.entrada;
    const novaPilha = Array.from(execucaoAtual.pilha);

    // Consome o primeiro símbolo da fita se não for teste de vazio nem épsilon
    if (transicao.lidoFita !== "?" && transicao.lidoFita !== "e" && novaEntrada.length > 0) {
        novaEntrada = novaEntrada.substring(1);
    }

    // Remove o topo da pilha se a transição leu um símbolo específico
    if (transicao.lidoPilha !== "?" && transicao.lidoPilha !== "e" && novaPilha.length > 0) {
        novaPilha.pop();
    }

    // Inverte a sequência para que o primeiro caractere fique no topo da pilha
    if (transicao.gravadoPilha !== "e") {
        const simbolosParaGravar = transicao.gravadoPilha.split("").reverse();
        for (const simbolo of simbolosParaGravar) {
            novaPilha.push(simbolo);
        }
    }

    return {
        novoEstado: transicao.proximoEstado,
        novaEntrada: novaEntrada,
        novaPilha: novaPilha
    };
};

// Critério de aceitação e formatação da transição para o histórico
export const verificarAceitacao = (estadoAtual, entradaAtual, dadosAutomato) => {
    const entradaVazia = entradaAtual === "";
    const estadoEhFinal = dadosAutomato.estadosFinais.includes(estadoAtual) === true;

    return entradaVazia === true && estadoEhFinal === true;
};

export const formatarSimbolo = (simbolo) => {
    if (simbolo === "e") {
        return "ε";
    }
    return simbolo;
};

export const formatarTransicao = (transicao) => {
    if (transicao === null) {
        return "Nenhuma transição aplicável";
    }

    const fita = formatarSimbolo(transicao.lidoFita);
    const pilha = formatarSimbolo(transicao.lidoPilha);
    const gravado = formatarSimbolo(transicao.gravadoPilha);

    return `(${transicao.estadoAtual} → ${transicao.proximoEstado}, lido da fita: ${fita}, lido da pilha: ${pilha}, gravado na pilha: ${gravado})`;
};

// Execução completa de um único passo da simulação
export const executarUmPasso = (execucaoAtual, dadosAutomato, listaTransicoes) => {
    const busca = buscarTransicaoAplicavel(execucaoAtual, listaTransicoes);

    if (busca.status === "CONFLITO") {
        return {
            aplicouTransicao: false,
            encerrar: true,
            aceita: false,
            descricaoPasso: "Erro: mais de uma transição aplicável",
            mensagemAlerta: "ERRO: Conflito não determinístico detectado durante a execução."
        };
    }

    if (busca.status === "NENHUMA") {
        const foiAceita = verificarAceitacao(execucaoAtual.estado, execucaoAtual.entrada, dadosAutomato);

        let descricaoPasso = "Nenhuma transição aplicável";
        let mensagemAlerta = foiAceita === true ? "SENTENÇA ACEITA!" : "SENTENÇA REJEITADA!";

        if (execucaoAtual.entrada !== "") {
            const proximoSimbolo = execucaoAtual.entrada[0];
            descricaoPasso = `Nenhuma transição aplicável para "${proximoSimbolo}"`;
            mensagemAlerta = `Nenhuma transição aplicável para o símbolo "${proximoSimbolo}". SENTENÇA REJEITADA!`;
        }

        return {
            aplicouTransicao: false,
            encerrar: true,
            aceita: foiAceita,
            descricaoPasso: descricaoPasso,
            mensagemAlerta: mensagemAlerta
        };
    }

    const transicaoAplicada = busca.transicao;
    const proximoEstado = aplicarTransicao(execucaoAtual, transicaoAplicada);
    const descricaoPasso = formatarTransicao(transicaoAplicada);

    // Se a fita acabou, verifica se ainda existe alguma transição aplicável (como ? ou ε)
    if (proximoEstado.novaEntrada === "") {
        const simulacaoSeguinte = {
            estado: proximoEstado.novoEstado,
            entrada: proximoEstado.novaEntrada,
            pilha: proximoEstado.novaPilha
        };

        const proximaBusca = buscarTransicaoAplicavel(simulacaoSeguinte, listaTransicoes);

        if (proximaBusca.status === "NENHUMA") {
            const foiAceita = verificarAceitacao(proximoEstado.novoEstado, proximoEstado.novaEntrada, dadosAutomato);

            return {
                aplicouTransicao: true,
                novoEstado: proximoEstado.novoEstado,
                novaEntrada: proximoEstado.novaEntrada,
                novaPilha: proximoEstado.novaPilha,
                descricaoPasso: descricaoPasso,
                encerrar: true,
                aceita: foiAceita,
                mensagemAlerta: foiAceita === true ? "SENTENÇA ACEITA!" : "SENTENÇA REJEITADA!"
            };
        }
    }

    return {
        aplicouTransicao: true,
        novoEstado: proximoEstado.novoEstado,
        novaEntrada: proximoEstado.novaEntrada,
        novaPilha: proximoEstado.novaPilha,
        descricaoPasso: descricaoPasso,
        encerrar: false,
        aceita: null,
        mensagemAlerta: null
    };
};