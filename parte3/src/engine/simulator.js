/**
 * Simulador de Máquina de Turing com Duas Fitas.
 *
 * Formatos das principais estruturas usadas no motor:
 *
 * - fita: Map<number, string> (guarda apenas células não-brancas)
 *     Ex.: entrada "aba" -> Map { 0 => 'a', 1 => 'b', 2 => 'a' }
 *     Posições ausentes representam o símbolo branco ('').
 *
 * - transicao:
 *     {
 *       id: 0,
 *       origem: '0',   destino: '1',
 *       ler1: 'a',     escrever1: 'a', mover1: 'R',   // 'L' | 'R' | 'S'
 *       ler2: '',      escrever2: 'a', mover2: 'R'
 *     }
 *
 * - maquina (gerada por lerArquivoJff2Fitas em jffParser.js):
 *     {
 *       fitas: 2,
 *       estadoInicialId: '0',
 *       estadosFinaisIds: ['4'],
 *       transicoes: [ transicao, ... ]
 *     }
 *
 * - config (estado instantâneo da simulação):
 *     {
 *       estadoAtual: '0',
 *       fita1: Map { ... },    cabecote1: 0,
 *       fita2: Map { ... },    cabecote2: 0,
 *       passos: 0,
 *       status: 'executando',  // 'executando' | 'aceito' | 'rejeitado' | 'limite_atingido'
 *       ultimaTransicaoId: null
 *     }
 */

export const BRANCO = '';
export const LIMITE_PASSOS_PADRAO = 10000;

// --- Operações básicas de fita e estado ---

function criarFita(texto) {
  const fita = new Map();
  for (let i = 0; i < texto.length; i += 1) {
    fita.set(i, texto[i]);
  }
  return fita;
}

function lerSimbolo(fita, posicao) {
  return fita.get(posicao) ?? BRANCO;
}

function escreverNaFita(fita, posicao, simbolo) {
  const novaFita = new Map(fita);
  if (simbolo === BRANCO) {
    novaFita.delete(posicao);
  } else {
    novaFita.set(posicao, simbolo);
  }
  return novaFita;
}

function moverCabecote(posicao, direcao) {
  if (direcao === 'R') return posicao + 1;
  if (direcao === 'L') return posicao - 1;
  return posicao; // 'S' mantém o cabeçote parado
}

function ehEstadoFinal(maquina, estadoId) {
  return maquina.estadosFinaisIds.includes(estadoId);
}

// --- Rotina principal do simulador ---

/**
 * Monta a configuração inicial da simulação a partir das entradas nas fitas 1 e 2.
 */
export function criarConfiguracaoInicial(maquina, entrada1 = '', entrada2 = '') {
  const estadoInicial = maquina.estadoInicialId;

  return {
    estadoAtual: estadoInicial,
    fita1: criarFita(entrada1),
    fita2: criarFita(entrada2),
    cabecote1: 0,
    cabecote2: 0,
    passos: 0,
    status: ehEstadoFinal(maquina, estadoInicial) ? 'aceito' : 'executando',
    ultimaTransicaoId: null,
  };
}

/**
 * Busca a transição que casa com o estado atual e os símbolos sob os 2 cabeçotes.
 */
export function buscarTransicao(maquina, estadoAtual, simbolo1, simbolo2) {
  return (
    maquina.transicoes.find(
      (tr) =>
        tr.origem === estadoAtual &&
        tr.ler1 === simbolo1 &&
        tr.ler2 === simbolo2
    ) ?? null
  );
}

/**
 * Executa um único passo da Máquina de Turing e devolve a nova configuração.
 */
export function executarPasso(maquina, config) {
  if (config.status !== 'executando') {
    return config;
  }

  if (ehEstadoFinal(maquina, config.estadoAtual)) {
    return { ...config, status: 'aceito' };
  }

  // 1. Lê o símbolo sob cada cabeçote
  const simbolo1 = lerSimbolo(config.fita1, config.cabecote1);
  const simbolo2 = lerSimbolo(config.fita2, config.cabecote2);

  // 2. Procura a transição aplicável; se não houver, rejeita
  const tr = buscarTransicao(maquina, config.estadoAtual, simbolo1, simbolo2);
  if (!tr) {
    return {
      ...config,
      status: 'rejeitado',
      ultimaTransicaoId: null,
    };
  }

  // 3. Aplica escrita nas duas fitas, move os cabeçotes e avança de estado
  const novaFita1 = escreverNaFita(config.fita1, config.cabecote1, tr.escrever1);
  const novaFita2 = escreverNaFita(config.fita2, config.cabecote2, tr.escrever2);
  const novoCabecote1 = moverCabecote(config.cabecote1, tr.mover1);
  const novoCabecote2 = moverCabecote(config.cabecote2, tr.mover2);

  return {
    estadoAtual: tr.destino,
    fita1: novaFita1,
    fita2: novaFita2,
    cabecote1: novoCabecote1,
    cabecote2: novoCabecote2,
    passos: config.passos + 1,
    status: ehEstadoFinal(maquina, tr.destino) ? 'aceito' : 'executando',
    ultimaTransicaoId: tr.id,
  };
}

/**
 * Executa a máquina passo a passo até aceitar, rejeitar ou atingir o limite de passos.
 */
export function executarSimulacao(
  maquina,
  entrada1 = '',
  entrada2 = '',
  limitePassos = LIMITE_PASSOS_PADRAO
) {
  let config = criarConfiguracaoInicial(maquina, entrada1, entrada2);
  const trilha = [];

  while (config.status === 'executando' && config.passos < limitePassos) {
    config = executarPasso(maquina, config);

    if (config.ultimaTransicaoId !== null) {
      trilha.push({
        passo: config.passos,
        transicaoId: config.ultimaTransicaoId,
      });
    }
  }

  if (config.status === 'executando') {
    return { ...config, status: 'limite_atingido', trilha };
  }

  return { ...config, trilha };
}

/**
 * Converte o conteúdo não-branco de uma fita para string (usado na interface e nos testes).
 */
export function fitaParaTexto(fita) {
  if (!fita || fita.size === 0) return '';

  const posicoes = [...fita.keys()];
  const inicio = Math.min(...posicoes);
  const fim = Math.max(...posicoes);

  let texto = '';
  for (let i = inicio; i <= fim; i += 1) {
    const simbolo = fita.get(i);
    texto += simbolo === undefined || simbolo === BRANCO ? 'β' : simbolo;
  }
  return texto;
}
