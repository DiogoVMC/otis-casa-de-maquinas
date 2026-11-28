import { useState } from 'react'
import './Login.css'

// Login único: central (e-mail) e técnico (celular) entram pela mesma tela.
function Login({ entrar, voltar }) {
  const [login, setLogin] = useState('')
  const [senha, setSenha] = useState('')
  const [erro, setErro] = useState('')

  function aoEnviar(evento) {
    evento.preventDefault()

    if (login.trim() === '' || senha === '') {
      setErro('Preencha o e-mail ou celular e a senha.')
      return
    }

    // E-mail: compara em minúsculas. Celular: compara só os números.
    let loginLimpo = login.trim().toLowerCase()
    if (!loginLimpo.includes('@')) {
      loginLimpo = loginLimpo.split('').filter((letra) => letra >= '0' && letra <= '9').join('')
    }

    const deuCerto = entrar(loginLimpo, senha)
    if (!deuCerto) {
      setErro('Login ou senha incorretos.')
    }
  }

  return (
    <div className="login min-vh-100 d-flex flex-column">
      <div className="faixa-amarela"></div>

      <main className="flex-grow-1 d-flex flex-column align-items-center justify-content-center gap-3 px-3 py-4">
        <form className="login-cartao d-flex flex-column gap-3" onSubmit={aoEnviar} noValidate>
          <span className="logo">Casa de Máquinas</span>
          <h1 className="titulo-h1">Entrar</h1>

          <div>
            <label htmlFor="login" className="form-label">E-mail ou celular</label>
            <input
              id="login"
              type="text"
              autoComplete="username"
              className="form-control"
              value={login}
              onChange={(e) => setLogin(e.target.value)}
            />
          </div>

          <div>
            <label htmlFor="senha" className="form-label">Senha</label>
            <input
              id="senha"
              type="password"
              autoComplete="current-password"
              className="form-control"
              value={senha}
              onChange={(e) => setSenha(e.target.value)}
            />
          </div>

          {erro && <p className="mensagem-erro m-0" role="alert">{erro}</p>}

          <button type="submit" className="btn btn-principal w-100">Entrar</button>
        </form>
      </main>

      <p className="text-center m-0 p-3">
        <button type="button" className="botao-link" onClick={voltar}>← Voltar ao início</button>
      </p>
    </div>
  )
}

export default Login
