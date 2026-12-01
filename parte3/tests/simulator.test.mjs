import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';

import { lerArquivoJff2Fitas } from '../src/parser/jffParser.js';
import {
  ErroNaoImplementado,
  executarSimulacao,
  fitaParaTexto,
} from '../src/engine/simulator.js';

const pastaExemplos = resolve(process.cwd(), 'examples');

function carregarExemplo(nomeArquivo) {
  const xml = readFileSync(resolve(pastaExemplos, nomeArquivo), 'utf-8');
  return lerArquivoJff2Fitas(xml);
}

describe('Leitor de arquivos .jff (2 fitas)', () => {
  it('carrega palindromo_2fitas.jff corretamente', () => {
    const m = carregarExemplo('palindromo_2fitas.jff');
    assert.equal(m.fitas, 2);
    assert.equal(m.estados.length, 4);
    assert.equal(m.estadoInicialId, '0');
    assert.deepEqual(m.estadosFinaisIds, ['3']);
    assert.equal(m.transicoes.length, 9);
  });

  it('carrega anbnan_2fitas.jff corretamente', () => {
    const m = carregarExemplo('anbnan_2fitas.jff');
    assert.equal(m.fitas, 2);
    assert.equal(m.estados.length, 5);
    assert.equal(m.estadoInicialId, '0');
    assert.deepEqual(m.estadosFinaisIds, ['4']);
    assert.equal(m.transicoes.length, 7);
  });

  it('carrega duplica_w_2fitas.jff corretamente', () => {
    const m = carregarExemplo('duplica_w_2fitas.jff');
    assert.equal(m.fitas, 2);
    assert.equal(m.estados.length, 4);
    assert.equal(m.estadoInicialId, '0');
    assert.deepEqual(m.estadosFinaisIds, ['3']);
    assert.equal(m.transicoes.length, 9);
  });

  it('rejeita arquivo .jff que não seja de 2 fitas', () => {
    const xml1Fita = `<?xml version="1.0"?><structure><type>turing</type><automaton><state id="0" name="q0"><initial/></state></automaton></structure>`;
    assert.throws(() => lerArquivoJff2Fitas(xml1Fita), /2 fitas/);
  });
});

function simuladorImplementado() {
  const m = carregarExemplo('anbnan_2fitas.jff');
  try {
    executarSimulacao(m, 'aba');
    return true;
  } catch (err) {
    if (err instanceof ErroNaoImplementado) return false;
    throw err;
  }
}

describe('Simulador de MT com 2 fitas (src/engine/simulator.js)', () => {
  const pronto = simuladorImplementado();
  const motivoSkip =
    !pronto &&
    'Implemente src/engine/simulator.js manualmente para ativar este teste';

  it('reconhece a^n b^n a^n (n > 0) em tempo linear', { skip: motivoSkip }, () => {
    const m = carregarExemplo('anbnan_2fitas.jff');
    for (const valida of ['aba', 'aabbaa', 'aaabbbaaa', 'aaaabbbbaaaa']) {
      const res = executarSimulacao(m, valida);
      assert.equal(res.status, 'aceito', `Esperava aceitar "${valida}"`);
    }
    for (const invalida of [
      '',
      'a',
      'b',
      'ab',
      'ba',
      'aabba',
      'aabbbaa',
      'aabbaaa',
      'abab',
    ]) {
      const res = executarSimulacao(m, invalida);
      assert.equal(res.status, 'rejeitado', `Esperava rejeitar "${invalida}"`);
    }
  });

  it('reconhece palíndromos sobre {a, b}', { skip: motivoSkip }, () => {
    const m = carregarExemplo('palindromo_2fitas.jff');
    for (const valida of ['', 'a', 'b', 'aa', 'aba', 'abba', 'aabaa', 'babab']) {
      const res = executarSimulacao(m, valida);
      assert.equal(res.status, 'aceito', `Esperava aceitar "${valida}"`);
    }
    for (const invalida of ['ab', 'ba', 'aab', 'abab', 'aabb', 'ababaab']) {
      const res = executarSimulacao(m, invalida);
      assert.equal(res.status, 'rejeitado', `Esperava rejeitar "${invalida}"`);
    }
  });

  it('computa o duplicador f(w) = ww na Fita 1', { skip: motivoSkip }, () => {
    const m = carregarExemplo('duplica_w_2fitas.jff');
    for (const w of ['', 'a', 'b', 'ab', 'aba', 'bbaa']) {
      const res = executarSimulacao(m, w);
      assert.equal(res.status, 'aceito', `Esperava aceitar "${w}"`);
      assert.equal(
        fitaParaTexto(res.fita1),
        w + w,
        `Saída incorreta na Fita 1 para "${w}"`
      );
    }
  });

  it('respeita limitePassos em caso de loop infinito', { skip: motivoSkip }, () => {
    const xmlLoop = `<?xml version="1.0" encoding="UTF-8"?>
      <structure>
        <type>turing</type>
        <tapes>2</tapes>
        <automaton>
          <state id="0" name="q0"><x>0</x><y>0</y><initial/></state>
          <transition>
            <from>0</from><to>0</to>
            <read tape="1"/><write tape="1"/><move tape="1">R</move>
            <read tape="2"/><write tape="2"/><move tape="2">S</move>
          </transition>
        </automaton>
      </structure>`;
    const maqLoop = lerArquivoJff2Fitas(xmlLoop);
    const res = executarSimulacao(maqLoop, '', '', 25);
    assert.equal(res.status, 'limite_atingido');
    assert.equal(res.passos, 25);
  });
});
