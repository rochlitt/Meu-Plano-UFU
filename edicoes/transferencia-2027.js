/* =====================================================================
   Edição: Transferência Facultativa UFU 2027
   O edital de 2027 ainda não saiu. O formato abaixo é o do último edital
   publicado: Edital DIRPS nº 40/2025, Transferência Facultativa 2025-2
   (Portal Seleção, 11/07/2025, com a retificação de 15/07/2025):
   - prova objetiva com 15 questões de Língua Portuguesa e uma redação,
     duração máxima de 2 horas, a mesma prova para todos os cursos;
   - 1ª etapa (prova) classificatória e eliminatória; 2ª etapa: análise
     documental para comprovar o vínculo ativo com a instituição de origem;
   - quem pode: estudantes que estão cursando uma graduação em curso afim
     ao pretendido, na UFU ou em outra instituição, com vínculo ativo;
   - afinidade: o Quadro 1 do edital divide os cursos em nove grandes áreas
     (I a IX) e o Anexo II diz quais áreas cada curso da UFU aceita.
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

    /* Provas anteriores para treinar (tela Provas anteriores). */
    provasAnteriores: {
      onde: 'Portal Seleção da UFU, na página da Transferência Facultativa: caderno de questões e gabarito definitivo.',
      link: 'https://www.portalselecao.ufu.br/',
      lista: [
        { id: 'transf-2025-2', nome: 'Transferência Facultativa 2025-2', data: '2025-08-17', formato: '15 questões de Língua Portuguesa e a redação, em até 2 horas', duracaoMin: 120, questoes: { por: 15 } }
      ]
    },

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

    /* Quadro 1 do edital: referencial dos cursos afins e respectivas áreas.
       "afins" é o texto do edital; "busca" traz outros nomes do mesmo curso
       para o app sugerir a área (o asterisco quer dizer "começa com").
       Curso fora do quadro: a pessoa escolhe pela grande área do CNPq. */
    areas: [
      { id: 'I', nome: 'Ciências Biológicas', afins: 'Ciências Biológicas, Ecologia, Biotecnologia, Biomedicina, Saúde Coletiva, Agronomia, Engenharia Agronômica, Zootecnia, Engenharia Ambiental, Engenharia Biomédica', busca: ['Biologia'] },
      { id: 'II', nome: 'Ciências Médicas e da Saúde', afins: 'Medicina, Odontologia, Farmácia, Enfermagem, Nutrição, Fonoaudiologia, Fisioterapia, Educação Física, Biomedicina, Terapia Ocupacional, Biotecnologia, Saúde Coletiva', busca: [] },
      { id: 'III', nome: 'Engenharias e Computação', afins: 'Engenharias (Química, Civil, de Minas, Mecânica, Elétrica, Biomédica, de Produção, Nuclear, Mecatrônica e Robótica, Sanitária, de Transportes, Naval e Oceânica, Aeroespacial, Aeronáutica, Têxtil, Cartográfica e Agrimensura), Computação, Sistemas de Informação',
        busca: ['Engenharia Química', 'Engenharia Civil', 'Engenharia de Minas', 'Engenharia Mecânica', 'Engenharia Elétrica', 'Engenharia Biomédica', 'Engenharia de Produção', 'Engenharia Nuclear', 'Engenharia Mecatrônica', 'Engenharia de Robótica', 'Engenharia Sanitária', 'Engenharia de Transportes', 'Engenharia Naval', 'Engenharia Naval e Oceânica', 'Engenharia Aeroespacial', 'Engenharia Aeronáutica', 'Engenharia Têxtil', 'Engenharia Cartográfica', 'Engenharia de Agrimensura', 'Engenharia de Agrimensura e Cartográfica', 'Engenharia Cartográfica e de Agrimensura', 'Ciência da Computação', 'Engenharia de Computação'] },
      { id: 'IV', nome: 'Ciências Agronômicas e Veterinárias', afins: 'Agronomia, Engenharia Agronômica, Medicina Veterinária, Zootecnia, Engenharia de Alimentos, Engenharia de Pesca, Engenharia Florestal, Tecnologia de Alimentos, Engenharia Ambiental', busca: ['Veterinária'] },
      { id: 'V', nome: 'Ciências Humanas', afins: 'Filosofia, Sociologia, Antropologia, História, Geografia, Ciências Sociais, Ciências Políticas, Teologia, Psicologia, Pedagogia, Relações Internacionais', busca: ['Ciência Política'] },
      { id: 'VI', nome: 'Linguagens e Artes', afins: 'Letras e suas habilidades, Artes Cênicas, Artes Visuais, Jornalismo, Teatro, Música, Dança, Tradução, Cinema, Design, Musicoterapia, Regência', busca: ['Letras*'] },
      { id: 'VII', nome: 'Ciências Matemáticas e Naturais', afins: 'Física, Química, Química Industrial, Física Médica, Física de Materiais, Geologia, Astronomia, Oceanografia, Estatística, Matemática', busca: [] },
      { id: 'VIII', nome: 'Ciências Socialmente Aplicáveis', afins: 'Direito, Administração, Design, Ciências Contábeis, Ciências Econômicas, Arquitetura e Urbanismo, Biblioteconomia, Arquivologia, Museologia, Arqueologia, Comunicação Social, Moda, Economia Doméstica, Turismo e Hotelaria, Serviço Social, Relações Públicas', busca: ['Economia', 'Turismo', 'Hotelaria', 'Publicidade e Propaganda'] },
      { id: 'IX', nome: 'Multidisciplinar: Engenharia, Tecnologia e Gestão', afins: 'Gestão da Informação', busca: [] }
    ],

    /* Anexo II do edital de 2025-2: cursos da UFU com vagas e as áreas de
       origem que cada um aceita. A lista de 2027 pode mudar. */
    fonteCursos: 'Anexo II do Edital DIRPS nº 40/2025 (Transferência 2025-2)',
    cursos: U.tabelaDeTransferencia('Edital DIRPS nº 40/2025, Anexo II', [
      ['ef', 'Educação Física', 'II'],
      ['ef', 'Fisioterapia', 'II'],
      ['glo', 'Agronomia', 'IV'],
      ['glo', 'Engenharia Aeronáutica', 'III IX'],
      ['glo', 'Engenharia Ambiental e Sanitária', 'III IV'],
      ['glo', 'Engenharia Mecânica', 'III IX'],
      ['glo', 'Engenharia Mecatrônica', 'III IX'],
      ['glo', 'Medicina Veterinária', 'IV'],
      ['glo', 'Zootecnia', 'IV'],
      ['sm', 'Administração', 'III V VIII IX'],
      ['sm', 'Arquitetura e Urbanismo', 'VIII'],
      ['sm', 'Artes Visuais', 'VI'],
      ['sm', 'Ciência da Computação', 'III VII IX'],
      ['sm', 'Ciências Contábeis', 'VIII IX'],
      ['sm', 'Ciências Econômicas', 'V VIII IX'],
      ['sm', 'Ciências Sociais', 'V VIII IX'],
      ['sm', 'Dança', 'I II III IV V VI VII VIII IX'],
      ['sm', 'Design', 'I II III IV V VI VII VIII IX'],
      ['sm', 'Direito', 'VIII IX'],
      ['sm', 'Engenharia Biomédica', 'III VII IX'],
      ['sm', 'Engenharia Civil', 'III IX'],
      ['sm', 'Engenharia de Computação', 'III IX'],
      ['sm', 'Engenharia de Controle e Automação', 'III IX'],
      ['sm', 'Engenharia Elétrica', 'III IX'],
      ['sm', 'Engenharia Eletrônica e de Telecomunicações', 'III IX'],
      ['sm', 'Engenharia Química', 'III IV VII IX'],
      ['sm', 'Estatística', 'III VII IX'],
      ['sm', 'Filosofia', 'I II III IV V VI VII VIII IX'],
      ['sm', 'Física', 'III VII'],
      ['sm', 'Física Médica', 'I II III IV VII'],
      ['sm', 'Geografia', 'V VIII IX'],
      ['sm', 'Gestão da Informação', 'III VIII'],
      ['sm', 'História', 'V'],
      ['sm', 'Jornalismo', 'V VI VIII IX'],
      ['sm', 'Letras - Espanhol e Literaturas de Língua Espanhola', 'V VI VIII'],
      ['sm', 'Letras - Francês e Literaturas de Língua Francesa', 'V VI VIII'],
      ['sm', 'Letras - Inglês e Literaturas da Língua Inglesa', 'V VI VIII'],
      ['sm', 'Letras - Língua Portuguesa com Domínio de Libras', 'V VI VIII'],
      ['sm', 'Letras - Português e Literaturas de Língua Portuguesa', 'V VI VIII'],
      ['sm', 'Matemática', 'III VII VIII IX'],
      ['sm', 'Música', 'VI'],
      ['sm', 'Pedagogia', 'V'],
      ['sm', 'Química', 'III VII'],
      ['sm', 'Química Industrial', 'III VII'],
      ['sm', 'Relações Internacionais', 'V VIII IX'],
      ['sm', 'Saúde Coletiva', 'II'],
      ['sm', 'Sistemas de Informação', 'III IX'],
      ['sm', 'Teatro', 'I II III IV V VI VII VIII IX'],
      ['sm', 'Tradução', 'I II III IV V VI VII VIII IX'],
      ['umu', 'Biomedicina', 'I II'],
      ['umu', 'Biotecnologia', 'I II IV'],
      ['umu', 'Ciências Biológicas', 'I II'],
      ['umu', 'Enfermagem', 'II'],
      ['umu', 'Medicina', 'II'],
      ['umu', 'Nutrição', 'II'],
      ['umu', 'Odontologia', 'II'],
      ['umu', 'Psicologia', 'V'],
      ['pat', 'Biotecnologia', 'I II IV'],
      ['pat', 'Engenharia de Alimentos', 'III IV VII IX'],
      ['pat', 'Engenharia Eletrônica e de Telecomunicações', 'III IV VII IX'],
      ['mc', 'Agronomia', 'I II IV'],
      ['mc', 'Engenharia de Agrimensura e Cartográfica', 'III IX'],
      ['mc', 'Engenharia Florestal', 'III IV VII IX'],
      ['mc', 'Geologia', 'III IV VII IX'],
      ['mc', 'Sistemas de Informação', 'III IV VII IX'],
      ['pon', 'Administração', 'III VIII IX'],
      ['pon', 'Ciências Biológicas', 'I II'],
      ['pon', 'Ciências Contábeis', 'I II VIII IX'],
      ['pon', 'Engenharia de Produção', 'III VIII IX'],
      ['pon', 'Física', 'III VII'],
      ['pon', 'Geografia', 'I II IV V VIII IX'],
      ['pon', 'História', 'V'],
      ['pon', 'Matemática', 'III VII VIII IX'],
      ['pon', 'Pedagogia', 'V'],
      ['pon', 'Química', 'III VII'],
      ['pon', 'Serviço Social', 'V VIII IX']
    ]),
    pesosPadrao: { por: 1, red: 1 },

    requisitos: [
      'Estar cursando uma graduação, na UFU ou em outra instituição, e manter o vínculo ativo: ele é conferido na análise de documentos.',
      'O curso de origem precisa ser afim ao curso pretendido, pelas grandes áreas do CNPq. O Quadro 1 do edital divide os cursos em nove áreas (I a IX), e o Anexo II diz quais áreas cada curso da UFU aceita. O app faz essa conferência com a tabela do último edital (2025-2).',
      'Só é possível concorrer a uma vaga: um curso, em um campus.',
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
      'Edital DIRPS nº 40/2025 (Transferência Facultativa 2025-2), com o Quadro 1 (áreas e cursos afins), o Anexo II (cursos e áreas de origem aceitas) e a retificação de 15/07/2025: portalselecao.ufu.br.',
      'Guia do Vestibular UFU 2026: conteúdos de Língua Portuguesa usados como base de estudo.'
    ]
  });
})(typeof window !== 'undefined' ? window : globalThis);
