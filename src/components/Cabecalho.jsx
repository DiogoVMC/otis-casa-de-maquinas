import { useState, useEffect } from 'react'
import { horaDe } from '../dados/regras.js'
import './Cabecalho.css'

function Cabecalho({ usuario, tela, irPara, sair }) {
  const [agora, setAgora] = useState(() => Date.now())

  useEffect(() => {
    const intervalo = setInterval(() => setAgora(Date.now()), 30000)
    return () => clearInterval(intervalo)
  }, [])

  const ehAdmin = usuario.perfil === 'admin'
  const nome = ehAdmin ? usuario.nome + ' · Admin' : 'Operador'

  // Indicadores é a tela da gestão, só o admin vê
  const abas = [{ id: 'despacho', texto: 'Chamados' }]
  if (ehAdmin) {
    abas.push({ id: 'indicadores', texto: 'Indicadores' })
  }
  abas.push({ id: 'etiquetas', texto: 'Etiquetas QR' })

  return (
    <>
      <div className="faixa-amarela"></div>

      <header className="cabecalho d-flex flex-wrap align-items-center">
        <span className="logo">Casa de Máquinas</span>

        <div className="cabecalho-usuario ms-auto d-flex align-items-center">
          <span>
            <span className="codigo">{horaDe(agora)}</span> · {nome}
          </span>
          <button type="button" className="botao-link" onClick={sair}>Sair</button>
        </div>

        <nav className="cabecalho-abas" aria-label="Partes da central">
          {abas.map((aba) => (
            <button
              key={aba.id}
              type="button"
              className={tela === aba.id ? 'cabecalho-aba ativa' : 'cabecalho-aba'}
              aria-current={tela === aba.id ? 'page' : undefined}
              onClick={() => irPara(aba.id)}
            >
              {aba.texto}
            </button>
          ))}
        </nav>
      </header>
    </>
  )
}

export default Cabecalho
