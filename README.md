# Simulador de Autômato de Pilha Determinístico (APD)
 
![HTML5](https://img.shields.io/badge/HTML5-E34F26?style=for-the-badge&logo=html5&logoColor=white)
![JavaScript](https://img.shields.io/badge/JavaScript-F7DF1E?style=for-the-badge&logo=javascript&logoColor=black)
![Vercel](https://img.shields.io/badge/Vercel-000000?style=for-the-badge&logo=vercel&logoColor=white)
 
Simulador web de Autômato de Pilha Determinístico, desenvolvido para a disciplina de **Linguagens Formais e Compiladores** (Ciência da Computação – UNISC).
 
## Sumário
 
1. [Simulador](#1-simulador)
2. [O que é um APD e sua estrutura](#2-o-que-é-um-apd-e-sua-estrutura)
3. [Determinismo x Não determinismo](#3-determinismo-x-não-determinismo)
4. [Casos de teste](#4-casos-de-teste)
5. [Autores](#5-autores)
---
 
## 1. Simulador
 
**Acesso:** [https://simuladorautomatopilhadeterministic-sable.vercel.app/](https://simuladorautomatopilhadeterministic-sable.vercel.app/)
 
O simulador permite cadastrar estados, transições, estado inicial e estados finais de um APD, e testar sentenças acompanhando a leitura da fita e a pilha a cada passo.
 
---
 
## 2. O que é um APD e sua estrutura
 
### Conceito
 
O **Autômato de Pilha Determinístico (APD)** é um autômato finito com uma **memória auxiliar em forma de pilha**, acessada apenas pelo topo (LIFO). Em cada situação (estado, símbolo da fita e topo da pilha), existe **no máximo uma transição** possível.
 
A pilha permite "lembrar" o que já foi lido, como parênteses abertos ou a quantidade de símbolos, algo que um autômato finito comum não consegue fazer. Por isso, o APD reconhece as **linguagens livres de contexto determinísticas**, como `aⁿbⁿ`.
 
**Aplicações:** análise sintática em compiladores (parsers LR), verificação de estruturas aninhadas (parênteses, chaves e tags balanceados) e reconhecimento de blocos e expressões em linguagens de programação.
 
### Estrutura
 
Um APD é definido formalmente por **M = (Σ, Q, δ, q₀, F, V)**:
 
| Componente | Significado |
|---|---|
| **Σ** | Alfabeto de entrada (símbolos da fita) |
| **Q** | Conjunto finito de estados |
| **δ** | Função de transição |
| **q₀** | Estado inicial |
| **F** | Conjunto de estados finais (de aceitação) |
| **V** | Alfabeto da pilha (símbolos empilháveis, incluindo o símbolo inicial `Z₀`) |
 
### Função de transição
 
`δ(q, a, X) = (p, γ)`
 
> No estado **q**, **lê** `a` da fita e **desempilha** `X` do topo da pilha. Vai para o estado **p** e **empilha** `γ`.
 
Nos diagramas, cada transição é escrita como **(lê, desempilha, empilha)**.
 
### Quando há vazio (ε)
 
O símbolo **ε** representa "nada": a ação correspondente simplesmente não acontece.
 
| Posição de ε | Efeito |
|---|---|
| No lugar de `a` | Não lê da fita; a fita não avança |
| No lugar de `X` | Não desempilha; a pilha só cresce |
| No lugar de `γ` | Não empilha; a pilha só diminui |
 
**Exemplos**
 
- `δ(q₀, a, ε) = (q₀, A)`: lê `a`, não desempilha nada e empilha `A`.
- `δ(q₁, b, A) = (q₁, ε)`: lê `b`, desempilha `A` e não empilha nada.
---
 
## 3. Determinismo x Não determinismo
 
A diferença está em **quantas transições são possíveis em cada situação**.
 
- **APD (determinístico):** para cada combinação de estado, símbolo lido e topo da pilha, existe no máximo uma transição. A computação segue um **único caminho**.
- **APND (não determinístico):** a mesma combinação pode ter várias transições. A computação se divide em **vários caminhos** simultâneos.
| Tópico | APD | APND |
|---|---|---|
| Transições por passo | No máximo uma | Várias para a mesma situação |
| Computação | Um único caminho | Vários caminhos em paralelo (árvore) |
| Linguagens reconhecidas | Livres de contexto determinísticas (gramáticas LR) | Todas as livres de contexto (equivalente às GLCs) |
| Aceitação | O caminho único termina em estado final | Pelo menos um caminho termina em estado final |
 
O APD é mais simples e sem ambiguidade. O APND tem maior poder de reconhecimento. Todo APD é um caso particular de APND, mas o inverso não vale.
 
### Exemplo
 
| | APD | APND |
|---|---|---|
| **Linguagem** | `L = aⁿbⁿa`, n ≥ 1 | `L = aⁿbⁿ`, n ≥ 1 |
| **Comportamento** | O `a` final marca o fim dos `b`s. Em cada situação só existe um caminho. | Em `p0`, ao ler `a`, há duas opções: ficar em `p0` (mais um `a`) ou ir para `p1` (último `a`). O autômato precisa "adivinhar" qual é o último `a`. |
 
---
 
## 4. Casos de teste
 
Dois autômatos são testados no simulador: o **Autômato 1** demonstra uma sentença **rejeitada** e o **Autômato 2** demonstra sentenças **aceitas**.
 
---
 
### 4.1 Autômato 1: L = aⁿbⁿa, n ≥ 1 (caso de rejeição)
 
Reconhece uma sequência de `a`s, seguida da mesma quantidade de `b`s, terminando com um `a`.
 
**Definição**
 
- **Σ** = { a, b }
- **Q** = { q0, q1, q2 }
- **q₀** = q0
- **F** = { q2 }
- **V** = { A, Z₀ }
**Transições** (lê, desempilha, empilha)
 
| # | De | Lê | Desempilha | Empilha | Para | Função |
|---|---|---|---|---|---|---|
| 1 | q0 | a | ε | A | q0 | Empilha um `A` para cada `a` |
| 2 | q0 | b | A | ε | q1 | Primeiro `b`: desempilha `A` e muda de fase |
| 3 | q1 | b | A | ε | q1 | Desempilha um `A` para cada `b` |
| 4 | q1 | a | Z₀ | ε | q2 | Pilha só com `Z₀`: o `a` final leva à aceitação |
 
Os `a`s iniciais são guardados na pilha e cada `b` consome um `A`. O `a` final só é aceito quando as quantidades de `a` e `b` são iguais.
 
**Sentença rejeitada:** `aaba`
 
Pilha inicial: `Z₀` (topo à esquerda).
 
| Passo | Estado | Lê | Topo | Transição | Novo estado | Pilha |
|---|---|---|---|---|---|---|
| 1 | q0 | `a` | Z₀ | (a, ε, A) | q0 | `A Z₀` |
| 2 | q0 | `a` | A | (a, ε, A) | q0 | `A A Z₀` |
| 3 | q0 | `b` | A | (b, A, ε) | q1 | `A Z₀` |
| 4 | q1 | `a` | A | nenhuma | – | – |
 
**Resultado:** rejeitada. No passo 4, a única transição de `q1` para `a` exige `Z₀` no topo, mas o topo é `A`. Não há movimento possível. A entrada tinha dois `a`s e apenas um `b`, então ainda sobrava um `A` na pilha.
 
---
 
### 4.2 Autômato 2: parênteses balanceados (caso de aceitação)
 
Aceita cadeias em que cada `(` tem o seu `)` correspondente, na ordem correta.
 
**Definição** (dados informados em *Definição dos dados do autômato*)
 
| Campo | Valor |
|---|---|
| Alfabeto de Entrada (Σ) | `(` , `)` |
| Lista de Estados (Q) | q0, q1 |
| Estado Inicial (q₀) | q0 |
| Estados Finais (F) | q1 |
| Alfabeto da Pilha (V) | P |
 
**Transições cadastradas**
 
| # | Atual | Próximo | Lido Fita | Lido Pilha | Gravado Pilha | Função |
|---|---|---|---|---|---|---|
| 1 | q0 | q0 | `(` | ε | P | Para cada `(`, empilha um `P` |
| 2 | q0 | q0 | `)` | P | ε | Para cada `)`, desempilha um `P` |
| 3 | q0 | q1 | `?` | `?` | ε | Fim da fita com pilha vazia: vai ao estado final |
 
> Nas colunas, ε significa "nada" (não desempilha ou não empilha) e `?` representa o fim da entrada com a pilha vazia.
 
Cada parêntese aberto é guardado na pilha e cada parêntese fechado consome um. Se, ao final da fita, a pilha estiver vazia, todos foram fechados e o autômato segue para o estado final `q1`.
 
**Sentenças aceitas:** `()` e `(()())`
 
**Execução de `()`** (pilha inicial vazia)
 
| Passo | Estado | Lê | Pilha antes | Transição | Novo estado | Pilha depois |
|---|---|---|---|---|---|---|
| 1 | q0 | `(` | vazia | `(`, ε, P | q0 | `P` |
| 2 | q0 | `)` | `P` | `)`, P, ε | q0 | vazia |
| 3 | q0 | fim da fita | vazia | `?`, `?`, ε | q1 | vazia |
 
**Resultado:** aceita. A fita terminou com a pilha vazia, no estado final `q1`.
 
**Execução de `(()())`**
 
| Passo | Estado | Lê | Pilha antes | Transição | Novo estado | Pilha depois |
|---|---|---|---|---|---|---|
| 1 | q0 | `(` | vazia | `(`, ε, P | q0 | `P` |
| 2 | q0 | `(` | `P` | `(`, ε, P | q0 | `P P` |
| 3 | q0 | `)` | `P P` | `)`, P, ε | q0 | `P` |
| 4 | q0 | `(` | `P` | `(`, ε, P | q0 | `P P` |
| 5 | q0 | `)` | `P P` | `)`, P, ε | q0 | `P` |
| 6 | q0 | `)` | `P` | `)`, P, ε | q0 | vazia |
| 7 | q0 | fim da fita | vazia | `?`, `?`, ε | q1 | vazia |
 
**Resultado:** aceita. Todos os parênteses abertos foram fechados.
 
**Sentença rejeitada neste autômato:** `(()`. A fita termina com um `P` sobrando na pilha. A transição para `q1` exige pilha vazia, então o autômato permanece em `q0`, que não é estado final.
 
---
 
## 5. Autores
 
Ana Julia da Silveira, Arthur Alves Vargas, Arthur Gabriel da Silva, Bernardo Ruís Karnopp Bessow, Floriano Pellegrini Laste e Wellington Dias Bergmann.
 
Linguagens Formais e Compiladores · Ciência da Computação · UNISC · Prof. Rafael Peiter
 
