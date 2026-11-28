import { useState } from 'react'
import {
  status,
  acharTipo,
  acharElevador,
  acharPredio,
  prioridadeDe,
  textoPrazo,
  ocorrenciaDoTecnico,
  contarOcorrenciasDoElevador,
  nomeDoLocal,
  horaDe,
} from '../dados/regras.js'
import Andamento from '../components/Andamento.jsx'
import Conversa from '../components/Conversa.jsx'
import LeitorQr from '../components/LeitorQr.jsx'
import './Tecnico.css'

// Celular do técnico. A tela muda conforme o status do chamado dele.
function Tecnico({ usuario, dados, acoes, sair }) {
  const [lendoQr, setLendoQr] = useState(false)
  const [qrErrado, setQrErrado] = useState('')
  const [recusando, setRecusando] = useState(false)
  const [motivoRecusa, setMotivoRecusa] = useState('')
  const [erroRecusa, setErroRecusa] = useState('')
  const [relato, setRelato] = useState('')
  const [liberado, setLiberado] = useState(false)
  const [erroRelato, setErroRelato] = useState('')

  const tecnicoId = usuario.tecnicoId
  const ocorrencia = ocorrenciaDoTecnico(tecnicoId, dados.ocorrencias)
  const disponivel = dados.tecnicosDisponiveis.includes(tecnicoId)

  const encerradas = dados.ocorrencias.filter((oc) => oc.tecnicoId === tecnicoId && oc.status === 'resolvida')
  const ultimaEncerrada = encerradas.sort((a, b) => b.fechadaEm - a.fechadaEm)[0]

  const barra = (
    <div className="tecnico-barra d-flex justify-content-between align-items-center">
      <span>{usuario.nome} (técnico)</span>
      <button type="button" className="botao-link" onClick={sair}>Sair</button>
    </div>
  )

  // ---------- Sem chamado: tela de espera com Ficar disponível / Pausar ----------
  if (!ocorrencia) {
    return (
      <div className="tela-celular">
        <div className="faixa-amarela"></div>
        {barra}
        <div className="tela-celular-corpo">
          <h1 className="titulo-h1-celular">Nenhum chamado agora</h1>

          {ultimaEncerrada && (
            <p className="caixa-sucesso tecnico-mensagem m-0">
              A central encerrou o <span className="codigo">{ultimaEncerrada.id}</span> às{' '}
              {horaDe(ultimaEncerrada.fechadaEm)}.
            </p>
          )}

          <div className={disponivel ? 'tecnico-disponivel ligado' : 'tecnico-disponivel'}>
            {disponivel ? (
              <>
                <strong>Você está disponível.</strong>
                <span className="tecnico-mensagem">Quando a central enviar um chamado, ele aparece aqui.</span>
                <button type="button" className="btn btn-neutro btn-celular w-100" onClick={() => acoes.mudarDisponibilidade(tecnicoId, false)}>
                  Pausar
                </button>
              </>
            ) : (
              <>
                <strong>Você está indisponível.</strong>
                <span className="tecnico-mensagem">A central só consegue te enviar chamados depois que você ficar disponível.</span>
                <button type="button" className="btn btn-principal btn-celular w-100" onClick={() => acoes.mudarDisponibilidade(tecnicoId, true)}>
                  Ficar disponível
                </button>
              </>
            )}
          </div>
        </div>
      </div>
    )
  }

  // ---------- Com chamado ----------
  const elevador = acharElevador(ocorrencia.elevador)
  const predio = acharPredio(elevador.predioId)
  const tipo = acharTipo(ocorrencia.tipo)
  const prioridade = prioridadeDe(ocorrencia)
  const situacao = status[ocorrencia.status]
  const totalNoElevador = contarOcorrenciasDoElevador(ocorrencia.elevador, dados.ocorrencias)
  const mapa = 'https://www.google.com/maps/search/?api=1&query=' + encodeURIComponent(predio.endereco)

  function recusar(evento) {
    evento.preventDefault()
    if (motivoRecusa.trim().length < 5) {
      setErroRecusa('Escreva o motivo da recusa.')
      return
    }
    acoes.recusar(ocorrencia.id, tecnicoId, motivoRecusa.trim(), ocorrencia.recusas)
    setRecusando(false)
    setMotivoRecusa('')
    setErroRecusa('')
  }

  // Só registra a chegada se o QR for do elevador do chamado
  function lerQr(codigoLido) {
    setLendoQr(false)
    if (codigoLido === ocorrencia.elevador) {
      setQrErrado('')
      acoes.informarChegada(ocorrencia.id)
    } else {
      setQrErrado(codigoLido)
    }
  }

  function enviarRelatorio(evento) {
    evento.preventDefault()
    if (relato.trim().length < 10) {
      setErroRelato('Conte o que foi feito (pelo menos 10 letras).')
      return
    }
    acoes.enviarRelatorio(ocorrencia.id, relato.trim(), liberado)
    setErroRelato('')
    setRelato('')
    setLiberado(false)
  }

  const dadosDoChamado = (
    <dl className="tecnico-dados m-0">
      <dt>Endereço</dt>
      <dd>{predio.endereco}</dd>
      <dt>Onde parou</dt>
      <dd className="fw-semibold">
        {ocorrencia.andar ? (ocorrencia.andar === 'T' ? 'Térreo' : 'Andar ' + ocorrencia.andar) : 'Não informado'}
      </dd>
      <dt>Prazo</dt>
      <dd>{textoPrazo(prioridade)}</dd>
      <dt>Quem abriu</dt>
      <dd>{ocorrencia.quemAbriu}</dd>
      <dt>Histórico</dt>
      <dd>{totalNoElevador === 1 ? '1º chamado deste elevador em 30 dias' : totalNoElevador + ' chamados deste elevador em 30 dias'}</dd>
    </dl>
  )

  return (
    <div className="tela-celular">
      <div className="faixa-amarela"></div>
      {barra}

      <div className="tecnico-chamado">
        <div className="d-flex align-items-center gap-2">
          <span className={'etiqueta-prioridade etiqueta-p' + prioridade}>P{prioridade}</span>
          <span className="codigo">{ocorrencia.id}</span>
          <span className={'etiqueta-status tecnico-status ms-auto ' + situacao.classe}>{situacao.texto}</span>
        </div>
        <p className="titulo-h1-celular">{tipo.texto}</p>
        <p className="m-0">{nomeDoLocal(ocorrencia.elevador)}</p>
      </div>

      <div className="tecnico-andamento">
        <Andamento statusAtual={ocorrencia.status} />
      </div>

      <div className="tela-celular-corpo">
        {/* ---------- Chamado novo: aceitar ou recusar ---------- */}
        {ocorrencia.status === 'enviado' && (
          <>
            <p className="caixa-alerta tecnico-mensagem m-0">
              <strong>A central te enviou este chamado.</strong> Aceite para ir até o local.
            </p>
            {dadosDoChamado}
            {ocorrencia.descricao && <p className="caixa-cinza tecnico-mensagem m-0">{ocorrencia.descricao}</p>}

            {recusando ? (
              <form className="d-flex flex-column gap-2" onSubmit={recusar} noValidate>
                <label htmlFor="motivo-recusa" className="form-label m-0">Por que você não pode atender?</label>
                <textarea
                  id="motivo-recusa"
                  rows="3"
                  className={erroRecusa ? 'form-control campo-com-erro' : 'form-control'}
                  value={motivoRecusa}
                  onChange={(e) => setMotivoRecusa(e.target.value)}
                ></textarea>
                {erroRecusa && <p className="erro-campo m-0" role="alert">{erroRecusa}</p>}
                <button type="submit" className="btn btn-principal btn-celular w-100">Enviar recusa para a central</button>
                <button type="button" className="botao-link" onClick={() => setRecusando(false)}>Cancelar</button>
              </form>
            ) : (
              <div className="d-flex flex-column gap-2">
                <button type="button" className="btn btn-principal btn-celular w-100" onClick={() => acoes.aceitar(ocorrencia.id, tecnicoId)}>
                  Aceitar chamado
                </button>
                <button type="button" className="btn btn-neutro btn-celular w-100" onClick={() => setRecusando(true)}>
                  Recusar
                </button>
              </div>
            )}
          </>
        )}

        {/* ---------- Recusou: esperando a central decidir ---------- */}
        {ocorrencia.status === 'recusa' && (
          <>
            <p className="caixa-alerta tecnico-mensagem m-0">
              Recusa enviada. <strong>Aguardando a central decidir.</strong> Esta tela muda sozinha.
            </p>
            <p className="caixa-cinza tecnico-mensagem m-0">Seu motivo: {ocorrencia.motivoRecusa}</p>
          </>
        )}

        {/* ---------- A caminho: ler o QR ao chegar ---------- */}
        {ocorrencia.status === 'acaminho' && lendoQr && (
          <>
            <LeitorQr aoLer={lerQr} textoBotao="Registrar chegada" />
            <button type="button" className="botao-link" onClick={() => setLendoQr(false)}>Cancelar</button>
          </>
        )}

        {ocorrencia.status === 'acaminho' && !lendoQr && (
          <>
            {ocorrencia.mantidoPelaCentral && (
              <p className="caixa-alerta tecnico-mensagem m-0">
                <strong>A central manteve você neste chamado.</strong> Veja a conversa abaixo.
              </p>
            )}
            {qrErrado && (
              <p className="caixa-perigo tecnico-mensagem m-0" role="alert">
                <strong>Esse QR é do {nomeDoLocal(qrErrado)}.</strong> Seu chamado é no {elevador.nome} do{' '}
                {predio.nome}. A chegada não foi registrada.
              </p>
            )}
            {dadosDoChamado}
            {ocorrencia.descricao && <p className="caixa-cinza tecnico-mensagem m-0">{ocorrencia.descricao}</p>}

            <a href={mapa} target="_blank" rel="noreferrer" className="btn btn-secundario btn-grande w-100">
              Abrir rota no mapa
            </a>

            <button type="button" className="btn btn-principal btn-celular w-100" onClick={() => setLendoQr(true)}>
              Cheguei: ler o QR da cabine
            </button>
            <p className="texto-secundario text-center m-0">
              A chegada só é registrada com o QR de dentro do elevador certo.
            </p>
          </>
        )}

        {/* ---------- No local: relatório ---------- */}
        {(ocorrencia.status === 'nolocal' || ocorrencia.status === 'devolvida') && (
          <form className="d-flex flex-column gap-3" onSubmit={enviarRelatorio} noValidate>
            {ocorrencia.status === 'devolvida' ? (
              <p className="caixa-perigo tecnico-mensagem m-0">
                <strong>A central devolveu:</strong> "{ocorrencia.motivoDevolucao}"
              </p>
            ) : (
              <p className="caixa-sucesso tecnico-mensagem m-0">Chegada registrada às {horaDe(ocorrencia.chegadaEm)}.</p>
            )}

            <div>
              <label htmlFor="relato" className="form-label">O que foi feito</label>
              <textarea
                id="relato"
                rows="5"
                className={erroRelato ? 'form-control campo-com-erro' : 'form-control'}
                placeholder="Ex.: passageiros liberados, ajustei o nivelamento da cabine"
                value={relato}
                onChange={(e) => setRelato(e.target.value)}
              ></textarea>
              {erroRelato && <p className="erro-campo" role="alert">{erroRelato}</p>}
            </div>

            <div className="form-check d-flex align-items-center gap-2">
              <input
                id="liberado"
                type="checkbox"
                className="form-check-input"
                checked={liberado}
                onChange={(e) => setLiberado(e.target.checked)}
              />
              <label htmlFor="liberado" className="form-check-label">Elevador liberado para uso</label>
            </div>

            <button type="submit" className="btn btn-principal btn-celular w-100">Enviar para a central</button>
          </form>
        )}

        {/* ---------- Relatório enviado ---------- */}
        {ocorrencia.status === 'encerramento' && (
          <>
            <p className="caixa-alerta tecnico-mensagem m-0">
              Relatório enviado. <strong>Aguardando a central conferir e encerrar.</strong>
            </p>
            <p className="caixa-cinza tecnico-mensagem m-0">{ocorrencia.relato}</p>
          </>
        )}

        <Conversa
          mensagens={ocorrencia.mensagens}
          papel="tecnico"
          nome={usuario.nome}
          enviar={(papel, nome, texto) => acoes.enviarMensagem(ocorrencia.id, papel, nome, texto)}
          encerrada={false}
        />
      </div>
    </div>
  )
}

export default Tecnico
