import './Inicio.css'

function Inicio({ irParaLogin, irParaPortaria, restaurar }) {
  return (
    <div className="inicio">
      <div className="faixa-amarela"></div>

      <main className="inicio-conteudo">
        <header className="inicio-topo">
          <span className="logo">Casa de Máquinas</span>
          <h1 className="inicio-titulo">Quando um elevador para, quem precisa de ajuda é atendido primeiro.</h1>
          <p className="inicio-texto">
            Quem está no prédio abre o chamado lendo o QR da cabine. A central vê a fila em ordem de urgência e
            envia um técnico. O técnico confirma que chegou lendo o mesmo QR, e a central só encerra depois de
            conferir o relatório.
          </p>
        </header>

        <div className="inicio-cartoes">
          <section className="inicio-cartao">
            <h2 className="inicio-cartao-titulo">Abrir chamado</h2>
            <p className="inicio-cartao-texto">
              Para a portaria ou quem estiver no prédio. Não precisa de login: é só ler o QR do elevador e
              acompanhar o atendimento.
            </p>
            <button type="button" className="btn btn-principal w-100 mt-auto" onClick={irParaPortaria}>
              Ler QR do elevador
            </button>
          </section>

          <section className="inicio-cartao">
            <h2 className="inicio-cartao-titulo">Entrar</h2>
            <p className="inicio-cartao-texto">
              Para a central e os técnicos. O sistema abre a tela certa para cada um.
            </p>
            <button type="button" className="btn btn-principal w-100 mt-auto" onClick={irParaLogin}>
              Entrar
            </button>
          </section>
        </div>

        <section className="inicio-roteiro">
          <h2 className="inicio-subtitulo">Como testar o caminho completo</h2>
          <ol>
            <li>Entre como técnico <strong>Carlos</strong> e toque em <strong>Ficar disponível</strong>. Saia.</li>
            <li>
              Em <strong>Abrir chamado</strong>, leia o QR de um elevador (as etiquetas ficam na central, em{' '}
              <strong>Etiquetas QR</strong>) ou digite o código, por exemplo <span className="codigo">EL-0418</span>.
            </li>
            <li>Entre na <strong>central</strong> como admin e envie o Carlos para o chamado.</li>
            <li>Entre como <strong>Carlos</strong>: aceite, leia o QR do mesmo elevador ao chegar e mande o relatório.</li>
            <li>Na <strong>central</strong>, confira o relatório e encerre. Os números aparecem em <strong>Indicadores</strong>.</li>
          </ol>
          <p className="texto-secundario">
            Dica: abra duas abas do mesmo navegador (uma na central e outra no técnico). Uma aba vê na hora o que a
            outra fez.
          </p>
          <p className="texto-secundario m-0">
            Os dados ficam salvos neste navegador.{' '}
            <button type="button" className="botao-link" onClick={restaurar}>Apagar tudo e começar do zero</button>
          </p>
        </section>
      </main>
    </div>
  )
}

export default Inicio
