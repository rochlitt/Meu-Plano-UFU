/* =====================================================================
   Edição: Transferência Facultativa UFU 2027
   O edital de 2027 ainda não saiu. O formato abaixo é o do último edital
   publicado (vagas ociosas do 2º semestre de 2025), segundo a notícia
   "UFU abre inscrições para mais de duas mil vagas remanescentes nos
   cursos de graduação" (comunica.ufu.br, 14/07/2025):
   - prova objetiva com 15 questões de Língua Portuguesa e uma redação,
     duração máxima de 2 horas, a mesma prova para todos os cursos;
   - 1ª etapa (prova) classificatória e eliminatória; 2ª etapa: análise
     documental para comprovar o vínculo ativo com a instituição de origem;
   - quem pode: estudantes que estão cursando uma graduação em curso afim
     ao pretendido, na UFU ou em outra instituição.
   Quando o edital novo sair, atualize as datas, a redação e os requisitos.
   ===================================================================== */
(function (root) {
  'use strict';
  var U = root.UFU;

  U.registrarEdicao({
    id: 'transferencia-2027',
    tipo: 'transferencia',
    nome: 'Transferência Facultativa UFU 2027',
    curto: 'Transferência 2027',
    edital: 'Edital ainda não publicado (formato do edital de 2025/2)',
    situacao: 'Aguardando o edital: datas a confirmar',

    prova: {
      data: null,              // a pessoa informa a data (ou uma estimativa) no primeiro acesso
      ultimaData: '2025-08-17', // data da última prova, para servir de referência
      portoes: '09:15', fecha: '10:00', inicio: '10:00', fim: '12:00', duracao: '2h',
      descricao: '15 questões de Língua Portuguesa e uma redação, em até 2 horas',
      inscricoes: 'a definir no edital',
      taxa: 'R$ 90,00 no último edital',
      locais: 'Uberlândia (no último edital)'
    },

    questoes: { por: 15 },
    linguaEstrangeira: null,

    /* O edital de transferência define a proposta e a grade da redação.
       Até ele sair, o app treina com os gêneros e a grade do vestibular. */
    redacao: {
      provisoria: true,
      generos: ['Carta de solicitação', 'Carta de reclamação', 'Carta aberta', 'Artigo de opinião', 'Resenha crítica', 'Relato'],
      criterios: [
        { id: 'tema', nome: 'Proposta temática', max: 20 },
        { id: 'genero', nome: 'Gênero discursivo', max: 20 },
        { id: 'leitura', nome: 'Leitura dos textos, diálogo e repertório', max: 8 },
        { id: 'coesao', nome: 'Coesão e coerência', max: 20 },
        { id: 'conv', nome: 'Convenções da escrita', max: 12 }
      ],
      total: 80,
      linhas: 'conforme o edital',
      zeros: 'Os critérios de nota zero são definidos no edital de transferência. Como treino, o app usa a grade do vestibular da UFU.'
    },

    obras: [],
    folgas: [],

    cursos: [],
    pesosPadrao: { por: 1, red: 1 },

    requisitos: [
      'Estar cursando uma graduação, na UFU ou em outra instituição, e manter o vínculo ativo: ele é conferido na análise de documentos.',
      'O curso de origem precisa ser afim ao curso pretendido. O edital traz, para cada curso da UFU, as áreas ou os cursos de origem aceitos: confira se o seu está na lista antes de se inscrever.',
      'A seleção tem duas etapas: a prova (classificatória e eliminatória) e depois a análise de documentos, só para quem for aprovado na prova.',
      'Quem já tem diploma de graduação concorre por outro edital, o de Portador de Diploma, com a mesma prova.'
    ],

    simulado: {
      ini: '10:00', fim: '12:00',
      titulo: 'Simulado no formato da transferência',
      sub: '15 questões de Português + redação em 2h',
      detalhe: ['Use uma prova anterior de transferência da UFU ou 15 questões de Português de vestibulares da UFU.', 'Faça em 2 horas seguidas, com a redação no fim, como no dia da prova.', 'Na segunda-feira haverá uma sessão de correção.', 'Registre os acertos em Desempenho > Simulados.']
    },
    miniSimulados: [
      { t: 'Língua Portuguesa', q: '15 questões de Português, cerca de 3 minutos cada' }
    ],
    diagnostico: {
      descricao: '15 questões de Português de uma prova anterior e uma redação, numa tarde',
      dias: [['A', 'R']],
      partes: {
        A: { h: 2, discs: ['por'], titulo: 'Diagnóstico: Língua Portuguesa', sub: '15 questões', detalhe: ['Use uma prova anterior de transferência da UFU ou as questões de Português de um vestibular da UFU.', 'Resolva sem consulta, em cerca de 45 minutos.', 'Confira o gabarito e registre os acertos em Desempenho > Simulados (tipo diagnóstico).'] },
        R: { h: 2, titulo: 'Diagnóstico: redação', sub: 'Uma proposta de prova anterior', detalhe: ['Escreva a redação em até 50 min.', 'Avalie pela grade de 80 pontos e registre em Desempenho > Redação.'] },
        C: { titulo: 'Corrigir o diagnóstico e registrar', sub: 'Gabarito + registro no app', detalhe: ['Refaça as questões que errou.', 'Em Conteúdos, marque como nível 3 os assuntos de Português que você já domina.'] }
      }
    },

    textos: {
      comoFunciona: [
        '<b>Prova:</b> 15 questões de Língua Portuguesa e uma redação, em até 2 horas. É a mesma prova para todos os cursos.',
        '<b>1ª etapa:</b> a prova, classificatória e eliminatória.',
        '<b>2ª etapa:</b> análise de documentos, só para quem foi aprovado na prova, para comprovar o vínculo ativo com a instituição de origem.',
        'Formato do último edital (2025/2). Confira o edital de 2027 quando ele for publicado: número de questões, redação e critérios podem mudar.'
      ]
    },

    fontes: [
      'Comunica UFU, "UFU abre inscrições para mais de duas mil vagas remanescentes nos cursos de graduação" (14/07/2025): formato da prova, etapas e requisitos.',
      'Portal Seleção UFU (portalselecao.ufu.br): editais de Transferência Facultativa, tabela de cursos de origem aceitos e provas anteriores.',
      'Guia do Vestibular UFU 2026: conteúdos de Língua Portuguesa usados como base de estudo.'
    ]
  });
})(typeof window !== 'undefined' ? window : globalThis);
