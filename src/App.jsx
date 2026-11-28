import { useState, useEffect } from 'react'
import Inicio from './pages/Inicio.jsx'
import Login from './pages/Login.jsx'
import Despacho from './pages/Despacho.jsx'
import Indicadores from './pages/Indicadores.jsx'
import Etiquetas from './pages/Etiquetas.jsx'
import Portaria from './pages/Portaria.jsx'
import Tecnico from './pages/Tecnico.jsx'
import { carregarDados, salvarDados, restaurarDados, chaveDosDados } from './dados/armazenamento.js'
import { usuarios } from './dados/dadosIniciais.js'
import { acharTecnico, codigoDoQr } from './dados/regras.js'

// Se a pessoa abriu o link de um QR (?elevador=EL-0418), já começa na portaria
const parametros = new URLSearchParams(window.location.search)
const elevadorDoLink = codigoDoQr(parametros.get('elevador') || '')

// Login de cada aba. O sessionStorage é separado por aba e não some ao atualizar a página,
// então uma aba pode ficar na central e outra no técnico.
const CHAVE_SESSAO = 'casa-de-maquinas-sessao'
const sessaoSalva = JSON.parse(sessionStorage.getItem(CHAVE_SESSAO) || '{}')
const usuarioSalvo = usuarios.find((u) => u.id === sessaoSalva.usuarioId) || null

let telaInicial = 'inicio'
if (usuarioSalvo) {
  telaInicial = sessaoSalva.tela
}
if (elevadorDoLink) {
  telaInicial = 'portaria'
}

function App() {
  const [dados, setDados] = useState(carregarDados)
  const [usuario, setUsuario] = useState(usuarioSalvo)
  const [tela, setTela] = useState(telaInicial)
  const [elevadorDaPortaria, setElevadorDaPortaria] = useState(elevadorDoLink)

  useEffect(() => {
    salvarDados(dados)
  }, [dados])

  useEffect(() => {
    if (usuario) {
      sessionStorage.setItem(CHAVE_SESSAO, JSON.stringify({ usuarioId: usuario.id, tela: tela }))
    } else {
      sessionStorage.removeItem(CHAVE_SESSAO)
    }
  }, [usuario, tela])

  // Quando outra aba muda os dados (central numa aba, técnico na outra), esta aba atualiza
  useEffect(() => {
    function quandoOutraAbaMudar(evento) {
      if (evento.key === chaveDosDados && evento.newValue) {
        setDados(JSON.parse(evento.newValue))
      }
    }
    window.addEventListener('storage', quandoOutraAbaMudar)
    return () => window.removeEventListener('storage', quandoOutraAbaMudar)
  }, [])

  // Muda uma ocorrência e guarda o que aconteceu no histórico
  function atualizarOcorrencia(id, mudancas, textoDoEvento) {
    setDados((atual) => ({
      ...atual,
      ocorrencias: atual.ocorrencias.map((oc) =>
        oc.id === id
          ? { ...oc, ...mudancas, eventos: [...oc.eventos, { hora: Date.now(), texto: textoDoEvento }] }
          : oc,
      ),
    }))
  }

  function criarOcorrencia(novos) {
    const id = 'OC-' + String(dados.proximoNumero).padStart(4, '0')
    const agora = Date.now()
    const ocorrencia = {
      id: id,
      elevador: novos.elevador,
      tipo: novos.tipo,
      andar: novos.andar,
      status: 'aberta',
      tecnicoId: null,
      quemAbriu: novos.quemAbriu,
      origem: novos.origem,
      descricao: novos.descricao,
      relato: '',
      motivoDevolucao: '',
      motivoRecusa: '',
      mantidoPelaCentral: false,
      recusas: 0,
      abertaEm: agora,
      aceitaEm: null,
      chegadaEm: null,
      fechadaEm: null,
      eventos: [{ hora: agora, texto: 'Chamado aberto. Origem: ' + novos.origem }],
      mensagens: [],
    }
    setDados((atual) => ({
      ...atual,
      proximoNumero: atual.proximoNumero + 1,
      ocorrencias: [ocorrencia, ...atual.ocorrencias],
    }))
    return id
  }

  function nomeDoTecnico(id) {
    return acharTecnico(id).nome
  }

  const acoes = {
    criarOcorrencia: criarOcorrencia,

    enviarTecnico: (id, tecnicoId) =>
      atualizarOcorrencia(
        id,
        { status: 'enviado', tecnicoId: tecnicoId, mantidoPelaCentral: false },
        'Enviado para ' + nomeDoTecnico(tecnicoId),
      ),

    trocarTecnico: (id, tecnicoAntigo, tecnicoNovo, motivo) =>
      atualizarOcorrencia(
        id,
        { status: 'enviado', tecnicoId: tecnicoNovo, aceitaEm: null, mantidoPelaCentral: false },
        'Técnico trocado de ' + nomeDoTecnico(tecnicoAntigo) + ' para ' + nomeDoTecnico(tecnicoNovo) +
          (motivo ? '. Motivo: ' + motivo : ''),
      ),

    aceitar: (id, tecnicoId) =>
      atualizarOcorrencia(
        id,
        { status: 'acaminho', aceitaEm: Date.now() },
        nomeDoTecnico(tecnicoId) + ' aceitou e está a caminho',
      ),

    recusar: (id, tecnicoId, motivo, recusasAntes) =>
      atualizarOcorrencia(
        id,
        { status: 'recusa', motivoRecusa: motivo, recusas: recusasAntes + 1 },
        nomeDoTecnico(tecnicoId) + ' recusou: ' + motivo,
      ),

    aprovarRecusa: (id, tecnicoId) =>
      atualizarOcorrencia(
        id,
        { status: 'aberta', tecnicoId: null, motivoRecusa: '' },
        'Central aceitou a recusa de ' + nomeDoTecnico(tecnicoId),
      ),

    manterTecnico: (id, tecnicoId) =>
      atualizarOcorrencia(
        id,
        { status: 'acaminho', aceitaEm: Date.now(), mantidoPelaCentral: true },
        'Central não aceitou a recusa e manteve ' + nomeDoTecnico(tecnicoId),
      ),

    informarChegada: (id) =>
      atualizarOcorrencia(
        id,
        { status: 'nolocal', chegadaEm: Date.now() },
        'Técnico leu o QR da cabine e está no local',
      ),

    enviarRelatorio: (id, relato, liberado) =>
      atualizarOcorrencia(
        id,
        { status: 'encerramento', relato: relato, motivoDevolucao: '' },
        'Técnico enviou o relatório. ' + (liberado ? 'Elevador liberado' : 'Elevador ainda parado'),
      ),

    confirmarEncerramento: (id) =>
      atualizarOcorrencia(id, { status: 'resolvida', fechadaEm: Date.now() }, 'Central conferiu e encerrou'),

    devolver: (id, motivo) =>
      atualizarOcorrencia(id, { status: 'devolvida', motivoDevolucao: motivo }, 'Central devolveu: ' + motivo),

    enviarMensagem: (id, papel, nome, texto) =>
      setDados((atual) => ({
        ...atual,
        ocorrencias: atual.ocorrencias.map((oc) =>
          oc.id === id
            ? { ...oc, mensagens: [...oc.mensagens, { papel: papel, nome: nome, texto: texto, hora: Date.now() }] }
            : oc,
        ),
      })),

    mudarDisponibilidade: (tecnicoId, disponivel) =>
      setDados((atual) => ({
        ...atual,
        tecnicosDisponiveis: disponivel
          ? [...atual.tecnicosDisponiveis, tecnicoId]
          : atual.tecnicosDisponiveis.filter((id) => id !== tecnicoId),
      })),
  }

  // Login único: o perfil do usuário decide para qual tela ele vai
  function entrar(login, senha) {
    const achado = usuarios.find((u) => u.login === login && u.senha === senha)
    if (!achado) {
      return false
    }
    setUsuario(achado)
    setTela(achado.perfil === 'tecnico' ? 'tecnico' : 'despacho')
    return true
  }

  function sair() {
    setUsuario(null)
    setTela('inicio')
  }

  function voltarAoInicio() {
    // tira o ?elevador= do endereço para não voltar direto para a portaria
    window.history.replaceState(null, '', window.location.pathname)
    setElevadorDaPortaria('')
    sair()
  }

  function restaurar() {
    setDados(restaurarDados())
  }

  return (
    <>
      {tela === 'inicio' && (
        <Inicio irParaLogin={() => setTela('login')} irParaPortaria={() => setTela('portaria')} restaurar={restaurar} />
      )}
      {tela === 'login' && <Login entrar={entrar} voltar={sair} />}
      {tela === 'portaria' && (
        <Portaria elevadorDoLink={elevadorDaPortaria} dados={dados} acoes={acoes} voltar={voltarAoInicio} />
      )}
      {tela === 'despacho' && (
        <Despacho usuario={usuario} tela={tela} irPara={setTela} sair={sair} dados={dados} acoes={acoes} />
      )}
      {tela === 'indicadores' && (
        <Indicadores usuario={usuario} tela={tela} irPara={setTela} sair={sair} dados={dados} />
      )}
      {tela === 'etiquetas' && <Etiquetas usuario={usuario} tela={tela} irPara={setTela} sair={sair} />}
      {tela === 'tecnico' && <Tecnico usuario={usuario} dados={dados} acoes={acoes} sair={sair} />}
    </>
  )
}

export default App
