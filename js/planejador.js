/* =====================================================================
   Meu Plano UFU — motor de planejamento adaptativo (a "IA" do app)
   Roda 100% no computador, sem internet. Toda mudança gera um motivo
   legível ("por quê?") ligado aos seus resultados, níveis e prazos.
   ===================================================================== */
(function (root) {
  'use strict';
  var U = root.UFU || (typeof require !== 'undefined' ? require('./dados.js') : null);

  /* ------------------------------ datas ------------------------------ */
  function pad(n) { return (n < 10 ? '0' : '') + n; }
  function iso(d) { return d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate()); }
  function parse(s) { var p = s.split('-'); return new Date(+p[0], +p[1] - 1, +p[2], 12, 0, 0); }
  function addDays(s, n) { var d = parse(s); d.setDate(d.getDate() + n); return iso(d); }
  function diff(a, b) { return Math.round((parse(b) - parse(a)) / 86400000); }
  function dow(s) { return parse(s).getDay(); }
  function inicioSemana(s) { return addDays(s, -((dow(s) + 6) % 7)); }
  function hoje() { return iso(new Date()); }
  function toMin(h) { var p = String(h).split(':'); return (+p[0]) * 60 + (+p[1] || 0); }
  function hm(m) { m = Math.round(m); return pad(Math.floor(m / 60)) + ':' + pad(m % 60); }
  function br(s) { var p = s.split('-'); return p[2] + '/' + p[1]; }
  var DIAS = ['domingo', 'segunda', 'terça', 'quarta', 'quinta', 'sexta', 'sábado'];

  /* --------------------------- configuração -------------------------- */
  var PADRAO = {
    nome: '',
    edicao: '',
    objetivo: '',
    curso: null,          // curso pretendido na UFU: { id, nome, campus, area }
    cursoAtual: null,     // curso que a pessoa faz hoje: { nome, instituicao, area }
    dataProva: '',
    idioma: 'Inglês',
    diasEstudo: [1, 2, 3, 4, 5],
    tardeInicio: '13:00', tardeFim: '17:30',
    estudoMin: 50, pausaMin: 20,
    manhaInicio: '08:00', manhaFim: '12:00',
    minutosAulas: 60,
    faculdadeAtiva: true,
    ferias: [],
    blocosManhaFerias: 2,
    folgas: [],
    sabadoSimulado: true,
    leituraFimDeSemana: true,
    baseMatematica: true,
    pesos: {},
    metaDiariaMin: 200,
    autoProxima: false,
    som: true,
    volume: 0.6,
    cartoesNovosDia: 15,   // cartões novos que entram na revisão por dia
    tema: 'auto',          // auto, claro, escuro ou flor
    fundo: 'nenhum',       // cena atrás do conteúdo
    fundoEstilo: 'pixel',  // pixel ou ascii
    fundoMovimento: false  // parado por padrão, para não distrair
  };

  var OBJETIVAS = U.OBJETIVAS; // array vivo: muda quando a edição ativa muda
  var ORDEM_DIFICULDADE = { mat: 0, fis: 1, qui: 2, bio: 3, por: 4, lin: 5, lit: 6, his: 7, geo: 8, fil: 9, soc: 10 };
  var AREA_EXATA = { mat: 1, fis: 1, qui: 1, bio: 1 };
  var PRIO_W = { A: 3, M: 2, B: 1 };
  var PRIO_SCORE = { A: 30, M: 18, B: 6 };
  var INTERVALOS = { 2: [1, 7, 30], 3: [10, 40], 4: [30, 75] };
  var EDICAO_LEGADA = 'vestibular-2027-2'; // dados salvos antes das edições existirem
  function ordemObras() { return U.OBRAS.map(function (o) { return o.id; }); }
  function metaObra(id) { var o = U.OBRAS.filter(function (x) { return x.id === id; })[0]; return o && o.meta; }

  /* ------------------------------ edições ---------------------------- */
  function ativar(st) {
    var ed = U.ativarEdicao(st.config.edicao);
    if (st.config.edicao !== ed.id) st.config.edicao = ed.id;
    _cacheTop.ref = null;
    return ed;
  }
  function pesosDoCurso(ed, curso) {
    var base = JSON.parse(JSON.stringify(ed.pesosPadrao || {}));
    var c = curso && curso.id ? U.curso(ed, curso.id) : null;
    if (c && c.pesos) Object.keys(c.pesos).forEach(function (k) { base[k] = c.pesos[k]; });
    else if (curso && curso.pesos) Object.keys(curso.pesos).forEach(function (k) { base[k] = curso.pesos[k]; });
    return base;
  }
  /* Muda a edição do estado: datas e folgas vêm da edição; níveis dos
     conteúdos, histórico e pendências da faculdade continuam. */
  function aplicarEdicao(st, id, opt) {
    opt = opt || {};
    var ed = U.EDICOES[id]; if (!ed) return null;
    st.config.edicao = id;
    st.config.objetivo = ed.tipo;
    ativar(st);
    st.config.dataProva = opt.dataProva || ed.prova.data || st.config.dataProva || addDays(hoje(), 120);
    var h = hoje();
    var folgas = (st.config.folgas || []).filter(function (f) { return f >= h && f < st.config.dataProva; });
    (ed.folgas || []).forEach(function (f) { if (f >= h && folgas.indexOf(f) < 0) folgas.push(f); });
    st.config.folgas = folgas.sort();
    if (opt.curso !== undefined) st.config.curso = opt.curso;
    st.config.pesos = pesosDoCurso(ed, st.config.curso);
    invalidarFuturo(st, addDays(h, -1));
    st.semanas = {};
    return ed;
  }

  function novoEstado() {
    var ed = U.ativarEdicao(PADRAO.edicao || null);
    var cfg = JSON.parse(JSON.stringify(PADRAO));
    cfg.edicao = ed.id; cfg.objetivo = ed.tipo;
    cfg.dataProva = ed.prova.data || addDays(hoje(), 120);
    cfg.folgas = (ed.folgas || []).slice();
    cfg.pesos = JSON.parse(JSON.stringify(ed.pesosPadrao || {}));
    return {
      versao: 1,
      inicio: hoje(),
      config: cfg,
      configurado: false,
      topicos: {},
      extras: [],
      segmentos: [],
      questoes: [],
      simulados: [],
      provas: [],            // provas anteriores feitas (tentativas)
      provasExtras: [],      // provas que a pessoa acrescentou
      erros: [],             // caderno de erros
      cartoes: [],           // cartões de memória (frente e verso)
      redacoes: [],
      pendencias: [],
      obras: {},
      planos: {},
      semanas: {},
      diario: [],
      timer: null,
      ultimoBackup: null
    };
  }

  function completarEstado(st) {
    var base = novoEstado();
    Object.keys(base).forEach(function (k) { if (st[k] === undefined) st[k] = base[k]; });
    var legado = st.config && !st.config.edicao && st.configurado;
    if (legado && st.config.tema === undefined) st.config.tema = 'flor'; // mantém o visual de quem já usava
    if ('animarFundo' in st.config) delete st.config.animarFundo; // antigo: animava por padrão; agora o movimento começa desligado
    Object.keys(PADRAO).forEach(function (k) { if (st.config[k] === undefined || (k === 'edicao' && !st.config[k])) st.config[k] = JSON.parse(JSON.stringify(PADRAO[k])); });
    if (legado) {
      // dados da versão 1.x: vestibular 2027-2, Ciência da Computação
      st.config.edicao = EDICAO_LEGADA;
      st.config.objetivo = 'vestibular';
      if (!st.config.curso) st.config.curso = { id: 'cc', nome: 'Ciência da Computação' };
    }
    var ed = ativar(st);
    if (!st.config.objetivo) st.config.objetivo = ed.tipo;
    if (!st.config.dataProva) st.config.dataProva = ed.prova.data || addDays(hoje(), 120);
    var pp = pesosDoCurso(ed, st.config.curso);
    Object.keys(pp).forEach(function (k) { if (st.config.pesos[k] === undefined) st.config.pesos[k] = pp[k]; });
    return st;
  }

  /* ----------------------------- tópicos ----------------------------- */
  var _cacheTop = { ref: null, lista: null, mapa: null, porDisc: null };
  function todosTopicos(st) {
    if (_cacheTop.ref === st.extras && _cacheTop.n === st.extras.length && _cacheTop.v === U.versaoTopicos) return _cacheTop;
    var lista = U.TOPICOS.concat(st.extras || []);
    var mapa = {}, porDisc = {};
    lista.forEach(function (t, i) {
      mapa[t.id] = t;
      (porDisc[t.disc] = porDisc[t.disc] || []).push(t);
    });
    Object.keys(porDisc).forEach(function (k) { porDisc[k].forEach(function (t, i) { t._ord = i; }); });
    _cacheTop = { ref: st.extras, n: st.extras.length, v: U.versaoTopicos, lista: lista, mapa: mapa, porDisc: porDisc };
    return _cacheTop;
  }
  var VAZIO = { n: 1, min: 0 };
  function getT(st, id) { return st.topicos[id] || VAZIO; }
  function setT(st, id) {
    if (!st.topicos[id]) st.topicos[id] = { n: 1, min: 0 };
    return st.topicos[id];
  }
  function esforco(st, t) {
    var f = (t.disc === 'mat' && st.config.baseMatematica) ? 0.7 : 1;
    return Math.max(15, Math.round(t.esf * f));
  }
  function nivel(st, id) { return getT(st, id).n; }

  /* ------------------------------ calendário ------------------------- */
  function emFerias(st, d) {
    return (st.config.ferias || []).some(function (f) { return f.inicio && f.fim && d >= f.inicio && d <= f.fim; });
  }
  function ehFolga(st, d) { return (st.config.folgas || []).indexOf(d) >= 0; }
  function diaDeEstudo(st, d) {
    if (d >= st.config.dataProva) return false;
    if (ehFolga(st, d)) return false;
    return st.config.diasEstudo.indexOf(dow(d)) >= 0;
  }
  function fase(st, d) {
    var dl = diff(d, st.config.dataProva);
    if (dl <= 0) return { id: 'prova', nome: 'Dia da prova' };
    if (dl === 1) return { id: 'vespera', nome: 'Véspera da prova' };
    if (dl <= 7) return { id: 'reta', nome: 'Reta final', red: 1, lei: 1, mini: 0, rev: 2, carga: 0.15 };
    if (dl <= 35) return { id: 'ufu', nome: 'Estilo UFU', red: 2, lei: 1, mini: 1, rev: 2, carga: 0.25 };
    if (dl <= 95) return { id: 'construcao', nome: 'Construção', red: 2, lei: 1, mini: 0.5, rev: 1, carga: 0.45 };
    return { id: 'base', nome: 'Base', red: 1, lei: 1, mini: 0, rev: 1, carga: 0.45 };
  }
  function blocos(st, d) {
    var c = st.config, out = [], t;
    if (emFerias(st, d) && c.blocosManhaFerias > 0) {
      t = toMin(c.manhaInicio) + 60;
      for (var i = 0; i < c.blocosManhaFerias; i++) {
        if (t + c.estudoMin > toMin(c.manhaFim) + 30) break;
        out.push({ per: 'manha', ini: t, fim: t + c.estudoMin });
        t += c.estudoMin + c.pausaMin;
      }
    }
    t = toMin(c.tardeInicio);
    var fim = toMin(c.tardeFim);
    while (t + c.estudoMin <= fim) {
      out.push({ per: 'tarde', ini: t, fim: t + c.estudoMin });
      t += c.estudoMin + c.pausaMin;
    }
    return out;
  }
  function datasSimuladoCompleto(st) {
    var prova = st.config.dataProva, out = [];
    [78, 43, 29, 15].forEach(function (off) {
      var d = addDays(prova, -off);
      while (dow(d) !== 6) d = addDays(d, -1);
      if (d > st.inicio) out.push(d);
    });
    return out;
  }
  function simuladoCompletoEm(st, d) {
    return st.config.sabadoSimulado && datasSimuladoCompleto(st).indexOf(d) >= 0 && !ehFolga(st, d);
  }

  /* ---------------------------- desempenho --------------------------- */
  function aproveitamento(st, disc, ate, dias) {
    var desde = addDays(ate, -dias), tot = 0, ac = 0;
    st.questoes.forEach(function (q) {
      if (q.disc === disc && q.data > desde && q.data <= ate) { tot += +q.total || 0; ac += +q.acertos || 0; }
    });
    return { total: tot, acertos: ac, taxa: tot ? ac / tot : null };
  }
  function ultimoSimuladoDisc(st, disc, ate) {
    var best = null;
    st.simulados.forEach(function (s) {
      if (s.data <= ate && s.disc && s.disc[disc] && s.disc[disc].total > 0 && (!best || s.data > best.data)) best = s;
    });
    if (!best || diff(best.data, ate) > 45) return null;
    var r = best.disc[disc];
    return { total: +r.total, acertos: +r.acertos, taxa: r.acertos / r.total, data: best.data, tipo: best.tipo };
  }
  function fatorDesempenho(st, disc, ate) {
    var a = aproveitamento(st, disc, ate, 21);
    var f = 1, fonte = null;
    function f0(t) { return t < 0.5 ? 1.3 : t < 0.65 ? 1.15 : t > 0.85 ? 0.85 : 1; }
    if (a.total >= 10) { f = f0(a.taxa); fonte = { tipo: 'questoes', total: a.total, taxa: a.taxa }; }
    else {
      var s = ultimoSimuladoDisc(st, disc, ate);
      if (s) { f = 1 + (f0(s.taxa) - 1) * 0.5; fonte = { tipo: s.tipo || 'simulado', total: s.total, taxa: s.taxa }; }
    }
    return { f: f, fonte: fonte };
  }
  function dominio(st, disc) {
    var ts = todosTopicos(st).porDisc[disc] || [], sw = 0, s = 0, n3 = 0;
    ts.forEach(function (t) {
      var w = PRIO_W[t.prio] || 1, n = nivel(st, t.id);
      sw += w; s += w * (n - 1) / 3; if (n >= 3) n3++;
    });
    return { m: sw ? s / sw : 0, n3: n3, total: ts.length };
  }
  function cargaRestante(st, disc) {
    var ts = todosTopicos(st).porDisc[disc] || [], r = 0;
    ts.forEach(function (t) {
      var x = getT(st, t.id), E = esforco(st, t), pf = t.prio === 'A' ? 1 : t.prio === 'M' ? 0.8 : 0.5;
      if (x.n <= 2) r += Math.max(E * 0.25, E - (x.min || 0)) * pf;
      else if (x.n === 3) r += E * 0.2 * pf;
    });
    return r;
  }

  /* ---------------------- distribuição por disciplina ---------------- */
  function normalizar(o) {
    var s = 0; Object.keys(o).forEach(function (k) { s += o[k]; });
    var r = {}; Object.keys(o).forEach(function (k) { r[k] = s ? o[k] / s : 0; });
    return r;
  }
  function calcularDistribuicao(st, ws, anterior) {
    var c = st.config, F = fase(st, ws);
    var valor = {}, alvoRaw = {}, carga = {}, fatores = {};
    var somaPQ = 0;
    OBJETIVAS.forEach(function (k) { somaPQ += (c.pesos[k] || 1) * Math.sqrt(U.disc(k).q); });
    OBJETIVAS.forEach(function (k) {
      var q = U.disc(k).q, p = c.pesos[k] || 1;
      var v = 0.5 * (q / U.totalQuestoes()) + 0.5 * (p * Math.sqrt(q) / somaPQ);
      var dm = dominio(st, k), fd = fatorDesempenho(st, k, addDays(ws, -1));
      valor[k] = v;
      alvoRaw[k] = v * (0.35 + 0.65 * (1 - dm.m)) * fd.f;
      carga[k] = cargaRestante(st, k) + 1;
      fatores[k] = { valor: v, dominio: dm.m, n3: dm.n3, total: dm.total, desempenho: fd.f, fonte: fd.fonte, carga: Math.round(carga[k]) };
    });
    var a = normalizar(alvoRaw), b = normalizar(carga), w = F.carga == null ? 0.45 : F.carga;
    var alvo = {};
    OBJETIVAS.forEach(function (k) { alvo[k] = Math.max(0.035, (1 - w) * a[k] + w * b[k]); });
    alvo = normalizar(alvo);
    var final = {};
    var prevSem = st.semanas[addDays(ws, -7)];
    var diagNovo = st.simulados.some(function (s) { return s.tipo === 'diagnostico' && prevSem && s.registradoEm && s.registradoEm > prevSem.criadoEm; });
    if (diagNovo) anterior = null;
    if (anterior) {
      OBJETIVAS.forEach(function (k) {
        var pv = anterior[k] || alvo[k];
        var forte = fatores[k].desempenho >= 1.3;
        var mix = forte ? 0.6 : 0.4;
        var x = pv * (1 - mix) + alvo[k] * mix;
        if (fatores[k].desempenho < 1 && fatores[k].dominio < 0.6) x = Math.max(x, pv * 0.9);
        final[k] = x;
      });
      final = normalizar(final);
    } else final = alvo;
    return { cotas: final, fatores: fatores, diagNovo: diagNovo };
  }
  function alocar(cotas, C) {
    var ks = OBJETIVAS.slice(), aloc = {}, soma = 0, fr = [], piso = C >= ks.length ? 1 : 0;
    ks.forEach(function (k) {
      var raw = cotas[k] * C, b = Math.max(piso, Math.floor(raw));
      aloc[k] = b; soma += b; fr.push({ k: k, f: raw - Math.floor(raw) });
    });
    fr.sort(function (x, y) { return y.f - x.f; });
    var i = 0;
    while (soma < C && fr.length) { aloc[fr[i % fr.length].k]++; soma++; i++; }
    while (soma > C) {
      var maior = ks.slice().sort(function (x, y) { return aloc[y] - aloc[x]; })[0];
      if (aloc[maior] <= piso) break;
      aloc[maior]--; soma--;
    }
    return aloc;
  }

  /* --------------------------- modelo da semana ---------------------- */
  function semanaAnteriorCotas(st, ws) {
    var prev = st.semanas[addDays(ws, -7)];
    return prev ? prev.cotas : null;
  }
  function montarSemana(st, ws) {
    var dias = [], i, F = null;
    for (i = 0; i < 7; i++) {
      var d = addDays(ws, i);
      var f = fase(st, d);
      if (d >= st.inicio && diaDeEstudo(st, d) && f.id !== 'vespera' && f.id !== 'prova') { dias.push(d); if (!F) F = f; }
    }
    if (!F) F = fase(st, ws);
    var anterior = semanaAnteriorCotas(st, ws);
    var dist = calcularDistribuicao(st, ws, anterior);
    var info = { ws: ws, fase: F.id, dias: {}, cotas: dist.cotas, fatores: dist.fatores, aloc: {}, motivos: [], criadoEm: Date.now() };
    if (!dias.length) { st.semanas[ws] = info; return info; }

    var cap = {}, fixos = {}, rev = {};
    dias.forEach(function (d) { cap[d] = blocos(st, d).length * 2; fixos[d] = []; rev[d] = F.rev || 1; cap[d] -= rev[d]; });
    var semanaN = Math.floor(diff(st.inicio, ws) / 7);
    var nMini = F.mini === 0.5 ? (semanaN % 2 === 1 ? 1 : 0) : (F.mini || 0);
    function colocarFixo(tipo, prefer) {
      var cands = dias.slice().sort(function (a, b) {
        var pa = prefer.indexOf(dow(a)), pb = prefer.indexOf(dow(b));
        pa = pa < 0 ? 9 : pa; pb = pb < 0 ? 9 : pb;
        return (fixos[a].length - fixos[b].length) * 10 + (pa - pb);
      });
      for (var j = 0; j < cands.length; j++) {
        if (cap[cands[j]] >= 4 || (dias.length === 1 && cap[cands[j]] >= 2)) { fixos[cands[j]].push(tipo); cap[cands[j]] -= 2; return; }
      }
    }
    for (i = 0; i < (F.red || 0); i++) colocarFixo('redacao', i === 0 ? [2, 4, 1, 3, 5] : [4, 5, 3, 2, 1]);
    for (i = 0; i < (U.OBRAS.length ? F.lei || 0 : 0); i++) colocarFixo('leitura', [3, 5, 1, 2, 4]);
    for (i = 0; i < nMini; i++) colocarFixo('mini', [5, 4, 3]);

    var C = 0; dias.forEach(function (d) { C += Math.max(0, cap[d]); });
    var aloc = alocar(dist.cotas, C);
    info.aloc = aloc;

    // unidades
    var unidades = [];
    OBJETIVAS.slice().sort(function (a, b) { return dist.cotas[b] - dist.cotas[a]; }).forEach(function (k) {
      var n = aloc[k];
      while (n >= 2) { unidades.push({ disc: k, h: 2 }); n -= 2; }
      if (n === 1) unidades.push({ disc: k, h: 1 });
    });
    var porDia = {}, usado = {};
    dias.forEach(function (d) { porDia[d] = []; usado[d] = {}; });
    var fila = unidades.slice(), guard = 0;
    while (fila.length && guard++ < 500) {
      var u = fila.shift(), melhor = null, ms = -1e9;
      dias.forEach(function (d, idx) {
        if (cap[d] < u.h) return;
        var ontem = idx > 0 ? usado[dias[idx - 1]][u.disc] || 0 : 0;
        var s = cap[d] - 8 * (usado[d][u.disc] || 0) - 2 * ontem;
        if (s > ms) { ms = s; melhor = d; }
      });
      if (!melhor) {
        if (u.h === 2) { fila.unshift({ disc: u.disc, h: 1 }, { disc: u.disc, h: 1 }); }
        continue;
      }
      porDia[melhor].push(u); cap[melhor] -= u.h; usado[melhor][u.disc] = (usado[melhor][u.disc] || 0) + 1;
    }
    dias.forEach(function (d) {
      var lista = porDia[d].map(function (u) { return { tipo: 'conteudo', disc: u.disc, h: u.h }; });
      fixos[d].forEach(function (f) { lista.push({ tipo: f, h: 2 }); });
      for (var r = 0; r < cap[d]; r++) lista.push({ tipo: 'mistas', h: 1 });
      lista.push({ tipo: 'revisao', h: rev[d] });
      info.dias[d] = lista;
    });

    // motivos
    var nomes = function (k) { return U.disc(k).nome; }, c0 = st.config;
    var prevSemana = st.semanas[addDays(ws, -7)];
    if (dist.diagNovo) {
      info.motivos.push('Distribuição recalculada com o seu diagnóstico (sem suavização, só desta vez).');
      OBJETIVAS.forEach(function (k) {
        var fz = dist.fatores[k];
        if (fz.fonte && fz.desempenho > 1) info.motivos.push(U.disc(k).nome + ': ' + Math.round(fz.fonte.taxa * 100) + '% no diagnóstico, recebe mais tempo.');
        else if (fz.fonte && fz.desempenho < 1) info.motivos.push(U.disc(k).nome + ': ' + Math.round(fz.fonte.taxa * 100) + '% no diagnóstico, base boa; mantém prática e revisões.');
      });
    } else if (!anterior) {
      var maiores = OBJETIVAS.slice().sort(function (a, b) { return dist.cotas[b] - dist.cotas[a]; }).slice(0, 2);
      info.motivos.push('Primeira distribuição: peso no curso × número de questões × quanto falta aprender. ' + (OBJETIVAS.length > 1 ? maiores.map(function (k) { return nomes(k) + ' (peso ' + (c0.pesos[k] || 1) + ', ' + U.disc(k).q + ' questões)'; }).join(' e ') + ' recebem mais tempo; nenhuma matéria fica de fora.' : 'Toda a prova objetiva é de ' + nomes(OBJETIVAS[0]) + ', então todo o tempo de conteúdo vai para ela, com redação toda semana.'));
    } else {
      var prevC = 0; Object.keys(prevSemana.aloc || {}).forEach(function (k) { prevC += prevSemana.aloc[k]; });
      if (prevC && C < prevC * 0.8) info.motivos.push('Semana mais curta (folgas ou feriados): todas as matérias têm menos blocos, sem mudar as prioridades.');
      OBJETIVAS.forEach(function (k) {
        var dlt = Math.round((dist.cotas[k] - (anterior[k] || 0)) * C);
        if (Math.abs(dlt) < 2) return;
        var fz = dist.fatores[k], m;
        var sess = Math.round(Math.abs(dlt) / 2);
        var txt = (dlt > 0 ? '+' : '−') + sess + (sess === 1 ? ' sessão' : ' sessões');
        if (fz.fonte && fz.desempenho > 1) m = nomes(k) + ': ' + txt + '. Aproveitamento de ' + Math.round(fz.fonte.taxa * 100) + '% em ' + fz.fonte.total + ' questões recentes pede reforço.';
        else if (fz.fonte && fz.desempenho < 1) m = nomes(k) + ': ' + txt + '. ' + Math.round(fz.fonte.taxa * 100) + '% de acertos e ' + fz.n3 + ' conteúdos no nível 3 ou 4; o tempo extra vai para matérias que precisam mais. As revisões continuam.';
        else if (dlt < 0) m = nomes(k) + ': ' + txt + '. Você avançou (' + fz.n3 + ' de ' + fz.total + ' conteúdos no nível 3 ou 4).';
        else m = nomes(k) + ': ' + txt + '. Ainda há bastante conteúdo pela frente nessa matéria (cerca de ' + Math.round(fz.carga / 60) + ' h estimadas).';
        info.motivos.push(m);
      });
      var fp = (st.semanas[addDays(ws, -7)] || {}).fase;
      if (fp && fp !== F.id) info.motivos.unshift('Nova fase: ' + F.nome + '. ' + textoFase(F.id));
      if (!info.motivos.length) info.motivos.push('Distribuição mantida: seus resultados não pediram mudança. O que está funcionando continua igual.');
    }
    st.semanas[ws] = info;
    return info;
  }
  function textoFase(id) {
    return {
      base: 'Construir fundamentos com o método ativo, começando pelos pré-requisitos.',
      construcao: 'Cobrir o restante do edital, mais questões, duas redações por semana e simulados mensais.',
      ufu: 'Questões no estilo UFU, simulados a cada duas semanas e revisões em dobro. Conteúdo novo só se for de prioridade alta.',
      reta: 'Sem conteúdo novo: revisões, obras, redação leve e descanso.',
      vespera: 'Descanso. Separe documento e caneta e confira o local de prova.'
    }[id] || '';
  }
  function obterSemana(st, ws) {
    return st.semanas[ws] || montarSemana(st, ws);
  }

  /* --------------------------- escolha de tópicos -------------------- */
  function prereqOk(st, t) {
    var mp = todosTopicos(st).mapa;
    return t.pre.every(function (p) {
      var pt = mp[p]; if (!pt) return true;
      if (pt.disc !== t.disc) return true; // pré-requisito de outra matéria vira observação
      return nivel(st, p) >= 2;
    });
  }
  function tipoSessao(st, t) {
    var x = getT(st, t.id), E = esforco(st, t);
    if (x.n <= 1) return 'aprender';
    if (x.n === 2) return (x.min || 0) < E * 0.4 ? 'aprender' : 'praticar';
    return 'ufu';
  }
  function restanteEtapa(st, t) {
    var x = getT(st, t.id), E = esforco(st, t), m = x.min || 0;
    if (x.n <= 1) return Math.max(10, E * 0.4 - m);
    if (x.n === 2) return m < E * 0.4 ? E * 0.4 - m : Math.max(10, E - m);
    return Math.max(10, E * 1.4 - m);
  }
  function escolherTopicos(st, disc, d, excluir, minutos) {
    var F = fase(st, d), ts = todosTopicos(st).porDisc[disc] || [];
    var dif = {};
    ts.forEach(function (t) { var x = getT(st, t.id); if (x.dif) dif[t.id] = 1; });
    var emAndamento = ts.filter(function (t) { var x = getT(st, t.id); return x.n === 2 && (x.min || 0) < esforco(st, t); });
    var cands = ts.filter(function (t) { return nivel(st, t.id) <= 2 && !excluir[t.id] && prereqOk(st, t); });
    if (F.id === 'reta') cands = [];
    if (F.id === 'ufu') {
      var semNovasBaixas = cands.filter(function (t) { return !(nivel(st, t.id) === 1 && t.prio !== 'A'); });
      if (semNovasBaixas.length) cands = semNovasBaixas;
    }
    if (emAndamento.length >= 3) {
      var soAnd = cands.filter(function (t) { return emAndamento.indexOf(t) >= 0; });
      if (soAnd.length) cands = soAnd;
    }
    function score(t) {
      var x = getT(st, t.id), s = PRIO_SCORE[t.prio] || 10;
      if (x.n === 2 && (x.min || 0) < esforco(st, t)) s += 100;
      if (x.n === 2 && (x.min || 0) >= esforco(st, t) * 1.5) s -= 60;
      if (dif[t.id]) s += 60;
      s -= t._ord * 0.25;
      return s;
    }
    cands.sort(function (a, b) { return score(b) - score(a); });
    var esc = [];
    if (cands.length) {
      esc.push(cands[0]);
      if (minutos >= 50 && restanteEtapa(st, cands[0]) <= minutos / 2 + 2) {
        var seg = cands.slice(1).filter(function (t) { return t.conteudo === cands[0].conteudo; })[0] || cands[1];
        if (seg) esc.push(seg);
      }
      return { tops: esc, tipo: tipoSessao(st, esc[0]) };
    }
    // nada novo: questões estilo UFU nos conteúdos nível 3 (piores primeiro), depois nível 4
    var n3 = ts.filter(function (t) { return nivel(st, t.id) >= 3 && !excluir[t.id]; });
    n3.sort(function (a, b) {
      var xa = getT(st, a.id), xb = getT(st, b.id);
      return (xa.n - xb.n) * 100 + ((xa.ult || '') < (xb.ult || '') ? -1 : 1);
    });
    if (n3.length) return { tops: n3.slice(0, minutos >= 50 ? 2 : 1), tipo: 'ufu' };
    return { tops: [], tipo: 'mistas' };
  }

  /* ------------------------------ revisões --------------------------- */
  /* revisões agrupadas por conteúdo: um grupo = uma revisão de ~8 min */
  function gruposRevisao(st, d) {
    var mp = todosTopicos(st).mapa, grupos = {}, lim = addDays(d, 5);
    Object.keys(st.topicos).forEach(function (id) {
      var x = st.topicos[id], t = mp[id];
      if (!t || !x.rv || x.n < 2 || x.ult === d) return;
      var ch = t.disc + '|' + t.conteudo;
      if (!grupos[ch]) grupos[ch] = { chave: ch, disc: t.disc, conteudo: t.conteudo, ids: [], rv: null, prio: 0, venc: false };
      if (x.rv <= lim) { grupos[ch].ids.push(id); }
      if (x.rv <= d) { grupos[ch].venc = true; if (!grupos[ch].rv || x.rv < grupos[ch].rv) grupos[ch].rv = x.rv; grupos[ch].prio = Math.max(grupos[ch].prio, PRIO_W[t.prio]); }
    });
    var out = Object.keys(grupos).map(function (k) { return grupos[k]; }).filter(function (g) { return g.venc; });
    out.sort(function (a, b) { if (a.rv !== b.rv) return a.rv < b.rv ? -1 : 1; return b.prio - a.prio; });
    return out;
  }
  function revisoesVencidas(st, d) {
    var mp = todosTopicos(st).mapa, out = [];
    Object.keys(st.topicos).forEach(function (id) {
      var x = st.topicos[id];
      if (x.rv && x.rv <= d && x.n >= 2 && mp[id]) out.push(id);
    });
    out.sort(function (a, b) {
      var xa = st.topicos[a], xb = st.topicos[b];
      if (xa.rv !== xb.rv) return xa.rv < xb.rv ? -1 : 1;
      if (mp[a].prio !== mp[b].prio) return PRIO_W[mp[b].prio] - PRIO_W[mp[a].prio];
      return xa.n - xb.n;
    });
    return out;
  }
  function agendarRevisao(x, d) {
    var arr = INTERVALOS[Math.max(2, Math.min(4, x.n))];
    if (x.rs == null) x.rs = 0;
    var s = Math.min(x.rs, arr.length - 1);
    x.rv = addDays(d, arr[s]);
  }
  function registrarEstudo(st, id, minutos, d, simular) {
    var t = todosTopicos(st).mapa[id]; if (!t) return null;
    var x = setT(st, id), antes = x.n, E = esforco(st, t);
    x.min = (x.min || 0) + minutos;
    x.ult = d;
    if (x.n === 1) x.n = 2;
    if (simular) {
      if (x.n === 2 && x.min >= E) x.n = 3;
      else if (x.n === 3 && x.min >= E * 1.4) x.n = 4;
    }
    if (x.rs == null) x.rs = 0;
    agendarRevisao(x, d);
    if (antes !== x.n) (x.hist = x.hist || []).push({ d: d, de: antes, para: x.n, auto: true });
    return x;
  }
  function registrarRevisao(st, id, resultado, d) {
    var x = setT(st, id);
    var arr = INTERVALOS[Math.max(2, Math.min(4, x.n))];
    if (x.rs == null) x.rs = 0;
    if (resultado === 'bem') { x.rs = Math.min(x.rs + 1, arr.length - 1); x.rv = addDays(d, arr[x.rs]); if (x.dif) delete x.dif; }
    else if (resultado === 'medio') { x.rv = addDays(d, Math.max(2, Math.round(arr[Math.min(x.rs, arr.length - 1)] * 0.5))); }
    else { x.rs = 0; x.rv = addDays(d, 1); x.mal = (x.mal || 0) + 1; if (x.mal >= 2) x.dif = d; }
    if (resultado !== 'mal') x.mal = 0;
    x.ultRev = d;
    return x;
  }
  function mudarNivel(st, id, novo, d) {
    var x = setT(st, id), antes = x.n;
    if (antes === novo) return x;
    x.n = novo;
    (x.hist = x.hist || []).push({ d: d, de: antes, para: novo });
    if (novo === 1) { delete x.rv; delete x.rs; return x; }
    if (x.rs == null) x.rs = 0;
    var arr = INTERVALOS[novo];
    x.rs = Math.min(x.rs, arr.length - 1);
    var prox = addDays(d, arr[x.rs]);
    if (novo === 4) { var min14 = addDays(d, 14); prox = prox < min14 ? min14 : prox; }
    if (!x.rv || novo >= 3 || x.rv > prox) x.rv = prox;
    if (novo === 4 && x.dif) delete x.dif;
    return x;
  }

  /* ------------------------------ faculdade -------------------------- */
  function diasUteisEntre(st, de, ate) {
    var n = 0, d = de;
    while (d <= ate) { var w = dow(d); if (w >= 1 && w <= 5 && !ehFolga(st, d)) n++; d = addDays(d, 1); }
    return n;
  }
  function faculdadeAtiva(st, d) {
    if (!st.config.faculdadeAtiva) return false;
    if (emFerias(st, d)) return false;
    var w = dow(d);
    return w >= 1 && w <= 5 && !ehFolga(st, d);
  }
  function planejarManha(st, d) {
    var c = st.config, out = { itens: [], tarde: [], notas: [] };
    if (!faculdadeAtiva(st, d)) return out;
    var ini = toMin(c.manhaInicio), fim = toMin(c.manhaFim), t = ini;
    var aulas = Math.min(c.minutosAulas, fim - ini);
    out.itens.push({ per: 'manha', ini: t, fim: t + aulas, tipo: 'aulas', disc: 'fac', titulo: 'Videoaulas da faculdade', detalhe: 'Meta: 6 a 7 videoaulas em velocidade 2x. Anote dúvidas para os exercícios.', min: aulas, prio: 'A' });
    t += aulas;
    var cap = fim - t;
    var abertas = st.pendencias.filter(function (p) { return !p.feita && p.data; });
    abertas.sort(function (a, b) { return a.data < b.data ? -1 : a.data > b.data ? 1 : (PRIO_W[b.prio || 'M'] - PRIO_W[a.prio || 'M']); });
    var pedidos = [];
    abertas.forEach(function (p) {
      var feito = p.feitoMin || 0, total = Math.round((+p.horas || horasPadrao(p.tipo)) * 60), rest = total - feito;
      if (rest <= 0) return;
      var dl = diff(d, p.data);
      if (p.tipo === 'prova') {
        if (dl < 1 || dl > 7) { if (dl === 0) out.notas.push('Hoje tem ' + rotuloTipo(p.tipo).toLowerCase() + ' de ' + (p.disciplina || 'faculdade') + ': ' + p.nome + '. Boa prova!'); return; }
        var pesos = [], soma = 0;
        for (var i = dl; i >= 1; i--) { var w = i <= 2 ? 2 : i <= 4 ? 1.5 : 1; pesos.push(w); soma += w; }
        var hojeMin = Math.ceil(rest * pesos[0] / soma * (p.prio === 'A' ? 1.25 : 1) / 15) * 15;
        hojeMin = Math.min(hojeMin, rest);
        pedidos.push({ p: p, min: Math.max(30, hojeMin), dl: dl, motivo: rotuloTipo(p.tipo) + ' em ' + br(p.data) + ' (' + (dl === 1 ? 'amanhã' : 'em ' + dl + ' dias') + '): ' + Math.round(rest / 60 * 10) / 10 + ' h de preparação restantes, mais concentradas perto da data.' });
      } else {
        if (dl < 0) { pedidos.push({ p: p, min: Math.min(rest, 90), dl: dl, motivo: 'Prazo vencido em ' + br(p.data) + '. Vale conversar com o professor; reservei um tempo para terminar.' }); return; }
        var ultimo = dl === 0 ? d : addDays(p.data, -1);
        var du = Math.max(1, diasUteisEntre(st, d, ultimo));
        var m = Math.ceil(rest / du / 15) * 15;
        if (rest >= 30) m = Math.max(30, m);
        m = Math.min(m, rest);
        pedidos.push({ p: p, min: m, dl: dl, motivo: rotuloTipo(p.tipo) + ' para ' + br(p.data) + ': ' + Math.round(rest / 60 * 10) / 10 + ' h restantes divididas em ' + du + ' dia(s) útil(eis), em vez de deixar tudo para a véspera.' });
      }
    });
    pedidos.forEach(function (pd) {
      var dar = Math.min(pd.min, cap);
      if (dar >= 15) {
        out.itens.push({ per: 'manha', ini: t, fim: t + dar, tipo: pd.p.tipo === 'prova' ? 'prova-fac' : 'pendencia', disc: 'fac', pend: pd.p.id, titulo: (pd.p.tipo === 'prova' ? 'Estudar para a prova: ' : rotuloTipo(pd.p.tipo) + ': ') + pd.p.nome, sub: pd.p.disciplina || '', detalhe: pd.p.descricao || '', min: dar, prio: pd.p.prio || 'M', motivo: pd.motivo });
        t += dar; cap -= dar;
      }
      var falta = pd.min - dar;
      var urgente = pd.dl <= 3 && pd.dl >= 0 && falta >= 30;
      if (urgente) out.tarde.push({ p: pd.p, min: Math.max(falta, 50), motivo: pd.motivo });
    });
    if (cap >= 15) out.itens.push({ per: 'manha', ini: t, fim: fim, tipo: 'facex', disc: 'fac', titulo: 'Exercícios e atividades da faculdade', detalhe: 'Resolva os exercícios das aulas de hoje.', min: cap, prio: 'M' });
    return out;
  }
  function horasPadrao(tipo) { return { prova: 6, trabalho: 4, atividade: 1, leitura: 2, outro: 1 }[tipo] || 1; }
  function rotuloTipo(tipo) { return { prova: 'Prova', trabalho: 'Trabalho', atividade: 'Atividade', leitura: 'Leitura', outro: 'Pendência' }[tipo] || 'Pendência'; }

  /* ------------------------------ textos ----------------------------- */
  var PASSOS = {
    aprender: [
      'Tente 3 a 5 questões fáceis antes de estudar (até 10 min).',
      'Marque o que faltou: conceito, fórmula, interpretação ou aplicação.',
      'Estude só a teoria que faltou: resumo, livro ou uma videoaula curta em 2x (10 a 15 min).',
      'Travou de vez? Acompanhe 1 ou 2 exemplos resolvidos passo a passo.',
      'Refaça as questões do começo.',
      'Resolva mais 3 a 5 questões parecidas sem consultar.'
    ],
    praticar: [
      'Resolva 10 a 15 questões, das fáceis para as médias, sem consultar.',
      'Corrija e classifique cada erro: conceito, fórmula, interpretação, aplicação ou atenção.',
      'Volte na teoria só no ponto exato do erro.',
      'Refaça as erradas no fim da sessão.'
    ],
    ufu: [
      'Resolva questões de vestibular, de preferência provas anteriores da UFU, cronometrando cerca de 3 min por questão.',
      'Corrija e anote o motivo de cada erro.',
      'Registre o resultado no app: é isso que ajusta seu cronograma.'
    ],
    reforco: [
      'Refaça as questões que você errou neste conteúdo.',
      'Estude a teoria só do ponto que falhou, com outra fonte (outro vídeo ou livro).',
      'Faça 5 questões novas parecidas.',
      'Se continuar errando, anote a dúvida para tirar com alguém.'
    ],
    mistas: [
      'Resolva questões variadas das matérias da semana.',
      'Registre acertos e erros por conteúdo.'
    ]
  };
  var ROTULOS = {
    aprender: 'Aprender (método ativo)', praticar: 'Praticar', ufu: 'Questões estilo UFU', reforco: 'Reforço',
    revisao: 'Revisão espaçada', redacao: 'Redação', leitura: 'Leitura de obra', mini: 'Mini-simulado',
    simulado: 'Simulado completo', diagnostico: 'Simulado diagnóstico', correcao: 'Correção de simulado',
    mistas: 'Questões mistas', aulas: 'Faculdade', pendencia: 'Faculdade', 'prova-fac': 'Prova da faculdade',
    facex: 'Faculdade', faculdade: 'Faculdade', fechamento: 'Fechamento', descanso: 'Descanso'
  };

  function contarFeitos(st, tipo) {
    var n = 0;
    Object.keys(st.planos).forEach(function (d) {
      (st.planos[d].itens || []).forEach(function (it) { if (it.tipo === tipo && it.status === 'feito') n++; });
    });
    return n;
  }
  function itemRedacao(st, d, segundaDaSemana) {
    var F = fase(st, d), gs = U.REDACAO.generos;
    var feitos = contarFeitos(st, 'redacao');
    if (feitos < 6 && F.id === 'base') {
      var g = gs[feitos % 6];
      return { titulo: 'Conhecer o gênero: ' + g, sub: g, detalhe: ['Leia 1 ou 2 textos-modelo de ' + g.toLowerCase() + '.', 'Identifique estrutura, interlocutor, tom e marcas obrigatórias do gênero.', 'Faça o planejamento de um texto e escreva o 1º parágrafo.', 'Confira o que dá nota zero: fuga ao tema, gênero errado e menos de 15 linhas.'] };
    }
    if (segundaDaSemana && F.id !== 'base') {
      return { titulo: 'Reescrita e correção pela grade da UFU', sub: 'Grade de 80 pontos', detalhe: ['Corrija a redação da semana pelos 5 critérios (tema 20, gênero 20, leitura 8, coesão 20, convenções 12).', 'Reescreva os parágrafos mais fracos.', 'Registre a nota na aba Desempenho, em Redação.'] };
    }
    var g2 = gs[feitos % 6];
    var tempo = F.id === 'base' ? '60' : F.id === 'construcao' ? '55' : '50';
    return { titulo: 'Escrever: ' + g2, sub: g2, detalhe: ['Escolha uma proposta (provas anteriores da UFU ou um tema atual).', 'Planeje em 10 min: tese, argumentos e interlocutor.', 'Escreva em até ' + tempo + ' min, entre 15 e 34 linhas.', 'Registre a redação em Desempenho; a nota pode vir depois.'] };
  }
  function obraAtual(st) {
    var ordem = ordemObras();
    for (var i = 0; i < ordem.length; i++) {
      var o = st.obras[ordem[i]];
      if (!o || !o.concluida) return ordem[i];
    }
    return null;
  }
  function itemLeitura(st, d) {
    var F = fase(st, d), id = obraAtual(st);
    var obra = id ? U.OBRAS.filter(function (o) { return o.id === id; })[0] : null;
    if (!U.OBRAS.length) return null;
    if (F.id === 'ufu' || F.id === 'reta' || !obra) {
      var idx = Math.floor(diff(st.inicio, d) / 7) % U.OBRAS.length;
      var ob = U.OBRAS[idx];
      return { titulo: 'Revisão de obra: ' + ob.titulo, sub: ob.autor, obra: ob.id, detalhe: ['Releia suas anotações e os trechos marcados.', 'Responda questões sobre a obra ou escreva 5 linhas sobre temas, personagens e linguagem.', 'Relacione a obra a outra do edital (tema, gênero ou época).'] };
    }
    var o = st.obras[id] || {}, meta = '';
    if (o.total) {
      var restantes = Math.max(0, o.total - (o.lidas || 0));
      var semanas = Math.max(1, Math.ceil(diff(d, metaObra(id) || addDays(d, 21)) / 7));
      var porSessao = Math.ceil(restantes / (semanas * (st.config.leituraFimDeSemana ? 2 : 1)));
      meta = 'Meta: cerca de ' + porSessao + ' páginas (faltam ' + restantes + ').';
    } else meta = 'Informe o número de páginas da sua edição na aba Obras para eu calcular a meta.';
    return { titulo: 'Ler: ' + obra.titulo, sub: obra.autor + ' · ' + obra.genero, obra: obra.id, detalhe: [meta, 'Anote em 3 linhas: o que aconteceu, quem apareceu e o tema do trecho.', 'Marque trechos que chamarem atenção pela linguagem.'] };
  }
  function itemMini(st, d) {
    var areas = U.EDICAO.miniSimulados;
    var a = areas[Math.floor(diff(st.inicio, d) / 7) % areas.length];
    return { titulo: 'Mini-simulado: ' + a.t, sub: a.q, detalhe: ['Use questões de provas anteriores da UFU.', 'Cronometre: cerca de 2,5 a 3 min por questão.', 'Registre o resultado por matéria em Desempenho.'] };
  }

  /* ------------------------------ geração do dia --------------------- */
  var _seq = 0;
  function novoId(d) { _seq = (_seq + 1) % 100000; return d.replace(/-/g, '') + '-' + Date.now().toString(36).slice(-4) + _seq.toString(36); }

  /* Devolve o índice do dia do diagnóstico que falta fazer (0, 1...) ou null. */
  function diagnosticoPendente(st, d) {
    if (st.simulados.some(function (s) { return s.tipo === 'diagnostico' && s.completo; })) return null;
    if (st.diagDispensado) return null;
    if (diff(st.inicio, d) > 21 && !(st.diagAgendado === d)) return null;
    var feitas = {}, falhas = 0, dias = U.EDICAO.diagnostico.dias;
    Object.keys(st.planos).forEach(function (pd) {
      if (pd >= d) return;
      (st.planos[pd].itens || []).forEach(function (it) {
        if (it.tipo !== 'diagnostico' || it.parte === 'C') return;
        if (it.status === 'feito') feitas[it.parte] = true;
        if (it.status === 'perdido' || it.status === 'pulado') falhas++;
      });
    });
    var agendado = st.diagAgendado && st.diagAgendado === d;
    if (falhas >= 2 && !agendado) return null;
    for (var i = 0; i < dias.length; i++) {
      if (!feitas[dias[i][0]]) return i;
    }
    return null;
  }

  function fixosPerdidosDaSemana(st, d) {
    var ws = inicioSemana(d), out = [];
    for (var x = ws; x < d; x = addDays(x, 1)) {
      var p = st.planos[x]; if (!p) continue;
      (p.itens || []).forEach(function (it) {
        if ((it.tipo === 'redacao' || it.tipo === 'leitura' || it.tipo === 'mini') && (it.status === 'perdido' || it.status === 'pulado') && !it.compensado) out.push({ d: x, it: it });
      });
    }
    return out;
  }

  function gerarDia(st, d, opt) {
    opt = opt || {};
    var c = st.config, F = fase(st, d);
    var plano = { data: d, itens: [], notas: [], fase: F.id, faseNome: F.nome, geradoEm: Date.now(), tipoDia: 'estudo' };
    var add = function (it) { it.id = novoId(d); it.status = 'pendente'; it.iniH = hm(it.ini); it.fimH = hm(it.fim); plano.itens.push(it); return it; };

    if (F.id === 'prova') {
      plano.tipoDia = 'prova';
      var PR = U.PROVA;
      if (d === c.dataProva) add({ per: 'manha', ini: toMin(PR.portoes), fim: toMin(PR.fim), tipo: 'descanso', disc: 'ger', titulo: U.EDICAO.nome, sub: 'Portões fecham às ' + PR.fecha.replace(':00', 'h').replace(':', 'h') + '. Prova das ' + PR.inicio.replace(':00', 'h') + ' às ' + PR.fim.replace(':00', 'h').replace(':', 'h') + '.', min: 0, prio: 'A', opcional: true });
      return plano;
    }
    if (simuladoCompletoEm(st, d)) {
      plano.tipoDia = 'simulado';
      var SM = U.EDICAO.simulado;
      add({ per: 'manha', ini: toMin(SM.ini), fim: toMin(SM.fim), tipo: 'simulado', disc: 'sim', titulo: SM.titulo, sub: SM.sub, detalhe: SM.detalhe.slice(), min: toMin(SM.fim) - toMin(SM.ini), prio: 'A', motivo: 'Simulados completos treinam resistência e gestão de tempo; o resultado ajusta a distribuição das próximas semanas.' });
      return plano;
    }
    if (F.id === 'vespera' && diaDeEstudo(st, d)) {
      plano.tipoDia = 'vespera';
      add({ per: 'tarde', ini: toMin('14:00'), fim: toMin('14:40'), tipo: 'revisao', disc: 'ger', titulo: U.OBRAS.length ? 'Revisão leve: fórmulas e anotações das obras' : 'Revisão leve: anotações e resumos', min: 40, prio: 'M', detalhe: ['Só leitura leve. Nada de conteúdo novo.'] });
      add({ per: 'tarde', ini: toMin('15:00'), fim: toMin('15:20'), tipo: 'descanso', disc: 'ger', titulo: 'Separar documento com foto, caneta preta e água; conferir o local de prova', min: 20, prio: 'A' });
      plano.notas.push(textoFase('vespera'));
      return plano;
    }
    if (!diaDeEstudo(st, d)) {
      plano.tipoDia = 'livre';
      if (ehFolga(st, d)) plano.notas.push('Folga programada. Descansar também faz parte do plano.');
      if (c.leituraFimDeSemana && (dow(d) === 6 || dow(d) === 0) && (F.id === 'base' || F.id === 'construcao') && obraAtual(st)) {
        var li = itemLeitura(st, d);
        add({ per: 'tarde', ini: toMin('16:00'), fim: toMin('16:40'), tipo: 'leitura', disc: 'lit', titulo: li.titulo, sub: li.sub, obra: li.obra, detalhe: li.detalhe, min: 40, prio: 'B', opcional: true, motivo: 'Opcional. São ' + U.OBRAS.length + ' obras e o bloco semanal de leitura não basta para terminá-las com folga; ler um pouco no fim de semana evita correria no último mês.' });
      }
      return plano;
    }

    /* -------- manhã: faculdade -------- */
    var manha = opt.simular ? { itens: [], tarde: [], notas: [] } : planejarManha(st, d);
    manha.itens.forEach(function (it) { add(it); });
    manha.notas.forEach(function (n) { plano.notas.push(n); });

    /* -------- unidades da semana -------- */
    var ws = inicioSemana(d), sem = obterSemana(st, ws);
    if (!sem.dias[d]) { delete st.semanas[ws]; sem = montarSemana(st, ws); }
    var unidades = JSON.parse(JSON.stringify(sem.dias[d] || []));
    var cotas = sem.cotas || {};
    /* Quando algo precisa de um bloco (correção, faculdade, compensação), ele sai da
       matéria com mais sessões na semana: matérias com uma sessão só nunca somem. */
    var alocSem = sem.aloc || {};
    // sessões que cada matéria já perdeu nesta semana (trocas ou dias mudados): quem já perdeu não perde de novo
    var perdas = {}, meio = Math.max(1, Math.floor(c.estudoMin / 2));
    for (var xd = ws; xd < d; xd = addDays(xd, 1)) {
      var tp = sem.dias[xd], pl = st.planos[xd];
      if (!tp || !pl) continue;
      var prev = {}, real = {};
      tp.forEach(function (u) { if (u.tipo === 'conteudo') prev[u.disc] = (prev[u.disc] || 0) + u.h; });
      pl.itens.forEach(function (it) { if (['aprender', 'praticar', 'ufu', 'reforco', 'mistas'].indexOf(it.tipo) >= 0) real[it.disc] = (real[it.disc] || 0) + Math.round(it.min / meio); });
      Object.keys(prev).forEach(function (k) { perdas[k] = (perdas[k] || 0) + Math.max(0, prev[k] - (real[k] || 0)); });
    }
    function idxMenorCota(filtro, permitirUnica) {
      var best = -1, bs = -1e9, bf = 0;
      unidades.forEach(function (u, i) {
        if (u.tipo !== 'conteudo' || u.h !== 2 || u.subst) return;
        if (filtro && !filtro(u)) return;
        var folga = (alocSem[u.disc] || 0) - (perdas[u.disc] || 0) - 2;
        var sc = (folga >= 2 ? 100 : 0) + folga * 3 - (cotas[u.disc] || 0) * 10;
        if (sc > bs) { bs = sc; best = i; bf = folga; }
      });
      if (best >= 0 && bf < 2 && !permitirUnica) return -1;
      return best;
    }

    // diagnóstico
    var diag = opt.simular ? null : diagnosticoPendente(st, d);
    if (diag != null) {
      var rev = unidades.filter(function (u) { return u.tipo === 'revisao'; });
      var nb = blocos(st, d).length;
      unidades = [];
      var DG = U.EDICAO.diagnostico, partesDia = DG.dias[diag], usadas = 0;
      partesDia.forEach(function (pt, j) {
        var depois = partesDia.slice(j + 1).reduce(function (s2, q) { return s2 + DG.partes[q].h; }, 0);
        var h = Math.max(1, Math.min(DG.partes[pt].h, nb * 2 - 1 - depois - usadas));
        unidades.push({ tipo: 'diagnostico', h: h, parte: pt }); usadas += h;
      });
      if (nb * 2 - usadas >= 1) unidades.push({ tipo: 'diagnostico', h: nb * 2 - usadas, parte: 'C' });
      plano.notas.push('Simulado diagnóstico' + (DG.dias.length > 1 ? ' (parte ' + (diag + 1) + ' de ' + DG.dias.length + ')' : '') + '. Os erros não são fracasso: eles mostram onde começar.');
      void rev;
    } else {
      // correção do simulado de sábado
      var sab = addDays(d, -((dow(d) + 1) % 7));
      if (dow(d) !== 6 && st.config.sabadoSimulado && datasSimuladoCompleto(st).indexOf(sab) >= 0 && diff(sab, d) <= 3) {
        var jaCorrigiu = false;
        for (var x = addDays(sab, 1); x < d; x = addDays(x, 1)) {
          if (st.planos[x] && st.planos[x].itens.some(function (it) { return it.tipo === 'correcao'; })) jaCorrigiu = true;
        }
        var pSab = st.planos[sab];
        var fezSimulado = opt.simular || (pSab && pSab.itens.some(function (it) { return it.tipo === 'simulado' && it.status === 'feito'; }));
        if (!jaCorrigiu && fezSimulado) {
          var ic = idxMenorCota();
          if (ic >= 0) { unidades[ic] = { tipo: 'correcao', h: 2, subst: true }; plano.notas.push('Correção do simulado de sábado no lugar de uma sessão de ' + U.disc(sem.dias[d][ic].disc).nome + '.'); }
        }
      }
      // faculdade na tarde (no máximo 1 bloco)
      if (manha.tarde.length) {
        var ped = manha.tarde[0], ifac = idxMenorCota(null, true);
        if (ifac >= 0) {
          var trocada = unidades[ifac].disc;
          unidades[ifac] = { tipo: 'faculdade', h: 2, subst: true, pend: ped.p.id, titulo: (ped.p.tipo === 'prova' ? 'Preparação para a prova: ' : rotuloTipo(ped.p.tipo) + ': ') + ped.p.nome, sub: ped.p.disciplina || '', motivo: ped.motivo + ' A manhã não comporta tudo, então 1 bloco da tarde vai para isso hoje. A UFU continua nos outros blocos.' };
          plano.notas.push('Prazo da faculdade apertado: 1 bloco da tarde (no lugar de ' + U.disc(trocada).nome + ') vai para "' + ped.p.nome + '". Os outros blocos seguem para a UFU.');
        }
      }
      // reforço
      var dif = Object.keys(st.topicos).filter(function (id) { var x2 = st.topicos[id]; return x2.dif && diff(x2.dif, d) <= 10 && diff(x2.dif, d) >= 0 && x2.n <= 3 && x2.refUlt !== addDays(d, -1); });
      dif.sort(function (a, b) { return st.topicos[b].dif < st.topicos[a].dif ? -1 : 1; });
      if (dif.length) {
        var mp = todosTopicos(st).mapa, tr = mp[dif[0]];
        if (tr) {
          var ir = idxMenorCota(function (u) { return u.disc === tr.disc; }, true);
          var trocou = null;
          // sem sessão da matéria hoje: o reforço espera o próximo dia dela (no máximo 10 dias),
          // a não ser que já esteja esperando há 3 dias ou mais
          if (ir < 0 && diff(st.topicos[tr.id].dif, d) >= 3) { ir = idxMenorCota(); if (ir >= 0) trocou = unidades[ir].disc; }
          if (ir >= 0) {
            unidades[ir] = { tipo: 'reforco', h: 2, subst: true, disc: tr.disc, top: tr.id };
            plano.notas.push('Reforço em ' + tr.sub + ' (' + U.disc(tr.disc).nome + '): erros recentes nesse conteúdo.' + (trocou && trocou !== tr.disc ? ' Entrou no lugar de uma sessão de ' + U.disc(trocou).nome + '.' : ''));
          }
        }
      }
      // compensar fixo perdido na semana
      var perdidos = opt.simular ? [] : fixosPerdidosDaSemana(st, d);
      if (perdidos.length) {
        var pf = perdidos[0];
        var jaTem = unidades.some(function (u) { return u.tipo === pf.it.tipo; });
        if (!jaTem) {
          var ip = idxMenorCota();
          if (ip >= 0) {
            unidades[ip] = { tipo: pf.it.tipo, h: 2, subst: true, compensa: pf.it.id, compensaData: pf.d };
            plano.notas.push(ROTULOS[pf.it.tipo] + ' que ficou para trás em ' + br(pf.d) + ' foi remarcada para hoje (só uma por dia, para não acumular).');
          }
        }
      }
      // revisões
      var venc = gruposRevisao(st, d);
      var hRev = unidades.filter(function (u) { return u.tipo === 'revisao'; }).reduce(function (s, u) { return s + u.h; }, 0);
      if (venc.length > hRev * 4 + 2 && hRev < 3) {
        var liberou = false, im = -1;
        unidades.forEach(function (u, i) { if (im < 0 && u.tipo === 'mistas') im = i; });
        if (im >= 0) { unidades.splice(im, 1); liberou = true; }
        else {
          var i2 = idxMenorCota();
          if (i2 >= 0) { unidades[i2] = { tipo: 'conteudo', disc: unidades[i2].disc, h: 1, subst: true }; liberou = true; }
        }
        if (liberou) {
          unidades.forEach(function (u) { if (u.tipo === 'revisao') u.h += 1; });
          plano.notas.push(venc.length + ' revisões na fila: hoje há meio bloco a mais de revisão. As outras seguem por ordem de vencimento, sem criar blocos extras.');
        }
      }
    }

    /* -------- ordenar unidades e encaixar nos blocos -------- */
    var conteudosH2 = unidades.filter(function (u) { return (u.tipo === 'conteudo' || u.tipo === 'reforco' || u.tipo === 'correcao' || u.tipo === 'faculdade') && u.h === 2; });
    var A = conteudosH2.filter(function (u) { return u.disc && AREA_EXATA[u.disc]; }).sort(function (a, b) { return ORDEM_DIFICULDADE[a.disc] - ORDEM_DIFICULDADE[b.disc]; });
    var B = conteudosH2.filter(function (u) { return !(u.disc && AREA_EXATA[u.disc]); }).sort(function (a, b) { return (ORDEM_DIFICULDADE[a.disc] || 20) - (ORDEM_DIFICULDADE[b.disc] || 20); });
    var seq = [];
    while (A.length || B.length) { if (A.length) seq.push(A.shift()); if (B.length) seq.push(B.shift()); }
    var diagU = unidades.filter(function (u) { return u.tipo === 'diagnostico'; });
    var fixU = unidades.filter(function (u) { return ['redacao', 'leitura', 'mini'].indexOf(u.tipo) >= 0; });
    var singles = unidades.filter(function (u) { return (u.tipo === 'conteudo' && u.h === 1) || u.tipo === 'mistas'; });
    var revU = unidades.filter(function (u) { return u.tipo === 'revisao'; });
    var hRevTot = revU.reduce(function (s, u) { return s + u.h; }, 0);

    var bl = blocos(st, d), half = Math.floor(c.estudoMin / 2);
    var slots = []; // cada slot: {bloco, meia, unidade, h}
    var ordem = diagU.concat(seq);
    // pares de singles (exceto um que vai junto da revisão se a revisão for ímpar)
    var singlesRev = [];
    if (hRevTot % 2 === 1 && singles.length) singlesRev.push(singles.pop());
    var pares = [];
    while (singles.length >= 2) pares.push([singles.shift(), singles.shift()]);
    if (singles.length) pares.push([singles.shift(), { tipo: 'mistas', h: 1 }]);
    var fila = [];
    ordem.forEach(function (u) { fila.push({ us: [u] }); });
    pares.forEach(function (p) { fila.push({ us: p }); });
    fixU.forEach(function (u) { fila.push({ us: [u] }); });
    // revisões no fim
    var revBlocos = [];
    var hr = hRevTot;
    while (hr > 0) {
      if (hr >= 2) { revBlocos.push({ us: [{ tipo: 'revisao', h: 2 }] }); hr -= 2; }
      else { revBlocos.push({ us: [{ tipo: 'revisao', h: 1 }, singlesRev[0] || { tipo: 'mistas', h: 1 }] }); hr -= 1; }
    }
    var todas = fila.concat(revBlocos);
    // diagnóstico ocupa vários blocos seguidos
    var bi = 0, excluir = {}, revList = opt.semRevisoes ? [] : gruposRevisao(st, d), revUsadas = 0;
    var minutosDisc = {};
    function itemDeUnidade(u, ini, fim, per) {
      var min = fim - ini;
      if (u.tipo === 'conteudo' || u.tipo === 'reforco' || (u.tipo === 'mistas' && u.disc)) {
        var disc = u.disc, esc;
        if (u.tipo === 'reforco') esc = { tops: [todosTopicos(st).mapa[u.top]], tipo: 'reforco' };
        else esc = escolherTopicos(st, disc, d, excluir, min);
        esc.tops.forEach(function (t) { excluir[t.id] = 1; });
        var tops = esc.tops.map(function (t) { return t.id; });
        var t0 = esc.tops[0];
        var titulo = t0 ? (esc.tops.length > 1 ? esc.tops.map(function (t) { return t.sub; }).join(' + ') : t0.sub) : 'Questões mistas de ' + U.disc(disc).nome;
        var motivo = '';
        if (t0) {
          var x0 = getT(st, t0.id);
          if (esc.tipo === 'reforco') motivo = 'Você errou bastante esse conteúdo recentemente; o reforço vem antes de seguir.';
          else if (x0.n === 2 && (x0.min || 0) > 0) motivo = 'Continuação: você já começou este conteúdo (' + Math.round(x0.min) + ' min investidos).';
          else if (esc.tipo === 'ufu') motivo = 'Todos os conteúdos liberados desta matéria já estão no nível 3 ou 4; agora é treino no estilo da prova.';
          else motivo = 'Próximo da sequência de ' + U.disc(disc).nome + ' (prioridade ' + U.PRIORIDADES[t0.prio].toLowerCase() + ')' + (t0.pre.length ? ', com pré-requisitos já iniciados.' : '.');
          var mp2 = todosTopicos(st).mapa, fora = t0.pre.filter(function (p) { return mp2[p] && mp2[p].disc !== t0.disc && nivel(st, p) < 2; });
          if (fora.length) motivo += ' Usa ' + mp2[fora[0]].sub + ' (' + U.disc(mp2[fora[0]].disc).nome + '): revise o básico se precisar.';
        }
        minutosDisc[disc] = (minutosDisc[disc] || 0) + min;
        return { per: per, ini: ini, fim: fim, tipo: esc.tipo, disc: disc, tops: tops, titulo: titulo, sub: t0 ? t0.conteudo : '', detalhe: PASSOS[esc.tipo] || PASSOS.mistas, min: min, prio: t0 ? t0.prio : 'M', motivo: motivo };
      }
      if (u.tipo === 'revisao') {
        var cabe = Math.max(1, Math.floor(min / 6));
        var grs = revList.slice(revUsadas, revUsadas + cabe); revUsadas += grs.length;
        var ids = [];
        grs.forEach(function (g) { g.ids.forEach(function (i) { ids.push(i); }); });
        if (!ids.length) {
          // sem revisões vencidas: questões mistas da matéria com menos tempo hoje
          var ks = OBJETIVAS.slice().sort(function (a, b) { return (cotas[b] || 0) - (cotas[a] || 0); });
          var alvo = ks.filter(function (k) { return !minutosDisc[k]; })[0] || ks[0];
          return itemDeUnidade({ tipo: 'mistas', disc: alvo }, ini, fim, per);
        }
        var mp3 = todosTopicos(st).mapa;
        return { per: per, ini: ini, fim: fim, tipo: 'revisao', disc: grs[0].disc, tops: ids,
          grupos: grs.map(function (g) { return { disc: g.disc, conteudo: g.conteudo, ids: g.ids }; }),
          titulo: 'Revisões: ' + grs.map(function (g) { return g.conteudo; }).join('; '),
          sub: grs.map(function (g) { return U.disc(g.disc).nome; }).join(', '),
          detalhe: ['Para cada conteúdo, escreva o que lembra antes de olhar o material (recordação ativa).', 'Resolva 2 a 4 questões rápidas de cada.', 'Avalie: lembrei bem, mais ou menos ou esqueci. A próxima revisão é marcada conforme a sua resposta.'],
          min: min, prio: 'A',
          motivo: 'Revisão espaçada (1, 7 e 30 dias no nível 2; mais espaçada nos níveis 3 e 4): ' + grs.map(function (g) { return g.conteudo + (g.rv < d ? ' (vencida desde ' + br(g.rv) + ')' : ''); }).slice(0, 3).join(', ') + '.' };
      }
      if (u.tipo === 'mistas') {
        var ks2 = OBJETIVAS.slice().sort(function (a, b) { return (cotas[b] || 0) - (cotas[a] || 0); });
        var alvo2 = ks2.filter(function (k) { return !minutosDisc[k]; })[0] || ks2[0];
        return itemDeUnidade({ tipo: 'mistas', disc: alvo2 }, ini, fim, per);
      }
      if (u.tipo === 'redacao') {
        var segunda = plano.itens.some(function (it) { return it.tipo === 'redacao'; }) || (function () {
          for (var y = inicioSemana(d); y < d; y = addDays(y, 1)) if (st.planos[y] && st.planos[y].itens.some(function (it) { return it.tipo === 'redacao' && it.status === 'feito'; })) return true;
          return false;
        })();
        var r = itemRedacao(st, d, segunda);
        return { per: per, ini: ini, fim: fim, tipo: 'redacao', disc: 'red', titulo: r.titulo, sub: r.sub, detalhe: r.detalhe, min: min, prio: 'A', compensa: u.compensa, motivo: u.compensa ? 'Remarcada: ficou pendente em ' + br(u.compensaData) + '.' : (c.pesos.red > 1 ? 'Redação tem peso ' + c.pesos.red + ' no seu curso e pode eliminar: prática semanal com evolução gradual.' : 'A redação pode eliminar: prática semanal com evolução gradual.') };
      }
      if (u.tipo === 'leitura') {
        var l = itemLeitura(st, d);
        if (!l) return itemDeUnidade({ tipo: 'mistas' }, ini, fim, per);
        return { per: per, ini: ini, fim: fim, tipo: 'leitura', disc: 'lit', titulo: l.titulo, sub: l.sub, obra: l.obra, detalhe: l.detalhe, min: min, prio: 'A', compensa: u.compensa, motivo: u.compensa ? 'Remarcada: ficou pendente em ' + br(u.compensaData) + '.' : 'As ' + U.OBRAS.length + ' obras obrigatórias são lidas com antecedência, uma por vez, para sobrar o último mês para revisão.' };
      }
      if (u.tipo === 'mini') {
        var mm = itemMini(st, d);
        return { per: per, ini: ini, fim: fim, tipo: 'mini', disc: 'sim', titulo: mm.titulo, sub: mm.sub, detalhe: mm.detalhe, min: min, prio: 'A', compensa: u.compensa, motivo: u.compensa ? 'Remarcado: ficou pendente em ' + br(u.compensaData) + '.' : 'Mini-simulado por área para medir a evolução e ajustar a distribuição.' };
      }
      if (u.tipo === 'correcao') {
        return { per: per, ini: ini, fim: fim, tipo: 'correcao', disc: 'sim', titulo: 'Correção do simulado de sábado', sub: 'Refazer os erros', detalhe: ['Refaça todas as questões que errou, sem olhar a resolução primeiro.', 'Para cada erro, anote o conteúdo e o tipo de erro.', 'Registre as questões por conteúdo em Desempenho: os erros viram reforço automático.'], min: min, prio: 'A', motivo: 'Corrigir logo depois do simulado é o que transforma erro em aprendizado.' };
      }
      if (u.tipo === 'faculdade') {
        return { per: per, ini: ini, fim: fim, tipo: 'faculdade', disc: 'fac', pend: u.pend, titulo: u.titulo, sub: u.sub, detalhe: ['Foque nos exercícios e no conteúdo que mais cai.'], min: min, prio: 'A', motivo: u.motivo };
      }
      if (u.tipo === 'diagnostico') {
        var partes = U.EDICAO.diagnostico.partes[u.parte];
        return { per: per, ini: ini, fim: fim, tipo: 'diagnostico', parte: u.parte, disc: u.parte === 'R' ? 'red' : 'sim', titulo: partes.titulo, sub: partes.sub, detalhe: partes.detalhe.slice(), min: min, prio: 'A', motivo: 'Antes do cronograma definitivo: descobrir o nível inicial em cada matéria. O resultado ajusta a distribuição a partir da semana seguinte.' };
      }
      return null;
    }
    todas.forEach(function (g) {
      var hTot = g.us.reduce(function (s, u) { return s + u.h; }, 0);
      if (g.us.length === 1 && g.us[0].tipo === 'diagnostico' && hTot > 2) {
        // ocupa ceil(h/2) blocos contíguos, usando as pausas como pausas
        var nbl = Math.ceil(hTot / 2);
        var bs = bl.slice(bi, bi + nbl); if (!bs.length) return;
        var it = itemDeUnidade(g.us[0], bs[0].ini, bs[bs.length - 1].fim, bs[0].per);
        it.min = bs.reduce(function (s, b) { return s + (b.fim - b.ini); }, 0);
        it.detalhe = it.detalhe.concat(['Faça as pausas de ' + c.pausaMin + ' min normalmente entre os blocos.']);
        add(it); bi += nbl; return;
      }
      var b = bl[bi]; if (!b) return;
      if (g.us.length === 1) {
        var it1 = itemDeUnidade(g.us[0], b.ini, b.fim, b.per);
        if (it1) add(it1);
      } else {
        var m1 = b.ini + half;
        var a1 = itemDeUnidade(g.us[0], b.ini, m1, b.per), a2 = itemDeUnidade(g.us[1], m1, b.fim, b.per);
        if (a1) add(a1); if (a2) add(a2);
      }
      bi++;
    });
    // blocos sobrando (ex.: troca de configuração): questões mistas
    while (bi < bl.length) { var bx = bl[bi++]; var ix = itemDeUnidade({ tipo: 'mistas' }, bx.ini, bx.fim, bx.per); if (ix) add(ix); }
    // fechamento
    var ultimo = bl[bl.length - 1];
    if (ultimo && toMin(c.tardeFim) - ultimo.fim >= 5) {
      add({ per: 'tarde', ini: ultimo.fim, fim: toMin(c.tardeFim), tipo: 'fechamento', disc: 'ger', titulo: 'Fechamento do dia', sub: 'Registrar questões, níveis e pendências', detalhe: ['Conclua no app o que fez hoje (ou marque "não consegui").', 'Registre questões e acertos: é isso que ajusta o cronograma de amanhã.'], min: toMin(c.tardeFim) - ultimo.fim, prio: 'M', opcional: true });
    }
    plano.itens.sort(function (a, b) { return a.ini - b.ini; });
    plano.itens.forEach(function (it) { it.iniH = hm(it.ini); it.fimH = hm(it.fim); });
    if (!opt.simular) {
      var dRev = gruposRevisao(st, d).length - revUsadas;
      if (dRev > 0) plano.notas.push(dRev + (dRev === 1 ? ' revisão continua' : ' revisões continuam') + ' na fila, por ordem de vencimento.');
    }
    return plano;
  }

  /* ------------------------ ciclo diário / registro ------------------ */
  function avaliarDiasAnteriores(st, d) {
    var notas = [];
    Object.keys(st.planos).sort().forEach(function (pd) {
      if (pd >= d) return;
      var p = st.planos[pd];
      if (p.avaliado) return;
      var perdidos = [];
      p.itens.forEach(function (it) {
        if (it.status === 'pendente' && !it.opcional) { it.status = 'perdido'; perdidos.push(it); }
      });
      p.avaliado = true;
      if (perdidos.length && diff(pd, d) <= 3) {
        var mp = todosTopicos(st).mapa;
        var nomes = perdidos.filter(function (it) { return it.per !== 'manha'; }).map(function (it) {
          return it.tops && it.tops[0] && mp[it.tops[0]] ? U.disc(it.disc).nome + ' (' + mp[it.tops[0]].sub.split(':')[0] + ')' : ROTULOS[it.tipo] || it.titulo;
        });
        if (nomes.length) notas.push('Em ' + br(pd) + ' ficaram sem concluir: ' + nomes.slice(0, 4).join(', ') + (nomes.length > 4 ? '…' : '') + '. Conteúdos continuam como próximos da fila (sem dobrar o dia); redação, leitura e mini-simulado são remarcados um por dia dentro da semana.');
      }
    });
    return notas;
  }
  function registrarDiario(st, d, msgs) {
    if (!msgs || !msgs.length) return;
    st.diario.unshift({ d: d, t: Date.now(), msgs: msgs });
    if (st.diario.length > 120) st.diario.length = 120;
  }
  function garantirPlano(st, d) {
    if (st.planos[d]) return st.planos[d];
    var notas = d === hoje() ? avaliarDiasAnteriores(st, d) : [];
    var ws = inicioSemana(d), novaSemana = !st.semanas[ws];
    var p = gerarDia(st, d);
    if (novaSemana && st.semanas[ws]) {
      registrarDiario(st, d, ['Semana de ' + br(ws) + ' planejada (fase ' + fase(st, ws).nome + ').'].concat(st.semanas[ws].motivos));
      p.notas = st.semanas[ws].motivos.slice(0, 3).concat(p.notas);
    }
    p.notas = notas.concat(p.notas);
    st.planos[d] = p;
    if (p.notas.length) registrarDiario(st, d, p.notas);
    limparPlanosAntigos(st);
    return p;
  }
  function limparPlanosAntigos(st) {
    var lim = addDays(hoje(), -120);
    Object.keys(st.planos).forEach(function (pd) { if (pd < lim) delete st.planos[pd]; });
    Object.keys(st.semanas).forEach(function (w) { if (w < addDays(lim, -7)) delete st.semanas[w]; });
  }
  function replanejarRestante(st, d, agoraMin, motivo, manterIds) {
    manterIds = manterIds || [];
    var antigo = st.planos[d];
    var novo = gerarDia(st, d);
    if (!antigo) { st.planos[d] = novo; return novo; }
    var manter = antigo.itens.filter(function (it) { return it.status !== 'pendente' || it.fim <= agoraMin || it.ini < agoraMin || manterIds.indexOf(it.id) >= 0; });
    var novos = novo.itens.filter(function (it) {
      if (it.ini < agoraMin) return false;
      return !manter.some(function (k) { return it.ini < k.fim && k.ini < it.fim; });
    });
    antigo.itens = manter.concat(novos).sort(function (a, b) { return a.ini - b.ini; });
    var msgs = [(motivo || 'Replanejado') + ': atividades a partir de ' + hm(agoraMin) + ' recalculadas com seus dados atuais.'];
    var vistos = {};
    antigo.notas = msgs.concat(novo.notas).concat(antigo.notas).filter(function (n) {
      var k = n.replace(/a partir de \d\d:\d\d/, '');
      if (vistos[k]) return false; vistos[k] = 1; return true;
    }).slice(0, 8);
    antigo.geradoEm = Date.now();
    registrarDiario(st, d, msgs);
    return antigo;
  }
  function invalidarFuturo(st, desde) {
    Object.keys(st.semanas).forEach(function (w) { if (addDays(w, 6) >= desde) delete st.semanas[w]; });
    Object.keys(st.planos).forEach(function (pd) { if (pd > desde) delete st.planos[pd]; });
  }

  function acharItem(st, d, id) {
    var p = st.planos[d]; if (!p) return null;
    for (var i = 0; i < p.itens.length; i++) if (p.itens[i].id === id) return p.itens[i];
    return null;
  }
  /* resultado: { minutos, questoes:{total,acertos,erros:{},obs}, nivel, revisoes:{id:'bem'|'medio'|'mal'}, paginas, pendFeitaTotal } */
  function copia(o) { return o == null ? null : JSON.parse(JSON.stringify(o)); }
  function novoDesfazer(st) { return { topicos: {}, questoes: [], pend: null, obra: null, redacoes: [], simulados: [], compensa: null }; }
  function guardarTopico(st, snap, id) { if (id && !(id in snap.topicos)) snap.topicos[id] = copia(st.topicos[id] || null); }
  function concluirItem(st, d, id, res) {
    res = res || {};
    var it = acharItem(st, d, id); if (!it) return null;
    if (it.status === 'feito') return { item: it, sugestoes: [] };
    var min = Math.max(0, res.minutos != null ? +res.minutos || 0 : it.min);
    var snap = novoDesfazer(st);
    (it.tops || []).forEach(function (t) { guardarTopico(st, snap, t); });
    if (res.questoes && res.questoes.top) guardarTopico(st, snap, res.questoes.top);
    if (it.tipo === 'leitura' && it.obra) { guardarTopico(st, snap, 'lit.obra.' + it.obra + '.leitura'); snap.obra = { id: it.obra, antes: copia(st.obras[it.obra] || null) }; }
    if (it.pend) { var p0 = st.pendencias.filter(function (x) { return x.id === it.pend; })[0]; if (p0) snap.pend = { id: p0.id, antes: copia(p0) }; }
    it.desfazer = snap;
    it.status = 'feito'; it.feitoEm = Date.now(); it.minReal = min;
    var sugestoes = [];
    if (it.compensa) {
      snap.compensa = it.compensa;
      Object.keys(st.planos).forEach(function (pd) { st.planos[pd].itens.forEach(function (x) { if (x.id === it.compensa) x.compensado = true; }); });
    }
    if (['aprender', 'praticar', 'ufu', 'reforco', 'mistas'].indexOf(it.tipo) >= 0 && it.tops && it.tops.length) {
      var porTop = min / it.tops.length;
      it.tops.forEach(function (tid) {
        var x = registrarEstudo(st, tid, porTop, d, false);
        if (it.tipo === 'reforco' && x) {
          delete x.dif;
          if (!x.refIni || diff(x.refIni, d) > 10) { x.refIni = d; x.refN = 0; }
          x.refN = (x.refN || 0) + 1; x.refUlt = d;
        }
      });
    }
    if (it.tipo === 'revisao' && it.tops) {
      it.tops.forEach(function (tid) { registrarRevisao(st, tid, (res.revisoes && res.revisoes[tid]) || 'bem', d); });
    }
    if (res.questoes && +res.questoes.total > 0) {
      var tq = Math.max(1, Math.round(+res.questoes.total)), aq = Math.max(0, Math.min(tq, Math.round(+res.questoes.acertos || 0)));
      var q = registrarQuestoes(st, { data: d, disc: it.disc, top: res.questoes.top || (it.tops && it.tops[0]) || '', total: tq, acertos: aq, erros: res.questoes.erros || {}, obs: res.questoes.obs || '', origem: it.tipo });
      snap.questoes.push(q.q.id);
      if (q.sugestao) sugestoes.push(q.sugestao);
    }
    if (res.nivel && it.tops && it.tops[0]) mudarNivel(st, it.tops[0], +res.nivel, d);
    if (it.tipo === 'leitura' && it.obra && res.paginas) {
      var o = st.obras[it.obra] = st.obras[it.obra] || {};
      o.lidas = Math.min(o.total || 1e9, (o.lidas || 0) + (+res.paginas));
      if (o.total && o.lidas >= o.total) o.concluida = true;
      var lt = 'lit.obra.' + it.obra + '.leitura';
      registrarEstudo(st, lt, min, d, false);
    }
    if (it.pend) {
      var p = st.pendencias.filter(function (x) { return x.id === it.pend; })[0];
      if (p) { p.feitoMin = (p.feitoMin || 0) + min; if (res.pendFeitaTotal) { p.feita = true; p.feitaEm = d; } }
    }
    return { item: it, sugestoes: sugestoes };
  }
  function pularItem(st, d, id, motivo) {
    var it = acharItem(st, d, id); if (!it) return null;
    it.desfazer = novoDesfazer(st);
    (it.tops || []).forEach(function (t) { guardarTopico(st, it.desfazer, t); });
    it.status = 'pulado'; it.motivoPulo = motivo || '';
    return it;
  }
  /* desfaz a conclusão: devolve níveis, minutos, revisões, questões, páginas e pendência ao estado anterior */
  function desfazerItem(st, d, id) {
    var it = acharItem(st, d, id); if (!it) return null;
    var sn = it.desfazer;
    if (sn) {
      Object.keys(sn.topicos).forEach(function (t) { if (sn.topicos[t]) st.topicos[t] = sn.topicos[t]; else delete st.topicos[t]; });
      if (sn.questoes.length) st.questoes = st.questoes.filter(function (q) { return sn.questoes.indexOf(q.id) < 0; });
      if (sn.redacoes.length) st.redacoes = st.redacoes.filter(function (r) { return sn.redacoes.indexOf(r.id) < 0; });
      sn.simulados.forEach(function (x) {
        st.simulados = st.simulados.filter(function (s2) { return s2.id !== x.id; });
        if (x.antes) st.simulados.push(x.antes);
      });
      if (sn.obra) { if (sn.obra.antes) st.obras[sn.obra.id] = sn.obra.antes; else delete st.obras[sn.obra.id]; }
      if (sn.pend && sn.pend.antes) st.pendencias = st.pendencias.map(function (x) { return x.id === sn.pend.id ? sn.pend.antes : x; });
      if (sn.compensa) Object.keys(st.planos).forEach(function (pd) { st.planos[pd].itens.forEach(function (x) { if (x.id === sn.compensa) delete x.compensado; }); });
      delete it.desfazer;
    }
    it.status = 'pendente';
    delete it.feitoEm; delete it.minReal; delete it.motivoPulo;
    return it;
  }

  function registrarQuestoes(st, q) {
    q.id = q.id || ('q' + Date.now().toString(36) + Math.random().toString(36).slice(2, 5));
    st.questoes.push(q);
    var out = { q: q, sugestao: null };
    if (q.top) {
      var x = st.topicos[q.top] || null, taxa = q.total ? q.acertos / q.total : 0;
      if (q.total >= 4 && taxa < 0.5) {
        x = setT(st, q.top);
        if (x.refN >= 2 && x.refIni && diff(x.refIni, q.data) <= 10) {
          x.travado = q.data; delete x.dif;
          out.sugestao = { tipo: 'travado', top: q.top, texto: 'Este conteúdo continua difícil mesmo depois de 2 reforços. Vale trocar de fonte (outro professor, outro livro) ou levar a dúvida a alguém. O plano segue para os próximos conteúdos e este volta na revisão.' };
        } else {
          x.dif = q.data;
          out.sugestao = { tipo: 'reforco', top: q.top, texto: 'Aproveitamento de ' + Math.round(taxa * 100) + '%: um reforço neste conteúdo entra nos próximos dias.' };
        }
      }
      else if (x && x.dif && taxa >= 0.7) delete x.dif;
      var hist = st.questoes.filter(function (z) { return z.top === q.top; }).slice(-4);
      var tt = 0, aa = 0; hist.forEach(function (z) { tt += +z.total; aa += +z.acertos; });
      var n = nivel(st, q.top);
      if (n === 2 && tt >= 8 && aa / tt >= 0.7) out.sugestao = { tipo: 'nivel', top: q.top, para: 3, texto: 'Você acertou ' + Math.round(aa / tt * 100) + '% em ' + tt + ' questões. Subir para o nível 3 (aprendido, preciso praticar)?' };
      else if (n === 3 && tt >= 10 && aa / tt >= 0.85) out.sugestao = { tipo: 'nivel', top: q.top, para: 4, texto: 'Você acertou ' + Math.round(aa / tt * 100) + '% em ' + tt + ' questões. Já é domínio (nível 4)?' };
      else if (n >= 3 && tt >= 6 && aa / tt < 0.45) out.sugestao = { tipo: 'nivel', top: q.top, para: 2, texto: 'Aproveitamento de ' + Math.round(aa / tt * 100) + '% nas últimas questões. Voltar para o nível 2 por enquanto?' };
    }
    return out;
  }

  /* ---------------------------- caderno de erros --------------------- */
  /* Cada erro anotado volta para ser refeito depois de 1, 3, 7 e 21 dias.
     Acertou nas quatro vezes seguidas: resolvido. Errou de novo: volta
     para o dia seguinte, e o conteúdo dele entra na revisão do planejador. */
  var INTERVALOS_ERRO = [1, 3, 7, 21];
  function anotarErro(st, e, d) {
    e.id = e.id || ('e' + Date.now().toString(36) + Math.random().toString(36).slice(2, 5));
    e.criado = e.criado || d;
    e.fase = 0; e.prox = addDays(d, INTERVALOS_ERRO[0]); e.hist = []; e.resolvido = null;
    st.erros.push(e);
    return e;
  }
  function revisarErro(st, id, ok, d) {
    var e = st.erros.filter(function (x) { return x.id === id; })[0];
    if (!e) return null;
    e.hist.push({ d: d, ok: !!ok });
    if (ok) {
      e.fase++;
      if (e.fase >= INTERVALOS_ERRO.length) { e.resolvido = d; e.prox = null; }
      else e.prox = addDays(d, INTERVALOS_ERRO[e.fase]);
    } else {
      e.fase = 0; e.prox = addDays(d, 1); e.resolvido = null;
      var x = e.top && st.topicos[e.top];
      if (x && x.n >= 2 && (!x.rv || x.rv > addDays(d, 1))) x.rv = addDays(d, 1);
    }
    return e;
  }
  function errosParaRever(st, d) {
    return st.erros.filter(function (e) { return !e.resolvido && e.prox && e.prox <= d; })
      .sort(function (a, b) { return a.prox < b.prox ? -1 : a.prox > b.prox ? 1 : (a.criado < b.criado ? -1 : 1); });
  }

  /* -------------------------- cartões de memória -------------------- */
  /* Frente e verso, com revisão espaçada. O cartão novo entra na revisão
     no dia em que é criado (até o limite de novos por dia). Na revisão:
     Errei volta amanhã (e o conteúdo entra na revisão do planejador, como
     no caderno de erros); Difícil cresce devagar; Fácil cresce rápido.
     O intervalo não passa de 60 dias. */
  var CARTAO_MAX_DIAS = 60;
  function novoCartao(st, c, d) {
    c.id = c.id || ('k' + Date.now().toString(36) + Math.random().toString(36).slice(2, 5));
    c.criado = c.criado || d;
    c.intervalo = 0; c.prox = c.criado; c.hist = []; c.novo = true;
    st.cartoes.push(c);
    return c;
  }
  function proximoIntervalo(c, r) {
    var iv = c.novo ? 0 : (c.intervalo || 1);
    if (r === 'errei') return 1;
    if (r === 'dificil') return Math.min(CARTAO_MAX_DIAS, c.novo ? 1 : Math.max(iv + 1, Math.round(iv * 1.3)));
    return Math.min(CARTAO_MAX_DIAS, c.novo ? 3 : Math.max(iv + 2, Math.round(iv * 2.5)));
  }
  function revisarCartao(st, id, r, d) {
    var c = st.cartoes.filter(function (x) { return x.id === id; })[0];
    if (!c) return null;
    var iv = proximoIntervalo(c, r);
    c.hist.push({ d: d, r: r }); c.novo = false; c.intervalo = iv; c.prox = addDays(d, iv);
    if (r === 'errei') {
      var x = c.top && st.topicos[c.top];
      if (x && x.n >= 2 && (!x.rv || x.rv > addDays(d, 1))) x.rv = addDays(d, 1);
    }
    return c;
  }
  function novosIntroduzidos(st, d) {
    return st.cartoes.filter(function (c) { return c.hist.length && c.hist[0].d === d; }).length;
  }
  /* os cartões de hoje: os que venceram e, depois, os novos que cabem no limite do dia */
  function cartoesParaRever(st, d) {
    var cs = st.cartoes || [];
    var vencidos = cs.filter(function (c) { return !c.novo && c.prox <= d; })
      .sort(function (a, b) { return a.prox < b.prox ? -1 : a.prox > b.prox ? 1 : 0; });
    var limite = st.config.cartoesNovosDia == null ? 15 : st.config.cartoesNovosDia;
    var vagas = Math.max(0, limite - novosIntroduzidos(st, d));
    var novos = cs.filter(function (c) { return c.novo && c.prox <= d; })
      .sort(function (a, b) { return a.criado < b.criado ? -1 : a.criado > b.criado ? 1 : 0; }).slice(0, vagas);
    return vencidos.concat(novos);
  }

  /* ------------------------------- projeção -------------------------- */
  function projetar(st, ateData) {
    var sim = JSON.parse(JSON.stringify(st));
    sim.planos = {}; sim.pendencias = [];
    var fim = ateData || addDays(st.config.dataProva, -1);
    var d = addDays(hoje(), 1), semanas = {}, guard = 0, planos = {};
    while (d <= fim && guard++ < 400) {
      var p = gerarDia(sim, d, { simular: true });
      var ws = inicioSemana(d);
      var S = semanas[ws] = semanas[ws] || { ws: ws, fase: fase(sim, ws).nome, novos: [], pratica: [], revisoes: 0, redacoes: 0, leituras: 0, simulados: 0, minutos: {}, dias: {} };
      S.dias[d] = p.itens.filter(function (it) { return it.per === 'tarde' || it.tipo === 'simulado' || it.per === 'manha'; }).map(function (it) {
        return { ini: it.iniH, tipo: it.tipo, disc: it.disc, titulo: it.titulo, opcional: !!it.opcional };
      });
      p.itens.forEach(function (it) {
        if (it.opcional && it.tipo !== 'leitura') return;
        if (['aprender', 'praticar', 'ufu', 'mistas'].indexOf(it.tipo) >= 0 && it.tops) {
          it.tops.forEach(function (tid) {
            var antes = nivel(sim, tid);
            registrarEstudo(sim, tid, it.min / it.tops.length, d, true);
            if (antes === 1) S.novos.push(tid); else S.pratica.push(tid);
          });
          S.minutos[it.disc] = (S.minutos[it.disc] || 0) + it.min;
        } else if (it.tipo === 'revisao' && it.tops) { it.tops.forEach(function (tid) { registrarRevisao(sim, tid, 'bem', d); }); S.revisoes += it.tops.length; }
        else if (it.tipo === 'redacao') S.redacoes++;
        else if (it.tipo === 'leitura') S.leituras++;
        else if (it.tipo === 'mini' || it.tipo === 'simulado') S.simulados++;
        it.status = 'feito';
      });
      sim.planos[d] = p;
      planos[d] = JSON.parse(JSON.stringify(p));
      planos[d].itens.forEach(function (it) { it.status = 'pendente'; });
      d = addDays(d, 1);
    }
    var cobertura = {};
    OBJETIVAS.forEach(function (k) {
      var ts = todosTopicos(sim).porDisc[k] || [], n3 = 0, n2 = 0, alta = 0, alta3 = 0;
      ts.forEach(function (t) { var n = nivel(sim, t.id); if (n >= 3) n3++; else if (n === 2) n2++; if (t.prio === 'A') { alta++; if (n >= 3) alta3++; } });
      cobertura[k] = { total: ts.length, n3: n3, n2: n2, alta: alta, alta3: alta3 };
    });
    return { semanas: Object.keys(semanas).sort().map(function (k) { return semanas[k]; }), cobertura: cobertura, planos: planos, geradoEm: Date.now() };
  }

  /* -------------------------- capacidade e números ------------------- */
  function capacidade(st) {
    var d = hoje(), fim = st.config.dataProva, dias = 0, blocosT = 0;
    while (d < fim) { if (diaDeEstudo(st, d)) { dias++; blocosT += blocos(st, d).length; } d = addDays(d, 1); }
    var cargaTotal = 0;
    OBJETIVAS.forEach(function (k) { cargaTotal += cargaRestante(st, k); });
    return { diasEstudo: dias, blocos: blocosT, horas: Math.round(blocosT * st.config.estudoMin / 60), diasAteProva: diff(hoje(), fim), cargaHoras: Math.round(cargaTotal / 60) };
  }

  var API = {
    PADRAO: PADRAO, OBJETIVAS: OBJETIVAS, ROTULOS: ROTULOS, INTERVALOS: INTERVALOS, ordemObras: ordemObras, metaObra: metaObra, ativar: ativar, aplicarEdicao: aplicarEdicao, pesosDoCurso: pesosDoCurso,
    novoEstado: novoEstado, completarEstado: completarEstado,
    hoje: hoje, addDays: addDays, diff: diff, dow: dow, parse: parse, iso: iso, inicioSemana: inicioSemana, toMin: toMin, hm: hm, br: br, DIAS: DIAS,
    todosTopicos: todosTopicos, getT: getT, setT: setT, nivel: nivel, esforco: esforco,
    fase: fase, textoFase: textoFase, blocos: blocos, diaDeEstudo: diaDeEstudo, emFerias: emFerias, datasSimuladoCompleto: datasSimuladoCompleto,
    aproveitamento: aproveitamento, dominio: dominio, calcularDistribuicao: calcularDistribuicao,
    obterSemana: obterSemana, montarSemana: montarSemana,
    gerarDia: gerarDia, garantirPlano: garantirPlano, replanejarRestante: replanejarRestante, invalidarFuturo: invalidarFuturo,
    concluirItem: concluirItem, pularItem: pularItem, desfazerItem: desfazerItem, acharItem: acharItem,
    registrarQuestoes: registrarQuestoes, anotarErro: anotarErro, revisarErro: revisarErro, errosParaRever: errosParaRever, INTERVALOS_ERRO: INTERVALOS_ERRO, novoCartao: novoCartao, revisarCartao: revisarCartao, cartoesParaRever: cartoesParaRever, proximoIntervalo: proximoIntervalo, registrarEstudo: registrarEstudo, registrarRevisao: registrarRevisao, mudarNivel: mudarNivel,
    revisoesVencidas: revisoesVencidas, gruposRevisao: gruposRevisao, faculdadeAtiva: faculdadeAtiva, ehFolga: ehFolga, diagnosticoPendente: diagnosticoPendente, projetar: projetar, capacidade: capacidade, registrarDiario: registrarDiario,
    planejarManha: planejarManha, rotuloTipo: rotuloTipo, horasPadrao: horasPadrao, obraAtual: obraAtual, PASSOS: PASSOS
  };
  root.Planejador = API;
  if (typeof module !== 'undefined' && module.exports) module.exports = API;
})(typeof window !== 'undefined' ? window : globalThis);
