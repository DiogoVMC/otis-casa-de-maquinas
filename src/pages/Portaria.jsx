import { useState } from 'react'
import { empresa } from '../dados/dadosIniciais.js'
import {
  tipos,
  acharElevador,
  acharPredio,
  acharTecnico,
  prioridadeDe,
  textoPrazo,
  chamadoAbertoDoElevador,
  horaDe,
} from '../dados/regras.js'
import Andamento from '../components/Andamento.jsx'
import Conversa from '../components/Conversa.jsx'
import LeitorQr from '../components/LeitorQr.jsx'
import './Portaria.css'

// Portaria (sem login): lê o QR, conta o que aconteceu e acompanha o atendimento.
// Etapas: ler → tipo → andar (só se tem gente presa) → acompanhar
function Portaria({ elevadorDoLink, dados, acoes, voltar }) {
  // Se veio pelo link do QR, já sabe o elevador
  let etapaInicial = 'ler'
  let chamadoInicial = ''
  if (elevadorDoLink) {
    etapaInicial = 'tipo'
    const jaAberto = chamadoAbertoDoElevador(elevadorDoLink, dados.ocorrencias)
    if (jaAberto) {
      etapaInicial = 'acompanhar'
      chamadoInicial = jaAberto.id
    }
  }

  const [codigoElevador, setCodigoElevador] = useState(elevadorDoLink)
  const [etapa, setEtapa] = useState(etapaInicial)
  const [chamadoId, setChamadoId] = useState(chamadoInicial)
  const [avisoDuplicado, setAvisoDuplicado] = useState(chamadoInicial !== '')

  // Se o elevador já tem chamado em andamento, mostra esse chamado em vez de abrir outro
  function aoLerQr(codigo) {
    setCodigoElevador(codigo)
    const jaAberto = chamadoAbertoDoElevador(codigo, dados.ocorrencias)
    if (jaAberto) {
      setChamadoId(jaAberto.id)
      setAvisoDuplicado(true)
      setEtapa('acompanhar')
    } else {
      setEtapa('tipo')
    }
  }

  function abrirChamado(tipo, andar) {
    const id = acoes.criarOcorrencia({
      elevador: codigoElevador,
      tipo: tipo,
      andar: andar,
      quemAbriu: 'Portaria',
      origem: 'QR do elevador (sem login)',
      descricao: andar ? 'Cabine parada no andar ' + (andar === 'T' ? 'térreo' : andar) + '.' : '',
    })
    setChamadoId(id)
    setAvisoDuplicado(false)
    setEtapa('acompanhar')
  }

  function escolherTipo(tipo) {
    if (tipo === 'preso') {
      setEtapa('andar')
    } else {
      abrirChamado(tipo, '')
    }
  }

  // ---------- Ler o QR ----------
  if (etapa === 'ler') {
    return (
      <div className="tela-celular">
        <div className="faixa-amarela"></div>
        <div className="tela-celular-corpo">
          <h1 className="titulo-h1-celular">Abrir chamado</h1>
          <p className="m-0">Leia o QR colado dentro ou na porta do elevador.</p>
          <LeitorQr aoLer={aoLerQr} textoBotao="Continuar" />
          <button type="button" className="botao-link" onClick={voltar}>← Voltar ao início</button>
        </div>
      </div>
    )
  }

  const elevador = acharElevador(codigoElevador)
  const predio = acharPredio(elevador.predioId)

  const andares = ['T']
  for (let i = 1; i <= elevador.andares; i++) {
    andares.push(String(i))
  }

  return (
    <div className="tela-celular">
      <div className="faixa-amarela"></div>

      <div className="portaria-elevador">
        <p className="texto-secundario m-0">Elevador</p>
        <p className="titulo-h1-celular">{elevador.nome} · {predio.nome}</p>
        <p className="codigo portaria-endereco m-0">{elevador.codigo} · {predio.endereco}</p>
      </div>

      {etapa === 'tipo' && (
        <div className="tela-celular-corpo portaria-tipos">
          <p className="portaria-pergunta">O que está acontecendo?</p>
          {tipos.map((tipo) => (
            <button
              key={tipo.id}
              type="button"
              className={tipo.id === 'preso' ? 'portaria-opcao urgente' : 'portaria-opcao'}
              onClick={() => escolherTipo(tipo.id)}
            >
              {tipo.textoPortaria}
            </button>
          ))}
          <button type="button" className="botao-link mt-auto" onClick={voltar}>← Voltar ao início</button>
        </div>
      )}

      {etapa === 'andar' && (
        <div className="tela-celular-corpo">
          <p className="portaria-pergunta">Em que andar a cabine parou?</p>
          <div className="portaria-andares">
            {andares.map((andar) => (
              <button key={andar} type="button" className="portaria-andar" onClick={() => abrirChamado('preso', andar)}>
                {andar}
              </button>
            ))}
          </div>
          <button type="button" className="portaria-nao-sei" onClick={() => abrirChamado('preso', '')}>
            Não sei o andar
          </button>
        </div>
      )}

      {etapa === 'acompanhar' && (
        <Acompanhamento
          ocorrencia={dados.ocorrencias.find((oc) => oc.id === chamadoId)}
          avisoDuplicado={avisoDuplicado}
          acoes={acoes}
          voltar={voltar}
        />
      )}
    </div>
  )
}

// O que a portaria vê depois de abrir o chamado. Atualiza sozinho.
function Acompanhamento({ ocorrencia, avisoDuplicado, acoes, voltar }) {
  if (!ocorrencia) {
    return (
      <div className="tela-celular-corpo">
        <p className="m-0">Chamado não encontrado.</p>
        <button type="button" className="botao-link" onClick={voltar}>← Voltar ao início</button>
      </div>
    )
  }

  const prioridade = prioridadeDe(ocorrencia)
  const tecnico = ocorrencia.tecnicoId ? acharTecnico(ocorrencia.tecnicoId).nome : ''

  const situacao = {
    aberta: 'A central recebeu o chamado e vai enviar um técnico.',
    enviado: 'A central já chamou um técnico.',
    recusa: 'A central está escolhendo o técnico.',
    acaminho: tecnico + ' está a caminho.',
    nolocal: tecnico + ' chegou e está atendendo.',
    devolvida: tecnico + ' está atendendo.',
    encerramento: 'O técnico terminou. A central está conferindo.',
    resolvida: 'Chamado resolvido. Obrigado por avisar.',
  }

  return (
    <div className="tela-celular-corpo">
      {avisoDuplicado && (
        <p className="caixa-alerta m-0">
          Este elevador já tem um chamado em andamento. Acompanhe por aqui em vez de abrir outro.
        </p>
      )}

      <div>
        <h1 className="titulo-h1-celular">{situacao[ocorrencia.status]}</h1>
        <p className="codigo portaria-protocolo m-0">
          Protocolo {ocorrencia.id} · aberto às {horaDe(ocorrencia.abertaEm)}
        </p>
      </div>

      <Andamento statusAtual={ocorrencia.status} />

      {ocorrencia.status !== 'resolvida' && (
        <p className={prioridade === 1 ? 'caixa-perigo m-0' : 'caixa-cinza m-0'}>
          Prazo para o técnico chegar: <strong>{textoPrazo(prioridade)}</strong>.
        </p>
      )}

      {ocorrencia.tipo === 'preso' && ocorrencia.status !== 'resolvida' && (
        <ul className="portaria-dicas m-0">
          <li>Fale com quem está na cabine pelo interfone.</li>
          <li>Não tente abrir a porta nem puxar ninguém.</li>
        </ul>
      )}

      <a href={'tel:' + empresa.telefoneSuporte.split(' ').join('')} className="btn btn-secundario btn-grande w-100">
        Ligar para o suporte · {empresa.telefoneSuporte}
      </a>

      <div>
        <h2 className="ocorrencia-subtitulo">O que já aconteceu</h2>
        <ul className="registro list-unstyled m-0">
          {ocorrencia.eventos.map((evento, posicao) => (
            <li key={posicao}>
              <span className="codigo registro-hora">{horaDe(evento.hora)}</span>
              <span>{evento.texto}</span>
            </li>
          ))}
        </ul>
      </div>

      <Conversa
        mensagens={ocorrencia.mensagens}
        papel="portaria"
        nome="Portaria"
        enviar={(papel, nome, texto) => acoes.enviarMensagem(ocorrencia.id, papel, nome, texto)}
        encerrada={ocorrencia.status === 'resolvida'}
      />

      <button type="button" className="botao-link" onClick={voltar}>← Voltar ao início</button>
    </div>
  )
}

export default Portaria
