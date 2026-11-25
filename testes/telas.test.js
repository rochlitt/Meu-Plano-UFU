/* Teste das telas no navegador (precisa do Playwright com Chromium):
   node testes/telas.test.js [pasta-para-capturas]
   Abre o app em várias situações (primeiro acesso, dados da versão 1.x,
   tema escuro com fundo e edição de transferência), passa por todas as telas
   e falha se aparecer algum erro no console ou a mensagem "Algo deu errado".
   Também mede a coluna lateral quadro a quadro ao recolher e abrir e
   confere o fundo: parado por padrão, o interruptor de movimento e o
   estilo ASCII. */
'use strict';
var path = require('path'), fs = require('fs');
var chromium = require('playwright').chromium;
var raiz = path.join(__dirname, '..');
var url = 'file://' + path.join(raiz, 'index.html');
var capturas = process.argv[2] || null;
var TELAS = ['inicio', 'hoje', 'semana', 'conteudos', 'desempenho', 'faculdade', 'obras', 'estrategia', 'ajustes'];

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
  await browser.close();
  if (falhas) { console.log('FALHOU'); process.exit(1); }
  console.log('TODAS AS TELAS OK');
})();
