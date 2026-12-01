import React from 'react';
import { formatarSimbolo } from '../parser/jffParser.js';

export default function TransitionTable({
  maquina,
  estadoAtual,
  ultimaTransicaoId,
}) {
  if (!maquina) return null;

  return (
    <section className="panel">
      <div className="panel-header">
        <h2>Tabela de Transições</h2>
        <span className="hint">
          Formato JFLAP: <code>lê, escreve ; movimento</code> em cada fita
        </span>
      </div>

      <div className="table-scroll">
        <table className="tr-table">
          <thead>
            <tr>
              <th>#</th>
              <th>Origem</th>
              <th>Destino</th>
              <th>Fita 1 (lê, escreve; mov)</th>
              <th>Fita 2 (lê, escreve; mov)</th>
            </tr>
          </thead>
          <tbody>
            {maquina.transicoes.map((tr) => {
              const foiUltima = tr.id === ultimaTransicaoId;
              const doEstadoAtual = tr.origem === estadoAtual;
              const nomeOrigem = maquina.estadoPorId[tr.origem]?.nome ?? tr.origem;
              const nomeDestino =
                maquina.estadoPorId[tr.destino]?.nome ?? tr.destino;

              return (
                <tr
                  key={tr.id}
                  className={`${foiUltima ? 'row-last' : ''} ${
                    doEstadoAtual ? 'row-current' : ''
                  }`}
                >
                  <td>{tr.id + 1}</td>
                  <td>
                    <code>{nomeOrigem}</code>
                  </td>
                  <td>
                    <code>{nomeDestino}</code>
                  </td>
                  <td>
                    <code>
                      {formatarSimbolo(tr.ler1)}, {formatarSimbolo(tr.escrever1)} ;{' '}
                      {tr.mover1}
                    </code>
                  </td>
                  <td>
                    <code>
                      {formatarSimbolo(tr.ler2)}, {formatarSimbolo(tr.escrever2)} ;{' '}
                      {tr.mover2}
                    </code>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </section>
  );
}
