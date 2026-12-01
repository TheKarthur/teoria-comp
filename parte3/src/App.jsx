import React, { useEffect, useMemo, useState } from 'react';
import { lerArquivoJff2Fitas, formatarSimbolo } from './parser/jffParser.js';
import {
  LIMITE_PASSOS_PADRAO,
  ErroNaoImplementado,
  criarConfiguracaoInicial,
  executarSimulacao,
  executarPasso,
} from './engine/simulator.js';
import { EXEMPLOS } from './examples/presets.js';
import MachineLoader from './components/MachineLoader.jsx';
import Controls from './components/Controls.jsx';
import TapeView from './components/TapeView.jsx';
import TransitionTable from './components/TransitionTable.jsx';

function criarFitaPrevia(texto) {
  const mapa = new Map();
  for (let i = 0; i < texto.length; i += 1) {
    mapa.set(i, texto[i]);
  }
  return mapa;
}

function formatarRegistroPasso(maquina, passo, transicaoId) {
  const tr = maquina.transicoes.find((t) => t.id === transicaoId);
  if (!tr) return null;
  const nomeOrigem = maquina.estadoPorId[tr.origem]?.nome ?? tr.origem;
  const nomeDestino = maquina.estadoPorId[tr.destino]?.nome ?? tr.destino;
  return {
    passo,
    texto: `${nomeOrigem} → ${nomeDestino} | F1: (${formatarSimbolo(
      tr.ler1
    )}, ${formatarSimbolo(tr.escrever1)}; ${tr.mover1}) | F2: (${formatarSimbolo(
      tr.ler2
    )}, ${formatarSimbolo(tr.escrever2)}; ${tr.mover2})`,
  };
}

function obterInfoStatus(status) {
  switch (status) {
    case 'aceito':
      return { texto: 'Aceito', classe: 'badge-success' };
    case 'rejeitado':
      return { texto: 'Rejeitado', classe: 'badge-danger' };
    case 'limite_atingido':
      return { texto: 'Limite de passos atingido', classe: 'badge-warning' };
    case 'nao_implementado':
      return { texto: 'Aguardando implementação', classe: 'badge-warning' };
    default:
      return { texto: 'Pronto / Executando', classe: 'badge-info' };
  }
}

export default function App() {
  const [nomeAtivo, setNomeAtivo] = useState(EXEMPLOS[0].nome);
  const [xmlMaquina, setXmlMaquina] = useState(EXEMPLOS[0].xml);
  const [entrada1, setEntrada1] = useState(EXEMPLOS[0].entradaPadrao);
  const [entrada2, setEntrada2] = useState('');
  const [limitePassos, setLimitePassos] = useState(LIMITE_PASSOS_PADRAO);
  const [velocidadeMs, setVelocidadeMs] = useState(250);

  const [config, setConfig] = useState(null);
  const [rodando, setRodando] = useState(false);
  const [avisoMotor, setAvisoMotor] = useState(null);
  const [historico, setHistorico] = useState([]);

  const { maquina, erroLeitura } = useMemo(() => {
    try {
      return { maquina: lerArquivoJff2Fitas(xmlMaquina), erroLeitura: null };
    } catch (err) {
      return { maquina: null, erroLeitura: err.message };
    }
  }, [xmlMaquina]);

  const inicializarSimulacao = (maqAlvo, ent1, ent2) => {
    setRodando(false);
    setHistorico([]);
    if (!maqAlvo) {
      setConfig(null);
      return;
    }
    try {
      const inicial = criarConfiguracaoInicial(maqAlvo, ent1, ent2);
      setConfig(inicial);
      setAvisoMotor(null);
    } catch (err) {
      if (err instanceof ErroNaoImplementado) {
        setAvisoMotor(err.message);
        setConfig({
          estadoAtual: maqAlvo.estadoInicialId,
          fita1: criarFitaPrevia(ent1),
          fita2: criarFitaPrevia(ent2),
          cabecote1: 0,
          cabecote2: 0,
          passos: 0,
          status: 'nao_implementado',
          ultimaTransicaoId: null,
        });
      } else {
        setAvisoMotor(err.message);
      }
    }
  };

  useEffect(() => {
    inicializarSimulacao(maquina, entrada1, entrada2);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [maquina]);

  const darUmPasso = () => {
    if (!maquina || !config) return false;
    if (config.passos >= limitePassos) {
      setConfig((anterior) => ({ ...anterior, status: 'limite_atingido' }));
      setRodando(false);
      return false;
    }
    try {
      const proxima = executarPasso(maquina, config);
      setAvisoMotor(null);
      setConfig(proxima);

      if (
        proxima.ultimaTransicaoId !== null &&
        proxima.ultimaTransicaoId !== undefined
      ) {
        const registro = formatarRegistroPasso(
          maquina,
          proxima.passos,
          proxima.ultimaTransicaoId
        );
        if (registro) {
          setHistorico((anterior) => [registro, ...anterior.slice(0, 199)]);
        }
      }

      if (proxima.status !== 'executando') {
        setRodando(false);
        return false;
      }
      return true;
    } catch (err) {
      setRodando(false);
      setAvisoMotor(err.message);
      return false;
    }
  };

  useEffect(() => {
    if (!rodando) return undefined;
    const temporizador = setTimeout(() => {
      darUmPasso();
    }, velocidadeMs);
    return () => clearTimeout(temporizador);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [rodando, config, velocidadeMs]);

  const aoEscolherExemplo = (exemplo) => {
    setNomeAtivo(exemplo.nome);
    setEntrada1(exemplo.entradaPadrao);
    setEntrada2('');
    setXmlMaquina(exemplo.xml);
    if (exemplo.xml === xmlMaquina && maquina) {
      inicializarSimulacao(maquina, exemplo.entradaPadrao, '');
    }
  };

  const aoCarregarArquivo = (nomeArquivo, conteudoXml) => {
    setNomeAtivo(nomeArquivo);
    setXmlMaquina(conteudoXml);
  };

  const aoExecutarTudo = () => {
    if (!maquina) return;
    setRodando(false);
    try {
      const resultado = executarSimulacao(
        maquina,
        entrada1,
        entrada2,
        limitePassos
      );
      setAvisoMotor(null);
      setConfig(resultado);

      const registros = (resultado.trilha ?? [])
        .slice(-200)
        .reverse()
        .map((item) =>
          formatarRegistroPasso(maquina, item.passo, item.transicaoId)
        )
        .filter(Boolean);
      setHistorico(registros);
    } catch (err) {
      setAvisoMotor(err.message);
    }
  };

  const nomeEstadoAtual =
    maquina && config
      ? maquina.estadoPorId[config.estadoAtual]?.nome ?? `q${config.estadoAtual}`
      : '—';

  const infoStatus = obterInfoStatus(config?.status ?? 'executando');

  return (
    <div className="app-shell">
      <header className="app-header">
        <div>
          <h1>Simulador de Máquina de Turing — 2 Fitas</h1>
          <p className="subtitle">
            INF05035 · Teoria da Computação (UFRGS) · Compatível com arquivos{' '}
            <code>.jff</code> do JFLAP 7.1
          </p>
        </div>

        <div className="status-summary">
          <div className="metric">
            <span className="metric-label">Estado atual</span>
            <strong className="metric-value">{nomeEstadoAtual}</strong>
          </div>
          <div className="metric">
            <span className="metric-label">Passos</span>
            <strong className="metric-value">{config?.passos ?? 0}</strong>
          </div>
          <span className={`badge ${infoStatus.classe}`}>{infoStatus.texto}</span>
        </div>
      </header>

      <main className="app-main">
        <MachineLoader
          exemplos={EXEMPLOS}
          nomeAtivo={nomeAtivo}
          maquina={maquina}
          erro={erroLeitura}
          aoEscolherExemplo={aoEscolherExemplo}
          aoCarregarArquivo={aoCarregarArquivo}
        />

        {avisoMotor && (
          <div className="alert alert-warning" role="status">
            <strong>Rotina principal pendente:</strong> {avisoMotor}{' '}
            <span>
              Abra <code>src/engine/simulator.js</code>, preencha as 4 funções
              manualmente e valide com <code>npm test</code>.
            </span>
          </div>
        )}

        <Controls
          entrada1={entrada1}
          setEntrada1={setEntrada1}
          entrada2={entrada2}
          setEntrada2={setEntrada2}
          limitePassos={limitePassos}
          setLimitePassos={setLimitePassos}
          velocidadeMs={velocidadeMs}
          setVelocidadeMs={setVelocidadeMs}
          rodando={rodando}
          desabilitado={!maquina}
          aoReiniciar={() => inicializarSimulacao(maquina, entrada1, entrada2)}
          aoDarPasso={darUmPasso}
          aoAlternarExecucao={() => setRodando((anterior) => !anterior)}
          aoExecutarTudo={aoExecutarTudo}
        />

        {config && (
          <section className="tapes-section">
            <TapeView
              titulo="Fita 1 (Entrada / Trabalho)"
              fita={config.fita1}
              cabecote={config.cabecote1}
            />
            <TapeView
              titulo="Fita 2 (Auxiliar)"
              fita={config.fita2}
              cabecote={config.cabecote2}
            />
          </section>
        )}

        <div className="bottom-grid">
          <TransitionTable
            maquina={maquina}
            estadoAtual={config?.estadoAtual}
            ultimaTransicaoId={config?.ultimaTransicaoId}
          />

          <section className="panel">
            <div className="panel-header">
              <h2>Histórico de Passos</h2>
              <span className="hint">últimos {historico.length}</span>
            </div>
            {historico.length === 0 ? (
              <p className="empty-hint">
                Clique em <strong>Próximo Passo</strong> ou{' '}
                <strong>Executar</strong> para acompanhar cada transição aplicada.
              </p>
            ) : (
              <ol className="history-list">
                {historico.map((item) => (
                  <li key={item.passo}>
                    <span className="history-step">#{item.passo}</span>
                    <span className="mono">{item.texto}</span>
                  </li>
                ))}
              </ol>
            )}
          </section>
        </div>
      </main>
    </div>
  );
}
