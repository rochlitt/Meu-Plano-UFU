/* =====================================================================
   Meu Plano UFU — temas e fundos animados
   Temas: Automático (segue o sistema), Claro, Escuro e Flor.
   Fundos: cenas desenhadas num <canvas> atrás do conteúdo, numa grade de
   células acesas. Dois estilos: Pixel (cada célula é uma tecla) e ASCII
   (cada célula é um caractere, mais denso quanto mais acesa). Tudo é
   gerado por código: sem imagens, sem internet.
   Movimento: desligado por padrão, para não distrair o estudo; liga no
   interruptor de Ajustes > Aparência. Pausa com a janela escondida e
   respeita a opção do sistema de reduzir movimento.
   ===================================================================== */
(function () {
  'use strict';
  var App = window.App, esc = App.esc, A = App.acoes;
  var CHAVE_TEMA = 'meuPlanoUFU.tema'; // cópia pequena para aplicar o tema antes de o app carregar
  var mq = window.matchMedia ? window.matchMedia('(prefers-color-scheme: dark)') : { matches: false };
  var semMovimento = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  var TEMAS = [
    { id: 'auto', nome: 'Automático', desc: 'Segue o sistema', amostra: ['linear-gradient(90deg,#FFFFFF calc(100% - 1px),#E3E1DC 0)', 'linear-gradient(90deg,#F3F2EF 40%,#0B0E15 40%)'] },
    { id: 'claro', nome: 'Claro', desc: 'Neutro', amostra: ['linear-gradient(90deg,#FFFFFF calc(100% - 1px),#E3E1DC 0)', '#F3F2EF'] },
    { id: 'escuro', nome: 'Escuro', desc: 'Azul-noite', amostra: ['#07090D', '#141822'] },
    { id: 'flor', nome: 'Flor', desc: 'Rosa e branco', amostra: ['#FFFFFF', '#FDEEF3'] }
  ];
  App.TEMAS = TEMAS;

  function cfg() { return (App.st && App.st.config) || {}; }
  App.temaAtual = function () {
    var t = cfg().tema || 'auto';
    return t === 'auto' ? (mq.matches ? 'escuro' : 'claro') : t;
  };
  App.simboloTema = function () { return App.temaAtual() === 'flor' ? '✿' : ''; };
  App.icones.marca = function () { return App.temaAtual() === 'flor' ? App.icones.flor : App.icones.teclas; };

  /* ============================ utilidades =========================== */
  function hash(x, y) {
    var h = (Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263)) | 0;
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  }
  function ruido(x, y) {
    var xi = Math.floor(x), yi = Math.floor(y), xf = x - xi, yf = y - yi;
    var a = hash(xi, yi), b = hash(xi + 1, yi), c = hash(xi, yi + 1), d = hash(xi + 1, yi + 1);
    var u = xf * xf * (3 - 2 * xf), v = yf * yf * (3 - 2 * yf);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }
  function fbm(x, y) { return ruido(x, y) * 0.5 + ruido(x * 2.1 + 5.2, y * 2.1 + 1.3) * 0.3 + ruido(x * 4.3 + 9.7, y * 4.3 + 3.1) * 0.2; }
  function hex(c) { return [parseInt(c.slice(1, 3), 16), parseInt(c.slice(3, 5), 16), parseInt(c.slice(5, 7), 16)]; }
  function degrade(ctx, W, H, paradas) {
    var g = ctx.createLinearGradient(0, 0, 0, H);
    paradas.forEach(function (p, i) { g.addColorStop(i / (paradas.length - 1), p); });
    ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
  }

  /* Grade de células: cada cena acende células com cor e intensidade. */
  function Grade(cols, rows) {
    this.cols = cols; this.rows = rows;
    this.r = new Uint8Array(cols * rows); this.g = new Uint8Array(cols * rows); this.b = new Uint8Array(cols * rows);
    this.a = new Float32Array(cols * rows);
  }
  Grade.prototype.pinta = function (x, y, cor, a) {
    x = Math.round(x); y = Math.round(y);
    if (x < 0 || y < 0 || x >= this.cols || y >= this.rows || a <= 0) return;
    var i = y * this.cols + x;
    if (a < this.a[i]) return;
    this.r[i] = cor[0]; this.g[i] = cor[1]; this.b[i] = cor[2]; this.a[i] = Math.min(1, a);
  };
  Grade.prototype.disco = function (cx, cy, raio, cor, a) {
    for (var y = Math.floor(cy - raio); y <= cy + raio; y++) {
      for (var x = Math.floor(cx - raio); x <= cx + raio; x++) {
        var d = Math.hypot(x - cx, y - cy);
        if (d <= raio) this.pinta(x, y, cor, a);
      }
    }
  };
  Grade.prototype.cada = function (fn) {
    for (var y = 0; y < this.rows; y++) for (var x = 0; x < this.cols; x++) fn(x, y);
  };

  /* ============================== cenas ============================== */
  var BRANCO = [255, 255, 255];
  var CENAS = {
    pontos: {
      nome: 'Pontos', tom: 'claro', forma: 'ponto',
      fundo: function (ctx, W, H) { ctx.fillStyle = '#F3F2EF'; ctx.fillRect(0, 0, W, H); },
      quadro: function (g, t) {
        var cor = [120, 117, 110];
        g.cada(function (x, y) {
          var onda = (Math.sin(x * 0.12 + y * 0.08 - t * 0.6) + 1) / 2;
          g.pinta(x, y, cor, 0.18 + 0.5 * onda * fbm(x * 0.06, y * 0.06 + t * 0.03));
        });
      }
    },
    lago: {
      nome: 'Lago', tom: 'claro',
      fundo: function (ctx, W, H) { degrade(ctx, W, H, ['#F4F3F0', '#E9E8E3']); },
      quadro: function (g, t) {
        var cor = [104, 101, 95], C = g.cols, R = g.rows;
        var centros = [[0.22, 0.3, 0], [0.75, 0.62, 2.1], [0.5, 0.9, 4.2]];
        g.cada(function (x, y) {
          var n = fbm(x * 0.05 + t * 0.02, y * 0.07);
          var a = n > 0.6 ? (n - 0.6) * 2.2 : 0;
          centros.forEach(function (c) {
            var d = Math.hypot(x - c[0] * C, (y - c[1] * R) * 1.4);
            var anel = Math.sin(d * 0.55 - t * 1.6 + c[2]);
            if (anel > 0.75) a = Math.max(a, (anel - 0.75) * 2.4 * Math.exp(-d / 26));
          });
          g.pinta(x, y, cor, a);
        });
      }
    },
    ceu: {
      nome: 'Céu', tom: 'claro',
      fundo: function (ctx, W, H) { degrade(ctx, W, H, ['#8FBDEB', '#C7DFF5', '#EAF3FB']); },
      quadro: function (g, t) {
        var C = g.cols, R = g.rows, sol = [C * 0.84, R * 0.16];
        g.cada(function (x, y) {
          var n = fbm(x * 0.045 - t * 0.025, y * 0.09);
          var v = y / R;
          if (n > 0.52 && v < 0.85) g.pinta(x, y, BRANCO, Math.min(0.95, (n - 0.52) * 3.2) * (1 - v * 0.5));
          var d = Math.hypot(x - sol[0], y - sol[1]);
          if (d < 4.2) g.pinta(x, y, [255, 246, 214], 0.95);
          else if (d < 7 && hash(x, y) > 0.55) g.pinta(x, y, [255, 250, 230], 0.35 * (1 - (d - 4.2) / 2.8) * (0.7 + 0.3 * Math.sin(t * 2 + x)));
        });
      }
    },
    noite: {
      nome: 'Noite', tom: 'escuro',
      fundo: function (ctx, W, H) { degrade(ctx, W, H, ['#060A1A', '#0D1430', '#18204A']); },
      quadro: function (g, t) {
        var C = g.cols, R = g.rows, estrela = [232, 234, 245];
        g.cada(function (x, y) {
          var h = hash(x, y);
          if (h > 0.982) g.pinta(x, y, estrela, 0.3 + 0.7 * (0.5 + 0.5 * Math.sin(t * (1 + hash(y, x) * 2) + h * 40)));
        });
        // lua
        var lx = C * 0.8, ly = R * 0.22;
        g.disco(lx, ly, 5.2, [241, 235, 213], 0.95);
        [[-1.5, -1, 1], [1.8, 1.2, 1.2], [0.3, 2.6, 0.8]].forEach(function (c) { g.disco(lx + c[0], ly + c[1], c[2], [205, 198, 176], 1); });
        // estrela cadente a cada ~9 s
        var ciclo = t % 9, k = Math.floor(t / 9);
        if (ciclo < 1.4) {
          var sx = C * (0.15 + 0.5 * hash(k, 7)) + ciclo * 30, sy = R * (0.08 + 0.2 * hash(k, 9)) + ciclo * 12;
          for (var j = 0; j < 9; j++) g.pinta(sx - j * 2.2, sy - j * 0.9, estrela, (1 - j / 9) * (1 - ciclo / 1.4));
        }
      }
    },
    'por-do-sol': {
      nome: 'Pôr do sol', tom: 'escuro',
      fundo: function (ctx, W, H) { degrade(ctx, W, H, ['#24122E', '#5B1F3C', '#B5443F', '#EC8A4D']); },
      quadro: function (g, t) {
        var C = g.cols, R = g.rows, cx = C * 0.5, cy = R * 0.6 + Math.sin(t * 0.25) * 0.8, r = R * 0.2;
        for (var y = Math.floor(cy - r); y <= cy + r; y++) {
          var listra = y > cy && Math.floor(y - cy) % 3 === 2;
          for (var x = Math.floor(cx - r); x <= cx + r; x++) {
            if (!listra && Math.hypot(x - cx, y - cy) <= r) g.pinta(x, y, y < cy ? [255, 214, 130] : [255, 176, 105], 0.95);
          }
        }
        // morros
        for (var xx = 0; xx < C; xx++) {
          var alt = R * (0.8 + 0.05 * Math.sin(xx * 0.13) + 0.035 * Math.sin(xx * 0.05 + 1.3));
          for (var yy = Math.floor(alt); yy < R; yy++) g.pinta(xx, yy, [26, 12, 30], 0.92);
          var alt2 = R * (0.74 + 0.06 * Math.sin(xx * 0.07 + 2) );
          for (var y2 = Math.floor(alt2); y2 < alt; y2++) g.pinta(xx, y2, [70, 26, 48], 0.7);
        }
        // pássaros
        for (var p = 0; p < 3; p++) {
          var bx = ((t * (2 + p) + p * 37) % (C + 20)) - 10, by = R * (0.25 + p * 0.07) + Math.sin(t * 2 + p) * 0.6;
          var asa = Math.sin(t * 6 + p) > 0 ? -1 : 0;
          g.pinta(bx, by, [40, 16, 36], 0.8); g.pinta(bx - 1, by + asa, [40, 16, 36], 0.8); g.pinta(bx + 1, by + asa, [40, 16, 36], 0.8);
        }
      }
    },
    'aguas-vivas': {
      nome: 'Águas-vivas', tom: 'escuro',
      fundo: function (ctx, W, H) { degrade(ctx, W, H, ['#06112B', '#0B1F45', '#10295A']); },
      quadro: function (g, t) {
        var C = g.cols, R = g.rows;
        g.cada(function (x, y) { var h = hash(x, y); if (h > 0.993) g.pinta(x, (y - t * 0.6 + R * 10) % R, [150, 190, 255], 0.25); });
        var bichos = [[0.15, 0.55, 5.5, [236, 128, 190], 0], [0.78, 0.35, 4.5, [170, 140, 255], 1.7], [0.9, 0.8, 3.5, [120, 205, 235], 3.1], [0.42, 1.0, 3, [236, 150, 210], 4.4]];
        bichos.forEach(function (b) {
          var vel = 0.55 + b[4] * 0.06, ciclo = R + 24;
          var cx = b[0] * C + Math.sin(t * 0.25 + b[4]) * 3;
          var cy = ((b[1] * R - t * vel) % ciclo + ciclo) % ciclo - 6;
          var r = b[2] * (1 + 0.07 * Math.sin(t * 2.2 + b[4]));
          for (var y = Math.floor(cy - r * 0.8); y <= cy; y++) {
            for (var x = Math.floor(cx - r); x <= cx + r; x++) {
              var e = Math.pow((x - cx) / r, 2) + Math.pow((y - cy) / (r * 0.8), 2);
              if (e <= 1) g.pinta(x, y, b[3], 0.55 + 0.4 * (1 - e));
            }
          }
          var n = Math.max(3, Math.round(r));
          for (var k = 0; k < n; k++) {
            var bx = cx - r * 0.8 + (k / (n - 1)) * r * 1.6, comp = Math.round(r * 2.2 + hash(k, b[4] * 10) * r);
            for (var d = 1; d <= comp; d++) g.pinta(bx + Math.sin(t * 2 + d * 0.45 + k) * (d / comp) * 1.6, cy + d, b[3], 0.75 * (1 - d / comp));
          }
        });
      }
    },
    'vaga-lumes': {
      nome: 'Vaga-lumes', tom: 'escuro',
      fundo: function (ctx, W, H) { degrade(ctx, W, H, ['#050E09', '#0A1C12', '#0F2A19']); },
      quadro: function (g, t) {
        var C = g.cols, R = g.rows;
        for (var x = 0; x < C; x++) {
          var alt = 3 + 4 * ruido(x * 0.25, 3) + 1.2 * Math.sin(t * 0.8 + x * 0.3);
          for (var y = Math.floor(R - alt); y < R; y++) g.pinta(x + (y < R - alt + 1.5 ? Math.round(Math.sin(t + x) * 0.5) : 0), y, [22, 64, 36], 0.9);
        }
        for (var i = 0; i < 30; i++) {
          var px = C * hash(i, 1) + 7 * Math.sin(t * 0.3 * (0.5 + hash(i, 2)) + i);
          var py = R * (0.2 + 0.65 * hash(i, 3)) + 4 * Math.sin(t * 0.22 * (0.5 + hash(i, 4)) + i * 2);
          var brilho = Math.max(0, Math.sin(t * 1.4 * (0.6 + hash(i, 5)) + i * 1.7));
          if (brilho < 0.05) continue;
          g.pinta(px, py, [255, 252, 205], brilho);
          [[1, 0], [-1, 0], [0, 1], [0, -1]].forEach(function (o) { g.pinta(px + o[0], py + o[1], [226, 240, 120], brilho * 0.45); });
          [[1, 1], [-1, 1], [1, -1], [-1, -1]].forEach(function (o) { g.pinta(px + o[0], py + o[1], [200, 225, 100], brilho * 0.2); });
        }
      }
    },
    peixes: {
      nome: 'Peixes', tom: 'escuro',
      fundo: function (ctx, W, H) { degrade(ctx, W, H, ['#08090C', '#0C1014', '#11171C']); },
      quadro: function (g, t) {
        var C = g.cols, R = g.rows;
        var cores = [[240, 112, 42], [244, 240, 232], [32, 30, 30]];
        for (var f = 0; f < 5; f++) {
          var s = 0.7 + hash(f, 1) * 0.6, ph = hash(f, 2) * 6.28, tam = 1.6 + hash(f, 3) * 1.2;
          var fx = function (tt) { return C * (0.5 + 0.4 * Math.sin(tt * 0.11 * s + ph)); };
          var fy = function (tt) { return R * (0.5 + 0.38 * Math.sin(tt * 0.07 * s + ph * 1.7)); };
          var hx = fx(t), hy = fy(t), dx = hx - fx(t - 0.3), dy = hy - fy(t - 0.3), dl = Math.hypot(dx, dy) || 1;
          dx /= dl; dy /= dl;
          var L = Math.round(8 * tam);
          for (var j = 0; j <= L; j++) {
            var q = j / L, onda = Math.sin(t * 4 + j * 0.55) * q * 1.3;
            var x = hx - dx * j * 0.9 - dy * onda, y = hy - dy * j * 0.9 + dx * onda;
            var larg = tam * 1.25 * (1 - Math.pow(q, 1.4)) + 0.35;
            var mancha = hash(f * 31 + j, 5), cor = mancha > 0.55 ? cores[0] : mancha > 0.12 ? cores[1] : cores[2];
            g.disco(x, y, larg, cor, 0.92);
            if (j === Math.round(L * 0.25)) { g.disco(x - dy * larg * 1.6, y + dx * larg * 1.6, 0.6, cores[1], 0.6); g.disco(x + dy * larg * 1.6, y - dx * larg * 1.6, 0.6, cores[1], 0.6); }
            if (j === L) { g.pinta(x - dx - dy * 1.2, y - dy + dx * 1.2, cores[0], 0.75); g.pinta(x - dx + dy * 1.2, y - dy - dx * 1.2, cores[0], 0.75); }
          }
        }
        g.cada(function (x, y) { if (hash(x, y + 3) > 0.996) g.pinta(x, y, [120, 140, 150], 0.18 + 0.1 * Math.sin(t + x)); });
      }
    },
    teclas: {
      nome: 'Teclas', tom: 'escuro',
      fundo: function (ctx, W, H) { degrade(ctx, W, H, ['#0B1020', '#10172E', '#131C38']); },
      quadro: function (g, t) {
        var cor = [214, 220, 234];
        g.cada(function (x, y) {
          var n = fbm(x * 0.035 + t * 0.025, y * 0.05 - t * 0.015);
          var faixa = Math.sin((x + y * 1.6) * 0.06 - t * 0.35);
          var v = n + 0.22 * faixa;
          if (v > 0.66) g.pinta(x, y, cor, Math.min(0.9, 0.35 + (v - 0.66) * 4));
          else if (hash(x, y) > 0.994) g.pinta(x, y, cor, 0.25 + 0.25 * Math.sin(t * 2 + x));
        });
      }
    }
  };
  App.CENAS = CENAS;
  var ORDEM_CENAS = ['nenhum', 'pontos', 'lago', 'ceu', 'noite', 'por-do-sol', 'aguas-vivas', 'vaga-lumes', 'peixes', 'teclas'];

  /* ============================ desenho ============================== */
  var grades = {};
  // do mais apagado ao mais aceso
  var RAMPA = '.:-=+*#%@';
  var LETRA = 'ui-monospace, Consolas, "Cascadia Mono", "Courier New", monospace';
  function desenhar(canvas, cena, t, cel, estilo) {
    var ctx = canvas.getContext('2d'), W = canvas.width, H = canvas.height;
    var cols = Math.ceil(W / cel), rows = Math.ceil(H / cel), k = cols + 'x' + rows;
    var g = grades[k] || (grades[k] = new Grade(cols, rows));
    g.a.fill(0);
    cena.fundo(ctx, W, H);
    cena.quadro(g, t);
    if (estilo === 'ascii') { desenharLetras(ctx, g, cel); return; }
    var ponto = cena.forma === 'ponto', tam = Math.max(1, Math.round(cel * 0.18)), gap = Math.max(1, Math.round(cel * 0.1));
    for (var i = 0; i < g.a.length; i++) {
      var a = g.a[i]; if (a < 0.03) continue;
      var x = (i % cols) * cel, y = Math.floor(i / cols) * cel, r = g.r[i], gg = g.g[i], b = g.b[i];
      ctx.fillStyle = 'rgba(' + r + ',' + gg + ',' + b + ',' + a.toFixed(2) + ')';
      if (ponto) { ctx.fillRect(x + cel / 2 - tam / 2, y + cel / 2 - tam / 2, tam, tam); continue; }
      ctx.fillRect(x + gap, y + gap, cel - gap * 2, cel - gap * 2);
      if (a > 0.3 && cel >= 6) {
        // topo da tecla: um pouco mais claro, dá o relevo
        ctx.fillStyle = 'rgba(' + Math.min(255, r + 40) + ',' + Math.min(255, gg + 40) + ',' + Math.min(255, b + 40) + ',' + (a * 0.55).toFixed(2) + ')';
        ctx.fillRect(x + gap * 2, y + gap * 2, cel - gap * 4, cel - gap * 5);
      }
    }
  }
  // estilo ASCII: um caractere por célula, na cor dela
  function desenharLetras(ctx, g, cel) {
    var cols = g.cols, meio = cel / 2, ultimaCor = '';
    ctx.font = '700 ' + Math.round(cel * 1.05) + 'px ' + LETRA;
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    for (var i = 0; i < g.a.length; i++) {
      var a = g.a[i]; if (a < 0.05) continue;
      var cor = 'rgba(' + g.r[i] + ',' + g.g[i] + ',' + g.b[i] + ',' + (0.35 + 0.65 * a).toFixed(2) + ')';
      if (cor !== ultimaCor) { ctx.fillStyle = cor; ultimaCor = cor; }
      ctx.fillText(RAMPA[Math.min(RAMPA.length - 1, Math.floor(a * RAMPA.length))], (i % cols) * cel + meio, Math.floor(i / cols) * cel + meio);
    }
  }
  App.desenharCena = desenhar;

  var tela = null, raf = null, ultimo = 0, cenaId = 'nenhum', inicio = performance.now();
  // parado, a cena mostra o instante tParado; ao ligar o movimento, ela continua dali
  var tParado = 3;
  function emMovimento() { return !semMovimento && cfg().fundoMovimento === true; }
  function estilo() { return cfg().fundoEstilo === 'ascii' ? 'ascii' : 'pixel'; }
  function dpr() { return Math.min(window.devicePixelRatio || 1, 2); }
  function ajustarTela() {
    if (!tela) return;
    tela.width = Math.round(window.innerWidth * dpr());
    tela.height = Math.round(window.innerHeight * dpr());
    quadro(true);
  }
  function quadro(forcar) {
    var cena = CENAS[cenaId]; if (!tela || !cena) return;
    var mov = emMovimento(), t = mov ? (performance.now() - inicio) / 1000 : tParado;
    if (forcar || mov) desenhar(tela, cena, t, Math.round(12 * dpr()), estilo());
  }
  function laco(ts) {
    raf = null;
    if (document.hidden || cenaId === 'nenhum') return;
    // cenas lentas: 12 quadros por segundo bastam e poupam o processador
    if (ts - ultimo > 1000 / 12) { ultimo = ts; quadro(); }
    if (emMovimento()) raf = requestAnimationFrame(laco);
  }
  function iniciarFundo(id) {
    var root = document.documentElement;
    cenaId = CENAS[id] ? id : 'nenhum';
    if (raf) { cancelAnimationFrame(raf); raf = null; }
    if (cenaId === 'nenhum') {
      if (tela) { tela.remove(); tela = null; }
      root.removeAttribute('data-fundo'); root.removeAttribute('data-fundo-tom');
      return;
    }
    if (!tela) {
      tela = document.createElement('canvas'); tela.id = 'fundoCena'; tela.setAttribute('aria-hidden', 'true');
      document.body.insertBefore(tela, document.body.firstChild);
    }
    root.setAttribute('data-fundo', cenaId); root.setAttribute('data-fundo-tom', CENAS[cenaId].tom);
    ajustarTela();
    raf = requestAnimationFrame(laco);
  }
  window.addEventListener('resize', function () { clearTimeout(ajustarTela._t); ajustarTela._t = setTimeout(ajustarTela, 150); });
  document.addEventListener('visibilitychange', function () { if (!document.hidden && tela && !raf) raf = requestAnimationFrame(laco); });

  /* ============================ aplicar ============================== */
  var ICONE_TECLAS = "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 40 40'%3E%3Crect width='40' height='40' rx='9' fill='%23111113'/%3E%3Cg fill='%23ECEAE5'%3E%3Crect x='7' y='7' width='7' height='7' rx='2'/%3E%3Crect x='16.5' y='7' width='7' height='7' rx='2'/%3E%3Crect x='26' y='7' width='7' height='7' rx='2' opacity='.45'/%3E%3Crect x='7' y='16.5' width='7' height='7' rx='2' opacity='.45'/%3E%3Crect x='16.5' y='16.5' width='7' height='7' rx='2'/%3E%3Crect x='26' y='16.5' width='7' height='7' rx='2'/%3E%3Crect x='7' y='26' width='7' height='7' rx='2'/%3E%3Crect x='16.5' y='26' width='7' height='7' rx='2' opacity='.45'/%3E%3Crect x='26' y='26' width='7' height='7' rx='2'/%3E%3C/g%3E%3C/svg%3E";
  var iconeFlor = null;
  App.aplicarTema = function () {
    var t = App.temaAtual(), root = document.documentElement, c = cfg();
    root.setAttribute('data-tema', t);
    var link = document.querySelector('link[rel="icon"]');
    if (link) { if (!iconeFlor) iconeFlor = link.href; link.href = t === 'flor' ? iconeFlor : ICONE_TECLAS; }
    var meta = document.querySelector('meta[name="theme-color"]');
    if (meta) meta.content = t === 'escuro' ? '#07090D' : t === 'claro' ? '#FFFFFF' : '#FFF5F8';
    var fundo = c.fundo || 'nenhum';
    if (fundo !== cenaId) iniciarFundo(fundo);
    try { localStorage.setItem(CHAVE_TEMA, JSON.stringify({ tema: t, fundo: fundo, tom: CENAS[fundo] ? CENAS[fundo].tom : '' })); } catch (e) { /* opcional */ }
    if (App.montarMarca && App.st) App.montarMarca();
    if (App.timer && App.timer.redesenhar) App.timer.redesenhar();
  };
  if (mq.addEventListener) mq.addEventListener('change', function () { if ((cfg().tema || 'auto') === 'auto') { App.aplicarTema(); App.render(); } });

  /* ===================== escolha em Ajustes ========================== */
  function htmlChaveMovimento() {
    var lig = emMovimento();
    return '<button type="button" class="chave" role="switch" id="chaveMovimento" data-acao="mover-fundo" aria-checked="' + lig + '"' + (semMovimento ? ' disabled' : '') +
      ' title="' + (semMovimento ? 'O sistema pede menos movimento: o fundo fica parado.' : 'O fundo escolhido se mexe devagar. Desligado, ele fica parado.') + '">' +
      '<span class="trilho" aria-hidden="true"></span><span>Fundo em movimento</span><b class="estado"><span data-se="true">Ligado</span><span data-se="false">Desligado</span></b></button>';
  }
  App.cartaoAparencia = function () {
    var c = cfg(), tema = c.tema || 'auto', fundo = c.fundo || 'nenhum', est = estilo();
    var h = '<div class="cartao secao"><div class="aparencia-topo"><h2>Aparência</h2>' + htmlChaveMovimento() + '</div>' +
      '<p class="pequeno muted">Muda na hora e fica salvo. O fundo aparece atrás do conteúdo, em todas as telas, e fica parado ' +
      (semMovimento ? '(o sistema pede menos movimento).' : 'enquanto o movimento estiver desligado.') + '</p>' +
      '<h3 style="margin:10px 0 8px">Tema</h3><div class="temas" role="group" aria-label="Tema">' +
      TEMAS.map(function (x) {
        return '<button type="button" class="tema-op" data-acao="escolher-tema" data-v="' + x.id + '" aria-pressed="' + (tema === x.id) + '"><span class="amostra"><i style="background:' + x.amostra[0] + '"></i><i style="background:' + x.amostra[1] + '"></i></span>' + esc(x.nome) + '<small>' + esc(x.desc) + '</small></button>';
      }).join('') + '</div>' +
      '<div class="aparencia-topo fundo-topo"><h3>Fundo</h3><div class="segmentos" role="group" aria-label="Estilo do fundo">' +
      [['pixel', 'Pixel'], ['ascii', 'ASCII']].map(function (e) {
        return '<button type="button" data-acao="estilo-fundo" data-v="' + e[0] + '" aria-pressed="' + (est === e[0]) + '">' + e[1] + '</button>';
      }).join('') + '</div></div><div class="temas" role="group" aria-label="Fundo">' +
      ORDEM_CENAS.map(function (id) {
        var n = id === 'nenhum' ? 'Nenhum' : CENAS[id].nome;
        return '<button type="button" class="tema-op" data-acao="escolher-fundo" data-v="' + id + '" aria-pressed="' + (fundo === id) + '"><canvas data-previa="' + id + '" width="236" height="128" aria-hidden="true"></canvas>' + esc(n) + '</button>';
      }).join('') + '</div></div>';
    return h;
  };
  App.desenharPrevias = function () {
    App.$$('canvas[data-previa]').forEach(function (cv) {
      var id = cv.getAttribute('data-previa'), ctx = cv.getContext('2d');
      if (id === 'nenhum') {
        ctx.fillStyle = getComputedStyle(document.documentElement).getPropertyValue('--petala').trim() || '#F3F2EF';
        ctx.fillRect(0, 0, cv.width, cv.height);
        return;
      }
      // no ASCII a célula é maior, para os caracteres aparecerem na miniatura
      desenhar(cv, CENAS[id], 3, estilo() === 'ascii' ? 10 : 8, estilo());
    });
  };
  function salvarAparencia() { App.salvar(true); App.aplicarTema(); App.render(); }
  A['escolher-tema'] = function (el) { cfg().tema = el.getAttribute('data-v'); salvarAparencia(); };
  A['escolher-fundo'] = function (el) { cfg().fundo = el.getAttribute('data-v'); salvarAparencia(); };
  // os dois mudam só o que é deles, sem redesenhar Ajustes (o que foi digitado e não salvo continua)
  A['mover-fundo'] = function (el) {
    if (semMovimento) return;
    var ligar = !emMovimento();
    if (ligar) inicio = performance.now() - tParado * 1000;
    else tParado = (performance.now() - inicio) / 1000;
    cfg().fundoMovimento = ligar;
    App.salvar(true);
    el.outerHTML = htmlChaveMovimento();
    var nova = document.getElementById('chaveMovimento'); if (nova) nova.focus();
    if (raf) { cancelAnimationFrame(raf); raf = null; }
    quadro(true);
    if (ligar && tela) raf = requestAnimationFrame(laco);
  };
  A['estilo-fundo'] = function (el) {
    cfg().fundoEstilo = el.getAttribute('data-v');
    App.salvar(true);
    App.$$('[data-acao="estilo-fundo"]').forEach(function (b) { b.setAttribute('aria-pressed', String(b === el)); });
    App.desenharPrevias();
    quadro(true);
  };
})();
