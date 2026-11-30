/* Teste das telas no navegador (precisa do Playwright com Chromium):
   node testes/telas.test.js [pasta-para-capturas]
   Abre o app em várias situações (primeiro acesso, dados da versão 1.x,
   tema escuro com fundo e edição de transferência), passa por todas as telas
   e falha se aparecer algum erro no console ou a mensagem "Algo deu errado".
   Também mede a coluna lateral quadro a quadro ao recolher e abrir e
   confere o fundo: parado por padrão, o interruptor de movimento e o
   estilo ASCII. E faz uma prova anterior inteira: tempo, aviso do fim,
   correção, erros no caderno e a revisão deles. E liga o backup automático
   numa pasta e confere as cópias, a permissão pedida de novo e as falhas.
   Por fim, com o relógio numa terça às 14:20: a atividade de agora em
   destaque, o registro rápido, Conteúdos por matéria, o bloco da semana
   que abre o dia e a barra do celular, sem rolagem para o lado. E os
   cartões de memória: criar, importar do Anki, limite de novos por dia,
   revisão pelo teclado, revisão junto com o caderno e "Virar cartão". */
'use strict';
var path = require('path'), fs = require('fs');
var chromium = require('playwright').chromium;
var raiz = path.join(__dirname, '..');
var url = 'file://' + path.join(raiz, 'index.html');
var capturas = process.argv[2] || null;
var TELAS = ['inicio', 'hoje', 'semana', 'conteudos', 'desempenho', 'provas', 'erros', 'cartoes', 'faculdade', 'obras', 'estrategia', 'ajustes'];

function estadoLegado() {
  // como um backup da versão 1.1: sem edição, sem curso
  return { versao: 1, inicio: '2026-11-20', configurado: true, config: { nome: 'Teste', dataProva: '2027-04-04', idioma: 'Inglês', diasEstudo: [1, 2, 3, 4, 5], tardeInicio: '13:00', tardeFim: '17:30', estudoMin: 50, pausaMin: 20, manhaInicio: '08:00', manhaFim: '12:00', minutosAulas: 60, faculdadeAtiva: true, ferias: [], blocosManhaFerias: 2, folgas: ['2026-12-25'], sabadoSimulado: true, leituraFimDeSemana: true, baseMatematica: true, pesos: { mat: 3, fis: 2, qui: 2, bio: 2, por: 1, lit: 1, lin: 1, his: 1, geo: 1, fil: 1, soc: 1, red: 3 }, metaDiariaMin: 200, autoProxima: false, som: true, volume: 0.6 }, topicos: {}, extras: [], segmentos: [], questoes: [], simulados: [], redacoes: [], pendencias: [{ id: 'p1', nome: 'Trabalho de Cálculo', tipo: 'trabalho', data: '2026-12-10', horas: 4 }], obras: {}, planos: {}, semanas: {}, diario: [], timer: null, ultimoBackup: null };
}

async function cenario(browser, nome, preparar) {
  var ctx = await browser.newContext({ viewport: { width: 1366, height: 860 } });
  var page = await ctx.newPage();
  var erros = [];
  page.on('pageerror', function (e) { erros.push(e.message); });
  page.on('console', function (m) { if (m.type() === 'error') erros.push(m.text()); });
  // os dados entram antes do app abrir (recarregar a página faria o app salvar por cima)
  if (preparar) await page.addInitScript(function (txt) { localStorage.setItem('meuPlanoUFU.v1', txt); }, JSON.stringify(preparar()));
  await page.goto(url);
  await page.waitForTimeout(300);
  for (var i = 0; i < TELAS.length; i++) {
    await page.evaluate(function (t) { document.querySelectorAll('.fundo-modal').forEach(function (m) { m.remove(); }); location.hash = '#/' + t; }, TELAS[i]);
    await page.waitForTimeout(150);
    var txt = await page.textContent('#principal');
    if (/Algo deu errado/.test(txt)) erros.push(TELAS[i] + ': ' + txt.slice(0, 200));
    if (capturas) await page.screenshot({ path: path.join(capturas, nome + '-' + TELAS[i] + '.png'), fullPage: false });
  }
  await ctx.close();
  return erros;
}

// preenche o primeiro acesso como uma pessoa faria e confere o que foi salvo
async function primeiroAcesso(browser, modo) {
  var ctx = await browser.newContext({ viewport: { width: 1280, height: 900 } });
  var p = await ctx.newPage(), erros = [];
  p.on('pageerror', function (e) { erros.push(e.message); });
  await p.goto(url); await p.waitForSelector('.modal');
  await p.check('input[name=pObj][value=' + modo + ']');
  if (modo === 'transferencia') {
    // o nome do curso atual sugere a área do Quadro 1; o curso pretendido vem do Anexo II
    await p.fill('#pAtualNome', 'Direito');
    var area = await p.inputValue('#pAtualArea');
    if (area !== 'VIII') erros.push('área sugerida para Direito: ' + area);
    await p.selectOption('#pAlvo', 'engenharia-civil-sm');
    var aviso = await p.textContent('#pAfin');
    if (!/não está entre elas/.test(aviso)) erros.push('aviso de curso não aceito não apareceu: ' + aviso.slice(0, 120));
    await p.selectOption('#pAlvo', 'direito-sm');
    aviso = await p.textContent('#pAfin');
    if (!/você pode concorrer/.test(aviso)) erros.push('afinidade aceita não apareceu: ' + aviso.slice(0, 120));
    await p.fill('#pData', '2027-08-15');
  } else {
    await p.selectOption('#pCursoV', 'cc');
  }
  await p.click('.modal .rodape .bt.pri'); await p.waitForTimeout(300);
  var c = await p.evaluate(function () { return { ed: App.st.config.edicao, ok: App.st.configurado, red: App.st.config.pesos.red, curso: App.st.config.curso, modal: !!document.querySelector('.modal') }; });
  if (!c.ok || c.modal) erros.push('primeiro acesso não concluiu');
  if (modo === 'transferencia' && c.ed !== 'transferencia-2027') erros.push('edição errada: ' + c.ed);
  if (modo === 'transferencia' && !(c.curso && c.curso.id === 'direito-sm' && c.curso.campus)) erros.push('curso pretendido não salvo: ' + JSON.stringify(c.curso));
  if (modo === 'vestibular' && c.red !== 3) erros.push('pesos de Ciência da Computação não aplicados');
  await ctx.close();
  return erros;
}

// mede a coluna lateral a cada quadro da animação de recolher/abrir
function medirQuadros(ms) {
  return new Promise(function (ok) {
    var q = [], t0 = performance.now();
    function R(e) { var b = e.getBoundingClientRect(); return [b.x, b.y, b.width, b.height]; }
    function passo() {
      q.push({
        t: performance.now() - t0,
        lat: R(document.querySelector('.lateral'))[2],
        rolagem: document.documentElement.scrollWidth > innerWidth,
        itens: Array.prototype.map.call(document.querySelectorAll('.nav a:not(.oculto), #recolherMenu'), function (a) { return { a: R(a), svg: R(a.querySelector('svg')), span: R(a.querySelector('span'))[3] }; }),
        marca: R(document.querySelector('.marca svg')).concat(R(document.querySelector('.marca > div'))[3]),
        rodape: R(document.querySelector('.rodape-lateral'))
      });
      if (performance.now() - t0 < ms) requestAnimationFrame(passo); else ok(q);
    }
    requestAnimationFrame(passo);
  });
}

// recolher e abrir: só a largura muda; nada quebra de linha nem sai do lugar
async function colunaLateral(browser) {
  var ctx = await browser.newContext({ viewport: { width: 1366, height: 860 } });
  var p = await ctx.newPage(), erros = [];
  p.on('pageerror', function (e) { erros.push(e.message); });
  // sem addInitScript: ele mexe no armazenamento a cada carregamento e atrapalha a conferência da escolha salva
  await p.goto(url + '#/inicio'); await p.waitForTimeout(300);
  await p.evaluate(function () { App.st.configurado = true; App.salvar(true); document.querySelectorAll('.fundo-modal').forEach(function (m) { m.remove(); }); window.medir = eval('(' + arguments[0] + ')'); }, medirQuadros.toString());
  for (var ida of [true, false]) {
    var q = await p.evaluate(function () { var m = window.medir(420); document.getElementById('recolherMenu').click(); return m; });
    var b0 = q[0], nome = ida ? 'recolher' : 'abrir', perto = function (a, b) { return Math.abs(a - b) < 0.6; };
    q.forEach(function (f, i) {
      var onde = nome + ', quadro ' + i + ' (coluna com ' + Math.round(f.lat) + 'px): ';
      if (f.rolagem) erros.push(onde + 'rolagem horizontal na página');
      f.itens.forEach(function (it, k) {
        var b = b0.itens[k];
        if (!perto(it.a[1], b.a[1]) || !perto(it.a[3], b.a[3])) erros.push(onde + 'item ' + k + ' mudou de altura ou posição');
        if (!perto(it.svg[0], b.svg[0]) || !perto(it.svg[1], b.svg[1])) erros.push(onde + 'ícone ' + k + ' saiu do lugar');
        if (it.span > 26) erros.push(onde + 'texto do item ' + k + ' quebrou de linha');
      });
      if (!perto(f.marca[0], b0.marca[0]) || !perto(f.marca[1], b0.marca[1]) || !perto(f.marca[4], b0.marca[4])) erros.push(onde + 'marca se mexeu ou o texto dela mudou de linhas');
      if (!perto(f.rodape[1], b0.rodape[1]) || !perto(f.rodape[3], b0.rodape[3])) erros.push(onde + 'aviso do rodapé mudou de linhas');
    });
    var fim = q[q.length - 1].lat;
    if (Math.round(fim) !== (ida ? 71 : 236)) erros.push(nome + ': largura final ' + fim);
    if (q.length < 8) erros.push(nome + ': sem animação (' + q.length + ' quadros)');
    await p.waitForTimeout(100);
  }
  // recolhida, o nome aparece ao lado do ícone
  await p.click('#recolherMenu'); await p.waitForTimeout(400);
  await p.hover('.nav a[data-v="faculdade"]'); await p.waitForTimeout(150);
  var dica = await p.evaluate(function () { var d = document.getElementById('menuDica'); return d.hidden ? '' : d.textContent; });
  if (dica !== 'Faculdade') erros.push('dica da coluna recolhida: "' + dica + '"');
  // outra janela abre como a pessoa deixou, já recolhida e sem animar
  var p2 = await ctx.newPage(); await p2.goto(url + '#/inicio'); await p2.waitForTimeout(300);
  var r = await p2.evaluate(function () { return { rec: document.documentElement.classList.contains('menu-recolhido'), w: Math.round(document.querySelector('.lateral').getBoundingClientRect().width), aria: document.getElementById('recolherMenu').getAttribute('aria-expanded') }; });
  if (!r.rec || r.w !== 71 || r.aria !== 'false') erros.push('a escolha não ficou salva: ' + JSON.stringify(r));
  await ctx.close();
  return erros;
}

// fundo: parado por padrão, interruptor de movimento e estilo ASCII
async function fundo(browser) {
  var ctx = await browser.newContext({ viewport: { width: 1280, height: 800 } });
  var p = await ctx.newPage(), erros = [];
  p.on('pageerror', function (e) { erros.push(e.message); });
  await p.goto(url); await p.waitForTimeout(200);
  // dados antigos, de quando o fundo animava por padrão (sem App.st, o app não grava por cima ao sair)
  await p.evaluate(function (txt) { localStorage.setItem('meuPlanoUFU.v1', txt); App.st = null; }, JSON.stringify((function () { var s = estadoLegado(); s.config.tema = 'escuro'; s.config.fundo = 'aguas-vivas'; s.config.animarFundo = true; return s; })()));
  await p.reload(); await p.waitForTimeout(300);
  await p.evaluate(function () { location.hash = '#/ajustes'; }); await p.waitForTimeout(300);
  var marca = function () {
    return p.evaluate(function () {
      var c = document.getElementById('fundoCena'); if (!c) return -1;
      var d = c.getContext('2d').getImageData(0, 0, c.width, c.height).data, h = 0;
      for (var i = 0; i < d.length; i += 97) h = (h * 31 + d[i]) >>> 0;
      return h;
    });
  };
  var cfg = function () { return p.evaluate(function () { return { mov: App.st.config.fundoMovimento, est: App.st.config.fundoEstilo, antigo: 'animarFundo' in App.st.config }; }); };
  var c = await cfg();
  if (c.mov !== false || c.antigo) erros.push('o movimento não começou desligado: ' + JSON.stringify(c));
  var a = await marca(); await p.waitForTimeout(600);
  if (a === -1) erros.push('o fundo não foi desenhado');
  else if (a !== await marca()) erros.push('o fundo se mexe com o movimento desligado');
  if (await p.getAttribute('#chaveMovimento', 'aria-checked') !== 'false') erros.push('interruptor não mostra "desligado"');
  // liga
  await p.click('#chaveMovimento');
  a = await marca(); await p.waitForTimeout(600);
  if (a === await marca()) erros.push('o fundo não se mexe com o movimento ligado');
  if (!(await cfg()).mov) erros.push('movimento ligado não foi salvo');
  if (await p.getAttribute('#chaveMovimento', 'aria-checked') !== 'true') erros.push('interruptor não mostra "ligado"');
  // desliga pelo teclado
  await p.focus('#chaveMovimento'); await p.keyboard.press('Space'); await p.waitForTimeout(100);
  a = await marca(); await p.waitForTimeout(600);
  if (a !== await marca()) erros.push('o fundo continua se mexendo depois de desligar');
  // estilo ASCII: muda o fundo e as miniaturas, sem redesenhar Ajustes
  await p.fill('#aNome', 'não salvo');
  var antes = await marca(), previa = await p.evaluate(function () { return document.querySelector('canvas[data-previa="peixes"]').toDataURL(); });
  await p.click('[data-acao="estilo-fundo"][data-v="ascii"]'); await p.waitForTimeout(100);
  if ((await cfg()).est !== 'ascii') erros.push('estilo ASCII não foi salvo');
  if (antes === await marca()) erros.push('o fundo não mudou para ASCII');
  if (previa === await p.evaluate(function () { return document.querySelector('canvas[data-previa="peixes"]').toDataURL(); })) erros.push('as miniaturas não mudaram para ASCII');
  if (await p.inputValue('#aNome') !== 'não salvo') erros.push('trocar o estilo apagou o que estava sendo digitado em Ajustes');
  // a escolha continua depois de abrir de novo
  await p.reload(); await p.waitForTimeout(400);
  c = await cfg();
  if (c.est !== 'ascii' || c.mov !== false) erros.push('escolhas do fundo não ficaram salvas: ' + JSON.stringify(c));
  await ctx.close();
  return erros;
}

// prova anterior com tempo, correção, erros no caderno e revisão
async function provasECaderno(browser) {
  var ctx = await browser.newContext({ viewport: { width: 1366, height: 860 } });
  var p = await ctx.newPage(), erros = [];
  p.on('pageerror', function (e) { erros.push(e.message); });
  p.on('console', function (m) { if (m.type() === 'error') erros.push(m.text()); });
  await p.addInitScript(function (txt) { if (!sessionStorage.getItem('semeado')) { localStorage.setItem('meuPlanoUFU.v1', txt); sessionStorage.setItem('semeado', '1'); } }, JSON.stringify(estadoLegado()));
  await p.goto(url + '#/provas'); await p.waitForTimeout(300);
  var linhas = await p.$$eval('.linha-prova', function (ls) { return ls.map(function (l) { return l.textContent; }); });
  if (linhas.length !== 3) erros.push('provas na lista: ' + linhas.length);
  if (!/2026-2.*Sugestão/.test(linhas[0] || '')) erros.push('a prova de 2026-2 não veio como sugestão');
  // começa com o tempo real
  await p.click('[data-acao="prova-comecar"][data-id="vest-2026-2"]');
  if (await p.inputValue('#pDur') !== '330') erros.push('tempo da prova de 2026-2 não é 330 min');
  await p.click('.modal .rodape .bt.pri'); await p.waitForTimeout(1200);
  var rel = await p.textContent('#provaRelogio');
  if (!/^5:(29|30):\d\d$/.test(rel)) erros.push('relógio da prova: ' + rel);
  // o tempo acaba: avisa e o relógio passa a contar o excedente
  await p.evaluate(function () { App.provaEmAndamento().inicio -= 331 * 60000; });
  await p.waitForTimeout(1300);
  if (!/Acabou o tempo da prova/.test(await p.textContent('#toasts'))) erros.push('não avisou o fim do tempo');
  if (!(await p.getAttribute('#provaRelogio', 'class') || '').includes('estourou')) erros.push('relógio não marca o tempo estourado');
  // correção: 4 erros em Matemática, o resto certo
  await p.click('[data-acao="prova-terminei"]');
  var tempo = +(await p.inputValue('#pTempo'));
  if (tempo < 330 || tempo > 333) erros.push('tempo usado: ' + tempo);
  var discs = await p.$$eval('[data-pq]', function (xs) { return xs.map(function (x) { return [x.getAttribute('data-pq'), +x.value]; }); });
  for (var d of discs) await p.fill('[data-pa="' + d[0] + '"]', String(d[0] === 'mat' ? 6 : d[1]));
  if (!/61 de 65/.test(await p.textContent('#pSoma'))) erros.push('soma na correção: ' + await p.textContent('#pSoma'));
  await p.click('.modal .rodape .bt.pri'); await p.waitForTimeout(300);
  var est = await p.evaluate(function () { var s = App.st, t = s.provas[0], sim = s.simulados.filter(function (x) { return x.tipo === 'prova'; })[0]; return { estado: t && t.estado, mat: t && t.res.mat, sim: sim && sim.disc.mat, tent: sim && sim.tentativa === t.id }; });
  if (est.estado !== 'feita' || !est.mat || est.mat.acertos !== 6 || !est.sim || !est.tent) erros.push('correção não salva: ' + JSON.stringify(est));
  // anota os erros a partir do aviso
  await p.click('#toasts button:has-text("Anotar os erros")'); await p.waitForSelector('#ePerg');
  if (await p.inputValue('#eDisc') !== 'mat') erros.push('a matéria com erros não veio escolhida');
  await p.fill('#eNum', '7'); await p.fill('#ePerg', 'Velocidade média em dois trechos'); await p.fill('#eLicao', 'Média harmônica: 72 km/h');
  await p.check('input[name=eMot][value=formula]');
  await p.click('.modal .rodape button:has-text("Salvar e anotar outro")'); await p.waitForTimeout(150);
  if (!/1 de 4/.test(await p.textContent('#eCont'))) erros.push('contador de erros anotados: ' + await p.textContent('#eCont'));
  if (await p.inputValue('#ePerg') !== '') erros.push('o formulário não limpou para o próximo erro');
  await p.click('.modal .rodape .bt.pri'); await p.waitForTimeout(150);
  if (!(await p.$('.modal'))) erros.push('salvou um erro vazio');
  await p.fill('#ePerg', 'Área do triângulo inscrito'); await p.click('.modal .rodape .bt.pri'); await p.waitForTimeout(200);
  var ce = await p.evaluate(function () { return App.st.erros.map(function (e) { return { disc: e.disc, q: e.origem.q, t: !!e.origem.tentativa, mot: e.motivo, prox: e.prox }; }); });
  if (ce.length !== 2 || ce[0].q !== '7' || !ce[0].t || ce[0].mot !== 'formula') erros.push('erros no caderno: ' + JSON.stringify(ce));
  if (!/2 de 4 anotados/.test(await p.textContent('#principal'))) erros.push('histórico não mostra os erros anotados');
  // acertos maiores que as questões são recusados (formato antigo: a pessoa informa as questões)
  await p.click('[data-acao="prova-registrar"][data-id="vest-2025-2"]');
  if (await p.inputValue('[data-pq="mat"]') !== '') erros.push('formato antigo veio com questões preenchidas');
  await p.fill('[data-pq="mat"]', '12'); await p.fill('[data-pa="mat"]', '13');
  await p.click('.modal .rodape .bt.pri'); await p.waitForTimeout(150);
  if (!(await p.$('.modal'))) erros.push('aceitou mais acertos do que questões');
  await p.click('.modal .rodape button:has-text("Cancelar")');
  // caderno: nada para hoje; o aviso aparece quando os erros vencem
  await p.evaluate(function () { location.hash = '#/erros'; }); await p.waitForTimeout(200);
  if (!/Nada para hoje/.test(await p.textContent('#principal'))) erros.push('caderno deveria estar sem erros para hoje');
  await p.evaluate(function () { App.st.erros.forEach(function (e) { e.prox = App.P.hoje(); }); App.salvar(true); location.hash = '#/inicio'; }); await p.waitForTimeout(200);
  if (!/2 erros do caderno para refazer hoje/.test(await p.textContent('#principal'))) erros.push('Início não avisa os erros para refazer');
  // revisão: tenta antes de ver a anotação
  await p.click('#principal [data-acao="revisar-erros"]'); await p.waitForSelector('#revCorpo');
  if (await p.isVisible('#revResp')) erros.push('a anotação apareceu antes da tentativa');
  await p.click('[data-r="ver"]'); await p.click('[data-r="acertei"]');
  await p.click('[data-r="ver"]'); await p.click('[data-r="errei"]');
  if (!/acertou 1/.test(await p.textContent('#revCorpo'))) erros.push('resumo da revisão: ' + await p.textContent('#revCorpo'));
  var fases = await p.evaluate(function () { var P = App.P, h = P.hoje(); return App.st.erros.map(function (e) { return [e.fase, P.diff(h, e.prox)]; }); });
  if (JSON.stringify(fases) !== '[[1,3],[0,1]]') erros.push('intervalos depois da revisão: ' + JSON.stringify(fases));
  // tudo continua salvo depois de abrir de novo; excluir a prova tira o simulado
  await p.reload(); await p.waitForTimeout(300);
  var n = await p.evaluate(function () { return [App.st.provas.length, App.st.erros.length]; });
  if (n[0] !== 1 || n[1] !== 2) erros.push('depois de abrir de novo: ' + n);
  await p.evaluate(function () { location.hash = '#/provas'; }); await p.waitForTimeout(200);
  await p.click('[data-acao="prova-excluir"]'); await p.click('.modal .rodape .bt.pri'); await p.waitForTimeout(150);
  n = await p.evaluate(function () { return [App.st.provas.length, App.st.simulados.filter(function (x) { return x.tipo === 'prova'; }).length, App.st.erros.length]; });
  if (JSON.stringify(n) !== '[0,0,2]') erros.push('excluir a prova: ' + n);
  await ctx.close();
  return erros;
}

// backup automático: a pasta escolhida é simulada com o armazenamento privado
// do navegador (OPFS), que só existe em http; por isso este teste usa um servidor local
// a interface de 28/11/2026: atividade de agora, registro rápido, conteúdos por matéria, semana que abre o dia e a barra do celular
async function navegacaoERegistro(browser) {
  var erros = [];
  var AGORA = new Date('2026-12-01T14:20:00'); // terça, no meio da tarde de estudo
  async function abrir(opc) {
    var ctx = await browser.newContext(opc);
    var p = await ctx.newPage();
    p.on('pageerror', function (e) { erros.push(e.message); });
    p.on('console', function (m) { if (m.type() === 'error') erros.push(m.text()); });
    await p.clock.install({ time: AGORA });
    await p.addInitScript(function (txt) { if (!sessionStorage.getItem('semeado')) { localStorage.setItem('meuPlanoUFU.v1', txt); sessionStorage.setItem('semeado', '1'); } }, JSON.stringify(estadoLegado()));
    await p.goto(url + '#/hoje'); await p.waitForTimeout(300);
    return { ctx: ctx, p: p };
  }
  var ir = function (p, t) { return p.evaluate(function (t) { document.querySelectorAll('.fundo-modal').forEach(function (m) { m.remove(); }); location.hash = '#/' + t; }, t).then(function () { return p.waitForTimeout(200); }); };

  /* ------------------------------ computador ------------------------------ */
  var a = await abrir({ viewport: { width: 1366, height: 860 } }), p = a.p;
  // Hoje: uma atividade em foco, a que já passou marcada, botão forte só no foco
  var hoje = await p.evaluate(function () {
    var foco = document.querySelectorAll('.item.foco'), passou = document.querySelectorAll('.item.passou');
    var pri = Array.prototype.filter.call(document.querySelectorAll('.item .acoes .bt.pri'), function (b) { return !b.closest('.item.foco'); }).length;
    return { foco: foco.length, focoId: foco[0] && foco[0].id, focoTit: foco[0] && foco[0].querySelector('.tt') && foco[0].querySelector('.tt').textContent, rotulo: foco[0] && (foco[0].querySelector('.rotulo-foco') || {}).textContent, passou: passou.length, passouTag: document.querySelectorAll('.item.passou .passou-tag').length, priFora: pri };
  });
  if (hoje.foco !== 1) erros.push('atividades em foco no Hoje: ' + hoje.foco);
  if (!/^Agora/.test(hoje.rotulo || '')) erros.push('o foco das 14:20 não diz "Agora": ' + hoje.rotulo);
  if (hoje.passou < 1 || hoje.passouTag !== hoje.passou) erros.push('atividades que passaram do horário: ' + JSON.stringify(hoje));
  if (hoje.priFora) erros.push('botão de destaque fora da atividade em foco: ' + hoje.priFora);
  // Início: o mesmo foco no cartão "Agora"
  await ir(p, 'inicio');
  var tit = await p.evaluate(function () { var d = document.querySelector('.agora-destaque .tt'); return d && d.textContent; });
  if (!tit || tit !== hoje.focoTit) erros.push('o cartão "Agora" do Início não é a atividade em foco: ' + tit + ' x ' + hoje.focoTit);
  if (!/passou do horário|passaram do horário/.test(await p.textContent('#principal'))) erros.push('o Início não avisa o que passou do horário');
  // Registrar: três campos e Enter
  await p.click('.lateral .bt-registrar'); await p.waitForSelector('#rTot');
  if (await p.evaluate(function () { return document.activeElement && document.activeElement.id; }) !== 'rTot') erros.push('o cursor não foi para Questões');
  await p.fill('#rTot', '10'); await p.fill('#rAc', '11'); await p.press('#rAc', 'Enter'); await p.waitForTimeout(150);
  if (!(await p.$('.modal'))) erros.push('aceitou mais acertos do que questões');
  await p.selectOption('#rDisc', 'fis'); await p.fill('#rAc', '7'); await p.press('#rAc', 'Enter'); await p.waitForTimeout(200);
  if (await p.$('.modal #rTot')) erros.push('o registro não fechou a janela');
  var q = await p.evaluate(function () { return App.st.questoes.map(function (x) { return [x.disc, x.total, x.acertos, x.origem, x.data]; }); });
  if (q.length !== 1 || q[0][0] !== 'fis' || q[0][1] !== 10 || q[0][2] !== 7 || q[0][3] !== 'rapido' || q[0][4] !== '2026-12-01') erros.push('questões registradas: ' + JSON.stringify(q));
  if (!/7 de 10 registradas/.test(await p.textContent('#toasts'))) erros.push('sem o aviso do registro');
  // o atalho "Anotar um erro" troca de janela
  await p.click('.lateral .bt-registrar'); await p.click('.modal [data-acao="reg-erro"]'); await p.waitForTimeout(150);
  if (!(await p.$('#ePerg')) || (await p.$('#rTot'))) erros.push('"Anotar um erro" não abriu o caderno no lugar do registro');
  // Conteúdos: um cartão por matéria; o cartão abre a lista
  await ir(p, 'conteudos');
  var c = await p.evaluate(function () { return { cartoes: document.querySelectorAll('.materia-cartao').length, linhas: document.querySelectorAll('tr.linha').length, obj: App.P.OBJETIVAS.length }; });
  if (c.cartoes !== c.obj || c.linhas) erros.push('resumo de Conteúdos: ' + JSON.stringify(c));
  await p.click('.materia-cartao[data-v="bio"]'); await p.waitForTimeout(150);
  var lb = await p.$$eval('tr.linha', function (ls) { return ls.length; });
  if (!lb) erros.push('o cartão de Biologia não abriu a lista');
  // a busca, mesmo em "Todas", mostra a lista
  await p.click('.chip[data-v="todas"]'); await p.waitForTimeout(150); await p.fill('#fBusca', 'célula'); await p.waitForTimeout(400);
  if (!(await p.$$eval('tr.linha', function (ls) { return ls.length; }))) erros.push('a busca em "Todas" não mostrou a lista');
  // Semana: o bloco de outro dia abre esse dia, na atividade
  await ir(p, 'semana');
  var bl = await p.evaluate(function () { var b = Array.prototype.filter.call(document.querySelectorAll('a.bl'), function (x) { return x.getAttribute('data-d') === '2026-12-03'; })[0]; return b && { d: b.getAttribute('data-d'), id: b.getAttribute('data-id') }; });
  if (!bl) erros.push('a semana não tem blocos clicáveis na quinta');
  else {
    await p.click('a.bl[data-d="2026-12-03"][data-id="' + bl.id + '"]'); await p.waitForTimeout(300);
    var r = await p.evaluate(function (id) { var it = document.getElementById('it-' + id); return { hash: location.hash, piscar: !!(it && it.classList.contains('piscar')), dia: App.ui.hojeData }; }, bl.id);
    if (r.hash !== '#/hoje' || r.dia !== '2026-12-03' || !r.piscar) erros.push('o bloco da semana não abriu o dia: ' + JSON.stringify(r));
  }
  await a.ctx.close();

  /* -------------------------------- celular ------------------------------- */
  var b = await abrir({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true }); p = b.p;
  var barra = await p.evaluate(function () {
    var vis = function (el) { return !!el && getComputedStyle(el).display !== 'none' && el.getBoundingClientRect().height > 0; };
    return { barra: vis(document.querySelector('.barra-baixo')), itens: document.querySelectorAll('.barra-baixo > a, .barra-baixo > button').length, nav: vis(document.querySelector('.lateral .nav')), ativo: (document.querySelector('.barra-baixo a.ativo') || {}).getAttribute ? document.querySelector('.barra-baixo a.ativo').getAttribute('data-v') : null };
  });
  if (!barra.barra || barra.itens !== 5 || barra.nav) erros.push('barra do celular: ' + JSON.stringify(barra));
  if (barra.ativo !== 'hoje') erros.push('a barra não marca a tela Hoje: ' + barra.ativo);
  await p.click('.barra-baixo [data-acao="menu-mais"]'); await p.waitForSelector('.menu-mais');
  var n = await p.$$eval('.menu-mais a[data-v]', function (ls) { return ls.length; });
  if (n !== 12) erros.push('"Mais" mostra ' + n + ' telas');
  await p.click('.menu-mais a[data-v="obras"]'); await p.waitForTimeout(250);
  if (await p.$('.menu-mais')) erros.push('"Mais" não fechou ao escolher a tela');
  if (await p.evaluate(function () { return location.hash; }) !== '#/obras') erros.push('"Mais" não levou a Obras');
  await p.click('.barra-baixo [data-acao="registrar"]'); await p.waitForSelector('#rTot');
  await p.evaluate(function () { document.querySelectorAll('.fundo-modal').forEach(function (m) { m.remove(); }); });
  // nenhuma tela rola para o lado no celular
  for (var t of TELAS) {
    await ir(p, t);
    var larg = await p.evaluate(function () { return document.documentElement.scrollWidth - window.innerWidth; });
    if (larg > 0) erros.push(t + ' rola para o lado no celular (' + larg + 'px)');
  }
  await b.ctx.close();
  return erros;
}

// cartões de memória: criar, importar do Anki, limite de novos, revisão pelo teclado, revisão junto com o caderno e "Virar cartão"
async function cartoesDeMemoria(browser) {
  var erros = [];
  var ctx = await browser.newContext({ viewport: { width: 1366, height: 860 } });
  var p = await ctx.newPage();
  p.on('pageerror', function (e) { erros.push(e.message); });
  p.on('console', function (m) { if (m.type() === 'error') erros.push(m.text()); });
  await p.clock.install({ time: new Date('2026-12-01T10:00:00') });
  await p.addInitScript(function (txt) { if (!sessionStorage.getItem('semeado')) { localStorage.setItem('meuPlanoUFU.v1', txt); sessionStorage.setItem('semeado', '1'); } }, JSON.stringify(estadoLegado()));
  await p.goto(url + '#/cartoes'); await p.waitForTimeout(300);
  var hoje = await p.evaluate(function () { return App.P.hoje(); });
  if (!/Ainda não há cartões/.test(await p.textContent('#principal'))) erros.push('tela vazia sem a explicação');
  // criar dois, um atrás do outro; sem verso não salva
  await p.click('#principal [data-acao="cartao-novo"]'); await p.waitForSelector('#kFrente');
  await p.selectOption('#kDisc', 'fis');
  await p.fill('#kFrente', 'Fórmula da velocidade média'); await p.fill('#kVerso', 'v = Δs / Δt');
  await p.click('.modal .rodape button:has-text("Salvar e criar outro")'); await p.waitForTimeout(150);
  if (await p.inputValue('#kFrente') !== '') erros.push('o formulário não limpou para o próximo cartão');
  await p.fill('#kFrente', 'Sem verso'); await p.click('.modal .rodape .bt.pri'); await p.waitForTimeout(150);
  if (!(await p.$('.modal #kFrente'))) erros.push('salvou um cartão sem verso');
  await p.fill('#kFrente', 'Segunda lei de Newton'); await p.fill('#kVerso', 'F = m · a');
  await p.click('.modal .rodape .bt.pri'); await p.waitForTimeout(200);
  var k = await p.evaluate(function () { return App.st.cartoes.map(function (c) { return [c.disc, c.frente, c.novo, c.prox]; }); });
  if (k.length !== 2 || k[0][0] !== 'fis' || k[1][0] !== 'fis' || !k[0][2] || k[0][3] !== hoje) erros.push('cartões criados: ' + JSON.stringify(k));
  // importar do Anki: cabeçalhos, coluna do tipo de nota, HTML, aspas e linha repetida
  await p.click('#principal [data-acao="cartao-importar"]'); await p.waitForSelector('#ankTxt');
  await p.fill('#ankTxt', '#separator:tab\n#html:true\n#notetype column:1\nBásico\tCapital da França\tParis<br>(França)\nBásico\t"Frase; com\taspas"\tok &amp; certo\nBásico\tCapital da França\tParis<br>(França)\nBásico\tSem verso\t\n');
  await p.waitForTimeout(100);
  if (!/2 cartões encontrados/.test(await p.textContent('#ankPrevia'))) erros.push('prévia do Anki: ' + await p.textContent('#ankPrevia'));
  await p.selectOption('#ankDisc', 'his'); await p.click('.modal .rodape .bt.pri'); await p.waitForTimeout(200);
  var imp = await p.evaluate(function () { return App.st.cartoes.filter(function (c) { return c.origem && c.origem.anki; }).map(function (c) { return [c.disc, c.frente, c.verso]; }); });
  if (imp.length !== 2 || imp[0][0] !== 'his' || imp[0][2] !== 'Paris\n(França)' || imp[1][1] !== 'Frase; com\taspas' || imp[1][2] !== 'ok & certo') erros.push('importados: ' + JSON.stringify(imp));
  // limite de novos por dia
  await p.evaluate(function () { for (var i = 0; i < 10; i++) App.P.novoCartao(App.st, { disc: 'qui', frente: 'q' + i, verso: 'r' + i }, App.P.hoje()); App.salvar(true); App.render(); });
  await p.selectOption('#cartLimite', '5'); await p.waitForTimeout(200);
  if (await p.textContent('.numero-grande') !== '5') erros.push('com limite 5, a revisão de hoje tem ' + await p.textContent('.numero-grande'));
  // revisão: espaço mostra, 3 é Fácil; Errei repete no fim sem contar duas vezes
  await p.click('#principal [data-acao="revisar-cartoes"]'); await p.waitForSelector('.cart-frente');
  if (await p.isVisible('#cartVerso')) erros.push('o verso apareceu antes de virar');
  await p.keyboard.press(' '); await p.waitForTimeout(80);
  if (!(await p.isVisible('#cartVerso'))) erros.push('espaço não mostrou a resposta');
  if (!/em 3 dias/.test(await p.textContent('#cartBotoes'))) erros.push('o botão Fácil não diz quando volta: ' + await p.textContent('#cartBotoes'));
  await p.keyboard.press('3'); await p.waitForTimeout(80);
  var errado = await p.evaluate(function () { return App.st.cartoes.filter(function (c) { return c.frente === document.querySelector('.cart-frente').textContent; })[0].id; });
  await p.click('#cartBotoes [data-r="ver"]'); await p.click('#cartBotoes [data-r="errei"]'); await p.waitForTimeout(80);
  for (var i = 0; i < 4; i++) { await p.keyboard.press(' '); await p.waitForTimeout(60); await p.keyboard.press('3'); await p.waitForTimeout(60); }
  var fim = await p.textContent('#cartRev');
  if (!/de novo, para fixar/.test(fim) && !/revisou 5 cartões/.test(fim)) erros.push('a revisão não terminou: ' + fim.slice(0, 120));
  if (/de novo, para fixar/.test(fim)) { await p.keyboard.press(' '); await p.waitForTimeout(60); await p.keyboard.press('3'); await p.waitForTimeout(100); fim = await p.textContent('#cartRev'); }
  if (!/revisou 5 cartões/.test(fim) || !/Errei: 1/.test(fim)) erros.push('resumo da revisão: ' + fim.slice(0, 160));
  var rev = await p.evaluate(function (id) {
    var cs = App.st.cartoes.filter(function (c) { return !c.novo; });
    var e = cs.filter(function (c) { return c.id === id; })[0];
    return { n: cs.length, hist: cs.map(function (c) { return c.hist.length; }).join(''), errei: e && e.prox, outros: cs.filter(function (c) { return c.id !== id; }).map(function (c) { return c.prox; }) };
  }, errado);
  if (rev.n !== 5 || rev.hist !== '11111' || rev.errei !== '2026-12-02' || rev.outros.some(function (d) { return d !== '2026-12-04'; })) erros.push('agenda depois da revisão: ' + JSON.stringify(rev));
  await p.click('.modal .rodape button:has-text("Fechar")');
  // revisão do dia junto com o caderno: o aviso soma os dois e um leva ao outro
  await p.evaluate(function () {
    var s = App.st, e = App.P.anotarErro(s, { disc: 'mat', pergunta: 'Área do triângulo', licao: 'base · altura / 2' }, '2026-11-30');
    var k0 = s.cartoes.filter(function (c) { return !c.novo; })[0]; k0.prox = '2026-12-01';
    App.salvar(true); location.hash = '#/inicio';
  });
  await p.waitForTimeout(250);
  var tx = await p.textContent('#principal');
  if (!/1 erro do caderno e 1 cartão para revisar hoje/.test(tx)) erros.push('aviso do dia no Início: ' + (tx.match(/[^.]*para (revisar|refazer) hoje[^.]*/) || ['nenhum'])[0]);
  await p.click('#principal [data-acao="revisar-hoje"]'); await p.waitForSelector('#revCorpo');
  await p.click('#revCorpo [data-r="ver"]'); await p.click('#revCorpo [data-r="acertei"]'); await p.waitForTimeout(100);
  await p.click('#revCorpo [data-r="cartoes"]'); await p.waitForTimeout(150);
  if (!(await p.$('#cartRev .cart-frente')) || (await p.$$('.fundo-modal')).length !== 1) erros.push('o fim do caderno não levou aos cartões');
  await p.evaluate(function () { document.querySelectorAll('.fundo-modal').forEach(function (m) { m.parentNode.removeChild(m); }); });
  // do caderno de erros para um cartão
  await p.evaluate(function () { location.hash = '#/erros'; App.ui.errFiltro = 'todos'; App.render(); }); await p.waitForTimeout(200);
  await p.click('[data-acao="cartao-de-erro"]'); await p.waitForSelector('#kFrente');
  if (await p.inputValue('#kFrente') !== 'Área do triângulo' || await p.inputValue('#kVerso') !== 'base · altura / 2' || await p.inputValue('#kDisc') !== 'mat') erros.push('o cartão não veio da anotação');
  await p.click('.modal .rodape .bt.pri'); await p.waitForTimeout(200);
  if (!/tem cartão/.test(await p.textContent('#principal')) || await p.$('[data-acao="cartao-de-erro"]')) erros.push('a anotação não mostra que já virou cartão');
  if (!(await p.evaluate(function () { return App.st.cartoes.some(function (c) { return c.origem && c.origem.erro; }); }))) erros.push('o cartão não guarda de qual erro veio');
  // o Registrar também cria cartão
  await p.click('.lateral .bt-registrar'); await p.click('.modal [data-acao="reg-cartao"]'); await p.waitForTimeout(150);
  if (!(await p.$('#kFrente')) || (await p.$('#rTot'))) erros.push('"Criar cartão" do Registrar não abriu o cartão');
  await ctx.close();
  return erros;
}

function servidorLocal() {
  var http = require('http');
  var tipos = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.ico': 'image/x-icon', '.png': 'image/png' };
  var srv = http.createServer(function (req, res) {
    var arq = path.join(raiz, decodeURIComponent(req.url.split('?')[0]));
    if (arq.indexOf(raiz) !== 0 || !fs.existsSync(arq) || fs.statSync(arq).isDirectory()) { res.writeHead(404); res.end(); return; }
    res.writeHead(200, { 'Content-Type': tipos[path.extname(arq)] || 'application/octet-stream' });
    fs.createReadStream(arq).pipe(res);
  });
  return new Promise(function (ok) { srv.listen(0, '127.0.0.1', function () { ok(srv); }); });
}
async function backupAutomatico(browser) {
  var srv = await servidorLocal(), erros = [];
  var base = 'http://127.0.0.1:' + srv.address().port + '/index.html';
  var ctx = await browser.newContext({ viewport: { width: 1366, height: 860 } });
  var p = await ctx.newPage();
  p.on('pageerror', function (e) { erros.push(e.message); });
  await p.addInitScript(function (txt) {
    if (!sessionStorage.getItem('semeado')) { localStorage.setItem('meuPlanoUFU.v1', txt); sessionStorage.setItem('semeado', '1'); }
    window.showDirectoryPicker = async function () { var r = await navigator.storage.getDirectory(); return r.getDirectoryHandle('pasta-backup', { create: true }); };
    if (sessionStorage.getItem('pedir')) {
      // como o Edge ao abrir de novo: a pasta lembrada, mas a permissão precisa ser dada outra vez
      var dada = false;
      FileSystemHandle.prototype.queryPermission = async function () { return dada ? 'granted' : 'prompt'; };
      FileSystemHandle.prototype.requestPermission = async function () { dada = true; return 'granted'; };
    }
  }, JSON.stringify(estadoLegado()));
  var arquivos = function () {
    return p.evaluate(async function () {
      var d = await (await navigator.storage.getDirectory()).getDirectoryHandle('pasta-backup', { create: true }), r = {};
      for await (var [n, h] of d.entries()) { if (/\.crswap$/.test(n)) continue; try { r[n] = await (await h.getFile()).text(); } catch (e) { /* em gravação: lê na próxima volta */ } }
      return r;
    });
  };
  var esperar = async function (fn, ms) { for (var i = 0; i < (ms || 3000) / 100; i++) { if (await fn()) return true; await p.waitForTimeout(100); } return false; };
  await p.goto(base); await p.waitForTimeout(300);
  var hoje = await p.evaluate(function () { return App.P.hoje(); });
  // cópias diárias antigas que já estavam na pasta: 16 + um arquivo que não é do app
  await p.evaluate(async function () {
    var d = await (await navigator.storage.getDirectory()).getDirectoryHandle('pasta-backup', { create: true });
    for (var i = 1; i <= 16; i++) { var n = 'meu-plano-ufu-2026-10-' + (i < 10 ? '0' : '') + i + '.json'; var w = await (await d.getFileHandle(n, { create: true })).createWritable(); await w.write('{}'); await w.close(); }
    var w2 = await (await d.getFileHandle('outro.json', { create: true })).createWritable(); await w2.write('x'); await w2.close();
  });
  await p.evaluate(function () { location.hash = '#/ajustes'; }); await p.waitForTimeout(200);
  if (!/Escolher pasta/.test(await p.textContent('#cxBackupAuto'))) erros.push('Ajustes sem "Escolher pasta"');
  await p.fill('#aNome', 'Digitando');
  await p.click('#cxBackupAuto [data-acao="backup-pasta"]');
  if (!await esperar(async function () { return /Ligado/.test(await p.textContent('#cxBackupAuto')); })) erros.push('não ligou: ' + await p.textContent('#cxBackupAuto'));
  if (await p.inputValue('#aNome') !== 'Digitando') erros.push('a atualização do backup apagou o que estava sendo digitado em Ajustes');
  var a = await arquivos();
  if (!a['meu-plano-ufu-backup.json'] || JSON.parse(a['meu-plano-ufu-backup.json']).config.nome !== 'Teste') erros.push('cópia mais recente errada');
  if (!a['meu-plano-ufu-' + hoje + '.json']) erros.push('sem a cópia do dia');
  var diarios = Object.keys(a).filter(function (n) { return /^meu-plano-ufu-\d{4}-\d{2}-\d{2}\.json$/.test(n); }).sort();
  if (diarios.length !== 14 || diarios[0] !== 'meu-plano-ufu-2026-10-04.json') erros.push('cópias diárias: ' + diarios.length + ', a mais velha ' + diarios[0]);
  if (!a['outro.json']) erros.push('apagou um arquivo que não é do app');
  if (JSON.parse(a['meu-plano-ufu-backup.json']).ultimoBackup !== hoje) erros.push('ultimoBackup não foi para hoje');
  // uma mudança grava sozinha depois da espera
  await p.evaluate(function () { App.backupAuto.espera = 200; App.st.config.nome = 'Mudou'; App.salvar(); });
  if (!await esperar(async function () { var x = await arquivos(); return /"nome":"Mudou"/.test(x['meu-plano-ufu-backup.json']); })) erros.push('a mudança não foi gravada');
  await p.evaluate(function () { location.hash = '#/inicio'; }); await p.waitForTimeout(200);
  if (await p.$('#avisoBackupAuto .aviso')) erros.push('aviso de backup com o backup ligado');
  // ao abrir de novo, o navegador pede a permissão: o Início mostra o botão
  await p.evaluate(function () { sessionStorage.setItem('pedir', '1'); });
  await p.reload(); await p.waitForTimeout(400);
  if (!/pausado/.test(await p.textContent('#avisoBackupAuto'))) erros.push('sem o aviso de backup pausado');
  await p.evaluate(function () { App.backupAuto.espera = 200; App.st.config.nome = 'Depois'; App.salvar(true); });
  await p.click('#avisoBackupAuto [data-acao="backup-continuar"]');
  if (!await esperar(async function () { var x = await arquivos(); return /"nome":"Depois"/.test(x['meu-plano-ufu-backup.json']); })) erros.push('não continuou depois da permissão');
  if (await p.$('#avisoBackupAuto .aviso')) erros.push('o aviso continuou depois da permissão');
  // apagar tudo: guarda a cópia antes e não troca a cópia boa pelo estado vazio
  await p.evaluate(function () { location.hash = '#/ajustes'; }); await p.waitForTimeout(200);
  await p.click('[data-acao="apagar-tudo"]'); await p.waitForTimeout(100);
  await p.click('.fundo-modal .rodape .bt.perigo, .fundo-modal .rodape .bt.pri');
  await p.waitForTimeout(800);
  a = await arquivos();
  if (!/"nome":"Depois"/.test(a['meu-plano-ufu-antes-de-apagar-' + hoje + '.json'] || '')) erros.push('sem a cópia de antes de apagar');
  if (!/"nome":"Depois"/.test(a['meu-plano-ufu-backup.json'])) erros.push('o estado vazio substituiu a cópia boa');
  // pasta que sumiu: o backup para e diz o motivo
  await p.evaluate(function () {
    document.querySelectorAll('.fundo-modal').forEach(function (m) { m.remove(); });
    FileSystemDirectoryHandle.prototype.getFileHandle = function () { return Promise.reject(new DOMException('sumiu', 'NotFoundError')); };
    App.st.configurado = true; location.hash = '#/ajustes';
  });
  await p.waitForTimeout(200);
  await p.click('#cxBackupAuto [data-acao="backup-agora"]');
  if (!await esperar(async function () { return /não foi encontrada/.test(await p.textContent('#cxBackupAuto')); })) erros.push('sem o aviso de pasta não encontrada: ' + await p.textContent('#cxBackupAuto'));
  // desligar: depois de abrir de novo, volta a oferecer a escolha da pasta
  await p.click('#cxBackupAuto [data-acao="backup-desligar"]'); await p.waitForTimeout(100);
  await p.click('.fundo-modal .rodape .bt.perigo, .fundo-modal .rodape .bt.pri'); await p.waitForTimeout(300);
  await p.reload(); await p.waitForTimeout(400);
  await p.evaluate(function () { document.querySelectorAll('.fundo-modal').forEach(function (m) { m.remove(); }); location.hash = '#/ajustes'; }); await p.waitForTimeout(200);
  if (!/Escolher pasta/.test(await p.textContent('#cxBackupAuto'))) erros.push('desligar não esqueceu a pasta');
  await ctx.close(); srv.close();
  return erros;
}

(async function () {
  if (capturas) fs.mkdirSync(capturas, { recursive: true });
  var browser = await chromium.launch();
  var falhas = 0;
  var cenarios = [
    ['novo', null],
    ['legado', estadoLegado],
    ['tema-escuro-com-fundo', function () { var s = estadoLegado(); s.config.tema = 'escuro'; s.config.fundo = 'peixes'; return s; }],
    ['transferencia', function () {
      var s = estadoLegado();
      s.config.edicao = 'transferencia-2027'; s.config.objetivo = 'transferencia'; s.config.dataProva = '2027-08-15';
      s.config.curso = { nome: 'Engenharia de Computação', campus: 'Santa Mônica', area: 'engenharias' };
      s.config.cursoAtual = { nome: 'Sistemas de Informação', instituicao: 'Outra faculdade', area: 'exatas' };
      s.config.pesos = { por: 1, red: 1 };
      return s;
    }]
  ];
  for (var i = 0; i < cenarios.length; i++) {
    var erros = await cenario(browser, cenarios[i][0], cenarios[i][1]);
    console.log(cenarios[i][0] + ': ' + (erros.length ? 'ERROS\n  ' + erros.join('\n  ') : 'ok'));
    falhas += erros.length;
  }
  for (var m of ['vestibular', 'transferencia']) {
    var e2 = await primeiroAcesso(browser, m);
    console.log('primeiro acesso (' + m + '): ' + (e2.length ? 'ERROS\n  ' + e2.join('\n  ') : 'ok'));
    falhas += e2.length;
  }
  var e3 = await colunaLateral(browser);
  console.log('coluna lateral (recolher e abrir): ' + (e3.length ? 'ERROS\n  ' + e3.slice(0, 10).join('\n  ') : 'ok'));
  falhas += e3.length;
  var e4 = await fundo(browser);
  console.log('fundo (parado por padrão, movimento e ASCII): ' + (e4.length ? 'ERROS\n  ' + e4.join('\n  ') : 'ok'));
  falhas += e4.length;
  var e5 = await provasECaderno(browser);
  console.log('provas anteriores e caderno de erros: ' + (e5.length ? 'ERROS\n  ' + e5.join('\n  ') : 'ok'));
  falhas += e5.length;
  var e6 = await backupAutomatico(browser);
  console.log('backup automático: ' + (e6.length ? 'ERROS\n  ' + e6.join('\n  ') : 'ok'));
  falhas += e6.length;
  var e7 = await navegacaoERegistro(browser);
  console.log('interface (agora, registrar, conteúdos, semana, celular): ' + (e7.length ? 'ERROS\n  ' + e7.join('\n  ') : 'ok'));
  falhas += e7.length;
  var e8 = await cartoesDeMemoria(browser);
  console.log('cartões de memória: ' + (e8.length ? 'ERROS\n  ' + e8.join('\n  ') : 'ok'));
  falhas += e8.length;
  await browser.close();
  if (falhas) { console.log('FALHOU'); process.exit(1); }
  console.log('TODAS AS TELAS OK');
})();
