# Meu Plano UFU

Painel de estudos para o **Vestibular** e a **Transferência Facultativa** da UFU, com lembretes de trabalhos e provas da faculdade. Ele monta o cronograma de cada dia, adapta o plano ao seu desempenho e funciona sem internet: os dados ficam no seu computador.

![Tela inicial no tema Claro](docs/capturas/inicio-claro.png)

## O que ele faz

- **Cronograma adaptativo.** Todo dia o plano é refeito a partir dos pesos do seu curso, do número de questões de cada matéria, dos seus níveis em cada conteúdo, dos seus acertos recentes, das revisões vencidas e das entregas da faculdade. Cada decisão vem explicada (botão "Por quê?").
- **Animodoro.** Ciclos de estudo e pausa (50/20 min por padrão), com o cronômetro já ligado à atividade do cronograma.
- **Conteúdos do edital.** 684 subtópicos do programa oficial, com nível de domínio de 1 a 4 e revisões espaçadas.
- **Desempenho.** Questões e acertos por matéria, simulados, redações e tempo de estudo, com gráficos.
- **Provas anteriores.** Lista das provas da UFU para treinar, com onde baixar o caderno e o gabarito. O app conta o tempo real da prova e avisa no fim; na correção, você informa os acertos de cada matéria. O resultado entra nos simulados e ajusta o plano.
- **Caderno de erros.** Cada questão errada vira uma anotação (o que pedia, por que errou, como resolver) que volta para você refazer depois de 1, 3, 7 e 21 dias. Você tenta antes de ver a anotação; errou de novo, ela volta no dia seguinte e o conteúdo entra na revisão do planejador.
- **Cartões de memória.** Frente e verso para o que se decora: fórmulas, datas, conceitos. Uma anotação do caderno de erros vira cartão com um clique, e dá para importar do Anki. A revisão é espaçada (Errei volta amanhã; Difícil e Fácil espaçam cada vez mais, até 60 dias), com um limite de cartões novos por dia, e acontece junto com o caderno de erros: o Início avisa quantos erros e cartões há para hoje.
- **Faculdade.** Trabalhos e provas com prazo: as manhãs se organizam sozinhas até a entrega.
- **Obras literárias** da edição, com metas de leitura, análise e questões.
- **Vestibular ou transferência.** No primeiro acesso, você escolhe a prova, o curso que quer na UFU e, se estiver cursando, o curso atual. No vestibular, a lista tem os 46 cursos do Quadro de Pesos 2027-2, com o campus. Na transferência, o app confere a afinidade nas tabelas do último edital (Quadro 1 e Anexo II do Edital DIRPS nº 40/2025): diz se você pode concorrer ao curso escolhido e, se não puder, quais cursos aceitam o seu.
- **Temas e fundos.** Automático, Claro, Escuro e Flor, e nove fundos desenhados pelo próprio código, sem imagens, em dois estilos: Pixel ou ASCII (caracteres). O fundo vem parado, para não distrair do estudo; quem gosta liga o movimento no interruptor "Fundo em movimento", em **Ajustes > Aparência**.
- **A atividade de agora em destaque.** No Início e no Cronograma de hoje, a atividade do horário aparece primeiro, com o botão de iniciar; as que passaram do horário sem marcar ficam sinalizadas.
- **Registrar em um clique.** O botão **+ Registrar** (no alto do menu e no pé da tela do celular) anota questões resolvidas em três campos, com atalhos para anotar um erro ou somar tempo de estudo.
- **Menu em grupos** (Estudar, Treinar, Acompanhar, Outros) e **coluna recolhível**, que deixa só os ícones, com animação suave; o app lembra a escolha. No celular, a navegação fica numa barra no pé da tela (Início, Hoje, Registrar, Desempenho e Mais).
- **Backup** em um arquivo `.json` e um resumo do plano para colar em qualquer chat de IA, se quiser uma segunda opinião.
- **Backup automático.** Você escolhe uma pasta (de preferência uma pasta do Google Drive no computador) e o app grava sozinho a cópia mais recente a cada mudança e uma cópia de cada dia (ficam as 14 mais recentes). Antes de apagar tudo ou restaurar um backup, ele guarda uma cópia à parte. Funciona no Edge e no Chrome.

| Escuro com o fundo Águas-vivas | Flor com a coluna recolhida |
| --- | --- |
| ![Cronograma de hoje no tema Escuro](docs/capturas/hoje-escuro-aguas-vivas.png) | ![Semana no tema Flor com a coluna recolhida](docs/capturas/semana-flor-coluna-recolhida.png) |

![Escolha de tema e fundo em Ajustes](docs/capturas/aparencia.png)

## Como usar

O app é HTML, CSS e JavaScript puros: não precisa instalar nada nem compilar.

**No Windows (recomendado)**

1. Baixe o código (botão **Code > Download ZIP**) e extraia numa pasta definitiva, como `C:\app UFU`.
2. Dê dois cliques em `Criar atalho na Area de Trabalho.bat`. Ele cria um atalho que abre o app no Microsoft Edge, numa janela própria e retangular (16:10), como um aplicativo. O código do script está em `ferramentas/criar-atalho.ps1`.
3. Abra pelo atalho **Meu Plano UFU**.
4. Para atualizar depois, dê dois cliques em `Atualizar.bat`: ele baixa a versão mais nova do GitHub e põe por cima da pasta (`ferramentas/atualizar.ps1`). Os dados continuam, porque ficam no navegador.

**Em outro sistema:** abra o `index.html` no Chrome ou no Edge.

Os dados ficam no navegador em que você abriu o app. Use sempre o mesmo navegador e faça backup em **Ajustes > Salvar backup**, ou ligue o **backup automático** no mesmo lugar. O [LEIA-ME.txt](LEIA-ME.txt) traz o passo a passo completo, os cuidados com os dados e como atualizar sem perder nada.

## Edições

Cada processo seletivo é uma **edição**, com as próprias datas, formato de prova, obras, redação, pesos, cursos e simulados. Elas ficam na pasta [`edicoes/`](edicoes), um arquivo por prova:

| Arquivo | Edição |
| --- | --- |
| `edicoes/vestibular-2027-2.js` | Vestibular UFU 2027-2 (Edital DIRPS nº 52/2026), com o Quadro de Pesos 2027-2 completo |
| `edicoes/transferencia-2027.js` | Transferência Facultativa 2027. Usa o último edital (Edital DIRPS nº 40/2025: 15 questões de Português e redação, Quadro 1 e Anexo II) até o novo sair. |

Para uma prova nova:

1. Copie o arquivo da edição anterior.
2. Atualize os dados.
3. Inclua o arquivo no `index.html`, antes do `js/planejador.js`.

Quem usa o app troca de edição em **Ajustes > Prova e curso** e mantém níveis, histórico e pendências.

## Estrutura

```
index.html            página e ordem dos scripts
css/app.css           estrutura visual (valores do tema Flor)
css/temas.css         temas Claro e Escuro e ajustes para o fundo animado
js/dados.js           disciplinas, subtópicos e registro de edições
edicoes/              uma edição por processo seletivo
js/planejador.js      motor de planejamento (também roda no Node)
js/nucleo.js          armazenamento, gráficos e cronômetro
js/telas.js           painel, cronograma de hoje e semana
js/telas2.js          conteúdos, desempenho, faculdade, obras, estratégia e ajustes
js/perfil.js          primeiro acesso, prova e curso, afinidade da transferência
js/provas.js          provas anteriores e caderno de erros
js/cartoes.js         cartões de memória (flashcards)
js/backup.js          backup automático numa pasta escolhida
js/temas.js           temas e fundos animados (canvas)
js/lateral.js         coluna lateral recolhível
js/navegacao.js       barra do celular e registro rápido
testes/               testes do planejador e das telas
PENDENCIAS.md         o que falta fazer (melhorias e o que conferir)
LICENSE               licença do código (MIT)
```

## Testes

```bash
node testes/planejador.test.js
```

Simula semanas de uso nas duas edições e confere que os planos são gerados sem erro, só com as matérias de cada edição.

```bash
node testes/telas.test.js
```

Abre o app num navegador sem janela, passa por todas as telas e pelos dois caminhos do primeiro acesso, mede a coluna lateral quadro a quadro ao recolher e abrir e confere o fundo (parado por padrão, o interruptor de movimento e o estilo ASCII) e faz uma prova anterior inteira: tempo, aviso do fim, correção, erros no caderno e a revisão deles. Liga o backup automático numa pasta e confere as cópias, a permissão pedida de novo e as falhas. Por fim, com o relógio numa terça às 14:20, confere a atividade de agora em destaque, o registro rápido, Conteúdos por matéria, o bloco da semana que abre o dia e a barra do celular, sem rolagem para o lado. E os cartões de memória: criar, importar do Anki, limite de novos por dia, revisão pelo teclado, revisão junto com o caderno e "Virar cartão". Precisa do [Playwright](https://playwright.dev) com o Chromium (`npm install playwright` e `npx playwright install chromium`).

## Avisos

- Este projeto não é oficial da UFU. Datas, pesos e regras vêm dos editais publicados. Confira sempre no [Portal Seleção](https://portalselecao.ufu.br).
- A lista de cursos e as áreas aceitas na transferência são as do edital de 2025-2, o último publicado. O edital de 2027 pode mudar a lista: confira antes de se inscrever.
- Para um curso que não está na lista, escolha "Outro curso" e informe os pesos em **Ajustes > Pesos**.

## Licença e créditos

Feito por Lucas Rocha Rodrigues. © 2026 Lucas Rocha Rodrigues.

O código está sob a [licença MIT](LICENSE): qualquer pessoa pode usar, copiar, modificar e distribuir, desde que mantenha o aviso de direitos autorais e o texto da licença em todas as cópias.

As fontes Fraunces e Nunito, embutidas em `css/fontes.css`, não fazem parte dessa licença: continuam sob a SIL Open Font License 1.1, dos autores delas.
