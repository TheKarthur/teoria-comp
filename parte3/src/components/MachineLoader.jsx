import React, { useRef } from 'react';

export default function MachineLoader({
  exemplos,
  nomeAtivo,
  maquina,
  erro,
  aoEscolherExemplo,
  aoCarregarArquivo,
}) {
  const inputArquivoRef = useRef(null);

  const aoSelecionarArquivo = (e) => {
    const arquivo = e.target.files?.[0];
    if (!arquivo) return;
    const leitor = new FileReader();
    leitor.onload = () => {
      aoCarregarArquivo(arquivo.name, String(leitor.result || ''));
    };
    leitor.readAsText(arquivo, 'UTF-8');
    e.target.value = '';
  };

  return (
    <section className="panel">
      <div className="loader-top">
        <div>
          <h2>Máquina de Turing (.jff — 2 fitas)</h2>
          <p className="hint">
            Carregue um arquivo <code>.jff</code> exportado pelo JFLAP ou escolha um dos exemplos abaixo.
          </p>
        </div>

        <div>
          <input
            ref={inputArquivoRef}
            type="file"
            accept=".jff,.xml"
            onChange={aoSelecionarArquivo}
            hidden
          />
          <button
            type="button"
            className="btn btn-primary"
            onClick={() => inputArquivoRef.current?.click()}
          >
            Abrir arquivo .jff
          </button>
        </div>
      </div>

      <div className="presets-row">
        {exemplos.map((exemplo) => (
          <button
            key={exemplo.id}
            type="button"
            className={`preset-chip ${nomeAtivo === exemplo.nome ? 'active' : ''}`}
            onClick={() => aoEscolherExemplo(exemplo)}
          >
            <strong>{exemplo.nome}</strong>
            <span>{exemplo.descricao}</span>
          </button>
        ))}
      </div>

      {erro && <div className="alert alert-error">{erro}</div>}

      {maquina && !erro && (
        <div className="machine-summary">
          <span>
            Máquina ativa: <strong>{nomeAtivo}</strong>
          </span>
          <span>
            Estados: <strong>{maquina.estados.length}</strong>
          </span>
          <span>
            Inicial:{' '}
            <strong>
              {maquina.estadoPorId[maquina.estadoInicialId]?.nome ??
                maquina.estadoInicialId}
            </strong>
          </span>
          <span>
            Finais:{' '}
            <strong>
              {maquina.estadosFinaisIds.length > 0
                ? maquina.estadosFinaisIds
                    .map((id) => maquina.estadoPorId[id]?.nome ?? id)
                    .join(', ')
                : 'nenhum'}
            </strong>
          </span>
          <span>
            Transições: <strong>{maquina.transicoes.length}</strong>
          </span>
        </div>
      )}
    </section>
  );
}
