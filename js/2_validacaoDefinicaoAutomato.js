// Funções auxiliares de formatação e checagem de repetição
const quebrarTextoEmLista = (texto) => {
    const itensSeparados = texto.split(",");
    const itensLimpos = itensSeparados.map((item) => item.trim());
    const itensValidos = itensLimpos.filter((item) => item !== "");

    return itensValidos;
};

const encontrarItemDuplicado = (lista) => {
    const itensVistos = [];

    for (const item of lista) {
        if (itensVistos.includes(item) === true) {
            return item;
        }
        itensVistos.push(item);
    }

    return null;
};

// Validação de alfabetos (entrada e pilha)
export const validarAlfabeto = (textoAlfabeto, nomeCampo) => {
    if (textoAlfabeto === null || textoAlfabeto === undefined || textoAlfabeto.trim() === "") {
        return { valido: false, mensagem: `${nomeCampo} não pode estar vazio.` };
    }

    const simbolos = quebrarTextoEmLista(textoAlfabeto);

    if (simbolos.length === 0) {
        return { valido: false, mensagem: `${nomeCampo} deve conter pelo menos um símbolo.` };
    }

    for (const simbolo of simbolos) {
        if (simbolo === "e") {
            return { valido: false, mensagem: `O símbolo "e" é reservado para épsilon e não pode ser usado em ${nomeCampo}.` };
        }
        if (simbolo === "?") {
            return { valido: false, mensagem: `O símbolo "?" é reservado para teste de vazio e não pode ser usado em ${nomeCampo}.` };
        }
        if (simbolo.length > 1) {
            return { valido: false, mensagem: `Cada símbolo de ${nomeCampo} deve ter apenas 1 caractere. Valor inválido: "${simbolo}".` };
        }
    }

    const simboloDuplicado = encontrarItemDuplicado(simbolos);
    if (simboloDuplicado !== null) {
        return { valido: false, mensagem: `O símbolo "${simboloDuplicado}" está repetido em ${nomeCampo}.` };
    }

    return { valido: true, simbolos: simbolos };
};

// Validação da lista de estados
export const validarEstados = (textoEstados) => {
    if (textoEstados === null || textoEstados === undefined || textoEstados.trim() === "") {
        return { valido: false, mensagem: "Lista de estados não pode estar vazia." };
    }

    const estados = quebrarTextoEmLista(textoEstados);

    if (estados.length === 0) {
        return { valido: false, mensagem: "Deve haver pelo menos um estado." };
    }

    for (const estado of estados) {
        if (estado === "e") {
            return { valido: false, mensagem: 'O símbolo "e" não pode ser usado como nome de estado.' };
        }
        if (estado === "?") {
            return { valido: false, mensagem: 'O símbolo "?" não pode ser usado como nome de estado.' };
        }
    }

    const estadoDuplicado = encontrarItemDuplicado(estados);
    if (estadoDuplicado !== null) {
        return { valido: false, mensagem: `O estado "${estadoDuplicado}" está repetido na lista de estados.` };
    }

    return { valido: true, estados: estados };
};

// Validação do estado inicial e dos estados finais
export const validarEstadoInicial = (textoEstadoInicial, listaEstados) => {
    if (textoEstadoInicial === null || textoEstadoInicial === undefined || textoEstadoInicial.trim() === "") {
        return { valido: false, mensagem: "Estado inicial não pode estar vazio." };
    }

    const estadoInicialLimpo = textoEstadoInicial.trim();

    if (listaEstados.includes(estadoInicialLimpo) === false) {
        return { valido: false, mensagem: "Estado inicial deve existir na lista de estados." };
    }

    return { valido: true, estadoInicial: estadoInicialLimpo };
};

export const validarEstadosFinais = (textoEstadosFinais, listaEstados) => {
    if (textoEstadosFinais === null || textoEstadosFinais === undefined || textoEstadosFinais.trim() === "") {
        return { valido: false, mensagem: "Estados finais não podem estar vazios." };
    }

    const estadosFinais = quebrarTextoEmLista(textoEstadosFinais);

    if (estadosFinais.length === 0) {
        return { valido: false, mensagem: "Deve haver pelo menos um estado final." };
    }

    const estadoFinalDuplicado = encontrarItemDuplicado(estadosFinais);
    if (estadoFinalDuplicado !== null) {
        return { valido: false, mensagem: `O estado final "${estadoFinalDuplicado}" está repetido.` };
    }

    for (const estadoFinal of estadosFinais) {
        if (listaEstados.includes(estadoFinal) === false) {
            return { valido: false, mensagem: `Estado final "${estadoFinal}" não existe na lista de estados.` };
        }
    }

    return { valido: true, estadosFinais: estadosFinais };
};

// Validação completa do autômato
export const validarDefinicaoAutomato = (dadosFormulario) => {
    const validacaoAlfabetoEntrada = validarAlfabeto(dadosFormulario.entradaAlfabeto, "Alfabeto de entrada");
    if (validacaoAlfabetoEntrada.valido === false) {
        return validacaoAlfabetoEntrada;
    }

    const validacaoEstados = validarEstados(dadosFormulario.listaEstados);
    if (validacaoEstados.valido === false) {
        return validacaoEstados;
    }

    const validacaoEstadoInicial = validarEstadoInicial(dadosFormulario.estadoInicial, validacaoEstados.estados);
    if (validacaoEstadoInicial.valido === false) {
        return validacaoEstadoInicial;
    }

    const validacaoEstadosFinais = validarEstadosFinais(dadosFormulario.listaEstadosFinais, validacaoEstados.estados);
    if (validacaoEstadosFinais.valido === false) {
        return validacaoEstadosFinais;
    }

    const validacaoAlfabetoPilha = validarAlfabeto(dadosFormulario.alfabetoPilha, "Alfabeto da pilha");
    if (validacaoAlfabetoPilha.valido === false) {
        return validacaoAlfabetoPilha;
    }

    const automatoMontado = {
        alfabetoEntrada: validacaoAlfabetoEntrada.simbolos,
        estados: validacaoEstados.estados,
        estadoInicial: validacaoEstadoInicial.estadoInicial,
        estadosFinais: validacaoEstadosFinais.estadosFinais,
        alfabetoPilha: validacaoAlfabetoPilha.simbolos
    };

    return { valido: true, automato: automatoMontado };
};