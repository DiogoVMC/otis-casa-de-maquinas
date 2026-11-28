import { useState } from 'react'
import { predios, elevadores } from '../dados/dadosIniciais.js'
import { tipos, calcularPrioridade, textoPrazo, textoMotivo, chamadoAbertoDoElevador } from '../dados/regras.js'
import './JanelaRegistrarLigacao.css'

// Janela "Registrar ligação" - tela C1
// O operador preenche o que a pessoa contou no telefone e a ocorrência entra na fila.
function JanelaRegistrarLigacao({ criarOcorrencia, ocorrencias, fechar }) {
  const [predioId, setPredioId] = useState('hor')
  const [codigoElevador, setCodigoElevador] = useState('EL-0417')
  const [tipo, setTipo] = useState('')
  const [andar, setAndar] = useState('')
  const [quemLigou, setQuemLigou] = useState('')
  const [descricao, setDescricao] = useState('')
  const [erros, setErros] = useState({})

  // Só os elevadores do prédio escolhido
  const elevadoresDoPredio = elevadores.filter((el) => el.predioId === predioId)
  const elevador = elevadores.find((el) => el.codigo === codigoElevador)

  // Andares do elevador escolhido: T, 1, 2...
  const andares = ['T']
  for (let i = 1; i <= elevador.andares; i++) {
    andares.push(String(i))
  }

  function trocarPredio(novoPredio) {
    setPredioId(novoPredio)
    // Já escolhe o primeiro elevador do prédio novo
    const primeiro = elevadores.find((el) => el.predioId === novoPredio)
    setCodigoElevador(primeiro.codigo)
    setAndar('')
  }

  function aoEnviar(evento) {
    evento.preventDefault()

    // Validação: confere os campos obrigatórios e junta os erros
    const novosErros = {}
    const jaAberto = chamadoAbertoDoElevador(codigoElevador, ocorrencias)
    if (jaAberto) {
      novosErros.elevador = 'Este elevador já tem o chamado ' + jaAberto.id + ' em andamento. Use a conversa dele.'
    }
    if (tipo === '') {
      novosErros.tipo = 'Escolha o tipo da ocorrência.'
    }
    if (quemLigou.trim() === '') {
      novosErros.quemLigou = 'Informe quem ligou.'
    }
    if (descricao.trim().length < 10) {
      novosErros.descricao = 'Descreva o que a pessoa relatou (pelo menos 10 letras).'
    }
    setErros(novosErros)

    // Se tiver algum erro, não abre a ocorrência
    if (novosErros.elevador || novosErros.tipo || novosErros.quemLigou || novosErros.descricao) {
      return
    }

    const id = criarOcorrencia({
      elevador: codigoElevador,
      tipo: tipo,
      andar: andar,
      quemAbriu: quemLigou.trim(),
      origem: 'Ligação para a central',
      descricao: descricao.trim(),
    })
    fechar(id)
  }

  // Prioridade calculada na hora, conforme o operador preenche (ninguém digita)
  const prioridade = tipo ? calcularPrioridade(tipo, codigoElevador) : 0

  return (
    <div className="janela-fundo">
      <form role="dialog" aria-label="Registrar ligação" className="janela" onSubmit={aoEnviar} noValidate>
        <div className="faixa-amarela janela-faixa"></div>

        <div className="janela-corpo d-flex flex-column">
          <div className="d-flex justify-content-between align-items-center">
            <h2 className="titulo-h2">Registrar ligação</h2>
            <button type="button" className="janela-fechar" aria-label="Fechar" onClick={() => fechar(null)}>×</button>
          </div>

          {/* row e col do Bootstrap: 2 colunas no computador, 1 no celular */}
          <div className="row g-3">
            <div className="col-12 col-md-6">
              <label htmlFor="predio" className="form-label">Prédio</label>
              <select id="predio" className="form-select" value={predioId} onChange={(e) => trocarPredio(e.target.value)}>
                {predios.map((p) => (
                  <option key={p.id} value={p.id}>{p.nome}</option>
                ))}
              </select>
            </div>

            <div className="col-12 col-md-6">
              <label htmlFor="elevador" className="form-label">Elevador</label>
              <select
                id="elevador"
                className="form-select"
                value={codigoElevador}
                onChange={(e) => {
                  setCodigoElevador(e.target.value)
                  setAndar('')
                }}
              >
                {elevadoresDoPredio.map((el) => (
                  <option key={el.codigo} value={el.codigo}>{el.nome}</option>
                ))}
              </select>
              {erros.elevador && <p className="erro-campo">{erros.elevador}</p>}
            </div>

            <div className="col-12 col-md-6">
              <label htmlFor="tipo" className="form-label">Tipo</label>
              <select
                id="tipo"
                className={erros.tipo ? 'form-select campo-com-erro' : 'form-select'}
                value={tipo}
                onChange={(e) => setTipo(e.target.value)}
              >
                <option value="">Escolha…</option>
                {tipos.map((t) => (
                  <option key={t.id} value={t.id}>{t.texto}</option>
                ))}
              </select>
              {erros.tipo && <p className="erro-campo">{erros.tipo}</p>}
            </div>

            <div className="col-12 col-md-6">
              <label htmlFor="andar" className="form-label">Andar onde parou</label>
              <select id="andar" className="form-select" value={andar} onChange={(e) => setAndar(e.target.value)}>
                <option value="">Não informado</option>
                {andares.map((a) => (
                  <option key={a} value={a}>{a === 'T' ? 'Térreo' : a + 'º andar'}</option>
                ))}
              </select>
            </div>
          </div>

          <div>
            <label htmlFor="quem-ligou" className="form-label">Quem ligou</label>
            <input
              id="quem-ligou"
              type="text"
              className={erros.quemLigou ? 'form-control campo-com-erro' : 'form-control'}
              placeholder="Ex.: Portaria · nome de quem ligou"
              value={quemLigou}
              onChange={(e) => setQuemLigou(e.target.value)}
            />
            {erros.quemLigou && <p className="erro-campo">{erros.quemLigou}</p>}
          </div>

          <div>
            <label htmlFor="descricao" className="form-label">Descrição</label>
            <textarea
              id="descricao"
              rows="3"
              className={erros.descricao ? 'form-control campo-com-erro' : 'form-control'}
              placeholder="O que a pessoa relatou"
              value={descricao}
              onChange={(e) => setDescricao(e.target.value)}
            ></textarea>
            {erros.descricao && <p className="erro-campo">{erros.descricao}</p>}
          </div>

          {/* Prioridade calculada (ninguém digita) */}
          <div className="janela-prioridade d-flex flex-wrap align-items-center gap-2" aria-live="polite">
            {prioridade > 0 ? (
              <>
                <span className={'etiqueta-prioridade etiqueta-p' + prioridade}>P{prioridade}</span>
                <span>{textoMotivo(prioridade)} · prazo {textoPrazo(prioridade)}</span>
              </>
            ) : (
              <span className="texto-secundario">A prioridade aparece quando você escolher o tipo.</span>
            )}
          </div>

          <div className="d-flex justify-content-end gap-2">
            <button type="button" className="btn btn-neutro janela-cancelar" onClick={() => fechar(null)}>
              Cancelar
            </button>
            <button type="submit" className="btn btn-principal">Abrir ocorrência</button>
          </div>
        </div>
      </form>
    </div>
  )
}

export default JanelaRegistrarLigacao
