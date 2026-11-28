import { useState, useEffect } from 'react'
import Cabecalho from '../components/Cabecalho.jsx'
import Andamento from '../components/Andamento.jsx'
import Conversa from '../components/Conversa.jsx'
import JanelaRegistrarLigacao from '../components/JanelaRegistrarLigacao.jsx'
import { tecnicos } from '../dados/dadosIniciais.js'
import {
  status,
  acharTipo,
  acharElevador,
  acharPredio,
  acharTecnico,
  prioridadeDe,
  textoPrazo,
  textoMotivo,
  nomeDoLocal,
  tempoDesde,
  horaDe,
  contarOcorrenciasDoElevador,
  situacaoDoTecnico,
  ordenarFila,
} from '../dados/regras.js'
import './Despacho.css'

const grupos = [
  { titulo: 'Precisam de você', status: ['recusa', 'encerramento'] },
  { titulo: 'Esperando técnico', status: ['aberta'] },
  { titulo: 'Aguardando aceite', status: ['enviado'] },
  { titulo: 'Em atendimento', status: ['acaminho', 'nolocal', 'devolvida'] },
  { titulo: 'Resolvidos', status: ['resolvida'] },
]

function resumoDaLinha(oc) {
  const tipo = acharTipo(oc.tipo).texto
  const tecnico = oc.tecnicoId ? acharTecnico(oc.tecnicoId).nome.split(' ')[0] : ''
  const textos = {
    aberta: 'ninguém enviado',
    enviado: 'aguardando ' + tecnico + ' aceitar',
    recusa: tecnico + ' recusou, avalie',
    acaminho: tecnico + ' a caminho',
    nolocal: tecnico + ' no local',
    devolvida: 'relatório devolvido a ' + tecnico,
    encerramento: 'relatório para conferir',
    resolvida: 'resolvido',
  }
  return tipo + ', ' + textos[oc.status]
}

function Despacho({ usuario, tela, irPara, sair, dados, acoes }) {
  const [selecionadaId, setSelecionadaId] = useState('')
  const [verDetalhe, setVerDetalhe] = useState(false)
  const [filtro, setFiltro] = useState(0)
  const [busca, setBusca] = useState('')
  const [mostrarJanela, setMostrarJanela] = useState(false)
  const [agora, setAgora] = useState(() => Date.now())

  // Atualiza os tempos da fila a cada 30 segundos
  useEffect(() => {
    const intervalo = setInterval(() => setAgora(Date.now()), 30000)
    return () => clearInterval(intervalo)
  }, [])

  const ocorrencias = dados.ocorrencias
  const abertas = ocorrencias.filter((oc) => oc.status !== 'resolvida')
  const paraVoce = abertas.filter((oc) => oc.status === 'recusa' || oc.status === 'encerramento').length
  const semTecnico = abertas.filter((oc) => oc.status === 'aberta').length

  const textoBusca = busca.trim().toLowerCase()
  const filtradas = ocorrencias.filter((oc) => {
    const passaFiltro = filtro === 0 || prioridadeDe(oc) === filtro
    const textoDaOcorrencia = (oc.id + ' ' + nomeDoLocal(oc.elevador)).toLowerCase()
    return passaFiltro && (textoBusca === '' || textoDaOcorrencia.includes(textoBusca))
  })

  const selecionada = ocorrencias.find((oc) => oc.id === selecionadaId) || ordenarFila(abertas)[0]

  function selecionar(id) {
    setSelecionadaId(id)
    setVerDetalhe(true)
    window.scrollTo(0, 0)
  }

  function fecharJanela(idNova) {
    setMostrarJanela(false)
    if (idNova) {
      selecionar(idNova)
    }
  }

  return (
    <div className="despacho">
      <Cabecalho usuario={usuario} tela={tela} irPara={irPara} sair={sair} />

      <div className="despacho-resumo d-flex flex-wrap align-items-center">
        <p className="despacho-resumo-texto m-0">
          <strong>{abertas.length}</strong> {abertas.length === 1 ? 'chamado aberto' : 'chamados abertos'}
          {semTecnico > 0 && <>, <strong className="numero-p1">{semTecnico}</strong> esperando técnico</>}
          {paraVoce > 0 && <>, <strong className="numero-alerta">{paraVoce}</strong> para você decidir</>}
        </p>
        <button type="button" className="btn btn-principal despacho-btn-ligacao" onClick={() => setMostrarJanela(true)}>
          + Registrar ligação
        </button>
      </div>

      <div className={verDetalhe && selecionada ? 'despacho-colunas ver-detalhe' : 'despacho-colunas'}>
        <section aria-label="Fila de chamados" className="fila">
          <div className="fila-filtros d-flex flex-column gap-2">
            <label htmlFor="busca" className="visually-hidden">Buscar chamado</label>
            <input
              id="busca"
              type="search"
              className="form-control"
              placeholder="Buscar prédio, elevador ou nº"
              value={busca}
              onChange={(e) => setBusca(e.target.value)}
            />
            <div role="group" aria-label="Filtrar por prioridade" className="d-flex flex-wrap gap-2">
              {[0, 1, 2, 3, 4].map((numero) => (
                <button
                  key={numero}
                  type="button"
                  className={filtro === numero ? 'filtro ativo' : 'filtro'}
                  aria-pressed={filtro === numero}
                  onClick={() => setFiltro(numero)}
                >
                  {numero === 0 ? 'Todas' : 'P' + numero}
                </button>
              ))}
            </div>
          </div>

          {grupos.map((grupo) => {
            const itens = ordenarFila(filtradas.filter((oc) => grupo.status.includes(oc.status)))
            if (itens.length === 0) {
              return null
            }
            return (
              <div key={grupo.titulo}>
                <h2 className="fila-grupo-titulo">
                  {grupo.titulo} <span className="fila-grupo-numero">{itens.length}</span>
                </h2>

                {itens.map((oc) => {
                  const prioridade = prioridadeDe(oc)
                  const atrasado = oc.status === 'aberta' && prioridade === 1
                  return (
                    <button
                      key={oc.id}
                      type="button"
                      className={selecionada && oc.id === selecionada.id ? 'fila-item selecionada' : 'fila-item'}
                      onClick={() => selecionar(oc.id)}
                    >
                      <span className={'etiqueta-prioridade fila-item-p etiqueta-p' + prioridade}>P{prioridade}</span>
                      <span className="fila-item-local">{nomeDoLocal(oc.elevador)}</span>
                      <span className={atrasado ? 'fila-item-tempo atrasado' : 'fila-item-tempo'}>
                        {tempoDesde(oc.abertaEm, oc.fechadaEm || agora)}
                      </span>
                      <span className="fila-item-detalhe">{oc.id}: {resumoDaLinha(oc)}</span>
                      <span className="fila-item-seta" aria-hidden="true">›</span>
                    </button>
                  )
                })}
              </div>
            )
          })}

          {ocorrencias.length === 0 && (
            <p className="fila-vazia">
              Nenhum chamado ainda. Eles chegam pelo QR do elevador ou pelo botão <strong>Registrar ligação</strong>.
            </p>
          )}
          {ocorrencias.length > 0 && filtradas.length === 0 && <p className="fila-vazia">Nenhum chamado com esse filtro.</p>}
        </section>

        {selecionada ? (
          <DetalheDoChamado
            key={selecionada.id}
            oc={selecionada}
            dados={dados}
            usuario={usuario}
            acoes={acoes}
            voltar={() => setVerDetalhe(false)}
            continuarNesteChamado={() => setSelecionadaId(selecionada.id)}
          />
        ) : (
          <section className="ocorrencia ocorrencia-vazia">
            <p className="texto-secundario m-0">Quando chegar um chamado, ele aparece aqui.</p>
          </section>
        )}

        <aside aria-label="Técnicos" className="tecnicos">
          <h2 className="fila-grupo-titulo">Técnicos</h2>
          {tecnicos.map((tecnico) => {
            const situacao = situacaoDoTecnico(tecnico, dados)
            return (
              <div key={tecnico.id} className="tecnico-item">
                <span className="fw-semibold">{tecnico.nome}</span>
                <span className={'tecnico-status ' + situacao.classe}>{situacao.texto}</span>
              </div>
            )
          })}
        </aside>
      </div>

      {mostrarJanela && (
        <JanelaRegistrarLigacao criarOcorrencia={acoes.criarOcorrencia} ocorrencias={ocorrencias} fechar={fecharJanela} />
      )}
    </div>
  )
}

function DetalheDoChamado({ oc, dados, usuario, acoes, voltar, continuarNesteChamado }) {
  const [motivo, setMotivo] = useState('')
  const [erroMotivo, setErroMotivo] = useState('')
  const [motivoTroca, setMotivoTroca] = useState('')
  const [erroTroca, setErroTroca] = useState('')

  const elevador = acharElevador(oc.elevador)
  const predio = acharPredio(elevador.predioId)
  const tipo = acharTipo(oc.tipo)
  const prioridade = prioridadeDe(oc)
  const situacao = status[oc.status]
  const tecnico = oc.tecnicoId ? acharTecnico(oc.tecnicoId) : null
  const totalNoElevador = contarOcorrenciasDoElevador(oc.elevador, dados.ocorrencias)

  // Técnicos que podem receber o chamado agora
  const livres = tecnicos.filter((t) => situacaoDoTecnico(t, dados).livre)

  function devolver() {
    if (motivo.trim().length < 5) {
      setErroMotivo('Escreva o que falta no relatório.')
      return
    }
    acoes.devolver(oc.id, motivo.trim())
    setMotivo('')
    setErroMotivo('')
  }

  // Antes do aceite troca direto. Depois do aceite precisa de motivo.
  function trocar(novoId) {
    if (oc.status === 'acaminho' && motivoTroca.trim().length < 5) {
      setErroTroca('Ele já aceitou. Escreva o motivo da troca.')
      return
    }
    acoes.trocarTecnico(oc.id, oc.tecnicoId, novoId, motivoTroca.trim())
    setMotivoTroca('')
    setErroTroca('')
  }

  const podeTrocar = oc.status === 'enviado' || oc.status === 'acaminho'

  // Depois de encerrar, o chamado continua aberto na tela para ver o resultado
  function encerrar() {
    acoes.confirmarEncerramento(oc.id)
    continuarNesteChamado()
  }

  return (
    <section aria-label="Chamado selecionado" className="ocorrencia">
      <button type="button" className="botao-link so-celular align-self-start" onClick={voltar}>
        ← Voltar para a fila
      </button>

      <div className="ocorrencia-titulo d-flex flex-column">
        <div className="d-flex flex-wrap align-items-center gap-2">
          <span className={'etiqueta-prioridade etiqueta-p' + prioridade}>P{prioridade}</span>
          <span className="codigo">{oc.id}</span>
          <span className={'etiqueta-status ' + situacao.classe}>{situacao.texto}</span>
        </div>
        <h1 className="ocorrencia-h1">{tipo.texto}</h1>
        <p className="ocorrencia-local m-0">
          {nomeDoLocal(oc.elevador)}
          <br />
          {predio.endereco}
        </p>
      </div>

      <Andamento statusAtual={oc.status} />

      <div className={oc.status === 'resolvida' ? 'acao acao-concluida' : 'acao'}>
        {oc.status === 'aberta' && (
          <>
            <h2 className="acao-titulo">Quem vai atender?</h2>
            <p className="acao-texto m-0">Escolha um técnico disponível. Ele recebe o chamado no celular e precisa aceitar.</p>
            <ul className="escolha-tecnico list-unstyled m-0">
              {tecnicos.map((t) => {
                const situacaoTecnico = situacaoDoTecnico(t, dados)
                return (
                  <li key={t.id} className={situacaoTecnico.livre ? 'escolha-linha' : 'escolha-linha indisponivel'}>
                    <span className="escolha-nome">
                      <strong>{t.nome}</strong>
                      <span className="escolha-situacao">{situacaoTecnico.texto}</span>
                    </span>
                    {situacaoTecnico.livre && (
                      <button type="button" className="btn btn-principal escolha-btn" onClick={() => acoes.enviarTecnico(oc.id, t.id)}>
                        Enviar
                      </button>
                    )}
                  </li>
                )
              })}
            </ul>
            {livres.length === 0 && (
              <p className="caixa-alerta m-0">
                Nenhum técnico disponível agora. O técnico fica disponível quando entra no app e toca em{' '}
                <strong>Ficar disponível</strong>.
              </p>
            )}
          </>
        )}

        {oc.status === 'enviado' && (
          <>
            <h2 className="acao-titulo">Aguardando {tecnico.nome} aceitar</h2>
            <p className="acao-texto m-0">Ele já recebeu o chamado no celular. Quando aceitar, o status muda para "A caminho".</p>
          </>
        )}

        {oc.status === 'recusa' && (
          <>
            <h2 className="acao-titulo">{tecnico.nome} recusou o chamado</h2>
            <p className="acao-relato">{oc.motivoRecusa}</p>
            <p className="acao-texto m-0">O motivo é aceitável?</p>
            <div className="d-flex flex-wrap gap-2">
              <button type="button" className="btn btn-principal" onClick={() => acoes.aprovarRecusa(oc.id, oc.tecnicoId)}>
                Aceitar recusa e escolher outro
              </button>
              <button type="button" className="btn btn-neutro" onClick={() => acoes.manterTecnico(oc.id, oc.tecnicoId)}>
                Manter {tecnico.nome.split(' ')[0]} no chamado
              </button>
            </div>
          </>
        )}

        {oc.status === 'acaminho' && (
          <>
            <h2 className="acao-titulo">{tecnico.nome} está a caminho</h2>
            <p className="acao-texto m-0">
              Aceitou às {horaDe(oc.aceitaEm)}. A chegada é registrada sozinha quando ele ler o QR dentro da cabine.
            </p>
          </>
        )}

        {(oc.status === 'nolocal' || oc.status === 'devolvida') && (
          <>
            <h2 className="acao-titulo">{tecnico.nome} está no local</h2>
            <p className="acao-texto m-0">
              Chegou às {horaDe(oc.chegadaEm)} (leu o QR do {elevador.nome}). Aguarde o relatório.
              {oc.status === 'devolvida' && ' Você pediu: "' + oc.motivoDevolucao + '".'}
            </p>
          </>
        )}

        {oc.status === 'encerramento' && (
          <>
            <h2 className="acao-titulo">Confira o relatório de {tecnico.nome}</h2>
            <p className="acao-relato">{oc.relato}</p>
            <button type="button" className="btn btn-concluir align-self-start" onClick={encerrar}>
              Está certo, encerrar chamado
            </button>
            <div className="acao-devolver">
              <label htmlFor="motivo" className="form-label">Faltou alguma coisa? Devolva ao técnico:</label>
              <div className="d-flex flex-wrap gap-2">
                <input
                  id="motivo"
                  type="text"
                  className={erroMotivo ? 'form-control campo-com-erro devolver-campo' : 'form-control devolver-campo'}
                  placeholder="Ex.: informe a hora em que os passageiros saíram"
                  value={motivo}
                  onChange={(e) => setMotivo(e.target.value)}
                />
                <button type="button" className="btn btn-neutro" onClick={devolver}>Devolver</button>
              </div>
              {erroMotivo && <p className="erro-campo">{erroMotivo}</p>}
            </div>
          </>
        )}

        {oc.status === 'resolvida' && (
          <>
            <h2 className="acao-titulo">Chamado encerrado às {horaDe(oc.fechadaEm)}</h2>
            {oc.relato && <p className="acao-texto m-0">{oc.relato}</p>}
          </>
        )}

        {podeTrocar && (
          <div className="acao-devolver">
            <p className="fw-semibold mb-2">Trocar técnico</p>
            {livres.length === 0 ? (
              <p className="texto-secundario m-0">Nenhum outro técnico disponível para trocar.</p>
            ) : (
              <>
                {oc.status === 'acaminho' && (
                  <>
                    <label htmlFor="motivo-troca" className="form-label">Motivo (obrigatório depois do aceite)</label>
                    <input
                      id="motivo-troca"
                      type="text"
                      className={erroTroca ? 'form-control campo-com-erro mb-2' : 'form-control mb-2'}
                      value={motivoTroca}
                      onChange={(e) => setMotivoTroca(e.target.value)}
                    />
                  </>
                )}
                <div className="d-flex flex-wrap gap-2">
                  {livres.map((t) => (
                    <button key={t.id} type="button" className="btn btn-neutro" onClick={() => trocar(t.id)}>
                      Trocar por {t.nome}
                    </button>
                  ))}
                </div>
                {erroTroca && <p className="erro-campo m-0">{erroTroca}</p>}
              </>
            )}
          </div>
        )}
      </div>

      {totalNoElevador >= 3 && (
        <p className="caixa-alerta m-0">
          <strong>Este elevador teve {totalNoElevador} chamados em 30 dias.</strong> Vale marcar uma manutenção
          preventiva.
        </p>
      )}

      <Conversa
        mensagens={oc.mensagens}
        papel="central"
        nome={usuario.nome}
        enviar={(papel, nome, texto) => acoes.enviarMensagem(oc.id, papel, nome, texto)}
        encerrada={oc.status === 'resolvida'}
      />

      {oc.descricao && (
        <div>
          <h2 className="ocorrencia-subtitulo">O que foi relatado</h2>
          <p className="ocorrencia-texto m-0">{oc.descricao}</p>
        </div>
      )}

      <div>
        <h2 className="ocorrencia-subtitulo">Detalhes</h2>
        <dl className="ocorrencia-dados m-0">
          <dt>Quem abriu</dt>
          <dd>{oc.quemAbriu}</dd>
          <dt>Como chegou</dt>
          <dd>{oc.origem}</dd>
          <dt>Andar</dt>
          <dd>{oc.andar ? (oc.andar === 'T' ? 'Térreo' : oc.andar + 'º') : 'não informado'}</dd>
          <dt>Prioridade</dt>
          <dd>
            P{prioridade}, {textoMotivo(prioridade)}
            {predio.tipo === 'hospital' && ' (hospital sobe um nível)'}
          </dd>
          <dt>Prazo</dt>
          <dd>{textoPrazo(prioridade)}</dd>
          <dt>Técnico</dt>
          <dd>{tecnico ? tecnico.nome : 'ninguém ainda'}</dd>
        </dl>
      </div>

      <div>
        <h2 className="ocorrencia-subtitulo">Histórico</h2>
        <ul className="registro list-unstyled m-0">
          {oc.eventos.map((evento, posicao) => (
            <li key={posicao}>
              <span className="codigo registro-hora">{horaDe(evento.hora)}</span>
              <span>{evento.texto}</span>
            </li>
          ))}
        </ul>
      </div>
    </section>
  )
}

export default Despacho
