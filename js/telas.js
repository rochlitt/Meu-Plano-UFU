/* =====================================================================
   Meu Plano UFU — telas (parte 1): painel, cronograma de hoje, semana
   ===================================================================== */
(function () {
  'use strict';
  var App = window.App, P = App.P, U = App.U, esc = App.esc, I = App.icones;
  var V = App.telas = {};
  var A = App.acoes = {};
  var C = App.campos = {};
  var S = App.ui = { hojeData: null, semAba: 'semana', semOff: 0, proj: null, contDisc: 'todas', contNivel: '', contPrio: '', contBusca: '', abertos: {}, desAba: 'questoes', facVer: 'abertas' };
  var st = function () { return App.st; };

  /* ------------------------------ auxiliares ------------------------- */
  App.opcoesDisc = function (sel, o) {
    o = o || {};
    return U.DISCIPLINAS.filter(function (d) {
      if (d.interno && !o.interno) return false;
      if (d.id === 'fac' && !o.fac) return false;
      if (d.id === 'red' && o.semRed) return false;
      return true;
    }).map(function (d) { return '<option value="' + d.id + '"' + (d.id === sel ? ' selected' : '') + '>' + esc(d.nome) + '</option>'; }).join('');
  };
  App.nivelBotoes = function (id, n) {
    var h = '<span class="nivel" data-top="' + esc(id) + '">';
    for (var i = 1; i <= 4; i++) h += '<button type="button" data-acao="nivel" data-n="' + i + '" class="' + (n === i ? 'on' + i : '') + '" data-dica="' + esc(i + ' · ' + U.NIVEIS[i - 1].nome) + '" aria-label="Nível ' + i + ': ' + esc(U.NIVEIS[i - 1].nome) + '" aria-pressed="' + (n === i) + '">' + i + '</button>';
    return h + '</span>';
  };
  App.top = function (id) { return P.todosTopicos(st()).mapa[id]; };
  function rotuloTipo(t) { return P.ROTULOS[t] || t; }
  function saudacao() { var h = new Date().getHours(); return h < 12 ? 'Bom dia' : h < 18 ? 'Boa tarde' : 'Boa noite'; }
  function diasParaProva() { return P.diff(P.hoje(), st().config.dataProva); }
  App.estadoTexto = function (s) { return { feito: 'Concluída', pulado: 'Não consegui', perdido: 'Ficou pendente', pendente: '' }[s] || ''; };
  function itensEstudo(p) { return (p ? p.itens : []).filter(function (it) { return !it.opcional; }); }
  App.clonar = function (o) { return JSON.parse(JSON.stringify(o)); };
  App.projecao = function () {
    if (!S.proj || S.proj.dia !== P.hoje()) { S.proj = P.projetar(st()); S.proj.dia = P.hoje(); }
    return S.proj;
  };
  /* prévia de um dia futuro: vem da projeção, que simula sua evolução até lá */
  function planoPreview(d) {
    var pr = App.projecao();
    if (pr.planos[d]) {
      var pl = App.clonar(pr.planos[d]);
      if (P.faculdadeAtiva(st(), d) && P.diaDeEstudo(st(), d) && !pl.itens.some(function (it) { return it.disc === 'fac'; })) {
        var m = P.planejarManha(st(), d);
        m.itens.forEach(function (it, i) { it.id = 'prev' + i; it.status = 'pendente'; it.iniH = P.hm(it.ini); it.fimH = P.hm(it.fim); });
        pl.itens = m.itens.concat(pl.itens);
      }
      return pl;
    }
    return P.gerarDia(App.clonar(st()), d);
  }
  App.planoPreview = planoPreview;

  /* ------------------------------ timer (cartão) --------------------- */
  App.htmlTimer = function () {
    var t = App.timer.estado(), c = st().config, item = '';
    if (t.item) {
      var it = P.acharItem(st(), t.itemData || P.hoje(), t.item);
      if (it) item = '<div class="timer-item">Atividade: <b>' + esc(it.titulo) + '</b> <button class="bt sutil p" data-acao="timer-desvincular">desvincular</button></div>';
    }
    return '<div class="cartao cartao-timer" id="cartaoTimer"><h2>Animodoro</h2>' +
      '<p class="pequeno muted" style="margin:2px 0 0">' + c.estudoMin + ' min de estudo, ' + c.pausaMin + ' min de pausa</p>' +
      '<div class="flor"><div id="tFlor"></div><div class="centro"><div class="tempo" id="tTempo">00:00</div><div class="modo" id="tModo"></div></div></div>' + item +
      '<div class="timer-sel"><label class="sr" for="tDisc">Disciplina</label><select id="tDisc" data-campo="timer-disc">' + App.opcoesDisc(t.disc, { fac: true, interno: true }) + '</select></div>' +
      '<div class="timer-bts" id="tBotoes" data-e="">' + App.botoesTimer() + '</div>' +
      '<div class="timer-info" id="tInfo"></div></div>';
  };
  App.aoDesenharTimer = function () {
    var el = App.$('#tInfo');
    if (el) el.textContent = 'Hoje: ' + App.fmtMin(App.minutosDia(P.hoje())) + ' de estudo · ' + App.ciclosDia(P.hoje()) + (App.ciclosDia(P.hoje()) === 1 ? ' ciclo concluído' : ' ciclos concluídos');
    var m = App.$('#mHoje');
    if (m) m.textContent = App.fmtMin(App.minutosDia(P.hoje(), App.ehVestibular));
  };
  A['timer-iniciar'] = function () { App.timer.iniciar(); };
  A['timer-pausar'] = function () { App.timer.pausar(); };
  A['timer-continuar'] = function () { App.fecharAlerta(); App.timer.continuar(); };
  A['timer-reiniciar'] = function () { App.timer.reiniciar(); };
  A['timer-pular'] = function () { App.timer.pular(); };
  A['timer-encerrar'] = function () { App.timer.encerrar(); };
  A['timer-desvincular'] = function () { var t = App.timer.estado(); App.timer.definir(t.disc, '', '', ''); App.render(); };
  A['fechar-alerta'] = function () { App.fecharAlerta(); };
  A['ir-timer'] = function () { location.hash = '#/inicio'; };
  C['timer-disc'] = function (el) { App.timer.definir(el.value, '', '', ''); };
  A['concluir-do-timer'] = function () {
    App.fecharAlerta();
    var t = App.timer.estado();
    if (t.item) App.abrirConclusao(t.itemData || P.hoje(), t.item);
  };

  /* =============================== PAINEL ============================ */
  V.inicio = function () {
    var s = st(), d = P.hoje(), plano = P.garantirPlano(s, d);
    var dl = diasParaProva(), c = s.config;
    var h = '<header class="cabeca"><div><p class="sauda">' + saudacao() + (c.nome ? ', ' + esc(c.nome) : '') + ' ' + App.simboloTema() + '</p><h1>' + esc(App.dataLonga(d)) + '</h1></div>' +
      '<div class="contagem"><div class="num">' + Math.max(0, dl) + '</div><div class="rot">' + (dl === 1 ? 'dia' : 'dias') + ' para a prova, ' + App.dataCurta(c.dataProva) + '</div></div></header>';
    h += avisosPainel();
    // timer + agora
    h += '<div class="grade g-inicio">' + App.htmlTimer() + '<div class="cartao cartao-agora">' + blocoAgora(plano) + '</div></div>';
    // métricas
    var ws = P.inicioSemana(d), metaSem = 0;
    for (var i = 0; i < 7; i++) { var dx = P.addDays(ws, i); if (dx >= s.inicio && P.diaDeEstudo(s, dx)) metaSem += c.metaDiariaMin; }
    var minHoje = App.minutosDia(d, App.ehVestibular), minSem = App.minutosSemana(ws, App.ehVestibular);
    var ap = aproveitamentoGeral(7);
    var facHoje = App.minutosDia(d, function (x) { return x.disc === 'fac'; });
    h += '<div class="metricas secao">' +
      '<div><div class="r">Estudo UFU hoje</div><div class="v" id="mHoje">' + App.fmtMin(minHoje) + '</div><div class="r">meta ' + App.fmtMin(c.metaDiariaMin) + (facHoje ? ' · faculdade ' + App.fmtMin(facHoje) : '') + '</div><div class="barra"><span style="width:' + Math.min(100, App.pct(minHoje, c.metaDiariaMin)) + '%"></span></div></div>' +
      '<div><div class="r">Ciclos concluídos hoje</div><div class="v">' + App.ciclosDia(d) + '</div><div class="r">cada ciclo = ' + c.estudoMin + ' min de estudo</div></div>' +
      '<div><div class="r">Esta semana</div><div class="v">' + App.fmtMin(minSem) + '</div><div class="r">' + (metaSem ? 'de ' + App.fmtMin(metaSem) + ' planejadas' : 'sem estudo programado nesta semana') + '</div><div class="barra"><span style="width:' + Math.min(100, App.pct(minSem, metaSem || 1)) + '%"></span></div></div>' +
      '<div><div class="r">Acertos nos últimos 7 dias</div><div class="v">' + (ap.total ? App.pct(ap.acertos, ap.total) + '%' : '—') + '</div><div class="r">' + (ap.total ? ap.acertos + ' de ' + ap.total + ' questões' : 'registre questões no fechamento do dia') + '</div></div>' +
      '</div>';
    // semana + pendências
    var dados = [];
    for (i = 0; i < 7; i++) {
      var dd = P.addDays(ws, i), m = Math.round(App.minutosDia(dd, App.ehVestibular));
      dados.push({ rot: P.DIAS[P.dow(dd)].slice(0, 3), v: m, dica: App.dataLonga(dd) + ': ' + App.fmtMin(m) + ' de estudo para a UFU', rotulo: dd === d ? App.fmtMin(m) : null, destaque: dd <= d });
    }
    h += '<div class="grade g2 secao"><div class="cartao"><div class="cartao-titulo"><h2>Estudo da semana</h2><a href="#/desempenho" data-acao="aba-tempo" class="pequeno">Ver histórico</a></div>' +
      App.grafColunas(dados, { titulo: 'Minutos de estudo para a UFU por dia', meta: c.metaDiariaMin, fmtMeta: App.fmtMin, fmtEixo: App.fmtEixoMin }) + '</div>' +
      '<div class="cartao"><div class="cartao-titulo"><h2>Faculdade: próximos prazos</h2><a href="#/faculdade" class="pequeno">Ver todas</a></div>' + listaPendencias(4, true) + '</div></div>';
    // níveis + recado
    h += '<div class="grade g2 secao"><div class="cartao"><div class="cartao-titulo"><h2>Evolução dos níveis</h2><a href="#/conteudos" class="pequeno">Abrir tabela</a></div>' + graficoNiveis() + '</div>' +
      '<div class="cartao"><h2>Recado do planejador</h2>' + recadoPlanejador(plano) + '<h3 style="margin:16px 0 6px">Últimas sessões</h3>' + ultimasSessoes(3) + '</div></div>';
    return h;
  };
  // dias sem cópia dos dados (só a partir de 7, e só quando já há o que perder)
  App.diasSemBackup = function () {
    var s = st();
    if (s.segmentos.length + s.questoes.length <= 3) return null;
    if (!s.ultimoBackup) return Infinity;
    var d = P.diff(s.ultimoBackup, P.hoje());
    return d >= 7 ? d : null;
  };
  function avisosPainel() {
    var s = st(), h = '';
    if (App.semArmazenamento) h += '<div class="aviso">O navegador bloqueou o armazenamento local. Seus dados não serão salvos. Abra o app pelo atalho "Meu Plano UFU".</div>';
    if (App.backupAuto) h += '<div id="avisoBackupAuto">' + App.backupAuto.htmlAviso(App.diasSemBackup()) + '</div>';
    if (App.avisoCaderno) h += App.avisoCaderno();
    var diagReg = s.simulados.some(function (x) { return x.tipo === 'diagnostico' && x.completo; });
    var diag = P.diagnosticoPendente(s, P.hoje());
    if (!diagReg && diag == null && !s.diagDispensado && P.diff(s.inicio, P.hoje()) <= 30) h += '<div class="aviso rosa"><span>O simulado diagnóstico ainda não foi registrado. Ele ajusta a distribuição das matérias ao seu nível real.</span><span><button class="bt p" data-acao="agendar-diag">Agendar para amanhã</button> <button class="bt p sutil" data-acao="dispensar-diag">Dispensar</button></span></div>';
    return h;
  }
  A['agendar-diag'] = function () {
    var s = st(), d = P.addDays(P.hoje(), 1);
    while (!P.diaDeEstudo(s, d)) d = P.addDays(d, 1);
    s.diagAgendado = d;
    // garante que as falhas antigas não bloqueiem
    App.salvar(); App.toast('Diagnóstico agendado para ' + App.dataLonga(d) + '.'); App.render();
  };
  A['dispensar-diag'] = function () { st().diagDispensado = true; App.salvar(); App.render(); };
  function blocoAgora(plano) {
    var d = P.hoje(), agora = App.agoraMin(), its = itensEstudo(plano);
    var feitos = its.filter(function (it) { return it.status === 'feito'; }).length;
    var h = '<div class="cartao-titulo"><h2>Cronograma de hoje</h2><a href="#/hoje" class="pequeno">Ver o dia completo</a></div>';
    if (plano.tipoDia === 'livre') return h + '<div class="vazio">' + I.estrela + '<p><b>Dia livre.</b> Descansar também faz parte do plano.</p>' + (plano.itens.length ? '<p class="pequeno">Há uma leitura opcional da obra, se der vontade.</p>' : '') + '<a class="bt" href="#/hoje">Ver o dia</a></div>';
    h += '<div class="progresso-dia"><span class="pequeno"><b>' + feitos + ' de ' + its.length + '</b> atividades concluídas</span><div class="barra"><span style="width:' + App.pct(feitos, its.length || 1) + '%"></span></div></div>';
    var prox = plano.itens.filter(function (it) { return it.status === 'pendente' && it.fim > agora; }).slice(0, 5);
    if (!prox.length) {
      var pend = plano.itens.filter(function (it) { return it.status === 'pendente' && !it.opcional; }).length;
      return h + '<div class="vazio">' + I.estrela + '<p>' + (pend ? 'Ainda há ' + pend + ' atividade(s) sem marcar. Conclua ou marque "não consegui" para o plano de amanhã se ajustar.' : 'Tudo certo por hoje. Bom descanso!') + '</p><a class="bt" href="#/hoje">Abrir o cronograma</a></div>';
    }
    // a atividade de agora (ou a próxima) em destaque; as seguintes, numa lista curta
    var focoId = App.contextoDoDia(plano, 'hoje').foco, foco = prox.filter(function (it) { return it.id === focoId; })[0] || prox[0];
    var tipoTag = function (it) { return rotuloTipo(it.tipo) !== App.disc(it.disc).nome ? ' <span class="tag">' + esc(rotuloTipo(it.tipo)) + '</span>' : ''; };
    var ag = foco.ini <= agora;
    h += '<div class="agora-destaque"><div class="rotulo-foco">' + (ag ? 'Agora · até ' + foco.fimH : 'Próxima, às ' + foco.iniH) + '</div>' +
      '<div class="tt">' + esc(foco.titulo) + '</div><div class="meta">' + App.chipDisc(foco.disc) + tipoTag(foco) + (foco.min ? ' <span class="pequeno muted">' + App.fmtMin(foco.min) + '</span>' : '') + '</div>' +
      '<div class="acoes">' + (podeCronometrar(foco) ? '<button class="bt pri" data-acao="iniciar-item" data-d="' + d + '" data-id="' + foco.id + '">' + I.play + ' Iniciar</button>' : '') +
      '<button class="bt' + (podeCronometrar(foco) ? '' : ' pri') + '" data-acao="concluir" data-d="' + d + '" data-id="' + foco.id + '">' + I.check + ' Concluir</button></div></div>';
    var depois = prox.filter(function (it) { return it !== foco; }).slice(0, 3);
    if (depois.length) {
      h += '<h3 class="depois-titulo">Depois</h3><ul class="lista-agora">';
      depois.forEach(function (it) {
        h += '<li><span class="h">' + it.iniH + '–' + it.fimH + '</span><span><span class="tt">' + esc(it.titulo) + '</span><br>' + App.chipDisc(it.disc) + tipoTag(it) + '</span></li>';
      });
      h += '</ul>';
    }
    var passaram = plano.itens.filter(function (it) { return it.status === 'pendente' && !it.opcional && it.fim <= agora; }).length;
    if (passaram) h += '<p class="pequeno passaram"><a href="#/hoje">' + passaram + (passaram === 1 ? ' atividade passou do horário' : ' atividades passaram do horário') + ' sem marcar</a>: conclua ou marque "Não consegui".</p>';
    return h;
  }
  function podeCronometrar(it) { return it.tipo !== 'fechamento' && it.tipo !== 'descanso' && it.tipo !== 'simulado'; }
  function aproveitamentoGeral(dias) {
    var lim = P.addDays(P.hoje(), -dias), t = 0, a = 0;
    st().questoes.forEach(function (q) { if (q.data > lim) { t += +q.total; a += +q.acertos; } });
    return { total: t, acertos: a };
  }
  function graficoNiveis() {
    var tops = P.todosTopicos(st());
    var linhas = P.OBJETIVAS.map(function (k) {
      var cont = [0, 0, 0, 0, 0];
      (tops.porDisc[k] || []).forEach(function (t) { cont[P.nivel(st(), t.id)]++; });
      return { rot: App.disc(k).nome, cont: cont };
    });
    return App.grafNiveis(linhas);
  }
  function recadoPlanejador(plano) {
    var notas = (plano && plano.notas || []).slice(0, 5);
    if (!notas.length && st().diario[0]) notas = st().diario[0].msgs.slice(0, 4);
    if (!notas.length) return '<p class="muted">Sem mudanças hoje: o plano segue a distribuição da semana.</p>';
    return '<div class="recado"><ul>' + notas.map(function (n) { return '<li>' + esc(n) + '</li>'; }).join('') + '</ul></div><p class="pequeno" style="margin-top:8px"><a href="#/semana" data-acao="aba-decisoes">Histórico de decisões do planejador</a></p>';
  }
  function sessoes() {
    var porSes = {};
    st().segmentos.forEach(function (sg) {
      var k = sg.sessao || sg.id;
      var x = porSes[k] = porSes[k] || { id: k, data: sg.data, ini: sg.ini, fim: sg.fim, min: 0, ciclos: 0, discs: {}, segs: [] };
      x.min += sg.min; if (sg.ciclo) x.ciclos++; x.discs[sg.disc] = (x.discs[sg.disc] || 0) + sg.min;
      x.ini = Math.min(x.ini, sg.ini); x.fim = Math.max(x.fim, sg.fim); x.segs.push(sg);
    });
    return Object.keys(porSes).map(function (k) { return porSes[k]; }).sort(function (a, b) { return b.ini - a.ini; });
  }
  App.sessoes = sessoes;
  function hora(ms) { var d = new Date(ms); return (d.getHours() < 10 ? '0' : '') + d.getHours() + ':' + (d.getMinutes() < 10 ? '0' : '') + d.getMinutes(); }
  App.hora = hora;
  function ultimasSessoes(n) {
    var ss = sessoes().slice(0, n);
    if (!ss.length) return '<p class="muted pequeno">Nenhuma sessão ainda. Escolha a disciplina e toque em "Iniciar estudo".</p>';
    return '<table class="tsimples"><tbody>' + ss.map(function (x) {
      return '<tr><td>' + App.dataCurta(x.data) + ' ' + hora(x.ini) + '</td><td>' + Object.keys(x.discs).map(function (k) { return App.chipDisc(k); }).join(' ') + '</td><td class="num">' + App.fmtMin(x.min) + '</td><td class="num">' + x.ciclos + ' ciclo' + (x.ciclos === 1 ? '' : 's') + '</td></tr>';
    }).join('') + '</tbody></table>';
  }
  function listaPendencias(n, compacta) {
    var abertas = st().pendencias.filter(function (p) { return !p.feita; }).sort(function (a, b) { return a.data < b.data ? -1 : 1; });
    if (!abertas.length) return '<div class="vazio">' + I.estrela + '<p>Nenhuma pendência cadastrada.</p><a class="bt p" href="#/faculdade">Cadastrar trabalho ou prova</a></div>';
    return '<div>' + abertas.slice(0, n).map(function (p) { return App.linhaPendencia(p, compacta); }).join('') + '</div>';
  }
  App.linhaPendencia = function (p, compacta) {
    var dl = P.diff(P.hoje(), p.data), cls = p.feita ? 'feita' : dl < 0 ? 'atrasada' : dl <= 2 ? 'urgente' : '';
    var quando = p.feita ? 'concluída' : dl < 0 ? 'atrasada há ' + (-dl) + ' dia(s)' : dl === 0 ? 'hoje' : dl === 1 ? 'amanhã' : 'em ' + dl + ' dias';
    var total = Math.round((+p.horas || P.horasPadrao(p.tipo)) * 60), feito = Math.min(total, p.feitoMin || 0);
    var h = '<div class="pend ' + cls + '"><div class="faixa"></div><div><div class="tt">' + esc(p.nome) + '</div><div class="meta pequeno muted">' + esc(P.rotuloTipo(p.tipo)) + (p.disciplina ? ' · ' + esc(p.disciplina) : '') + ' · ' + App.dataCurta(p.data) + ' (' + quando + ')' + (p.prio ? ' · <span class="prio ' + p.prio + '">prioridade ' + U.PRIORIDADES[p.prio].toLowerCase() + '</span>' : '') + '</div>';
    if (!compacta) {
      if (p.descricao) h += '<p class="pequeno" style="margin:6px 0 0">' + esc(p.descricao) + '</p>';
      h += '<div class="barra" style="max-width:320px" data-dica="' + App.fmtMin(feito) + ' de ' + App.fmtMin(total) + ' estimados"><span style="width:' + App.pct(feito, total) + '%"></span></div>';
      h += '<div class="pequeno muted" style="margin-top:4px">' + App.fmtMin(feito) + ' feitos de ' + App.fmtMin(total) + ' estimados. ' + (p.feita ? '' : planoDistribuicao(p)) + '</div>';
    }
    h += '</div><div class="acoes" style="display:flex;gap:6px;flex-wrap:wrap;justify-content:flex-end">';
    if (!compacta) {
      if (!p.feita) h += '<button class="bt p" data-acao="pend-concluir" data-id="' + p.id + '">' + I.check + ' Concluir</button>';
      else h += '<button class="bt p" data-acao="pend-reabrir" data-id="' + p.id + '">Reabrir</button>';
      h += '<button class="bt p" data-acao="pend-editar" data-id="' + p.id + '">Editar</button><button class="bt p sutil" data-acao="pend-excluir" data-id="' + p.id + '">Excluir</button>';
    }
    return h + '</div></div>';
  };
  function planoDistribuicao(p) {
    var s = st(), total = Math.round((+p.horas || P.horasPadrao(p.tipo)) * 60), rest = total - (p.feitoMin || 0);
    if (rest <= 0) return 'Tempo estimado cumprido: marque como concluída quando terminar.';
    var dl = P.diff(P.hoje(), p.data);
    if (p.tipo === 'prova') {
      if (dl > 7) return 'A preparação começa 7 dias antes, mais intensa nos últimos 3 dias.';
      return 'Preparação em andamento: mais tempo nos dias mais próximos da prova.';
    }
    var dias = 0, d = P.hoje(), ult = dl <= 0 ? P.hoje() : P.addDays(p.data, -1);
    while (d <= ult) { if (P.faculdadeAtiva(s, d)) dias++; d = P.addDays(d, 1); }
    dias = Math.max(1, dias);
    return 'Plano: cerca de ' + App.fmtMin(Math.ceil(rest / dias / 15) * 15) + ' por manhã em ' + dias + ' dia(s), até a véspera.';
  }

  /* =========================== CRONOGRAMA DE HOJE ==================== */
  V.hoje = function () {
    var s = st(), hoje = P.hoje(), d = S.hojeData || hoje;
    var plano, modo = 'hoje';
    if (d === hoje) plano = P.garantirPlano(s, d);
    else if (d < hoje) { plano = s.planos[d]; modo = 'passado'; }
    else { plano = planoPreview(d); modo = 'futuro'; }
    var F = P.fase(s, d);
    var h = '<header class="cabeca"><div><p class="sauda">' + (modo === 'hoje' ? esc(App.dataLonga(d)) : 'Cronograma') + '</p><h1>' + (modo === 'hoje' ? 'Cronograma de hoje' : esc(App.dataLonga(d))) + '</h1></div>' +
      '<div class="cabeca-acoes"><span class="tag lilas">Fase: ' + esc(F.nome || '') + '</span>' +
      '<span class="navdata"><button data-acao="dia-ant" aria-label="Dia anterior">‹</button><span>' + esc(App.dataCurta(d)) + ' · ' + esc(P.DIAS[P.dow(d)]) + '</span><button data-acao="dia-prox" aria-label="Próximo dia">›</button></span>' +
      (d !== hoje ? '<button class="bt p" data-acao="dia-hoje">Voltar para hoje</button>' : '<button class="bt p" data-acao="replanejar" data-dica="Recalcula as atividades que ainda não começaram, usando seus dados atuais">Replanejar o resto do dia</button>') + '</div></header>';
    if (modo === 'hoje' && App.avisoCaderno) h += App.avisoCaderno();
    if (modo === 'futuro') h += '<div class="aviso rosa"><span><b>Prévia.</b> Simulação supondo que você cumpra o plano até lá. O dia é recalculado na própria data, com seus resultados reais.</span></div>';
    if (!plano) return h + '<div class="cartao vazio">' + I.estrela + '<p>Não há registro do cronograma deste dia.</p></div>';
    if (plano.notas && plano.notas.length) h += '<div class="recado"><b>Por que o dia está assim</b><ul>' + plano.notas.slice(0, 6).map(function (n) { return '<li>' + esc(n) + '</li>'; }).join('') + '</ul></div>';
    var its = itensEstudo(plano), feitos = its.filter(function (it) { return it.status === 'feito'; }).length;
    var focoHoje = modo === 'hoje' ? App.contextoDoDia(plano, 'hoje').foco : null;
    var antesDoFoco = focoHoje ? plano.itens.map(function (it) { return it.id; }).indexOf(focoHoje) : -1;
    if (its.length) h += '<div class="progresso-dia"><span class="pequeno"><b>' + feitos + ' de ' + its.length + '</b> concluídas</span><div class="barra"><span style="width:' + App.pct(feitos, its.length) + '%"></span></div>' +
      (antesDoFoco > 1 ? '<button class="bt p sutil" data-acao="ir-foco" data-id="' + focoHoje + '">Ir para a atividade de agora ↓</button>' : '') + '</div>';
    ctxDia = { foco: null, prioModa: null };
    if (plano.tipoDia === 'livre' && !plano.itens.length) return h + '<div class="cartao vazio">' + I.estrela + '<p><b>Dia livre.</b> Sem estudo programado.</p></div>';
    ctxDia = contextoDoDia(plano, modo);
    var manha = plano.itens.filter(function (it) { return it.per === 'manha'; }), tarde = plano.itens.filter(function (it) { return it.per !== 'manha'; });
    var emFerias = P.emFerias(s, d);
    if (manha.length) h += '<section class="periodo"><h2>Manhã <small>' + (manha.some(function (it) { return it.disc !== 'fac'; }) ? (emFerias ? 'férias da faculdade: blocos extras para a UFU' : 'prova da UFU') : 'faculdade') + '</small></h2><ul class="itens">' + manha.map(function (it) { return htmlItem(it, d, modo); }).join('') + '</ul></section>';
    var rotTarde = plano.tipoDia === 'simulado' ? 'simulado no horário da prova' : plano.tipoDia === 'livre' ? 'dia livre: só leitura opcional' : 'prova da UFU, ' + s.config.tardeInicio + ' às ' + s.config.tardeFim;
    if (tarde.length) h += '<section class="periodo"><h2>' + (plano.tipoDia === 'simulado' ? 'Dia de simulado' : 'Tarde') + ' <small>' + rotTarde + '</small></h2><ul class="itens">' + tarde.map(function (it) { return htmlItem(it, d, modo); }).join('') + '</ul></section>';
    if (P.faculdadeAtiva(s, d)) h += '<section class="periodo"><h2>Noite <small>faculdade</small></h2><p class="muted">Aula à noite. Depois das 22h20 não há nada programado: descanso.</p></section>';
    return h;
  };
  /* A atividade em foco é a de agora (ou a próxima): só ela tem os botões
     fortes. A prioridade só aparece quando é diferente da maioria do dia
     (se quase tudo é "alta", a etiqueta não diz nada). */
  var ctxDia = { foco: null, prioModa: null };
  function contextoDoDia(plano, modo) {
    var agora = App.agoraMin(), conta = {}, moda = null;
    plano.itens.forEach(function (it) { if (it.prio) conta[it.prio] = (conta[it.prio] || 0) + 1; });
    Object.keys(conta).forEach(function (k) { if (moda == null || conta[k] > conta[moda]) moda = k; });
    var foco = modo === 'hoje' ? plano.itens.filter(function (it) { return it.status === 'pendente' && !it.opcional && it.fim > agora; })[0] : null;
    return { foco: foco ? foco.id : null, prioModa: moda };
  }
  App.contextoDoDia = contextoDoDia;
  function htmlItem(it, d, modo) {
    var agora = App.agoraMin(), pend = it.status === 'pendente';
    var ehFoco = pend && ctxDia.foco === it.id, ehAgora = ehFoco && it.ini <= agora;
    var passou = modo === 'hoje' && pend && it.fim <= agora;
    var cor = App.disc(it.disc).cor;
    var h = '<li class="item ' + it.status + (ehFoco ? ' foco' : '') + (passou ? ' passou' : '') + '" id="it-' + it.id + '"><div class="h">' + it.iniH + '<small>até ' + it.fimH + '</small></div><div class="faixa" style="background:' + cor + '"></div><div>';
    if (ehFoco) h += '<div class="rotulo-foco">' + (ehAgora ? 'Agora' : 'Próxima, às ' + it.iniH) + '</div>';
    h += '<div class="tt">' + esc(it.titulo) + '</div><div class="meta">' + App.chipDisc(it.disc) + (rotuloTipo(it.tipo) !== App.disc(it.disc).nome ? '<span class="tag' + (it.disc === 'fac' ? ' cinza' : '') + '">' + esc(rotuloTipo(it.tipo)) + '</span>' : '') +
      (it.min ? '<span>' + App.fmtMin(it.min) + '</span>' : '') + (it.prio && it.prio !== ctxDia.prioModa ? '<span class="prio ' + it.prio + '">prioridade ' + U.PRIORIDADES[it.prio].toLowerCase() + '</span>' : '') + (it.opcional ? '<span class="tag cinza">opcional</span>' : '') +
      (passou ? '<span class="tag passou-tag">passou do horário</span>' : '') +
      (it.status !== 'pendente' ? '<span class="estado ' + (it.status === 'feito' ? 'ok' : 'no') + '">' + App.estadoTexto(it.status) + '</span>' : '') + '</div>';
    if (it.sub && it.tipo !== 'revisao') h += '<div class="pequeno muted" style="margin-top:2px">' + esc(it.sub) + '</div>';
    if (it.tipo === 'revisao' && it.grupos) h += '<div class="pequeno muted" style="margin-top:2px">' + it.grupos.map(function (g) { return esc(App.disc(g.disc).nome + ': ' + g.conteudo + ' (' + g.ids.length + ')'); }).join(' · ') + '</div>';
    var det = it.detalhe ? (Array.isArray(it.detalhe) ? it.detalhe : [it.detalhe]) : [];
    if (det.length || it.motivo) {
      h += '<div class="extras">';
      if (det.length) h += '<details><summary>Como fazer</summary><ol>' + det.map(function (x) { return '<li>' + esc(x) + '</li>'; }).join('') + '</ol></details>';
      if (it.motivo) h += '<details><summary>Por quê?</summary><div class="porque">' + esc(it.motivo) + '</div></details>';
      h += '</div>';
    }
    h += '</div><div class="acoes">';
    if (modo !== 'futuro') {
      if (it.status === 'pendente') {
        // em foco: Iniciar forte (ou Concluir, quando não há cronômetro); fora dele, botões discretos
        var cron = podeCronometrar(it) && modo === 'hoje' && !passou;
        if (cron) h += '<button class="bt p' + (ehFoco ? ' pri' : ' sutil') + '" data-acao="iniciar-item" data-d="' + d + '" data-id="' + it.id + '">' + I.play + ' Iniciar</button>';
        h += '<button class="bt p' + (ehFoco && !cron ? ' pri' : '') + '" data-acao="concluir" data-d="' + d + '" data-id="' + it.id + '">' + I.check + ' Concluir</button>';
        if (!it.opcional) h += '<button class="bt p sutil" data-acao="pular" data-d="' + d + '" data-id="' + it.id + '">Não consegui</button>';
      } else if (it.status === 'feito') {
        h += '<button class="bt p sutil" data-acao="desfazer" data-d="' + d + '" data-id="' + it.id + '">Desfazer</button>';
      } else {
        h += '<button class="bt p" data-acao="concluir" data-d="' + d + '" data-id="' + it.id + '">Concluí depois</button>';
      }
    }
    return h + '</div></li>';
  }
  A['ir-foco'] = function (el) {
    var alvo = document.getElementById('it-' + el.getAttribute('data-id'));
    if (alvo) { alvo.scrollIntoView({ behavior: 'smooth', block: 'center' }); var b = alvo.querySelector('.acoes .bt'); if (b) b.focus({ preventScroll: true }); }
  };
  A['dia-ant'] = function () { S.hojeData = P.addDays(S.hojeData || P.hoje(), -1); App.render(); };
  A['dia-prox'] = function () { S.hojeData = P.addDays(S.hojeData || P.hoje(), 1); App.render(); };
  A['dia-hoje'] = function () { S.hojeData = null; App.render(); };
  A['replanejar'] = function () {
    P.replanejarRestante(st(), P.hoje(), App.agoraMin(), 'Replanejado por você', [App.timer.estado().item]);
    App.salvar(); App.render(); App.toast('Resto do dia recalculado com seus dados atuais.');
  };
  A['iniciar-item'] = function (el) {
    var d = el.getAttribute('data-d'), it = P.acharItem(st(), d, el.getAttribute('data-id'));
    if (!it) return;
    var t = App.timer.estado();
    App.timer.definir(it.disc, it.tops && it.tops[0] || '', it.id, d);
    if (t.estado !== 'rodando') App.timer.iniciar();
    App.toast('Cronômetro: ' + it.titulo.slice(0, 60));
    App.render();
  };
  A['desfazer'] = function (el) { P.desfazerItem(st(), el.getAttribute('data-d'), el.getAttribute('data-id')); App.salvar(); App.render(); };
  A['pular'] = function (el) {
    var d = el.getAttribute('data-d'), id = el.getAttribute('data-id'), it = P.acharItem(st(), d, id);
    var motivos = ['Cansaço', 'Imprevisto', 'Tempo da faculdade', 'Não entendi o conteúdo', 'Outro'];
    App.modal({
      titulo: 'Não deu para fazer', sub: esc(it.titulo),
      html: '<p class="pequeno">Sem problema. O conteúdo continua na fila e não vai se acumular todo no dia seguinte.</p><div class="campo"><label for="mMotivo">O que aconteceu? (opcional)</label><select id="mMotivo">' + motivos.map(function (m) { return '<option>' + m + '</option>'; }).join('') + '</select></div>',
      botoes: [{ rot: 'Cancelar' }, { rot: 'Registrar', pri: true, acao: function (c) {
        var m = c.querySelector('#mMotivo').value;
        P.pularItem(st(), d, id, m);
        if (m === 'Não entendi o conteúdo' && it.tops && it.tops[0]) { var x = P.setT(st(), it.tops[0]); x.dif = P.hoje(); App.toast('Anotado: um reforço desse conteúdo entra nos próximos dias.'); }
        App.salvar(); App.render();
      } }]
    });
  };
  A['concluir'] = function (el) { App.abrirConclusao(el.getAttribute('data-d'), el.getAttribute('data-id')); };

  /* ----------------------- registro ao concluir ---------------------- */
  var ERROS = [['conceito', 'Conceito'], ['formula', 'Fórmula'], ['interpretacao', 'Interpretação'], ['aplicacao', 'Aplicação ou cálculo'], ['atencao', 'Atenção']];
  App.ERROS = ERROS;
  App.abrirConclusao = function (d, id) {
    var s = st(), it = P.acharItem(s, d, id);
    if (!it) return;
    var estudo = ['aprender', 'praticar', 'ufu', 'reforco', 'mistas'].indexOf(it.tipo) >= 0;
    var cron = 0; s.segmentos.forEach(function (sg) { if (sg.item === id) cron += sg.min; });
    var html = '<div class="campo"><label for="mMin">Quanto tempo você dedicou? (min)</label><input type="number" id="mMin" min="0" max="600" value="' + Math.round(cron >= 5 ? cron : (it.min || 0)) + '">' + (cron >= 5 ? '<p class="pequeno muted" style="margin:4px 0 0">Valor medido pelo cronômetro.</p>' : '') + '</div>';
    if (estudo && it.tops && it.tops.length) {
      html += '<h3 style="margin:6px 0">Questões</h3><div class="linha-campos"><div class="campo"><label for="mTot">Resolvidas</label><input type="number" id="mTot" min="0" value=""></div><div class="campo"><label for="mAc">Acertos</label><input type="number" id="mAc" min="0" value=""></div>' +
        (it.tops.length > 1 ? '<div class="campo"><label for="mTop">De qual conteúdo?</label><select id="mTop">' + it.tops.map(function (t) { return '<option value="' + t + '">' + esc(App.top(t).sub) + '</option>'; }).join('') + '</select></div>' : '') + '</div>';
      html += '<label>Tipos de erro que apareceram</label><div class="chips" style="margin-bottom:10px">' + ERROS.map(function (e) { return '<label class="check" style="margin:0 10px 0 0"><input type="checkbox" value="' + e[0] + '" class="mErro"> ' + e[1] + '</label>'; }).join('') + '</div>';
      html += '<div class="campo"><label for="mObs">Principais erros (opcional)</label><input type="text" id="mObs" placeholder="Ex.: confundi massa com peso; errei sinal na equação"></div>';
      html += '<h3 style="margin:10px 0 6px">Nível agora</h3>';
      it.tops.forEach(function (t) {
        var n = Math.max(2, P.nivel(s, t));
        html += '<div class="revisao-grupo"><span>' + esc(App.top(t).sub) + '</span><span class="seg" data-niv="' + t + '">' + [1, 2, 3, 4].map(function (i) { return '<button type="button" class="' + (i === n ? 'on' : '') + '" data-v="' + i + '" data-dica="' + esc(U.NIVEIS[i - 1].nome) + '">' + i + '</button>'; }).join('') + '</span></div>';
      });
      html += '<p class="pequeno muted" style="margin-top:6px">Nível 2 = comecei, ainda não resolvo sem ajuda. Nível 3 = resolvo as básicas, ainda erro. Nível 4 = resolvo questões de vestibular sem consulta.</p>';
    }
    if (it.tipo === 'revisao' && it.grupos) {
      html += '<h3 style="margin:6px 0">Como foi cada revisão?</h3>';
      it.grupos.forEach(function (g, i) {
        html += '<div class="revisao-grupo"><span>' + App.chipDisc(g.disc) + ' ' + esc(g.conteudo) + '</span><span class="seg" data-grupo="' + i + '"><button type="button" class="on" data-v="bem">Lembrei bem</button><button type="button" data-v="medio">Mais ou menos</button><button type="button" data-v="mal">Esqueci</button></span></div>';
      });
    }
    if (it.tipo === 'leitura' && it.obra) {
      var o = s.obras[it.obra] || {};
      html += '<div class="campo"><label for="mPag">Quantas páginas você leu?</label><input type="number" id="mPag" min="0" value=""></div>' + (o.total ? '<p class="pequeno muted">Você já leu ' + (o.lidas || 0) + ' de ' + o.total + ' páginas.</p>' : '<p class="pequeno muted">Dica: informe o total de páginas da sua edição na aba Obras.</p>');
    }
    if (it.tipo === 'redacao' || (it.tipo === 'diagnostico' && it.parte === 'R')) {
      var gen = U.REDACAO.generos.indexOf(it.sub) >= 0 ? it.sub : U.REDACAO.generos[0];
      html += '<div class="linha-campos"><div class="campo"><label for="mGen">Gênero</label><select id="mGen">' + U.REDACAO.generos.map(function (g) { return '<option' + (g === gen ? ' selected' : '') + '>' + g + '</option>'; }).join('') + '</select></div><div class="campo"><label for="mTema">Tema</label><input type="text" id="mTema"></div></div>';
      html += '<label class="check"><input type="checkbox" id="mEscreveu" ' + (/Escrever|Diagnóstico/.test(it.titulo) ? 'checked' : '') + '> Escrevi um texto completo (conta no histórico de redações)</label><p class="pequeno muted">A nota pela grade da UFU pode ser registrada depois, em Desempenho > Redação.</p>';
    }
    var partesDG = U.EDICAO.diagnostico.partes;
    if (it.tipo === 'mini' || it.tipo === 'simulado' || (it.tipo === 'diagnostico' && partesDG[it.parte] && partesDG[it.parte].discs)) {
      var discs = it.tipo === 'diagnostico' ? partesDG[it.parte].discs : P.OBJETIVAS;
      if (it.tipo !== 'diagnostico') html += '<p class="aviso rosa pequeno">Fez uma prova anterior da UFU? Registre em <a href="#/provas">Provas anteriores</a>: lá os erros vão para o caderno. Aqui, deixe os acertos em branco para não contar duas vezes.</p>';
      html += '<h3 style="margin:6px 0">Acertos por matéria</h3><p class="pequeno muted">Deixe em branco o que não fez. O resultado entra no histórico de simulados e ajusta a distribuição.</p><div class="linha-campos">' +
        discs.map(function (k) { return '<div class="campo"><label for="mS-' + k + '">' + App.disc(k).nome + ' (de ' + U.disc(k).q + ')</label><input type="number" min="0" max="' + U.disc(k).q + '" id="mS-' + k + '" data-k="' + k + '"></div>'; }).join('') + '</div>';
    }
    if (it.pend) {
      var p = s.pendencias.filter(function (x) { return x.id === it.pend; })[0];
      if (p) html += '<label class="check"><input type="checkbox" id="mPendOk"> Terminei "' + esc(p.nome) + '"</label>';
    }
    App.modal({
      titulo: 'Concluir atividade', sub: esc(it.titulo), html: html,
      aoAbrir: function (c) {
        c.addEventListener('click', function (e) {
          var b = e.target.closest('.seg button'); if (!b) return;
          App.$$('button', b.parentNode).forEach(function (x) { x.classList.remove('on'); }); b.classList.add('on');
        });
      },
      botoes: [{ rot: 'Cancelar' }, { rot: 'Concluir', pri: true, acao: function (c) {
        var res = { minutos: Math.max(0, +c.querySelector('#mMin').value || 0) };
        var tot = c.querySelector('#mTot'), ac = c.querySelector('#mAc');
        if (tot && +tot.value > 0) {
          if (+ac.value > +tot.value) { App.toast('Os acertos não podem passar do número de questões.'); return false; }
          var a = Math.max(0, Math.min(+ac.value || 0, +tot.value));
          var erros = {}; App.$$('.mErro', c).forEach(function (x) { if (x.checked) erros[x.value] = 1; });
          res.questoes = { total: +tot.value, acertos: a, erros: erros, obs: c.querySelector('#mObs').value, top: c.querySelector('#mTop') ? c.querySelector('#mTop').value : it.tops[0] };
        }
        if (it.tipo === 'revisao' && it.grupos) {
          res.revisoes = {};
          it.grupos.forEach(function (g, i) {
            var on = c.querySelector('.seg[data-grupo="' + i + '"] .on'), v = on ? on.getAttribute('data-v') : 'bem';
            g.ids.forEach(function (tid) { res.revisoes[tid] = v; });
          });
        }
        var pag = c.querySelector('#mPag'); if (pag && +pag.value > 0) res.paginas = +pag.value;
        var po = c.querySelector('#mPendOk'); if (po && po.checked) res.pendFeitaTotal = true;
        var r = P.concluirItem(s, d, id, res);
        var desf = it.desfazer || { redacoes: [], simulados: [] };
        // níveis
        App.$$('.seg[data-niv]', c).forEach(function (sg) {
          var on = sg.querySelector('.on'); if (!on) return;
          P.mudarNivel(s, sg.getAttribute('data-niv'), +on.getAttribute('data-v'), d);
        });
        // redação
        var esc2 = c.querySelector('#mEscreveu');
        if (esc2 && esc2.checked) { var rid = App.id('r'); s.redacoes.push({ id: rid, data: d, genero: c.querySelector('#mGen').value, tema: c.querySelector('#mTema').value, notas: null, total: null, obs: '' }); desf.redacoes.push(rid); }
        // simulado
        var simIns = App.$$('input[data-k]', c).filter(function (x) { return x.value !== ''; });
        if (simIns.length) {
          var tipo = it.tipo === 'diagnostico' ? 'diagnostico' : it.tipo === 'simulado' ? 'completo' : 'mini';
          var rec = null;
          if (tipo === 'diagnostico') rec = s.simulados.filter(function (x) { return x.tipo === 'diagnostico'; })[0];
          desf.simulados.push({ id: rec ? rec.id : null, antes: rec ? App.clonar(rec) : null });
          if (!rec) { rec = { id: App.id('sim'), data: d, tipo: tipo, disc: {}, obs: '' }; s.simulados.push(rec); desf.simulados[desf.simulados.length - 1].id = rec.id; }
          simIns.forEach(function (x) { var k = x.getAttribute('data-k'); rec.disc[k] = { total: U.disc(k).q, acertos: Math.max(0, Math.min(U.disc(k).q, Math.round(+x.value) || 0)) }; });
          rec.registradoEm = Date.now();
          if (tipo === 'diagnostico') rec.completo = P.OBJETIVAS.every(function (k) { return rec.disc[k]; });
        }
        App.salvar(); App.render();
        var t = App.timer.estado(); if (t.item === id) App.timer.definir(t.disc, '', '', '');
        mostrarSugestoes(r && r.sugestoes);
      } }]
    });
  };
  function mostrarSugestoes(sug) {
    if (!sug || !sug.length) { App.toast('Atividade concluída ' + App.simboloTema()); return; }
    sug.forEach(function (x) {
      if (x.tipo === 'nivel') App.toast(x.texto, { rot: 'Mudar para ' + x.para, fn: function () { P.mudarNivel(st(), x.top, x.para, P.hoje()); App.salvar(); App.render(); } });
      else App.toast(x.texto);
    });
  }
  App.mostrarSugestoes = mostrarSugestoes;

  /* ================================ SEMANA =========================== */
  V.semana = function () {
    var h = '<header class="cabeca"><div><p class="sauda">Cronograma</p><h1>Semana e plano até a prova</h1></div></header>';
    h += '<div class="abas">' + [['semana', 'Esta semana'], ['prova', 'Até a prova'], ['decisoes', 'Decisões do planejador']].map(function (a) { return '<button data-acao="sem-aba" data-v="' + a[0] + '" class="' + (S.semAba === a[0] ? 'ativo' : '') + '">' + a[1] + '</button>'; }).join('') + '</div>';
    if (S.semAba === 'prova') return h + abaProva();
    if (S.semAba === 'decisoes') return h + abaDecisoes();
    return h + abaSemana();
  };
  A['sem-aba'] = function (el) { S.semAba = el.getAttribute('data-v'); App.render(); };
  A['aba-decisoes'] = function () { S.semAba = 'decisoes'; };
  A['sem-ant'] = function () { S.semOff--; App.render(); };
  A['sem-prox'] = function () { S.semOff++; App.render(); };
  function abaSemana() {
    var s = st(), hoje = P.hoje(), ws = P.addDays(P.inicioSemana(hoje), 7 * S.semOff);
    var clone = null, planos = {}, d, i;
    for (i = 0; i < 7; i++) {
      d = P.addDays(ws, i);
      if (d === hoje) planos[d] = P.garantirPlano(s, d);
      else if (d < hoje) planos[d] = s.planos[d] || null;
      else planos[d] = planoPreview(d);
    }
    var sem = s.semanas[ws] || null;
    if (!sem && ws > hoje) { clone = App.clonar(s); sem = P.obterSemana(clone, ws); }
    var h = '<div class="cabeca-acoes" style="margin-bottom:12px"><span class="navdata"><button data-acao="sem-ant" aria-label="Semana anterior">‹</button><span>Semana de ' + App.dataCurta(ws) + ' a ' + App.dataCurta(P.addDays(ws, 6)) + '</span><button data-acao="sem-prox" aria-label="Próxima semana">›</button></span>' + (S.semOff ? '<button class="bt p" data-acao="sem-atual">Semana atual</button>' : '') + '<span class="tag lilas">Fase: ' + esc(P.fase(s, ws).nome) + '</span></div>';
    if (ws > hoje) h += '<div class="aviso rosa"><span>Prévia: cada dia é recalculado na data, com seus resultados até lá.</span></div>';
    h += '<div class="grade-semana">';
    for (i = 0; i < 7; i++) {
      d = P.addDays(ws, i);
      var p = planos[d];
      h += '<div class="dia-col' + (d === hoje ? ' hoje' : '') + '"><h3><a href="#/hoje" data-acao="abrir-dia" data-d="' + d + '" style="text-decoration:none;color:inherit">' + P.DIAS[P.dow(d)].slice(0, 3) + ' ' + App.dataCurta(d) + '</a></h3>';
      var its = p ? p.itens.filter(function (it) { return it.per === 'tarde' || it.disc !== 'fac'; }) : [];
      if (!its.length) h += '<p class="pequeno muted">' + (p && p.tipoDia === 'livre' ? 'Livre' : '—') + '</p>';
      its.forEach(function (it) {
        // cada bloco abre o dia já na atividade, com o título inteiro
        h += '<a href="#/hoje" class="bl' + (it.status === 'feito' ? ' feito' : '') + '" data-acao="abrir-dia" data-d="' + d + '" data-id="' + it.id + '" style="border-left-color:' + App.disc(it.disc).cor + '" data-dica="' + esc(it.iniH + ' ' + rotuloTipo(it.tipo) + ': ' + it.titulo) + '"><b>' + it.iniH + ' ' + esc(App.disc(it.disc).curto) + ' · ' + esc(rotuloTipo(it.tipo)) + '</b>' + esc(it.titulo.length > 60 ? it.titulo.slice(0, 58) + '…' : it.titulo) + '</a>';
      });
      if (its.length) h += '<a href="#/hoje" class="ver-dia pequeno" data-acao="abrir-dia" data-d="' + d + '">Ver o dia →</a>';
      h += '</div>';
    }
    h += '</div>';
    // distribuição + metas
    h += '<div class="grade g2 secao"><div class="cartao"><h2>Distribuição da semana</h2>';
    if (sem && sem.aloc) {
      var dados = P.OBJETIVAS.map(function (k) { return { k: k, v: sem.aloc[k] || 0 }; }).sort(function (a, b) { return b.v - a.v; });
      h += App.grafBarrasH(dados.map(function (x) {
        var f = sem.fatores && sem.fatores[x.k];
        return { rot: App.disc(x.k).nome, v: x.v * 25, cor: App.disc(x.k).cor, rotulo: App.fmtMin(x.v * 25), dica: App.disc(x.k).nome + ': ' + App.fmtMin(x.v * 25) + ' de conteúdo' + (f && f.fonte ? '; ' + Math.round(f.fonte.taxa * 100) + '% de acertos recentes' : '') };
      }));
      h += '<p class="pequeno muted" style="margin-top:10px">Tempo de conteúdo novo e prática. Redação, leitura das obras, revisões e simulados vêm à parte.</p>';
      if (sem.motivos && sem.motivos.length) h += '<div class="recado" style="margin-top:10px"><b>Motivos</b><ul>' + sem.motivos.map(function (m) { return '<li>' + esc(m) + '</li>'; }).join('') + '</ul></div>';
    } else h += '<p class="muted">Sem dias de estudo nesta semana.</p>';
    h += '</div><div class="cartao"><h2>Metas de conteúdo da semana</h2>' + metasSemana(planos) + '</div></div>';
    return h;
  }
  A['sem-atual'] = function () { S.semOff = 0; App.render(); };
  A['abrir-dia'] = function (el) {
    S.hojeData = el.getAttribute('data-d') === P.hoje() ? null : el.getAttribute('data-d'); S.manterData = true;
    var id = el.getAttribute('data-id');
    if (id) setTimeout(function () { var a = document.getElementById('it-' + id); if (a) { a.scrollIntoView({ block: 'center' }); a.classList.add('piscar'); } }, 60);
  };
  function metasSemana(planos) {
    var por = {}, outros = { redacao: 0, leitura: 0, revisao: 0, mini: 0, simulado: 0 };
    Object.keys(planos).forEach(function (d) {
      var p = planos[d]; if (!p) return;
      p.itens.forEach(function (it) {
        if (it.tops && ['aprender', 'praticar', 'ufu', 'reforco', 'mistas'].indexOf(it.tipo) >= 0) it.tops.forEach(function (t) { (por[it.disc] = por[it.disc] || {})[t] = it.tipo; });
        if (outros[it.tipo] != null && !it.opcional) outros[it.tipo]++;
      });
    });
    var ks = Object.keys(por);
    if (!ks.length) return '<p class="muted">Nada planejado.</p>';
    var h = '<p class="pequeno muted">Conteúdos que aparecem nesta semana, com o nível atual de cada um.</p>';
    P.OBJETIVAS.forEach(function (k) {
      if (!por[k]) return;
      h += '<h3 style="margin:12px 0 4px">' + App.chipDisc(k) + '</h3><ul class="lista-simples">' + Object.keys(por[k]).map(function (t) {
        var n = P.nivel(st(), t);
        return '<li>' + esc(App.top(t).sub) + ' <span class="pill-n n' + n + '">' + n + '</span></li>';
      }).join('') + '</ul>';
    });
    h += '<p class="pequeno" style="margin-top:12px">Também na semana: ' + outros.redacao + ' redação(ões), ' + outros.leitura + ' leitura(s) de obra, ' + outros.revisao + ' bloco(s) de revisão' + (outros.mini ? ', ' + outros.mini + ' mini-simulado' : '') + (outros.simulado ? ', simulado completo no sábado' : '') + '.</p>';
    return h;
  }
  function abaProva() {
    var s = st(), prova = s.config.dataProva;
    var fases = [['Base', s.inicio, P.addDays(prova, -96)], ['Construção', P.addDays(prova, -95), P.addDays(prova, -36)], ['Estilo UFU', P.addDays(prova, -35), P.addDays(prova, -8)], ['Reta final', P.addDays(prova, -7), P.addDays(prova, -1)]];
    var fh = P.fase(s, P.hoje()).nome;
    var h = '<div class="fases">' + fases.map(function (f) { return '<div class="' + (f[0] === fh ? 'atual' : '') + '"><b>' + f[0] + '</b><span>' + App.dataCurta(f[1]) + ' a ' + App.dataCurta(f[2]) + '</span><br><span>' + esc(P.textoFase({ 'Base': 'base', 'Construção': 'construcao', 'Estilo UFU': 'ufu', 'Reta final': 'reta' }[f[0]])) + '</span></div>'; }).join('') + '</div>';
    h += '<p class="pequeno muted" style="margin-top:10px">Simulados completos aos sábados, no horário real da prova (10h às 15h30): ' + P.datasSimuladoCompleto(s).map(App.dataCurta).join(', ') + '.</p>';
    if (!S.proj || S.proj.dia !== P.hoje()) {
      setTimeout(function () { App.projecao(); if (location.hash.indexOf('semana') >= 0 && S.semAba === 'prova') App.render(); }, 30);
      return h + '<div class="cartao secao vazio"><p>Calculando a projeção até a prova…</p></div>';
    }
    var pr = S.proj, tot = 0, n3 = 0, alta = 0, alta3 = 0;
    Object.keys(pr.cobertura).forEach(function (k) { var c = pr.cobertura[k]; tot += c.total; n3 += c.n3; alta += c.alta; alta3 += c.alta3; });
    h += '<div class="grade g2 secao"><div class="cartao"><div class="cartao-titulo"><h2>Onde você deve chegar</h2><button class="bt p" data-acao="reprojetar">Recalcular</button></div>' +
      '<p>Se o ritmo atual se mantiver, até a prova <b>' + App.pct(alta3, alta) + '% dos conteúdos de prioridade alta</b> chegam ao nível 3 ou 4 (' + App.pct(n3, tot) + '% de todos os ' + tot + ' subtópicos).</p>' +
      App.grafBarrasH(P.OBJETIVAS.map(function (k) { var c = pr.cobertura[k]; return { rot: App.disc(k).nome, v: App.pct(c.alta3, c.alta), max: 100, cor: 'var(--acento-graf)', rotulo: App.pct(c.alta3, c.alta) + '%', dica: App.disc(k).nome + ': ' + c.alta3 + ' de ' + c.alta + ' conteúdos de prioridade alta no nível 3+ (' + c.n3 + ' de ' + c.total + ' no total)' }; }), { max: 100 }) +
      '<p class="pequeno muted" style="margin-top:10px">Prioridade alta no nível 3 ou mais, por matéria. A projeção supõe que você cumpra o plano e evolua no ritmo médio estimado. Ela é refeita todo dia com seus dados reais.</p></div>' +
      '<div class="cartao"><h2>Como aumentar a cobertura</h2><ul class="lista-simples">' +
      '<li>Nas férias da faculdade, 2 blocos de manhã aumentam bastante o que dá para cobrir. Cadastre as datas em Ajustes.</li>' +
      '<li>Marque no nível 3 os conteúdos de Matemática que você já domina: o tempo vai para as matérias novas.</li>' +
      '<li>Registrar questões e níveis com sinceridade evita revisar o que já está bom.</li>' +
      '<li>Prioridade baixa recebe tratamento essencial: o importante é não deixar nenhuma matéria abandonada.</li></ul></div></div>';
    h += '<h2 class="secao" style="margin-bottom:10px">Semana a semana</h2>';
    var mp = P.todosTopicos(s).mapa;
    pr.semanas.forEach(function (w) {
      var novos = {}; w.novos.forEach(function (t) { var tt = mp[t]; if (tt) (novos[tt.disc] = novos[tt.disc] || []).push(tt.sub); });
      h += '<details class="semana-proj"><summary><span>' + App.dataCurta(w.ws) + ' a ' + App.dataCurta(P.addDays(w.ws, 6)) + ' · ' + esc(w.fase) + '</span><span class="pequeno muted">' + w.novos.length + ' conteúdos novos · ' + w.revisoes + ' revisões · ' + w.redacoes + (w.redacoes === 1 ? ' redação' : ' redações') + (w.simulados ? ' · ' + w.simulados + (w.simulados === 1 ? ' simulado' : ' simulados') : '') + '</span></summary><div class="corpo">';
      if (Object.keys(novos).length) P.OBJETIVAS.forEach(function (k) { if (novos[k]) h += '<p class="pequeno" style="margin:6px 0"><b>' + esc(App.disc(k).nome) + ':</b> ' + novos[k].map(esc).join('; ') + '</p>'; });
      else h += '<p class="pequeno muted">Semana de prática, revisão e simulados.</p>';
      h += '</div></details>';
    });
    return h;
  }
  A['reprojetar'] = function () { S.proj = null; App.render(); };
  function abaDecisoes() {
    var di = st().diario;
    if (!di.length) return '<div class="cartao vazio">' + I.estrela + '<p>Nenhuma decisão registrada ainda.</p></div>';
    return '<div class="cartao"><p class="muted">Cada mudança no cronograma fica registrada aqui com o motivo.</p>' + di.slice(0, 60).map(function (x) {
      return '<div style="padding:10px 0;border-bottom:1px solid var(--linha-2)"><b>' + esc(App.dataLonga(x.d)) + '</b><ul class="lista-simples pequeno">' + x.msgs.map(function (m) { return '<li>' + esc(m) + '</li>'; }).join('') + '</ul></div>';
    }).join('') + '</div>';
  }
})();
