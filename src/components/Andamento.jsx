import './Andamento.css'

const etapas = ['Aberta', 'Enviado', 'A caminho', 'No local', 'Relatório', 'Resolvida']

// Em qual etapa cada status fica
const etapaDoStatus = {
  aberta: 0,
  enviado: 1,
  recusa: 1,
  acaminho: 2,
  nolocal: 3,
  devolvida: 3,
  encerramento: 4,
  resolvida: 5,
}

function Andamento({ statusAtual }) {
  const atual = etapaDoStatus[statusAtual]

  return (
    <ol className="andamento" aria-label="Andamento do chamado">
      {etapas.map((nome, posicao) => {
        let classe = 'andamento-etapa'
        if (posicao < atual) classe += ' feita'
        if (posicao === atual) classe += ' atual'
        if (statusAtual === 'resolvida') classe = 'andamento-etapa feita'
        return (
          <li key={nome} className={classe} aria-current={posicao === atual ? 'step' : undefined}>
            <span className="andamento-bolinha">
              {posicao < atual || statusAtual === 'resolvida' ? '✓' : posicao + 1}
            </span>
            <span className="andamento-nome">{nome}</span>
          </li>
        )
      })}
    </ol>
  )
}

export default Andamento
