# Pendências

Lista do que falta fazer no Meu Plano UFU. Ao terminar um item, risque-o (`~~assim~~`) e anote a data.

## Próximas melhorias (sugeridas em 27/11/2026)

1. **Flashcards para fórmulas e datas.** Cartões curtos (frente e verso) por matéria, com a mesma revisão espaçada do caderno de erros. Bons para fórmulas de Física, Química e Matemática, datas de História e conceitos de Filosofia e Sociologia.
2. **Correção da redação pelos critérios da UFU.** Uma ficha com os critérios do edital para a própria pessoa (ou quem corrigir) dar a nota de cada item. Mostrar a evolução por critério, não só a nota final.
3. **Balanço semanal.** Um resumo da semana: horas estudadas, questões e acertos por matéria, erros anotados e resolvidos, provas feitas, comparado com a semana anterior. Pode aparecer no Início toda segunda-feira.

## A conferir

- **Provas anteriores: links diretos e divisão das questões.** Os sites com os cadernos estavam bloqueados quando a função foi feita (27/11/2026). Hoje o catálogo (`provasAnteriores` em `edicoes/*.js`) aponta para o Portal Seleção da UFU, e só a prova de 2026-2 vem com o número de questões de cada matéria. Falta:
  - conferir no Portal Seleção o link do caderno e do gabarito de cada prova;
  - preencher `questoes` e `duracaoMin` de 2025-2 e 2024-2 (formato antigo, em duas fases), ou separar as duas fases em duas provas;
  - pôr a data da prova de 2024-2 (está vazia);
  - acrescentar provas mais antigas da Transferência Facultativa, se houver.
- **Transferência Facultativa 2027.** O edital ainda não saiu. Quando sair, atualizar a data, o formato e a tabela de afinidade dos cursos (`edicoes/transferencia-2027.js`).
- **Vestibular 2027-2.** Se o documento de conteúdos de 2027-2 trouxer algo novo, atualizar a tabela de conteúdos.
