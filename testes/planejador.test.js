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
console.log('TODOS OS TESTES PASSARAM');
