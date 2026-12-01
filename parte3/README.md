# Parte 3 — Simulador de Máquina de Turing com Duas Fitas (React + JS)

Projeto em **React + Vite (JavaScript)** para a **Parte 3** do trabalho de Teoria da Computação (INF05035 — UFRGS).

## Como executar

```powershell
cd c:\teoria\parte3
npm install
npm run dev
```

Depois abra no navegador o link exibido no terminal (normalmente `http://localhost:5173`).

## Como rodar os testes

```powershell
cd c:\teoria\parte3
npm test
```

## Estrutura do projeto

- `src/parser/jffParser.js` — Leitor de arquivos `.jff` (JFLAP 7.1) para MTs de 2 fitas (`lerArquivoJff2Fitas`).
- `src/engine/simulator.js` — Rotina principal do simulador (`criarConfiguracaoInicial`, `buscarTransicao`, `executarPasso`, `executarSimulacao`).
- `src/components/` e `src/App.jsx` — Interface React com as duas fitas, botões de controle (`Próximo Passo`, `Executar`, `Executar Tudo`, `Carregar / Reiniciar`), tabela de transições, histórico e importação de `.jff`.
- `examples/` — Três MTs de 2 fitas no formato JFLAP 7.1 (`anbnan_2fitas.jff`, `palindromo_2fitas.jff` e `duplica_w_2fitas.jff`).
- `tests/simulator.test.mjs` — Testes automatizados cobrindo o leitor `.jff` e o simulador.
