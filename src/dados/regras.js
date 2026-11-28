import { predios, elevadores, tecnicos } from './dadosIniciais.js'

export const tipos = [
  { id: 'preso', texto: 'Passageiro preso', textoPortaria: 'Tem gente presa na cabine', prioridade: 1 },
  { id: 'parado', texto: 'Elevador parado', textoPortaria: 'Elevador parado, sem ninguém dentro', prioridade: 2 },
  { id: 'energia', texto: 'Falta de energia', textoPortaria: 'Faltou energia no prédio', prioridade: 2 },
  { id: 'defeito', texto: 'Falha com elevador funcionando', textoPortaria: 'Funciona, mas com problema', prioridade: 3 },
  { id: 'outro', texto: 'Solicitação do cliente', textoPortaria: 'Outro pedido', prioridade: 4 },
]

// Prazo para o técnico chegar, em minutos, por prioridade
export const prazoEmMinutos = {
  1: 30,
  2: 120,
  3: 480,
  4: 1440,
}

const prazos = {
  1: 'até 30 min',
  2: 'até 2 h',
  3: 'até 8 h',
  4: 'até 24 h',
}

const motivos = {
  1: 'pessoa dentro da cabine',
  2: 'elevador sem funcionar',
  3: 'funciona com defeito',
  4: 'pedido sem urgência',
}

export const status = {
  aberta: { texto: 'Esperando técnico', classe: 'status-aberta' },
  enviado: { texto: 'Aguardando aceite', classe: 'status-confirmar' },
  recusa: { texto: 'Recusa para avaliar', classe: 'status-confirmar' },
  acaminho: { texto: 'A caminho', classe: 'status-andamento' },
  nolocal: { texto: 'No local', classe: 'status-andamento' },
  devolvida: { texto: 'Devolvida ao técnico', classe: 'status-andamento' },
  encerramento: { texto: 'Relatório para conferir', classe: 'status-confirmar' },
  resolvida: { texto: 'Resolvida', classe: 'status-resolvida' },
}

export function acharTipo(id) {
  return tipos.find((t) => t.id === id)
}

export function acharElevador(codigo) {
  return elevadores.find((e) => e.codigo === codigo)
}

export function acharPredio(id) {
  return predios.find((p) => p.id === id)
}

export function acharTecnico(id) {
  return tecnicos.find((t) => t.id === id)
}

// Prioridade pelo tipo. Se for hospital, sobe um nível (nunca passa de P1)
export function calcularPrioridade(tipoId, codigoElevador) {
  const tipo = acharTipo(tipoId)
  const elevador = acharElevador(codigoElevador)
  const predio = acharPredio(elevador.predioId)

  let prioridade = tipo.prioridade
  if (predio.tipo === 'hospital' && prioridade > 1) {
    prioridade = prioridade - 1
  }
  return prioridade
}

export function prioridadeDe(ocorrencia) {
  return calcularPrioridade(ocorrencia.tipo, ocorrencia.elevador)
}

export function textoPrazo(prioridade) {
  return prazos[prioridade]
}

export function textoMotivo(prioridade) {
  return motivos[prioridade]
}

export function nomeDoLocal(codigoElevador) {
  const elevador = acharElevador(codigoElevador)
  const predio = acharPredio(elevador.predioId)
  return predio.nome + ', ' + elevador.nome
}

function doisDigitos(numero) {
  return String(numero).padStart(2, '0')
}

// Tempo passado no formato 01:26 (horas:minutos)
export function tempoDesde(inicio, fim) {
  const minutos = Math.max(0, Math.floor(((fim || Date.now()) - inicio) / 60000))
  return doisDigitos(Math.floor(minutos / 60)) + ':' + doisDigitos(minutos % 60)
}

// Minutos viram texto: 75 vira "1 h 15 min"
export function textoMinutos(minutos) {
  const arredondado = Math.round(minutos)
  if (arredondado < 60) {
    return arredondado + ' min'
  }
  const horas = Math.floor(arredondado / 60)
  const resto = arredondado % 60
  return resto === 0 ? horas + ' h' : horas + ' h ' + resto + ' min'
}

export function horaDe(data) {
  const d = new Date(data)
  return doisDigitos(d.getHours()) + ':' + doisDigitos(d.getMinutes())
}

// Quantos chamados este elevador teve nos últimos 30 dias
export function contarOcorrenciasDoElevador(codigoElevador, ocorrencias) {
  const trintaDias = Date.now() - 30 * 24 * 60 * 60000
  return ocorrencias.filter((oc) => oc.elevador === codigoElevador && oc.abertaEm >= trintaDias).length
}

// Chamado que ainda não terminou neste elevador (para não abrir outro igual)
export function chamadoAbertoDoElevador(codigoElevador, ocorrencias) {
  return ocorrencias.find((oc) => oc.elevador === codigoElevador && oc.status !== 'resolvida')
}

export function ocorrenciaDoTecnico(tecnicoId, ocorrencias) {
  return ocorrencias.find((oc) => oc.tecnicoId === tecnicoId && oc.status !== 'resolvida')
}

// Situação do técnico para a central: livre, pausado ou com chamado
export function situacaoDoTecnico(tecnico, dados) {
  const oc = ocorrenciaDoTecnico(tecnico.id, dados.ocorrencias)
  if (oc) {
    const predio = acharPredio(acharElevador(oc.elevador).predioId)
    return { texto: status[oc.status].texto + ' (' + predio.nome + ')', classe: '', livre: false }
  }
  if (!dados.tecnicosDisponiveis.includes(tecnico.id)) {
    return { texto: 'Indisponível', classe: 'folga', livre: false }
  }
  return { texto: 'Disponível', classe: 'livre', livre: true }
}

// Fila: prioridade primeiro, depois quem espera há mais tempo
export function ordenarFila(lista) {
  return [...lista].sort((a, b) => prioridadeDe(a) - prioridadeDe(b) || a.abertaEm - b.abertaEm)
}

// Pega o código do elevador de dentro do QR.
// O QR guarda um link: https://.../?elevador=EL-0418
export function codigoDoQr(textoLido) {
  let texto = textoLido.trim().toUpperCase()
  if (texto.includes('ELEVADOR=')) {
    texto = texto.split('ELEVADOR=')[1].split('&')[0]
  }
  return acharElevador(texto) ? texto : ''
}

// Link que vai dentro do QR de cada elevador
export function linkDoQr(codigoElevador) {
  return window.location.origin + window.location.pathname + '?elevador=' + codigoElevador
}
