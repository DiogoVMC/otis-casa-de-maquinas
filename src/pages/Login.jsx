import { useState } from 'react'
import './Login.css'

// Login único: central (e-mail) e técnico (celular) entram pela mesma tela.
// O perfil do usuário decide para onde ele vai depois.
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
      setErro('Login ou senha incorretos. Confira os usuários de teste abaixo.')
    }
  }

  function usarTeste(loginDeTeste) {
    setLogin(loginDeTeste)
    setSenha('demo1234')
    setErro('')
  }

  const usuariosDeTeste = [
    { login: 'admin@casademaquinas.com', texto: 'Admin · central e indicadores' },
    { login: 'operador@casademaquinas.com', texto: 'Operador · central' },
    { login: '(11) 98000-1111', texto: 'Técnico · Carlos Mendes' },
    { login: '(11) 98000-2222', texto: 'Técnico · Rafael Souza' },
  ]

  return (
    <div className="login min-vh-100 d-flex flex-column">
      <div className="faixa-amarela"></div>

      <main className="flex-grow-1 d-flex flex-column align-items-center justify-content-center gap-3 px-3 py-4">
        <form className="login-cartao d-flex flex-column gap-3" onSubmit={aoEnviar} noValidate>
          <span className="logo">Casa de Máquinas</span>
          <h1 className="titulo-h1">Entrar</h1>
          <p className="texto-secundario m-0">Central entra com e-mail. Técnico entra com o celular.</p>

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

        <div className="login-teste">
          <p className="rotulo-secao mb-1">Usuários de teste</p>
          <p className="mb-2">
            Senha de todos: <span className="codigo">demo1234</span>. Toque para preencher.
          </p>
          <ul className="list-unstyled m-0 d-flex flex-column gap-1">
            {usuariosDeTeste.map((u) => (
              <li key={u.login}>
                <button type="button" className="login-teste-usuario" onClick={() => usarTeste(u.login)}>
                  <span className="codigo">{u.login}</span> · {u.texto}
                </button>
              </li>
            ))}
          </ul>
        </div>
      </main>

      <p className="text-center m-0 p-3">
        <button type="button" className="botao-link" onClick={voltar}>← Voltar ao início</button>
      </p>
    </div>
  )
}

export default Login
