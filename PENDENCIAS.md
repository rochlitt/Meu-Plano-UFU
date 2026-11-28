# Pendências

Lista do que falta fazer no Meu Plano UFU. Ao terminar um item, risque-o (`~~assim~~`) e anote a data.

## Próximas melhorias (sugeridas em 27/11/2026)

1. **Flashcards para fórmulas e datas.** Cartões curtos (frente e verso) por matéria, com a mesma revisão espaçada do caderno de erros. Bons para fórmulas de Física, Química e Matemática, datas de História e conceitos de Filosofia e Sociologia.
2. **Correção da redação pelos critérios da UFU.** Uma ficha com os critérios do edital para a própria pessoa (ou quem corrigir) dar a nota de cada item. Mostrar a evolução por critério, não só a nota final.
3. **Balanço semanal.** Um resumo da semana: horas estudadas, questões e acertos por matéria, erros anotados e resolvidos, provas feitas, comparado com a semana anterior. Pode aparecer no Início toda segunda-feira.

## O app em si (levantado em 28/11/2026)

1. **Backup automático.** Hoje os dados ficam só no Edge daquele computador, e o backup é manual (o app lembra depois de 7 dias). Fazer o app salvar sozinho uma cópia, de tempos em tempos, numa pasta escolhida (por exemplo, uma pasta do Google Drive no computador). Testar antes se o Edge permite isso com o app aberto direto do arquivo (`file://`). É o item mais importante: perder os dados é o pior que pode acontecer.
2. **Usar no celular.** Publicar no GitHub Pages (o repositório é público) para virar um app instalável no celular, que funciona sem internet. Os dados ficariam separados em cada aparelho, a não ser que haja um jeito de passar de um para o outro (arquivo ou código QR). Decisão maior: discutir antes de fazer.
3. **Prazos na agenda.** Botão para mandar os trabalhos e provas da faculdade e a data do vestibular para a agenda do Google ou do Outlook (arquivo `.ics`), para a agenda do celular avisar com o app fechado.
4. **Atalhos de teclado.** Por exemplo: espaço inicia ou pausa o cronômetro, N anota um erro, números trocam de tela.
5. **Imprimir o plano da semana** numa folha.
6. **Atualização automática.** Hoje é preciso baixar o `.zip` e extrair por cima da pasta antiga. Vem junto com o item 2.
7. **Menores:** busca em todo o app (hoje só em Conteúdos); revisão com leitor de tela; teste automático de salvar e restaurar o backup (conferir se já existe).

## A conferir

- **Provas anteriores: links diretos e divisão das questões.** Os sites com os cadernos estavam bloqueados quando a função foi feita (27/11/2026). Hoje o catálogo (`provasAnteriores` em `edicoes/*.js`) aponta para o Portal Seleção da UFU, e só a prova de 2026-2 vem com o número de questões de cada matéria. Falta:
  - conferir no Portal Seleção o link do caderno e do gabarito de cada prova;
  - preencher `questoes` e `duracaoMin` de 2025-2 e 2024-2 (formato antigo, em duas fases), ou separar as duas fases em duas provas;
  - pôr a data da prova de 2024-2 (está vazia);
  - acrescentar provas mais antigas da Transferência Facultativa, se houver.
- **Transferência Facultativa 2027.** O edital ainda não saiu. Quando sair, atualizar a data, o formato e a tabela de afinidade dos cursos (`edicoes/transferencia-2027.js`).
- **Vestibular 2027-2.** Se o documento de conteúdos de 2027-2 trouxer algo novo, atualizar a tabela de conteúdos.
