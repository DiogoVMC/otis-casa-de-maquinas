import { useState, useEffect } from 'react'
import { Html5Qrcode } from 'html5-qrcode'
import { codigoDoQr, nomeDoLocal } from '../dados/regras.js'
import './LeitorQr.css'

// Abre a câmera e lê o QR colado na cabine.
// Se não tiver câmera (ou a pessoa não deixar usar), dá para digitar o código impresso na etiqueta.
function LeitorQr({ aoLer, textoBotao }) {
  const [lido, setLido] = useState('')
  const [erroCamera, setErroCamera] = useState('')
  const [digitado, setDigitado] = useState('')
  const [erroDigitado, setErroDigitado] = useState('')

  useEffect(() => {
    if (lido !== '') {
      return
    }
    const leitor = new Html5Qrcode('leitor-qr-camera')
    let saiuDaTela = false

    leitor
      .start(
        { facingMode: 'environment' },
        { fps: 10, qrbox: 220 },
        (textoDoQr) => {
          leitor.stop().catch(() => {})
          setLido(textoDoQr)
        },
      )
      .then(() => {
        if (saiuDaTela) {
          leitor.stop().catch(() => {})
        }
      })
      .catch(() => {
        setErroCamera('Não deu para abrir a câmera. Digite o código que está embaixo do QR.')
      })

    return () => {
      saiuDaTela = true
      if (leitor.isScanning) {
        leitor.stop().catch(() => {})
      }
    }
  }, [lido])

  function usarCodigoDigitado(evento) {
    evento.preventDefault()
    const codigo = codigoDoQr(digitado)
    if (codigo === '') {
      setErroDigitado('Código não encontrado. Ele fica embaixo do QR, por exemplo: EL-0418.')
      return
    }
    setErroDigitado('')
    aoLer(codigo)
  }

  // Leu um QR: mostra de qual elevador é antes de continuar
  if (lido !== '') {
    const codigo = codigoDoQr(lido)
    return (
      <div className="leitor-resultado">
        {codigo ? (
          <>
            <p className="m-0">QR lido:</p>
            <p className="titulo-h2 m-0">{nomeDoLocal(codigo)}</p>
            <span className="codigo">{codigo}</span>
            <button type="button" className="btn btn-principal btn-celular w-100" onClick={() => aoLer(codigo)}>
              {textoBotao}
            </button>
          </>
        ) : (
          <p className="caixa-perigo m-0" role="alert">Este QR não é de um elevador da Casa de Máquinas.</p>
        )}
        <button type="button" className="btn btn-secundario w-100" onClick={() => setLido('')}>
          Ler outro QR
        </button>
      </div>
    )
  }

  return (
    <div className="leitor">
      <div id="leitor-qr-camera" className="leitor-camera"></div>
      {erroCamera ? (
        <p className="caixa-alerta m-0">{erroCamera}</p>
      ) : (
        <p className="texto-secundario text-center m-0">Aponte a câmera para o QR da cabine.</p>
      )}

      <form className="leitor-digitar" onSubmit={usarCodigoDigitado} noValidate>
        <label htmlFor="codigo-etiqueta" className="form-label">Sem câmera? Digite o código da etiqueta</label>
        <div className="d-flex gap-2">
          <input
            id="codigo-etiqueta"
            type="text"
            className={erroDigitado ? 'form-control campo-com-erro' : 'form-control'}
            placeholder="EL-0418"
            value={digitado}
            onChange={(e) => setDigitado(e.target.value)}
          />
          <button type="submit" className="btn btn-neutro">OK</button>
        </div>
        {erroDigitado && <p className="erro-campo m-0" role="alert">{erroDigitado}</p>}
      </form>
    </div>
  )
}

export default LeitorQr
