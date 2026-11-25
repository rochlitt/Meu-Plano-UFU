/* Teste das telas no navegador (precisa do Playwright com Chromium):
   node testes/telas.test.js [pasta-para-capturas]
   Abre o app em três situações (primeiro acesso, dados da versão 1.x e
   edição de transferência), passa por todas as telas e falha se aparecer
   algum erro no console ou a mensagem "Algo deu errado". */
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
    await p.fill('#pAtualNome', 'Direito'); await p.selectOption('#pAtualArea', 'sociais');
    await p.fill('#pAlvoNome', 'Engenharia Civil'); await p.selectOption('#pAlvoArea', 'engenharias');
    var aviso = await p.textContent('#pAfin');
    if (!/áreas diferentes/.test(aviso)) erros.push('aviso de afinidade não apareceu');
    await p.fill('#pData', '2027-08-15');
  } else {
    await p.selectOption('#pCursoV', 'cc');
  }
  await p.click('.modal .rodape .bt.pri'); await p.waitForTimeout(300);
  var c = await p.evaluate(function () { return { ed: App.st.config.edicao, ok: App.st.configurado, red: App.st.config.pesos.red, modal: !!document.querySelector('.modal') }; });
  if (!c.ok || c.modal) erros.push('primeiro acesso não concluiu');
  if (modo === 'transferencia' && c.ed !== 'transferencia-2027') erros.push('edição errada: ' + c.ed);
  if (modo === 'vestibular' && c.red !== 3) erros.push('pesos de Ciência da Computação não aplicados');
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
  await browser.close();
  if (falhas) { console.log('FALHOU'); process.exit(1); }
  console.log('TODAS AS TELAS OK');
})();
