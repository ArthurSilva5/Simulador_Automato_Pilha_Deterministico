// Funções auxiliares de formatação para exibição na tela
const formatarSimboloParaTela = (simbolo) => {
    if (simbolo === "e") {
        return "ε";
    }
    return simbolo;
};

const formatarPilhaParaTexto = (pilha) => {
    if (pilha === null || pilha === undefined || pilha.length === 0) {
        return "(vazia)";
    }
    return pilha.join(" ");
};

const alterarEstadoCampos = (listaIds, desabilitado) => {
    for (const id of listaIds) {
        const elemento = document.getElementById(id);
        if (elemento !== null) {
            elemento.disabled = desabilitado;
        }
    }
};

// Alertas e leitura dos campos digitados pelo usuário
export const exibirAlerta = (mensagem) => {
    alert(mensagem);
};

export const lerFormularioAutomato = () => {
    return {
        entradaAlfabeto: document.getElementById("entradaAlfabeto").value.trim(),
        listaEstados: document.getElementById("listaEstados").value.trim(),
        estadoInicial: document.getElementById("estadoInicial").value.trim(),
        listaEstadosFinais: document.getElementById("listaEstadosFinais").value.trim(),
        alfabetoPilha: document.getElementById("alfabetoPilha").value.trim()
    };
};

export const lerFormularioTransicao = () => {
    return {
        estadoAtual: document.getElementById("transEstadoAtual").value.trim(),
        proximoEstado: document.getElementById("transProximoEstado").value.trim(),
        lidoFita: document.getElementById("transLidoFita").value.trim(),
        lidoPilha: document.getElementById("transLidoPilha").value.trim(),
        gravadoPilha: document.getElementById("transGravadoPilha").value.trim()
    };
};

export const limparFormularioTransicao = () => {
    document.getElementById("transEstadoAtual").value = "";
    document.getElementById("transProximoEstado").value = "";
    document.getElementById("transLidoFita").value = "";
    document.getElementById("transLidoPilha").value = "";
    document.getElementById("transGravadoPilha").value = "";
};

export const lerSentenca = () => {
    return document.getElementById("entradaSentenca").value.trim();
};

// Controle de bloqueio e desbloqueio dos campos e botões
export const bloquearCamposDuranteExecucao = () => {
    alterarEstadoCampos([
        "entradaAlfabeto", "listaEstados", "estadoInicial", "listaEstadosFinais", "alfabetoPilha",
        "botaoConfirmarAutomato", "transEstadoAtual", "transProximoEstado", "transLidoFita",
        "transLidoPilha", "transGravadoPilha", "botaoAdicionarTransicao", "entradaSentenca",
        "botaoIniciarExecucao"
    ], true);
};

export const desbloquearCamposAposExecucao = () => {
    alterarEstadoCampos([
        "transEstadoAtual", "transProximoEstado", "transLidoFita", "transLidoPilha",
        "transGravadoPilha", "botaoAdicionarTransicao", "entradaSentenca", "botaoIniciarExecucao"
    ], false);
};

export const desbloquearTodosCampos = () => {
    alterarEstadoCampos([
        "entradaAlfabeto", "listaEstados", "estadoInicial", "listaEstadosFinais", "alfabetoPilha",
        "botaoConfirmarAutomato", "transEstadoAtual", "transProximoEstado", "transLidoFita",
        "transLidoPilha", "transGravadoPilha", "botaoAdicionarTransicao", "entradaSentenca",
        "botaoIniciarExecucao"
    ], false);
};

export const atualizarBotaoProximoPasso = (execucao) => {
    const botaoProximoPasso = document.getElementById("botaoProximoPasso");
    if (botaoProximoPasso !== null) {
        botaoProximoPasso.disabled = execucao === null || execucao.concluida === true;
    }
};

// Exibição da tabela de transições cadastradas
export const exibirTabelaTransicoes = (listaTransicoes, execucaoEmAndamento, aoClicarRemover) => {
    const tbody = document.getElementById("tabelaTransicoes");
    tbody.innerHTML = "";

    if (listaTransicoes.length === 0) {
        const linhaVazia = document.createElement("tr");
        linhaVazia.innerHTML = '<td colspan="5" class="text-center text-muted">Nenhuma transição adicionada</td>';
        tbody.appendChild(linhaVazia);
        return;
    }

    listaTransicoes.forEach((transicao, indice) => {
        const linha = document.createElement("tr");
        const lidoFitaExibido = formatarSimboloParaTela(transicao.lidoFita);
        const lidoPilhaExibido = formatarSimboloParaTela(transicao.lidoPilha);
        const gravadoPilhaExibido = formatarSimboloParaTela(transicao.gravadoPilha);

        linha.innerHTML = `
            <td>${transicao.estadoAtual}</td>
            <td>${transicao.proximoEstado}</td>
            <td>${lidoFitaExibido}</td>
            <td>${lidoPilhaExibido}</td>
            <td>${gravadoPilhaExibido}</td>
        `;

        const botaoRemover = document.createElement("button");
        botaoRemover.className = "btn btn-sm btn-danger float-end";
        botaoRemover.textContent = "Remover";
        botaoRemover.disabled = execucaoEmAndamento === true;
        botaoRemover.onclick = () => aoClicarRemover(indice);

        const ultimaCelula = linha.lastElementChild;
        ultimaCelula.appendChild(botaoRemover);
        tbody.appendChild(linha);
    });
};

// Exibição do estado atual, da pilha visual, do histórico e do resultado
export const exibirPilha = (pilha) => {
    const elementoPilha = document.getElementById("exPilha");

    if (pilha === null || pilha === undefined || pilha.length === 0) {
        elementoPilha.innerHTML = '<div class="text-muted">(vazia)</div>';
        return;
    }

    let html = "";
    for (let i = pilha.length - 1; i >= 0; i--) {
        html += `<div class="border-bottom p-2 text-center bg-light">${pilha[i]}</div>`;
    }

    elementoPilha.innerHTML = html;
};

export const exibirEstadoAtual = (execucao, historicoPassos) => {
    const elementoEstado = document.getElementById("exEstado");
    const elementoEntrada = document.getElementById("exEntrada");
    const elementoTransicao = document.getElementById("exTransicao");

    if (execucao === null) {
        elementoEstado.textContent = "";
        elementoEntrada.textContent = "";
        elementoTransicao.textContent = "";
        return;
    }

    elementoEstado.textContent = execucao.estado;
    elementoEntrada.textContent = execucao.entrada === "" ? "ε" : execucao.entrada;

    if (historicoPassos.length > 0) {
        const ultimoPasso = historicoPassos[historicoPassos.length - 1];
        elementoTransicao.textContent = ultimoPasso.transicao;
    } else {
        elementoTransicao.textContent = "Estado inicial";
    }
};

export const exibirTabelaPassos = (historicoPassos) => {
    const tbody = document.getElementById("tabelaPassos");
    tbody.innerHTML = "";

    if (historicoPassos.length === 0) {
        const linhaVazia = document.createElement("tr");
        linhaVazia.innerHTML = '<td colspan="5" class="text-center text-muted">Nenhum passo executado ainda</td>';
        tbody.appendChild(linhaVazia);
        return;
    }

    historicoPassos.forEach((passo, indice) => {
        const linha = document.createElement("tr");
        const numeroPasso = indice + 1;
        const entradaFormatada = passo.entrada === "" ? "ε" : passo.entrada;
        const pilhaFormatada = formatarPilhaParaTexto(passo.pilha);

        linha.innerHTML = `
            <td>${numeroPasso}</td>
            <td class="fw-bold">${passo.estado}</td>
            <td class="font-monospace">${entradaFormatada}</td>
            <td class="font-monospace">${pilhaFormatada}</td>
            <td class="font-monospace small">${passo.transicao}</td>
        `;
        tbody.appendChild(linha);
    });
};

export const exibirResultadoFinal = (execucao) => {
    const elementoResultado = document.getElementById("exResultado");

    if (execucao === null || execucao.concluida === false) {
        elementoResultado.textContent = "";
        elementoResultado.className = "text-center fw-bold";
        return;
    }

    if (execucao.aceita === true) {
        elementoResultado.textContent = "✓ SENTENÇA ACEITA";
        elementoResultado.className = "text-center fw-bold text-success";
        return;
    }

    elementoResultado.textContent = "✗ SENTENÇA REJEITADA";
    elementoResultado.className = "text-center fw-bold text-danger";
};

export const exibirExecucaoCompleta = (execucao, historicoPassos) => {
    exibirEstadoAtual(execucao, historicoPassos);

    if (execucao !== null) {
        exibirPilha(execucao.pilha);
    } else {
        exibirPilha([]);
    }

    exibirTabelaPassos(historicoPassos);
    exibirResultadoFinal(execucao);
    atualizarBotaoProximoPasso(execucao);
};

export const limparExibicaoExecucao = () => {
    exibirExecucaoCompleta(null, []);
};