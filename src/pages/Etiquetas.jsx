import { useState, useEffect } from 'react'
import QRCode from 'qrcode'
import Cabecalho from '../components/Cabecalho.jsx'
import { elevadores } from '../dados/dadosIniciais.js'
import { nomeDoLocal, linkDoQr } from '../dados/regras.js'
import './Etiquetas.css'

// Etiquetas para colar nos elevadores. Cada QR guarda o link do sistema com o código do elevador.
function Etiquetas({ usuario, tela, irPara, sair }) {
  return (
    <div className="etiquetas-tela">
      <Cabecalho usuario={usuario} tela={tela} irPara={irPara} sair={sair} />

      <main className="etiquetas-conteudo">
        <div className="d-flex flex-wrap align-items-center gap-3 mb-3 nao-imprimir">
          <div className="flex-grow-1">
            <h1 className="titulo-h1">Etiquetas QR</h1>
            <p className="texto-secundario m-0">
              Uma etiqueta por elevador. A portaria lê para abrir o chamado e o técnico lê para registrar a chegada.
            </p>
          </div>
          <button type="button" className="btn btn-principal" onClick={() => window.print()}>Imprimir</button>
        </div>

        <div className="etiquetas-grade">
          {elevadores.map((el) => (
            <Etiqueta key={el.codigo} codigo={el.codigo} />
          ))}
        </div>
      </main>
    </div>
  )
}

function Etiqueta({ codigo }) {
  const [imagem, setImagem] = useState('')

  // A biblioteca qrcode transforma o link numa imagem
  useEffect(() => {
    QRCode.toDataURL(linkDoQr(codigo), { width: 240, margin: 1 }).then((url) => setImagem(url))
  }, [codigo])

  return (
    <div className="etiqueta">
      {imagem && <img src={imagem} alt={'QR do ' + nomeDoLocal(codigo)} width="160" height="160" />}
      <strong>{nomeDoLocal(codigo)}</strong>
      <span className="codigo">{codigo}</span>
    </div>
  )
}

export default Etiquetas
