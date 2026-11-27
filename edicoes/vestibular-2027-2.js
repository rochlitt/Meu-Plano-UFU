/* =====================================================================
   Edição: Vestibular UFU 2027-2
   Fontes: Edital DIRPS nº 52/2026 e notícia "UFU publica edital do
   Vestibular 2027/2" (comunica.ufu.br, 01/10/2026). Pesos: Quadro de
   Pesos 2026/2 (o de 2027-2 deve ser conferido no Portal Seleção).

   Para criar a edição do ano seguinte: copie este arquivo, troque o id,
   as datas, as obras e os pesos, e acrescente o <script> no index.html.
   ===================================================================== */
(function (root) {
  'use strict';
  var U = root.UFU;

  U.registrarEdicao({
    id: 'vestibular-2027-2',
    tipo: 'vestibular',
    nome: 'Vestibular UFU 2027-2',
    curto: '2027-2',
    edital: 'Edital DIRPS nº 52/2026',
    situacao: 'Edital publicado em 30/09/2026',

    prova: {
      data: '2027-04-04',
      portoes: '08:45', fecha: '09:45', inicio: '10:00', fim: '15:30', duracao: '5h30',
      descricao: '65 questões objetivas e a redação, no mesmo dia',
      inscricoes: '18/01 a 18/02/2027',
      taxa: 'R$ 117,00',
      resultado1: '05/05/2027',
      classificacao: '14/06/2027',
      locais: 'Uberlândia, Patos de Minas, Monte Carmelo, Ituiutaba, Belo Horizonte, Goiânia e Ribeirão Preto'
    },

    // questões da prova objetiva por matéria (65 no total)
    questoes: { mat: 10, fis: 5, qui: 5, bio: 5, por: 10, lit: 5, lin: 5, his: 5, geo: 5, fil: 5, soc: 5 },
    linguaEstrangeira: ['Inglês', 'Espanhol', 'Francês'],

    /* Provas anteriores para treinar (tela Provas anteriores). O caderno de
       questões e o gabarito ficam no Portal Seleção da UFU, na página de cada
       processo. "questoes" é o número de questões de cada matéria; null quando
       o formato era outro: a pessoa confere no caderno e informa na correção.
       duracaoMin inclui a redação. */
    provasAnteriores: {
      onde: 'Portal Seleção da UFU, na página do processo: caderno de questões e gabarito definitivo.',
      link: 'https://www.portalselecao.ufu.br/',
      lista: [
        { id: 'vest-2026-2', nome: 'Vestibular UFU 2026-2', data: '2026-05-17', formato: '65 questões objetivas e a redação, no mesmo dia (o formato atual)', duracaoMin: 330, questoes: { mat: 10, fis: 5, qui: 5, bio: 5, por: 10, lit: 5, lin: 5, his: 5, geo: 5, fil: 5, soc: 5 } },
        { id: 'vest-2025-2', nome: 'Vestibular UFU 2025-2', data: '2025-04-27', formato: 'Formato anterior, em duas fases: confira no caderno quantas questões havia de cada matéria', duracaoMin: null, questoes: null },
        { id: 'vest-2024-2', nome: 'Vestibular UFU 2024-2', data: null, formato: 'Formato anterior, em duas fases: confira no caderno quantas questões havia de cada matéria', duracaoMin: null, questoes: null }
      ]
    },

    redacao: {
      generos: ['Carta de solicitação', 'Carta de reclamação', 'Carta aberta', 'Artigo de opinião', 'Resenha crítica', 'Relato'],
      criterios: [
        { id: 'tema', nome: 'Proposta temática', max: 20 },
        { id: 'genero', nome: 'Gênero discursivo', max: 20 },
        { id: 'leitura', nome: 'Leitura dos textos, diálogo e repertório', max: 8 },
        { id: 'coesao', nome: 'Coesão e coerência', max: 20 },
        { id: 'conv', nome: 'Convenções da escrita', max: 12 }
      ],
      total: 80,
      linhas: '15 a 34 linhas',
      zeros: 'Nota zero se fugir ao tema, errar o gênero, tiver menos de 15 linhas, copiar os textos de apoio, deixar marca de identificação ou promover discriminação. Nota zero elimina.'
    },

    obras: [
      { id: 'vida', titulo: 'Uma vida em segredo', autor: 'Autran Dourado', genero: 'Romance', base: 'lit.gen.narr', meta: '2026-12-20' },
      { id: 'invencao', titulo: 'Invenção e memória', autor: 'Lygia Fagundes Telles', genero: 'Contos', base: 'lit.gen.narr', meta: '2027-01-17' },
      { id: 'amor', titulo: 'O amor acaba', autor: 'Paulo Mendes Campos', genero: 'Crônicas', base: 'lit.gen.hibr', meta: '2027-02-07' },
      { id: 'frade', titulo: 'Auto do frade: poema para vozes', autor: 'João Cabral de Melo Neto', genero: 'Drama', base: 'lit.gen.drama', meta: '2027-02-21' },
      { id: 'coral', titulo: 'Coral e outros poemas', autor: 'Sophia de Mello Breyner Andresen', genero: 'Poesia lírica', base: 'lit.gen.lirico', meta: '2027-03-07' }
    ],

    // feriados e recessos sugeridos até a prova (editáveis em Ajustes)
    folgas: ['2026-12-24', '2026-12-25', '2026-12-31', '2027-01-01', '2027-02-08', '2027-02-09', '2027-03-26'],

    /* Quadro de pesos das disciplinas por curso, Vestibular 2027-2
       (Portal Seleção, 30/09/2026). Cada linha: campus, curso e os 12 pesos
       nesta ordem: Português, Literatura, Língua Estrangeira, Matemática,
       Física, Química, Biologia, Geografia, História, Filosofia, Sociologia
       e Redação. Na 1ª fase não há peso: ele entra no escore final.
       Ciência da Computação mantém o id 'cc' dos dados da versão 1.x. */
    cursos: U.tabelaDePesos('Quadro de Pesos 2027-2', [
      ['sm', 'Administração', '222111133333'],
      ['sm', 'Cibersegurança', '111322211113'],
      ['sm', 'Ciência da Computação', '111322211113', 'cc'],
      ['sm', 'Ciência de Dados e Estatística', '222311111113'],
      ['sm', 'Ciências Contábeis', '222111133333'],
      ['sm', 'Ciências Econômicas', '222111133333'],
      ['sm', 'Direito', '222111133333'],
      ['sm', 'Engenharia Biomédica', '111322211113'],
      ['sm', 'Engenharia Civil', '111322211113'],
      ['sm', 'Engenharia de Computação com Inteligência Artificial Aplicada', '111322211113'],
      ['sm', 'Engenharia de Controle e Automação', '222311111113'],
      ['sm', 'Engenharia Elétrica', '111322211113'],
      ['sm', 'Engenharia Eletrônica e de Telecomunicações', '111322211113'],
      ['sm', 'Engenharia Química', '111322211113'],
      ['sm', 'Gestão da Informação', '111311122223'],
      ['sm', 'Inteligência Artificial', '111322211113'],
      ['sm', 'Matemática', '111322211113'],
      ['sm', 'Música', '333111122223'],
      ['sm', 'Química Industrial', '111322211113'],
      ['sm', 'Relações Internacionais', '222111133333'],
      ['sm', 'Sistemas de Informação', '111322211113'],
      ['umu', 'Biomedicina', '111233311113'],
      ['umu', 'Biotecnologia', '111233311113'],
      ['umu', 'Ciências Biológicas', '111233311113'],
      ['umu', 'Enfermagem', '111233311113'],
      ['umu', 'Medicina', '111233311113'],
      ['umu', 'Nutrição', '111233311113'],
      ['umu', 'Odontologia', '111233311113'],
      ['umu', 'Psicologia', '222111133333'],
      ['glo', 'Agronomia', '111233311113'],
      ['glo', 'Engenharia Aeronáutica', '111322211113'],
      ['glo', 'Engenharia Ambiental e Sanitária', '111322211113'],
      ['glo', 'Engenharia Mecânica', '111322211113'],
      ['glo', 'Engenharia Mecatrônica', '111322211113'],
      ['glo', 'Medicina Veterinária', '111233311113'],
      ['glo', 'Zootecnia', '111233311113'],
      ['ef', 'Educação Física', '111133322223'],
      ['ef', 'Fisioterapia', '111233311113'],
      ['pon', 'Engenharia de Produção', '111322211113'],
      ['mc', 'Agronomia', '111233311113'],
      ['mc', 'Engenharia de Agrimensura e Cartográfica', '111322211113'],
      ['mc', 'Engenharia Florestal', '111322211113'],
      ['mc', 'Sistemas de Informação', '333211111113'],
      ['pat', 'Biotecnologia', '111233311113'],
      ['pat', 'Engenharia de Alimentos', '111233311113'],
      ['pat', 'Engenharia Eletrônica e de Telecomunicações', '111322211113']
    ]),
    pesosPadrao: { mat: 1, fis: 1, qui: 1, bio: 1, por: 1, lit: 1, lin: 1, his: 1, geo: 1, fil: 1, soc: 1, red: 1 },
    documentoPesos: 'Quadro de Pesos das Disciplinas por Curso (Portal Seleção)',

    simulado: {
      ini: '10:00', fim: '15:30',
      titulo: 'Simulado completo no horário real da UFU',
      sub: '65 questões + redação em 5h30',
      detalhe: ['Use uma prova anterior da UFU (o formato com 65 questões começou em 2026/2).', 'Faça das 10h às 15h30, como no dia da prova, com redação no fim.', 'Na segunda-feira haverá uma sessão de correção.', 'Registre o resultado por matéria em Desempenho > Simulados.']
    },
    miniSimulados: [
      { t: 'Ciências da Natureza', q: '15 questões (5 de Física, 5 de Química, 5 de Biologia)' },
      { t: 'Matemática', q: '10 questões de Matemática + 5 de Física' },
      { t: 'Ciências Humanas', q: '20 questões (História, Geografia, Filosofia, Sociologia)' },
      { t: 'Linguagens', q: '20 questões (Português, Literatura, Língua estrangeira)' }
    ],
    diagnostico: {
      descricao: 'a prova oficial UFU 2026/2 (a primeira no formato de 65 questões), em duas tardes, mais uma redação',
      dias: [['A'], ['B', 'R']],
      partes: {
        A: { h: 6, discs: ['por', 'lit', 'lin', 'his', 'geo', 'fil', 'soc'], titulo: 'Diagnóstico parte 1: Linguagens e Humanas', sub: 'Português 10, Literatura 5, Língua estrangeira 5, História 5, Geografia 5, Filosofia 5, Sociologia 5', detalhe: ['Use a prova oficial da UFU 2026/2 (primeira no formato de 65 questões), disponível no Portal Seleção.', 'Resolva só as 40 questões dessas matérias, sem consulta e sem pressa.', 'Chute com critério quando não souber e marque essas questões.', 'Confira o gabarito e registre os acertos em Desempenho > Simulados (tipo diagnóstico).'] },
        B: { h: 4, discs: ['mat', 'fis', 'qui', 'bio'], titulo: 'Diagnóstico parte 2: Matemática e Natureza', sub: 'Matemática 10, Física 5, Química 5, Biologia 5', detalhe: ['Mesma prova da parte 1: as 25 questões restantes.', 'Sem consulta. Marque as questões chutadas.', 'Registre os acertos por matéria em Desempenho > Simulados.'] },
        R: { h: 2, titulo: 'Diagnóstico: redação', sub: 'Uma das propostas da prova 2026/2', detalhe: ['Escreva a redação em até 50 min.', 'Depois, avalie pela grade da UFU (80 pontos) e registre em Desempenho > Redação.'] },
        C: { titulo: 'Corrigir o diagnóstico e registrar', sub: 'Gabarito oficial + registro no app', detalhe: ['Confira o gabarito oficial.', 'Registre os acertos por matéria em Desempenho > Simulados (tipo diagnóstico).', 'Em Conteúdos, marque como nível 3 os assuntos que você já domina: isso libera tempo para as outras matérias.'] }
      }
    },

    textos: {
      comoFunciona: [
        '<b>1ª fase:</b> soma simples dos acertos nas 65 questões, sem peso. Uma questão de Sociologia vale o mesmo que uma de Matemática para passar de fase.',
        '<b>2ª fase:</b> a redação (80 pontos), corrigida só para quem se classificar na 1ª fase (até 6 vezes o número de vagas de cada curso e modalidade).',
        '<b>Nota final:</b> cada matéria vira um escore padronizado (a posição em relação aos outros candidatos do mesmo curso), multiplicado pelo peso do curso. A redação também entra com peso.',
        '<b>Redação zero elimina.</b> Fugir do tema, errar o gênero ou escrever menos de 15 linhas dá zero.',
        'Desempate: redação, depois Português, depois Matemática.'
      ]
    },

    fontes: [
      'Edital DIRPS nº 52/2026: Concurso Seletivo Vestibular UFU 2027-2 (datas, formato, redação, cálculo da nota).',
      'Guia do Vestibular UFU 2026: conteúdos programáticos e quadro de pesos por curso.',
      'Comunica UFU, "UFU publica edital do Vestibular 2027/2" (01/10/2026): cronograma e lista oficial das obras.',
      'Portal Seleção UFU (portalselecao.ufu.br): documentos da edição, provas anteriores e gabaritos.'
    ]
  });
})(typeof window !== 'undefined' ? window : globalThis);
