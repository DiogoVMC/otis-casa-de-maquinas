import Cabecalho from '../components/Cabecalho.jsx'
import { tecnicos } from '../dados/dadosIniciais.js'
import {
  tipos,
  prioridadeDe,
  prazoEmMinutos,
  textoMinutos,
  nomeDoLocal,
  contarOcorrenciasDoElevador,
} from '../dados/regras.js'
import './Indicadores.css'

// Média em minutos entre dois momentos de cada chamado. Só conta quem já tem os dois.
function mediaEmMinutos(lista, campoInicio, campoFim) {
  const comDados = lista.filter((oc) => oc[campoInicio] && oc[campoFim])
  if (comDados.length === 0) {
    return null
  }
  let soma = 0
  comDados.forEach((oc) => {
    soma = soma + (oc[campoFim] - oc[campoInicio]) / 60000
  })
  return soma / comDados.length
}

function maiorValor(lista) {
  let maior = 0
  lista.forEach((item) => {
    if (item.valor > maior) {
      maior = item.valor
    }
  })
  return maior
}

// Linha com barra: o tamanho da barra é proporcional ao maior valor
function LinhaComBarra({ texto, valor, maior, destaque }) {
  const largura = maior > 0 ? (valor / maior) * 100 : 0
  return (
    <li className="barra-linha">
      <span className="barra-texto">{texto}</span>
      <span className="barra-fundo">
        <span className={destaque ? 'barra-cheia destaque' : 'barra-cheia'} style={{ width: largura + '%' }}></span>
      </span>
      <span className="barra-valor">{valor}</span>
    </li>
  )
}

function Indicadores({ usuario, tela, irPara, sair, dados }) {
  const ocorrencias = dados.ocorrencias
  const resolvidas = ocorrencias.filter((oc) => oc.status === 'resolvida')
  const abertas = ocorrencias.filter((oc) => oc.status !== 'resolvida')

  // Prazo: o técnico chegou dentro do tempo da prioridade?
  const comChegada = ocorrencias.filter((oc) => oc.chegadaEm)
  const noPrazo = comChegada.filter((oc) => (oc.chegadaEm - oc.abertaEm) / 60000 <= prazoEmMinutos[prioridadeDe(oc)])
  const porcentagemNoPrazo = comChegada.length > 0 ? Math.round((noPrazo.length / comChegada.length) * 100) : null

  let totalRecusas = 0
  ocorrencias.forEach((oc) => {
    totalRecusas = totalRecusas + oc.recusas
  })

  const tempos = [
    { texto: 'Até o técnico aceitar', valor: mediaEmMinutos(ocorrencias, 'abertaEm', 'aceitaEm') },
    { texto: 'Até o técnico chegar', valor: mediaEmMinutos(ocorrencias, 'abertaEm', 'chegadaEm') },
    { texto: 'Até resolver', valor: mediaEmMinutos(resolvidas, 'abertaEm', 'fechadaEm') },
  ]

  const porPrioridade = [1, 2, 3, 4].map((p) => ({
    texto: 'P' + p,
    valor: ocorrencias.filter((oc) => prioridadeDe(oc) === p).length,
  }))

  const porTipo = tipos.map((t) => ({
    texto: t.texto,
    valor: ocorrencias.filter((oc) => oc.tipo === t.id).length,
  }))

  const porOrigem = [
    { texto: 'QR do elevador', valor: ocorrencias.filter((oc) => oc.origem.startsWith('QR')).length },
    { texto: 'Ligação para a central', valor: ocorrencias.filter((oc) => oc.origem.startsWith('Ligação')).length },
  ]

  // Elevadores que mais tiveram chamados (os 5 primeiros)
  const codigosComChamado = []
  ocorrencias.forEach((oc) => {
    if (!codigosComChamado.includes(oc.elevador)) {
      codigosComChamado.push(oc.elevador)
    }
  })
  const rankingElevadores = codigosComChamado
    .map((codigo) => ({
      texto: nomeDoLocal(codigo),
      valor: ocorrencias.filter((oc) => oc.elevador === codigo).length,
      ultimos30: contarOcorrenciasDoElevador(codigo, ocorrencias),
    }))
    .sort((a, b) => b.valor - a.valor)
    .slice(0, 5)

  const porTecnico = tecnicos.map((t) => {
    const doTecnico = resolvidas.filter((oc) => oc.tecnicoId === t.id)
    return {
      nome: t.nome,
      resolvidos: doTecnico.length,
      mediaChegada: mediaEmMinutos(doTecnico, 'abertaEm', 'chegadaEm'),
    }
  })

  const maiorPrioridade = maiorValor(porPrioridade)
  const maiorTipo = maiorValor(porTipo)
  const maiorOrigem = maiorValor(porOrigem)
  const maiorElevador = maiorValor(rankingElevadores)

  return (
    <div className="indicadores-tela">
      <Cabecalho usuario={usuario} tela={tela} irPara={irPara} sair={sair} />

      <main className="indicadores-conteudo">
        <h1 className="titulo-h1">Indicadores</h1>
        <p className="texto-secundario">Calculados com todos os chamados registrados no sistema.</p>

        {ocorrencias.length === 0 ? (
          <p className="caixa-cinza">
            Ainda não há chamados. Os indicadores aparecem assim que o primeiro chamado for aberto.
          </p>
        ) : (
          <>
            <div className="indicadores-numeros">
              <div className="numero-cartao">
                <span className="numero-valor">{ocorrencias.length}</span>
                <span className="numero-texto">chamados no total</span>
              </div>
              <div className="numero-cartao">
                <span className="numero-valor">{abertas.length}</span>
                <span className="numero-texto">em aberto agora</span>
              </div>
              <div className="numero-cartao">
                <span className="numero-valor">{resolvidas.length}</span>
                <span className="numero-texto">resolvidos</span>
              </div>
              <div className="numero-cartao">
                <span className="numero-valor">{porcentagemNoPrazo === null ? 'sem dados' : porcentagemNoPrazo + '%'}</span>
                <span className="numero-texto">técnicos que chegaram no prazo</span>
              </div>
              <div className="numero-cartao">
                <span className="numero-valor">{totalRecusas}</span>
                <span className="numero-texto">recusas de técnicos</span>
              </div>
            </div>

            <div className="indicadores-blocos">
              <section className="bloco">
                <h2 className="bloco-titulo">Tempo médio</h2>
                <dl className="tempos m-0">
                  {tempos.map((t) => (
                    <div key={t.texto} className="tempos-linha">
                      <dt>{t.texto}</dt>
                      <dd>{t.valor === null ? 'sem dados ainda' : textoMinutos(t.valor)}</dd>
                    </div>
                  ))}
                </dl>
              </section>

              <section className="bloco">
                <h2 className="bloco-titulo">Elevadores com mais chamados</h2>
                <ul className="list-unstyled m-0">
                  {rankingElevadores.map((el) => (
                    <LinhaComBarra key={el.texto} texto={el.texto} valor={el.valor} maior={maiorElevador} destaque={el.ultimos30 >= 3} />
                  ))}
                </ul>
                {rankingElevadores.some((el) => el.ultimos30 >= 3) && (
                  <p className="texto-secundario mt-2 mb-0">
                    Barra amarela: 3 ou mais chamados em 30 dias. Vale marcar manutenção preventiva.
                  </p>
                )}
              </section>

              <section className="bloco">
                <h2 className="bloco-titulo">Por prioridade</h2>
                <ul className="list-unstyled m-0">
                  {porPrioridade.map((i) => (
                    <LinhaComBarra key={i.texto} texto={i.texto} valor={i.valor} maior={maiorPrioridade} />
                  ))}
                </ul>
              </section>

              <section className="bloco">
                <h2 className="bloco-titulo">Por tipo</h2>
                <ul className="list-unstyled m-0">
                  {porTipo.map((i) => (
                    <LinhaComBarra key={i.texto} texto={i.texto} valor={i.valor} maior={maiorTipo} />
                  ))}
                </ul>
              </section>

              <section className="bloco">
                <h2 className="bloco-titulo">Como o chamado chegou</h2>
                <ul className="list-unstyled m-0">
                  {porOrigem.map((i) => (
                    <LinhaComBarra key={i.texto} texto={i.texto} valor={i.valor} maior={maiorOrigem} />
                  ))}
                </ul>
              </section>

              <section className="bloco">
                <h2 className="bloco-titulo">Técnicos</h2>
                <table className="tabela-tecnicos">
                  <thead>
                    <tr>
                      <th>Técnico</th>
                      <th>Resolvidos</th>
                      <th>Média até chegar</th>
                    </tr>
                  </thead>
                  <tbody>
                    {porTecnico.map((t) => (
                      <tr key={t.nome}>
                        <td>{t.nome}</td>
                        <td>{t.resolvidos}</td>
                        <td>{t.mediaChegada === null ? 'sem dados' : textoMinutos(t.mediaChegada)}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </section>
            </div>
          </>
        )}
      </main>
    </div>
  )
}

export default Indicadores
