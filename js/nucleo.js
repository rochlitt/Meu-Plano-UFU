/* =====================================================================
   Meu Plano UFU — núcleo: armazenamento, utilidades, modal, gráficos,
   ícones e o cronômetro Animodoro.
   ===================================================================== */
(function () {
  'use strict';
  var P = window.Planejador, U = window.UFU;
  var App = window.App = { P: P, U: U, VERSAO: '2.0' };
  var CHAVE = 'meuPlanoUFU.v1';

  /* --------------------------- armazenamento ------------------------- */
  App.carregar = function () {
    var raw = null;
    try { raw = localStorage.getItem(CHAVE); } catch (e) { App.semArmazenamento = true; }
    try { App.st = raw ? P.completarEstado(JSON.parse(raw)) : P.novoEstado(); }
    catch (e) { console.error(e); App.st = P.novoEstado(); App.erroCarga = true; }
    try { if (navigator.storage && navigator.storage.persist) navigator.storage.persist(); } catch (e) { /* opcional */ }
    return App.st;
  };
  var tSalvar = null;
  App.salvar = function (imediato, semBackup) {
    clearTimeout(tSalvar);
    var f = function () {
      try { localStorage.setItem(CHAVE, JSON.stringify(App.st)); if (!semBackup && App.backupAuto) App.backupAuto.agendar(); }
      catch (e) {
        // sem espaço: remove detalhes de planos antigos e tenta de novo
        var lim = P.addDays(P.hoje(), -30);
        Object.keys(App.st.planos).forEach(function (d) { if (d < lim) delete App.st.planos[d]; });
        try { localStorage.setItem(CHAVE, JSON.stringify(App.st)); }
        catch (e2) { App.toast('Não consegui salvar: o armazenamento do navegador está cheio. Faça um backup em Ajustes.'); }
      }
    };
    if (App.ui) App.ui.proj = null;
    if (imediato) f(); else tSalvar = setTimeout(f, 250);
  };
  window.addEventListener('beforeunload', function () { if (App.st) { try { localStorage.setItem(CHAVE, JSON.stringify(App.st)); } catch (e) { /* nada */ } } });
  App.CHAVE = CHAVE;

  /* ------------------------------ utilidades ------------------------- */
  App.esc = function (s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; });
  };
  App.fmtMin = function (m) {
    m = Math.round(m || 0);
    if (m < 60) return m + ' min';
    var h = Math.floor(m / 60), r = m % 60;
    return h + 'h' + (r ? ' ' + (r < 10 ? '0' : '') + r : '');
  };
  var MESES = ['janeiro', 'fevereiro', 'março', 'abril', 'maio', 'junho', 'julho', 'agosto', 'setembro', 'outubro', 'novembro', 'dezembro'];
  App.dataLonga = function (d) {
    var x = P.parse(d);
    return P.DIAS[x.getDay()] + ', ' + x.getDate() + ' de ' + MESES[x.getMonth()];
  };
  App.dataCurta = function (d) { var x = P.parse(d); return x.getDate() + '/' + (x.getMonth() + 1 < 10 ? '0' : '') + (x.getMonth() + 1); };
  App.agoraMin = function () { var d = new Date(); return d.getHours() * 60 + d.getMinutes(); };
  App.id = function (p) { return (p || 'x') + Date.now().toString(36) + Math.random().toString(36).slice(2, 6); };
  App.disc = function (k) { return U.disc(k) || { nome: k, cor: '#ddd', curto: k }; };
  App.chipDisc = function (k) {
    var d = App.disc(k);
    return '<span class="disc"><i style="background:' + d.cor + '"></i>' + App.esc(d.nome) + '</span>';
  };
  App.fmtEixoMin = function (v) { return v < 60 ? Math.round(v) + ' min' : (Math.round(v / 60 * 10) / 10 + 'h').replace('.', ','); };
  App.pct = function (a, b) { return b ? Math.round(a / b * 100) : 0; };
  App.$ = function (sel, raiz) { return (raiz || document).querySelector(sel); };
  App.$$ = function (sel, raiz) { return Array.prototype.slice.call((raiz || document).querySelectorAll(sel)); };

  /* ------------------------------ ícones ----------------------------- */
  var I = App.icones = {
    inicio: '<svg viewBox="0 0 24 24" fill="none" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M4 11l8-6 8 6v8a1 1 0 0 1-1 1h-4v-5h-6v5H5a1 1 0 0 1-1-1z"/></svg>',
    hoje: '<svg viewBox="0 0 24 24" fill="none" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><rect x="3.5" y="5" width="17" height="15" rx="3"/><path d="M8 3v4M16 3v4M3.5 10h17"/><circle cx="12" cy="15" r="1.6"/></svg>',
    semana: '<svg viewBox="0 0 24 24" fill="none" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><rect x="3.5" y="5" width="17" height="15" rx="3"/><path d="M8 3v4M16 3v4M3.5 10h17M9 14h.01M12 14h.01M15 14h.01M9 17h.01M12 17h.01"/></svg>',
    conteudos: '<svg viewBox="0 0 24 24" fill="none" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M9 6h11M9 12h11M9 18h11"/><circle cx="4.5" cy="6" r="1.2"/><circle cx="4.5" cy="12" r="1.2"/><circle cx="4.5" cy="18" r="1.2"/></svg>',
    desempenho: '<svg viewBox="0 0 24 24" fill="none" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M4 20V10M10 20V4M16 20v-7M21 20H3"/></svg>',
    provas: '<svg viewBox="0 0 24 24" fill="none" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8z"/><path d="M14 3v5h5"/><path d="M8.5 14.5l2 2 4-4.5"/></svg>',
    erros: '<svg viewBox="0 0 24 24" fill="none" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M6.5 3.5H17a2 2 0 0 1 2 2v13a2 2 0 0 1-2 2H6.5z"/><path d="M6.5 3.5v17M4 8h2.5M4 12h2.5M4 16h2.5"/><path d="M11 10l4 4M15 10l-4 4"/></svg>',
    faculdade: '<svg viewBox="0 0 24 24" fill="none" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M2.5 9L12 4.5 21.5 9 12 13.5z"/><path d="M6.5 11v5c2.8 2.3 8.2 2.3 11 0v-5"/></svg>',
    obras: '<svg viewBox="0 0 24 24" fill="none" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M12 6.5C9.5 4.8 6.5 4.5 3.5 5v13c3-.5 6-.2 8.5 1.5 2.5-1.7 5.5-2 8.5-1.5V5c-3-.5-6-.2-8.5 1.5zM12 6.5v13"/></svg>',
    estrategia: '<svg viewBox="0 0 24 24" fill="none" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3l2.4 5.6 6.1.5-4.6 4 1.4 6-5.3-3.2-5.3 3.2 1.4-6-4.6-4 6.1-.5z"/></svg>',
    ajustes: '<svg viewBox="0 0 24 24" fill="none" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.6 1.6 0 0 0 .3 1.8l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.6 1.6 0 0 0-1.8-.3 1.6 1.6 0 0 0-1 1.5V21a2 2 0 1 1-4 0v-.1a1.6 1.6 0 0 0-1-1.5 1.6 1.6 0 0 0-1.8.3l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1a1.6 1.6 0 0 0 .3-1.8 1.6 1.6 0 0 0-1.5-1H3a2 2 0 1 1 0-4h.1a1.6 1.6 0 0 0 1.5-1 1.6 1.6 0 0 0-.3-1.8l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1a1.6 1.6 0 0 0 1.8.3H9a1.6 1.6 0 0 0 1-1.5V3a2 2 0 1 1 4 0v.1a1.6 1.6 0 0 0 1 1.5 1.6 1.6 0 0 0 1.8-.3l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.6 1.6 0 0 0-.3 1.8V9a1.6 1.6 0 0 0 1.5 1H21a2 2 0 1 1 0 4h-.1a1.6 1.6 0 0 0-1.5 1z"/></svg>',
    cartoes: '<svg viewBox="0 0 24 24" fill="none" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><rect x="3.5" y="7" width="13" height="13" rx="2"/><path d="M7.5 7V5.5a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2h-2"/><path d="M7 12.5h6M7 15.5h4"/></svg>',
    registrar: '<svg viewBox="0 0 24 24" fill="none" stroke-width="2" stroke-linecap="round"><path d="M12 5v14M5 12h14"/></svg>',
    mais: '<svg viewBox="0 0 24 24" fill="none" stroke-width="1.8" stroke-linecap="round"><path d="M4 7h16M4 12h16M4 17h16"/></svg>',
    play: '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M8 5.5v13l11-6.5z"/></svg>',
    pause: '<svg viewBox="0 0 24 24" fill="currentColor"><rect x="6.5" y="5" width="4" height="14" rx="1.5"/><rect x="13.5" y="5" width="4" height="14" rx="1.5"/></svg>',
    check: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg>',
    flor: '<svg viewBox="0 0 40 40" width="38" height="38" aria-hidden="true"><g style="fill:var(--marca-1)">' +
      [0, 72, 144, 216, 288].map(function (a) { return '<ellipse cx="20" cy="10.5" rx="6.2" ry="9" transform="rotate(' + a + ' 20 20)"/>'; }).join('') +
      '</g><circle cx="20" cy="20" r="5.2" style="fill:var(--marca-2)"/></svg>',
    // marca dos temas Claro e Escuro: uma grade de teclas
    teclas: '<svg viewBox="0 0 40 40" width="38" height="38" aria-hidden="true">' +
      [[6, 6, 1], [16, 6, 2], [26, 6, 1], [6, 16, 2], [16, 16, 2], [26, 16, 2], [6, 26, 1], [16, 26, 2], [26, 26, 1]].map(function (q) { return '<rect x="' + q[0] + '" y="' + q[1] + '" width="8" height="8" rx="2" style="fill:var(--marca-' + q[2] + ')"/>'; }).join('') + '</svg>',
    estrela: '<svg viewBox="0 0 48 48" aria-hidden="true"><path d="M24 6l3.6 11.4L39 21l-11.4 3.6L24 36l-3.6-11.4L9 21l11.4-3.6z" style="fill:var(--rosa-100)"/><circle cx="38" cy="10" r="2" style="fill:var(--rosa-200)"/><circle cx="10" cy="36" r="1.6" style="fill:var(--rosa-200)"/></svg>'
  };

  /* ------------------------------ toast e modal ---------------------- */
  App.toast = function (msg, acao) {
    var c = App.$('#toasts');
    var t = document.createElement('div');
    t.className = 'toast';
    t.innerHTML = '<span>' + App.esc(msg) + '</span>';
    if (acao) {
      var b = document.createElement('button'); b.textContent = acao.rot;
      b.onclick = function () { acao.fn(); t.remove(); };
      t.appendChild(b);
    }
    c.appendChild(t);
    setTimeout(function () { t.remove(); }, acao ? 9000 : 4200);
  };
  App.modal = function (o) {
    var fundo = document.createElement('div');
    fundo.className = 'fundo-modal';
    fundo.innerHTML = '<div class="modal" role="dialog" aria-modal="true" aria-label="' + App.esc(o.titulo) + '"><h2>' + App.esc(o.titulo) + '</h2>' +
      (o.sub ? '<p class="muted">' + o.sub + '</p>' : '') + '<div class="corpo">' + (o.html || '') + '</div><div class="rodape"></div></div>';
    var rod = fundo.querySelector('.rodape'), corpo = fundo.querySelector('.corpo');
    function fechar() { fundo.remove(); document.removeEventListener('keydown', tecla); }
    function tecla(e) { if (e.key === 'Escape' && !o.fixo) fechar(); }
    (o.botoes || [{ rot: 'Fechar' }]).forEach(function (b) {
      var el = document.createElement('button');
      el.className = 'bt' + (b.pri ? ' pri' : '') + (b.perigo ? ' perigo' : '');
      el.textContent = b.rot;
      el.onclick = function () { if (!b.acao || b.acao(corpo, fechar) !== false) fechar(); };
      rod.appendChild(el);
    });
    fundo.addEventListener('mousedown', function (e) { if (e.target === fundo && !o.fixo) fechar(); });
    document.addEventListener('keydown', tecla);
    document.body.appendChild(fundo);
    if (o.aoAbrir) o.aoAbrir(corpo, fechar);
    var foco = corpo.querySelector('input, select, textarea, button');
    if (foco) foco.focus();
    return fechar;
  };
  App.confirmar = function (titulo, texto, rot, fn) {
    App.modal({ titulo: titulo, html: '<p>' + texto + '</p>', botoes: [{ rot: 'Cancelar' }, { rot: rot, pri: true, perigo: true, acao: function () { fn(); } }] });
  };

  /* ------------------------------ dica (tooltip) --------------------- */
  var dica = null;
  document.addEventListener('mouseover', function (e) {
    var a = e.target.closest && e.target.closest('[data-dica]');
    if (!a) { if (dica) dica.style.display = 'none'; return; }
    if (!dica) { dica = document.createElement('div'); dica.className = 'dica'; document.body.appendChild(dica); }
    dica.textContent = a.getAttribute('data-dica');
    dica.style.display = 'block';
  });
  document.addEventListener('mousemove', function (e) {
    if (dica && dica.style.display === 'block') {
      var x = Math.min(window.innerWidth - dica.offsetWidth - 10, e.clientX + 14);
      dica.style.left = x + 'px'; dica.style.top = (e.clientY + 16) + 'px';
    }
  });

  /* ------------------------------ gráficos --------------------------- */
  var COR = 'var(--acento-graf)', COR_FRACA = 'var(--acento-graf-fraco)';
  function arredBarra(x, y, w, h) {
    var r = Math.min(4, w / 2, h);
    if (h <= 0) return '';
    return 'M' + x + ',' + (y + h) + 'V' + (y + r) + 'Q' + x + ',' + y + ' ' + (x + r) + ',' + y + 'H' + (x + w - r) + 'Q' + (x + w) + ',' + y + ' ' + (x + w) + ',' + (y + r) + 'V' + (y + h) + 'Z';
  }
  /* colunas: dados [{rot, v, dica, destaque}] */
  App.grafColunas = function (dados, o) {
    o = o || {};
    var W = 560, H = o.alt || 170, padB = 24, padT = 18, padL = 34;
    var max = Math.max(o.meta || 0, 1);
    dados.forEach(function (d) { max = Math.max(max, d.v); });
    max = niceMax(max);
    var n = dados.length, banda = (W - padL) / n, bw = Math.min(24, banda * 0.55);
    var y = function (v) { return padT + (H - padB - padT) * (1 - v / max); };
    var s = '<svg viewBox="0 0 ' + W + ' ' + H + '" role="img" aria-label="' + App.esc(o.titulo || 'gráfico') + '">';
    [0, 0.5, 1].forEach(function (f) {
      var yy = y(max * f);
      s += '<line class="grade-l" x1="' + padL + '" x2="' + W + '" y1="' + yy + '" y2="' + yy + '"/>';
      s += '<text x="' + (padL - 6) + '" y="' + (yy + 4) + '" text-anchor="end">' + (o.fmtEixo ? o.fmtEixo(max * f) : Math.round(max * f)) + '</text>';
    });
    if (o.meta) {
      var ym = y(o.meta);
      s += '<line class="meta-l" x1="' + padL + '" x2="' + W + '" y1="' + ym + '" y2="' + ym + '"/><text x="' + W + '" y="' + (ym - 4) + '" text-anchor="end">meta ' + (o.fmtMeta ? o.fmtMeta(o.meta) : o.meta) + '</text>';
    }
    dados.forEach(function (d, i) {
      var cx = padL + banda * i + banda / 2, x = cx - bw / 2, yy = y(d.v), h = (H - padB) - yy;
      s += '<g data-dica="' + App.esc(d.dica || (d.rot + ': ' + d.v)) + '"><rect x="' + (cx - banda / 2) + '" y="' + padT + '" width="' + banda + '" height="' + (H - padB - padT) + '" fill="transparent"/>';
      s += '<path d="' + arredBarra(x, yy, bw, h) + '" style="fill:' + (d.destaque === false ? COR_FRACA : (o.cor || COR)) + '"/></g>';
      s += '<text x="' + cx + '" y="' + (H - 6) + '" text-anchor="middle">' + App.esc(d.rot) + '</text>';
      if (d.rotulo) s += '<text class="val" x="' + cx + '" y="' + (yy - 6) + '" text-anchor="middle">' + App.esc(d.rotulo) + '</text>';
    });
    return '<div class="grafico">' + s + '</svg></div>';
  };
  /* linha: pontos [{rot, v, dica}] */
  App.grafLinha = function (pontos, o) {
    o = o || {};
    var W = 560, H = o.alt || 170, padB = 24, padT = 20, padL = 34, padR = 26;
    var max = niceMax(Math.max(o.max || 1, pontos.reduce(function (m, p) { return Math.max(m, p.v); }, 0)));
    var n = pontos.length;
    var x = function (i) { return n === 1 ? (padL + W - padR) / 2 : padL + (W - padL - padR) * i / (n - 1); };
    var y = function (v) { return padT + (H - padB - padT) * (1 - v / max); };
    var s = '<svg viewBox="0 0 ' + W + ' ' + H + '" role="img" aria-label="' + App.esc(o.titulo || 'gráfico') + '">';
    [0, 0.5, 1].forEach(function (f) {
      var yy = y(max * f);
      s += '<line class="grade-l" x1="' + padL + '" x2="' + (W - padR) + '" y1="' + yy + '" y2="' + yy + '"/><text x="' + (padL - 6) + '" y="' + (yy + 4) + '" text-anchor="end">' + Math.round(max * f) + '</text>';
    });
    if (o.meta) { var ym = y(o.meta); s += '<line class="meta-l" x1="' + padL + '" x2="' + (W - padR) + '" y1="' + ym + '" y2="' + ym + '"/><text x="' + (W - padR) + '" y="' + (ym - 4) + '" text-anchor="end">' + App.esc(o.rotMeta || 'meta') + '</text>'; }
    if (n > 1) s += '<polyline fill="none" style="stroke:' + COR + '" stroke-width="2" stroke-linejoin="round" stroke-linecap="round" points="' + pontos.map(function (p, i) { return x(i) + ',' + y(p.v); }).join(' ') + '"/>';
    pontos.forEach(function (p, i) {
      s += '<g data-dica="' + App.esc(p.dica || (p.rot + ': ' + p.v)) + '"><circle cx="' + x(i) + '" cy="' + y(p.v) + '" r="12" fill="transparent"/><circle cx="' + x(i) + '" cy="' + y(p.v) + '" r="4.5" style="fill:' + COR + ';stroke:var(--branco)" stroke-width="2"/></g>';
      if (n <= 8 || i === 0 || i === n - 1) s += '<text x="' + x(i) + '" y="' + (H - 6) + '" text-anchor="middle">' + App.esc(p.rot) + '</text>';
    });
    var u = pontos[n - 1];
    if (u) s += '<text class="val" x="' + (x(n - 1)) + '" y="' + (y(u.v) - 10) + '" text-anchor="middle">' + App.esc(o.fmt ? o.fmt(u.v) : u.v) + '</text>';
    return '<div class="grafico">' + s + '</svg></div>';
  };
  /* barras horizontais: [{rot, v, dica, rotulo}] */
  App.grafBarrasH = function (dados, o) {
    o = o || {};
    var max = o.max || Math.max.apply(null, dados.map(function (d) { return d.v; }).concat([1]));
    var h = '<div class="empilhada">';
    dados.forEach(function (d) {
      var w = Math.max(0, Math.min(100, d.v / max * 100));
      h += '<span>' + App.esc(d.rot) + '</span><div class="trilho" data-dica="' + App.esc(d.dica || d.rot) + '">' +
        (w > 0 ? '<span style="width:' + w + '%;background:' + (d.cor || COR) + '"></span>' : '<span style="width:2px;background:var(--grade-graf)"></span>') +
        '</div><b class="pequeno" style="text-align:right">' + App.esc(d.rotulo != null ? d.rotulo : d.v) + '</b>';
    });
    return h + '</div>';
  };
  var CORES_N = ['', '#9B6FD6', '#EE9A4D', '#5B8DE0', '#3FA56C'];
  App.CORES_N = CORES_N;
  App.grafNiveis = function (linhas) {
    var h = '<div class="empilhada">';
    linhas.forEach(function (l) {
      var tot = l.cont[1] + l.cont[2] + l.cont[3] + l.cont[4];
      h += '<span>' + App.esc(l.rot) + '</span><div class="trilho">';
      [1, 2, 3, 4].forEach(function (n) {
        if (!l.cont[n]) return;
        h += '<span style="flex:' + l.cont[n] + ';background:' + CORES_N[n] + '" data-dica="' + App.esc(l.rot + ': ' + l.cont[n] + ' em ' + U.NIVEIS[n - 1].nome.toLowerCase()) + '"></span>';
      });
      h += '</div><b class="pequeno" style="text-align:right" data-dica="Conteúdos no nível 3 ou 4">' + App.pct(l.cont[3] + l.cont[4], tot) + '%</b>';
    });
    h += '</div><p class="pequeno muted nota-niveis">A porcentagem é a parte de cada matéria já no nível 3 ou 4 (aprendido).</p><div class="legenda">' + [1, 2, 3, 4].map(function (n) { return '<span><i style="background:' + CORES_N[n] + '"></i>' + n + ' · ' + U.NIVEIS[n - 1].nome + '</span>'; }).join('') + '</div>';
    return h;
  };
  function niceMax(v) {
    if (v <= 5) return 5;
    var p = Math.pow(10, Math.floor(Math.log10(v))), m = v / p;
    var n = m <= 1 ? 1 : m <= 2 ? 2 : m <= 2.5 ? 2.5 : m <= 5 ? 5 : 10;
    return n * p;
  }

  /* ------------------------------ som -------------------------------- */
  var ctx = null;
  /* o navegador só libera o áudio depois de um clique: liberamos ao iniciar o cronômetro,
     para o alarme tocar mesmo com a janela minimizada */
  App.desbloquearAudio = function () {
    try {
      ctx = ctx || new (window.AudioContext || window.webkitAudioContext)();
      if (ctx.state === 'suspended') ctx.resume();
    } catch (e) { /* sem áudio */ }
  };
  App.tocar = function (tipo) {
    if (!App.st.config.som) return;
    try {
      ctx = ctx || new (window.AudioContext || window.webkitAudioContext)();
      if (ctx.state === 'suspended') ctx.resume();
      var notas = tipo === 'pausa' ? [784, 659, 523, 659] : [523, 659, 784, 1047];
      var vol = Math.max(0.02, Math.min(1, +App.st.config.volume || 0.6)) * 0.25;
      notas.forEach(function (f, i) {
        var o = ctx.createOscillator(), g = ctx.createGain(), t0 = ctx.currentTime + i * 0.22;
        o.type = 'sine'; o.frequency.value = f;
        g.gain.setValueAtTime(0.0001, t0);
        g.gain.exponentialRampToValueAtTime(vol, t0 + 0.02);
        g.gain.exponentialRampToValueAtTime(0.0001, t0 + 0.9);
        o.connect(g); g.connect(ctx.destination);
        o.start(t0); o.stop(t0 + 1);
      });
    } catch (e) { /* sem áudio */ }
  };

  /* ===================== cronômetro Animodoro ======================= */
  var T = App.timer = {};
  function cfgMs(fase) { return (fase === 'pausa' ? App.st.config.pausaMin : App.st.config.estudoMin) * 60000; }
  function tm() {
    if (!App.st.timer) App.st.timer = { fase: 'estudo', estado: 'parado', disc: 'mat', top: '', item: '', itemData: '', ciclos: 0 };
    return App.st.timer;
  }
  T.estado = tm;
  T.restante = function () {
    var t = tm();
    if (t.estado === 'rodando') return Math.max(0, t.fimEm - Date.now());
    if (t.estado === 'pausado') return t.restante;
    return cfgMs(t.fase);
  };
  T.duracao = function () { var t = tm(); return t.duracao || cfgMs(t.fase); };
  function fecharSegmento(fimMs, completo) {
    var t = tm();
    if (!t.segIni) return;
    var min = (fimMs - t.segIni) / 60000;
    if (min >= 0.5) {
      App.st.segmentos.push({ id: App.id('s'), sessao: t.sessao, data: P.iso(new Date(t.segIni)), ini: t.segIni, fim: fimMs, min: Math.round(min * 10) / 10, disc: t.disc, top: t.top || '', item: t.item || '', ciclo: !!completo });
    }
    t.segIni = null;
  }
  T.estudoAoVivo = function () {
    var t = tm();
    return (t.estado === 'rodando' && t.fase === 'estudo' && t.segIni) ? (Date.now() - t.segIni) / 60000 : 0;
  };
  T.iniciar = function () {
    var t = tm();
    pedirNotificacao(); App.desbloquearAudio();
    if (t.estado === 'parado') {
      t.fase = 'estudo'; t.duracao = cfgMs('estudo'); t.sessao = App.id('ses'); t.ciclos = 0;
      t.fimEm = Date.now() + t.duracao; t.estado = 'rodando'; t.segIni = Date.now();
    } else if (t.estado === 'pausado') T.continuar();
    App.salvar(); T.desenhar();
  };
  T.pausar = function () {
    var t = tm(); if (t.estado !== 'rodando') return;
    t.restante = Math.max(0, t.fimEm - Date.now()); t.estado = 'pausado';
    if (t.fase === 'estudo') fecharSegmento(Date.now(), false);
    App.salvar(); T.desenhar();
  };
  T.continuar = function () {
    var t = tm(); if (t.estado !== 'pausado') return;
    App.desbloquearAudio();
    t.fimEm = Date.now() + t.restante; t.estado = 'rodando';
    if (t.fase === 'estudo') t.segIni = Date.now();
    App.salvar(); T.desenhar();
  };
  T.reiniciar = function () {
    var t = tm();
    if (t.estado === 'rodando' && t.fase === 'estudo') fecharSegmento(Date.now(), false);
    t.duracao = cfgMs(t.fase); t.restante = t.duracao;
    t.estado = t.estado === 'parado' ? 'parado' : 'pausado';
    App.salvar(); T.desenhar();
  };
  T.pular = function () {
    var t = tm(); if (t.estado === 'parado') return;
    App.desbloquearAudio();
    if (t.fase === 'estudo') fecharSegmento(Date.now(), false);
    trocarFase(Date.now(), false, true);
  };
  T.encerrar = function () {
    var t = tm();
    if (t.estado === 'rodando' && t.fase === 'estudo') fecharSegmento(Date.now(), false);
    var ses = t.sessao, tot = 0, ciclos = 0;
    App.st.segmentos.forEach(function (s) { if (s.sessao === ses) { tot += s.min; if (s.ciclo) ciclos++; } });
    t.estado = 'parado'; t.fase = 'estudo'; t.duracao = cfgMs('estudo'); t.segIni = null;
    App.salvar(); T.desenhar();
    if (tot > 0) App.toast('Sessão encerrada: ' + App.fmtMin(tot) + ' de estudo, ' + ciclos + (ciclos === 1 ? ' ciclo completo.' : ' ciclos completos.'));
    fecharAlerta();
  };
  T.definir = function (disc, top, item, itemData) {
    var t = tm();
    var mudou = t.disc !== disc || (t.top || '') !== (top || '');
    if (mudou && t.estado === 'rodando' && t.fase === 'estudo') { fecharSegmento(Date.now(), false); t.segIni = Date.now(); }
    t.disc = disc; t.top = top || ''; t.item = item || ''; t.itemData = itemData || '';
    App.salvar(); T.desenhar();
  };
  function trocarFase(quando, completo, manual) {
    var t = tm();
    if (t.fase === 'estudo') {
      if (completo) { t.ciclos = (t.ciclos || 0) + 1; }
      t.fase = 'pausa'; t.duracao = cfgMs('pausa');
      t.fimEm = quando + t.duracao; t.estado = 'rodando';
      if (!manual) { App.tocar('estudo'); avisar('Ciclo concluído! Hora da pausa de ' + App.st.config.pausaMin + ' min.', 'pausa'); }
    } else {
      t.fase = 'estudo'; t.duracao = cfgMs('estudo');
      if (manual || (App.st.config.autoProxima && !T._carregando)) { t.fimEm = quando + t.duracao; t.estado = 'rodando'; t.segIni = quando; }
      else { t.restante = t.duracao; t.estado = 'pausado'; }
      if (!manual) { App.tocar('pausa'); avisar('A pausa acabou. Bora para o próximo ciclo de ' + App.st.config.estudoMin + ' min?', 'estudo'); }
    }
    App.salvar(); T.desenhar();
    if (App.aoMudarTimer) App.aoMudarTimer();
  }
  T.tick = function () {
    var t = tm();
    if (t.estado === 'rodando' && Date.now() >= t.fimEm) {
      var fim = t.fimEm;
      if (t.fase === 'estudo') { fecharSegmento(fim, true); trocarFase(fim, true, false); }
      else trocarFase(fim, true, false);
    }
    T.desenhar();
  };
  T.recuperar = function () {
    // ao abrir o app: fecha fases que terminaram enquanto ele estava fechado
    T._carregando = true;
    var guard = 0;
    while (tm().estado === 'rodando' && Date.now() >= tm().fimEm && guard++ < 3) T.tick();
    T._carregando = false;
  };

  var piscar = null;
  function avisar(msg, prox) {
    fecharAlerta();
    clearInterval(piscar);
    var tituloOrig = document.title.replace(/^(✿|•) .*/, '') || 'Meu Plano UFU';
    var a = document.createElement('div');
    a.className = 'alerta-fase'; a.id = 'alertaFase'; a.setAttribute('role', 'alert');
    var t = tm();
    var btn = t.estado === 'pausado' && t.fase === 'estudo' ? '<button class="bt pri" data-acao="timer-continuar">Começar estudo</button>' : '';
    var itemBtn = (t.item && prox === 'pausa') ? '<button class="bt" data-acao="concluir-do-timer">Concluir atividade</button>' : '';
    a.innerHTML = App.icones.marca() + '<div><b>' + App.esc(msg) + '</b>' + (t.item && prox === 'pausa' ? '<div class="pequeno muted">Terminou a atividade do cronograma? Marque como concluída.</div>' : '') + '</div>' + btn + itemBtn + '<button class="bt sutil" data-acao="fechar-alerta" aria-label="Fechar aviso">×</button>';
    document.body.appendChild(a);
    var n = 0;
    piscar = setInterval(function () { document.title = (n++ % 2 ? (App.simboloTema() || '•') + ' ' + msg.split('!')[0] : tituloOrig); if (n > 20 || document.hasFocus()) { clearInterval(piscar); document.title = tituloOrig; } }, 900);
    try { if (window.Notification && Notification.permission === 'granted' && !document.hasFocus()) new Notification('Meu Plano UFU', { body: msg }); } catch (e) { /* opcional */ }
  }
  function fecharAlerta() { var a = App.$('#alertaFase'); if (a) a.remove(); }
  App.fecharAlerta = fecharAlerta;
  function pedirNotificacao() {
    try { if (window.Notification && Notification.permission === 'default') Notification.requestPermission(); } catch (e) { /* opcional */ }
  }

  /* desenho do cronômetro: uma pétala (tema Flor) ou uma tecla (outros temas) para cada 5 minutos */
  App.florSVG = function (fase, frac, n) {
    n = n || (fase === 'pausa' ? 4 : 10);
    var cheio = fase === 'pausa' ? 'var(--timer-pausa)' : 'var(--timer-cheio)', vazio = fase === 'pausa' ? 'var(--timer-pausa-vazio)' : 'var(--timer-vazio)';
    var s = '<svg viewBox="0 0 200 200" aria-hidden="true">';
    var feitos = frac * n;
    if (App.temaAtual && App.temaAtual() !== 'flor') {
      var lado = fase === 'pausa' ? 34 : 24;
      for (var k = 0; k < n; k++) {
        var fk = Math.max(0, Math.min(1, feitos - k)), opk = fk >= 1 ? 1 : fk <= 0 ? 0 : 0.25 + 0.75 * fk;
        var rect = '<rect x="' + (100 - lado / 2) + '" y="' + (22 - lado / 2 + 8) + '" width="' + lado + '" height="' + lado + '" rx="' + (lado / 4) + '" transform="rotate(' + (k * 360 / n) + ' 100 100)"';
        s += rect + ' style="fill:' + vazio + '"/>';
        if (opk > 0) s += rect + ' class="petala" style="fill:' + cheio + '" fill-opacity="' + opk.toFixed(2) + '"/>';
      }
      return s + '<circle cx="100" cy="100" r="50" style="fill:var(--timer-miolo)"/></svg>';
    }
    var larg = fase === 'pausa' ? 26 : 15;
    for (var i = 0; i < n; i++) {
      var a = i * 360 / n;
      var f = Math.max(0, Math.min(1, feitos - i));
      var op = f >= 1 ? 1 : f <= 0 ? 0 : 0.25 + 0.75 * f;
      s += '<g transform="rotate(' + a + ' 100 100)">';
      s += '<path d="M100 100 C ' + (100 - larg) + ' 76, ' + (100 - larg) + ' 34, 100 14 C ' + (100 + larg) + ' 34, ' + (100 + larg) + ' 76, 100 100 Z" style="fill:' + vazio + '"/>';
      if (op > 0) s += '<path class="petala" d="M100 100 C ' + (100 - larg) + ' 76, ' + (100 - larg) + ' 34, 100 14 C ' + (100 + larg) + ' 34, ' + (100 + larg) + ' 76, 100 100 Z" style="fill:' + cheio + '" fill-opacity="' + op.toFixed(2) + '"/>';
      s += '</g>';
    }
    s += '<circle cx="100" cy="100" r="50" style="fill:var(--timer-miolo)"/></svg>';
    return s;
  };
  function mmss(ms) { var s = Math.ceil(ms / 1000), m = Math.floor(s / 60); s = s % 60; return (m < 10 ? '0' : '') + m + ':' + (s < 10 ? '0' : '') + s; }
  App.mmss = mmss;
  var ultimoDesenho = '';
  T.redesenhar = function () { ultimoDesenho = ''; T.desenhar(); };
  T.desenhar = function () {
    var t = tm(), rest = T.restante(), dur = T.duracao(), frac = 1 - rest / dur;
    var txt = mmss(rest);
    var modo = t.fase === 'pausa' ? 'Pausa' : 'Estudo';
    // etiqueta acima dos números só com o cronômetro em uso; parado, o botão "Iniciar estudo" já diz tudo
    var rot = t.estado === 'parado' ? '' : t.estado === 'rodando' ? modo :
      t.fase === 'pausa' ? 'Pausa parada' : rest >= dur ? 'Próximo ciclo' : 'Estudo pausado';
    var el = App.$('#tTempo'); if (el) el.textContent = txt;
    var em = App.$('#tModo'); if (em) em.textContent = rot;
    var fl = App.$('#tFlor');
    var chave = t.fase + Math.floor(frac * 200);
    if (fl && (chave !== ultimoDesenho || !fl.firstChild)) { fl.innerHTML = App.florSVG(t.fase, frac); ultimoDesenho = chave; }
    var card = App.$('#cartaoTimer'); if (card) card.classList.toggle('pausa', t.fase === 'pausa');
    var bts = App.$('#tBotoes');
    if (bts && bts.getAttribute('data-e') !== t.estado + t.fase) { bts.setAttribute('data-e', t.estado + t.fase); bts.innerHTML = App.botoesTimer(); }
    // mini
    var mini = App.$('#miniTimer');
    if (mini) {
      if (t.estado === 'parado') mini.classList.add('oculto');
      else {
        mini.classList.remove('oculto');
        mini.classList.toggle('pausa', t.fase === 'pausa');
        mini.querySelector('.t').textContent = txt;
        mini.querySelector('.r').textContent = rot + ' · ' + App.disc(t.disc).nome;
      }
    }
    if (App.aoDesenharTimer) App.aoDesenharTimer();
  };
  App.botoesTimer = function () {
    var t = tm(), h = '';
    if (t.estado === 'parado') h += '<button class="bt pri g" data-acao="timer-iniciar">' + I.play + ' Iniciar estudo</button>';
    else if (t.estado === 'rodando') h += '<button class="bt pri" data-acao="timer-pausar">' + I.pause + ' Pausar</button>';
    else h += '<button class="bt pri" data-acao="timer-continuar">' + I.play + ' Continuar</button>';
    if (t.estado !== 'parado') {
      h += '<button class="bt" data-acao="timer-reiniciar">Reiniciar</button>';
      h += '<button class="bt" data-acao="timer-pular">' + (t.fase === 'estudo' ? 'Ir para a pausa' : 'Voltar a estudar') + '</button>';
      h += '<button class="bt sutil" data-acao="timer-encerrar">Encerrar sessão</button>';
    }
    return h;
  };
  // relógio: worker (não sofre tanto com abas em segundo plano) + intervalo de segurança
  try {
    var blob = new Blob(['setInterval(function(){postMessage(1)},500)'], { type: 'text/javascript' });
    var w = new Worker(URL.createObjectURL(blob));
    w.onmessage = function () { if (App.st) T.tick(); };
  } catch (e) { /* segue com o intervalo */ }
  setInterval(function () { if (App.st) T.tick(); }, 1000);

  /* ------------------------------ estatísticas de tempo -------------- */
  App.minutosDia = function (d, filtro) {
    var m = 0;
    App.st.segmentos.forEach(function (s) { if (s.data === d && (!filtro || filtro(s))) m += s.min; });
    if (d === P.hoje() && (!filtro || filtro({ disc: tm().disc }))) m += T.estudoAoVivo();
    return m;
  };
  App.minutosSemana = function (ws, filtro) {
    var m = 0; for (var i = 0; i < 7; i++) m += App.minutosDia(P.addDays(ws, i), filtro);
    return m;
  };
  App.ciclosDia = function (d) { return App.st.segmentos.filter(function (s) { return s.data === d && s.ciclo; }).length; };
  App.ehVestibular = function (s) { return s.disc !== 'fac'; };
})();
