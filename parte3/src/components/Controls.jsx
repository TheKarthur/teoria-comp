import React from 'react';

export default function Controls({
  entrada1,
  setEntrada1,
  entrada2,
  setEntrada2,
  limitePassos,
  setLimitePassos,
  velocidadeMs,
  setVelocidadeMs,
  rodando,
  desabilitado,
  aoReiniciar,
  aoDarPasso,
  aoAlternarExecucao,
  aoExecutarTudo,
}) {
  return (
    <section className="panel">
      <div className="inputs-row">
        <label className="field">
          <span>Entrada Fita 1</span>
          <input
            type="text"
            value={entrada1}
            onChange={(e) => setEntrada1(e.target.value)}
            placeholder="ex.: aabbaa"
          />
        </label>

        <label className="field">
          <span>Entrada Fita 2 (opcional)</span>
          <input
            type="text"
            value={entrada2}
            onChange={(e) => setEntrada2(e.target.value)}
            placeholder="(vazia por padrão)"
          />
        </label>

        <label className="field field-small">
          <span>Limite de passos</span>
          <input
            type="number"
            min={1}
            max={200000}
            value={limitePassos}
            onChange={(e) =>
              setLimitePassos(Math.max(1, Number(e.target.value) || 1))
            }
          />
        </label>

        <label className="field field-small">
          <span>Velocidade ({velocidadeMs} ms)</span>
          <input
            type="range"
            min={30}
            max={1000}
            step={10}
            value={velocidadeMs}
            onChange={(e) => setVelocidadeMs(Number(e.target.value))}
          />
        </label>
      </div>

      <div className="buttons-row">
        <button
          type="button"
          className="btn"
          onClick={aoReiniciar}
          disabled={desabilitado}
        >
          Carregar / Reiniciar
        </button>
        <button
          type="button"
          className="btn btn-primary"
          onClick={aoDarPasso}
          disabled={desabilitado || rodando}
        >
          Próximo Passo
        </button>
        <button
          type="button"
          className={`btn ${rodando ? 'btn-warn' : 'btn-success'}`}
          onClick={aoAlternarExecucao}
          disabled={desabilitado}
        >
          {rodando ? 'Pausar' : 'Executar'}
        </button>
        <button
          type="button"
          className="btn btn-accent"
          onClick={aoExecutarTudo}
          disabled={desabilitado || rodando}
        >
          Executar Tudo
        </button>
      </div>
    </section>
  );
}
