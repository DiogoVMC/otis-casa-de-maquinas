import './Inicio.css'

function Inicio({ irParaLogin, irParaPortaria, restaurar }) {
  return (
    <div className="inicio">
      <div className="faixa-amarela"></div>

      <main className="inicio-conteudo">
        <header className="inicio-topo">
          <span className="logo">Casa de Máquinas</span>
          <h1 className="inicio-titulo">Atendimento de elevadores</h1>
        </header>

        <div className="inicio-cartoes">
          <section className="inicio-cartao inicio-cartao-destaque">
            <h2 className="inicio-cartao-titulo">Elevador com problema?</h2>
            <p className="inicio-cartao-texto">Leia o QR da cabine e acompanhe o atendimento.</p>
            <button type="button" className="btn btn-amarelo btn-celular w-100" onClick={irParaPortaria}>
              Abrir chamado
            </button>
          </section>

          <section className="inicio-cartao">
            <h2 className="inicio-cartao-titulo">Equipe</h2>
            <p className="inicio-cartao-texto">Central e técnicos.</p>
            <button type="button" className="btn btn-principal btn-celular w-100" onClick={irParaLogin}>
              Entrar
            </button>
          </section>
        </div>

        <p className="inicio-rodape m-0">
          <button type="button" className="botao-link" onClick={restaurar}>Limpar dados deste navegador</button>
        </p>
      </main>
    </div>
  )
}

export default Inicio
