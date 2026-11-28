// Cadastro da empresa: usuários, técnicos, prédios e elevadores.
// O sistema começa sem nenhum chamado. Os chamados são criados pela portaria
// ou pela central e ficam salvos no navegador.

export const empresa = {
  nome: 'Casa de Máquinas',
  telefoneSuporte: '0800 000 0000',
}

export const usuarios = [
  { id: 'u1', nome: 'Diogo', perfil: 'admin', login: 'admin@casademaquinas.com', senha: 'demo1234' },
  { id: 'u2', nome: 'Operador', perfil: 'operador', login: 'operador@casademaquinas.com', senha: 'demo1234' },
  { id: 'u3', nome: 'Carlos Mendes', perfil: 'tecnico', login: '11980001111', senha: 'demo1234', tecnicoId: 't1' },
  { id: 'u4', nome: 'Rafael Souza', perfil: 'tecnico', login: '11980002222', senha: 'demo1234', tecnicoId: 't2' },
]

export const tecnicos = [
  { id: 't1', nome: 'Carlos Mendes' },
  { id: 't2', nome: 'Rafael Souza' },
]

export const predios = [
  { id: 'hor', nome: 'Ed. Horizonte', tipo: 'residencial', endereco: 'Rua das Acácias, 210 — Jardim Paulista' },
  { id: 'hvv', nome: 'Hosp. Vale Verde', tipo: 'hospital', endereco: 'Av. Brasil, 1500 — Centro' },
  { id: 'jac', nome: 'Torre Jacarandá', tipo: 'comercial', endereco: 'Rua Ipiranga, 88 — Vila Nova' },
  { id: 'bv', nome: 'Cond. Bela Vista', tipo: 'residencial', endereco: 'Rua das Flores, 45 — Bela Vista' },
  { id: 'ipe', nome: 'Shopping Ipê', tipo: 'comercial', endereco: 'Av. das Nações, 900 — Jardim América' },
]

export const elevadores = [
  { codigo: 'EL-0417', predioId: 'hor', nome: 'Elev. A', andares: 14 },
  { codigo: 'EL-0418', predioId: 'hor', nome: 'Elev. B', andares: 14 },
  { codigo: 'EL-0520', predioId: 'hvv', nome: 'Maca 1', andares: 8 },
  { codigo: 'EL-0521', predioId: 'hvv', nome: 'Social', andares: 8 },
  { codigo: 'EL-0630', predioId: 'jac', nome: 'Elev. 1', andares: 20 },
  { codigo: 'EL-0631', predioId: 'jac', nome: 'Elev. 2', andares: 20 },
  { codigo: 'EL-0740', predioId: 'bv', nome: 'Social', andares: 10 },
  { codigo: 'EL-0741', predioId: 'bv', nome: 'Serviço', andares: 10 },
  { codigo: 'EL-0850', predioId: 'ipe', nome: 'Panorâmico', andares: 3 },
]

// Como os dados começam: nenhum chamado e nenhum técnico disponível
export function criarDadosIniciais() {
  return {
    proximoNumero: 1,
    ocorrencias: [],
    tecnicosDisponiveis: [],
  }
}
