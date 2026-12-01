/**
 * Leitor (parser) de arquivos .jff (JFLAP 7.1) para Máquinas de Turing de 2 fitas.
 *
 * Aceita tanto <state> quanto <block> (formato usado pelo JFLAP em MTs multi-fita)
 * e funciona no navegador (DOMParser) e no Node.js (para os testes).
 */

export const BRANCO = '';

function decodificarEntidadesXml(texto) {
  return texto
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"')
    .replace(/&apos;/g, "'")
    .replace(/&amp;/g, '&');
}

function lerAtributos(textoAtributos) {
  const atributos = {};
  const regex = /(\w+)\s*=\s*"([^"]*)"/g;
  let match;
  while ((match = regex.exec(textoAtributos)) !== null) {
    atributos[match[1]] = decodificarEntidadesXml(match[2]);
  }
  return atributos;
}

function lerTagSimples(bloco, nomeTag) {
  const autoFechada = new RegExp(`<${nomeTag}\\s*/>`);
  if (autoFechada.test(bloco)) return '';
  const regex = new RegExp(`<${nomeTag}(?:\\s[^>]*)?>([\\s\\S]*?)</${nomeTag}>`);
  const match = bloco.match(regex);
  return match ? decodificarEntidadesXml(match[1].trim()) : null;
}

function lerTagFita(bloco, nomeTag, numeroFita) {
  const autoFechada = new RegExp(
    `<${nomeTag}\\s+[^>]*tape="${numeroFita}"[^>]*/>`
  );
  if (autoFechada.test(bloco)) return '';

  const tagCompleta = new RegExp(
    `<${nomeTag}\\s+[^>]*tape="${numeroFita}"[^>]*>([\\s\\S]*?)</${nomeTag}>`
  );
  const match = bloco.match(tagCompleta);
  return match ? decodificarEntidadesXml(match[1].trim()) : null;
}

function lerXmlSemDom(textoXml) {
  const limpo = textoXml.replace(/<!--[\s\S]*?-->/g, '');

  const tipo = lerTagSimples(limpo, 'type');
  if (tipo !== 'turing') {
    throw new Error(
      `Tipo de arquivo inválido: encontrado "${tipo ?? 'desconhecido'}", esperado "turing".`
    );
  }

  const fitasTexto = lerTagSimples(limpo, 'tapes');
  const fitas = fitasTexto ? Number(fitasTexto) : 1;
  if (fitas !== 2) {
    throw new Error(
      `Esta máquina tem ${fitas} fita(s). O simulador aceita apenas Máquinas de Turing de 2 fitas (<tapes>2</tapes>).`
    );
  }

  const estados = [];
  const regexEstado = /<(state|block)\s+([^>]+)>([\s\S]*?)<\/\1>/g;
  let matchEstado;
  while ((matchEstado = regexEstado.exec(limpo)) !== null) {
    const atributos = lerAtributos(matchEstado[2]);
    const corpo = matchEstado[3];
    const inicial = /<initial\s*\/>|<initial>\s*<\/initial>/.test(corpo);
    const final = /<final\s*\/>|<final>\s*<\/final>/.test(corpo);
    const x = Number(lerTagSimples(corpo, 'x') ?? 0);
    const y = Number(lerTagSimples(corpo, 'y') ?? 0);
    estados.push({
      id: String(atributos.id),
      nome: atributos.name || `q${atributos.id}`,
      inicial,
      final,
      x,
      y,
    });
  }

  const transicoes = [];
  const regexTransicao = /<transition>([\s\S]*?)<\/transition>/g;
  let matchTr;
  let indice = 0;
  while ((matchTr = regexTransicao.exec(limpo)) !== null) {
    const corpo = matchTr[1];
    const origem = lerTagSimples(corpo, 'from');
    const destino = lerTagSimples(corpo, 'to');
    const ler1 = lerTagFita(corpo, 'read', 1);
    const escrever1 = lerTagFita(corpo, 'write', 1);
    const mover1 = lerTagFita(corpo, 'move', 1);
    const ler2 = lerTagFita(corpo, 'read', 2);
    const escrever2 = lerTagFita(corpo, 'write', 2);
    const mover2 = lerTagFita(corpo, 'move', 2);

    if (
      origem === null ||
      destino === null ||
      ler1 === null ||
      escrever1 === null ||
      !mover1 ||
      ler2 === null ||
      escrever2 === null ||
      !mover2
    ) {
      throw new Error(
        `Transição #${indice + 1} incompleta: verifique as tags read/write/move para tape="1" e tape="2".`
      );
    }

    transicoes.push({
      id: indice++,
      origem: String(origem),
      destino: String(destino),
      ler1,
      escrever1,
      mover1,
      ler2,
      escrever2,
      mover2,
    });
  }

  return montarMaquina(estados, transicoes);
}

function lerXmlComDom(textoXml) {
  const parser = new DOMParser();
  const doc = parser.parseFromString(textoXml, 'application/xml');

  if (doc.querySelector('parsererror')) {
    throw new Error('XML malformado: não foi possível ler o arquivo .jff.');
  }

  const tipo = doc.querySelector('structure > type')?.textContent?.trim();
  if (tipo !== 'turing') {
    throw new Error(
      `Tipo de arquivo inválido: encontrado "${tipo ?? 'desconhecido'}", esperado "turing".`
    );
  }

  const fitasTexto = doc.querySelector('structure > tapes')?.textContent?.trim();
  const fitas = fitasTexto ? Number(fitasTexto) : 1;
  if (fitas !== 2) {
    throw new Error(
      `Esta máquina tem ${fitas} fita(s). O simulador aceita apenas Máquinas de Turing de 2 fitas (<tapes>2</tapes>).`
    );
  }

  const automato = doc.querySelector('structure > automaton');
  if (!automato) {
    throw new Error('Bloco <automaton> não encontrado no arquivo .jff.');
  }

  const nosEstado = [
    ...automato.querySelectorAll(':scope > state'),
    ...automato.querySelectorAll(':scope > block'),
  ];

  const estados = nosEstado.map((no) => ({
    id: String(no.getAttribute('id')),
    nome: no.getAttribute('name') || `q${no.getAttribute('id')}`,
    inicial: no.querySelector(':scope > initial') !== null,
    final: no.querySelector(':scope > final') !== null,
    x: Number(no.querySelector(':scope > x')?.textContent ?? 0),
    y: Number(no.querySelector(':scope > y')?.textContent ?? 0),
  }));

  const nosTransicao = [...automato.querySelectorAll(':scope > transition')];
  const transicoes = nosTransicao.map((no, indice) => {
    const origem = no.querySelector(':scope > from')?.textContent?.trim();
    const destino = no.querySelector(':scope > to')?.textContent?.trim();

    const lerCampoFita = (tag, numFita) => {
      const el = no.querySelector(`:scope > ${tag}[tape="${numFita}"]`);
      if (!el) return null;
      return (el.textContent ?? '').trim();
    };

    const ler1 = lerCampoFita('read', 1);
    const escrever1 = lerCampoFita('write', 1);
    const mover1 = lerCampoFita('move', 1);
    const ler2 = lerCampoFita('read', 2);
    const escrever2 = lerCampoFita('write', 2);
    const mover2 = lerCampoFita('move', 2);

    if (
      !origem ||
      !destino ||
      ler1 === null ||
      escrever1 === null ||
      !mover1 ||
      ler2 === null ||
      escrever2 === null ||
      !mover2
    ) {
      throw new Error(
        `Transição #${indice + 1} incompleta: verifique as tags read/write/move para tape="1" e tape="2".`
      );
    }

    return {
      id: indice,
      origem: String(origem),
      destino: String(destino),
      ler1,
      escrever1,
      mover1,
      ler2,
      escrever2,
      mover2,
    };
  });

  return montarMaquina(estados, transicoes);
}

function montarMaquina(estados, transicoes) {
  if (estados.length === 0) {
    throw new Error('Nenhum estado encontrado na Máquina de Turing.');
  }

  const iniciais = estados.filter((e) => e.inicial);
  if (iniciais.length !== 1) {
    throw new Error(
      `A máquina deve ter exatamente 1 estado inicial (encontrados: ${iniciais.length}).`
    );
  }

  const mapaEstados = new Map(estados.map((e) => [e.id, e]));

  for (const tr of transicoes) {
    if (!mapaEstados.has(tr.origem) || !mapaEstados.has(tr.destino)) {
      throw new Error(
        `Transição #${tr.id + 1} aponta para um estado inexistente (${tr.origem} -> ${tr.destino}).`
      );
    }
    for (const mov of [tr.mover1, tr.mover2]) {
      if (!['L', 'R', 'S'].includes(mov)) {
        throw new Error(
          `Movimento inválido "${mov}" na transição #${tr.id + 1}. Use L, R ou S.`
        );
      }
    }
  }

  return {
    fitas: 2,
    estados,
    estadoPorId: Object.fromEntries(estados.map((e) => [e.id, e])),
    estadoInicialId: iniciais[0].id,
    estadosFinaisIds: estados.filter((e) => e.final).map((e) => e.id),
    transicoes,
  };
}

/**
 * Lê o XML de um arquivo .jff de Máquina de Turing com 2 fitas.
 */
export function lerArquivoJff2Fitas(textoXml) {
  if (!textoXml || typeof textoXml !== 'string') {
    throw new Error('O arquivo .jff está vazio.');
  }
  if (typeof DOMParser !== 'undefined') {
    return lerXmlComDom(textoXml);
  }
  return lerXmlSemDom(textoXml);
}

/**
 * Formata um símbolo da fita para mostrar na tela (branco vira "β").
 */
export function formatarSimbolo(simbolo) {
  return simbolo === BRANCO || simbolo === null || simbolo === undefined
    ? 'β'
    : simbolo;
}
