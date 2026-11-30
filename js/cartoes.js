/* =====================================================================
   Meu Plano UFU — cartões de memória (flashcards).

   Frente e verso, por matéria e, se quiser, por conteúdo do edital, para o
   que se decora: fórmulas, datas, conceitos, regras. A revisão espaçada
   fica em planejador.js (novoCartao, revisarCartao, cartoesParaRever).

   De onde vêm os cartões:
   - do caderno de erros: "Virar cartão" usa a pergunta e a lição anotadas;
   - criados à mão (+ Novo cartão, ou pelo Registrar);
   - importados do Anki (arquivo de texto exportado por ele).

   A revisão é uma só por dia, junto com o caderno de erros: o aviso do
   Início diz quantos erros e cartões há para hoje, e um leva ao outro.
   ===================================================================== */
(function () {
  'use strict';
  var App = window.App, P = App.P, U = App.U, esc = App.esc, I = App.icones, V = App.telas, A = App.acoes, C = App.campos, S = App.ui;
  var st = function () { return App.st; };
  var POR_PAGINA = 60;
  var LIMITES = [5, 10, 15, 20, 30, 50];

  function cartao(id) { return st().cartoes.filter(function (c) { return c.id === id; })[0] || null; }
  function emDias(n) { return n <= 1 ? 'amanhã' : 'em ' + n + ' dias'; }
  function opcoesMateria(sel) {
    return P.OBJETIVAS.concat(['red']).map(function (k) { return '<option value="' + k + '"' + (k === sel ? ' selected' : '') + '>' + esc(App.disc(k).nome) + '</option>'; }).join('');
  }
  function opcoesTop(disc, sel) {
    return '<option value="">(nenhum)</option>' + (P.todosTopicos(st()).porDisc[disc] || []).map(function (t) { return '<option value="' + esc(t.id) + '"' + (t.id === sel ? ' selected' : '') + '>' + esc(t.sub) + '</option>'; }).join('');
  }
  function discPadrao() { return S.cartDisc || P.OBJETIVAS[0] || 'mat'; }

  /* =============================== tela ============================== */
  V.cartoes = function () {
    var s = st(), hoje = P.hoje(), fila = P.cartoesParaRever(s, hoje), cs = s.cartoes;
    var novosEsperando = cs.filter(function (c) { return c.novo; }).length;
    var nFila = fila.length, nNovosHoje = fila.filter(function (c) { return c.novo; }).length;
    var h = '<header class="cabeca"><div><p class="sauda">Fórmulas, datas e conceitos</p><h1>Cartões de memória</h1></div>' +
      '<div class="cabeca-acoes"><button class="bt" data-acao="cartao-importar">Importar do Anki</button><button class="bt pri" data-acao="cartao-novo">Novo cartão</button></div></header>';
    var limite = s.config.cartoesNovosDia;
    h += '<div class="grade g2"><div class="cartao"><h2>Para revisar hoje</h2>' +
      (nFila ? '<p class="numero-grande">' + nFila + '</p><p>' + (nFila === 1 ? 'cartão' : 'cartões') + ' para hoje' + (nNovosHoje ? ', ' + nNovosHoje + (nNovosHoje === 1 ? ' novo' : ' novos') : '') + '. Leva poucos minutos.</p><button class="bt pri" data-acao="revisar-cartoes">Revisar agora</button>'
        : '<div class="vazio">' + I.estrela + '<p>' + (cs.length ? 'Nada para hoje.' + (proximaData(s) ? ' O próximo volta em ' + P.br(proximaData(s)) + '.' : '') : 'Ainda não há cartões. Crie um, transforme uma anotação do caderno de erros em cartão ou importe do Anki.') + '</p></div>') +
      '<div class="campo campo-limite"><label for="cartLimite">Cartões novos por dia</label><select id="cartLimite" data-campo="cart-limite">' +
      LIMITES.concat(LIMITES.indexOf(limite) < 0 ? [limite] : []).sort(function (a, b) { return a - b; }).map(function (n) { return '<option value="' + n + '"' + (n === limite ? ' selected' : '') + '>' + n + '</option>'; }).join('') +
      '</select><p class="pequeno muted">Os demais esperam a vez' + (novosEsperando > nNovosHoje ? ' (' + (novosEsperando - nNovosHoje) + ' esperando)' : '') + '. Assim a revisão não vira uma bola de neve.</p></div></div>';
    var porDisc = {}; cs.forEach(function (c) { porDisc[c.disc] = (porDisc[c.disc] || 0) + 1; });
    var ks = Object.keys(porDisc).sort(function (a, b) { return porDisc[b] - porDisc[a]; });
    h += '<div class="cartao"><h2>Seus cartões</h2>' + (cs.length ? '<p class="pequeno muted">' + cs.length + (cs.length === 1 ? ' cartão' : ' cartões') + (firmes(cs) ? ' · ' + firmes(cs) + ' já firmes (voltam a cada 3 semanas ou mais)' : '') + '</p>' +
      App.grafBarrasH(ks.map(function (k) { return { rot: App.disc(k).nome, v: porDisc[k], rotulo: porDisc[k], cor: App.disc(k).cor }; })) : '<p class="muted">Bons para o que se decora: fórmulas de Física e Química, datas de História, conceitos de Filosofia e Sociologia, regras de gramática.</p>') + '</div></div>';
    // lista
    var busca = (S.cartBusca || '').trim().toLowerCase(), fd = S.cartFiltroDisc || '';
    var lista = cs.filter(function (c) {
      if (fd && c.disc !== fd) return false;
      return !busca || (c.frente + ' ' + c.verso).toLowerCase().indexOf(busca) >= 0;
    }).sort(function (a, b) { return a.criado < b.criado ? 1 : a.criado > b.criado ? -1 : 0; });
    var mostrar = S.cartMais || POR_PAGINA;
    h += '<div class="cartao secao"><div class="cartao-titulo"><h2>Cartões</h2><div class="filtros-erros filtros-cartoes"><input type="search" id="cartBusca" placeholder="Buscar nos cartões" value="' + esc(S.cartBusca || '') + '" data-campo="cart-busca" aria-label="Buscar nos cartões">' +
      '<select data-campo="cart-filtro-disc" aria-label="Matéria"><option value="">Todas as matérias</option>' + P.OBJETIVAS.concat(['red']).map(function (k) { return '<option value="' + k + '"' + (k === fd ? ' selected' : '') + '>' + esc(App.disc(k).nome) + '</option>'; }).join('') + '</select></div></div>' +
      '<div id="cartLista">' + htmlLista(lista, mostrar) + '</div></div>';
    return h;
  };
  function firmes(cs) { return cs.filter(function (c) { return !c.novo && c.intervalo >= 21; }).length; }
  function proximaData(s) { var d = s.cartoes.filter(function (c) { return !c.novo; }).map(function (c) { return c.prox; }).sort()[0]; return d || null; }
  function htmlLista(lista, mostrar) {
    if (!lista.length) return '<p class="muted">' + (st().cartoes.length ? 'Nenhum cartão nesta busca.' : 'Nenhum cartão ainda.') + '</p>';
    return '<div class="lista-erros">' + lista.slice(0, mostrar).map(htmlCartao).join('') + '</div>' +
      (lista.length > mostrar ? '<p style="margin-top:12px"><button class="bt" data-acao="cart-mais">Mostrar mais (' + (lista.length - mostrar) + ')</button></p>' : '');
  }
  function htmlCartao(c) {
    var t = c.top && App.top(c.top), hoje = P.hoje();
    var quando = c.novo ? '<span class="tag lilas">Novo</span>' : c.prox <= hoje ? '<b>Para hoje</b>' : 'Volta em ' + App.dataCurta(c.prox);
    return '<article class="erro-cartao cartao-memoria"><div class="erro-topo">' + App.chipDisc(c.disc) + (t ? '<span class="pequeno">' + esc(t.sub) + '</span>' : '') +
      (c.origem && c.origem.erro ? '<span class="tag cinza">do caderno</span>' : c.origem && c.origem.anki ? '<span class="tag cinza">Anki</span>' : '') + '</div>' +
      '<p class="erro-perg">' + esc(c.frente) + '</p>' +
      '<details class="erro-licao"><summary>Ver o verso</summary><p>' + esc(c.verso) + '</p></details>' +
      '<div class="erro-pe"><span class="pequeno">' + quando + '</span><span class="acoes-prova"><button class="bt p" data-acao="cartao-editar" data-id="' + c.id + '">Editar</button><button class="bt p sutil" data-acao="cartao-excluir" data-id="' + c.id + '">Excluir</button></span></div></article>';
  }
  var tBusca;
  C['cart-busca'] = function (el) {
    clearTimeout(tBusca);
    tBusca = setTimeout(function () {
      S.cartBusca = el.value; S.cartMais = 0;
      var busca = el.value.trim().toLowerCase(), fd = S.cartFiltroDisc || '';
      var lista = st().cartoes.filter(function (c) { return (!fd || c.disc === fd) && (!busca || (c.frente + ' ' + c.verso).toLowerCase().indexOf(busca) >= 0); })
        .sort(function (a, b) { return a.criado < b.criado ? 1 : a.criado > b.criado ? -1 : 0; });
      var l = App.$('#cartLista'); if (l) l.innerHTML = htmlLista(lista, POR_PAGINA);
    }, 160);
  };
  C['cart-filtro-disc'] = function (el) { S.cartFiltroDisc = el.value; S.cartMais = 0; App.render(); };
  C['cart-limite'] = function (el) { st().config.cartoesNovosDia = Math.max(1, +el.value || 15); App.salvar(); App.render(); App.toast('Até ' + el.value + ' cartões novos por dia.'); };
  A['cart-mais'] = function () { S.cartMais = (S.cartMais || POR_PAGINA) + POR_PAGINA; App.render(); };

  /* ============================ criar e editar ======================= */
  /* o: { id } para editar; { erro } para virar cartão a partir do caderno; {} para novo */
  function abrirEditor(o) {
    o = o || {};
    var s = st(), c = o.id ? cartao(o.id) : null, e = o.erro ? s.erros.filter(function (x) { return x.id === o.erro; })[0] : null;
    var disc = c ? c.disc : e ? e.disc : discPadrao(), top = c ? c.top : e ? e.top : '';
    var frente = c ? c.frente : e ? (e.pergunta || '') : '', verso = c ? c.verso : e ? (e.licao || '') : '';
    var html = '<div class="linha-campos"><div class="campo"><label for="kDisc">Matéria</label><select id="kDisc">' + opcoesMateria(disc) + '</select></div>' +
      '<div class="campo"><label for="kTop">Conteúdo (opcional)</label><select id="kTop">' + opcoesTop(disc, top) + '</select></div></div>' +
      '<div class="campo"><label for="kFrente">Frente: a pergunta</label><textarea id="kFrente" rows="3" placeholder="Ex.: Fórmula da velocidade média">' + esc(frente) + '</textarea></div>' +
      '<div class="campo"><label for="kVerso">Verso: a resposta</label><textarea id="kVerso" rows="3" placeholder="Ex.: v = Δs / Δt">' + esc(verso) + '</textarea></div>' +
      '<p class="pequeno muted">Uma ideia por cartão, curta. Pergunta que se responde de cabeça em poucos segundos.</p>';
    function ler(k) {
      var d = { disc: k.querySelector('#kDisc').value, top: k.querySelector('#kTop').value, frente: k.querySelector('#kFrente').value.trim(), verso: k.querySelector('#kVerso').value.trim() };
      if (!d.frente || !d.verso) { App.toast('Preencha a frente e o verso.'); return null; }
      return d;
    }
    function gravar(k) {
      var d = ler(k); if (!d) return false;
      S.cartDisc = d.disc;
      if (c) Object.keys(d).forEach(function (x) { c[x] = d[x]; });
      else { if (e) d.origem = { erro: e.id }; P.novoCartao(s, d, P.hoje()); }
      App.salvar(true);
      return true;
    }
    var botoes = [{ rot: 'Cancelar' }];
    if (!c && !e) botoes.push({ rot: 'Salvar e criar outro', acao: function (k) {
      if (!gravar(k)) return false;
      k.querySelector('#kFrente').value = ''; k.querySelector('#kVerso').value = ''; k.querySelector('#kFrente').focus();
      App.toast('Cartão salvo.'); App.render();
      return false;
    } });
    botoes.push({ rot: c ? 'Salvar' : 'Criar cartão', pri: true, acao: function (k) {
      if (!gravar(k)) return false;
      App.render(); App.toast(c ? 'Cartão salvo.' : 'Cartão criado. Ele entra na revisão de hoje.');
    } });
    App.modal({
      titulo: c ? 'Editar cartão' : e ? 'Virar cartão' : 'Novo cartão', sub: e ? 'A pergunta e a lição da anotação já vieram. Deixe curto: o cartão é para lembrar, não para resolver de novo.' : '',
      html: html, botoes: botoes,
      aoAbrir: function (k) {
        k.querySelector('#kDisc').addEventListener('change', function (ev) { k.querySelector('#kTop').innerHTML = opcoesTop(ev.target.value); });
        setTimeout(function () { var f = k.querySelector('#kFrente'); if (f) f.focus(); }, 0);
      }
    });
  }
  A['cartao-novo'] = function () { abrirEditor({}); };
  A['cartao-editar'] = function (el) { abrirEditor({ id: el.getAttribute('data-id') }); };
  A['cartao-de-erro'] = function (el) { abrirEditor({ erro: el.getAttribute('data-id') }); };
  A['cartao-excluir'] = function (el) {
    var id = el.getAttribute('data-id');
    App.confirmar('Excluir cartão', 'Este cartão sai da revisão.', 'Excluir', function () { st().cartoes = st().cartoes.filter(function (c) { return c.id !== id; }); App.salvar(true); App.render(); });
  };
  /* botão do caderno de erros: só para anotação com lição e ainda sem cartão */
  App.botaoVirarCartao = function (e) {
    if (!e.licao) return '';
    if ((st().cartoes || []).some(function (c) { return c.origem && c.origem.erro === e.id; })) return '<span class="tag cinza">tem cartão</span>';
    return '<button class="bt p sutil" data-acao="cartao-de-erro" data-id="' + e.id + '">Virar cartão</button>';
  };

  /* ============================== revisão ============================ */
  A['revisar-cartoes'] = function () {
    var fila = P.cartoesParaRever(st(), P.hoje()).map(function (c) { return c.id; });
    if (!fila.length) { App.toast('Nenhum cartão para hoje.'); return; }
    var i = 0, cont = { errei: 0, dificil: 0, facil: 0 }, repetidos = {}, revisados = {};
    App.modal({
      titulo: 'Revisar cartões', html: '<div id="cartRev" class="cart-rev"></div>', botoes: [{ rot: 'Fechar' }],
      aoAbrir: function (corpo) {
        var box = corpo.querySelector('#cartRev'), virado = false;
        function fim() {
          var n = Object.keys(revisados).length, erros = P.errosParaRever(st(), P.hoje()).length;
          box.innerHTML = '<div class="vazio">' + I.estrela + '<p><b>Pronto!</b> Você revisou ' + n + (n === 1 ? ' cartão' : ' cartões') + '.</p>' +
            '<p class="pequeno">Fácil: ' + cont.facil + ' · Difícil: ' + cont.dificil + ' · Errei: ' + cont.errei + (cont.errei ? '. Os que errou voltam amanhã.' : '') + '</p>' +
            (erros ? '<p><button class="bt pri" data-r="erros">Refazer ' + erros + (erros === 1 ? ' erro do caderno' : ' erros do caderno') + '</button></p>' : '') + '</div>';
          App.salvar(true); App.render();
        }
        function mostrar() {
          if (i >= fila.length) { fim(); return; }
          var c = cartao(fila[i]); if (!c) { i++; mostrar(); return; }
          var t = c.top && App.top(c.top); virado = false;
          var rep = !!revisados[c.id];
          box.innerHTML = '<p class="pequeno muted">' + (i + 1) + ' de ' + fila.length + (rep ? ' · de novo, para fixar' : c.novo ? ' · novo' : '') + '</p>' +
            '<div class="erro-topo">' + App.chipDisc(c.disc) + (t ? '<span class="pequeno">' + esc(t.sub) + '</span>' : '') + '</div>' +
            '<p class="cart-frente">' + esc(c.frente) + '</p>' +
            '<div id="cartVerso" hidden><p class="cart-verso">' + esc(c.verso) + '</p></div>' +
            '<div class="acoes-prova cart-botoes" id="cartBotoes"><button class="bt pri" data-r="ver">Mostrar resposta</button></div>' +
            '<p class="pequeno muted cart-teclas">Teclado: espaço mostra a resposta; 1, 2 e 3 respondem.</p>';
          box.querySelector('[data-r="ver"]').focus();
        }
        function virar() {
          var c = cartao(fila[i]); if (!c || virado) return;
          virado = true;
          box.querySelector('#cartVerso').hidden = false;
          var rep = !!revisados[c.id];
          var rot = function (r) { return rep ? '' : '<span class="quando">' + emDias(P.proximoIntervalo(c, r)) + '</span>'; };
          box.querySelector('#cartBotoes').innerHTML = '<button class="bt" data-r="errei">Errei' + rot('errei') + '</button><button class="bt" data-r="dificil">Difícil' + rot('dificil') + '</button><button class="bt pri" data-r="facil">Fácil' + rot('facil') + '</button>';
          box.querySelector('[data-r="facil"]').focus();
        }
        function responder(r) {
          var id = fila[i];
          if (!revisados[id]) {
            // a primeira resposta do dia é a que conta; a repetição é só para fixar
            P.revisarCartao(st(), id, r, P.hoje()); revisados[id] = r; cont[r]++;
            App.salvar(true);
          }
          if (r === 'errei' && !repetidos[id]) { repetidos[id] = true; fila.push(id); }
          i++; mostrar();
        }
        box.addEventListener('click', function (ev) {
          var b = ev.target.closest('[data-r]'); if (!b) return;
          var r = b.getAttribute('data-r');
          if (r === 'ver') virar();
          else if (r === 'erros') { App.$$('.fundo-modal').forEach(function (m) { m.remove(); }); A['revisar-erros'](); }
          else responder(r);
        });
        function tecla(ev) {
          if (!document.body.contains(box)) { document.removeEventListener('keydown', tecla); return; }
          if (ev.target.closest && ev.target.closest('input, textarea, select')) return;
          if (i >= fila.length) return;
          if (!virado && (ev.key === ' ' || ev.key === 'Enter')) { ev.preventDefault(); virar(); }
          else if (virado && ['1', '2', '3'].indexOf(ev.key) >= 0) { ev.preventDefault(); responder(['errei', 'dificil', 'facil'][+ev.key - 1]); }
        }
        document.addEventListener('keydown', tecla);
        mostrar();
      }
    });
  };
  /* a revisão do dia: erros primeiro, depois os cartões */
  A['revisar-hoje'] = function () {
    if (P.errosParaRever(st(), P.hoje()).length) A['revisar-erros']();
    else A['revisar-cartoes']();
  };

  /* ============================ importar do Anki ===================== */
  /* Anki: Arquivo > Exportar > "Notas em texto simples" (.txt). Aceita
     também texto colado, separado por tabulação, ponto e vírgula ou vírgula,
     uma linha por cartão: frente, verso. */
  function textoLimpo(html) {
    var t = String(html).replace(/\[sound:[^\]]*\]/g, '').replace(/<br\s*\/?>/gi, '\n').replace(/<\/(div|p|li)>/gi, '\n').replace(/<[^>]+>/g, '');
    var el = document.createElement('textarea'); el.innerHTML = t;
    return el.value.replace(/ /g, ' ').replace(/[ \t]+\n/g, '\n').replace(/\n{3,}/g, '\n\n').trim();
  }
  function separar(linhas, sep) {
    // CSV simples: aspas duplas guardam o separador e quebras de linha; "" é uma aspa
    var regs = [], campo = '', reg = [], aspas = false, txt = linhas;
    for (var i = 0; i < txt.length; i++) {
      var ch = txt[i];
      if (aspas) {
        if (ch === '"') { if (txt[i + 1] === '"') { campo += '"'; i++; } else aspas = false; }
        else campo += ch;
      } else if (ch === '"' && campo === '') aspas = true;
      else if (ch === sep) { reg.push(campo); campo = ''; }
      else if (ch === '\n') { reg.push(campo); regs.push(reg); reg = []; campo = ''; }
      else if (ch !== '\r') campo += ch;
    }
    if (campo !== '' || reg.length) { reg.push(campo); regs.push(reg); }
    return regs;
  }
  App.lerAnki = function (texto) {
    var linhas = String(texto || '').replace(/^﻿/, '').split(/\r?\n/);
    var sep = null, pular = {}, html = true, corpo = [];
    var NOMES = { tab: '\t', semicolon: ';', comma: ',', pipe: '|', space: ' ', colon: ':' };
    linhas.forEach(function (l) {
      var m = /^#(\w[\w ]*):(.*)$/.exec(l);
      if (m && !corpo.length) {
        var k = m[1].toLowerCase().trim(), v = m[2].trim();
        if (k === 'separator') sep = NOMES[v.toLowerCase()] || v;
        else if (k === 'html') html = v !== 'false';
        else if (/column$/.test(k)) pular[(+v) - 1] = true; // notetype, deck, tags, guid
        return;
      }
      corpo.push(l);
    });
    var txt = corpo.join('\n');
    if (!sep) sep = /\t/.test(txt) ? '\t' : /;/.test(txt) ? ';' : ',';
    var vistos = {}, saida = [];
    separar(txt, sep).forEach(function (r) {
      var cs = r.filter(function (_, i) { return !pular[i]; });
      var f = html ? textoLimpo(cs[0] || '') : (cs[0] || '').trim(), v = html ? textoLimpo(cs[1] || '') : (cs[1] || '').trim();
      if (!f || !v) return;
      var k = f + '\u0001' + v; if (vistos[k]) return; vistos[k] = true;
      saida.push({ frente: f.slice(0, 2000), verso: v.slice(0, 4000) });
    });
    return saida;
  };
  A['cartao-importar'] = function () {
    var lidos = [];
    App.modal({
      titulo: 'Importar do Anki',
      sub: 'No Anki: Arquivo > Exportar > "Notas em texto simples". Escolha o arquivo aqui ou cole o texto (uma linha por cartão: frente e verso separados por tabulação ou ponto e vírgula).',
      html: '<div class="campo"><label for="ankArq">Arquivo (.txt)</label><input type="file" id="ankArq" accept=".txt,.csv,.tsv,text/plain"></div>' +
        '<div class="campo"><label for="ankTxt">Ou cole aqui</label><textarea id="ankTxt" rows="5" placeholder="Fórmula da velocidade média&#9;v = Δs / Δt"></textarea></div>' +
        '<div class="campo"><label for="ankDisc">Matéria dos cartões</label><select id="ankDisc">' + opcoesMateria(discPadrao()) + '</select></div>' +
        '<div id="ankPrevia" class="pequeno muted">Nenhum cartão lido ainda.</div>',
      botoes: [{ rot: 'Cancelar' }, { rot: 'Importar', pri: true, acao: function (k) {
        if (!lidos.length) { App.toast('Nenhum cartão para importar.'); return false; }
        var s = st(), disc = k.querySelector('#ankDisc').value, hoje = P.hoje();
        var ja = {}; s.cartoes.forEach(function (c) { ja[c.frente + '\u0001' + c.verso] = true; });
        var n = 0;
        lidos.slice(0, 3000).forEach(function (x) { if (ja[x.frente + '\u0001' + x.verso]) return; P.novoCartao(s, { disc: disc, top: '', frente: x.frente, verso: x.verso, origem: { anki: true } }, hoje); n++; });
        S.cartDisc = disc;
        App.salvar(true); App.render();
        App.toast(n ? n + (n === 1 ? ' cartão importado' : ' cartões importados') + '. Entram ' + s.config.cartoesNovosDia + ' por dia na revisão.' : 'Esses cartões já estavam aqui.');
      } }],
      aoAbrir: function (k) {
        var previa = k.querySelector('#ankPrevia');
        function atualizar(txt) {
          lidos = App.lerAnki(txt);
          previa.innerHTML = lidos.length ? '<b>' + lidos.length + (lidos.length === 1 ? ' cartão encontrado' : ' cartões encontrados') + '</b>' + (lidos.length > 3000 ? ' (entram os 3.000 primeiros)' : '') + '<ul class="ank-lista">' + lidos.slice(0, 3).map(function (x) { return '<li><b>' + esc(x.frente.slice(0, 80)) + '</b> → ' + esc(x.verso.slice(0, 80)) + '</li>'; }).join('') + '</ul>'
            : 'Nenhum cartão lido. Confira se cada linha tem a frente e o verso.';
        }
        k.querySelector('#ankTxt').addEventListener('input', function (e) { atualizar(e.target.value); });
        k.querySelector('#ankArq').addEventListener('change', function (e) {
          var f = e.target.files[0]; if (!f) return;
          var r = new FileReader(); r.onload = function () { k.querySelector('#ankTxt').value = r.result; atualizar(r.result); }; r.readAsText(f, 'utf-8');
        });
      }
    });
  };

  /* aviso do dia para o Início e o Hoje (o caderno de erros entra junto) */
  App.avisoRevisaoDoDia = function () {
    var ne = P.errosParaRever(st(), P.hoje()).length, nc = P.cartoesParaRever(st(), P.hoje()).length;
    if (!nc) return null; // só erros: o aviso do caderno continua como era
    var txt = ne ? ne + (ne === 1 ? ' erro do caderno' : ' erros do caderno') + ' e ' + nc + (nc === 1 ? ' cartão' : ' cartões') + ' para revisar hoje.'
      : nc + (nc === 1 ? ' cartão de memória para revisar hoje.' : ' cartões de memória para revisar hoje.');
    return '<div class="aviso rosa"><span>' + txt + ' Leva poucos minutos.</span><button class="bt p" data-acao="revisar-hoje">Revisar agora</button></div>';
  };
})();
