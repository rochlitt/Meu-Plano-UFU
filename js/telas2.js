/* =====================================================================
   Meu Plano UFU — telas (parte 2): conteúdos, desempenho, faculdade,
   obras, estratégia, ajustes, primeiro acesso e inicialização
   ===================================================================== */
(function () {
  'use strict';
  var App = window.App, P = App.P, U = App.U, esc = App.esc, I = App.icones;
  var V = App.telas, A = App.acoes, C = App.campos, S = App.ui;
  var st = function () { return App.st; };

  /* =============================== CONTEÚDOS ========================= */
  V.conteudos = function () {
    var s = st(), tops = P.todosTopicos(s);
    var tot = [0, 0, 0, 0, 0];
    tops.lista.forEach(function (t) { tot[P.nivel(s, t.id)]++; });
    var h = '<header class="cabeca"><div><p class="sauda">Edital Vestibular UFU 2027-2</p><h1>Conteúdos do edital</h1></div><div class="cabeca-acoes"><button class="bt p" data-acao="add-topico">Adicionar conteúdo</button></div></header>';
    h += '<div class="resumo-niveis" id="resumoNiveis">' + resumoNiveis(tot, tops.lista.length) + '</div>';
    h += '<div class="chips secao" role="tablist">' + ['todas'].concat(P.OBJETIVAS).map(function (k) {
      var nome = k === 'todas' ? 'Todas' : App.disc(k).nome;
      var cor = k === 'todas' ? '' : '<span class="ponto" style="background:' + App.disc(k).cor + '"></span>';
      return '<button class="chip' + (S.contDisc === k ? ' ativo' : '') + '" data-acao="cont-disc" data-v="' + k + '" role="tab" aria-selected="' + (S.contDisc === k) + '">' + cor + esc(nome) + '</button>';
    }).join('') + '</div>';
    h += '<div class="filtros secao"><input type="search" id="fBusca" placeholder="Buscar conteúdo" value="' + esc(S.contBusca) + '" data-campo="cont-busca" aria-label="Buscar conteúdo">' +
      '<select data-campo="cont-nivel" aria-label="Filtrar por nível"><option value="">Todos os níveis</option>' + U.NIVEIS.map(function (n) { return '<option value="' + n.n + '"' + (S.contNivel == n.n ? ' selected' : '') + '>' + n.n + ' · ' + n.nome + '</option>'; }).join('') + '</select>' +
      '<select data-campo="cont-prio" aria-label="Filtrar por prioridade"><option value="">Todas as prioridades</option><option value="A"' + (S.contPrio === 'A' ? ' selected' : '') + '>Prioridade alta</option><option value="M"' + (S.contPrio === 'M' ? ' selected' : '') + '>Prioridade média</option><option value="B"' + (S.contPrio === 'B' ? ' selected' : '') + '>Prioridade baixa</option></select>' +
      '<span class="pequeno muted" id="contConta"></span></div>';
    h += '<div class="tabela-wrap" id="tabelaWrap">' + tabelaConteudos() + '</div>';
    h += '<p class="pequeno muted" style="margin-top:10px">Clique no nome de um subtópico para ver tempo investido, revisões e acertos. A ordem dentro de cada matéria segue a sequência de aprendizagem.</p>';
    return h;
  };
  function resumoNiveis(tot, n) {
    return '<b>' + n + ' subtópicos</b>' + [1, 2, 3, 4].map(function (i) { return '<span class="pill-n n' + i + '">' + i + ' · ' + U.NIVEIS[i - 1].nome + ': ' + tot[i] + '</span>'; }).join('');
  }
  function tabelaConteudos() {
    var s = st(), tops = P.todosTopicos(s), mp = tops.mapa;
    var lista = S.contDisc === 'todas' ? tops.lista.filter(function (t) { return P.OBJETIVAS.indexOf(t.disc) >= 0; }) : (tops.porDisc[S.contDisc] || []);
    var busca = S.contBusca.trim().toLowerCase();
    var filtrada = lista.filter(function (t) {
      if (S.contNivel && P.nivel(s, t.id) !== +S.contNivel) return false;
      if (S.contPrio && t.prio !== S.contPrio) return false;
      if (busca && (t.sub + ' ' + t.conteudo + ' ' + App.disc(t.disc).nome).toLowerCase().indexOf(busca) < 0) return false;
      return true;
    });
    setTimeout(function () { var c = App.$('#contConta'); if (c) c.textContent = filtrada.length + ' de ' + lista.length + ' exibidos'; }, 0);
    if (!filtrada.length) return '<div class="vazio">' + I.estrela + '<p>Nenhum conteúdo com esses filtros.</p></div>';
    var h = '<table class="tab"><thead><tr><th>Disciplina</th><th>Conteúdo</th><th>Subtópico</th><th>Prioridade</th><th>Pré-requisitos</th><th>Nível atual</th><th>Observações</th></tr></thead><tbody>';
    var grupoAtual = '';
    filtrada.forEach(function (t) {
      var g = t.disc + '|' + t.conteudo;
      if (g !== grupoAtual) {
        grupoAtual = g;
        h += '<tr class="grupo"><td colspan="7">' + App.chipDisc(t.disc) + ' &nbsp; ' + esc(t.conteudo) +
          '<span class="acoes-grupo"><label class="sr" for="g-' + esc(g) + '">Aplicar nível a todo o conteúdo</label><select data-campo="nivel-grupo" data-g="' + esc(g) + '" id="g-' + esc(g) + '" style="width:auto;padding:3px 8px;font-size:12.5px"><option value="">Aplicar nível ao grupo…</option>' + U.NIVEIS.map(function (n) { return '<option value="' + n.n + '">' + n.n + ' · ' + n.nome + '</option>'; }).join('') + '</select></span></td></tr>';
      }
      var x = P.getT(s, t.id);
      var pre = t.pre.map(function (p) { return mp[p] ? mp[p].sub.split(':')[0] + (mp[p].disc !== t.disc ? ' (' + App.disc(mp[p].disc).curto + ')' : '') : p; });
      h += '<tr class="linha" data-top="' + esc(t.id) + '"><td><span class="disc"><i style="background:' + App.disc(t.disc).cor + '"></i>' + esc(App.disc(t.disc).curto) + '</span></td><td class="pequeno muted">' + esc(t.conteudo) + '</td>' +
        '<td class="sub"><a href="#" data-acao="ver-top" data-id="' + esc(t.id) + '" style="color:inherit;text-decoration:none">' + esc(t.sub) + '</a>' + (x.dif ? ' <span class="tag" data-dica="Erros recentes: reforço programado">reforço</span>' : '') + (x.rv && x.rv <= P.hoje() ? ' <span class="tag lilas" data-dica="Revisão vencida">revisar</span>' : '') + '</td>' +
        '<td><span class="prio ' + t.prio + '">' + U.PRIORIDADES[t.prio] + '</span></td><td class="pre">' + (pre.length ? esc(pre.join('; ')) : '—') + '</td>' +
        '<td>' + App.nivelBotoes(t.id, x.n) + '</td>' +
        '<td class="obs">' + (t.obs ? '<div class="pequeno muted" style="max-width:280px">' + esc(t.obs) + '</div>' : '') + '<input type="text" data-campo="obs" data-id="' + esc(t.id) + '" value="' + esc(x.obs || '') + '" placeholder="Sua anotação" aria-label="Observações de ' + esc(t.sub) + '"></td></tr>';
      if (S.abertos[t.id]) h += linhaDetalhe(t);
    });
    return h + '</tbody></table>';
  }
  function linhaDetalhe(t) {
    var s = st(), x = P.getT(s, t.id), qs = s.questoes.filter(function (q) { return q.top === t.id; });
    var tt = 0, aa = 0; qs.forEach(function (q) { tt += +q.total; aa += +q.acertos; });
    var hist = (x.hist || []).map(function (hh) { return App.dataCurta(hh.d) + ': ' + hh.de + ' → ' + hh.para; }).join(', ');
    return '<tr class="detalhe-linha"><td></td><td colspan="6">Tempo investido: <b>' + App.fmtMin(x.min || 0) + '</b> de ~' + App.fmtMin(P.esforco(s, t)) + ' estimados para o nível 3 · Último estudo: ' + (x.ult ? App.dataCurta(x.ult) : '—') +
      ' · Próxima revisão: ' + (x.rv ? App.dataCurta(x.rv) : '—') + ' · Questões: ' + (tt ? aa + '/' + tt + ' (' + App.pct(aa, tt) + '%)' : 'nenhuma registrada') + (hist ? ' · Histórico de níveis: ' + esc(hist) : '') + (x.travado ? ' · Marcado como difícil em ' + App.dataCurta(x.travado) : '') + '</td></tr>';
  }
  function atualizarTabela() { var w = App.$('#tabelaWrap'); if (w) w.innerHTML = tabelaConteudos(); }
  A['cont-disc'] = function (el) { S.contDisc = el.getAttribute('data-v'); App.render(); };
  var tBusca = null;
  C['cont-busca'] = function (el) { clearTimeout(tBusca); tBusca = setTimeout(function () { S.contBusca = el.value; atualizarTabela(); }, 160); };
  C['cont-nivel'] = function (el) { S.contNivel = el.value; atualizarTabela(); };
  C['cont-prio'] = function (el) { S.contPrio = el.value; atualizarTabela(); };
  A['ver-top'] = function (el) { var id = el.getAttribute('data-id'); S.abertos[id] = !S.abertos[id]; atualizarTabela(); };
  A['nivel'] = function (el) {
    var wrap = el.closest('.nivel'), id = wrap.getAttribute('data-top'), n = +el.getAttribute('data-n');
    P.mudarNivel(st(), id, n, P.hoje());
    App.salvar();
    App.$$('button', wrap).forEach(function (b) { var i = +b.getAttribute('data-n'); b.className = i === n ? 'on' + i : ''; b.setAttribute('aria-pressed', i === n); });
    var tot = [0, 0, 0, 0, 0], tops = P.todosTopicos(st());
    tops.lista.forEach(function (t) { tot[P.nivel(st(), t.id)]++; });
    var r = App.$('#resumoNiveis'); if (r) r.innerHTML = resumoNiveis(tot, tops.lista.length);
  };
  C['obs'] = function (el) { var x = P.setT(st(), el.getAttribute('data-id')); x.obs = el.value; App.salvar(); };
  C['nivel-grupo'] = function (el) {
    var v = +el.value; if (!v) return;
    var g = el.getAttribute('data-g'), ids = P.todosTopicos(st()).lista.filter(function (t) { return t.disc + '|' + t.conteudo === g; }).map(function (t) { return t.id; });
    App.confirmar('Aplicar nível ao conteúdo', 'Marcar os ' + ids.length + ' subtópicos de "' + esc(g.split('|')[1]) + '" como nível ' + v + ' (' + esc(U.NIVEIS[v - 1].nome) + ')?', 'Aplicar', function () {
      ids.forEach(function (id) { P.mudarNivel(st(), id, v, P.hoje()); });
      App.salvar(); App.render(); App.toast('Nível aplicado a ' + ids.length + ' subtópicos.');
    });
    el.value = '';
  };
  A['add-topico'] = function () {
    App.modal({
      titulo: 'Adicionar conteúdo', sub: 'Use se o programa oficial de 2027-2 trouxer algo que não está na tabela.',
      html: '<div class="linha-campos"><div class="campo"><label for="nDisc">Disciplina</label><select id="nDisc">' + App.opcoesDisc(S.contDisc !== 'todas' ? S.contDisc : 'mat', { semRed: true }) + '</select></div><div class="campo"><label for="nPrio">Prioridade</label><select id="nPrio"><option value="A">Alta</option><option value="M" selected>Média</option><option value="B">Baixa</option></select></div></div>' +
        '<div class="campo"><label for="nCont">Conteúdo (grupo)</label><input type="text" id="nCont"></div><div class="campo"><label for="nSub">Subtópico</label><input type="text" id="nSub"></div><div class="campo"><label for="nObs">Observações</label><input type="text" id="nObs"></div>',
      botoes: [{ rot: 'Cancelar' }, { rot: 'Adicionar', pri: true, acao: function (c) {
        var sub = c.querySelector('#nSub').value.trim(); if (!sub) { App.toast('Escreva o subtópico.'); return false; }
        st().extras.push({ id: 'extra.' + Date.now().toString(36), disc: c.querySelector('#nDisc').value, conteudo: c.querySelector('#nCont').value.trim() || 'Outros conteúdos', sub: sub, prio: c.querySelector('#nPrio').value, pre: [], esf: 40, obs: c.querySelector('#nObs').value, extra: true });
        App.salvar(); App.render(); App.toast('Conteúdo adicionado.');
      } }]
    });
  };

  /* =============================== DESEMPENHO ======================== */
  V.desempenho = function () {
    var h = '<header class="cabeca"><div><p class="sauda">Seus registros</p><h1>Desempenho</h1></div></header>';
    h += '<div class="abas">' + [['questoes', 'Questões'], ['simulados', 'Simulados'], ['redacao', 'Redação'], ['tempo', 'Tempo de estudo']].map(function (a) { return '<button data-acao="des-aba" data-v="' + a[0] + '" class="' + (S.desAba === a[0] ? 'ativo' : '') + '">' + a[1] + '</button>'; }).join('') + '</div>';
    return h + ({ questoes: abaQuestoes, simulados: abaSimulados, redacao: abaRedacao, tempo: abaTempo }[S.desAba] || abaQuestoes)();
  };
  A['des-aba'] = function (el) { S.desAba = el.getAttribute('data-v'); App.render(); };
  A['aba-tempo'] = function () { S.desAba = 'tempo'; };

  function abaQuestoes() {
    var s = st();
    var h = '<div class="grade g2"><div class="cartao"><h2>Registrar questões</h2>' +
      '<div class="linha-campos"><div class="campo"><label for="qData">Data</label><input type="date" id="qData" value="' + P.hoje() + '"></div><div class="campo"><label for="qDisc">Disciplina</label><select id="qDisc" data-campo="q-disc">' + App.opcoesDisc(S.qDisc || 'mat', { semRed: true }) + '</select></div></div>' +
      '<div class="campo"><label for="qTop">Conteúdo (opcional, mas ajuda o planejador)</label><select id="qTop">' + opcoesTopicos(S.qDisc || 'mat') + '</select></div>' +
      '<div class="linha-campos"><div class="campo"><label for="qTot">Questões resolvidas</label><input type="number" id="qTot" min="1"></div><div class="campo"><label for="qAc">Acertos</label><input type="number" id="qAc" min="0"></div></div>' +
      '<label>Tipos de erro</label><div class="chips" style="margin-bottom:10px">' + App.ERROS.map(function (e) { return '<label class="check" style="margin:0 10px 0 0"><input type="checkbox" class="qErro" value="' + e[0] + '"> ' + e[1] + '</label>'; }).join('') + '</div>' +
      '<div class="campo"><label for="qObs">Principais erros</label><input type="text" id="qObs"></div>' +
      '<label class="check"><input type="checkbox" id="qRev"> Quero revisar este conteúdo em breve</label>' +
      '<button class="bt pri" data-acao="q-salvar" style="margin-top:8px">Registrar questões</button></div>';
    // estatísticas por disciplina
    var linhas = P.OBJETIVAS.map(function (k) {
      var all = P.aproveitamento(s, k, P.hoje(), 3650), rec = P.aproveitamento(s, k, P.hoje(), 21);
      return { k: k, all: all, rec: rec };
    });
    h += '<div class="cartao"><h2>Aproveitamento por matéria</h2><table class="tsimples"><thead><tr><th>Matéria</th><th class="num">Questões</th><th class="num">Acertos</th><th class="num">Total</th><th class="num">Últimos 21 dias</th></tr></thead><tbody>' +
      linhas.map(function (l) {
        return '<tr><td>' + App.chipDisc(l.k) + '</td><td class="num">' + l.all.total + '</td><td class="num">' + l.all.acertos + '</td><td class="num">' + (l.all.total ? App.pct(l.all.acertos, l.all.total) + '%' : '—') + '</td><td class="num">' + (l.rec.total ? App.pct(l.rec.acertos, l.rec.total) + '%' : '—') + '</td></tr>';
      }).join('') + '</tbody></table></div></div>';
    // dificuldades e erros
    var porTop = {};
    s.questoes.forEach(function (q) { if (!q.top) return; var x = porTop[q.top] = porTop[q.top] || { t: 0, a: 0 }; x.t += +q.total; x.a += +q.acertos; });
    var dificeis = Object.keys(porTop).filter(function (k) { return porTop[k].t >= 4 && App.top(k); }).sort(function (a, b) { return porTop[a].a / porTop[a].t - porTop[b].a / porTop[b].t; }).slice(0, 8);
    var erros = {}; App.ERROS.forEach(function (e) { erros[e[0]] = 0; });
    s.questoes.forEach(function (q) { Object.keys(q.erros || {}).forEach(function (e) { if (erros[e] != null) erros[e]++; }); });
    var grupos = P.gruposRevisao(s, P.hoje());
    h += '<div class="grade g2 secao"><div class="cartao"><h2>Conteúdos com mais dificuldade</h2>' + (dificeis.length ? '<table class="tsimples"><tbody>' + dificeis.map(function (k) { var t = App.top(k); return '<tr><td>' + App.chipDisc(t.disc) + '</td><td>' + esc(t.sub) + '</td><td class="num">' + porTop[k].a + '/' + porTop[k].t + ' (' + App.pct(porTop[k].a, porTop[k].t) + '%)</td></tr>'; }).join('') + '</tbody></table>' : '<p class="muted">Registre questões por conteúdo (mínimo 4) para ver onde está a maior dificuldade.</p>') +
      '<h3 style="margin:16px 0 8px">Tipos de erro mais comuns</h3>' + (s.questoes.length ? App.grafBarrasH(App.ERROS.map(function (e) { return { rot: e[1], v: erros[e[0]], rotulo: erros[e[0]] + 'x', dica: e[1] + ': marcado em ' + erros[e[0]] + ' registros' }; })) : '<p class="muted">Ainda sem registros.</p>') + '</div>' +
      '<div class="cartao"><h2>Conteúdos para revisar</h2>' + (grupos.length ? '<ul class="lista-simples">' + grupos.slice(0, 12).map(function (g) { return '<li>' + App.chipDisc(g.disc) + ' ' + esc(g.conteudo) + ' <span class="pequeno muted">(vencida desde ' + App.dataCurta(g.rv) + ')</span></li>'; }).join('') + '</ul><p class="pequeno muted">O planejador distribui essas revisões nos próximos dias, por ordem de vencimento.</p>' : '<p class="muted">Nenhuma revisão vencida.</p>') + '</div></div>';
    // histórico
    var ult = s.questoes.slice().sort(function (a, b) { return a.data < b.data ? 1 : -1; }).slice(0, 40);
    h += '<div class="cartao secao"><h2>Histórico de registros</h2>' + (ult.length ? '<table class="tsimples"><thead><tr><th>Data</th><th>Matéria</th><th>Conteúdo</th><th class="num">Acertos</th><th>Erros</th><th></th></tr></thead><tbody>' + ult.map(function (q) {
      var t = App.top(q.top);
      return '<tr><td>' + App.dataCurta(q.data) + '</td><td>' + App.chipDisc(q.disc) + '</td><td class="pequeno">' + esc(t ? t.sub : '—') + (q.obs ? '<br><span class="muted">' + esc(q.obs) + '</span>' : '') + '</td><td class="num">' + q.acertos + '/' + q.total + ' (' + App.pct(q.acertos, q.total) + '%)</td><td class="pequeno muted">' + Object.keys(q.erros || {}).map(function (e) { var x = App.ERROS.filter(function (z) { return z[0] === e; })[0]; return x ? x[1] : e; }).join(', ') + '</td><td><button class="bt p sutil" data-acao="q-excluir" data-id="' + q.id + '" aria-label="Excluir registro">Excluir</button></td></tr>';
    }).join('') + '</tbody></table>' : '<p class="muted">Nenhum registro ainda.</p>') + '</div>';
    return h;
  }
  function opcoesTopicos(disc, sel) {
    return '<option value="">(sem conteúdo específico)</option>' + (P.todosTopicos(st()).porDisc[disc] || []).map(function (t) { return '<option value="' + esc(t.id) + '"' + (t.id === sel ? ' selected' : '') + '>' + esc(t.sub) + '</option>'; }).join('');
  }
  C['q-disc'] = function (el) { S.qDisc = el.value; var t = App.$('#qTop'); if (t) t.innerHTML = opcoesTopicos(el.value); };
  A['q-salvar'] = function () {
    var tot = Math.round(+App.$('#qTot').value), ac = Math.round(+App.$('#qAc').value) || 0;
    if (!tot || tot < 1) { App.toast('Informe quantas questões você resolveu.'); return; }
    if (ac < 0 || ac > tot) { App.toast('Os acertos precisam estar entre 0 e o total de questões.'); return; }
    var erros = {}; App.$$('.qErro').forEach(function (x) { if (x.checked) erros[x.value] = 1; });
    var top = App.$('#qTop').value, d = App.$('#qData').value || P.hoje();
    var r = P.registrarQuestoes(st(), { data: d, disc: App.$('#qDisc').value, top: top, total: tot, acertos: ac, erros: erros, obs: App.$('#qObs').value, origem: 'manual' });
    if (App.$('#qRev').checked && top) { var x = P.setT(st(), top); if (x.n < 2) x.n = 2; x.rv = P.addDays(P.hoje(), 1); }
    App.salvar(); App.render();
    App.mostrarSugestoes(r.sugestao ? [r.sugestao] : null);
  };
  A['q-excluir'] = function (el) {
    var id = el.getAttribute('data-id');
    App.confirmar('Excluir registro', 'Este registro de questões será apagado.', 'Excluir', function () {
      st().questoes = st().questoes.filter(function (q) { return q.id !== id; }); App.salvar(); App.render();
    });
  };

  function abaSimulados() {
    var s = st();
    var sims = s.simulados.slice().sort(function (a, b) { return a.data < b.data ? -1 : 1; });
    var h = '<div class="grade g2"><div class="cartao"><h2>Registrar simulado</h2>' +
      '<div class="linha-campos"><div class="campo"><label for="sData">Data</label><input type="date" id="sData" value="' + P.hoje() + '"></div><div class="campo"><label for="sTipo">Tipo</label><select id="sTipo"><option value="diagnostico">Diagnóstico</option><option value="completo" selected>Simulado completo</option><option value="mini">Mini-simulado por área</option><option value="outro">Outro</option></select></div></div>' +
      '<p class="pequeno muted">Acertos por matéria. Deixe em branco o que não fez.</p><div class="linha-campos">' +
      P.OBJETIVAS.map(function (k) { return '<div class="campo"><label for="sx-' + k + '">' + App.disc(k).nome + ' (de ' + U.disc(k).q + ')</label><input type="number" min="0" max="' + U.disc(k).q + '" id="sx-' + k + '" data-sk="' + k + '"></div>'; }).join('') +
      '</div><div class="campo"><label for="sObs">Observações</label><input type="text" id="sObs" placeholder="Ex.: faltou tempo na redação"></div><button class="bt pri" data-acao="sim-salvar">Registrar simulado</button></div>';
    var comp = sims.filter(function (x) { return x.tipo !== 'mini' && Object.keys(x.disc || {}).length >= 8; });
    h += '<div class="cartao"><h2>Evolução nos simulados</h2>';
    if (comp.length) {
      h += App.grafLinha(comp.map(function (x) { var t = totalSim(x); return { rot: App.dataCurta(x.data), v: t.a, dica: App.dataCurta(x.data) + ' (' + nomeTipoSim(x.tipo) + '): ' + t.a + ' de ' + t.t + ' acertos' }; }), { max: 65, meta: 60, rotMeta: 'sua meta: 60', titulo: 'Acertos totais por simulado' });
      var ultimo = comp[comp.length - 1], t2 = totalSim(ultimo);
      h += '<p class="pequeno muted" style="margin-top:8px">Último: <b>' + t2.a + ' de ' + t2.t + '</b>. Uma meta prática para o próximo: ' + Math.min(65, t2.a + 5) + ' acertos (+5).</p>';
    } else h += '<div class="vazio">' + I.estrela + '<p>Registre o diagnóstico ou um simulado completo para ver a evolução aqui.</p></div>';
    h += '</div></div>';
    if (sims.length) {
      h += '<div class="cartao secao"><h2>Histórico</h2><div style="overflow-x:auto"><table class="tsimples"><thead><tr><th>Data</th><th>Tipo</th>' + P.OBJETIVAS.map(function (k) { return '<th class="num">' + App.disc(k).curto + '</th>'; }).join('') + '<th class="num">Total</th><th></th></tr></thead><tbody>' +
        sims.slice().reverse().map(function (x) {
          var t = totalSim(x);
          return '<tr><td>' + App.dataCurta(x.data) + '</td><td>' + nomeTipoSim(x.tipo) + (x.tipo === 'diagnostico' && !x.completo ? ' <span class="tag">incompleto</span>' : '') + '</td>' + P.OBJETIVAS.map(function (k) { var r = x.disc && x.disc[k]; return '<td class="num">' + (r ? r.acertos + '/' + r.total : '—') + '</td>'; }).join('') + '<td class="num"><b>' + t.a + '/' + t.t + '</b></td><td><button class="bt p sutil" data-acao="sim-excluir" data-id="' + x.id + '">Excluir</button></td></tr>';
        }).join('') + '</tbody></table></div></div>';
    }
    return h;
  }
  function totalSim(x) { var t = 0, a = 0; Object.keys(x.disc || {}).forEach(function (k) { t += +x.disc[k].total; a += +x.disc[k].acertos; }); return { t: t, a: a }; }
  function nomeTipoSim(t) { return { diagnostico: 'Diagnóstico', completo: 'Completo', mini: 'Mini por área', outro: 'Outro' }[t] || t; }
  A['sim-salvar'] = function () {
    var s = st(), disc = {}, n = 0;
    App.$$('[data-sk]').forEach(function (x) { if (x.value !== '') { var k = x.getAttribute('data-sk'); disc[k] = { total: U.disc(k).q, acertos: Math.max(0, Math.min(U.disc(k).q, +x.value)) }; n++; } });
    if (!n) { App.toast('Preencha os acertos de pelo menos uma matéria.'); return; }
    var tipo = App.$('#sTipo').value;
    var rec = { id: App.id('sim'), data: App.$('#sData').value || P.hoje(), tipo: tipo, disc: disc, obs: App.$('#sObs').value, registradoEm: Date.now() };
    if (tipo === 'diagnostico') {
      var ex = s.simulados.filter(function (x) { return x.tipo === 'diagnostico'; })[0];
      if (ex) { Object.keys(disc).forEach(function (k) { ex.disc[k] = disc[k]; }); ex.registradoEm = Date.now(); rec = ex; }
      else s.simulados.push(rec);
      rec.completo = P.OBJETIVAS.every(function (k) { return rec.disc[k]; });
    } else s.simulados.push(rec);
    App.salvar(); App.render();
    App.toast(tipo === 'diagnostico' && rec.completo ? 'Diagnóstico registrado. A distribuição da próxima semana usa esse resultado.' : 'Simulado registrado.');
  };
  A['sim-excluir'] = function (el) {
    var id = el.getAttribute('data-id');
    App.confirmar('Excluir simulado', 'O registro deste simulado será apagado.', 'Excluir', function () { st().simulados = st().simulados.filter(function (x) { return x.id !== id; }); App.salvar(); App.render(); });
  };

  function abaRedacao() {
    var s = st(), R = U.REDACAO;
    var h = '<div class="grade g2"><div class="cartao"><h2>Registrar redação</h2>' +
      '<div class="linha-campos"><div class="campo"><label for="rData">Data</label><input type="date" id="rData" value="' + P.hoje() + '"></div><div class="campo"><label for="rGen">Gênero</label><select id="rGen">' + R.generos.map(function (g) { return '<option>' + g + '</option>'; }).join('') + '</select></div></div>' +
      '<div class="campo"><label for="rTema">Tema</label><input type="text" id="rTema"></div>' +
      '<p class="pequeno muted">Notas pela grade da UFU (total 80). Deixe em branco para registrar a nota depois.</p><div class="linha-campos">' +
      R.criterios.map(function (c) { return '<div class="campo"><label for="rc-' + c.id + '">' + c.nome + ' (0 a ' + c.max + ')</label><input type="number" min="0" max="' + c.max + '" id="rc-' + c.id + '" data-rc="' + c.id + '"></div>'; }).join('') +
      '</div><div class="campo"><label for="rObs">O que melhorar</label><input type="text" id="rObs"></div><input type="hidden" id="rId" value=""><button class="bt pri" data-acao="red-salvar">Salvar redação</button>' +
      '<p class="pequeno muted" style="margin-top:12px">' + esc(R.zeros) + '</p></div>';
    var comNota = s.redacoes.filter(function (r) { return r.total != null; }).sort(function (a, b) { return a.data < b.data ? -1 : 1; });
    h += '<div class="cartao"><h2>Evolução</h2>' + (comNota.length ? App.grafLinha(comNota.map(function (r) { return { rot: App.dataCurta(r.data), v: r.total, dica: App.dataCurta(r.data) + ' · ' + r.genero + ': ' + r.total + '/80' }; }), { max: 80, titulo: 'Notas de redação' }) : '<div class="vazio">' + I.estrela + '<p>As notas aparecem aqui quando você registrar a correção pela grade.</p></div>');
    if (comNota.length) {
      var med = {}; R.criterios.forEach(function (c) { var tot = 0, n = 0; comNota.slice(-4).forEach(function (r) { if (r.notas && r.notas[c.id] != null) { tot += r.notas[c.id]; n++; } }); med[c.id] = n ? tot / n : null; });
      h += '<h3 style="margin:14px 0 8px">Média das últimas 4, por critério</h3>' + App.grafBarrasH(R.criterios.map(function (c) { return { rot: c.nome, v: med[c.id] == null ? 0 : App.pct(med[c.id], c.max), max: 100, rotulo: med[c.id] == null ? '—' : (Math.round(med[c.id] * 10) / 10) + '/' + c.max, dica: c.nome + ': ' + App.pct(med[c.id] || 0, c.max) + '% do máximo' }; }), { max: 100 });
    }
    h += '</div></div>';
    var todas = s.redacoes.slice().sort(function (a, b) { return a.data < b.data ? 1 : -1; });
    if (todas.length) h += '<div class="cartao secao"><h2>Redações (' + todas.length + ')</h2><table class="tsimples"><thead><tr><th>Data</th><th>Gênero</th><th>Tema</th><th class="num">Nota</th><th></th></tr></thead><tbody>' + todas.map(function (r) {
      return '<tr><td>' + App.dataCurta(r.data) + '</td><td>' + esc(r.genero) + '</td><td class="pequeno">' + esc(r.tema || '—') + '</td><td class="num">' + (r.total != null ? '<b>' + r.total + '</b>/80' : '<span class="muted">sem nota</span>') + '</td><td><button class="bt p" data-acao="red-editar" data-id="' + r.id + '">' + (r.total != null ? 'Editar' : 'Dar nota') + '</button> <button class="bt p sutil" data-acao="red-excluir" data-id="' + r.id + '">Excluir</button></td></tr>';
    }).join('') + '</tbody></table></div>';
    return h;
  }
  A['red-salvar'] = function () {
    var s = st(), notas = {}, n = 0, total = 0;
    App.$$('[data-rc]').forEach(function (x) { if (x.value !== '') { var c = U.REDACAO.criterios.filter(function (z) { return z.id === x.getAttribute('data-rc'); })[0]; var v = Math.max(0, Math.min(c.max, +x.value)); notas[c.id] = v; total += v; n++; } });
    var id = App.$('#rId').value, rec = id ? s.redacoes.filter(function (r) { return r.id === id; })[0] : null;
    if (!rec) { rec = { id: App.id('r') }; s.redacoes.push(rec); }
    rec.data = App.$('#rData').value || P.hoje(); rec.genero = App.$('#rGen').value; rec.tema = App.$('#rTema').value; rec.obs = App.$('#rObs').value;
    var completa = n === U.REDACAO.criterios.length;
    rec.notas = n ? notas : null; rec.total = completa ? total : null;
    App.salvar(); App.render(); App.toast(completa ? 'Redação salva: ' + total + '/80.' : (n ? 'Redação salva. A nota total aparece quando os 5 critérios estiverem preenchidos.' : 'Redação salva sem nota.'));
  };
  A['red-editar'] = function (el) {
    var r = st().redacoes.filter(function (x) { return x.id === el.getAttribute('data-id'); })[0]; if (!r) return;
    App.$('#rId').value = r.id; App.$('#rData').value = r.data; App.$('#rGen').value = r.genero; App.$('#rTema').value = r.tema || ''; App.$('#rObs').value = r.obs || '';
    U.REDACAO.criterios.forEach(function (c) { App.$('#rc-' + c.id).value = r.notas && r.notas[c.id] != null ? r.notas[c.id] : ''; });
    App.$('#rTema').focus(); window.scrollTo({ top: 0, behavior: 'smooth' });
  };
  A['red-excluir'] = function (el) {
    var id = el.getAttribute('data-id');
    App.confirmar('Excluir redação', 'Este registro será apagado.', 'Excluir', function () { st().redacoes = st().redacoes.filter(function (r) { return r.id !== id; }); App.salvar(); App.render(); });
  };

  function abaTempo() {
    var s = st(), hoje = P.hoje(), ws = P.inicioSemana(hoje);
    var tot = 0, porDisc = {}, ciclos = 0;
    s.segmentos.forEach(function (x) { tot += x.min; porDisc[x.disc] = (porDisc[x.disc] || 0) + x.min; if (x.ciclo) ciclos++; });
    var h = '<div class="metricas"><div><div class="r">Hoje</div><div class="v">' + App.fmtMin(App.minutosDia(hoje)) + '</div></div><div><div class="r">Esta semana</div><div class="v">' + App.fmtMin(App.minutosSemana(ws)) + '</div></div><div><div class="r">Total acumulado</div><div class="v">' + App.fmtMin(tot) + '</div></div><div><div class="r">Ciclos completos</div><div class="v">' + ciclos + '</div></div></div>';
    var semanas = [];
    for (var i = 7; i >= 0; i--) { var w = P.addDays(ws, -7 * i); semanas.push({ rot: App.dataCurta(w), v: Math.round(App.minutosSemana(w)), dica: 'Semana de ' + App.dataCurta(w) + ': ' + App.fmtMin(App.minutosSemana(w)), destaque: true }); }
    h += '<div class="grade g2 secao"><div class="cartao"><h2>Tempo por semana</h2>' + App.grafColunas(semanas, { titulo: 'Minutos por semana', fmtEixo: App.fmtEixoMin }) + '<p class="pequeno muted">A pausa não conta como tempo de estudo.</p></div>';
    var ks = Object.keys(porDisc).sort(function (a, b) { return porDisc[b] - porDisc[a]; });
    h += '<div class="cartao"><div class="cartao-titulo"><h2>Tempo por disciplina</h2><button class="bt p" data-acao="tempo-manual">Adicionar tempo manualmente</button></div>' + (ks.length ? App.grafBarrasH(ks.map(function (k) { return { rot: App.disc(k).nome, v: porDisc[k], cor: App.disc(k).cor, rotulo: App.fmtMin(porDisc[k]), dica: App.disc(k).nome + ': ' + App.fmtMin(porDisc[k]) + ' no total' }; })) : '<p class="muted">Ainda sem sessões registradas.</p>') + '</div></div>';
    var ss = App.sessoes().slice(0, 50);
    h += '<div class="cartao secao"><h2>Histórico de sessões</h2>' + (ss.length ? '<table class="tsimples"><thead><tr><th>Data</th><th>Horário</th><th>Disciplinas</th><th class="num">Estudo</th><th class="num">Ciclos</th><th></th></tr></thead><tbody>' + ss.map(function (x) {
      return '<tr><td>' + App.dataCurta(x.data) + ' (' + P.DIAS[P.dow(x.data)].slice(0, 3) + ')</td><td>' + App.hora(x.ini) + '–' + App.hora(x.fim) + '</td><td>' + Object.keys(x.discs).map(function (k) { return App.chipDisc(k) + ' <span class="pequeno muted">' + App.fmtMin(x.discs[k]) + '</span>'; }).join(' ') + '</td><td class="num">' + App.fmtMin(x.min) + '</td><td class="num">' + x.ciclos + '</td><td><button class="bt p sutil" data-acao="sessao-excluir" data-id="' + esc(x.id) + '">Excluir</button></td></tr>';
    }).join('') + '</tbody></table>' : '<p class="muted">Nenhuma sessão ainda.</p>') + '</div>';
    return h;
  }
  A['sessao-excluir'] = function (el) {
    var id = el.getAttribute('data-id');
    App.confirmar('Excluir sessão', 'O tempo desta sessão sai do histórico.', 'Excluir', function () { st().segmentos = st().segmentos.filter(function (x) { return (x.sessao || x.id) !== id; }); App.salvar(); App.render(); });
  };
  A['tempo-manual'] = function () {
    App.modal({
      titulo: 'Adicionar tempo de estudo', sub: 'Para quando você estudou sem o cronômetro.',
      html: '<div class="linha-campos"><div class="campo"><label for="tmData">Data</label><input type="date" id="tmData" value="' + P.hoje() + '"></div><div class="campo"><label for="tmIni">Início</label><input type="time" id="tmIni" value="14:00"></div><div class="campo"><label for="tmMin">Minutos de estudo</label><input type="number" id="tmMin" min="1" value="50"></div></div><div class="campo"><label for="tmDisc">Disciplina</label><select id="tmDisc">' + App.opcoesDisc('mat', { fac: true }) + '</select></div>',
      botoes: [{ rot: 'Cancelar' }, { rot: 'Adicionar', pri: true, acao: function (c) {
        var m = +c.querySelector('#tmMin').value; if (!m) return false;
        var d = c.querySelector('#tmData').value || P.hoje(), ini = P.parse(d); var hh = c.querySelector('#tmIni').value.split(':');
        ini.setHours(+hh[0], +hh[1], 0, 0);
        st().segmentos.push({ id: App.id('s'), sessao: App.id('man'), data: d, ini: ini.getTime(), fim: ini.getTime() + m * 60000, min: m, disc: c.querySelector('#tmDisc').value, top: '', item: '', ciclo: m >= st().config.estudoMin, manual: true });
        App.salvar(); App.render(); App.toast('Tempo adicionado.');
      } }]
    });
  };

  /* =============================== FACULDADE ========================= */
  V.faculdade = function () {
    var s = st();
    var abertas = s.pendencias.filter(function (p) { return !p.feita; }).sort(function (a, b) { return a.data < b.data ? -1 : 1; });
    var feitas = s.pendencias.filter(function (p) { return p.feita; }).sort(function (a, b) { return a.data < b.data ? 1 : -1; });
    var h = '<header class="cabeca"><div><p class="sauda">Manhãs: faculdade</p><h1>Pendências da faculdade</h1></div><div class="cabeca-acoes"><button class="bt pri" data-acao="pend-nova">Nova pendência</button></div></header>';
    h += '<p class="muted texto">O planejador divide o tempo de cada trabalho pelas manhãs até a véspera da entrega. Para provas, reforça os 7 dias anteriores, com mais tempo perto da data. Se a manhã não comportar, usa no máximo 1 bloco da tarde naquele dia; o resto da tarde continua para a UFU.</p>';
    var atras = abertas.filter(function (p) { return P.diff(P.hoje(), p.data) < 0; });
    var prox = abertas.filter(function (p) { return P.diff(P.hoje(), p.data) >= 0; });
    if (atras.length) h += '<div class="cartao secao"><h2>Atrasadas</h2>' + atras.map(function (p) { return App.linhaPendencia(p); }).join('') + '</div>';
    h += '<div class="cartao secao"><h2>Próximas</h2>' + (prox.length ? prox.map(function (p) { return App.linhaPendencia(p); }).join('') : '<div class="vazio">' + I.estrela + '<p>Nenhuma pendência aberta. Cadastre trabalhos, atividades e provas para o plano das manhãs se organizar sozinho.</p></div>') + '</div>';
    if (feitas.length) h += '<details class="cartao secao"><summary style="cursor:pointer"><b>Concluídas (' + feitas.length + ')</b></summary>' + feitas.map(function (p) { return App.linhaPendencia(p); }).join('') + '</details>';
    h += '<div class="cartao secao"><h2>Rotina das manhãs</h2><p>Videoaulas: <b>' + App.fmtMin(s.config.minutosAulas) + '</b> por dia (meta de 6 a 7 aulas em 2x). Manhã de ' + s.config.manhaInicio + ' a ' + s.config.manhaFim + '. Ajuste em <a href="#/ajustes">Ajustes</a>.</p></div>';
    return h;
  };
  function formPend(p) {
    p = p || { tipo: 'trabalho', prio: 'M' };
    return '<div class="campo"><label for="pNome">Nome</label><input type="text" id="pNome" value="' + esc(p.nome || '') + '" placeholder="Ex.: Trabalho de Estrutura de Dados"></div>' +
      '<div class="linha-campos"><div class="campo"><label for="pDisc">Disciplina</label><input type="text" id="pDisc" value="' + esc(p.disciplina || '') + '"></div><div class="campo"><label for="pTipo">Tipo</label><select id="pTipo" data-campo="pend-tipo">' + ['atividade', 'trabalho', 'prova', 'leitura', 'outro'].map(function (t) { return '<option value="' + t + '"' + (p.tipo === t ? ' selected' : '') + '>' + P.rotuloTipo(t) + '</option>'; }).join('') + '</select></div></div>' +
      '<div class="linha-campos"><div class="campo"><label for="pData">Data de entrega ou da prova</label><input type="date" id="pData" value="' + esc(p.data || P.addDays(P.hoje(), 7)) + '"></div><div class="campo"><label for="pHoras">Horas estimadas de trabalho</label><input type="number" step="0.5" min="0.5" id="pHoras" value="' + (p.horas || P.horasPadrao(p.tipo)) + '"></div><div class="campo"><label for="pPrio">Prioridade</label><select id="pPrio"><option value="A"' + (p.prio === 'A' ? ' selected' : '') + '>Alta</option><option value="M"' + (p.prio === 'M' ? ' selected' : '') + '>Média</option><option value="B"' + (p.prio === 'B' ? ' selected' : '') + '>Baixa</option></select></div></div>' +
      '<div class="campo"><label for="pDesc">Descrição ou observações</label><textarea id="pDesc">' + esc(p.descricao || '') + '</textarea></div>';
  }
  C['pend-tipo'] = function (el) { var h = App.$('#pHoras'); if (h && !h.dataset.mexeu) h.value = P.horasPadrao(el.value); };
  function salvarPend(c, p) {
    var nome = c.querySelector('#pNome').value.trim(), data = c.querySelector('#pData').value;
    if (!nome || !data) { App.toast('Preencha o nome e a data.'); return false; }
    p.nome = nome; p.disciplina = c.querySelector('#pDisc').value.trim(); p.tipo = c.querySelector('#pTipo').value; p.data = data;
    p.horas = Math.max(0.5, +c.querySelector('#pHoras').value || P.horasPadrao(p.tipo)); p.prio = c.querySelector('#pPrio').value; p.descricao = c.querySelector('#pDesc').value;
    return true;
  }
  function replanejarPelaFaculdade(p) {
    var s = st(), hoje = P.hoje();
    Object.keys(s.planos).forEach(function (d) { if (d > hoje) delete s.planos[d]; });
    if (s.planos[hoje] && P.diaDeEstudo(s, hoje)) {
      var p0 = s.planos[hoje];
      // refaz a manhã de hoje se ela ainda não começou de fato
      var manhaFeita = p0.itens.some(function (it) { return it.per === 'manha' && it.status === 'feito'; });
      var manter = [App.timer.estado().item];
      if (!manhaFeita) P.replanejarRestante(s, hoje, Math.min(App.agoraMin(), P.toMin(s.config.manhaInicio)), 'Pendência da faculdade "' + p.nome + '" cadastrada ou alterada', manter);
      else P.replanejarRestante(s, hoje, App.agoraMin(), 'Pendência da faculdade "' + p.nome + '" cadastrada ou alterada', manter);
    }
    App.salvar();
  }
  A['pend-nova'] = function () {
    App.modal({
      titulo: 'Nova pendência', html: formPend(),
      aoAbrir: function (c) { var h = c.querySelector('#pHoras'); h.addEventListener('input', function () { h.dataset.mexeu = 1; }); },
      botoes: [{ rot: 'Cancelar' }, { rot: 'Salvar', pri: true, acao: function (c) {
        var p = { id: App.id('p'), feitoMin: 0, criadoEm: P.hoje() };
        if (!salvarPend(c, p)) return false;
        st().pendencias.push(p); replanejarPelaFaculdade(p); App.render(); App.toast('Pendência salva. O cronograma das manhãs já considera esse prazo.');
      } }]
    });
  };
  A['pend-editar'] = function (el) {
    var p = st().pendencias.filter(function (x) { return x.id === el.getAttribute('data-id'); })[0]; if (!p) return;
    App.modal({ titulo: 'Editar pendência', html: formPend(p), botoes: [{ rot: 'Cancelar' }, { rot: 'Salvar', pri: true, acao: function (c) { if (!salvarPend(c, p)) return false; replanejarPelaFaculdade(p); App.render(); App.toast('Pendência atualizada.'); } }] });
  };
  A['pend-concluir'] = function (el) { var p = st().pendencias.filter(function (x) { return x.id === el.getAttribute('data-id'); })[0]; if (!p) return; p.feita = true; p.feitaEm = P.hoje(); replanejarPelaFaculdade(p); App.render(); App.toast('Pendência concluída ✿'); };
  A['pend-reabrir'] = function (el) { var p = st().pendencias.filter(function (x) { return x.id === el.getAttribute('data-id'); })[0]; if (!p) return; p.feita = false; replanejarPelaFaculdade(p); App.render(); };
  A['pend-excluir'] = function (el) {
    var id = el.getAttribute('data-id'), p = st().pendencias.filter(function (x) { return x.id === id; })[0];
    App.confirmar('Excluir pendência', 'Excluir "' + esc(p.nome) + '"?', 'Excluir', function () { st().pendencias = st().pendencias.filter(function (x) { return x.id !== id; }); replanejarPelaFaculdade(p); App.render(); });
  };

  /* ================================= OBRAS =========================== */
  V.obras = function () {
    var s = st(), atual = P.obraAtual(s);
    var h = '<header class="cabeca"><div><p class="sauda">Literatura: 5 questões</p><h1>Obras de leitura obrigatória</h1></div></header>';
    h += '<p class="texto muted">Lista oficial do Vestibular UFU 2027/2. A ordem abaixo é a sugerida pelo plano: uma obra por vez, com um bloco semanal de leitura e leitura opcional no fim de semana, para terminar todas até o início de março e usar o mês para revisão.</p>';
    P.ORDEM_OBRAS.forEach(function (id, i) {
      var o = U.OBRAS.filter(function (x) { return x.id === id; })[0], x = s.obras[id] || {};
      var pct = x.total ? App.pct(x.lidas || 0, x.total) : 0;
      h += '<div class="cartao secao obra"><div><p class="pequeno muted" style="margin:0 0 4px">' + (i + 1) + 'ª da fila · ' + esc(o.genero) + (id === atual ? ' · <b style="color:var(--rosa-600)">lendo agora</b>' : x.concluida ? ' · concluída' : '') + '</p><h2>' + esc(o.titulo) + '</h2><div class="autor">' + esc(o.autor) + '</div>' +
        '<div class="campo"><label for="on-' + id + '">Anotações: personagens ou eu lírico, temas, trechos marcantes</label><textarea id="on-' + id + '" data-campo="obra-notas" data-id="' + id + '">' + esc(x.notas || '') + '</textarea></div></div>' +
        '<div><div class="linha-campos"><div class="campo"><label for="ot-' + id + '">Páginas da sua edição</label><input type="number" min="1" id="ot-' + id + '" data-campo="obra-total" data-id="' + id + '" value="' + (x.total || '') + '"></div><div class="campo"><label for="ol-' + id + '">Páginas lidas</label><input type="number" min="0" id="ol-' + id + '" data-campo="obra-lidas" data-id="' + id + '" value="' + (x.lidas || 0) + '"></div></div>' +
        '<div class="barra"><span style="width:' + pct + '%"></span></div><p class="pequeno muted" style="margin-top:6px">' + (x.total ? pct + '% lido' : 'Informe o total de páginas para acompanhar') + ' · meta: terminar até ' + App.dataCurta(P.METAS_OBRAS[id]) + '</p>' +
        '<label class="check"><input type="checkbox" data-campo="obra-concluida" data-id="' + id + '"' + (x.concluida ? ' checked' : '') + '> Leitura concluída</label></div></div>';
    });
    return h;
  };
  function obra(id) { var s = st(); return s.obras[id] = s.obras[id] || {}; }
  C['obra-notas'] = function (el) { obra(el.getAttribute('data-id')).notas = el.value; App.salvar(); };
  C['obra-total'] = function (el) { obra(el.getAttribute('data-id')).total = Math.max(0, Math.round(+el.value) || 0) || null; App.salvar(); setTimeout(App.render, 0); };
  C['obra-lidas'] = function (el) { var o = obra(el.getAttribute('data-id')); o.lidas = Math.max(0, Math.round(+el.value) || 0); if (o.total && o.lidas > o.total) o.lidas = o.total; if (o.total && o.lidas >= o.total) o.concluida = true; App.salvar(); setTimeout(App.render, 0); };
  C['obra-concluida'] = function (el) { var o = obra(el.getAttribute('data-id')); o.concluida = el.checked; if (el.checked) P.mudarNivel(st(), 'lit.obra.' + el.getAttribute('data-id') + '.leitura', Math.max(3, P.nivel(st(), 'lit.obra.' + el.getAttribute('data-id') + '.leitura')), P.hoje()); App.salvar(); App.render(); };

  /* =============================== ESTRATÉGIA ======================== */
  V.estrategia = function () {
    var s = st(), cap = P.capacidade(s), c = s.config;
    var blocosDia = P.blocos(s, P.hoje()).filter(function (b) { return b.per === 'tarde'; }).length || 4;
    var pesos = c.pesos;
    var linhasPeso = P.OBJETIVAS.map(function (k) { return { k: k, q: U.disc(k).q, p: pesos[k] }; });
    var simDatas = P.datasSimuladoCompleto(s).map(App.dataCurta).join(', ');
    var h = '<header class="cabeca"><div><p class="sauda">Planejamento</p><h1>Estratégia de preparação</h1></div><div class="cabeca-acoes"><button class="bt" data-acao="resumo-ia">Exportar resumo para uma IA de chat</button></div></header>';
    h += '<div class="grade estr"><nav class="indice" aria-label="Seções">' +
      [['e1', 'Sua situação'], ['e2', 'A prova e os pesos'], ['e3', 'Estratégia geral'], ['e4', 'Método de estudo'], ['e5', 'Rotina e cronograma'], ['e6', 'Revisões'], ['e7', 'Simulados e redação'], ['e8', 'Como a IA do app decide'], ['e9', 'Fontes']].map(function (x) { return '<a href="#' + x[0] + '" data-acao="rolar" data-alvo="' + x[0] + '">' + x[1] + '</a>'; }).join('') + '</nav><article class="texto">';
    h += '<h2 id="e1">1. Sua situação e o tempo até a prova</h2>' +
      '<p>A prova é no <b>domingo, 4 de abril de 2027</b>, das 10h às 15h30, com a objetiva e a redação no mesmo dia. Inscrições: de 18/01 a 18/02/2027 pelo Portal Seleção da UFU.</p>' +
      '<p>De hoje até a prova são <b>' + cap.diasAteProva + ' dias</b>. Descontando fins de semana e folgas, sobram <b>' + cap.diasEstudo + ' dias de estudo</b>, com ' + blocosDia + ' blocos de ' + c.estudoMin + ' minutos por tarde: cerca de <b>' + cap.horas + ' horas</b> de estudo efetivo para a UFU, sem contar sábados de simulado.</p>' +
      '<p>Para levar todos os subtópicos do edital ao nível 3, a estimativa é de <b>' + cap.cargaHoras + ' horas</b> só de conteúdo, sem contar revisões, redação e obras. Ou seja: <b>não dá para estudar tudo com a mesma profundidade</b>, e o plano precisa escolher bem. É isso que as prioridades e os pesos fazem.</p>' +
      '<p>Seu ponto de partida ajuda: Matemática já é forte, e ela tem o maior peso no seu curso. As outras matérias começam praticamente do zero, então o começo é de construção de base, não de questões difíceis.</p>' +
      '<div class="destaque">Se a faculdade tiver férias (dezembro a fevereiro, em geral), usar 2 blocos de manhã nesse período é a maior alavanca disponível: na simulação do planejador, a parcela dos conteúdos de prioridade alta que chega ao nível 3 sobe cerca de 10 pontos percentuais. Cadastre as datas em Ajustes.</div>';
    h += '<h2 id="e2">2. A prova e os pesos de Ciência da Computação</h2>' +
      '<p>A 1ª fase tem <b>65 questões</b> objetivas, 1 ponto cada. A 2ª fase é a redação (80 pontos), corrigida só para quem se classificar na 1ª fase (até 6 vezes o número de vagas de cada curso e modalidade).</p>' +
      '<table class="tsimples"><thead><tr><th>Matéria</th><th class="num">Questões</th><th class="num">Peso na nota final</th></tr></thead><tbody>' + linhasPeso.map(function (l) { return '<tr><td>' + App.chipDisc(l.k) + '</td><td class="num">' + l.q + '</td><td class="num">' + l.p + '</td></tr>'; }).join('') + '<tr><td>' + App.chipDisc('red') + '</td><td class="num">80 pontos</td><td class="num">' + pesos.red + '</td></tr></tbody></table>' +
      '<h3>Como a nota funciona</h3><ul>' +
      '<li><b>1ª fase:</b> soma simples dos acertos, sem peso. Uma questão de Sociologia vale o mesmo que uma de Matemática para passar de fase.</li>' +
      '<li><b>Nota final:</b> cada matéria vira um escore padronizado (sua posição em relação aos outros candidatos do mesmo curso), multiplicado pelo peso do curso. A redação também entra com peso.</li>' +
      '<li><b>Redação zero elimina.</b> Fugir do tema, errar o gênero ou escrever menos de 15 linhas dá zero.</li>' +
      '<li>Desempate: redação, depois Português, depois Matemática.</li></ul>' +
      '<div class="destaque"><b>Sobre os pesos:</b> estes são os pesos de Ciência da Computação no Quadro de Pesos do Vestibular 2026/2 (Matemática 3; Física, Química e Biologia 2; Redação 3; as demais 1). A UFU publicou o quadro de 2027-2 em 30/09/2026 no Portal Seleção. Confira lá e, se algo mudar, ajuste em Ajustes > Pesos: o plano se recalcula sozinho.</div>' +
      '<h3>Sobre a meta de 60 acertos</h3><p>A prova tem <b>65 questões</b> desde 2026/2 (antes eram mais). 60 acertos são 92% da prova: um resultado de topo, que exige domínio de quase tudo. Vale manter como meta máxima, mas o que decide a vaga é a nota final ponderada comparada aos concorrentes, não um número fixo de acertos. Por isso o app acompanha metas intermediárias: cada simulado completo tenta superar o anterior.</p>';
    h += '<h2 id="e3">3. Estratégia geral</h2><ol>' +
      '<li><b>Redação (peso 3, e zero elimina):</b> prática semanal desde já. São 6 gêneros possíveis (cartas de solicitação, de reclamação e aberta; artigo de opinião; resenha crítica; relato). Primeiro conhecer cada gênero, depois escrever e reescrever.</li>' +
      '<li><b>Matemática (peso 3, 10 questões):</b> sua força. Menos teoria, mais questões no estilo UFU para virar pontos garantidos. Marque no nível 3 o que você já domina, para o tempo ir para onde falta.</li>' +
      '<li><b>Física, Química e Biologia (peso 2, 15 questões):</b> o maior bloco de construção. Sempre pelos pré-requisitos (vetores antes de Leis de Newton, mol antes de estequiometria, citologia antes de genética).</li>' +
      '<li><b>Português (10 questões):</b> interpretação, argumentação e gramática em contexto. Melhora com prática regular, e ajuda a redação.</li>' +
      '<li><b>Literatura e obras (5 questões):</b> as 5 obras são lidas cedo, uma por vez.</li>' +
      '<li><b>Humanas e língua estrangeira (25 questões):</b> peso 1, mas 25 das 65 questões da 1ª fase. Sessões regulares, focadas nos conteúdos de prioridade alta.</li></ol>' +
      '<p>Nenhuma matéria fica abandonada: todas aparecem toda semana, e a distribuição é ajustada pelos seus resultados.</p>' +
      '<p><b>Língua estrangeira:</b> a escolha (Inglês, Espanhol ou Francês) é feita na inscrição. Hoje está como <b>' + esc(c.idioma) + '</b>. As questões são de compreensão de texto. Se sua base em inglês for pequena, vale comparar com algumas questões de espanhol de provas anteriores antes de decidir.</p>' +
      '<h3>Fases</h3><ul><li><b>Base (até ' + App.dataCurta(P.addDays(c.dataProva, -96)) + '):</b> fundamentos com o método ativo; 1 redação por semana conhecendo os gêneros; diagnóstico logo no início.</li>' +
      '<li><b>Construção (' + App.dataCurta(P.addDays(c.dataProva, -95)) + ' a ' + App.dataCurta(P.addDays(c.dataProva, -36)) + '):</b> cobrir o restante do edital; 2 redações por semana; mini-simulados quinzenais; simulados completos mensais.</li>' +
      '<li><b>Estilo UFU (' + App.dataCurta(P.addDays(c.dataProva, -35)) + ' a ' + App.dataCurta(P.addDays(c.dataProva, -8)) + '):</b> questões de provas anteriores, revisões em dobro, mini-simulado semanal; conteúdo novo só de prioridade alta.</li>' +
      '<li><b>Reta final (última semana):</b> sem conteúdo novo. Revisão, obras, redação leve e sono em dia. A véspera é de descanso.</li></ul>';
    h += '<h2 id="e4">4. Método de estudo: exercício primeiro, teoria sob medida</h2><ol>' +
      '<li>Comece com 3 a 5 questões fáceis para ver o que você já sabe.</li><li>Tente resolver antes de estudar a teoria.</li><li>Identifique o que faltou: conceito, fórmula, interpretação ou aplicação.</li><li>Estude só a teoria necessária para aquele tipo de questão (resumo, livro ou uma videoaula curta em 2x).</li><li>Se não souber nem por onde começar, acompanhe exemplos resolvidos.</li><li>Refaça a questão inicial.</li><li>Faça questões parecidas sem consultar a resolução.</li><li>Evolua: fáceis, depois intermediárias, depois estilo UFU.</li></ol>' +
      '<p>No cronograma, isso aparece como três tipos de sessão: <b>Aprender</b> (passos 1 a 7), <b>Praticar</b> (fáceis e médias) e <b>Questões estilo UFU</b>. Cada atividade tem o passo a passo em "Como fazer".</p>' +
      '<h3>Os 4 níveis</h3><ul>' + U.NIVEIS.map(function (n) { return '<li><span class="pill-n n' + n.n + '">' + n.n + '</span> <b>' + n.nome + ':</b> ' + esc(n.desc) + '</li>'; }).join('') + '</ul><p>Ao concluir a primeira sessão de um conteúdo, ele vai sozinho para o nível 2 (já começou). Os níveis 3 e 4 são decisão sua; o app sugere a mudança quando seus acertos indicam.</p>';
    h += '<h2 id="e5">5. Rotina e cronograma</h2><ul>' +
      '<li><b>Manhã (' + c.manhaInicio + ' a ' + c.manhaFim + '):</b> faculdade. Videoaulas (6 a 7 em 2x), exercícios e as pendências cadastradas, distribuídas até a véspera de cada prazo.</li>' +
      '<li><b>Tarde (' + c.tardeInicio + ' a ' + c.tardeFim + '):</b> só UFU, em ciclos Animodoro de ' + c.estudoMin + ' min de estudo e ' + c.pausaMin + ' min de pausa: ' + P.blocos(s, P.hoje()).filter(function (b) { return b.per === 'tarde'; }).map(function (b) { return P.hm(b.ini) + '–' + P.hm(b.fim); }).join(', ') + ', e 10 min de fechamento para registrar o dia.</li>' +
      '<li><b>Noite:</b> faculdade. Nada programado depois das 22h20.</li>' +
      '<li><b>Fim de semana:</b> livre, com leitura opcional da obra. Sábados de simulado completo: ' + simDatas + '.</li>' +
      '<li><b>Folgas já marcadas:</b> ' + c.folgas.map(App.dataCurta).join(', ') + ' (editáveis em Ajustes).</li></ul>' +
      '<p>Na semana, cada matéria recebe sessões conforme peso, questões, dificuldade e quanto falta. Exatas vêm primeiro na tarde, alternadas com Linguagens e Humanas. A tela Semana mostra a grade e os conteúdos exatos de cada dia.</p>';
    h += '<h2 id="e6">6. Plano de revisões</h2><table class="tsimples"><thead><tr><th>Nível</th><th>Revisões depois do estudo</th></tr></thead><tbody>' +
      '<tr><td><span class="pill-n n2">2</span> Em aprendizado</td><td>1, 7 e 30 dias</td></tr><tr><td><span class="pill-n n3">3</span> Aprendido, preciso praticar</td><td>10 e 40 dias</td></tr><tr><td><span class="pill-n n4">4</span> Domínio</td><td>30 e 75 dias (nunca some, só fica mais espaçada)</td></tr></tbody></table>' +
      '<ul><li>Lembrou bem: a próxima revisão fica mais distante.</li><li>Mais ou menos: repete o intervalo pela metade.</li><li>Esqueceu: revisa no dia seguinte; esquecer duas vezes seguidas gera um reforço.</li><li>As revisões são agrupadas por conteúdo, cerca de 6 minutos cada, no último bloco da tarde. Se acumularem, entra meio bloco a mais de revisão naquele dia, sem criar blocos extras; matérias com uma sessão só na semana nunca perdem essa sessão.</li></ul>';
    h += '<h2 id="e7">7. Simulados e redação</h2><h3>Simulados</h3><ul>' +
      '<li><b>Diagnóstico</b> nos primeiros dias: a prova oficial UFU 2026/2 (a primeira no formato de 65 questões), em duas tardes, mais uma redação. O resultado recalibra a distribuição das matérias.</li>' +
      '<li><b>Mini-simulados por área</b> (50 min): quinzenais na Construção, semanais no Estilo UFU, alternando Natureza, Matemática, Humanas e Linguagens.</li>' +
      '<li><b>Simulados completos</b> aos sábados, das 10h às 15h30, como no dia da prova: ' + simDatas + '. Na segunda seguinte há uma sessão de correção.</li>' +
      '<li>Use provas anteriores da UFU (cadernos e gabaritos ficam no Portal Seleção).</li></ul>' +
      '<h3>Redação</h3><ul><li>Base: 1 por semana, conhecendo um gênero por vez (estrutura, interlocutor, marcas obrigatórias).</li><li>Construção e Estilo UFU: 2 por semana, uma escrita e uma reescrita corrigida pela grade de 80 pontos.</li><li>O tempo de escrita cai de 60 para 50 minutos, para caber no dia da prova.</li><li>Registre cada nota por critério: a tela de Redação mostra onde você perde mais pontos.</li></ul>';
    h += '<h2 id="e8">8. Como a IA do app decide</h2>' +
      '<p>O planejamento é feito por um <b>motor de planejamento adaptativo que roda no seu computador</b>. Ele não é um chatbot: segue regras explícitas, funciona sem internet, não tem custo e explica cada mudança (botão "Por quê?" em cada atividade e a aba Decisões do planejador).</p><ul>' +
      '<li>Todo dia, ao abrir o app, ele monta o cronograma do dia a partir da distribuição da semana, dos seus níveis, das revisões vencidas e das pendências da faculdade.</li>' +
      '<li>Toda segunda, recalcula a distribuição por matéria: peso × questões × quanto falta aprender × seu aproveitamento nas últimas 3 semanas. As mudanças são suavizadas (no máximo cerca de uma sessão por semana), para preservar o que está funcionando. A exceção é o diagnóstico, aplicado de uma vez.</li>' +
      '<li>Aproveitamento abaixo de 50% em uma matéria aumenta o tempo dela; acima de 85%, ela cede tempo aos poucos, sem perder as revisões.</li>' +
      '<li>Errou muito um conteúdo (menos de 50% em 4 questões ou mais)? Entra um <b>reforço</b> nos dias seguintes, no máximo 2 vezes; depois disso, o app sugere outra fonte e segue em frente, para não travar a matéria.</li>' +
      '<li>Atividade não feita não vira acúmulo: conteúdos continuam como próximos da fila; redação, leitura e mini-simulado são remarcados um por dia, dentro da semana.</li>' +
      '<li>Prova ou trabalho da faculdade apertado: no máximo 1 bloco da tarde vai para isso naquele dia.</li></ul>' +
      '<div class="destaque"><b>E uma IA de verdade, tipo ChatGPT?</b> Integrar uma API de IA (OpenAI, Anthropic ou Google) exigiria internet, uma chave de API e pagamento por uso, que é cobrado à parte de assinaturas como o ChatGPT Plus. Não foi necessário. Se quiser uma segunda opinião, o botão "Exportar resumo para uma IA de chat" gera um texto com seus dados para você colar em qualquer chat gratuito.</div>';
    h += '<h2 id="e9">9. Fontes</h2><ul class="pequeno"><li>Edital DIRPS nº 52/2026: Concurso Seletivo Vestibular UFU 2027-2 (datas, formato, redação, cálculo da nota).</li><li>Guia do Vestibular UFU 2026: conteúdos programáticos e quadro de pesos por curso (programa estável há várias edições).</li><li>UFU Comunica, "UFU publica edital do Vestibular 2027/2": lista oficial das obras.</li><li>Portal Seleção UFU (portalselecao.ufu.br): documentos de 2027-2, provas anteriores e gabaritos.</li></ul>' +
      '<p class="pequeno muted">Se o documento de Conteúdos Programáticos 2027-2 trouxer algum assunto que não está na tabela, use "Adicionar conteúdo" na tela Conteúdos.</p>';
    return h + '</article></div>';
  };
  A['rolar'] = function (el) { var a = document.getElementById(el.getAttribute('data-alvo')); if (a) a.scrollIntoView({ behavior: 'smooth', block: 'start' }); };

  App.textoResumoIA = function () {
    var s = st(), hoje = P.hoje(), linhas = [];
    linhas.push('Estou me preparando para o Vestibular UFU 2027-2 (Ciência da Computação). Prova em 04/04/2027 (faltam ' + P.diff(hoje, s.config.dataProva) + ' dias): 65 questões objetivas + redação. Pesos do meu curso: Matemática 3; Física, Química e Biologia 2; Redação 3; demais 1.');
    linhas.push('Estudo para a UFU das ' + s.config.tardeInicio + ' às ' + s.config.tardeFim + ' em ciclos de ' + s.config.estudoMin + '/' + s.config.pausaMin + ' min; manhãs são da faculdade.');
    linhas.push('\nNíveis dos conteúdos (1 não estudado, 2 em aprendizado, 3 aprendido/praticar, 4 domínio):');
    var tops = P.todosTopicos(s);
    P.OBJETIVAS.forEach(function (k) {
      var c = [0, 0, 0, 0, 0]; (tops.porDisc[k] || []).forEach(function (t) { c[P.nivel(s, t.id)]++; });
      var ap = P.aproveitamento(s, k, hoje, 21);
      linhas.push('- ' + App.disc(k).nome + ': n1 ' + c[1] + ', n2 ' + c[2] + ', n3 ' + c[3] + ', n4 ' + c[4] + (ap.total ? '; acertos nas últimas 3 semanas: ' + ap.acertos + '/' + ap.total + ' (' + App.pct(ap.acertos, ap.total) + '%)' : ''));
    });
    var porTop = {};
    s.questoes.forEach(function (q) { if (!q.top) return; var x = porTop[q.top] = porTop[q.top] || { t: 0, a: 0 }; x.t += +q.total; x.a += +q.acertos; });
    var dif = Object.keys(porTop).filter(function (k) { return porTop[k].t >= 4 && App.top(k); }).sort(function (a, b) { return porTop[a].a / porTop[a].t - porTop[b].a / porTop[b].t; }).slice(0, 6);
    if (dif.length) { linhas.push('\nConteúdos com mais erros:'); dif.forEach(function (k) { linhas.push('- ' + App.top(k).sub + ' (' + App.disc(App.top(k).disc).nome + '): ' + porTop[k].a + '/' + porTop[k].t); }); }
    var sims = s.simulados.slice().sort(function (a, b) { return a.data < b.data ? -1 : 1; });
    if (sims.length) { linhas.push('\nSimulados:'); sims.slice(-4).forEach(function (x) { var t = totalSim(x); linhas.push('- ' + App.dataCurta(x.data) + ' (' + nomeTipoSim(x.tipo) + '): ' + t.a + '/' + t.t); }); }
    var reds = s.redacoes.filter(function (r) { return r.total != null; });
    if (reds.length) linhas.push('\nRedações corrigidas: ' + reds.length + '; última nota ' + reds[reds.length - 1].total + '/80.');
    var ws = P.inicioSemana(hoje);
    linhas.push('\nTempo de estudo nesta semana: ' + App.fmtMin(App.minutosSemana(ws, App.ehVestibular)) + '. Revisões vencidas: ' + P.gruposRevisao(s, hoje).length + '.');
    var pend = s.pendencias.filter(function (p) { return !p.feita; });
    if (pend.length) linhas.push('Pendências da faculdade: ' + pend.map(function (p) { return p.nome + ' (' + App.dataCurta(p.data) + ')'; }).join('; ') + '.');
    linhas.push('\nCom base nisso, quais são os 3 ajustes mais importantes no meu estudo para as próximas duas semanas? Seja específico e realista.');
    return linhas.join('\n');
  };
  A['resumo-ia'] = function () {
    var txt = App.textoResumoIA();
    App.modal({
      titulo: 'Resumo para uma IA de chat', sub: 'Copie e cole em qualquer chat de IA. Seus dados não saem do computador sem você copiar.',
      html: '<textarea id="resumoTxt" style="min-height:280px;font-size:13px">' + esc(txt) + '</textarea>',
      botoes: [{ rot: 'Fechar' }, { rot: 'Copiar texto', pri: true, acao: function (c) {
        var t = c.querySelector('#resumoTxt'); t.select();
        try { (navigator.clipboard ? navigator.clipboard.writeText(t.value) : Promise.reject()).catch(function () { document.execCommand('copy'); }); } catch (e) { document.execCommand('copy'); }
        App.toast('Texto copiado.');
      } }]
    });
  };

  /* ================================ AJUSTES ========================== */
  V.ajustes = function () {
    var s = st(), c = s.config;
    var dias = [1, 2, 3, 4, 5, 6, 0];
    var h = '<header class="cabeca"><div><p class="sauda">Preferências</p><h1>Ajustes</h1></div><div class="cabeca-acoes"><button class="bt pri" data-acao="salvar-ajustes">Salvar ajustes</button></div></header>';
    h += '<div class="grade g2"><div class="cartao"><h2>Você e a prova</h2>' +
      '<div class="linha-campos"><div class="campo"><label for="aNome">Seu nome</label><input type="text" id="aNome" value="' + esc(c.nome) + '"></div><div class="campo"><label for="aIdioma">Língua estrangeira</label><select id="aIdioma">' + ['Inglês', 'Espanhol', 'Francês'].map(function (x) { return '<option' + (c.idioma === x ? ' selected' : '') + '>' + x + '</option>'; }).join('') + '</select></div></div>' +
      '<div class="linha-campos"><div class="campo"><label for="aProva">Data da prova</label><input type="date" id="aProva" value="' + c.dataProva + '"></div><div class="campo"><label for="aMeta">Meta diária de estudo para a UFU (min)</label><input type="number" id="aMeta" min="30" max="600" value="' + c.metaDiariaMin + '"></div></div>' +
      '<label class="check"><input type="checkbox" id="aBaseMat"' + (c.baseMatematica ? ' checked' : '') + '> Tenho boa base em Matemática (reduz o tempo estimado por conteúdo)</label>' +
      '<h3 style="margin:14px 0 4px">Tamanho da interface</h3><p class="pequeno muted" style="margin:0">Use <b>Ctrl +</b> para aumentar, <b>Ctrl −</b> para diminuir e <b>Ctrl 0</b> para voltar ao normal. O layout se ajusta sozinho a qualquer tamanho, e o Edge lembra a sua escolha.</p></div>' +
      '<div class="cartao"><h2>Horários</h2><div class="linha-campos"><div class="campo"><label for="aTI">Tarde: início</label><input type="time" id="aTI" value="' + c.tardeInicio + '"></div><div class="campo"><label for="aTF">Tarde: fim</label><input type="time" id="aTF" value="' + c.tardeFim + '"></div></div>' +
      '<div class="linha-campos"><div class="campo"><label for="aMI">Manhã (faculdade): início</label><input type="time" id="aMI" value="' + c.manhaInicio + '"></div><div class="campo"><label for="aMF">Manhã: fim</label><input type="time" id="aMF" value="' + c.manhaFim + '"></div><div class="campo"><label for="aAulas">Minutos de videoaulas por dia</label><input type="number" id="aAulas" min="0" max="240" value="' + c.minutosAulas + '"></div></div>' +
      '<label>Dias de estudo para a UFU</label><div class="chips">' + dias.map(function (d) { return '<label class="check" style="margin:0 10px 0 0"><input type="checkbox" class="aDia" value="' + d + '"' + (c.diasEstudo.indexOf(d) >= 0 ? ' checked' : '') + '> ' + P.DIAS[d].slice(0, 3) + '</label>'; }).join('') + '</div>' +
      '<label class="check"><input type="checkbox" id="aSab"' + (c.sabadoSimulado ? ' checked' : '') + '> Simulados completos aos sábados (10h às 15h30, ' + P.datasSimuladoCompleto(s).length + ' até a prova)</label>' +
      '<label class="check"><input type="checkbox" id="aLeit"' + (c.leituraFimDeSemana ? ' checked' : '') + '> Sugerir leitura opcional das obras no fim de semana</label>' +
      '<label class="check"><input type="checkbox" id="aFac"' + (c.faculdadeAtiva ? ' checked' : '') + '> Faculdade em andamento (mostrar a rotina das manhãs)</label></div></div>';
    h += '<div class="grade g2 secao"><div class="cartao"><h2>Férias da faculdade</h2><p class="pequeno muted">Nas férias, a manhã ganha blocos extras para a UFU e a rotina da faculdade some do cronograma.</p><div id="listaFerias">' + (c.ferias || []).map(function (f, i) { return linhaPeriodo(f, i); }).join('') + '</div><button class="bt p" data-acao="add-ferias">Adicionar período de férias</button>' +
      '<div class="campo" style="margin-top:12px"><label for="aBlocosF">Blocos de estudo para a UFU nas manhãs de férias</label><select id="aBlocosF">' + [0, 1, 2, 3].map(function (n) { return '<option value="' + n + '"' + (c.blocosManhaFerias === n ? ' selected' : '') + '>' + n + '</option>'; }).join('') + '</select></div></div>' +
      '<div class="cartao"><h2>Folgas</h2><p class="pequeno muted">Dias sem estudo programado (feriados, viagens, descanso).</p><div class="chips" id="listaFolgas">' + c.folgas.slice().sort().map(function (f) { return '<span class="chip">' + App.dataCurta(f) + ' <button class="bt sutil p" data-acao="rm-folga" data-v="' + f + '" aria-label="Remover folga ' + App.dataCurta(f) + '" style="padding:0 4px">×</button></span>'; }).join('') + '</div><div class="linha-campos" style="margin-top:10px"><input type="date" id="novaFolga" aria-label="Nova folga"><button class="bt p" data-acao="add-folga">Adicionar folga</button></div></div></div>';
    h += '<div class="grade g2 secao"><div class="cartao"><h2>Animodoro</h2><div class="linha-campos"><div class="campo"><label for="aEst">Estudo (min)</label><input type="number" id="aEst" min="5" max="120" value="' + c.estudoMin + '"></div><div class="campo"><label for="aPau">Pausa (min)</label><input type="number" id="aPau" min="1" max="60" value="' + c.pausaMin + '"></div></div>' +
      '<label class="check"><input type="checkbox" id="aAuto"' + (c.autoProxima ? ' checked' : '') + '> Começar o próximo estudo sozinho quando a pausa acabar</label><p class="pequeno muted">A pausa sempre começa automaticamente ao fim do estudo.</p>' +
      '<label class="check"><input type="checkbox" id="aSom"' + (c.som ? ' checked' : '') + '> Alerta sonoro</label><div class="campo"><label for="aVol">Volume</label><input type="range" id="aVol" min="0.1" max="1" step="0.1" value="' + c.volume + '" style="width:100%;accent-color:#C7366C"></div><button class="bt p" data-acao="testar-som">Testar som</button></div>' +
      '<div class="cartao"><h2>Pesos das disciplinas</h2><p class="pequeno muted">Pesos de Ciência da Computação no quadro de 2026/2. Confira o Quadro de Pesos 2027-2 no Portal Seleção e ajuste se algo mudar.</p><div class="linha-campos">' + P.OBJETIVAS.concat(['red']).map(function (k) { return '<div class="campo"><label for="ap-' + k + '">' + App.disc(k).nome + '</label><input type="number" min="0" max="5" step="0.5" id="ap-' + k + '" data-peso="' + k + '" value="' + c.pesos[k] + '"></div>'; }).join('') + '</div></div></div>';
    h += '<div class="grade g2 secao"><div class="cartao"><h2>Seus dados</h2><p>Tudo fica salvo neste computador, no navegador que abre o app. Faça um backup de vez em quando: ele é um arquivo que você pode guardar no Drive ou num pendrive.</p><div class="cabeca-acoes"><button class="bt pri" data-acao="backup">Salvar backup</button><button class="bt" data-acao="importar">Restaurar backup</button><button class="bt" data-acao="resumo-ia">Resumo para IA</button></div><p class="pequeno muted" style="margin-top:8px">Último backup: ' + (s.ultimoBackup ? App.dataLonga(s.ultimoBackup) : 'nunca') + '. Versão do app: ' + App.VERSAO + '. Atenção: limpar os "dados de navegação" do navegador apaga os dados do app.</p></div>' +
      '<div class="cartao"><h2>Recomeçar</h2><p class="pequeno">Apaga todo o histórico, níveis e registros deste computador. Não dá para desfazer sem um backup.</p><button class="bt perigo" data-acao="apagar-tudo">Apagar todos os dados</button></div></div>';
    return h;
  };
  function linhaPeriodo(f, i) {
    return '<div class="linha-campos ferias-linha" style="align-items:end"><div class="campo"><label>Início</label><input type="date" class="fIni" value="' + (f.inicio || '') + '"></div><div class="campo"><label>Fim</label><input type="date" class="fFim" value="' + (f.fim || '') + '"></div><div class="campo"><button class="bt p sutil" data-acao="rm-ferias" data-i="' + i + '">Remover</button></div></div>';
  }
  A['add-ferias'] = function () { var l = App.$('#listaFerias'); var d = document.createElement('div'); d.innerHTML = linhaPeriodo({}, App.$$('.ferias-linha').length); l.appendChild(d.firstChild); };
  A['rm-ferias'] = function (el) { el.closest('.ferias-linha').remove(); };
  A['add-folga'] = function () { var v = App.$('#novaFolga').value; if (!v) return; var f = st().config.folgas; if (f.indexOf(v) < 0) f.push(v); P.invalidarFuturo(st(), P.hoje()); App.salvar(); App.render(); };
  A['rm-folga'] = function (el) { var v = el.getAttribute('data-v'); st().config.folgas = st().config.folgas.filter(function (x) { return x !== v; }); P.invalidarFuturo(st(), P.hoje()); App.salvar(); App.render(); };
  A['testar-som'] = function () { var c = st().config, s0 = c.som, v0 = c.volume; c.som = true; c.volume = +App.$('#aVol').value; App.tocar('estudo'); c.som = s0; c.volume = v0; };
  A['salvar-ajustes'] = function () {
    var s = st(), c = s.config, g = function (id) { return App.$('#' + id); };
    var dias = App.$$('.aDia').filter(function (x) { return x.checked; }).map(function (x) { return +x.value; });
    if (!dias.length) { App.toast('Escolha pelo menos um dia de estudo.'); return; }
    var estN = Math.max(5, Math.min(120, +g('aEst').value || 50));
    if (!g('aTI').value || !g('aTF').value || P.toMin(g('aTF').value) - P.toMin(g('aTI').value) < estN) { App.toast('A tarde precisa caber pelo menos um ciclo de estudo (' + estN + ' min).'); return; }
    if (!g('aMI').value || !g('aMF').value || P.toMin(g('aMF').value) <= P.toMin(g('aMI').value)) { App.toast('Confira o horário da manhã: o fim precisa ser depois do início.'); return; }
    var ferias = App.$$('.ferias-linha').map(function (l) { return { inicio: l.querySelector('.fIni').value, fim: l.querySelector('.fFim').value }; }).filter(function (f) { return f.inicio && f.fim && f.fim >= f.inicio; });
    c.nome = g('aNome').value.trim(); c.idioma = g('aIdioma').value; c.dataProva = g('aProva').value || c.dataProva;
    c.metaDiariaMin = Math.max(30, +g('aMeta').value || 200); c.baseMatematica = g('aBaseMat').checked;
    c.tardeInicio = g('aTI').value; c.tardeFim = g('aTF').value; c.manhaInicio = g('aMI').value; c.manhaFim = g('aMF').value; c.minutosAulas = Math.max(0, +g('aAulas').value || 0);
    c.diasEstudo = dias; c.sabadoSimulado = g('aSab').checked; c.leituraFimDeSemana = g('aLeit').checked; c.faculdadeAtiva = g('aFac').checked;
    c.ferias = ferias; c.blocosManhaFerias = +g('aBlocosF').value;
    c.estudoMin = Math.max(5, Math.min(120, +g('aEst').value || 50)); c.pausaMin = Math.max(1, Math.min(60, +g('aPau').value || 20));
    c.autoProxima = g('aAuto').checked; c.som = g('aSom').checked; c.volume = +g('aVol').value;
    App.$$('[data-peso]').forEach(function (x) { c.pesos[x.getAttribute('data-peso')] = Math.max(0, +x.value || 0); });
    P.invalidarFuturo(s, P.hoje());
    delete s.semanas[P.inicioSemana(P.hoje())];
    P.replanejarRestante(s, P.hoje(), App.agoraMin(), 'Ajustes alterados', [App.timer.estado().item]);
    S.proj = null;
    App.salvar(true); App.render(); App.toast('Ajustes salvos. O cronograma foi recalculado.');
  };
  A['backup'] = function () {
    var s = st();
    s.ultimoBackup = P.hoje();
    App.salvar(true);
    var blob = new Blob([JSON.stringify(s)], { type: 'application/json' });
    var a = document.createElement('a');
    a.href = URL.createObjectURL(blob); a.download = 'meu-plano-ufu-backup-' + P.hoje() + '.json';
    document.body.appendChild(a); a.click(); setTimeout(function () { URL.revokeObjectURL(a.href); a.remove(); }, 1000);
    App.toast('Backup salvo na pasta de downloads.');
    if (location.hash.indexOf('inicio') >= 0 || location.hash === '' || location.hash === '#/') App.render();
  };
  A['importar'] = function () {
    var inp = document.createElement('input'); inp.type = 'file'; inp.accept = '.json,application/json';
    inp.onchange = function () {
      var f = inp.files[0]; if (!f) return;
      var r = new FileReader();
      r.onload = function () {
        try {
          var d = JSON.parse(r.result);
          if (!d || !d.config || !d.topicos || !d.planos) throw new Error('formato');
          App.confirmar('Restaurar backup', 'Os dados atuais serão substituídos pelos do arquivo "' + esc(f.name) + '".', 'Restaurar', function () {
            App.st = P.completarEstado(d);
            if (App.st.timer) { App.st.timer.estado = 'parado'; App.st.timer.fase = 'estudo'; App.st.timer.segIni = null; App.st.timer.item = ''; }
            App.fecharAlerta(); App.salvar(true); S.proj = null; App.render(); App.toast('Backup restaurado.');
          });
        } catch (e) { App.toast('Esse arquivo não parece um backup do Meu Plano UFU.'); }
      };
      r.readAsText(f);
    };
    inp.click();
  };
  A['apagar-tudo'] = function () {
    App.confirmar('Apagar todos os dados', 'Tem certeza? Níveis, sessões, questões, simulados, redações e pendências serão apagados deste computador.', 'Apagar tudo', function () {
      try { localStorage.removeItem(App.CHAVE); } catch (e) { /* nada */ }
      App.st = P.novoEstado(); App.salvar(true);
      if (location.hash !== '#/inicio') location.hash = '#/inicio'; else App.render();
      setTimeout(App.boasVindas, 60);
    });
  };

  /* =========================== PRIMEIRO ACESSO ======================= */
  App.boasVindas = function () {
    var c = st().config;
    App.modal({
      titulo: 'Bem-vinda ao Meu Plano UFU ✿',
      sub: 'Seu painel de estudos até 04/04/2027. Três perguntas rápidas e o plano começa hoje.',
      html: '<div class="campo"><label for="bNome">Como você quer ser chamada?</label><input type="text" id="bNome" value="' + esc(c.nome) + '"></div>' +
        '<div class="campo"><label for="bIdioma">Língua estrangeira (a escolha oficial é na inscrição; dá para mudar depois)</label><select id="bIdioma"><option>Inglês</option><option>Espanhol</option><option>Francês</option></select></div>' +
        '<h3 style="margin:8px 0 4px">Férias da faculdade</h3><p class="pequeno muted">Se souber as datas, informe: nas férias o plano usa 2 blocos de manhã para a UFU. Dá para preencher depois em Ajustes.</p><div class="linha-campos"><div class="campo"><label for="bFI">Início</label><input type="date" id="bFI"></div><div class="campo"><label for="bFF">Fim</label><input type="date" id="bFF"></div></div>' +
        '<p class="pequeno">Tudo começa no nível 1. Nos primeiros dias, o plano traz o <b>simulado diagnóstico</b> para descobrir seu nível real em cada matéria.</p>',
      botoes: [{ rot: 'Começar', pri: true, acao: function (cp) {
        var s = st();
        s.config.nome = cp.querySelector('#bNome').value.trim();
        s.config.idioma = cp.querySelector('#bIdioma').value;
        var fi = cp.querySelector('#bFI').value, ff = cp.querySelector('#bFF').value;
        if (fi && ff && ff >= fi) s.config.ferias = [{ inicio: fi, fim: ff }];
        s.configurado = true; s.inicio = P.hoje();
        P.invalidarFuturo(s, P.hoje()); delete s.planos[P.hoje()]; s.semanas = {};
        P.garantirPlano(s, P.hoje());
        App.salvar(true); App.render();
      } }]
    });
  };

  /* ============================== ROTEADOR =========================== */
  var ROTAS = [['inicio', 'Início'], ['hoje', 'Cronograma de hoje'], ['semana', 'Semana e plano'], ['conteudos', 'Conteúdos'], ['desempenho', 'Desempenho'], ['faculdade', 'Faculdade'], ['obras', 'Obras'], ['estrategia', 'Estratégia'], ['ajustes', 'Ajustes']];
  App.render = function () {
    var v = (location.hash || '').replace(/^#\/?/, '') || 'inicio';
    if (!V[v]) v = 'inicio';
    App.$$('.nav a').forEach(function (a) { a.classList.toggle('ativo', a.getAttribute('data-v') === v); if (a.getAttribute('data-v') === v) a.setAttribute('aria-current', 'page'); else a.removeAttribute('aria-current'); });
    var main = App.$('#principal');
    var y = App._ultimaTela === v ? window.scrollY : 0;
    var focoId = App._ultimaTela === v && document.activeElement && main.contains(document.activeElement) ? document.activeElement.id : '';
    try { main.innerHTML = V[v](); }
    catch (e) { console.error(e); main.innerHTML = '<div class="aviso">Algo deu errado ao montar esta tela: ' + esc(e.message) + '. Seus dados continuam salvos.</div>'; }
    App._ultimaTela = v;
    document.title = (ROTAS.filter(function (r) { return r[0] === v; })[0] || ['', ''])[1] + ' · Meu Plano UFU';
    App.timer.desenhar();
    window.scrollTo(0, y);
    if (focoId) { var f = document.getElementById(focoId); if (f) { try { f.focus({ preventScroll: true }); } catch (e) { f.focus(); } } }
  };
  function montarLateral() {
    var nav = App.$('#nav');
    nav.innerHTML = ROTAS.map(function (r) { return '<a href="#/' + r[0] + '" data-v="' + r[0] + '" title="' + r[1] + '" aria-label="' + r[1] + '">' + I[r[0]] + '<span>' + r[1] + '</span></a>'; }).join('');
    nav.addEventListener('click', function (e) {
      var a = e.target.closest('a[data-v]'); if (!a) return;
      if ('#/' + a.getAttribute('data-v') === location.hash) { S.hojeData = null; S.semOff = 0; App.render(); }
    });
  }

  /* ============================ INICIALIZAÇÃO ======================== */
  function eventos() {
    document.addEventListener('click', function (e) {
      var a = e.target.closest('[data-acao]'); if (!a) return;
      var f = A[a.getAttribute('data-acao')]; if (!f) return;
      var link = a.tagName === 'A' && a.getAttribute('href');
      if (!link || link === '#') e.preventDefault();
      f(a, e);
      if (link && link !== '#' && link === location.hash) App.render();
    });
    document.addEventListener('change', function (e) {
      var a = e.target.closest('[data-campo]'); if (!a) return;
      var f = C[a.getAttribute('data-campo')]; if (f && a.getAttribute('data-campo') !== 'cont-busca') f(a, e);
    });
    document.addEventListener('input', function (e) {
      var a = e.target.closest('[data-campo="cont-busca"]'); if (a) C['cont-busca'](a, e);
    });
    window.addEventListener('hashchange', function () {
      App.$$('.fundo-modal').forEach(function (m) { m.remove(); });
      if (!S.manterData) S.hojeData = null;
      S.manterData = false;
      App.render();
    });
    App.aoMudarTimer = function () {
      var v = (location.hash || '').replace(/^#\/?/, '') || 'inicio';
      if (v === 'inicio' && !App.$('.fundo-modal')) App.render();
    };
    var mt = App.$('#miniTimer');
    mt.addEventListener('click', function () { location.hash = '#/inicio'; });
    mt.addEventListener('keydown', function (e) { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); location.hash = '#/inicio'; } });
  }
  var diaAtual = null;
  function verificarDia() {
    var d = P.hoje();
    if (d !== diaAtual) {
      var primeira = diaAtual === null;
      diaAtual = d;
      if (App.st.configurado) { P.garantirPlano(App.st, d); App.salvar(); }
      if (!primeira) { S.hojeData = null; S.proj = null; App.render(); }
    }
  }
  App.iniciar = function () {
    App.carregar();
    montarLateral();
    eventos();
    App.timer.recuperar();
    verificarDia();
    App.render();
    if (!App.st.configurado) App.boasVindas();
    if (App.erroCarga) App.toast('Não consegui ler os dados salvos. Se tiver um backup, restaure em Ajustes.');
    setInterval(verificarDia, 30000);
    document.addEventListener('visibilitychange', function () { if (!document.hidden) { App.timer.recuperar(); verificarDia(); } });
  };
})();
