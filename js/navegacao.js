/* =====================================================================
   Meu Plano UFU — barra do celular e registro rápido.

   No celular (até 820px de largura), a coluna lateral vira uma barra fina
   no alto (marca e cronômetro) e a navegação fica numa barra no pé da
   tela, ao alcance do polegar: Início, Hoje, Registrar, Desempenho e
   Mais (que abre todas as telas, nos mesmos grupos do menu).

   Registrar (no pé da tela do celular e no alto do menu do computador):
   o registro mais comum, questões resolvidas, em três campos, com atalhos
   para anotar um erro no caderno ou somar tempo de estudo.
   ===================================================================== */
(function () {
  'use strict';
  var App = window.App, P = App.P, esc = App.esc, I = App.icones, A = App.acoes;
  var st = function () { return App.st; };

  /* ---------------------------- barra do pé --------------------------- */
  App.montarBarraBaixo = function () {
    var b = document.getElementById('barraBaixo'); if (!b) return;
    var link = function (v, rot) { return '<a href="#/' + v + '" data-v="' + v + '">' + I[v] + '<span>' + rot + '</span></a>'; };
    b.innerHTML = link('inicio', 'Início') + link('hoje', 'Hoje') +
      '<button type="button" class="registrar" data-acao="registrar" aria-label="Registrar">' + I.registrar + '<span>Registrar</span></button>' +
      link('desempenho', 'Desempenho') +
      '<button type="button" data-acao="menu-mais" aria-haspopup="dialog">' + I.mais + '<span>Mais</span></button>';
  };
  A['menu-mais'] = function () {
    var atual = (location.hash || '').replace(/^#\/?/, '') || 'inicio';
    var fechar = App.modal({
      titulo: 'Todas as telas',
      html: '<nav class="menu-mais">' + App.GRUPOS_NAV.map(function (g) {
        return '<div class="nav-grupo"><div class="nav-titulo">' + g[0] + '</div>' + g[1].map(function (v) {
          return App.linkRota(v).replace('<a ', '<a' + (v === atual ? ' class="ativo" aria-current="page"' : '') + ' ');
        }).join('') + '</div>';
      }).join('') + '</nav>',
      aoAbrir: function (c, f) { c.addEventListener('click', function (e) { if (e.target.closest('a[data-v]')) f(); }); }
    });
    return fechar;
  };

  /* --------------------------- registro rápido ------------------------ */
  function discPadrao() {
    var t = App.timer && App.timer.estado ? App.timer.estado() : null;
    if (t && t.disc && t.disc !== 'fac' && App.U.disc(t.disc)) return t.disc;
    return App.U.DISCIPLINAS.filter(function (d) { return !d.interno && d.id !== 'red' && d.id !== 'fac'; }).map(function (d) { return d.id; })[0] || 'mat';
  }
  function opcoesConteudo(disc) {
    return '<option value="">(sem conteúdo específico)</option>' + (P.todosTopicos(st()).porDisc[disc] || []).map(function (t) { return '<option value="' + esc(t.id) + '">' + esc(t.sub) + '</option>'; }).join('');
  }
  A['registrar'] = function () {
    var disc = discPadrao();
    App.modal({
      titulo: 'Registrar questões', sub: 'Quantas você resolveu agora e quantas acertou. É o que faz o plano se ajustar.',
      html: '<div class="campo"><label for="rDisc">Matéria</label><select id="rDisc">' + App.opcoesDisc(disc) + '</select></div>' +
        '<div class="linha-campos"><div class="campo"><label for="rTot">Questões</label><input type="number" id="rTot" min="1" inputmode="numeric"></div><div class="campo"><label for="rAc">Acertos</label><input type="number" id="rAc" min="0" inputmode="numeric"></div></div>' +
        '<details class="mais-detalhes"><summary>Conteúdo (opcional)</summary><div class="campo"><label for="rTop" class="sr">Conteúdo</label><select id="rTop">' + opcoesConteudo(disc) + '</select></div></details>' +
        '<div class="outros-registros"><span class="pequeno muted">Outro registro:</span> <button type="button" class="bt p sutil" data-acao="reg-erro">' + I.erros + ' Anotar um erro</button> <button type="button" class="bt p sutil" data-acao="reg-tempo">Somar tempo de estudo</button> <button type="button" class="bt p sutil" data-acao="reg-cartao">' + I.cartoes + ' Criar cartão</button></div>',
      botoes: [{ rot: 'Cancelar' }, { rot: 'Registrar', pri: true, acao: function (c) {
        var tot = Math.round(+c.querySelector('#rTot').value), ac = Math.round(+c.querySelector('#rAc').value) || 0;
        if (!tot || tot < 1) { App.toast('Informe quantas questões você resolveu.'); return false; }
        if (ac < 0 || ac > tot) { App.toast('Os acertos precisam estar entre 0 e o total de questões.'); return false; }
        var r = P.registrarQuestoes(st(), { data: P.hoje(), disc: c.querySelector('#rDisc').value, top: c.querySelector('#rTop').value, total: tot, acertos: ac, erros: {}, obs: '', origem: 'rapido' });
        App.salvar(); App.render();
        App.toast(ac + ' de ' + tot + ' registradas.');
        App.mostrarSugestoes(r.sugestao ? [r.sugestao] : null);
      } }],
      aoAbrir: function (c, fechar) {
        c.querySelector('#rDisc').addEventListener('change', function (e) { c.querySelector('#rTop').innerHTML = opcoesConteudo(e.target.value); });
        // Enter no último campo registra
        c.addEventListener('keydown', function (e) { if (e.key === 'Enter' && e.target.matches('input')) { e.preventDefault(); c.parentNode.querySelector('.rodape .pri').click(); } });
        c.addEventListener('click', function (e) { if (e.target.closest('[data-acao="reg-erro"], [data-acao="reg-tempo"], [data-acao="reg-cartao"]')) fechar(); });
        setTimeout(function () { var t = c.querySelector('#rTot'); if (t) t.focus(); }, 0);
      }
    });
  };
  A['reg-erro'] = function () { A['erro-novo'](); };
  A['reg-tempo'] = function () { A['tempo-manual'](); };
  A['reg-cartao'] = function () { A['cartao-novo'](); };
})();
