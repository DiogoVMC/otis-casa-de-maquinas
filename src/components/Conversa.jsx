import { useState } from 'react'
import { horaDe } from '../dados/regras.js'
import './Conversa.css'

// Conversa do chamado: central, técnico e portaria escrevem no mesmo lugar.
// "papel" diz quem está usando esta tela, para mostrar as mensagens dele à direita.
function Conversa({ mensagens, papel, nome, enviar, encerrada }) {
  const [texto, setTexto] = useState('')
  const [erro, setErro] = useState('')

  function aoEnviar(evento) {
    evento.preventDefault()
    if (texto.trim() === '') {
      setErro('Escreva a mensagem antes de enviar.')
      return
    }
    enviar(papel, nome, texto.trim())
    setTexto('')
    setErro('')
  }

  const nomeDoPapel = {
    central: 'central',
    tecnico: 'técnico',
    portaria: 'portaria',
  }

  return (
    <div className="conversa">
      <h2 className="ocorrencia-subtitulo">Conversa do chamado</h2>

      {mensagens.length === 0 && (
        <p className="texto-secundario m-0">Nenhuma mensagem ainda. Central, técnico e portaria veem tudo o que for escrito aqui.</p>
      )}

      <ul className="conversa-lista list-unstyled m-0">
        {mensagens.map((msg, posicao) => (
          <li key={posicao} className={msg.papel === papel ? 'conversa-msg minha' : 'conversa-msg'}>
            <span className="conversa-autor">
              {msg.papel === 'portaria' ? 'Portaria' : msg.nome + ' (' + nomeDoPapel[msg.papel] + ')'} às{' '}
              <span className="codigo">{horaDe(msg.hora)}</span>
            </span>
            <span>{msg.texto}</span>
          </li>
        ))}
      </ul>

      {!encerrada && (
        <form className="conversa-form" onSubmit={aoEnviar} noValidate>
          <label htmlFor={'mensagem-' + papel} className="visually-hidden">Mensagem</label>
          <input
            id={'mensagem-' + papel}
            type="text"
            className={erro ? 'form-control campo-com-erro' : 'form-control'}
            placeholder="Escreva uma mensagem"
            value={texto}
            onChange={(e) => setTexto(e.target.value)}
          />
          <button type="submit" className="btn btn-principal">Enviar</button>
        </form>
      )}
      {erro && <p className="erro-campo m-0" role="alert">{erro}</p>}
    </div>
  )
}

export default Conversa
