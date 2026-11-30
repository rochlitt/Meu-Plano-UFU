/* =====================================================================
   Meu Plano UFU — provas anteriores e caderno de erros.

   Provas anteriores: a pessoa baixa o caderno e o gabarito no Portal
   Seleção da UFU, faz a prova com o tempo real (o app conta o tempo e
   avisa no fim), corrige por matéria e anota os erros que quer rever.
   O resultado entra no histórico de simulados, que ajusta a distribuição
   das matérias como qualquer simulado.

   Caderno de erros: cada erro anotado volta para ser refeito depois de
   1, 3, 7 e 21 dias (Planejador.revisarErro). Na revisão, a pessoa tenta
   de novo antes de ver o que anotou: é revisão por pergunta, não releitura.
   ===================================================================== */
(function () {
  'use strict';
  var App = window.App, P = App.P, U = App.U, esc = App.esc, I = App.icones;
  var V = App.telas, A = App.acoes, C = App.campos, S = App.ui;
  var st = function () { return App.st; };

  var MOTIVOS = App.ERROS.concat([['tempo', 'Faltou tempo'], ['chute', 'Chutei']]);
  App.MOTIVOS_ERRO = MOTIVOS;
  function nomeMotivo(k) { var m = MOTIVOS.filter(function (x) { return x[0] === k; })[0]; return m ? m[1] : ''; }

  /* ============================ catálogo ============================= */
  function catalogo() {
    var pa = U.EDICAO.provasAnteriores || { lista: [] };
    var extras = (st().provasExtras || []).filter(function (p) { return p.edicao === U.EDICAO.id; });
    return pa.lista.concat(extras);
  }
  function prova(id) { return catalogo().filter(function (p) { return p.id === id; })[0] || null; }
  function duracaoPadrao() { return U.EDICAO.tipo === 'transferencia' ? 120 : 330; }
  function tentativasDe(id) { return st().provas.filter(function (t) { return t.prova === id; }); }
  function emAndamento() { return st().provas.filter(function (t) { return t.estado === 'fazendo'; })[0] || null; }
  App.provaEmAndamento = emAndamento;
  function total(res) { var t = 0, a = 0; Object.keys(res || {}).forEach(function (k) { t += +res[k].total; a += +res[k].acertos; }); return { t: t, a: a, e: t - a }; }
  function anotadosDe(tid) { return st().erros.filter(function (e) { return e.origem && e.origem.tentativa === tid; }).length; }
  function restanteMs(t) { return t.inicio + t.duracaoMin * 60000 - Date.now(); }
  function relogio(ms) {
    var neg = ms < 0, s = Math.floor(Math.abs(ms) / 1000), h = Math.floor(s / 3600), m = Math.floor(s % 3600 / 60); s = s % 60;
    return (neg ? '+' : '') + h + ':' + (m < 10 ? '0' : '') + m + ':' + (s < 10 ? '0' : '') + s;
  }

  /* ========================= tela: provas ============================ */
  V.provas = function () {
    var s = st(), pa = U.EDICAO.provasAnteriores || {}, lista = catalogo();
    var h = '<header class="cabeca"><div><p class="sauda">Treino com provas reais</p><h1>Provas anteriores</h1></div>' +
      '<div class="cabeca-acoes"><button class="bt p" data-acao="prova-extra">Acrescentar outra prova</button></div></header>';
    var and = emAndamento();
    if (and) h += cartaoAndamento(and);
    var feitas = s.provas.filter(function (t) { return t.estado === 'feita'; }).sort(function (a, b) { return a.data < b.data ? -1 : 1; });
    h += '<div class="grade g2"><div class="cartao"><h2>Como treinar</h2><ol class="passos-prova">' +
      '<li><b>Baixe o caderno e o gabarito.</b> ' + esc(pa.onde || 'Portal Seleção da UFU.') + (pa.link ? ' <a href="' + esc(pa.link) + '" target="_blank" rel="noopener">Abrir o Portal Seleção</a>' : '') + '</li>' +
      '<li><b>Faça com o tempo real</b>, sem consultar nada. O app conta o tempo e avisa quando acabar.</li>' +
      '<li><b>Corrija pelo gabarito definitivo</b> e informe os acertos de cada matéria.</li>' +
      '<li><b>Anote os erros que valem a pena</b> no caderno. Eles voltam para você refazer até acertar.</li></ol>' +
      '<p class="pequeno muted">O resultado entra no histórico de simulados e ajusta a distribuição das matérias nas próximas semanas.</p></div>';
    h += '<div class="cartao"><h2>Seus resultados</h2>';
    if (feitas.length) {
      h += App.grafLinha(feitas.map(function (t) { var x = total(t.res); return { rot: App.dataCurta(t.data), v: App.pct(x.a, x.t), dica: t.nome + ' em ' + App.dataCurta(t.data) + ': ' + x.a + ' de ' + x.t + ' (' + App.pct(x.a, x.t) + '%)' }; }), { max: 100, titulo: 'Aproveitamento nas provas anteriores (%)', fmt: function (v) { return v + '%'; } });
      var u = feitas[feitas.length - 1], tu = total(u.res);
      h += '<p class="pequeno muted" style="margin-top:8px">Última: <b>' + esc(u.nome) + '</b>, ' + tu.a + ' de ' + tu.t + ' (' + App.pct(tu.a, tu.t) + '%)' + (u.tempoMin ? ' em ' + App.fmtMin(u.tempoMin) : '') + '.</p>' + piores(u);
    } else h += '<div class="vazio">' + I.estrela + '<p>Quando você corrigir a primeira prova, a evolução aparece aqui, em porcentagem de acertos.</p></div>';
    h += '</div></div>';

    // catálogo
    var sugerida = lista.filter(function (p) { return !tentativasDe(p.id).some(function (t) { return t.estado === 'feita'; }); })[0];
    h += '<div class="cartao secao"><h2>Provas para fazer</h2>' + (lista.length ? '<div class="lista-provas">' + lista.map(function (p) {
      var ts = tentativasDe(p.id).filter(function (t) { return t.estado === 'feita'; });
      var melhor = null; ts.forEach(function (t) { var x = total(t.res); if (!melhor || x.a / x.t > melhor.a / melhor.t) melhor = x; });
      return '<div class="linha-prova"><div><div class="tt">' + esc(p.nome) + (sugerida && sugerida.id === p.id ? ' <span class="tag lilas">Sugestão</span>' : '') + (p.extra ? ' <span class="tag cinza">sua</span>' : '') + '</div>' +
        '<div class="pequeno muted">' + (p.data ? 'Aplicada em ' + p.data.split('-').reverse().join('/') + ' · ' : '') + esc(p.formato || '') + '</div>' +
        '<div class="pequeno">' + (ts.length ? 'Feita ' + ts.length + (ts.length === 1 ? ' vez' : ' vezes') + ' · melhor resultado ' + melhor.a + ' de ' + melhor.t + ' (' + App.pct(melhor.a, melhor.t) + '%)' : '<span class="muted">Ainda não feita</span>') + '</div></div>' +
        '<div class="acoes-prova">' + (and ? '' : '<button class="bt p' + (sugerida && sugerida.id === p.id ? ' pri' : '') + '" data-acao="prova-comecar" data-id="' + esc(p.id) + '">' + I.play + ' Começar com tempo</button>') +
        '<button class="bt p" data-acao="prova-registrar" data-id="' + esc(p.id) + '">Já fiz: corrigir</button>' +
        (p.extra ? '<button class="bt p sutil" data-acao="prova-extra-excluir" data-id="' + esc(p.id) + '">Excluir</button>' : '') + '</div></div>';
    }).join('') + '</div>' : '<p class="muted">Nenhuma prova cadastrada para esta edição. Use "Acrescentar outra prova".</p>') + '</div>';

    // histórico
    var hist = s.provas.filter(function (t) { return t.estado === 'feita'; }).sort(function (a, b) { return a.data < b.data ? 1 : -1; });
    if (hist.length) {
      h += '<div class="cartao secao"><h2>Histórico</h2><div style="overflow-x:auto"><table class="tsimples"><thead><tr><th>Data</th><th>Prova</th><th class="num">Tempo</th><th class="num">Acertos</th><th>Erros no caderno</th><th></th></tr></thead><tbody>' +
        hist.map(function (t) {
          var x = total(t.res), an = anotadosDe(t.id);
          return '<tr><td>' + App.dataCurta(t.data) + '</td><td>' + esc(t.nome) + '</td><td class="num">' + (t.tempoMin ? App.fmtMin(t.tempoMin) : '—') + '</td><td class="num"><b>' + x.a + '/' + x.t + '</b> (' + App.pct(x.a, x.t) + '%)</td>' +
            '<td class="pequeno">' + (x.e ? an + ' de ' + x.e + ' anotados ' + (an < x.e ? '<button class="bt p" data-acao="prova-anotar" data-id="' + t.id + '">Anotar erros</button>' : '') : '<span class="muted">nenhum erro</span>') + '</td>' +
            '<td><button class="bt p sutil" data-acao="prova-excluir" data-id="' + t.id + '">Excluir</button></td></tr>';
        }).join('') + '</tbody></table></div></div>';
    }
    return h;
  };
  /* as três matérias com menor aproveitamento na prova */
  function piores(t) {
    var ks = Object.keys(t.res || {}).filter(function (k) { return t.res[k].total > 0; })
      .sort(function (a, b) { return t.res[a].acertos / t.res[a].total - t.res[b].acertos / t.res[b].total; }).slice(0, 3);
    if (ks.length < 2) return '';
    return '<p class="pequeno" style="margin-top:4px">Onde mais perdeu pontos: ' + ks.map(function (k) { return App.chipDisc(k) + ' ' + t.res[k].acertos + '/' + t.res[k].total; }).join(' · ') + '</p>';
  }
  function cartaoAndamento(t) {
    var ms = restanteMs(t), fim = t.inicio + t.duracaoMin * 60000;
    return '<div class="cartao prova-andamento" role="region" aria-label="Prova em andamento"><div><p class="sauda">Prova em andamento</p><h2>' + esc(t.nome) + '</h2>' +
      '<p class="pequeno muted">Começou às ' + App.hora(t.inicio) + ' · termina às ' + App.hora(fim) + ' (' + App.fmtMin(t.duracaoMin) + ')</p></div>' +
      '<div class="relogio-prova"><span id="provaRelogio" class="' + (ms < 0 ? 'estourou' : '') + '">' + relogio(ms) + '</span><span class="pequeno muted" id="provaRelogioRot">' + (ms < 0 ? 'além do tempo' : 'restantes') + '</span></div>' +
      '<div class="acoes-prova"><button class="bt pri" data-acao="prova-terminei" data-id="' + t.id + '">Terminei: corrigir</button><button class="bt sutil" data-acao="prova-cancelar" data-id="' + t.id + '">Cancelar a prova</button></div></div>';
  }

  /* relógio da prova: atualiza a tela e avisa quando o tempo acaba */
  setInterval(function () {
    if (!App.st) return;
    var t = emAndamento(); if (!t) return;
    var ms = restanteMs(t), el = document.getElementById('provaRelogio');
    if (el) { el.textContent = relogio(ms); el.classList.toggle('estourou', ms < 0); var r = document.getElementById('provaRelogioRot'); if (r) r.textContent = ms < 0 ? 'além do tempo' : 'restantes'; }
    if (ms <= 0 && !t.avisado) {
      t.avisado = true; App.salvar();
      App.tocar('estudo');
      App.toast('Acabou o tempo da prova. Termine a questão em que está e vá para a correção.', { rot: 'Corrigir', fn: function () { location.hash = '#/provas'; abrirCorrecao(t.id); } });
      try { if (window.Notification && Notification.permission === 'granted' && !document.hasFocus()) new Notification('Meu Plano UFU', { body: 'Acabou o tempo da prova.' }); } catch (e) { /* opcional */ }
    }
  }, 1000);

  A['prova-comecar'] = function (el) {
    var p = prova(el.getAttribute('data-id')); if (!p) return;
    if (emAndamento()) { App.toast('Já há uma prova em andamento.'); return; }
    App.modal({
      titulo: 'Começar: ' + p.nome,
      html: '<p>Deixe o caderno impresso ou aberto em outra janela e guarde o gabarito para o fim. Faça como no dia: sem consulta, sem pausa longa.</p>' +
        '<div class="campo"><label for="pDur">Tempo de prova (minutos)</label><input type="number" id="pDur" min="10" max="600" value="' + (p.duracaoMin || duracaoPadrao()) + '"></div>' +
        '<p class="pequeno muted">' + (p.duracaoMin ? 'Este é o tempo da prova original, com a redação.' : 'O tempo desta prova não está cadastrado: confira no caderno.') + ' O cronômetro de estudo (Animodoro) não é usado aqui.</p>',
      botoes: [{ rot: 'Cancelar' }, { rot: 'Começar agora', pri: true, acao: function (c) {
        var dur = Math.round(+c.querySelector('#pDur').value);
        if (!(dur >= 10 && dur <= 600)) { App.toast('Informe um tempo entre 10 e 600 minutos.'); return false; }
        App.desbloquearAudio();
        try { if (window.Notification && Notification.permission === 'default') Notification.requestPermission(); } catch (e) { /* opcional */ }
        st().provas.push({ id: App.id('pv'), prova: p.id, nome: p.nome, estado: 'fazendo', inicio: Date.now(), duracaoMin: dur, data: P.hoje() });
        App.salvar(true); App.render();
        App.toast('Boa prova! O tempo começou a contar.');
      } }]
    });
  };
  A['prova-terminei'] = function (el) { abrirCorrecao(el.getAttribute('data-id')); };
  A['prova-cancelar'] = function (el) {
    var id = el.getAttribute('data-id');
    App.confirmar('Cancelar a prova', 'O tempo para de contar e esta tentativa não entra no histórico.', 'Cancelar a prova', function () {
      st().provas = st().provas.filter(function (t) { return t.id !== id; }); App.salvar(true); App.render();
    });
  };
  A['prova-registrar'] = function (el) {
    var p = prova(el.getAttribute('data-id')); if (!p) return;
    var t = { id: App.id('pv'), prova: p.id, nome: p.nome, estado: 'nova', data: P.hoje() };
    abrirCorrecao(null, t);
  };

  /* correção: acertos por matéria. t existente (cronometrada) ou nova */
  function abrirCorrecao(id, nova) {
    var t = nova || st().provas.filter(function (x) { return x.id === id; })[0]; if (!t) return;
    var p = prova(t.prova) || { questoes: null };
    var usado = t.inicio ? Math.max(1, Math.round((Math.min(Date.now(), t.inicio + (t.duracaoMin + 180) * 60000) - t.inicio) / 60000)) : '';
    var discs = P.OBJETIVAS.slice();
    var linhas = discs.map(function (k) {
      var q = p.questoes ? (p.questoes[k] || 0) : '';
      if (p.questoes && !q) return '';
      return '<tr><td>' + App.chipDisc(k) + '</td><td class="num"><input type="number" min="0" max="99" class="in-curto" data-pq="' + k + '" value="' + q + '" aria-label="Questões de ' + esc(App.disc(k).nome) + '"></td>' +
        '<td class="num"><input type="number" min="0" max="99" class="in-curto" data-pa="' + k + '" aria-label="Acertos em ' + esc(App.disc(k).nome) + '"></td></tr>';
    }).join('');
    App.modal({
      titulo: 'Corrigir: ' + t.nome,
      sub: 'Confira pelo gabarito definitivo e informe os acertos de cada matéria.' + (p.questoes ? '' : ' Neste formato, informe também quantas questões havia de cada uma (deixe em branco as que não caíram).'),
      html: '<div class="linha-campos"><div class="campo"><label for="pData">Data</label><input type="date" id="pData" value="' + esc(t.data || P.hoje()) + '"></div>' +
        '<div class="campo"><label for="pTempo">Tempo usado (min)</label><input type="number" id="pTempo" min="0" max="900" value="' + usado + '"></div></div>' +
        '<table class="tsimples tabela-correcao"><thead><tr><th>Matéria</th><th class="num">Questões</th><th class="num">Acertos</th></tr></thead><tbody>' + linhas + '</tbody></table>' +
        '<p class="pequeno muted" id="pSoma" style="margin-top:8px"></p>',
      aoAbrir: function (c) {
        function soma() {
          var tt = 0, aa = 0;
          App.$$('[data-pq]', c).forEach(function (x) { var k = x.getAttribute('data-pq'), a = c.querySelector('[data-pa="' + k + '"]'); if (x.value !== '' && a.value !== '') { tt += +x.value; aa += +a.value; } });
          c.querySelector('#pSoma').textContent = tt ? 'Total: ' + aa + ' de ' + tt + ' (' + App.pct(aa, tt) + '%).' : '';
        }
        c.addEventListener('input', soma);
        var primeiro = c.querySelector('[data-pa]'); if (primeiro && p.questoes) setTimeout(function () { primeiro.focus(); }, 0);
      },
      botoes: [{ rot: 'Cancelar' }, { rot: 'Salvar correção', pri: true, acao: function (c) {
        var res = {}, erro = '';
        App.$$('[data-pq]', c).forEach(function (x) {
          var k = x.getAttribute('data-pq'), a = c.querySelector('[data-pa="' + k + '"]');
          if (x.value === '' && a.value === '') return;
          var q = Math.round(+x.value), ac = Math.round(+a.value);
          if (!(q > 0)) { erro = erro || 'Informe quantas questões de ' + App.disc(k).nome + ' havia.'; return; }
          if (a.value === '' || ac < 0 || ac > q) { erro = erro || 'Os acertos de ' + App.disc(k).nome + ' precisam estar entre 0 e ' + q + '.'; return; }
          res[k] = { total: q, acertos: ac };
        });
        if (erro) { App.toast(erro); return false; }
        if (!Object.keys(res).length) { App.toast('Informe os acertos de pelo menos uma matéria.'); return false; }
        var s = st();
        t.data = c.querySelector('#pData').value || P.hoje();
        t.tempoMin = Math.round(+c.querySelector('#pTempo').value) || null;
        t.res = res; t.estado = 'feita'; delete t.avisado;
        if (s.provas.indexOf(t) < 0) s.provas.push(t);
        // espelho no histórico de simulados: ajusta a distribuição como um simulado
        s.simulados = s.simulados.filter(function (x) { return x.tentativa !== t.id; });
        s.simulados.push({ id: App.id('sim'), data: t.data, tipo: 'prova', nome: t.nome, tentativa: t.id, disc: App.clonar(res), obs: '', registradoEm: Date.now() });
        App.salvar(true);
        if (location.hash !== '#/provas') location.hash = '#/provas'; else App.render();
        var x = total(res);
        App.toast('Correção salva: ' + x.a + ' de ' + x.t + ' (' + App.pct(x.a, x.t) + '%).', x.e ? { rot: 'Anotar os erros', fn: function () { abrirAnotar({ tentativa: t.id }); } } : null);
      } }]
    });
  }
  App.abrirCorrecaoProva = abrirCorrecao;

  A['prova-anotar'] = function (el) { abrirAnotar({ tentativa: el.getAttribute('data-id') }); };
  A['prova-excluir'] = function (el) {
    var id = el.getAttribute('data-id');
    App.confirmar('Excluir resultado', 'O resultado desta prova sai do histórico e dos simulados. Os erros já anotados continuam no caderno.', 'Excluir', function () {
      var s = st();
      s.provas = s.provas.filter(function (t) { return t.id !== id; });
      s.simulados = s.simulados.filter(function (x) { return x.tentativa !== id; });
      App.salvar(true); App.render();
    });
  };
  A['prova-extra'] = function () {
    App.modal({
      titulo: 'Acrescentar outra prova', sub: 'Uma prova anterior que não está na lista, ou um simulado no formato da UFU.',
      html: '<div class="campo"><label for="xNome">Nome</label><input type="text" id="xNome" maxlength="80" placeholder="Ex.: Vestibular UFU 2023-2"></div>' +
        '<div class="linha-campos"><div class="campo"><label for="xData">Data em que foi aplicada (opcional)</label><input type="date" id="xData"></div><div class="campo"><label for="xDur">Tempo de prova (min)</label><input type="number" id="xDur" min="10" max="600" value="' + duracaoPadrao() + '"></div></div>',
      botoes: [{ rot: 'Cancelar' }, { rot: 'Acrescentar', pri: true, acao: function (c) {
        var nome = c.querySelector('#xNome').value.trim();
        if (!nome) { App.toast('Escreva o nome da prova.'); return false; }
        st().provasExtras.push({ id: App.id('px'), edicao: U.EDICAO.id, nome: nome, data: c.querySelector('#xData').value || null, formato: 'Acrescentada por você: informe as questões de cada matéria na correção', duracaoMin: Math.round(+c.querySelector('#xDur').value) || duracaoPadrao(), questoes: null, extra: true });
        App.salvar(true); App.render();
      } }]
    });
  };
  A['prova-extra-excluir'] = function (el) {
    var id = el.getAttribute('data-id');
    App.confirmar('Excluir prova', 'A prova sai da lista. Os resultados já registrados continuam no histórico.', 'Excluir', function () {
      st().provasExtras = st().provasExtras.filter(function (p) { return p.id !== id; }); App.salvar(true); App.render();
    });
  };

  /* ===================== anotar ou editar um erro ==================== */
  function opcoesTop(disc, sel) {
    return '<option value="">(não sei ou não se aplica)</option>' + (P.todosTopicos(st()).porDisc[disc] || []).map(function (t) { return '<option value="' + esc(t.id) + '"' + (t.id === sel ? ' selected' : '') + '>' + esc(t.sub) + '</option>'; }).join('');
  }
  function opcoesMateria(sel, so) {
    return P.OBJETIVAS.filter(function (k) { return !so || so.indexOf(k) >= 0; })
      .map(function (k) { return '<option value="' + k + '"' + (k === sel ? ' selected' : '') + '>' + esc(App.disc(k).nome) + '</option>'; }).join('');
  }
  /* o: { tentativa } para erros de uma prova, { id } para editar, {} para avulso */
  function abrirAnotar(o) {
    o = o || {};
    var s = st(), e = o.id ? s.erros.filter(function (x) { return x.id === o.id; })[0] : null;
    var t = o.tentativa ? s.provas.filter(function (x) { return x.id === o.tentativa; })[0] : (e && e.origem && e.origem.tentativa ? s.provas.filter(function (x) { return x.id === e.origem.tentativa; })[0] : null);
    var so = null, disc = e ? e.disc : null;
    if (t && t.res && !e) {
      // matérias em que a pessoa errou; começa pela que tem mais erros ainda sem anotar
      so = Object.keys(t.res).filter(function (k) { return t.res[k].acertos < t.res[k].total; });
      var faltam = function (k) { return (t.res[k].total - t.res[k].acertos) - s.erros.filter(function (x) { return x.origem && x.origem.tentativa === t.id && x.disc === k; }).length; };
      disc = so.slice().sort(function (a, b) { return faltam(b) - faltam(a); })[0];
    }
    disc = disc || P.OBJETIVAS[0];
    var motivo = e ? e.motivo : '';
    function contador() {
      if (!t || !t.res) return '';
      var x = total(t.res);
      return 'Anotados desta prova: ' + anotadosDe(t.id) + ' de ' + x.e + ' erros. Não precisa anotar todos: escolha os que você sabe que pode acertar.';
    }
    var origemCampo = t ? '<p class="pequeno"><b>' + esc(t.nome) + '</b>, ' + App.dataCurta(t.data) + '</p>' :
      '<div class="campo"><label for="eFonte">De onde veio a questão</label><input type="text" id="eFonte" maxlength="80" placeholder="Ex.: lista de exercícios, livro, simulado do cursinho" value="' + esc(e && e.origem ? e.origem.fonte || '' : '') + '"></div>';
    var html = origemCampo +
      '<div class="linha-campos"><div class="campo"><label for="eDisc">Matéria</label><select id="eDisc">' + opcoesMateria(disc, so) + '</select></div>' +
      '<div class="campo"><label for="eNum">Nº da questão</label><input type="text" id="eNum" maxlength="10" class="in-curto" value="' + esc(e && e.origem ? e.origem.q || '' : '') + '"></div></div>' +
      '<div class="campo"><label for="eTop">Conteúdo (ajuda o planejador a revisar)</label><select id="eTop">' + opcoesTop(disc, e ? e.top : '') + '</select></div>' +
      '<fieldset class="motivos"><legend>Por que errou?</legend><div class="chips">' + MOTIVOS.map(function (m) { return '<label class="check"><input type="radio" name="eMot" value="' + m[0] + '"' + (m[0] === motivo ? ' checked' : '') + '> ' + m[1] + '</label>'; }).join('') + '</div></fieldset>' +
      '<div class="campo"><label for="ePerg">O que a questão pedia</label><textarea id="ePerg" rows="2" maxlength="600" placeholder="Ex.: velocidade média de um carro que fez metade do trajeto a 60 e metade a 90 km/h">' + esc(e ? e.pergunta || '' : '') + '</textarea></div>' +
      '<div class="campo"><label for="eLicao">Como resolver e o que não esquecer</label><textarea id="eLicao" rows="3" maxlength="1200" placeholder="Ex.: média harmônica, não aritmética: 2·60·90/(60+90) = 72 km/h">' + esc(e ? e.licao || '' : '') + '</textarea></div>' +
      '<p class="pequeno muted" id="eCont">' + contador() + '</p>';
    function ler(c) {
      var perg = c.querySelector('#ePerg').value.trim(), lic = c.querySelector('#eLicao').value.trim();
      if (!perg && !lic) { App.toast('Escreva o que a questão pedia ou como resolver. Sem isso, a revisão não tem o que mostrar.'); return null; }
      var mot = c.querySelector('input[name="eMot"]:checked');
      return {
        disc: c.querySelector('#eDisc').value, top: c.querySelector('#eTop').value, motivo: mot ? mot.value : '',
        pergunta: perg, licao: lic,
        origem: t ? { tentativa: t.id, nome: t.nome, q: c.querySelector('#eNum').value.trim() } : { fonte: c.querySelector('#eFonte').value.trim(), q: c.querySelector('#eNum').value.trim() }
      };
    }
    function salvar(c) {
      var d = ler(c); if (!d) return false;
      if (e) { Object.keys(d).forEach(function (k) { e[k] = d[k]; }); }
      else P.anotarErro(st(), d, P.hoje());
      App.salvar(true);
      return true;
    }
    var botoes = [{ rot: 'Fechar' }];
    if (!e) botoes.push({ rot: 'Salvar e anotar outro', acao: function (c) {
      if (!salvar(c)) return false;
      ['#ePerg', '#eLicao', '#eNum'].forEach(function (q) { c.querySelector(q).value = ''; });
      App.$$('input[name="eMot"]', c).forEach(function (x) { x.checked = false; });
      c.querySelector('#eTop').value = '';
      c.querySelector('#eCont').textContent = contador();
      App.toast('Erro anotado. Volta para você amanhã.');
      c.querySelector('#eNum').focus();
      App.render();
      return false;
    } });
    botoes.push({ rot: 'Salvar', pri: true, acao: function (c) {
      if (!salvar(c)) return false;
      App.render(); App.toast(e ? 'Anotação atualizada.' : 'Erro anotado. Volta para você amanhã.');
    } });
    App.modal({
      titulo: e ? 'Editar anotação' : 'Anotar erro', sub: e ? '' : 'Volta para você refazer amanhã, depois em 3, 7 e 21 dias.', html: html, botoes: botoes,
      aoAbrir: function (c) {
        c.querySelector('#eDisc').addEventListener('change', function (ev) { c.querySelector('#eTop').innerHTML = opcoesTop(ev.target.value); });
      }
    });
  }
  App.abrirAnotarErro = abrirAnotar;

  /* ========================= tela: caderno =========================== */
  V.erros = function () {
    var s = st(), hoje = P.hoje(), fila = P.errosParaRever(s, hoje);
    var ativos = s.erros.filter(function (e) { return !e.resolvido; }), resolvidos = s.erros.filter(function (e) { return e.resolvido; });
    var h = '<header class="cabeca"><div><p class="sauda">Aprender com o que errou</p><h1>Caderno de erros</h1></div>' +
      '<div class="cabeca-acoes"><button class="bt p" data-acao="erro-novo">Anotar erro</button></div></header>';
    h += '<div class="grade g2"><div class="cartao"><h2>Para refazer hoje</h2>' +
      (fila.length ? '<p class="numero-grande">' + fila.length + '</p><p>' + (fila.length === 1 ? 'erro esperando' : 'erros esperando') + ' para você tentar de novo. Leva poucos minutos.</p><button class="bt pri" data-acao="revisar-erros">Refazer agora</button>'
        : '<div class="vazio">' + I.estrela + '<p>' + (ativos.length ? 'Nada para hoje. O próximo volta em ' + P.br(ativos.map(function (e) { return e.prox; }).sort()[0]) + '.' : 'O caderno está vazio. Anote os erros das provas e das listas: é onde estão os pontos mais fáceis de recuperar.') + '</p></div>') +
      '<p class="pequeno muted" style="margin-top:12px">Cada erro volta depois de 1, 3, 7 e 21 dias. Na revisão você tenta de novo antes de ver o que anotou. Acertou as quatro vezes: vai para Resolvidos. Errou: volta amanhã, e o conteúdo entra na revisão do planejador.</p></div>';
    var mot = {}; MOTIVOS.forEach(function (m) { mot[m[0]] = 0; });
    s.erros.forEach(function (e) { if (mot[e.motivo] != null) mot[e.motivo]++; });
    var porDisc = {}; ativos.forEach(function (e) { porDisc[e.disc] = (porDisc[e.disc] || 0) + 1; });
    h += '<div class="cartao"><h2>Por que você erra</h2>' + (s.erros.length ? (MOTIVOS.some(function (m) { return mot[m[0]]; }) ? App.grafBarrasH(MOTIVOS.filter(function (m) { return mot[m[0]]; }).map(function (m) { return { rot: m[1], v: mot[m[0]], rotulo: mot[m[0]] }; })) : '<p class="muted pequeno">Marque o motivo ao anotar para ver o padrão dos seus erros.</p>') : '<p class="muted">Ainda sem anotações.</p>') +
      (Object.keys(porDisc).length ? '<h3 style="margin:16px 0 8px">Erros ativos por matéria</h3>' + App.grafBarrasH(Object.keys(porDisc).sort(function (a, b) { return porDisc[b] - porDisc[a]; }).map(function (k) { return { rot: App.disc(k).nome, v: porDisc[k], rotulo: porDisc[k], cor: App.disc(k).cor }; })) : '') +
      '<p class="pequeno muted" style="margin-top:10px">' + ativos.length + (ativos.length === 1 ? ' ativo · ' : ' ativos · ') + resolvidos.length + (resolvidos.length === 1 ? ' resolvido' : ' resolvidos') + '</p></div></div>';

    // lista
    var filtro = S.errFiltro || 'ativos', fd = S.errDisc || '';
    var lista = s.erros.filter(function (e) {
      if (fd && e.disc !== fd) return false;
      return filtro === 'hoje' ? (!e.resolvido && e.prox <= hoje) : filtro === 'ativos' ? !e.resolvido : filtro === 'resolvidos' ? !!e.resolvido : true;
    }).sort(function (a, b) { return a.criado < b.criado ? 1 : a.criado > b.criado ? -1 : 0; });
    h += '<div class="cartao secao"><div class="cartao-titulo"><h2>Anotações</h2><div class="filtros-erros"><div class="segmentos" role="group" aria-label="Situação">' +
      [['hoje', 'Para hoje'], ['ativos', 'Ativos'], ['resolvidos', 'Resolvidos'], ['todos', 'Todos']].map(function (f) { return '<button type="button" data-acao="err-filtro" data-v="' + f[0] + '" aria-pressed="' + (filtro === f[0]) + '">' + f[1] + '</button>'; }).join('') +
      '</div><select data-campo="err-disc" aria-label="Matéria"><option value="">Todas as matérias</option>' + P.OBJETIVAS.map(function (k) { return '<option value="' + k + '"' + (k === fd ? ' selected' : '') + '>' + esc(App.disc(k).nome) + '</option>'; }).join('') + '</select></div></div>';
    h += lista.length ? '<div class="lista-erros">' + lista.map(cartaoErro).join('') + '</div>' : '<p class="muted">Nenhuma anotação neste filtro.</p>';
    return h + '</div>';
  };
  function origemTexto(e) {
    var o = e.origem || {};
    var nome = o.nome || o.fonte || '';
    return (nome ? nome : '') + (o.q ? (nome ? ' · ' : '') + 'questão ' + o.q : '');
  }
  function bolinhas(e) {
    var n = P.INTERVALOS_ERRO.length, f = e.resolvido ? n : e.fase;
    return '<span class="bolinhas" aria-label="' + f + ' de ' + n + ' acertos seguidos" data-dica="' + f + ' de ' + n + ' acertos seguidos">' + Array.apply(null, Array(n)).map(function (_, i) { return '<i class="' + (i < f ? 'on' : '') + '"></i>'; }).join('') + '</span>';
  }
  function cartaoErro(e) {
    var t = e.top && App.top(e.top), hoje = P.hoje();
    var quando = e.resolvido ? 'Resolvido em ' + App.dataCurta(e.resolvido) : e.prox <= hoje ? '<b>Para refazer hoje</b>' : 'Volta em ' + App.dataCurta(e.prox);
    return '<article class="erro-cartao' + (e.resolvido ? ' resolvido' : '') + '"><div class="erro-topo">' + App.chipDisc(e.disc) + (t ? '<span class="pequeno">' + esc(t.sub) + '</span>' : '') +
      (e.motivo ? '<span class="tag cinza">' + esc(nomeMotivo(e.motivo)) + '</span>' : '') + '</div>' +
      (origemTexto(e) ? '<div class="pequeno muted">' + esc(origemTexto(e)) + '</div>' : '') +
      (e.pergunta ? '<p class="erro-perg">' + esc(e.pergunta) + '</p>' : '') +
      (e.licao ? '<details class="erro-licao"><summary>Ver como resolver</summary><p>' + esc(e.licao) + '</p></details>' : '') +
      '<div class="erro-pe"><span class="pequeno">' + quando + '</span>' + bolinhas(e) + '<span class="acoes-prova">' + (App.botaoVirarCartao ? App.botaoVirarCartao(e) : '') + '<button class="bt p" data-acao="erro-editar" data-id="' + e.id + '">Editar</button><button class="bt p sutil" data-acao="erro-excluir" data-id="' + e.id + '">Excluir</button></span></div></article>';
  }
  A['erro-novo'] = function () { abrirAnotar({}); };
  A['erro-editar'] = function (el) { abrirAnotar({ id: el.getAttribute('data-id') }); };
  A['erro-excluir'] = function (el) {
    var id = el.getAttribute('data-id');
    App.confirmar('Excluir anotação', 'Esta anotação sai do caderno.', 'Excluir', function () { st().erros = st().erros.filter(function (e) { return e.id !== id; }); App.salvar(true); App.render(); });
  };
  A['err-filtro'] = function (el) { S.errFiltro = el.getAttribute('data-v'); App.render(); };
  C['err-disc'] = function (el) { S.errDisc = el.value; App.render(); };

  /* ============================ revisão ============================== */
  A['revisar-erros'] = function () {
    var fila = P.errosParaRever(st(), P.hoje()).map(function (e) { return e.id; });
    if (!fila.length) { App.toast('Nada para refazer hoje.'); return; }
    var i = 0, acertos = 0, feitos = 0;
    App.modal({
      titulo: 'Refazer erros', html: '<div id="revCorpo"></div>', botoes: [{ rot: 'Fechar' }],
      aoAbrir: function (c) {
        var corpo = c.querySelector('#revCorpo');
        function mostrar() {
          if (i >= fila.length) {
            corpo.innerHTML = '<div class="vazio">' + I.estrela + '<p><b>Pronto!</b> Você refez ' + feitos + (feitos === 1 ? ' erro' : ' erros') + ' e acertou ' + acertos + '.</p>' + (feitos - acertos ? '<p class="pequeno">Os que errou voltam amanhã, e o conteúdo deles entra na revisão.</p>' : '') +
              (P.cartoesParaRever && P.cartoesParaRever(st(), P.hoje()).length ? '<p><button class="bt pri" data-r="cartoes">Revisar ' + P.cartoesParaRever(st(), P.hoje()).length + ' cartões de memória</button></p>' : '') + '</div>';
            App.salvar(true); App.render();
            return;
          }
          var e = st().erros.filter(function (x) { return x.id === fila[i]; })[0];
          if (!e) { i++; mostrar(); return; }
          var t = e.top && App.top(e.top);
          corpo.innerHTML = '<p class="pequeno muted">' + (i + 1) + ' de ' + fila.length + '</p>' +
            '<div class="erro-topo">' + App.chipDisc(e.disc) + (t ? '<span class="pequeno">' + esc(t.sub) + '</span>' : '') + '</div>' +
            (origemTexto(e) ? '<p class="pequeno muted">' + esc(origemTexto(e)) + '</p>' : '') +
            '<p class="erro-perg">' + (e.pergunta ? esc(e.pergunta) : 'Abra a questão no caderno da prova e resolva de novo.') + '</p>' +
            '<p class="pequeno muted">Resolva no papel antes de ver a sua anotação.</p>' +
            '<div id="revResp" hidden>' + (e.licao ? '<div class="recado"><p>' + esc(e.licao) + '</p></div>' : '<p class="muted">Sem anotação de como resolver.</p>') + '<p style="margin-top:10px">Você acertou desta vez?</p></div>' +
            '<div class="acoes-prova" id="revBotoes"><button class="bt pri" data-r="ver">Mostrar minha anotação</button></div>';
          corpo.querySelector('[data-r="ver"]').focus();
        }
        corpo.addEventListener('click', function (ev) {
          var b = ev.target.closest('[data-r]'); if (!b) return;
          var r = b.getAttribute('data-r');
          if (r === 'cartoes') { var m = c.closest('.fundo-modal'); if (m) m.parentNode.removeChild(m); A['revisar-cartoes'](); return; }
          if (r === 'ver') {
            corpo.querySelector('#revResp').hidden = false;
            corpo.querySelector('#revBotoes').innerHTML = '<button class="bt" data-r="errei">Errei de novo</button><button class="bt pri" data-r="acertei">Acertei</button>';
            corpo.querySelector('[data-r="acertei"]').focus();
            return;
          }
          P.revisarErro(st(), fila[i], r === 'acertei', P.hoje());
          feitos++; if (r === 'acertei') acertos++;
          App.salvar(true);
          i++; mostrar();
        });
        mostrar();
      }
    });
  };

  /* aviso para Início e Hoje */
  App.avisoCaderno = function () {
    var h = '', t = emAndamento();
    if (t) h += '<div class="aviso rosa"><span><b>Prova em andamento:</b> ' + esc(t.nome) + '.</span><a class="bt p" href="#/provas">Ver o tempo</a></div>';
    var junto = App.avisoRevisaoDoDia ? App.avisoRevisaoDoDia() : null;
    if (junto) return h + junto;
    var n = P.errosParaRever(st(), P.hoje()).length;
    if (n) h += '<div class="aviso rosa"><span>' + n + (n === 1 ? ' erro do caderno para refazer hoje.' : ' erros do caderno para refazer hoje.') + ' Leva poucos minutos.</span><button class="bt p" data-acao="revisar-erros">Refazer agora</button></div>';
    return h;
  };
})();
