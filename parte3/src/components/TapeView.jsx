import React, { useEffect, useRef } from 'react';
import { formatarSimbolo } from '../parser/jffParser.js';
import { fitaParaTexto } from '../engine/simulator.js';

const MARGEM_BRANCOS = 12; // células em branco extras antes e depois do conteúdo
const RAIO_MAXIMO_CABECOTE = 1000; // proteção contra fitas muito extensas
const PASSO_SCROLL_PX = 290;

function lerCelula(fita, pos) {
  if (!fita) return '';
  if (fita instanceof Map) {
    return fita.get(pos) ?? '';
  }
  return fita[pos] ?? '';
}

function calcularLimitesFita(fita, cabecote) {
  let minPos = cabecote;
  let maxPos = cabecote;

  if (fita instanceof Map) {
    for (const pos of fita.keys()) {
      if (pos < minPos) minPos = pos;
      if (pos > maxPos) maxPos = pos;
    }
  } else if (fita && typeof fita === 'object') {
    for (const chave of Object.keys(fita)) {
      const pos = Number(chave);
      if (!Number.isNaN(pos)) {
        if (pos < minPos) minPos = pos;
        if (pos > maxPos) maxPos = pos;
      }
    }
  }

  let inicio = minPos - MARGEM_BRANCOS;
  let fim = maxPos + MARGEM_BRANCOS;

  if (fim - inicio > RAIO_MAXIMO_CABECOTE * 2) {
    inicio = Math.max(inicio, cabecote - RAIO_MAXIMO_CABECOTE);
    fim = Math.min(fim, cabecote + RAIO_MAXIMO_CABECOTE);
  }

  return { inicio, fim };
}

export default function TapeView({ titulo, fita, cabecote }) {
  const stripRef = useRef(null);
  const cabecoteRef = useRef(null);

  const { inicio, fim } = calcularLimitesFita(fita, cabecote);
  const celulas = [];
  for (let pos = inicio; pos <= fim; pos += 1) {
    const valor = lerCelula(fita, pos);
    celulas.push({
      pos,
      simbolo: formatarSimbolo(valor),
      ehBranco: valor === '',
      ehCabecote: pos === cabecote,
    });
  }

  const centralizarCabecote = (comportamento = 'auto') => {
    const container = stripRef.current;
    const celulaCabecote = cabecoteRef.current;
    if (!container || !celulaCabecote) return;

    const destino =
      celulaCabecote.offsetLeft -
      container.clientWidth / 2 +
      celulaCabecote.offsetWidth / 2;

    container.scrollTo({
      left: Math.max(0, destino),
      behavior: comportamento,
    });
  };

  useEffect(() => {
    centralizarCabecote('auto');
  }, [cabecote, fita]);

  const rolarFita = (deslocamento) => {
    const container = stripRef.current;
    if (!container) return;
    container.scrollBy({
      left: deslocamento,
      behavior: 'smooth',
    });
  };

  const resumo = fitaParaTexto(fita);

  return (
    <div className="tape-card">
      <div className="tape-header">
        <div className="tape-header-info">
          <span className="tape-title">{titulo}</span>
          <span className="tape-meta">
            Cabeçote: <code>{cabecote}</code> · Conteúdo:{' '}
            <code>{resumo || 'ε (vazia)'}</code>
          </span>
        </div>

        <div className="tape-controls" aria-label={`Navegação da ${titulo}`}>
          <button
            type="button"
            className="tape-nav-btn"
            onClick={() => rolarFita(-PASSO_SCROLL_PX)}
            title="Rolar fita para a esquerda"
            aria-label="Rolar fita para a esquerda"
          >
            ◀
          </button>
          <button
            type="button"
            className="tape-nav-btn"
            onClick={() => centralizarCabecote('smooth')}
            title="Centralizar no cabeçote"
          >
            Centralizar
          </button>
          <button
            type="button"
            className="tape-nav-btn"
            onClick={() => rolarFita(PASSO_SCROLL_PX)}
            title="Rolar fita para a direita"
            aria-label="Rolar fita para a direita"
          >
            ▶
          </button>
        </div>
      </div>

      <div
        ref={stripRef}
        className="tape-strip"
        role="region"
        aria-label={titulo}
        tabIndex={0}
      >
        {celulas.map((celula) => (
          <div
            key={celula.pos}
            ref={celula.ehCabecote ? cabecoteRef : null}
            className={`tape-cell ${celula.ehCabecote ? 'tape-cell-head' : ''} ${
              celula.ehBranco ? 'tape-cell-blank' : ''
            }`}
          >
            <span className="cell-index">{celula.pos}</span>
            <span className="cell-value">{celula.simbolo}</span>
            {celula.ehCabecote && <span className="head-arrow">▲</span>}
          </div>
        ))}
      </div>
    </div>
  );
}
