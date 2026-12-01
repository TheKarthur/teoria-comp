import React from 'react';
import { formatarSimbolo } from '../parser/jffParser.js';
import { fitaParaTexto } from '../engine/simulator.js';

const RAIO_JANELA = 9; // mostra 19 células centradas no cabeçote

function lerCelula(fita, pos) {
  if (!fita) return '';
  if (fita instanceof Map) {
    return fita.get(pos) ?? '';
  }
  return fita[pos] ?? '';
}

export default function TapeView({ titulo, fita, cabecote }) {
  const celulas = [];
  for (let desloc = -RAIO_JANELA; desloc <= RAIO_JANELA; desloc += 1) {
    const pos = cabecote + desloc;
    const valor = lerCelula(fita, pos);
    celulas.push({
      pos,
      simbolo: formatarSimbolo(valor),
      ehBranco: valor === '',
      ehCabecote: desloc === 0,
    });
  }

  const resumo = fitaParaTexto(fita);

  return (
    <div className="tape-card">
      <div className="tape-header">
        <span className="tape-title">{titulo}</span>
        <span className="tape-meta">
          Cabeçote: <code>{cabecote}</code> · Conteúdo:{' '}
          <code>{resumo || 'ε (vazia)'}</code>
        </span>
      </div>

      <div className="tape-strip" role="region" aria-label={titulo}>
        {celulas.map((celula) => (
          <div
            key={celula.pos}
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
