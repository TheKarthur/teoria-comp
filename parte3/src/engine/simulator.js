/**
 * Simulador de Máquina de Turing com Duas Fitas.
 *
 * Cada fita é representada por um Map (posição inteira -> símbolo),
 * guardando apenas células não-brancas. Assim as fitas podem crescer
 * para a esquerda (índices negativos) e para a direita sem limite fixo.
 */

export const BRANCO = '';
export const LIMITE_PASSOS_PADRAO = 10000;

export class ErroNaoImplementado extends Error {
  constructor(nomeFuncao) {
    super(`A função "${nomeFuncao}" não foi implementada.`);
    this.name = 'ErroNaoImplementado';
  }
}

function moverCabecote(posicao, direcao) {
  if (direcao === 'R') return posicao + 1;
  if (direcao === 'L') return posicao - 1;
  return posicao; // 'S' mantém o cabeçote parado
}

/**
 * Monta a configuração inicial da simulação a partir das entradas nas fitas 1 e 2.
 */
export function criarConfiguracaoInicial(maquina, entrada1 = '', entrada2 = '') {
  const fita1 = new Map();
  for (let i = 0; i < entrada1.length; i += 1) {
    fita1.set(i, entrada1[i]);
  }

  const fita2 = new Map();
  for (let i = 0; i < entrada2.length; i += 1) {
    fita2.set(i, entrada2[i]);
  }

  const inicialEhFinal = maquina.estadosFinaisIds.includes(
    maquina.estadoInicialId
  );

  return {
    estadoAtual: maquina.estadoInicialId,
    fita1,
    fita2,
    cabecote1: 0,
    cabecote2: 0,
    passos: 0,
    status: inicialEhFinal ? 'aceito' : 'executando',
    ultimaTransicaoId: null,
  };
}

/**
 * Busca a transição correspondente ao estado atual e aos símbolos lidos nas 2 fitas.
 */
export function buscarTransicao(maquina, estadoAtual, simbolo1, simbolo2) {
  for (const tr of maquina.transicoes) {
    if (
      tr.origem === estadoAtual &&
      tr.ler1 === simbolo1 &&
      tr.ler2 === simbolo2
    ) {
      return tr;
    }
  }
  return null;
}

/**
 * Executa um único passo da Máquina de Turing e devolve a nova configuração.
 */
export function executarPasso(maquina, config) {
  if (config.status !== 'executando') {
    return config;
  }

  if (maquina.estadosFinaisIds.includes(config.estadoAtual)) {
    return { ...config, status: 'aceito' };
  }

  const simbolo1 = config.fita1.get(config.cabecote1) ?? BRANCO;
  const simbolo2 = config.fita2.get(config.cabecote2) ?? BRANCO;

  const tr = buscarTransicao(maquina, config.estadoAtual, simbolo1, simbolo2);
  if (!tr) {
    return {
      ...config,
      status: 'rejeitado',
      ultimaTransicaoId: null,
    };
  }

  const novaFita1 = new Map(config.fita1);
  if (tr.escrever1 === BRANCO) {
    novaFita1.delete(config.cabecote1);
  } else {
    novaFita1.set(config.cabecote1, tr.escrever1);
  }

  const novaFita2 = new Map(config.fita2);
  if (tr.escrever2 === BRANCO) {
    novaFita2.delete(config.cabecote2);
  } else {
    novaFita2.set(config.cabecote2, tr.escrever2);
  }

  const novoCabecote1 = moverCabecote(config.cabecote1, tr.mover1);
  const novoCabecote2 = moverCabecote(config.cabecote2, tr.mover2);
  const chegouNoFinal = maquina.estadosFinaisIds.includes(tr.destino);

  return {
    estadoAtual: tr.destino,
    fita1: novaFita1,
    fita2: novaFita2,
    cabecote1: novoCabecote1,
    cabecote2: novoCabecote2,
    passos: config.passos + 1,
    status: chegouNoFinal ? 'aceito' : 'executando',
    ultimaTransicaoId: tr.id,
  };
}

/**
 * Executa a máquina até aceitar, rejeitar ou atingir o limite de passos.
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
  if (!fita) return '';
  const entradas =
    fita instanceof Map
      ? [...fita.entries()]
      : Object.entries(fita).map(([k, v]) => [Number(k), v]);

  const posicoes = entradas
    .filter(([, simbolo]) => simbolo !== BRANCO && simbolo !== undefined)
    .map(([pos]) => pos);

  if (posicoes.length === 0) return '';

  const inicio = Math.min(...posicoes);
  const fim = Math.max(...posicoes);
  let texto = '';
  for (let i = inicio; i <= fim; i += 1) {
    const simb = fita instanceof Map ? fita.get(i) : fita[i];
    texto += simb === undefined || simb === BRANCO ? 'β' : simb;
  }
  return texto;
}
