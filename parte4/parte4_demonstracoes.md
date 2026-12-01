# Parte 4 — Demonstrações (INF05035)

**Aluno:** Arthur Rodrigues Padilha — **Cartão UFRGS:** 00590333  
**Disciplina:** Teoria da Computação (INF05035) — Prof. Rodrigo Machado — 2026/2

---

## 4A. Redução para prova de indecidibilidade: $\text{PA} \le_r \text{PANIP}$

### Ideia geral
Sabemos que o **Problema da Aceitação ($\text{PA}$)** é indecidível: dada uma Máquina de Turing $M$ e uma palavra $w$, não existe algoritmo geral que decida se $M$ aceita $w$.

Queremos reduzir $\text{PA}$ ao **$\text{PANIP}$** (decidir se uma MT aceita uma entrada em um número **ímpar** de passos). Para isso, dada uma instância $(M, w)$ de $\text{PA}$, construímos uma nova máquina $M'$ que simula $M$ sobre a mesma entrada $w$, mas garantindo que, sempre que $M$ aceitar, $M'$ aceite em um número **ímpar** de passos.

### Construção de $M'$ a partir de $M$
Assumindo (sem perda de generalidade) que $M$ para assim que entra em um estado final, montamos $M'$ mantendo a mesma entrada $w$:

1. **Duplicação de estados para controlar paridade:**
   Para cada estado $q$ de $M$, criamos dois estados em $M'$:
   - `q_par`: indica que estamos no estado $q$ após um número **par** de passos;
   - `q_impar`: indica que estamos no estado $q$ após um número **ímpar** de passos.
   Além disso, criamos um novo estado de aceitação `q_aceita'`.

2. **Estado inicial:**
   O estado inicial de $M'$ é `q0_par` (onde `q0` é o estado inicial de $M$), pois no começo da execução foram dados $0$ passos, e $0$ é par.

3. **Transições durante a simulação:**
   Para cada transição de $M$ que sai de um estado não-final $q$ para $r$ (lendo $a$, escrevendo $b$ e movendo na direção $D$), criamos duas transições em $M'$ alternando a paridade:
   - de `q_par` para `r_impar` (lendo $a$, escrevendo $b$, movendo $D$);
   - de `q_impar` para `r_par` (lendo $a$, escrevendo $b$, movendo $D$).

4. **Ajuste na aceitação:**
   Para cada estado final `qf` de $M$:
   - `qf_impar` já é estado final de $M'$ (não precisa de passos extras);
   - de `qf_par`, adicionamos uma transição para `q_aceita'` para qualquer símbolo lido na fita (sem alterar o símbolo e movendo o cabeçote para a direita), dando **1 passo extra**.
   - Os estados finais de $M'$ são todos os `qf_impar` junto com `q_aceita'` (sem transições saindo deles).

Essa transformação $f(M, w) = (M', w)$ é claramente computável, pois só duplica o conjunto finito de estados e transições de $M$ e adiciona um estado final extra.

### Correção da redução
Precisamos mostrar que $M$ aceita $w$ **se e somente se** $M'$ aceita $w$ em um número ímpar de passos:

- **Ida ($\Rightarrow$):** Suponha que $M$ aceita $w$ após $k$ passos (chegando em algum estado final `qf`). Como cada transição de $M'$ executa exatamente o mesmo movimento de fita que $M$ alternando entre `_par` e `_impar`, após $k$ passos $M'$ chega em `qf_impar` (se $k$ for ímpar) ou em `qf_par` (se $k$ for par):
  - se $k$ é ímpar, `qf_impar` já é estado final e $M'$ aceita em $k$ passos (ímpar);
  - se $k$ é par (inclusive $k = 0$), $M'$ dá mais 1 passo de `qf_par` para `q_aceita'`, aceitando em $k + 1$ passos (que também é ímpar).
  Logo, $(M', w) \in \text{PANIP}$.

- **Volta ($\Leftarrow$):** Suponha que $M'$ aceita $w$ (em um número ímpar de passos). Então $M'$ atingiu algum `qf_impar` ou atingiu `q_aceita'` (que só pode ser alcançado vindo de algum `qf_par`). Em ambos os casos, a simulação passo a passo de $M$ chegou em um estado final `qf` de $M$. Logo, $M$ aceita $w$, ou seja, $(M, w) \in \text{PA}$.

### Conclusão
Como $\text{PA} \le_r \text{PANIP}$ e $\text{PA}$ é indecidível, se existisse um algoritmo capaz de decidir $\text{PANIP}$, bastaria aplicar a transformação acima para decidir $\text{PA}$ — o que é impossível. Portanto, **$\text{PANIP}$ é indecidível**.

---

## 4B. Redução polinomial para NP-completude: $\text{HAMPATH} \le_p \text{TSP}$

### Ideia geral
Queremos reduzir o problema do **Caminho Hamiltoniano ($\text{HAMPATH}$)** ao **Caixeiro Viajante na versão de decisão ($\text{TSP}$)**.

- Entrada do $\text{HAMPATH}$: um dígrafo $G = (V, E)$ com $n = |V|$ vértices e dois nós $s, t \in V$. Pergunta: existe caminho simples de $s$ até $t$ que passe exatamente uma vez por todos os vértices?
- Entrada do $\text{TSP}$: um dígrafo ponderado $G'$ e um valor $k$. Pergunta: existe um ciclo hamiltoniano em $G'$ com custo total **menor que $k$**?

A diferença principal é que $\text{HAMPATH}$ pede um **caminho aberto** de $s$ até $t$, enquanto $\text{TSP}$ pede um **ciclo fechado**. Para ligar $t$ de volta a $s$ sem aceitar ciclos "errados" que já existissem em $G$, adicionamos um vértice auxiliar $u$ entre $t$ e $s$.

### Construção de $(G', k)$ a partir de $(G, s, t)$

**Casos triviais:**
- Se $n = 1$ (então $s = t$): o caminho trivial de 1 vértice sempre existe. Retornamos uma instância fixa que dá "sim" no $\text{TSP}$ (ex.: dígrafo completo com 2 vértices, arestas de peso $1$ e $k = 3$, cujo ciclo tem custo $2 < 3$).
- Se $n \ge 2$ e $s = t$: não é possível começar e terminar no mesmo nó passando apenas uma vez por todos os vértices. Retornamos uma instância fixa que dá "não" no $\text{TSP}$ (ex.: dígrafo completo com 2 vértices, arestas de peso $1$ e $k = 1$, cujo ciclo tem custo $2 \not< 1$).

**Caso geral ($n \ge 2$ e $s \ne t$):**
Montamos um dígrafo completo ponderado $G' = (V', E', c)$ (sem laços) da seguinte forma:

1. **Vértices:** $V' = V \cup \{u\}$, onde $u$ é um novo vértice. Assim, $G'$ tem $n + 1$ vértices.
2. **Pesos das arestas ($1$ ou $2$):**
   - Entre dois vértices $x, y \in V$ ($x \ne y$):
     - peso **1** se a aresta $(x, y)$ existe em $G$;
     - peso **2** se $(x, y)$ não existe em $G$.
   - Ligadas ao vértice extra $u$:
     - peso **1** em $(t, u)$ e em $(u, s)$;
     - peso **2** em todas as outras arestas que entram em $u$ ou saem de $u$.
3. **Limite de custo:** definimos $k = n + 2$.

### Tempo polinomial
Os casos triviais levam tempo constante $O(1)$. No caso geral, $G'$ tem $n + 1$ vértices e $(n + 1)n$ arestas direcionadas. Percorrer todos os pares de vértices para colocar peso $1$ ou $2$ e definir $k = n + 2$ leva tempo $O(n^2)$, que é polinomial no tamanho da entrada.

### Correção da redução
Para o caso geral ($n \ge 2$ e $s \ne t$), mostramos que $(G, s, t) \in \text{HAMPATH} \iff (G', k) \in \text{TSP}$:

- **Ida ($\Rightarrow$):** Suponha que existe um caminho hamiltoniano em $G$ de $s$ até $t$:
  $$s = v_1 \to v_2 \to \dots \to v_n = t$$
  Esse caminho tem $n - 1$ arestas, todas pertencentes a $E$ (logo todas têm peso $1$ em $G'$). Se fecharmos o trajeto usando o vértice $u$:
  $$s = v_1 \to v_2 \to \dots \to v_n = t \to u \to s$$
  obtemos um ciclo hamiltoniano em $G'$ passando uma vez por cada um dos $n + 1$ vértices, com custo total:
  $$(n - 1) \cdot 1 + c(t, u) + c(u, s) = (n - 1) + 1 + 1 = n + 1 < n + 2 = k$$
  Portanto, $(G', k) \in \text{TSP}$.

- **Volta ($\Leftarrow$):** Suponha que existe um ciclo hamiltoniano $C$ em $G'$ com custo menor que $k = n + 2$.
  - Como $G'$ tem $n + 1$ vértices, $C$ usa exatamente $n + 1$ arestas.
  - Como todo peso é $1$ ou $2$, se $C$ usasse sequer uma aresta de peso $2$, o custo já seria pelo menos $n + 2$, violando $\text{custo}(C) < n + 2$. Logo, **todas as $n + 1$ arestas de $C$ têm peso $1$**.
  - Como $C$ precisa passar por $u$, e as únicas arestas de peso $1$ ligadas a $u$ são $(t, u)$ entrando e $(u, s)$ saindo, o ciclo obrigatoriamente faz o trecho $t \to u \to s$.
  - Removendo o vértice $u$ e as arestas $(t, u)$ e $(u, s)$ do ciclo $C$, sobra um caminho simples começando em $s$ e terminando em $t$ que passa uma única vez por todos os $n$ vértices de $V$.
  - Como todas as $n - 1$ arestas restantes têm peso $1$, pela construção todas existem em $E$.
  Portanto, $(G, s, t) \in \text{HAMPATH}$.

### Conclusão
Como $\text{HAMPATH} \le_p \text{TSP}$, $\text{HAMPATH}$ é NP-completo e $\text{TSP} \in \text{NP}$ (dado um ciclo candidato, basta conferir em tempo polinomial se ele visita todos os nós uma vez e tem soma dos pesos $< k$), concluímos que **$\text{TSP}$ é NP-completo**.
