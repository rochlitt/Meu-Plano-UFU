/* Teste de fumaça do motor de planejamento, sem navegador:
   node testes/planejador.test.js
   Simula semanas de uso em cada edição e confere que os planos são
   gerados sem erro, com atividades só das matérias da edição. */
'use strict';
var path = require('path'), assert = require('assert');
var raiz = path.join(__dirname, '..');
global.UFU = require(path.join(raiz, 'js/dados.js'));
require(path.join(raiz, 'edicoes/vestibular-2027-2.js'));
require(path.join(raiz, 'edicoes/transferencia-2027.js'));
var P = require(path.join(raiz, 'js/planejador.js'));
var U = global.UFU;

function simular(edicao, opt) {
  var st = P.novoEstado();
  P.aplicarEdicao(st, edicao, { dataProva: opt.dataProva, curso: opt.curso || null });
  st.configurado = true;
  st.inicio = opt.inicio;
  var d = opt.inicio, dias = 0, itens = 0, discs = {};
  while (d < st.config.dataProva && dias < opt.dias) {
    var plano = P.gerarDia(st, d, {});
    st.planos[d] = plano;
    plano.itens.forEach(function (it) {
      itens++;
      if (it.disc) discs[it.disc] = true;
      assert.ok(it.ini < it.fim || it.min === 0, 'horário inválido em ' + d + ': ' + it.titulo);
      // conclui tudo para o estado evoluir
      try { P.concluirItem(st, d, it.id, { questoes: [], revisoes: {} }); } catch (e) { /* alguns tipos pedem dados */ }
    });
    d = P.addDays(d, 1); dias++;
  }
  return { st: st, itens: itens, discs: Object.keys(discs).sort() };
}

var v = simular('vestibular-2027-2', { inicio: '2026-11-30', dias: 140, curso: { id: 'cc', nome: 'Ciência da Computação' } });
assert.ok(v.itens > 300, 'vestibular: poucas atividades (' + v.itens + ')');
assert.deepStrictEqual(v.st.config.pesos.mat, 3, 'pesos de Ciência da Computação');
['mat', 'fis', 'his', 'lit', 'red'].forEach(function (k) { assert.ok(v.discs.indexOf(k) >= 0, 'vestibular sem ' + k); });
console.log('vestibular-2027-2: ' + v.itens + ' atividades, matérias: ' + v.discs.join(' '));

var t = simular('transferencia-2027', { inicio: '2027-03-01', dataProva: '2027-08-15', dias: 160 });
var proibidas = t.discs.filter(function (k) { return ['mat', 'fis', 'qui', 'bio', 'lit', 'lin', 'his', 'geo', 'fil', 'soc'].indexOf(k) >= 0; });
assert.deepStrictEqual(proibidas, [], 'transferência com matérias fora da prova: ' + proibidas);
assert.ok(t.discs.indexOf('por') >= 0 && t.discs.indexOf('red') >= 0, 'transferência sem Português ou Redação');
assert.strictEqual(U.OBRAS.length, 0);
console.log('transferencia-2027: ' + t.itens + ' atividades, matérias: ' + t.discs.join(' '));

// estado salvo da versão 1.x (sem edição) vira vestibular 2027-2 + Ciência da Computação
var antigo = { config: { nome: 'X', dataProva: '2027-04-04', pesos: { mat: 3, red: 3 } }, configurado: true, topicos: {}, planos: {} };
P.completarEstado(antigo);
assert.strictEqual(antigo.config.edicao, 'vestibular-2027-2');
assert.strictEqual(antigo.config.curso.id, 'cc');
console.log('migração da versão 1.x: ok');
// caderno de erros: volta em 1, 3, 7 e 21 dias; errou de novo, recomeça
var ce = P.novoEstado();
var er = P.anotarErro(ce, { disc: 'mat', pergunta: 'p', licao: 'l' }, '2027-01-10');
assert.strictEqual(er.prox, '2027-01-11');
assert.strictEqual(P.errosParaRever(ce, '2027-01-10').length, 0);
assert.strictEqual(P.errosParaRever(ce, '2027-01-11').length, 1);
P.revisarErro(ce, er.id, true, '2027-01-11'); assert.strictEqual(er.prox, '2027-01-14');
P.revisarErro(ce, er.id, false, '2027-01-14'); assert.strictEqual(er.fase, 0); assert.strictEqual(er.prox, '2027-01-15');
['2027-01-15', '2027-01-18', '2027-01-25'].forEach(function (d) { P.revisarErro(ce, er.id, true, d); });
assert.strictEqual(er.prox, '2027-02-15'); assert.ok(!er.resolvido, 'resolvido antes da quarta vez');
P.revisarErro(ce, er.id, true, '2027-02-15');
assert.strictEqual(er.resolvido, '2027-02-15');
assert.strictEqual(P.errosParaRever(ce, '2027-12-31').length, 0);
assert.strictEqual(er.hist.length, 6);
// errou de novo num conteúdo já estudado: ele entra na revisão do dia seguinte
ce.topicos['mat.x'] = { n: 3, min: 50, rv: '2027-03-30' };
var er2 = P.anotarErro(ce, { disc: 'mat', top: 'mat.x', pergunta: 'p' }, '2027-03-01');
P.revisarErro(ce, er2.id, false, '2027-03-02');
assert.strictEqual(ce.topicos['mat.x'].rv, '2027-03-03');
assert.strictEqual(P.completarEstado({ config: {}, topicos: {}, planos: {} }).erros.length, 0, 'estado antigo sem caderno');
console.log('caderno de erros: ok');
// cartões: novo entra no dia; Errei volta amanhã, Difícil devagar, Fácil rápido; limite de novos por dia
var kc = P.novoEstado(); kc.config.cartoesNovosDia = 2;
var k1 = P.novoCartao(kc, { disc: 'fis', frente: 'v média', verso: 'Δs/Δt' }, '2027-01-10');
P.novoCartao(kc, { disc: 'fis', frente: 'a', verso: 'b' }, '2027-01-10');
P.novoCartao(kc, { disc: 'fis', frente: 'c', verso: 'd' }, '2027-01-10');
assert.strictEqual(P.cartoesParaRever(kc, '2027-01-10').length, 2, 'limite de novos por dia');
P.revisarCartao(kc, k1.id, 'facil', '2027-01-10'); assert.strictEqual(k1.prox, '2027-01-13');
assert.strictEqual(P.cartoesParaRever(kc, '2027-01-10').length, 1, 'o novo revisado conta no limite do dia');
assert.strictEqual(P.cartoesParaRever(kc, '2027-01-11').length, 2, 'no dia seguinte entram mais novos');
P.revisarCartao(kc, k1.id, 'facil', '2027-01-13'); assert.strictEqual(k1.intervalo, 8);
P.revisarCartao(kc, k1.id, 'dificil', '2027-01-21'); assert.strictEqual(k1.intervalo, 10);
P.revisarCartao(kc, k1.id, 'errei', '2027-01-31'); assert.strictEqual(k1.prox, '2027-02-01');
for (var r = 0; r < 8; r++) P.revisarCartao(kc, k1.id, 'facil', k1.prox);
assert.strictEqual(k1.intervalo, 60, 'intervalo para em 60 dias');
kc.topicos['fis.x'] = { n: 2, min: 50, rv: '2027-06-01' };
var k2 = P.novoCartao(kc, { disc: 'fis', top: 'fis.x', frente: 'e', verso: 'f' }, '2027-03-01');
P.revisarCartao(kc, k2.id, 'errei', '2027-03-01'); assert.strictEqual(kc.topicos['fis.x'].rv, '2027-03-02');
assert.strictEqual(P.completarEstado({ config: {}, topicos: {}, planos: {} }).cartoes.length, 0, 'estado antigo sem cartões');
console.log('cartões de memória: ok');
console.log('TODOS OS TESTES PASSARAM');
