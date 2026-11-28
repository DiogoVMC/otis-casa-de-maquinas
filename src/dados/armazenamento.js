// SALVAR E CARREGAR NO NAVEGADOR (localStorage)
// O localStorage só guarda texto, então usamos JSON.stringify para salvar
// e JSON.parse para ler de volta.
import { criarDadosIniciais } from './dadosIniciais.js'

const CHAVE = 'casa-de-maquinas-dados-v2'

export function carregarDados() {
  const salvo = localStorage.getItem(CHAVE)
  if (salvo) {
    return JSON.parse(salvo)
  }
  return criarDadosIniciais()
}

export function salvarDados(dados) {
  localStorage.setItem(CHAVE, JSON.stringify(dados))
}

export function restaurarDados() {
  const novos = criarDadosIniciais()
  salvarDados(novos)
  return novos
}

// Usado para saber se a mudança veio de outra aba
export const chaveDosDados = CHAVE
