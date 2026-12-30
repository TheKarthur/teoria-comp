# Teoria da Computação (INF05035 — UFRGS)

Trabalho final da disciplina de **Teoria da Computação (INF05035)** da Universidade Federal do Rio Grande do Sul (**UFRGS**), reunindo modelos formais no JFLAP, um simulador web de Máquina de Turing de 2 fitas e demonstrações formais.

## Estrutura do Repositório

- **`parte1/`** — Autômato Finito Determinístico (`AFD`) e Gramáticas Livres de Contexto (`GLC`) em formato JFLAP (`.jff`).
- **`parte2/`** — Máquinas de Turing (`MT`) em formato JFLAP (`.jff`).
- **`parte3/`** — **Simulador interativo de Máquina de Turing com 2 Fitas** desenvolvido em **React + Vite (JavaScript)**, com parser de arquivos `.jff` (JFLAP 7.1), visualização das fitas, tabela de transições, presets e testes automatizados.
- **`parte4/`** — Demonstrações formais (`parte4_demonstracoes.md` e `parte4_demonstracoes.pdf`).

## Como executar o Simulador (Parte 3)

```bash
cd parte3
npm install
npm run dev
```

Para executar os testes do simulador:

```bash
cd parte3
npm test
```

## Licença

Distribuído sob a licença MIT. Consulte [`LICENSE`](./LICENSE) para mais informações.
