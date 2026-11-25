/* =====================================================================
   Meu Plano UFU — dados permanentes: disciplinas e conteúdos
   Fonte dos conteúdos: Guia do Vestibular UFU 2026 (conteúdos
   programáticos, estáveis há várias edições).
   O que muda a cada ano (datas, formato, obras, pesos, cursos) fica nos
   arquivos da pasta edicoes/. Cada edição se registra com
   UFU.registrarEdicao() e o app ativa uma delas com UFU.ativarEdicao().
   Cada linha = um subtópico rastreável. "esf" = minutos estimados para
   sair do nível 1 e chegar ao nível 3 (estimativa de planejamento).
   ===================================================================== */
(function (root) {
  'use strict';

  var DISCIPLINAS = [
    { id: 'mat', nome: 'Matemática',          curto: 'Mat',  cor: '#F6A6C1', q: 10, peso: 3, area: 'Matemática' },
    { id: 'fis', nome: 'Física',              curto: 'Fís',  cor: '#C9B6F2', q: 5,  peso: 2, area: 'Natureza' },
    { id: 'qui', nome: 'Química',             curto: 'Quí',  cor: '#A3D9E8', q: 5,  peso: 2, area: 'Natureza' },
    { id: 'bio', nome: 'Biologia',            curto: 'Bio',  cor: '#AEDDBB', q: 5,  peso: 2, area: 'Natureza' },
    { id: 'por', nome: 'Português',           curto: 'Port', cor: '#F8CBA0', q: 10, peso: 1, area: 'Linguagens' },
    { id: 'lit', nome: 'Literatura',          curto: 'Lit',  cor: '#F1B6DA', q: 5,  peso: 1, area: 'Linguagens' },
    { id: 'lin', nome: 'Língua estrangeira',  curto: 'LE',   cor: '#BCD0F5', q: 5,  peso: 1, area: 'Linguagens' },
    { id: 'his', nome: 'História',            curto: 'His',  cor: '#EBCBA6', q: 5,  peso: 1, area: 'Humanas' },
    { id: 'geo', nome: 'Geografia',           curto: 'Geo',  cor: '#C8E6A8', q: 5,  peso: 1, area: 'Humanas' },
    { id: 'fil', nome: 'Filosofia',           curto: 'Filo', cor: '#DCC8EC', q: 5,  peso: 1, area: 'Humanas' },
    { id: 'soc', nome: 'Sociologia',          curto: 'Soc',  cor: '#F4D88A', q: 5,  peso: 1, area: 'Humanas' },
    { id: 'red', nome: 'Redação',             curto: 'Red',  cor: '#F5ACA6', q: 0,  peso: 3, area: 'Redação' },
    { id: 'fac', nome: 'Faculdade',           curto: 'Fac',  cor: '#D6D3E0', q: 0,  peso: 0, area: 'Faculdade' },
    { id: 'sim', nome: 'Simulado',            curto: 'Sim',  cor: '#CDBDF0', q: 0,  peso: 0, area: 'Simulado', interno: true },
    { id: 'ger', nome: 'Geral',               curto: 'Geral', cor: '#EBD3DE', q: 0, peso: 0, area: 'Geral', interno: true }
  ];

  var NIVEIS = [
    { n: 1, nome: 'Não estudado',                 desc: 'Ainda não comecei a estudar esse conteúdo.' },
    { n: 2, nome: 'Em aprendizado',               desc: 'Já comecei, mas ainda não consigo resolver questões sem ajuda.' },
    { n: 3, nome: 'Aprendido, preciso praticar',  desc: 'Entendo a teoria e resolvo questões básicas, mas ainda erro.' },
    { n: 4, nome: 'Domínio',                      desc: 'Resolvo questões de vários níveis, inclusive de vestibular, sem consulta.' }
  ];

  var PRIORIDADES = { A: 'Alta', M: 'Média', B: 'Baixa' };

  /* ---------- helper ---------- */
  var TOPICOS = [];
  function bloco(disc, conteudo, linhas) {
    linhas.forEach(function (r) {
      TOPICOS.push({ id: r[0], disc: disc, conteudo: conteudo, sub: r[1], prio: r[2], pre: r[3] || [], esf: r[4] || 30, obs: r[5] || '' });
    });
  }

  /* =========================== MATEMÁTICA =========================== */
  bloco('mat', 'Conjuntos numéricos', [
    ['mat.num.nat', 'Números naturais e inteiros', 'M', [], 25],
    ['mat.num.primos', 'Números primos e compostos', 'M', ['mat.num.nat'], 25],
    ['mat.num.mdc', 'Decomposição em fatores primos, divisibilidade, MDC e MMC', 'A', ['mat.num.primos'], 35],
    ['mat.num.racirr', 'Números racionais e irracionais', 'M', ['mat.num.nat'], 25],
    ['mat.num.oper', 'Operações, representação decimal, dízimas periódicas, ordem e valor absoluto', 'M', ['mat.num.racirr'], 35]
  ]);
  bloco('mat', 'Conjuntos e análise combinatória', [
    ['mat.conj.repr', 'Caracterização e representação de conjuntos; pertinência e inclusão', 'M', [], 25],
    ['mat.conj.oper', 'Operações entre conjuntos', 'M', ['mat.conj.repr'], 30],
    ['mat.comb.pfc', 'Princípio Fundamental da Contagem', 'A', [], 35],
    ['mat.comb.arr', 'Arranjos', 'A', ['mat.comb.pfc'], 30],
    ['mat.comb.perm', 'Permutações (simples e com repetição)', 'A', ['mat.comb.pfc'], 35],
    ['mat.comb.comb', 'Combinações', 'A', ['mat.comb.arr'], 40],
    ['mat.comb.binom', 'Binômio de Newton', 'B', ['mat.comb.comb'], 35]
  ]);
  bloco('mat', 'Razões e proporções', [
    ['mat.raz.regra3', 'Grandezas proporcionais e regras de três', 'A', ['mat.num.oper'], 35],
    ['mat.raz.porc', 'Porcentagem', 'A', ['mat.raz.regra3'], 30],
    ['mat.raz.juros', 'Juros simples e juros compostos', 'A', ['mat.raz.porc'], 40]
  ]);
  bloco('mat', 'Funções', [
    ['mat.fun.nocao', 'Noção de função; funções injetoras, sobrejetoras e bijetoras', 'A', ['mat.conj.repr'], 40],
    ['mat.fun.graf', 'Representação de funções em gráficos no plano cartesiano', 'A', ['mat.fun.nocao'], 35],
    ['mat.fun.afim', 'Função linear e função afim', 'A', ['mat.fun.graf'], 40],
    ['mat.fun.quad', 'Função quadrática', 'A', ['mat.fun.afim'], 55],
    ['mat.fun.mod', 'Função modular', 'M', ['mat.fun.afim'], 40],
    ['mat.fun.exp', 'Função exponencial', 'A', ['mat.fun.graf', 'mat.num.oper'], 45],
    ['mat.fun.log', 'Função logarítmica (logaritmos e propriedades)', 'A', ['mat.fun.exp'], 55],
    ['mat.fun.eqineq', 'Equações e inequações com funções; conjunto solução', 'A', ['mat.fun.quad', 'mat.fun.exp'], 55],
    ['mat.fun.cresc', 'Funções crescentes e decrescentes; funções pares e ímpares', 'M', ['mat.fun.graf'], 30],
    ['mat.fun.transl', 'Translação de gráficos', 'M', ['mat.fun.quad'], 25],
    ['mat.fun.refl', 'Reflexão de gráficos', 'M', ['mat.fun.transl'], 25],
    ['mat.fun.compinv', 'Função composta e função inversa', 'A', ['mat.fun.nocao'], 40],
    ['mat.fun.trig', 'Funções trigonométricas', 'M', ['mat.trig.idf'], 45]
  ]);
  bloco('mat', 'Progressões', [
    ['mat.prog.pa', 'Progressão aritmética', 'A', ['mat.fun.afim'], 40],
    ['mat.prog.pg', 'Progressão geométrica', 'A', ['mat.prog.pa', 'mat.fun.exp'], 45]
  ]);
  bloco('mat', 'Geometria plana', [
    ['mat.gpl.paral', 'Paralelismo, perpendicularismo, congruência e semelhança', 'A', [], 40],
    ['mat.gpl.tales', 'Teoremas de Tales e de Pitágoras', 'A', ['mat.gpl.paral'], 35],
    ['mat.gpl.rel', 'Relações métricas em triângulos', 'A', ['mat.gpl.tales'], 40],
    ['mat.gpl.polcirc', 'Relações métricas em polígonos regulares e círculos', 'M', ['mat.gpl.rel'], 40],
    ['mat.gpl.area', 'Áreas de triângulos e quadriláteros', 'A', ['mat.gpl.tales'], 40],
    ['mat.gpl.areapol', 'Áreas de polígonos regulares, regiões e setores circulares', 'M', ['mat.gpl.area', 'mat.gpl.polcirc'], 40]
  ]);
  bloco('mat', 'Trigonometria', [
    ['mat.trig.arcos', 'Arcos e ângulos: graus e radianos', 'A', [], 30],
    ['mat.trig.tri', 'Relações trigonométricas no triângulo retângulo', 'A', ['mat.gpl.tales'], 35],
    ['mat.trig.idf', 'Identidades trigonométricas fundamentais', 'M', ['mat.trig.arcos', 'mat.trig.tri'], 40],
    ['mat.trig.adicao', 'Fórmulas de adição, subtração, duplicação e bissecção de arcos', 'M', ['mat.trig.idf'], 45],
    ['mat.trig.leis', 'Leis do seno e do cosseno', 'A', ['mat.trig.tri'], 40]
  ]);
  bloco('mat', 'Matrizes, determinantes e sistemas lineares', [
    ['mat.mtz.oper', 'Matrizes: classificação, igualdade, operações e propriedades', 'A', [], 40],
    ['mat.mtz.det', 'Determinantes de ordem até 3 e suas propriedades', 'A', ['mat.mtz.oper'], 40],
    ['mat.mtz.inv', 'Matriz inversa', 'M', ['mat.mtz.det'], 30],
    ['mat.mtz.assoc', 'Matriz associada a um sistema linear', 'M', ['mat.mtz.oper'], 25],
    ['mat.mtz.sist', 'Resolução e discussão de sistemas lineares', 'A', ['mat.mtz.assoc', 'mat.mtz.det'], 50]
  ]);
  bloco('mat', 'Geometria espacial', [
    ['mat.ges.pos', 'Paralelismo e perpendicularismo entre retas e planos', 'B', ['mat.gpl.paral'], 30],
    ['mat.ges.prisma', 'Áreas e volumes de prismas e cilindros', 'A', ['mat.gpl.area'], 45],
    ['mat.ges.pir', 'Áreas e volumes de pirâmides e cones', 'A', ['mat.ges.prisma'], 45],
    ['mat.ges.tronco', 'Troncos de pirâmide e de cone', 'M', ['mat.ges.pir'], 35],
    ['mat.ges.esfera', 'Esfera: área e volume', 'M', ['mat.gpl.areapol'], 30],
    ['mat.ges.inscr', 'Inscrição e circunscrição de sólidos', 'M', ['mat.ges.pir', 'mat.ges.esfera'], 40]
  ]);
  bloco('mat', 'Probabilidade e estatística', [
    ['mat.prob.espaco', 'Probabilidade: espaço amostral e eventos', 'A', ['mat.comb.pfc', 'mat.conj.oper'], 35],
    ['mat.prob.uniao', 'Probabilidade da união e da interseção de eventos', 'A', ['mat.prob.espaco'], 40],
    ['mat.prob.suc', 'Probabilidade em experimentos aleatórios sucessivos', 'A', ['mat.prob.uniao'], 40],
    ['mat.est.graf', 'Interpretação de gráficos e distribuição de frequência', 'A', [], 30],
    ['mat.est.central', 'Medidas de tendência central: média, mediana e moda', 'A', ['mat.est.graf'], 30],
    ['mat.est.disp', 'Medidas de dispersão: amplitude, variância e desvio padrão', 'M', ['mat.est.central'], 35]
  ]);
  bloco('mat', 'Geometria analítica plana', [
    ['mat.gan.reta', 'Coordenadas cartesianas e equação da reta', 'A', ['mat.fun.afim'], 45],
    ['mat.gan.circ', 'Equação da circunferência', 'A', ['mat.gan.reta'], 40],
    ['mat.gan.ineq', 'Regiões determinadas por inequações do primeiro grau', 'B', ['mat.gan.reta'], 30],
    ['mat.gan.dist', 'Distâncias entre pontos e entre ponto e reta; ângulos entre retas', 'A', ['mat.gan.reta'], 40],
    ['mat.gan.inters', 'Interseções entre retas e interpretação geométrica de sistemas lineares', 'M', ['mat.gan.reta', 'mat.mtz.sist'], 35],
    ['mat.gan.posrel', 'Posições relativas de retas, pontos e circunferências', 'M', ['mat.gan.circ', 'mat.gan.dist'], 40]
  ]);
  bloco('mat', 'Números complexos, polinômios e equações algébricas', [
    ['mat.cpx.alg', 'Números complexos: forma algébrica e operações', 'M', ['mat.num.oper'], 40],
    ['mat.cpx.trig', 'Números complexos: forma trigonométrica e 1ª fórmula de De Moivre', 'B', ['mat.cpx.alg', 'mat.trig.arcos'], 40],
    ['mat.pol.oper', 'Polinômios: grau, propriedades e operações', 'M', [], 40],
    ['mat.pol.raizes', 'Raízes reais e complexas de equações algébricas', 'M', ['mat.pol.oper', 'mat.cpx.alg'], 40],
    ['mat.pol.girard', 'Relações entre coeficientes e raízes', 'M', ['mat.pol.raizes'], 35],
    ['mat.pol.fator', 'Decomposição em fatores irredutíveis de 1º e 2º graus', 'B', ['mat.pol.raizes'], 30],
    ['mat.pol.tfa', 'Teorema Fundamental da Álgebra', 'B', ['mat.pol.raizes'], 20]
  ]);

  /* ============================= FÍSICA ============================= */
  bloco('fis', 'Forças em sistemas mecânicos', [
    ['fis.f.vet', 'Grandezas vetoriais e escalares', 'A', [], 50, 'Base de toda a Física: soma e decomposição de vetores.'],
    ['fis.f.mov', 'Forças em movimentos retilíneos e curvilíneos', 'A', ['fis.f.vet'], 100, 'Pré-requisito implícito: noções de cinemática (velocidade, aceleração, MRU, MRUV e movimento circular). Estude só o necessário para as questões.'],
    ['fis.f.int', 'Forças internas e externas', 'M', ['fis.f.vet'], 35],
    ['fis.f.newton', 'Leis de Newton e suas aplicações', 'A', ['fis.f.vet'], 100],
    ['fis.f.tipos', 'Tipos de força: tração, peso, elástica, normal, atrito, de campo e de contato', 'A', ['fis.f.newton'], 90],
    ['fis.f.equil', 'Equilíbrio de partículas, sistemas mecânicos e corpos rígidos', 'M', ['fis.f.tipos'], 80]
  ]);
  bloco('fis', 'Energia e trabalho', [
    ['fis.e.trab', 'Trabalho e relação entre trabalho e energia', 'A', ['fis.f.newton'], 70],
    ['fis.e.formas', 'Energia cinética, potencial e mecânica', 'A', ['fis.e.trab'], 70],
    ['fis.e.transf', 'Transformações de energia', 'A', ['fis.e.formas'], 45],
    ['fis.e.forcas', 'Forças conservativas, não conservativas e dissipativas', 'M', ['fis.e.formas'], 40],
    ['fis.e.sist', 'Sistemas conservativos, não conservativos e dissipativos', 'M', ['fis.e.forcas'], 45],
    ['fis.e.pot', 'Potência e rendimento', 'A', ['fis.e.trab'], 50]
  ]);
  bloco('fis', 'Dinâmica impulsiva', [
    ['fis.i.imp', 'Impulso e momento linear', 'M', ['fis.f.newton'], 50],
    ['fis.i.rel', 'Relações entre impulso e momento linear', 'M', ['fis.i.imp'], 40],
    ['fis.i.sist', 'Impulso e momento linear em sistemas de partículas', 'B', ['fis.i.rel'], 40],
    ['fis.i.cons', 'Conservação do momento linear', 'M', ['fis.i.rel'], 50],
    ['fis.i.col', 'Colisões', 'M', ['fis.i.cons', 'fis.e.formas'], 60]
  ]);
  bloco('fis', 'Calor e temperatura', [
    ['fis.t.equil', 'Equilíbrio térmico e propagação de calor', 'A', [], 40],
    ['fis.t.escalas', 'Escalas termométricas e zero absoluto', 'M', [], 40],
    ['fis.t.prop', 'Condução, convecção e irradiação', 'A', ['fis.t.equil'], 40],
    ['fis.t.calesp', 'Calor específico, capacidade térmica e calor latente', 'A', ['fis.t.equil'], 60],
    ['fis.t.trocas', 'Trocas de calor e mudanças de fase', 'A', ['fis.t.calesp'], 70],
    ['fis.t.equiv', 'Equivalente mecânico da caloria', 'B', ['fis.t.calesp', 'fis.e.formas'], 25],
    ['fis.t.sistemas', 'Trocas de calor em sistemas fechados e abertos', 'M', ['fis.t.trocas'], 40]
  ]);
  bloco('fis', 'Gases ideais e leis da termodinâmica', [
    ['fis.g.estado', 'Variáveis de estado e equação geral dos gases perfeitos', 'A', ['fis.t.escalas'], 60],
    ['fis.g.transf', 'Transformações isotérmica, isobárica, isométrica e adiabática', 'A', ['fis.g.estado'], 60],
    ['fis.g.trab', 'Trabalho e energia em transformações gasosas', 'M', ['fis.g.transf'], 50],
    ['fis.g.lei1', 'Primeira Lei da Termodinâmica', 'A', ['fis.g.trab'], 60],
    ['fis.g.lei2', 'Segunda Lei da Termodinâmica', 'M', ['fis.g.lei1'], 40],
    ['fis.g.carnot', 'Ciclo de Carnot', 'M', ['fis.g.lei2'], 40],
    ['fis.g.maq', 'Máquinas térmicas e motores a combustão', 'M', ['fis.g.lei2'], 40],
    ['fis.g.entropia', 'Entropia', 'B', ['fis.g.lei2'], 30],
    ['fis.g.reais', 'Gases reais e ideais', 'B', ['fis.g.estado'], 25]
  ]);
  bloco('fis', 'Princípios gerais da ondulatória', [
    ['fis.o.class', 'Classificação e caracterização das ondas', 'A', [], 40],
    ['fis.o.grand', 'Comprimento de onda, frequência, período e velocidade de propagação', 'A', ['fis.o.class'], 50],
    ['fis.o.mecem', 'Ondas mecânicas e eletromagnéticas', 'M', ['fis.o.class'], 30],
    ['fis.o.somluz', 'Som e luz', 'M', ['fis.o.grand'], 40]
  ]);
  bloco('fis', 'Fenômenos ondulatórios e da luz', [
    ['fis.l.refl', 'Reflexão e espelhos', 'A', ['fis.o.somluz'], 70],
    ['fis.l.refr', 'Refração, índice de refração e lei da refração', 'A', ['fis.l.refl', 'mat.trig.tri'], 70],
    ['fis.l.lentes', 'Lentes', 'M', ['fis.l.refr'], 70],
    ['fis.l.difr', 'Difração e interferência', 'M', ['fis.o.grand'], 40],
    ['fis.l.young', 'Experiência de Young', 'B', ['fis.l.difr'], 35]
  ]);
  bloco('fis', 'Ondas eletromagnéticas', [
    ['fis.em.espectro', 'Espectro eletromagnético', 'A', ['fis.o.mecem'], 35],
    ['fis.em.ger', 'Geração, emissão e propagação de ondas eletromagnéticas', 'M', ['fis.em.espectro'], 35],
    ['fis.em.inter', 'Interações da radiação com a matéria', 'M', ['fis.em.espectro'], 35],
    ['fis.em.riscos', 'Riscos e benefícios das radiações', 'M', ['fis.em.inter'], 25],
    ['fis.em.quant', 'Quantização de energia e física quântica', 'M', ['fis.em.espectro'], 40],
    ['fis.em.foto', 'Efeito fotoelétrico', 'M', ['fis.em.quant'], 40]
  ]);
  bloco('fis', 'Geração, transporte, distribuição e consumo de energia', [
    ['fis.en.prod', 'Produção de energia elétrica: sistemas e equipamentos', 'M', ['fis.e.transf'], 35],
    ['fis.en.transp', 'Transporte, distribuição e consumo de energia elétrica', 'M', ['fis.en.prod', 'fis.el.pot'], 35],
    ['fis.en.fontes', 'Fontes de energia renováveis e não renováveis', 'A', [], 30],
    ['fis.en.impactos', 'Impactos sociais e ambientais do uso de energia', 'M', ['fis.en.fontes'], 25],
    ['fis.en.estufa', 'Efeito estufa e aquecimento global', 'M', ['fis.en.fontes'], 25]
  ]);
  bloco('fis', 'Interações eletromagnéticas e equipamentos elétricos/eletrônicos', [
    ['fis.el.carga', 'Carga elétrica, eletrização, condutores e isolantes', 'A', [], 50],
    ['fis.el.semi', 'Semicondutores tipo P e tipo N', 'B', ['fis.el.carga'], 25],
    ['fis.el.campo', 'Força elétrica, campo elétrico e potencial elétrico', 'A', ['fis.el.carga', 'fis.f.vet'], 90],
    ['fis.el.equil', 'Sistemas com cargas em equilíbrio e equilíbrio eletrostático', 'B', ['fis.el.campo'], 40],
    ['fis.el.corr', 'Corrente elétrica e circuitos elétricos', 'A', ['fis.el.campo'], 100],
    ['fis.el.pot', 'Potência e energia em dispositivos elétricos e eletrônicos', 'A', ['fis.el.corr'], 60],
    ['fis.el.disp', 'Dispositivos elétricos e eletrônicos comuns', 'M', ['fis.el.corr'], 30],
    ['fis.el.mag', 'Campo magnético e suas fontes', 'M', ['fis.el.corr'], 60],
    ['fis.el.forcamag', 'Forças magnéticas', 'M', ['fis.el.mag'], 60],
    ['fis.el.motores', 'Motores elétricos', 'B', ['fis.el.forcamag'], 25],
    ['fis.el.inducao', 'Indução eletromagnética, geradores e transformadores', 'M', ['fis.el.mag'], 60]
  ]);
  bloco('fis', 'Partículas elementares, astronomia e gravitação', [
    ['fis.a.part', 'Partículas elementares e interações fundamentais', 'B', [], 30],
    ['fis.a.hist', 'Visão histórica e epistemológica da astronomia', 'B', [], 25],
    ['fis.a.universo', 'Surgimento do universo e do sistema solar; ciclo de vida das estrelas', 'B', [], 30],
    ['fis.a.kepler', 'Leis de Kepler e Lei da Gravitação Universal', 'A', ['fis.f.newton'], 60],
    ['fis.a.orbitas', 'Movimento de planetas e satélites naturais e artificiais', 'M', ['fis.a.kepler'], 45],
    ['fis.a.relat', 'Conceitos básicos da relatividade restrita', 'B', [], 35]
  ]);

  /* ============================= QUÍMICA ============================ */
  bloco('qui', 'O estudo da matéria', [
    ['qui.m.conc', 'Conceitos fundamentais; propriedades gerais e específicas', 'A', [], 40],
    ['qui.m.estados', 'Estados físicos e suas mudanças', 'A', ['qui.m.conc'], 35],
    ['qui.m.class', 'Classificação da matéria: substâncias puras e misturas', 'A', ['qui.m.conc'], 35],
    ['qui.m.sist', 'Sistemas homogêneos e heterogêneos', 'M', ['qui.m.class'], 25],
    ['qui.m.sep', 'Processos de separação de misturas', 'A', ['qui.m.sist'], 45]
  ]);
  bloco('qui', 'Modelos representativos da constituição da matéria', [
    ['qui.a.hist', 'História do atomismo e da teoria atômica', 'B', [], 25],
    ['qui.a.modelos', 'Modelos de Dalton, Thomson, Rutherford e Rutherford-Bohr', 'A', ['qui.a.hist'], 45],
    ['qui.a.repr', 'Representação do átomo e das partículas subatômicas', 'A', ['qui.a.modelos'], 30]
  ]);
  bloco('qui', 'A tabela periódica', [
    ['qui.t.znum', 'Número atômico, número de massa e elemento químico', 'A', ['qui.a.repr'], 30],
    ['qui.t.isot', 'Isótopos e suas aplicações', 'M', ['qui.t.znum'], 25],
    ['qui.t.config', 'Configuração eletrônica', 'A', ['qui.t.znum'], 40],
    ['qui.t.pauling', 'Diagrama de Linus Pauling', 'A', ['qui.t.config'], 25],
    ['qui.t.org', 'Organização e história da tabela periódica', 'M', ['qui.t.znum'], 25],
    ['qui.t.grupos', 'Grupos e períodos; relação com a configuração eletrônica', 'A', ['qui.t.pauling', 'qui.t.org'], 35],
    ['qui.t.prop', 'Propriedades periódicas: raio, energia de ionização, eletronegatividade', 'A', ['qui.t.grupos'], 50],
    ['qui.t.radio', 'Estabilidade nuclear e radioatividade', 'M', ['qui.t.znum'], 35],
    ['qui.t.emissoes', 'Emissões alfa, beta e gama; tempo de meia-vida', 'M', ['qui.t.radio'], 45],
    ['qui.t.fusao', 'Fusão, fissão nuclear e transmutação', 'M', ['qui.t.radio'], 30]
  ]);
  bloco('qui', 'Propriedades dos materiais e ligações químicas', [
    ['qui.l.octeto', 'Gases nobres, estabilidade e modelo do octeto', 'A', ['qui.t.grupos'], 30],
    ['qui.l.modelos', 'Modelos de ligação: iônica, covalente e metálica', 'A', ['qui.l.octeto'], 60],
    ['qui.l.lewis', 'Fórmulas representacionais e fórmula de Lewis', 'A', ['qui.l.modelos'], 40],
    ['qui.l.geom', 'Geometria molecular', 'A', ['qui.l.lewis'], 50],
    ['qui.l.polar', 'Polaridade e forças intermoleculares', 'A', ['qui.l.geom', 'qui.t.prop'], 60],
    ['qui.l.propmat', 'Propriedades dos materiais: estados físicos, pontos de fusão e ebulição, condutibilidade, solubilidade', 'A', ['qui.l.polar'], 45],
    ['qui.l.dissoc', 'Dissociação e ionização', 'M', ['qui.l.modelos'], 30],
    ['qui.l.subst', 'Substâncias simples, compostas e alotrópicas', 'M', ['qui.m.class'], 25]
  ]);
  bloco('qui', 'Compostos inorgânicos: ácidos, bases, sais e óxidos', [
    ['qui.i.arrhenius', 'Teoria de Arrhenius (ácidos e bases)', 'A', ['qui.l.dissoc'], 45],
    ['qui.i.eqdiss', 'Equações de dissociação e ionização', 'M', ['qui.i.arrhenius'], 30],
    ['qui.i.nomen', 'Nomenclatura de compostos inorgânicos', 'A', ['qui.i.arrhenius'], 50],
    ['qui.i.neutr', 'Reações de neutralização', 'A', ['qui.i.arrhenius'], 40],
    ['qui.i.forca', 'Solubilidade e força dos compostos inorgânicos', 'M', ['qui.i.arrhenius'], 35],
    ['qui.i.oxidos', 'Óxidos: propriedades, conceituação e classificação', 'M', ['qui.i.nomen'], 40]
  ]);
  bloco('qui', 'Grandezas químicas', [
    ['qui.g.massas', 'Massas atômica e molecular', 'A', ['qui.t.znum'], 30],
    ['qui.g.mol', 'Mol e constante de Avogadro', 'A', ['qui.g.massas'], 40],
    ['qui.g.molar', 'Massa molar', 'A', ['qui.g.mol'], 30]
  ]);
  bloco('qui', 'Aspectos quali e quantitativos das reações químicas', [
    ['qui.r.evid', 'Evidências e conceito de reação química', 'M', [], 25],
    ['qui.r.balanc', 'Equação química: representação e balanceamento', 'A', ['qui.r.evid'], 40],
    ['qui.r.leis', 'Leis ponderais (Lavoisier e Proust) e lei volumétrica (Gay-Lussac)', 'M', ['qui.r.balanc'], 35],
    ['qui.r.esteq', 'Cálculos estequiométricos', 'A', ['qui.r.balanc', 'qui.g.molar'], 90]
  ]);
  bloco('qui', 'Soluções', [
    ['qui.s.solv', 'Soluto e solvente', 'M', [], 20],
    ['qui.s.coef', 'Coeficiente de solubilidade e tipos de saturação', 'A', ['qui.s.solv'], 35],
    ['qui.s.curvas', 'Curvas de solubilidade', 'A', ['qui.s.coef'], 35],
    ['qui.s.conc', 'Concentração: g/L, mol/L, porcentagem e ppm', 'A', ['qui.g.molar'], 60],
    ['qui.s.dil', 'Diluição de soluções', 'A', ['qui.s.conc'], 40],
    ['qui.s.col', 'Coloides e suspensões', 'B', ['qui.s.solv'], 20]
  ]);
  bloco('qui', 'Efeitos coligativos', [
    ['qui.col.efeitos', 'Tonoscopia, ebulioscopia, crioscopia e pressão osmótica', 'M', ['qui.s.conc'], 50]
  ]);
  bloco('qui', 'Termoquímica', [
    ['qui.tq.calor', 'Calor de reação; processos endotérmicos e exotérmicos', 'A', ['qui.r.balanc'], 35],
    ['qui.tq.entalpia', 'Entalpia e variação de entalpia', 'A', ['qui.tq.calor'], 40],
    ['qui.tq.hess', 'Lei de Hess, entalpias padrão e energia de ligação', 'A', ['qui.tq.entalpia'], 60]
  ]);
  bloco('qui', 'Cinética química', [
    ['qui.ci.taxa', 'Taxa de reação e teoria das colisões', 'A', ['qui.r.balanc'], 40],
    ['qui.ci.lei', 'Lei da ação das massas; etapas e ordem das reações', 'M', ['qui.ci.taxa'], 45],
    ['qui.ci.fatores', 'Fatores que influenciam a velocidade das reações', 'A', ['qui.ci.taxa'], 35]
  ]);
  bloco('qui', 'Equilíbrio químico', [
    ['qui.eq.kc', 'Reações em equilíbrio e constante de equilíbrio (Kc)', 'A', ['qui.ci.lei'], 60],
    ['qui.eq.lechat', 'Princípio de Le Chatelier', 'A', ['qui.eq.kc'], 45],
    ['qui.eq.ph', 'Equilíbrio iônico da água; pH e pOH', 'A', ['qui.eq.kc', 'mat.fun.log'], 60],
    ['qui.eq.hidrolise', 'Hidrólise de sais e soluções tampão', 'M', ['qui.eq.ph'], 45],
    ['qui.eq.kps', 'Produto de solubilidade', 'B', ['qui.eq.kc', 'qui.s.coef'], 35]
  ]);
  bloco('qui', 'Eletroquímica', [
    ['qui.el.nox', 'Número de oxidação e reações de oxirredução', 'A', ['qui.l.modelos'], 50],
    ['qui.el.agentes', 'Agentes redutor e oxidante', 'A', ['qui.el.nox'], 25],
    ['qui.el.espont', 'Reações espontâneas e tabela de potenciais de redução', 'A', ['qui.el.agentes'], 40],
    ['qui.el.pilhas', 'Pilhas: conceito, notação e cálculo de ddp', 'A', ['qui.el.espont'], 60],
    ['qui.el.eletrolise', 'Reações não espontâneas e eletrólise', 'M', ['qui.el.pilhas'], 60]
  ]);
  bloco('qui', 'Química dos compostos do carbono', [
    ['qui.o.hist', 'Histórico da química orgânica', 'B', [], 15],
    ['qui.o.hibr', 'Estruturas de moléculas orgânicas e hibridação do carbono', 'A', ['qui.l.geom'], 45],
    ['qui.o.cadeias', 'Cadeias carbônicas', 'A', ['qui.o.hibr'], 40]
  ]);
  bloco('qui', 'Compostos orgânicos', [
    ['qui.o.funcoes', 'Funções orgânicas e nomenclatura IUPAC', 'A', ['qui.o.cadeias'], 100, 'Conteúdo longo: estude uma função por vez (hidrocarbonetos, oxigenadas, nitrogenadas, haletos).'],
    ['qui.o.prop', 'Propriedades dos compostos orgânicos', 'A', ['qui.o.funcoes', 'qui.l.polar'], 45],
    ['qui.o.acidobase', 'Teorias ácido-base de Brønsted-Lowry e de Lewis', 'M', ['qui.o.funcoes', 'qui.i.arrhenius'], 40],
    ['qui.o.polim', 'Polímeros naturais e sintéticos', 'M', ['qui.o.funcoes'], 40]
  ]);
  bloco('qui', 'Isomeria', [
    ['qui.o.isoplana', 'Isomeria plana', 'M', ['qui.o.funcoes'], 40],
    ['qui.o.isogeo', 'Isomeria geométrica', 'M', ['qui.o.isoplana'], 35],
    ['qui.o.isooptica', 'Isomeria óptica', 'M', ['qui.o.isoplana'], 40]
  ]);
  bloco('qui', 'Reações orgânicas', [
    ['qui.o.subst', 'Reações de substituição: halogenação, nitração e sulfonação', 'M', ['qui.o.funcoes'], 45],
    ['qui.o.adicao', 'Reações de adição: hidrogenação, halogenação, hidratação, entre outras', 'M', ['qui.o.funcoes'], 45],
    ['qui.o.ester', 'Esterificação, transesterificação e hidrólise', 'A', ['qui.o.funcoes'], 45]
  ]);
  bloco('qui', 'Produção industrial envolvendo produtos químicos', [
    ['qui.ind.metal', 'Metalurgia: obtenção e aplicações de metais e ligas', 'B', ['qui.el.nox'], 30],
    ['qui.ind.pilhas', 'Pilhas comerciais e combustíveis', 'M', ['qui.el.pilhas'], 30],
    ['qui.ind.prod', 'Produção industrial de etanol, metanol, plásticos, soda cáustica e hipoclorito de sódio', 'B', ['qui.o.funcoes'], 35],
    ['qui.ind.impactos', 'Impactos socioambientais da indústria química', 'M', [], 25]
  ]);
  bloco('qui', 'Atividade de mineração no Brasil e no mundo', [
    ['qui.min.extr', 'Extração de minérios', 'B', [], 20],
    ['qui.min.amb', 'Características ambientais e socioambientais da mineração', 'M', ['qui.min.extr'], 25]
  ]);
  bloco('qui', 'Impacto ambiental da atividade química', [
    ['qui.amb.atm', 'Poluição atmosférica, efeito estufa e camada de ozônio', 'A', [], 35],
    ['qui.amb.metais', 'Metais pesados; acidez de solos, oceanos e rios', 'M', ['qui.i.oxidos'], 35],
    ['qui.amb.fert', 'Fertilizantes e agroquímicos', 'M', [], 25],
    ['qui.amb.agua', 'Tratamento de água e de esgoto', 'A', ['qui.m.sep'], 30],
    ['qui.amb.descarte', 'Descarte de detergentes, pilhas, baterias e lixo', 'M', [], 25],
    ['qui.amb.nuclear', 'Lixo nuclear ou radioativo', 'B', ['qui.t.emissoes'], 20]
  ]);
  bloco('qui', 'Química e energia', [
    ['qui.en.petroleo', 'Petróleo e carvão mineral: origem, composição e processamento', 'M', ['qui.o.cadeias'], 35],
    ['qui.en.gas', 'Gás natural e biogás como alternativas energéticas', 'M', [], 25]
  ]);

  /* ============================ BIOLOGIA ============================ */
  bloco('bio', 'Citologia', [
    ['bio.cit.proeu', 'Características de células procarióticas e eucarióticas', 'A', [], 35],
    ['bio.cit.quim', 'Composição química da célula', 'A', [], 50],
    ['bio.cit.envolt', 'Envoltórios celulares', 'A', ['bio.cit.proeu'], 45],
    ['bio.cit.hialo', 'Hialoplasma', 'M', ['bio.cit.proeu'], 35, 'Estude o citosol e as estruturas presentes nele.'],
    ['bio.cit.bioen', 'Bioenergética', 'A', ['bio.cit.quim', 'bio.cit.hialo'], 80, 'Respiração celular, fermentação e fotossíntese.'],
    ['bio.cit.citoesq', 'Citoesqueleto e estruturas microtubulares', 'B', ['bio.cit.proeu'], 25],
    ['bio.cit.nucleo', 'Núcleo', 'A', ['bio.cit.quim'], 45],
    ['bio.cit.divisao', 'Reprodução celular', 'A', ['bio.cit.nucleo'], 60, 'Mitose e meiose.']
  ]);
  bloco('bio', 'Histologia', [
    ['bio.his.epit', 'Tecido epitelial: morfologia e função', 'M', ['bio.cit.proeu'], 30],
    ['bio.his.conj', 'Tecido conjuntivo: morfologia e função', 'M', ['bio.cit.proeu'], 40],
    ['bio.his.musc', 'Tecido muscular: morfologia e função', 'M', ['bio.cit.proeu'], 25],
    ['bio.his.nerv', 'Tecido nervoso: morfologia e função', 'M', ['bio.cit.proeu'], 30],
    ['bio.his.origem', 'Origem embrionária dos tecidos', 'B', ['bio.emb.etapas'], 20]
  ]);
  bloco('bio', 'Fisiologia animal', [
    ['bio.fis.dig', 'Digestão nos vertebrados: intracelular e extracelular', 'A', ['bio.cit.quim'], 45],
    ['bio.fis.resp', 'Sistema respiratório nos animais e no homem', 'A', [], 40],
    ['bio.fis.circ', 'Sistema circulatório nos animais e no homem', 'A', [], 50],
    ['bio.fis.excr', 'Sistema excretor nos animais e no homem', 'M', [], 40],
    ['bio.fis.neural', 'Sistema nervoso nos animais e no homem', 'M', ['bio.his.nerv'], 45],
    ['bio.fis.endo', 'Sistema endócrino nos animais e no homem', 'A', [], 45],
    ['bio.fis.revest', 'Revestimento, sustentação e locomoção', 'B', ['bio.his.conj', 'bio.his.musc'], 35],
    ['bio.fis.disturb', 'Possíveis distúrbios e doenças nesses sistemas', 'M', ['bio.fis.resp', 'bio.fis.circ'], 35]
  ]);
  bloco('bio', 'Genética', [
    ['bio.gen.gene', 'Conceito e localização do gene', 'A', ['bio.cit.nucleo'], 30],
    ['bio.gen.mendel1', 'Herança mendeliana: monoibridismo', 'A', ['bio.gen.gene'], 50],
    ['bio.gen.prob', 'Probabilidade aplicada à genética', 'A', ['bio.gen.mendel1', 'mat.prob.espaco'], 35],
    ['bio.gen.mendel2', 'Herança mendeliana: diibridismo', 'A', ['bio.gen.mendel1'], 45],
    ['bio.gen.alelos', 'Alelos múltiplos', 'M', ['bio.gen.mendel1'], 30, 'O sistema ABO costuma ser cobrado aqui.'],
    ['bio.gen.heredo', 'Heredograma', 'A', ['bio.gen.mendel1'], 40],
    ['bio.gen.sangue', 'Grupos sanguíneos: fator Rh e sistema MN', 'A', ['bio.gen.alelos'], 40],
    ['bio.gen.letais', 'Genes letais', 'B', ['bio.gen.mendel1'], 20],
    ['bio.gen.sexo', 'Determinação do sexo (mamíferos, aves e Drosophila) e herança ligada ao sexo', 'A', ['bio.gen.heredo'], 50],
    ['bio.gen.interacoes', 'Interações gênicas', 'M', ['bio.gen.mendel2'], 40],
    ['bio.gen.epistasia', 'Epistasia', 'M', ['bio.gen.interacoes'], 30],
    ['bio.gen.quant', 'Herança quantitativa', 'M', ['bio.gen.interacoes'], 30],
    ['bio.gen.mut', 'Mutações', 'M', ['bio.gen.gene'], 30],
    ['bio.gen.linkage', 'Linkage e mapeamento genético de cromossomos', 'B', ['bio.gen.mendel2', 'bio.cit.divisao'], 45],
    ['bio.gen.pop', 'Genética de populações: fatores determinantes e equilíbrio de Hardy-Weinberg', 'M', ['bio.gen.mendel1'], 45],
    ['bio.gen.biotec', 'Engenharia genética e biotecnologia: transgênicos, OGMs e clonagem', 'A', ['bio.gen.gene'], 40],
    ['bio.gen.bioetica', 'Biossegurança, rotulagem e bioética', 'M', ['bio.gen.biotec'], 25]
  ]);
  bloco('bio', 'Evolução e origem da vida', [
    ['bio.evo.origem', 'Teorias da origem da vida', 'M', [], 30],
    ['bio.evo.metab', 'Evolução do metabolismo: hipóteses heterotrófica e autotrófica', 'B', ['bio.evo.origem', 'bio.cit.bioen'], 25],
    ['bio.evo.teorias', 'Teorias evolucionistas', 'A', [], 40],
    ['bio.evo.evid', 'Evidências da evolução: paleontológicas, anatômicas, embriológicas e químicas (homologia e analogia)', 'M', ['bio.evo.teorias'], 35],
    ['bio.evo.mec', 'Mecanismos de evolução', 'A', ['bio.evo.teorias', 'bio.gen.pop'], 40],
    ['bio.evo.homem', 'Aspectos gerais da evolução do homem', 'B', ['bio.evo.teorias'], 25]
  ]);
  bloco('bio', 'Ecologia', [
    ['bio.eco.conceitos', 'Conceitos de espécie, população, comunidade, biótopo e bioma', 'A', [], 25],
    ['bio.eco.energia', 'Fluxo de energia; cadeias e teias alimentares', 'A', ['bio.eco.conceitos'], 40],
    ['bio.eco.ciclos', 'Ciclos biogeoquímicos e relação com o ambiente', 'A', ['bio.eco.energia'], 45],
    ['bio.eco.pop', 'Dinâmica de populações: densidade, potencial biótico, relação presa-predador', 'M', ['bio.eco.conceitos'], 40],
    ['bio.eco.sucessao', 'Sucessão ecológica: comunidades primárias e secundárias', 'M', ['bio.eco.conceitos'], 30],
    ['bio.eco.relacoes', 'Relações harmônicas e desarmônicas; intra e interespecíficas', 'A', ['bio.eco.conceitos'], 40],
    ['bio.eco.impactos', 'Modificações do ecossistema produzidas pelo homem: poluição, desmatamento e lixo', 'A', ['bio.eco.ciclos'], 35]
  ]);
  bloco('bio', 'Diversidade e classificação dos seres vivos', [
    ['bio.div.class', 'Sistemas de classificação e regras de nomenclatura binomial', 'M', [], 30],
    ['bio.div.virus', 'Vírus', 'A', ['bio.cit.proeu'], 40],
    ['bio.div.monera', 'Reino Monera: bactérias e cianobactérias', 'A', ['bio.cit.proeu'], 40],
    ['bio.div.protista', 'Reino Protista', 'M', ['bio.div.monera'], 40, 'Confira no programa oficial os grupos citados neste reino.'],
    ['bio.div.fungi', 'Reino Fungi', 'M', [], 30],
    ['bio.div.plantae', 'Reino Plantae', 'A', [], 45],
    ['bio.div.animalia', 'Reino Animalia', 'A', [], 70],
    ['bio.div.aplic', 'Antibióticos, doenças e manipulação genética', 'A', ['bio.div.virus', 'bio.div.monera'], 35]
  ]);
  bloco('bio', 'Morfologia e fisiologia de fanerógamas', [
    ['bio.pl.morf', 'Organização morfológica e anatômica do corpo da planta', 'M', ['bio.div.plantae'], 40],
    ['bio.pl.hidr', 'Relações hídricas: transpiração, absorção e translocação da água; condução de seiva', 'M', ['bio.pl.morf'], 40],
    ['bio.pl.horm', 'Hormônios vegetais', 'M', ['bio.pl.morf'], 30],
    ['bio.pl.foto', 'Fotoperiodismo', 'B', ['bio.pl.horm'], 20]
  ]);
  bloco('bio', 'Reprodução humana', [
    ['bio.rep.anat', 'Anatomia e fisiologia dos sistemas reprodutores masculino e feminino', 'A', [], 40],
    ['bio.rep.fec', 'Fecundação', 'M', ['bio.rep.anat'], 25],
    ['bio.rep.grav', 'Gravidez e parto', 'M', ['bio.rep.fec'], 25],
    ['bio.rep.gemeos', 'Gemelaridade (formação de gêmeos)', 'B', ['bio.rep.fec'], 20],
    ['bio.rep.contra', 'Métodos contraceptivos', 'A', ['bio.rep.anat'], 30]
  ]);
  bloco('bio', 'Embriogênese', [
    ['bio.emb.gameto', 'Gametogênese', 'A', ['bio.cit.divisao'], 35],
    ['bio.emb.ovos', 'Classificação dos ovos', 'B', ['bio.emb.gameto'], 20],
    ['bio.emb.etapas', 'Etapas do desenvolvimento embrionário', 'M', ['bio.emb.ovos'], 40],
    ['bio.emb.anexos', 'Anexos embrionários', 'M', ['bio.emb.etapas'], 25],
    ['bio.emb.classif', 'Classificação embriológica dos animais', 'B', ['bio.emb.etapas'], 25]
  ]);

  /* ============================ PORTUGUÊS =========================== */
  bloco('por', 'Leitura e produção de textos', [
    ['por.lei.sentido', 'Apreensão do sentido geral dos textos', 'A', [], 60],
    ['por.lei.interp', 'Compreensão e interpretação de textos de diferentes campos e gêneros', 'A', ['por.lei.sentido'], 60]
  ]);
  bloco('por', 'Contexto de produção, composição e estilo dos gêneros', [
    ['por.gen.cond', 'Gêneros como resultado das condições de produção e recepção', 'A', [], 40],
    ['por.gen.opiniao', 'Identificação da opinião do autor no texto', 'A', ['por.lei.interp'], 35],
    ['por.gen.integr', 'Integração de conhecimentos linguísticos a fatores contextuais', 'M', ['por.gen.cond'], 30]
  ]);
  bloco('por', 'Sequências textuais', [
    ['por.seq.tipos', 'Sequências narrativa, descritiva, injuntiva, expositiva, argumentativa e dialogal', 'A', [], 45],
    ['por.seq.comp', 'Comparação entre modos de organização e uso dos elementos de cada sequência', 'M', ['por.seq.tipos'], 30]
  ]);
  bloco('por', 'Argumentação', [
    ['por.arg.mov', 'Movimentos argumentativos e recursos linguísticos', 'A', ['por.seq.tipos'], 40],
    ['por.arg.tipos', 'Tipos de argumento e força argumentativa', 'A', ['por.arg.mov'], 40],
    ['por.arg.confronto', 'Confronto de opiniões e pontos de vista', 'M', ['por.arg.tipos'], 25],
    ['por.arg.implic', 'Conclusões implícitas', 'A', ['por.arg.tipos'], 35],
    ['por.arg.dados', 'Recorte de fatos e dados e seus efeitos de sentido', 'M', ['por.arg.tipos'], 25]
  ]);
  bloco('por', 'Textos orais, escritos e multissemióticos', [
    ['por.mod.distin', 'Distinção de textos por modalidade e transposição entre modalidades', 'M', [], 30],
    ['por.mod.multi', 'Textos multimodais', 'A', [], 40],
    ['por.mod.arte', 'Manifestações artístico-culturais e participação social', 'B', [], 20]
  ]);
  bloco('por', 'Efeitos de sentido', [
    ['por.ef.pont', 'Pontuação e recursos gráficos: aspas, travessão, caixa alta, negrito', 'A', [], 40],
    ['por.ef.ordem', 'Ordem dos itens lexicais, morfológicos e sintáticos', 'M', ['por.sin.frase'], 35],
    ['por.ef.recursos', 'Recursos linguísticos e não linguísticos; organização gráfica e diagramação', 'M', [], 30],
    ['por.ef.sinon', 'Séries sinonímicas', 'M', [], 25]
  ]);
  bloco('por', 'Modalização', [
    ['por.mdz.obj', 'Objetivos discursivos: informar, defender opinião, polemizar, fazer humor', 'M', [], 25],
    ['por.mdz.fig', 'Recursos retóricos e estilísticos: ironia, metáfora, antítese etc.', 'A', [], 45],
    ['por.mdz.verbos', 'Verbos como marcas de subjetividade e argumentatividade', 'M', [], 30]
  ]);
  bloco('por', 'Intertextualidade e interdiscursividade', [
    ['por.int.proc', 'Relações entre textos: paráfrase, paródia e alusão', 'A', [], 35],
    ['por.int.pressup', 'Pressuposições e redes discursivas', 'A', [], 35],
    ['por.int.vozes', 'Vozes do "outro" no texto e discurso relatado (direto, indireto, verbos dicendi)', 'M', [], 35],
    ['por.int.resenha', 'Resenhas e resumos com paráfrases e citações', 'B', ['por.int.proc'], 25]
  ]);
  bloco('por', 'Variação linguística e norma padrão', [
    ['por.var.efeitos', 'Variedades linguísticas e seus efeitos de sentido', 'A', [], 35],
    ['por.var.adeq', 'Adequação à modalidade oral ou escrita e ao grau de formalidade', 'A', ['por.var.efeitos'], 30],
    ['por.var.pron', 'Pronomes segundo a norma padrão', 'M', ['por.cl.flexao'], 35],
    ['por.var.verbos', 'Tempos e modos verbais', 'A', ['por.cl.flexao'], 45],
    ['por.var.regencia', 'Regência verbal e nominal', 'A', ['por.sin.frase'], 45, 'Inclua a crase, que depende da regência.'],
    ['por.var.concord', 'Concordância verbal e nominal', 'A', ['por.sin.frase'], 45],
    ['por.var.coloc', 'Colocação pronominal', 'M', ['por.var.pron'], 25],
    ['por.var.tracos', 'Traços de fala e escrita, registro técnico e variedades de prestígio ou estigmatizadas', 'M', ['por.var.efeitos'], 25]
  ]);
  bloco('por', 'Morfologia e sintaxe', [
    ['por.cl.flexao', 'Classes de palavras e flexão das classes variáveis em contexto', 'A', [], 60],
    ['por.cl.uso', 'Uso das classes de palavras conforme gênero, modalidade e formalidade', 'M', ['por.cl.flexao'], 30],
    ['por.cl.coesao', 'Classes de palavras como mecanismos de coesão e coerência', 'A', ['por.cl.flexao'], 40],
    ['por.sin.frase', 'Construção de frases, orações e períodos; termos da oração', 'A', ['por.cl.flexao'], 60],
    ['por.sin.coord', 'Coordenação e subordinação: uso e construção de períodos', 'A', ['por.sin.frase'], 60],
    ['por.sin.conect', 'Conectivos: conjunções, preposições, advérbios e pronomes relativos', 'A', ['por.sin.coord'], 50],
    ['por.sin.relacoes', 'Relações entre palavras, expressões, períodos e ideias', 'A', ['por.sin.conect'], 35],
    ['por.sin.aceit', 'Possibilidades de organização da língua e contextos de aceitabilidade', 'B', ['por.sin.frase'], 25],
    ['por.sin.producao', 'Produção de orações e períodos coesos, coerentes e bem organizados', 'M', ['por.sin.coord'], 30],
    ['por.sin.repr', 'Formas de representação dos termos da oração', 'B', ['por.sin.frase'], 25]
  ]);

  /* ============================ LITERATURA ========================== */
  bloco('lit', 'Literatura canônica e não canônica', [
    ['lit.can.barroco', 'Movimentos literários: Barroco', 'M', [], 30, 'Desdobramento do item "autores clássicos dos movimentos literários, do Barroco ao Pós-Modernismo".'],
    ['lit.can.arcadismo', 'Movimentos literários: Arcadismo', 'M', ['lit.can.barroco'], 25],
    ['lit.can.romantismo', 'Movimentos literários: Romantismo (poesia e prosa)', 'M', ['lit.can.arcadismo'], 45],
    ['lit.can.realismo', 'Movimentos literários: Realismo e Naturalismo', 'M', ['lit.can.romantismo'], 40],
    ['lit.can.parnasimb', 'Movimentos literários: Parnasianismo e Simbolismo', 'B', ['lit.can.realismo'], 30],
    ['lit.can.premod', 'Movimentos literários: Pré-Modernismo', 'B', ['lit.can.realismo'], 25],
    ['lit.can.mod1', 'Modernismo: primeira fase', 'M', ['lit.can.premod'], 35],
    ['lit.can.mod2', 'Modernismo: segunda fase (romance de 30 e poesia)', 'M', ['lit.can.mod1'], 40, 'Contexto útil para Uma vida em segredo e para João Cabral.'],
    ['lit.can.mod3', 'Modernismo: geração de 45 e terceira fase', 'M', ['lit.can.mod2'], 35, 'João Cabral de Melo Neto é ligado à geração de 45.'],
    ['lit.can.posmod', 'Pós-Modernismo e literatura contemporânea', 'M', ['lit.can.mod3'], 30],
    ['lit.can.perif', 'Autores periféricos: rap nacional, cordel nordestino, quadrinhos brasileiros', 'M', [], 35]
  ]);
  bloco('lit', 'Gêneros literários', [
    ['lit.gen.lirico', 'Gênero lírico', 'A', [], 50, 'Eu lírico, versificação, figuras. Base para Coral e outros poemas.'],
    ['lit.gen.narr', 'Gênero narrativo ou épico', 'A', [], 45, 'Narrador, foco narrativo, tempo e espaço. Base para o romance e os contos.'],
    ['lit.gen.drama', 'Gênero dramático', 'A', [], 35, 'Base para Auto do frade.'],
    ['lit.gen.hibr', 'Gêneros híbridos: crônica, romance epistolar, canção, quadrinhos', 'A', ['lit.gen.narr'], 35, 'Base para O amor acaba (crônicas).']
  ]);
  bloco('lit', 'Relações intertextuais e intratextuais', [
    ['lit.int.dialogos', 'Diálogos entre obras de autores, gêneros e épocas diferentes', 'M', [], 30],
    ['lit.int.intra', 'Jogo intratextual: recorrências na obra de um mesmo autor', 'B', [], 20],
    ['lit.int.proc', 'Paráfrase, paródia, alusão, bricolagem, pastiche e epígrafe', 'A', [], 35],
    ['lit.int.classicos', 'Diálogos com clássicos ocidentais (Homero, Shakespeare, Dante)', 'B', [], 30],
    ['lit.int.popular', 'Diálogos com causos, lendas, folclore, cantigas e ditados populares', 'B', [], 25]
  ]);
  bloco('lit', 'Literatura e outras artes', [
    ['lit.art.cinema', 'Literatura e cinema', 'M', [], 25],
    ['lit.art.teatro', 'Literatura e teatro', 'M', ['lit.gen.drama'], 25],
    ['lit.art.musica', 'Literatura e música', 'M', [], 25],
    ['lit.art.pintura', 'Literatura e pintura', 'B', [], 20]
  ]);
  bloco('lit', 'Literatura de grupos e povos de tradição oral', [
    ['lit.oral.povos', 'Obras de povos de tradição oral, especialmente indígenas e africanos', 'M', [], 30],
    ['lit.oral.indig', 'Autores de origem indígena', 'M', [], 25],
    ['lit.oral.afro', 'Autores afrodescendentes da literatura brasileira', 'M', [], 30]
  ]);

  /* As obras de leitura obrigatória mudam a cada edição: os conteúdos de
     cada obra são criados por topicosDeObra() quando a edição é ativada. */
  function topicosDeObra(o) {
    return [
      { id: 'lit.obra.' + o.id + '.leitura', disc: 'lit', conteudo: 'Obras de leitura obrigatória', sub: o.titulo + ' (' + o.autor + '): leitura integral', prio: 'A', pre: [], esf: 40, obs: o.genero + '. O tempo de leitura é controlado na aba Obras.', obra: true },
      { id: 'lit.obra.' + o.id + '.analise', disc: 'lit', conteudo: 'Obras de leitura obrigatória', sub: o.titulo + ': estrutura, personagens ou eu lírico, temas e linguagem', prio: 'A', pre: ['lit.obra.' + o.id + '.leitura', o.base], esf: 50, obs: '', obra: true },
      { id: 'lit.obra.' + o.id + '.questoes', disc: 'lit', conteudo: 'Obras de leitura obrigatória', sub: o.titulo + ': questões e relações com outras obras e artes', prio: 'A', pre: ['lit.obra.' + o.id + '.analise'], esf: 40, obs: '', obra: true }
    ];
  }

  /* ======================= LÍNGUA ESTRANGEIRA ======================= */
  bloco('lin', 'Compreensão de textos', [
    ['lin.c.generos', 'Compreensão de gêneros discursivos de diversos campos sociais', 'A', [], 40, 'Se a base é pequena, comece por cognatos, falsos cognatos e leitura global do texto.'],
    ['lin.c.visual', 'Relação entre elementos verbais e não verbais e o sentido do texto', 'A', [], 30],
    ['lin.c.palavras', 'Relação entre palavras e expressões, tema, gênero e contexto de uso', 'A', [], 50],
    ['lin.c.estrut', 'Relações entre textos, estruturas linguísticas, função e uso social', 'M', [], 35],
    ['lin.c.refer', 'Correspondência entre elementos linguísticos e seus referentes', 'A', [], 35],
    ['lin.c.inferencia', 'Construção de sentidos por conhecimento de mundo, inferência e fatores pragmáticos', 'A', [], 40],
    ['lin.c.progressao', 'Recursos que contribuem para a progressão temática e a organização do texto', 'M', [], 35],
    ['lin.c.fatos', 'Relações entre fatos, opiniões, temas e recursos linguísticos', 'M', [], 30],
    ['lin.c.argum', 'Estratégias argumentativas', 'M', [], 30],
    ['lin.c.efeitos', 'Efeitos de sentido de recursos linguísticos', 'M', [], 30],
    ['lin.c.variedades', 'Marcas de variedades linguísticas sociais, regionais e de registro', 'B', [], 25],
    ['lin.c.parafrase', 'Paráfrases de textos em língua estrangeira', 'M', [], 30]
  ]);
  bloco('lin', 'Produção de textos', [
    ['lin.p.generos', 'Produção de gêneros discursivos adequados à situação comunicativa', 'B', [], 25, 'Na prova objetiva, aparece como reconhecimento de estrutura e adequação.'],
    ['lin.p.coesao', 'Produção escrita com estratégias argumentativas e elementos de coesão', 'B', [], 25]
  ]);

  /* ============================= HISTÓRIA =========================== */
  bloco('his', 'O significado social da história', [
    ['his.sig.papel', 'Papel social do conhecimento histórico', 'B', [], 20],
    ['his.sig.explic', 'Presença da história nas explicações sobre a sociedade', 'B', [], 15],
    ['his.sig.saberes', 'Relações entre o conhecimento histórico e outros saberes', 'B', [], 15]
  ]);
  bloco('his', 'A natureza social do conhecimento histórico', [
    ['his.nat.historiog', 'A historiografia como produção social', 'M', [], 20],
    ['his.nat.multiplas', 'Múltiplas possibilidades de produzir conhecimento histórico', 'B', [], 15],
    ['his.nat.correntes', 'Características das diferentes correntes historiográficas', 'M', [], 25],
    ['his.nat.sujeitos', 'História como processo dinâmico entre sujeitos do presente e do passado', 'B', [], 15],
    ['his.nat.matrizes', 'Matrizes conceituais hegemônicas: etnocentrismo, evolução e modernidade', 'M', [], 25],
    ['his.nat.narrativas', 'Narrativas que incluem outros sujeitos, discursos e memórias', 'M', [], 20]
  ]);
  bloco('his', 'As fontes históricas, sua natureza e seus usos', [
    ['his.fon.registros', 'Registros sociais variados como evidências', 'M', [], 20],
    ['his.fon.orais', 'Fontes orais e testemunhos', 'B', [], 15],
    ['his.fon.cultura', 'Objetos da cultura material e imaterial como suporte de saberes e práticas', 'B', [], 15],
    ['his.fon.uso', 'Uso de fontes para explicar o passado e identificar evidências', 'M', [], 20],
    ['his.fon.processos', 'Diferentes fontes para compreender processos históricos, sociais e culturais', 'B', [], 15]
  ]);
  bloco('his', 'O ofício do historiador', [
    ['his.ofi.evidencias', 'Seleção crítica e ética de evidências e formulação de questões', 'B', [], 15],
    ['his.ofi.linguagens', 'Uso crítico de linguagens cartográfica, gráfica, iconográfica, textual e digital', 'M', [], 25]
  ]);
  bloco('his', 'Trabalho, cultura e relações de poder na crise do feudalismo', [
    ['his.feu.transicao', 'Transição do feudalismo ao capitalismo', 'A', [], 35],
    ['his.feu.permanencias', 'Permanências e rupturas em relação ao mundo feudal', 'M', ['his.feu.transicao'], 20],
    ['his.feu.renasc', 'Renascimento comercial e feudalismo', 'A', ['his.feu.transicao'], 30],
    ['his.feu.cultura', 'Cultura popular na Europa medieval', 'M', [], 25],
    ['his.feu.criticas', 'Problemas e críticas ao conceito de feudalismo', 'B', ['his.feu.transicao'], 20]
  ]);
  bloco('his', 'A acumulação primitiva', [
    ['his.acu.capital', 'Acumulação primitiva de capital e mudanças na organização do tempo e do trabalho', 'M', ['his.feu.transicao'], 30],
    ['his.acu.resist', 'Resistências à expropriação dos meios de produção', 'B', ['his.acu.capital'], 20]
  ]);
  bloco('his', 'Renascimento', [
    ['his.ren.cultural', 'Renascimento artístico, científico e cultural europeu', 'A', [], 30],
    ['his.ren.propostas', 'Novas propostas nas artes, na literatura e na ciência', 'M', ['his.ren.cultural'], 25]
  ]);
  bloco('his', 'Reforma e Contrarreforma', [
    ['his.ref.valores', 'Capital mercantil e mudanças de valores morais, éticos e políticos', 'M', [], 25],
    ['his.ref.intoler', 'Formas de intolerância religiosa após a Reforma', 'M', ['his.ref.valores'], 25],
    ['his.ref.contra', 'Reconstrução do catolicismo após a Reforma', 'M', ['his.ref.valores'], 25]
  ]);
  bloco('his', 'Capital mercantil e expansão marítima europeia', [
    ['his.exp.saberes', 'Expansão marítima e novos saberes técnicos e científicos (inclusive dos mouros)', 'A', [], 30],
    ['his.exp.imaginario', 'Expansão marítima e formação do imaginário da modernidade', 'M', ['his.exp.saberes'], 25]
  ]);
  bloco('his', 'A América pré-colombiana e a conquista europeia', [
    ['his.ame.economia', 'Sociedades americanas antes da conquista: dominação, expansão e economia', 'A', [], 30],
    ['his.ame.cultura', 'Sociedades americanas antes da conquista: sociedade e cultura', 'M', [], 25]
  ]);
  bloco('his', 'A África antes do escravismo colonial', [
    ['his.afr.politica', 'Organização política e econômica das sociedades africanas', 'A', [], 30],
    ['his.afr.social', 'Organização social e religiosa das sociedades africanas', 'M', [], 25]
  ]);
  bloco('his', 'Colonização e relações de trabalho nas Américas', [
    ['his.col.imperialismo', 'Impacto do imperialismo europeu sobre a América e a África', 'A', ['his.exp.saberes'], 30],
    ['his.col.forcado', 'Formas de trabalho forçado na colonização', 'A', [], 30],
    ['his.col.trafico', 'Tráfico negreiro e economia mercantilista', 'A', ['his.afr.politica'], 30],
    ['his.col.indigena', 'Escravidão indígena no Brasil e na América espanhola', 'A', [], 25],
    ['his.col.estruturas', 'Estruturas sociais e políticas das sociedades coloniais', 'M', [], 30],
    ['his.col.resist', 'Resistências indígenas, africanas e afrodescendentes', 'A', ['his.col.trafico'], 30]
  ]);
  bloco('his', 'A Revolução Industrial e seus impactos', [
    ['his.rind.religiao', 'Papel da cultura religiosa na organização do trabalho fabril', 'M', [], 20],
    ['his.rind.exploracao', 'Exploração dos trabalhadores e exclusão social', 'A', [], 25],
    ['his.rind.tempo', 'Controle do tempo como estratégia disciplinar', 'M', [], 20],
    ['his.rind.direitos', 'Movimentos sociais e lutas por direitos trabalhistas', 'A', ['his.rind.exploracao'], 25],
    ['his.rind.consumo', 'Consumismo, desperdício e sociedade atual', 'M', [], 20]
  ]);
  bloco('his', 'Sociedade e o trabalho', [
    ['his.trab.fabril', 'Sistema fabril e exploração da mão de obra', 'M', ['his.rind.exploracao'], 20],
    ['his.trab.transicao', 'Transição do trabalho escravo ao assalariado no Brasil', 'A', [], 30],
    ['his.trab.desig', 'Exploração do trabalho e desigualdade social', 'M', [], 20],
    ['his.trab.sindical', 'Luta sindical como resistência no Brasil das primeiras décadas do século XX', 'M', [], 25],
    ['his.trab.mulheres', 'Mulheres e trabalho fabril', 'M', [], 20]
  ]);
  bloco('his', 'A primeira experiência republicana brasileira', [
    ['his.rep1.constit', 'Primeira constituição republicana e novas estruturas políticas', 'A', [], 30],
    ['his.rep1.laicismo', 'Separação entre Estado e Igreja: secularização e laicismo', 'M', [], 20],
    ['his.rep1.fraudes', 'Corrupção e fraudes na Primeira República', 'A', ['his.rep1.constit'], 25]
  ]);
  bloco('his', 'Movimentos de contestação na República; luta indígena e movimento negro', [
    ['his.cont.canudos', 'Canudos', 'A', ['his.rep1.constit'], 25],
    ['his.cont.contestado', 'Contestado', 'M', ['his.rep1.constit'], 20],
    ['his.cont.cangaco', 'Cangaço', 'M', [], 20],
    ['his.cont.tenentismo', 'Tenentismo', 'A', ['his.rep1.constit'], 25],
    ['his.cont.indig88', 'Luta indígena na Constituição de 1988: demarcação de terras e educação bilíngue', 'A', [], 25],
    ['his.cont.terras', 'Conflitos de terras em áreas indígenas na atualidade', 'M', [], 20],
    ['his.cont.negro', 'Movimento negro nos séculos XX e XXI e ações afirmativas', 'A', [], 25],
    ['his.cont.mulheres', 'Constituição de 1988 e igualdade de direitos das mulheres', 'M', [], 20],
    ['his.cont.indigenista', 'Política indigenista na Primeira República', 'B', [], 20]
  ]);
  bloco('his', 'Política e sociedade na América Latina: governos autoritários', [
    ['his.aut.conesul', 'Ditaduras na Argentina, no Uruguai e no Chile', 'M', [], 30],
    ['his.aut.estadonovo', 'Estado Novo como governo autoritário', 'M', ['his.vargas.estadonovo'], 20],
    ['his.aut.ditadura', 'Ditadura militar no Brasil', 'A', [], 45],
    ['his.aut.resist', 'Resistência política e cultural nesses períodos', 'A', ['his.aut.ditadura'], 30]
  ]);
  bloco('his', 'Liberalismo e revoluções burguesas', [
    ['his.lib.francesa', 'Revolução Francesa: processos e impactos', 'A', [], 40],
    ['his.lib.eua', 'Independência americana e seus impactos sobre as constituições', 'M', [], 25],
    ['his.lib.inglesa', 'Revolução Inglesa: impactos sociais e culturais', 'M', [], 25],
    ['his.lib.declaracao', 'Declaração dos Direitos Humanos e sua importância atual', 'M', ['his.lib.francesa'], 20],
    ['his.lib.dh', 'Construção histórica dos direitos humanos', 'M', [], 20],
    ['his.lib.cidadania', 'Cidadania, direitos humanos e democracia', 'B', ['his.lib.dh'], 20]
  ]);
  bloco('his', 'Socialismo, comunismo e anarquismo', [
    ['his.soc.pensamento', 'Pensamento socialista, comunista e anarquista e suas críticas ao capitalismo', 'A', ['his.rind.exploracao'], 30]
  ]);
  bloco('his', 'A Revolução Russa', [
    ['his.rrus.operario', 'Movimento operário europeu e surgimento de partidos socialistas e comunistas', 'M', ['his.soc.pensamento'], 25],
    ['his.rrus.contexto', 'Contexto social, político e econômico da Revolução Russa', 'A', ['his.soc.pensamento'], 30],
    ['his.rrus.projetos', 'Projetos de Lenin, Trótski e Stálin', 'M', ['his.rrus.contexto'], 25]
  ]);
  bloco('his', 'Revolução Mexicana', [
    ['his.mex.situacao', 'Situação econômica e política do México no início do século XX', 'M', [], 20],
    ['his.mex.tensoes', 'Reivindicações de camponeses, indígenas e trabalhadores urbanos', 'M', ['his.mex.situacao'], 20],
    ['his.mex.propostas', 'Propostas políticas e participação das classes sociais', 'B', ['his.mex.tensoes'], 20]
  ]);
  bloco('his', 'A Revolução Chinesa', [
    ['his.chi.processo', 'Processo revolucionário chinês: questões políticas, socioeconômicas e culturais', 'M', [], 25],
    ['his.chi.imperialismo', 'Revolução e avanço imperialista chinês', 'B', ['his.chi.processo'], 20],
    ['his.chi.socialismo', 'Implantação do socialismo na China: realizações, dificuldades e limites', 'M', ['his.chi.processo'], 25]
  ]);
  bloco('his', 'Revoluções e contrarrevoluções na América Latina', [
    ['his.amlat.central', 'Movimentos populares contra oligarquias e ditaduras na América Central', 'M', [], 20],
    ['his.amlat.eua', 'Política imperialista dos Estados Unidos na região', 'A', [], 25],
    ['his.amlat.cuba', 'Revoluções cubana e nicaraguense e resistência popular', 'A', [], 30],
    ['his.amlat.ditaduras', 'Movimentos populares, repressão e ditaduras militares na segunda metade do século XX', 'M', [], 25],
    ['his.amlat.guerrafria', 'Disputas ideológicas da Guerra Fria na América Latina', 'A', [], 30]
  ]);
  bloco('his', 'O controle científico sobre o trabalho', [
    ['his.tay.taylor', 'Taylorismo: fundamentos teóricos e contexto histórico', 'A', [], 25],
    ['his.tay.ford', 'Fordismo: ideias de Henry Ford sobre trabalho, salário e disciplina', 'A', ['his.tay.taylor'], 25],
    ['his.tay.toyota', 'Toyotismo (pós-fordismo): significado, contexto e inovações', 'A', ['his.tay.ford'], 25],
    ['his.tay.ruralurb', 'Conflitos entre trabalho rural e urbano', 'B', [], 15],
    ['his.tay.dit', 'Divisão internacional do trabalho sob o imperialismo', 'M', [], 20]
  ]);
  bloco('his', 'A máquina como símbolo do progresso e da modernidade', [
    ['his.maq.crise29', 'Crise de 1929: causas, consequências e análises', 'A', [], 30, 'Título completo deste bloco: confira no programa oficial.'],
    ['his.maq.desemprego', 'Ondas de desemprego: exemplos históricos', 'B', [], 15],
    ['his.maq.consumo', 'Mudanças de mercados e práticas de consumo na Europa, Estados Unidos e Américas', 'M', [], 20],
    ['his.maq.ambiente', 'Desenvolvimento industrial e questões ambientais: impasses e debates', 'M', [], 20]
  ]);
  bloco('his', 'As duas Guerras Mundiais, o Nazismo e o Fascismo', [
    ['his.gue.imperialismos', 'Imperialismos e discursos imperialistas; colonização e reordenamento político na África', 'A', [], 30],
    ['his.gue.primeira', 'Primeira Guerra Mundial', 'A', ['his.gue.imperialismos'], 35, 'Conforme o título do tópico no programa.'],
    ['his.gue.geopol', 'Organização geopolítica europeia no século XX', 'A', ['his.gue.primeira'], 30],
    ['his.gue.superioridade', 'Discursos de superioridade nacional, racial e cultural', 'M', [], 25],
    ['his.gue.nazifascismo', 'Fascismo e nazismo: política, cultura e economia na Itália e na Alemanha', 'A', ['his.maq.crise29'], 35],
    ['his.gue.holocausto', 'Holocausto e perseguição a judeus, ciganos e negros na Alemanha nazista', 'A', ['his.gue.nazifascismo'], 25],
    ['his.gue.segunda', 'Segunda Guerra Mundial', 'A', ['his.gue.nazifascismo'], 35, 'Conforme o título do tópico no programa.'],
    ['his.gue.russia', 'Revolução Russa: fases e principais políticas econômicas', 'M', ['his.rrus.contexto'], 25],
    ['his.gue.expansaorus', 'A expansão russa imperialista', 'B', ['his.rrus.contexto'], 20],
    ['his.gue.nacionalismos', 'Nacionalismos latino-americanos: discursos políticos e representações culturais', 'M', [], 25]
  ]);
  bloco('his', 'Brasil: a Era Vargas', [
    ['his.vargas.crise', 'Crise da Primeira República: conflitos e rearranjo institucional e político', 'A', ['his.rep1.fraudes'], 30],
    ['his.vargas.antiliberal', 'Discursos antiliberais na política e na cultura dos anos 1930', 'M', ['his.vargas.crise'], 20],
    ['his.vargas.estadonovo', 'Organização do Estado Novo: políticas institucionais e consolidação do regime', 'A', ['his.vargas.crise'], 30],
    ['his.vargas.industria', 'Industrialização brasileira: ideias e defesas da modernização econômica', 'A', ['his.vargas.crise'], 25],
    ['his.vargas.oeste', 'Marcha para o Oeste: ocupação do Centro-Oeste', 'M', [], 20],
    ['his.vargas.midia', 'Rádio, cinema e impressos na política varguista; identidade nacional', 'M', [], 25],
    ['his.vargas.trabalhador', 'Industrialização e o imaginário do trabalhador nacional como operário', 'M', ['his.vargas.industria'], 20],
    ['his.vargas.imprensanegra', 'Imprensa negra nos anos 1930 e 1940', 'M', [], 20],
    ['his.vargas.arte', 'Arte engajada modernista: literatura, artes plásticas, cinema e canção', 'M', [], 20]
  ]);
  bloco('his', 'Manifestações sociais e expressões culturais na Era Vargas', [
    ['his.vcult.modern', 'Modelo de modernização "conservadora" brasileira', 'M', ['his.vargas.estadonovo'], 20],
    ['his.vcult.samba', 'Samba como canção nacional por excelência', 'M', [], 20],
    ['his.vcult.cinema', 'Cinema nacionalista', 'B', [], 15],
    ['his.vcult.radio', 'Rádio e formação da identidade nacional', 'M', [], 15],
    ['his.vcult.impressos', 'Impressos culturais e expansão editorial', 'B', [], 15]
  ]);

  /* ============================ GEOGRAFIA =========================== */
  bloco('geo', 'A Geografia como ciência do espaço', [
    ['geo.cie.conceitos', 'Conceitos básicos: lugar, paisagem, território e região', 'A', [], 30],
    ['geo.cie.info', 'Informações geográficas: cartográficas, fotográficas, estatísticas e textuais', 'M', [], 20],
    ['geo.cie.carto', 'Escala e projeções cartográficas', 'A', [], 45],
    ['geo.cie.coord', 'Coordenadas geográficas e orientação', 'A', [], 30],
    ['geo.cie.legendas', 'Legendas, curvas de nível e hipsometria', 'M', ['geo.cie.carto'], 30],
    ['geo.cie.sr', 'Sensoriamento remoto e georreferenciamento', 'M', [], 25],
    ['geo.cie.zonas', 'Zonas térmicas e paisagens típicas', 'B', [], 20],
    ['geo.cie.movim', 'Movimentos de rotação e translação: causas e efeitos', 'M', [], 30],
    ['geo.cie.fusos', 'Fusos horários e diferenças de horário', 'A', ['geo.cie.coord'], 35]
  ]);
  bloco('geo', 'Estrutura geológica e evolução do relevo', [
    ['geo.geol.eventos', 'Eventos geológicos e uso e ocupação do solo', 'M', [], 25],
    ['geo.geol.tempo', 'Escala do tempo geológico e principais estruturas geológicas', 'M', [], 30],
    ['geo.geol.agentes', 'Agentes modeladores do relevo e formas da superfície', 'A', [], 35],
    ['geo.geol.tipos', 'Principais tipos de relevo', 'M', ['geo.geol.agentes'], 30],
    ['geo.geol.minerais', 'Estruturas geológicas e recursos minerais', 'M', ['geo.geol.tempo'], 25],
    ['geo.geol.ocupacao', 'Eventos geológicos e geomorfológicos e seus efeitos no uso do solo', 'B', ['geo.geol.eventos'], 20]
  ]);
  bloco('geo', 'A dinâmica atmosférica e as relações socioambientais', [
    ['geo.atm.elementos', 'Interação entre elementos e fatores do clima', 'A', [], 35],
    ['geo.atm.camadas', 'Camadas da atmosfera, fenômenos climáticos e problemas socioambientais', 'M', [], 30],
    ['geo.atm.tipos', 'Tipos climáticos do Brasil e do mundo', 'A', ['geo.atm.elementos'], 40],
    ['geo.atm.efeitos', 'Tipos climáticos e seus efeitos na natureza e nas atividades humanas', 'M', ['geo.atm.tipos'], 25],
    ['geo.atm.mudancas', 'Fenômenos atmosféricos e mudanças climáticas: causas, consequências e implicações', 'A', ['geo.atm.camadas'], 35]
  ]);
  bloco('geo', 'Os recursos hídricos', [
    ['geo.hid.bacias', 'Principais bacias hidrográficas do Brasil e do mundo', 'A', [], 35],
    ['geo.hid.uso', 'Disponibilidade hídrica e formas de uso da água', 'A', [], 30],
    ['geo.hid.degrad', 'Degradação, conservação e recuperação dos recursos hídricos', 'M', ['geo.hid.uso'], 25]
  ]);
  bloco('geo', 'A biosfera como recurso para o desenvolvimento', [
    ['geo.bio.biodiv', 'Biodiversidade, degradação e interesses sobre os domínios naturais', 'M', [], 30],
    ['geo.bio.paisagens', 'Localização e distribuição das grandes paisagens naturais do Brasil e do mundo', 'M', ['geo.atm.tipos'], 30],
    ['geo.bio.solo', 'Importância do solo para as sociedades humanas', 'M', [], 20],
    ['geo.bio.pedo', 'Fatores e processos de formação do solo; principais grupos de solos', 'M', ['geo.bio.solo'], 30],
    ['geo.bio.dominios', 'Domínios morfoclimáticos brasileiros', 'A', ['geo.bio.paisagens'], 40]
  ]);
  bloco('geo', 'O espaço industrial', [
    ['geo.ind.etapas', 'Etapas da industrialização e tipos de indústria', 'A', [], 35],
    ['geo.ind.local', 'Densidade tecnológica, fatores de localização industrial e tecnopolos', 'M', ['geo.ind.etapas'], 30],
    ['geo.ind.novas', 'Novas áreas industriais e o meio técnico-científico', 'M', ['geo.ind.etapas'], 30],
    ['geo.ind.energia', 'Fontes de energia e seu papel na produção e na organização do espaço', 'A', [], 35],
    ['geo.ind.estado', 'Formas de regionalização e papel do Estado na organização do espaço industrial brasileiro', 'M', [], 25]
  ]);
  bloco('geo', 'A dinâmica da população', [
    ['geo.pop.conceitos', 'Qualidade de vida e conceitos básicos de demografia', 'A', [], 30],
    ['geo.pop.cresc', 'Crescimento populacional em países desenvolvidos e subdesenvolvidos', 'A', ['geo.pop.conceitos'], 30],
    ['geo.pop.estrut', 'Estrutura e concentração da população; aspectos socioambientais', 'M', ['geo.pop.cresc'], 30],
    ['geo.pop.padroes', 'Padrões de vida e desafios contemporâneos', 'M', [], 20],
    ['geo.pop.migr', 'Principais fluxos migratórios no Brasil e no mundo: causas e consequências', 'A', [], 35]
  ]);
  bloco('geo', 'O espaço urbano', [
    ['geo.urb.producao', 'Produção do espaço urbano: funções e formas de organização', 'M', [], 25],
    ['geo.urb.exodo', 'Industrialização, êxodo rural e urbanização', 'A', ['geo.ind.etapas'], 30],
    ['geo.urb.problemas', 'Principais problemas sociais e urbanos', 'A', [], 30],
    ['geo.urb.hierarquia', 'Hierarquia urbana no Brasil e no mundo', 'M', [], 30],
    ['geo.urb.funcao', 'Função social da propriedade urbana e da cidade; Plano Diretor', 'M', [], 20]
  ]);
  bloco('geo', 'O espaço agrário', [
    ['geo.agr.fome', 'Produção de alimentos, população e fome no Brasil e no mundo', 'A', [], 30],
    ['geo.agr.natureza', 'Papel do solo, clima, água, relevo e biodiversidade na agropecuária', 'M', [], 25],
    ['geo.agr.cadeia', 'Produção, armazenamento, distribuição, consumo e difusão tecnológica; relação campo-cidade', 'M', [], 30],
    ['geo.agr.sistemas', 'Sistemas agrários no Brasil e no mundo', 'M', [], 30],
    ['geo.agr.terra', 'Estrutura fundiária no Brasil, conflitos e reforma agrária e agrícola', 'A', [], 35],
    ['geo.agr.agroind', 'Formação e importância do complexo agroindustrial brasileiro', 'A', [], 30]
  ]);
  bloco('geo', 'A globalização do espaço geográfico', [
    ['geo.glo.producao', 'Internacionalização da produção: causas e consequências', 'A', [], 30],
    ['geo.glo.transp', 'Principais modais de transporte e sua importância', 'M', [], 25],
    ['geo.glo.redes', 'Redes internacionais e comunicação', 'M', [], 20],
    ['geo.glo.fin', 'Fluxos financeiros e reorganização do capital', 'M', [], 25],
    ['geo.glo.comercio', 'Principais fluxos do comércio internacional', 'M', [], 25]
  ]);
  bloco('geo', 'A fragmentação do espaço geográfico', [
    ['geo.frag.etnicos', 'Aspectos étnicos, culturais e religiosos na geopolítica mundial', 'A', [], 35],
    ['geo.frag.separat', 'Movimentos separatistas: causas e consequências', 'M', ['geo.frag.etnicos'], 30],
    ['geo.frag.dtt', 'Novas formas de produção e divisão territorial do trabalho', 'M', [], 25],
    ['geo.frag.tec', 'Impactos tecnológicos na produção e fragmentação do espaço mundial', 'B', [], 20]
  ]);
  bloco('geo', 'A regionalização do espaço geográfico', [
    ['geo.reg.blocos', 'Blocos econômicos: aspectos políticos e econômicos, vantagens e desvantagens', 'A', [], 35],
    ['geo.reg.transicao', 'Economias em transição: características econômicas, sociais e políticas', 'B', [], 25],
    ['geo.reg.brasil', 'Regionalização do espaço brasileiro e papel do Estado', 'M', [], 30]
  ]);
  bloco('geo', 'A questão ambiental', [
    ['geo.amb.sust', 'Desenvolvimento sustentável, movimentos ambientais e modelo capitalista de desenvolvimento', 'A', [], 30],
    ['geo.amb.estilo', 'Impactos ambientais dos estilos de vida e do consumo contemporâneos', 'M', [], 25]
  ]);

  /* ============================= FILOSOFIA ========================== */
  bloco('fil', 'Conhecimento: a filosofia grega', [
    ['fil.ori.nasc', 'Origens da filosofia: o nascimento da filosofia', 'A', [], 25],
    ['fil.ori.polis', 'Origens da filosofia: o surgimento da pólis', 'M', [], 20],
    ['fil.ori.espanto', 'Origens da filosofia: o espanto', 'M', [], 15],
    ['fil.soc.oraculo', 'Sócrates: o oráculo de Delfos e o julgamento', 'M', [], 20],
    ['fil.soc.maieutica', 'Sócrates: aporia e maiêutica; ética e conhecimento', 'A', [], 25],
    ['fil.soc.sofistas', 'Sócrates: a educação e o debate com os sofistas', 'M', [], 20],
    ['fil.pla.caverna', 'Platão: a alegoria da caverna', 'A', [], 25],
    ['fil.pla.sensivel', 'Platão: relação entre o sensível e o inteligível', 'A', ['fil.pla.caverna'], 25],
    ['fil.pla.reminisc', 'Platão: reminiscência e conhecimento', 'M', ['fil.pla.sensivel'], 20],
    ['fil.pla.rei', 'Platão: o ideal da política, o rei filósofo', 'M', ['fil.pla.caverna'], 20],
    ['fil.ari.categorias', 'Aristóteles: as categorias, substância e acidentes', 'M', [], 25],
    ['fil.ari.causas', 'Aristóteles: teoria das quatro causas', 'A', [], 25]
  ]);
  bloco('fil', 'Conhecimento: filosofia grega e filosofia cristã', [
    ['fil.ago.reminisc', 'Agostinho: a doutrina da reminiscência', 'B', ['fil.pla.reminisc'], 20],
    ['fil.ago.ilumin', 'Agostinho: a doutrina da iluminação divina', 'M', [], 20],
    ['fil.toma.abstr', 'Tomás de Aquino: teoria da abstração, intelecto e realidade sensível', 'B', ['fil.ari.categorias'], 20],
    ['fil.toma.provas', 'Tomás de Aquino: as provas da existência de Deus', 'M', [], 20]
  ]);
  bloco('fil', 'Conhecimento: teoria do conhecimento', [
    ['fil.desc.metodo', 'Descartes: as regras do método', 'A', [], 20],
    ['fil.desc.cogito', 'Descartes: a dúvida e o cogito', 'A', ['fil.desc.metodo'], 25],
    ['fil.desc.ideia', 'Descartes: a reformulação da noção de ideia e o objeto da mente', 'B', ['fil.desc.cogito'], 20],
    ['fil.hume.imp', 'Hume: impressões e ideias', 'A', [], 20],
    ['fil.hume.assoc', 'Hume: princípios de associação (semelhança, contiguidade, causa e efeito)', 'M', ['fil.hume.imp'], 20],
    ['fil.hume.habito', 'Hume: hábito e conhecimento', 'M', ['fil.hume.assoc'], 20],
    ['fil.kant.rev', 'Kant: a revolução copernicana', 'A', ['fil.desc.cogito', 'fil.hume.imp'], 25],
    ['fil.kant.intuicao', 'Kant: intuição (pura e empírica) e conceito (puro e empírico)', 'M', ['fil.kant.rev'], 25],
    ['fil.kant.apriori', 'Kant: a priori e a posteriori', 'A', ['fil.kant.rev'], 20],
    ['fil.kant.fenomeno', 'Kant: fenômeno e coisa em si', 'M', ['fil.kant.rev'], 20],
    ['fil.kant.transc', 'Kant: transcendental e transcendente', 'B', ['fil.kant.rev'], 20]
  ]);
  bloco('fil', 'A ação: política', [
    ['fil.maq.autonomia', 'Maquiavel: a autonomia da esfera política', 'A', [], 20],
    ['fil.maq.forca', 'Maquiavel: o uso da força e da astúcia pelo Príncipe', 'M', ['fil.maq.autonomia'], 20],
    ['fil.maq.fortuna', 'Maquiavel: fortuna e virtù', 'A', ['fil.maq.autonomia'], 20],
    ['fil.contr.natureza', 'Hobbes e Rousseau: estado de natureza e direitos naturais', 'A', [], 30],
    ['fil.contr.contrato', 'Hobbes e Rousseau: contrato social, sociedade civil e Estado', 'A', ['fil.contr.natureza'], 30],
    ['fil.contr.soberano', 'Hobbes e Rousseau: constituição do poder soberano e limites da soberania', 'M', ['fil.contr.contrato'], 25],
    ['fil.marx.dialetica', 'Marx: dialética e materialismo histórico', 'A', [], 30],
    ['fil.marx.estrutura', 'Marx: estrutura e superestrutura', 'M', ['fil.marx.dialetica'], 20],
    ['fil.marx.ideologia', 'Marx: ideologia e alienação', 'A', ['fil.marx.dialetica'], 25],
    ['fil.arendt.acao', 'Hannah Arendt: condição humana, ação e política', 'M', [], 25],
    ['fil.arendt.totalit', 'Hannah Arendt: os regimes totalitários', 'M', ['fil.arendt.acao'], 25]
  ]);
  bloco('fil', 'A ação: ética', [
    ['fil.etica.ari', 'Aristóteles: teoria do meio-termo e prudência', 'A', [], 25],
    ['fil.etica.kant', 'Kant: ação por dever, conforme ao dever e por inclinação', 'A', [], 25],
    ['fil.etica.nietz', 'Nietzsche: origem genealógica da moral; moral dos nobres e moral de escravo', 'A', [], 30]
  ]);
  bloco('fil', 'Tópicos interdisciplinares', [
    ['fil.int.industria', 'Indústria cultural (Adorno e Horkheimer)', 'A', [], 25],
    ['fil.int.beauvoir', 'A condição histórica da mulher (Simone de Beauvoir)', 'A', [], 25],
    ['fil.int.foucault', 'Saber e poder (Foucault)', 'M', [], 25],
    ['fil.int.singer', 'Ética animal (Peter Singer)', 'M', [], 20],
    ['fil.int.mbembe', 'Relações étnico-raciais (Achille Mbembe)', 'M', [], 25]
  ]);

  /* ============================ SOCIOLOGIA ========================== */
  bloco('soc', 'Desnaturalização do mundo social', [
    ['soc.des.ciencia', 'Ciência e senso comum; problema social e problema sociológico', 'A', [], 25],
    ['soc.des.hipoteses', 'Hipóteses sobre a realidade social', 'B', ['soc.des.ciencia'], 15],
    ['soc.des.historia', 'História e especificidades das Ciências Sociais', 'M', [], 25],
    ['soc.des.critica', 'Leitura crítica da realidade e desnaturalização dos fenômenos sociais', 'A', ['soc.des.ciencia'], 20],
    ['soc.des.linguagens', 'Linguagens formais para comunicar informações (tabelas, gráficos)', 'B', [], 15]
  ]);
  bloco('soc', 'Indivíduos, socialização e instituições sociais', [
    ['soc.ind.identidade', 'Desnaturalização da vida social e da identidade', 'M', [], 20],
    ['soc.ind.socializacao', 'Socialização como formação do ser social; trajetórias de vida', 'A', [], 25],
    ['soc.ind.indsoc', 'Indivíduo e sociedade nas Ciências Sociais', 'A', [], 25],
    ['soc.ind.instituicoes', 'Papel da família, da escola e das instituições religiosas', 'M', ['soc.ind.socializacao'], 20],
    ['soc.ind.agente', 'Reconhecimento de si como parte de grupos e agente social', 'B', [], 15],
    ['soc.ind.tradmod', 'Sociedades tradicionais e modernas (sem visão dicotômica)', 'M', [], 20]
  ]);
  bloco('soc', 'Cultura, identidade e diversidade', [
    ['soc.cul.conceito', 'Conceito antropológico de cultura; cultura material e imaterial', 'A', [], 25],
    ['soc.cul.diversidade', 'Diversidade cultural como elemento da vida social', 'M', ['soc.cul.conceito'], 20],
    ['soc.cul.etnocentrismo', 'Relativismo como crítica ao etnocentrismo', 'A', ['soc.cul.conceito'], 25],
    ['soc.cul.critica', 'Crítica às concepções maniqueístas, evolucionistas e racistas', 'M', ['soc.cul.etnocentrismo'], 20],
    ['soc.cul.identidade', 'Cultura, formação e heterogeneidade das identidades sociais', 'M', ['soc.cul.conceito'], 25],
    ['soc.cul.subjetividades', 'Transformações recentes e novas subjetividades', 'B', [], 15]
  ]);
  bloco('soc', 'Desigualdades sociais, estratificação e diversidade', [
    ['soc.desig.classe', 'Classe, prestígio, status e padrões de consumo', 'A', [], 25],
    ['soc.desig.brasil', 'Desigualdade social na realidade brasileira', 'A', [], 25],
    ['soc.desig.diversidade', 'Relação entre diversidade e desigualdade', 'M', [], 20],
    ['soc.desig.preconceitos', 'Racismo, machismo, LGBTfobia e xenofobia', 'A', [], 25]
  ]);
  bloco('soc', 'Violência e poder', [
    ['soc.vio.poder', 'Desnaturalização das relações de poder', 'M', [], 20],
    ['soc.vio.controle', 'Controle social e criminalidade violenta no Brasil', 'M', [], 20],
    ['soc.vio.formas', 'Formas de violência: física, simbólica e psicológica', 'A', [], 20]
  ]);
  bloco('soc', 'Movimentos sociais', [
    ['soc.mov.acao', 'Movimentos sociais como ação política coletiva (de classe, gênero, identitário, étnico-racial, ambientalista)', 'A', [], 25],
    ['soc.mov.contextos', 'Movimentos sociais e seus contextos; movimentos contemporâneos e dos últimos séculos', 'M', ['soc.mov.acao'], 20],
    ['soc.mov.resistencia', 'Tradição de resistência no Brasil desde a colonização', 'M', [], 20],
    ['soc.mov.cooperacao', 'Formas de cooperação na vida social', 'B', [], 15]
  ]);
  bloco('soc', 'Divisão social do trabalho e relações sociais de produção', [
    ['soc.trab.centralidade', 'Centralidade do trabalho na Sociologia', 'A', [], 20],
    ['soc.trab.classicos', 'Mais-valia, alienação do trabalho e ética protestante', 'A', ['soc.trab.centralidade'], 30],
    ['soc.trab.modernizacao', 'Modernização econômica, política e social', 'M', [], 20],
    ['soc.trab.neolib', 'Transformações produtivas e relações de trabalho no neoliberalismo', 'A', [], 25],
    ['soc.trab.direitos', 'Impactos nos direitos sociais e trabalhistas no Brasil', 'M', ['soc.trab.neolib'], 20]
  ]);
  bloco('soc', 'Migrações e conflitos: mobilidades transnacionais', [
    ['soc.mig.global', 'Globalização e relações sociais, cultura, consumo e Estado', 'A', [], 25],
    ['soc.mig.conflitos', 'Conflitos sociais e econômicos dos fluxos migratórios', 'M', [], 20],
    ['soc.mig.exclusao', 'Exclusão, conflitos, eventos naturais e dinâmicas populacionais', 'B', [], 20]
  ]);
  bloco('soc', 'Cidadania e democracia', [
    ['soc.cid.dimensoes', 'Dimensões civil, política e social da cidadania', 'A', [], 25],
    ['soc.cid.coletiva', 'Atuação coletiva na construção de direitos', 'M', ['soc.cid.dimensoes'], 20],
    ['soc.cid.participacao', 'Formas de participação política direta e indireta', 'A', [], 20],
    ['soc.cid.regulada', 'Cidadania regulada no Estado brasileiro', 'M', ['soc.cid.dimensoes'], 20],
    ['soc.cid.democracia', 'Democracia e participação política', 'M', [], 20]
  ]);
  bloco('soc', 'Organização e poder no Estado moderno', [
    ['soc.est.conceitos', 'Conceitos de Estado nas Ciências Políticas', 'A', [], 25],
    ['soc.est.cotidiano', 'Presença do Estado no cotidiano; esferas pública e privada', 'M', [], 20],
    ['soc.est.nacionais', 'Formação dos Estados nacionais e identidade nacional', 'M', [], 20],
    ['soc.est.brasil', 'Estado brasileiro: paternalismo, autoritarismo, populismo, coronelismo e patrimonialismo', 'A', [], 30]
  ]);
  bloco('soc', 'Sistemas políticos e formas de governo', [
    ['soc.pol.regimes', 'Sistemas e regimes políticos; Estado, governo, regime e sistema', 'A', [], 25],
    ['soc.pol.poderes', 'Divisão entre os três poderes', 'M', [], 20],
    ['soc.pol.global', 'Papel do Estado na governança global', 'B', [], 15],
    ['soc.pol.eleitoral', 'Sistema eleitoral e partidos políticos no Brasil', 'A', [], 25]
  ]);
  bloco('soc', 'Consumo na contemporaneidade e a questão ambiental', [
    ['soc.con.impactos', 'Consumo, impactos ambientais e conflitos sociais', 'A', [], 20],
    ['soc.con.midia', 'Mídia, questões ambientais e progresso econômico', 'M', [], 20],
    ['soc.con.juvenis', 'Culturas juvenis, novas tecnologias e redes sociais', 'M', [], 20]
  ]);

  /* ====================== ÁREAS DO CONHECIMENTO ===================== */
  /* Grandes áreas do CNPq. Nos editais de transferência da UFU, a afinidade
     entre o curso de origem e o pretendido é definida por curso, a partir
     das áreas do conhecimento: o app usa isto só como verificação inicial. */
  var AREAS_CNPQ = [
    { id: 'exatas', nome: 'Ciências Exatas e da Terra', ex: 'Matemática, Computação, Física, Química, Geociências' },
    { id: 'biologicas', nome: 'Ciências Biológicas', ex: 'Biologia, Biotecnologia, Bioquímica' },
    { id: 'engenharias', nome: 'Engenharias', ex: 'Engenharia Civil, Elétrica, Mecânica, Química, de Produção' },
    { id: 'saude', nome: 'Ciências da Saúde', ex: 'Medicina, Enfermagem, Odontologia, Nutrição, Educação Física' },
    { id: 'agrarias', nome: 'Ciências Agrárias', ex: 'Agronomia, Medicina Veterinária, Zootecnia, Engenharia Florestal' },
    { id: 'sociais', nome: 'Ciências Sociais Aplicadas', ex: 'Direito, Administração, Economia, Ciências Contábeis, Arquitetura' },
    { id: 'humanas', nome: 'Ciências Humanas', ex: 'Psicologia, História, Geografia, Pedagogia, Ciências Sociais' },
    { id: 'letras', nome: 'Linguística, Letras e Artes', ex: 'Letras, Música, Artes Visuais, Teatro, Dança' },
    { id: 'multi', nome: 'Multidisciplinar', ex: 'Bacharelados interdisciplinares, Gestão da Informação' }
  ];

  /* ============================== EDIÇÕES =========================== */
  var EDICOES = {}, ORDEM_EDICOES = [];
  var OBJETIVAS = [];            // matérias da prova objetiva da edição ativa (array vivo)
  var TOPICOS_BASE = TOPICOS.slice();

  function registrarEdicao(ed) {
    if (!EDICOES[ed.id]) ORDEM_EDICOES.push(ed.id);
    EDICOES[ed.id] = ed;
    return ed;
  }
  function ativarEdicao(id) {
    var ed = EDICOES[id] || EDICOES[ORDEM_EDICOES[0]];
    if (!ed) throw new Error('Nenhuma edição registrada.');
    API.EDICAO = ed;
    API.PROVA = ed.prova;
    API.REDACAO = ed.redacao;
    API.OBRAS = ed.obras || [];
    // questões por matéria e lista de matérias objetivas
    DISCIPLINAS.forEach(function (d) { d.q = ed.questoes[d.id] || 0; });
    OBJETIVAS.length = 0;
    Object.keys(ed.questoes).forEach(function (k) { if (ed.questoes[k] > 0) OBJETIVAS.push(k); });
    // conteúdos: base + obras da edição
    TOPICOS.length = 0;
    TOPICOS_BASE.forEach(function (t) { TOPICOS.push(t); });
    API.OBRAS.forEach(function (o) { topicosDeObra(o).forEach(function (t) { TOPICOS.push(t); }); });
    API.versaoTopicos = (API.versaoTopicos || 0) + 1;
    return ed;
  }
  function listaEdicoes() { return ORDEM_EDICOES.map(function (k) { return EDICOES[k]; }); }
  function totalQuestoes(ed) { ed = ed || API.EDICAO; var n = 0; Object.keys(ed.questoes).forEach(function (k) { n += ed.questoes[k]; }); return n; }
  function curso(ed, id) { return (ed.cursos || []).filter(function (c) { return c.id === id; })[0] || null; }

  /* ------------------------- campi e cursos ------------------------- */
  var CAMPI = [
    { id: 'sm', nome: 'Santa Mônica (Uberlândia)' },
    { id: 'umu', nome: 'Umuarama (Uberlândia)' },
    { id: 'ef', nome: 'Educação Física (Uberlândia)' },
    { id: 'glo', nome: 'Glória (Uberlândia)' },
    { id: 'pon', nome: 'Pontal (Ituiutaba)' },
    { id: 'pat', nome: 'Patos de Minas' },
    { id: 'mc', nome: 'Monte Carmelo' }
  ];
  function campus(id) { return CAMPI.filter(function (c) { return c.id === id; })[0] || null; }
  function idCurso(nome, campusId) {
    return nome.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') + '-' + campusId;
  }
  // ordem das colunas do Quadro de Pesos da UFU
  var COLUNAS_PESOS = ['por', 'lit', 'lin', 'mat', 'fis', 'qui', 'bio', 'geo', 'his', 'fil', 'soc', 'red'];
  /* Quadro de Pesos: linhas [campus, curso, '12 pesos na ordem das colunas', id opcional] */
  function tabelaDePesos(fonte, linhas) {
    return linhas.map(function (l) {
      if (l[2].length !== 12) throw new Error('Pesos incompletos: ' + l[1]);
      var pesos = {};
      COLUNAS_PESOS.forEach(function (k, i) { pesos[k] = +l[2][i]; });
      return { id: l[3] || idCurso(l[1], l[0]), nome: l[1], campus: campus(l[0]).nome, fonte: fonte, pesos: pesos };
    });
  }
  /* Cursos da transferência: linhas [campus, curso, 'áreas de origem aceitas'] */
  function tabelaDeTransferencia(fonte, linhas) {
    return linhas.map(function (l) {
      return { id: idCurso(l[1], l[0]), nome: l[1], campus: campus(l[0]).nome, fonte: fonte, aceita: l[2].split(' ') };
    });
  }

  var API = root.UFU = {
    DISCIPLINAS: DISCIPLINAS,
    NIVEIS: NIVEIS,
    PRIORIDADES: PRIORIDADES,
    TOPICOS: TOPICOS,
    OBJETIVAS: OBJETIVAS,
    AREAS_CNPQ: AREAS_CNPQ,
    EDICOES: EDICOES,
    EDICAO: null, PROVA: null, REDACAO: null, OBRAS: [],
    registrarEdicao: registrarEdicao,
    ativarEdicao: ativarEdicao,
    listaEdicoes: listaEdicoes,
    totalQuestoes: totalQuestoes,
    curso: curso,
    CAMPI: CAMPI,
    campus: campus,
    tabelaDePesos: tabelaDePesos,
    tabelaDeTransferencia: tabelaDeTransferencia,
    topicosDeObra: topicosDeObra,
    area: function (id) { return AREAS_CNPQ.filter(function (a) { return a.id === id; })[0] || null; },
    disc: function (id) { for (var i = 0; i < DISCIPLINAS.length; i++) if (DISCIPLINAS[i].id === id) return DISCIPLINAS[i]; return null; }
  };
  if (typeof module !== 'undefined' && module.exports) module.exports = root.UFU;
})(typeof window !== 'undefined' ? window : globalThis);
