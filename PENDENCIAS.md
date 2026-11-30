# Pendências

Lista do que falta fazer no Meu Plano UFU. Ao terminar um item, risque-o (`~~assim~~`) e anote a data.

## Próximas melhorias (sugeridas em 27/11/2026)

1. ~~**Flashcards para fórmulas e datas.**~~ Feito em 30/11/2026 (`js/cartoes.js`, tela Cartões de memória): criar à mão, virar cartão a partir do caderno de erros, importar do Anki, revisão espaçada (Errei, Difícil, Fácil) com limite de novos por dia e revisão do dia junto com o caderno. A ver com o uso: se o limite de 15 novos e os intervalos estão bons.
2. **Correção da redação pelos critérios da UFU.** Uma ficha com os critérios do edital para a própria pessoa (ou quem corrigir) dar a nota de cada item. Mostrar a evolução por critério, não só a nota final.
3. **Balanço semanal.** Um resumo da semana: horas estudadas, questões e acertos por matéria, erros anotados e resolvidos, provas feitas, comparado com a semana anterior. Pode aparecer no Início toda segunda-feira.

## O app em si (levantado em 28/11/2026)

1. ~~**Backup automático.**~~ Feito em 28/11/2026 (`js/backup.js`): pasta escolhida em Ajustes, cópia mais recente a cada mudança, uma por dia (14 guardadas) e cópia à parte antes de apagar ou restaurar. **Falta conferir no Edge do Windows** (o teste automático simula a pasta): escolher uma pasta do Google Drive, fechar e abrir o app e ver se ele pede a permissão de novo.
2. **Usar no celular (iPhone e Android).** Ideia do Lucas (28/11/2026): quando o projeto estiver mais maduro, uma versão para o celular. Caminho: publicar no GitHub Pages (o repositório é público) como app instalável (PWA): no iPhone, pelo Safari, botão Compartilhar > "Adicionar à Tela de Início"; no Android, pelo Chrome, "Instalar app". Abre em tela cheia, com ícone, e funciona sem internet. Pontos a resolver: as telas no tamanho do celular (já não há rolagem lateral em 390 px, mas o uso com o dedo precisa de revisão); os dados ficam separados em cada aparelho, então é preciso um jeito de passar de um para o outro (arquivo ou código QR); e no iPhone não existe o backup automático em pasta (o Safari não tem essa função), então lá o backup seria pelo botão de compartilhar o arquivo. Decisão maior: discutir antes de fazer.
3. **Prazos na agenda.** Botão para mandar os trabalhos e provas da faculdade e a data do vestibular para a agenda do Google ou do Outlook (arquivo `.ics`), para a agenda do celular avisar com o app fechado.
4. **Atalhos de teclado.** Por exemplo: espaço inicia ou pausa o cronômetro, N anota um erro, números trocam de tela.
5. **Imprimir o plano da semana** numa folha.
6. **Atualização automática.** Desde 30/11/2026, o `Atualizar.bat` baixa a versão nova do GitHub por cima da pasta (dois cliques). Falta: o app avisar sozinho, ao abrir, que há versão nova. No celular vem junto com o item 2.
7. ~~**Revisão da interface.**~~ Feita em 28/11/2026: atividade de agora em destaque (Início e Hoje), horário passado sinalizado, prioridade só quando difere do resto do dia, menu em grupos, barra no pé da tela do celular, botão + Registrar, Conteúdos com um cartão por matéria e blocos da Semana que abrem o dia.
8. **Menores:** busca em todo o app (hoje só em Conteúdos); revisão com leitor de tela; teste automático de salvar e restaurar o backup (conferir se já existe).

## A conferir

- **Provas anteriores: links diretos e divisão das questões.** Os sites com os cadernos estavam bloqueados quando a função foi feita (27/11/2026). Hoje o catálogo (`provasAnteriores` em `edicoes/*.js`) aponta para o Portal Seleção da UFU, e só a prova de 2026-2 vem com o número de questões de cada matéria. Falta:
  - conferir no Portal Seleção o link do caderno e do gabarito de cada prova;
  - preencher `questoes` e `duracaoMin` de 2025-2 e 2024-2 (formato antigo, em duas fases), ou separar as duas fases em duas provas;
  - pôr a data da prova de 2024-2 (está vazia);
  - acrescentar provas mais antigas da Transferência Facultativa, se houver.
- **Transferência Facultativa 2027.** O edital ainda não saiu. Quando sair, atualizar a data, o formato e a tabela de afinidade dos cursos (`edicoes/transferencia-2027.js`).
- **Vestibular 2027-2.** Se o documento de conteúdos de 2027-2 trouxer algo novo, atualizar a tabela de conteúdos.
