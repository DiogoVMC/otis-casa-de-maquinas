# Casa de Máquinas

Central web para registrar, priorizar e acompanhar ocorrências de elevadores, do chamado da portaria até o encerramento confirmado pela central.

Projeto do **Challenge FIAP 2026 com a OTIS** (Engenharia de Software).

> **Situação atual:** MVP funcionando. O sistema começa vazio, como uma empresa no primeiro dia: só com o cadastro de usuários, técnicos, prédios e elevadores. Todo chamado é criado de verdade pela portaria (QR) ou pela central (ligação). Por orientação do tutor, o projeto não usa banco de dados: os dados ficam em JSON no próprio navegador (localStorage).

## Tecnologias

| Parte | Tecnologia |
|---|---|
| Telas | React + Vite |
| Layout | CSS próprio + Bootstrap 5 |
| Dados | Arrays de objetos em JavaScript, salvos em JSON no navegador (localStorage) |
| QR Code | `qrcode` (gera as etiquetas) e `html5-qrcode` (lê pela câmera) |
| Hospedagem | Vercel |

## Como rodar no computador

Precisa ter o **Node.js** instalado.

```bash
# 1. Instalar as dependências do site
npm install

# 2. Abrir o site
npm run dev
```

Abra `http://localhost:5173`.

## Como testar o fluxo completo

Dá para testar numa aba só (entrando e saindo) ou em **duas abas do mesmo navegador**, uma na central e outra no técnico: uma aba vê na hora o que a outra fez.

1. **Técnico:** em **Entrar**, use `(11) 98000-1111` / `demo1234` (Carlos) e toque em **Ficar disponível**. Saia.
2. **Portaria:** em **Ler QR do elevador**, aponte a câmera para uma etiqueta (as etiquetas ficam na central, em **Etiquetas QR**) ou digite o código, por exemplo `EL-0418`. Escolha o que aconteceu. A tela passa a mostrar o andamento, a conversa e o botão de ligar para o suporte.
3. **Central:** entre com `admin@casademaquinas.com` / `demo1234`, abra o chamado e envie o Carlos.
4. **Técnico:** aceite (ou recuse com motivo). Toque em **Cheguei**, leia o QR do mesmo elevador e mande o relatório.
5. **Central:** confira o relatório e encerre, ou devolva dizendo o que falta.
6. **Indicadores:** veja os números calculados com os chamados feitos.

Outros testes:
- **QR de outro elevador** na chegada: o sistema recusa.
- **Ler o QR de um elevador que já tem chamado aberto:** abre o acompanhamento desse chamado em vez de criar outro.
- **Recusa:** a central decide se aceita (volta para "Esperando técnico") ou mantém o técnico (vai direto para "A caminho").
- **Trocar técnico:** livre antes do aceite, com motivo depois do aceite e bloqueado depois que o técnico leu o QR.
- **Registrar ligação:** botão na central, com validação dos campos.
- **Começar do zero:** link no fim da tela inicial.

## Regras implementadas

| Regra | Onde |
|---|---|
| Prioridade automática pelo tipo (preso é P1, pedido do cliente é P4) | `src/dados/regras.js`, função `calcularPrioridade` |
| Hospital sobe um nível de prioridade | `calcularPrioridade` |
| Fila ordenada por prioridade e tempo de espera | `ordenarFila` |
| Só técnico disponível e sem chamado pode ser enviado | `situacaoDoTecnico` |
| Técnico precisa aceitar; se recusar, a central decide | `App.jsx`, função `acoes` |
| Troca de técnico com motivo depois do aceite | `Despacho.jsx`, função `trocar` |
| Chegada só com o QR do elevador certo | `Tecnico.jsx`, função `lerQr` |
| O técnico não encerra sozinho: a central confere o relatório | `App.jsx`, função `acoes` |
| Não abre dois chamados para o mesmo elevador | `chamadoAbertoDoElevador` |
| Alerta de reincidência (3 ou mais chamados em 30 dias) | `contarOcorrenciasDoElevador` |
| Tudo o que acontece fica no histórico do chamado | `App.jsx`, função `atualizarOcorrencia` |
| Indicadores calculados com os chamados reais | `Indicadores.jsx` |

## Próximas funcionalidades

Ainda não fazem parte do MVP e ficam para as próximas versões:

- Cadastro e edição de prédios, elevadores e técnicos pela central (hoje o cadastro inicial fica em `src/dados/dadosIniciais.js`)
- Servidor e banco de dados, para cada pessoa usar o próprio celular com os dados sincronizados
- Notificação no celular do técnico quando chegar um chamado
- Distância e rota do técnico até o prédio por GPS

## Usuários de teste

| Perfil | Login | Senha |
|---|---|---|
| Admin | admin@casademaquinas.com | demo1234 |
| Operador | operador@casademaquinas.com | demo1234 |
| Técnico (Carlos Mendes) | (11) 98000-1111 | demo1234 |
| Técnico (Rafael Souza) | (11) 98000-2222 | demo1234 |

## Estrutura de pastas

```text
src/
  index.css                 estilos universais (cores, fontes, espaços, botões)
  App.jsx                   guarda os dados, faz o login e troca as telas
  dados/
    dadosIniciais.js        cadastro: usuários, técnicos, prédios e elevadores
    regras.js               regras do sistema (prioridade, prazos, reincidência, QR...)
    armazenamento.js        salva e carrega os dados no navegador (localStorage)
  components/
    Cabecalho.jsx           faixa amarela, logo, abas da central e Sair
    Andamento.jsx           barra com as 6 etapas do chamado
    Conversa.jsx            conversa do chamado (central, técnico e portaria)
    LeitorQr.jsx            leitor de QR pela câmera, com opção de digitar o código
    JanelaRegistrarLigacao.jsx
  pages/
    Inicio.jsx              primeira tela: Abrir chamado ou Entrar
    Login.jsx               login único (central com e-mail, técnico com celular)
    Portaria.jsx            abrir chamado pelo QR e acompanhar o atendimento
    Despacho.jsx            fila e chamado selecionado (central)
    Indicadores.jsx         números para a gestão (só admin)
    Etiquetas.jsx           etiquetas QR dos elevadores para imprimir
    Tecnico.jsx             celular do técnico
```

Cada componente e cada página tem o seu próprio arquivo `.css` ao lado.

## Guia de estilo

Os valores vêm do protótipo no Figma e ficam todos como variáveis em `src/index.css`. Se uma cor ou fonte mudar, muda só lá.

- **Fonte:** a do próprio aparelho (Roboto/Samsung no Android, San Francisco no iPhone, Segoe UI no Windows). O sistema fica com cara de aplicativo do celular e não depende de baixar fonte.
- **Cores:** a tela é quase toda preto e branco. Cor só aparece quando quer dizer algo (prioridade, status, alerta). O amarelo é só a faixa de 4 px do topo e a linha selecionada.
- **Prioridade:** sempre escrita com texto (P1–P4), não só com cor.
- **Mobile first:** o CSS é escrito primeiro para o celular; os `@media (min-width: 761px)` e `(min-width: 1101px)` acrescentam as colunas no tablet e no computador. Botões com no mínimo 44 px de altura.

## Convenção de nomes

- Tudo o que criamos (classes, variáveis do CSS, componentes, props e dados) é escrito **em português**.
  Ex.: `--cor-primaria`, `--espaco-16`, `.titulo-h1`, `.btn-principal`, `Cabecalho`, `mostrarJanela`.
- Termos que são o **nome oficial** de algo no HTML, no CSS ou no Bootstrap ficam como estão.
  Ex.: `link`, `hover`, `btn`, `label`, e as classes do Bootstrap (`d-flex`, `form-control`).
- As classes têm nome pela **função**, não pelo tipo. Ex.: `.janela-cancelar` em vez de `.janela-botao`.
