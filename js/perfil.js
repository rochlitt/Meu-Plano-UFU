/* =====================================================================
   Meu Plano UFU — perfil: o que a pessoa vai prestar, o curso que quer
   na UFU e o curso que faz hoje. Usado no primeiro acesso e em Ajustes.

   Transferência: só pode concorrer quem está cursando uma graduação em
   curso afim ao pretendido. O edital traz, para cada curso da UFU, as
   áreas ou cursos de origem aceitos. O app compara as grandes áreas do
   CNPq como verificação inicial e sempre manda conferir na tabela.
   ===================================================================== */
(function () {
  'use strict';
  var App = window.App, P = App.P, U = App.U, esc = App.esc;
  var A = App.acoes;
  var st = function () { return App.st; };

  // os sete campi da UFU (Comunica UFU, edital do Vestibular 2027/2)
  var CAMPI = ['Santa Mônica (Uberlândia)', 'Umuarama (Uberlândia)', 'Educação Física (Uberlândia)', 'Glória (Uberlândia)', 'Pontal (Ituiutaba)', 'Patos de Minas', 'Monte Carmelo'];

  function opcoes(lista, sel, vazio) {
    return (vazio ? '<option value="">' + esc(vazio) + '</option>' : '') + lista.map(function (x) {
      var v = typeof x === 'string' ? x : x.id, r = typeof x === 'string' ? x : x.nome;
      return '<option value="' + esc(v) + '"' + (v === sel ? ' selected' : '') + '>' + esc(r) + '</option>';
    }).join('');
  }
  function opcoesArea(sel) {
    return '<option value="">Escolha a grande área</option>' + U.AREAS_CNPQ.map(function (a) {
      return '<option value="' + a.id + '"' + (a.id === sel ? ' selected' : '') + ' title="' + esc(a.ex) + '">' + esc(a.nome) + '</option>';
    }).join('');
  }

  /* ------------------------------ afinidade ------------------------- */
  App.afinidade = function (atual, alvo) {
    if (!atual || !alvo || !atual.area || !alvo.area) return null;
    var a = U.area(atual.area), b = U.area(alvo.area), nomeAlvo = alvo.nome || 'o curso pretendido';
    if (atual.area === alvo.area && atual.area !== 'multi') {
      return { ok: true, txt: 'Os dois cursos são da mesma grande área (' + a.nome + '). É um bom sinal de afinidade, mas quem decide é a tabela do edital: confira se o seu curso está entre os aceitos para ' + nomeAlvo + '.' };
    }
    if (atual.area === 'multi' || alvo.area === 'multi') {
      return { ok: null, txt: 'Cursos multidisciplinares podem ser aceitos para vários cursos. Confira na tabela do edital se o seu curso está entre os aceitos para ' + nomeAlvo + '.' };
    }
    return { ok: false, txt: 'Os cursos são de grandes áreas diferentes (' + a.nome + ' e ' + b.nome + '). Na transferência, o curso de origem precisa ser afim ao pretendido. Antes de se inscrever, confira na tabela do edital se o seu curso é aceito para ' + nomeAlvo + ': se não for, você não pode concorrer a essa vaga.' };
  };
  App.htmlAfinidade = function (c) {
    var at = c.cursoAtual, al = c.curso;
    if (!at || !al) return '<div class="afinidade alerta">Informe o seu curso atual e o curso que quer na UFU (Ajustes > Prova e curso) para o app verificar a afinidade.</div>';
    var af = App.afinidade(at, al);
    return '<div class="afinidade ' + (!af ? '' : af.ok ? 'ok' : af.ok === false ? 'alerta' : '') + '">' +
      '<div class="rota"><span><small>Curso atual</small><b>' + esc(at.nome) + '</b>' + (at.instituicao ? '<small>' + esc(at.instituicao) + '</small>' : '') + '</span><span class="seta" aria-hidden="true">→</span>' +
      '<span><small>Na UFU</small><b>' + esc(al.nome) + '</b>' + (al.campus ? '<small>' + esc(al.campus) + '</small>' : '') + '</span></div>' +
      (af ? '<p>' + esc(af.txt) + '</p>' : '<p>Informe a grande área dos dois cursos para o app verificar a afinidade.</p>') + '</div>';
  };

  /* ------------------------------ formulário ------------------------ */
  function form(c, primeiro) {
    var edAtual = U.EDICOES[c.edicao] || U.EDICAO, tipo = primeiro ? '' : edAtual.tipo;
    var atual = c.cursoAtual || {}, alvo = c.curso || {};
    var cursando = primeiro ? false : !!(c.cursoAtual || c.faculdadeAtiva);
    var edsDe = function (t) { return U.listaEdicoes().filter(function (e) { return e.tipo === t; }); };
    var h = '<fieldset class="escolhas"><legend>O que você vai prestar?</legend>' +
      '<label class="opcao"><input type="radio" name="pObj" value="vestibular"' + (tipo === 'vestibular' ? ' checked' : '') + '><span><b>Vestibular UFU</b><small>Para entrar na UFU pela prova do vestibular.</small></span></label>' +
      '<label class="opcao"><input type="radio" name="pObj" value="transferencia"' + (tipo === 'transferencia' ? ' checked' : '') + '><span><b>Transferência UFU</b><small>Para quem já faz uma graduação e quer ir para um curso afim na UFU.</small></span></label></fieldset>';
    ['vestibular', 'transferencia'].forEach(function (t) {
      var eds = edsDe(t);
      h += '<div class="campo" data-so="' + t + '"' + (eds.length < 2 ? ' hidden' : '') + '><label for="pEd-' + t + '">Edição</label><select id="pEd-' + t + '">' + opcoes(eds, edAtual.tipo === t ? edAtual.id : eds[0] && eds[0].id) + '</select></div>';
    });
    // vestibular: curso pretendido
    var edV = edAtual.tipo === 'vestibular' ? edAtual : edsDe('vestibular')[0];
    var cursosV = (edV && edV.cursos) || [];
    var selV = alvo.id ? alvo.id : alvo.nome ? 'outro' : '';
    h += '<div data-so="vestibular"><div class="linha-campos"><div class="campo"><label for="pCursoV">Curso que você quer na UFU</label><select id="pCursoV">' +
      opcoes(cursosV.map(function (x) { return { id: x.id, nome: x.nome }; }).concat([{ id: 'outro', nome: 'Outro curso' }]), selV, 'Ainda não decidi') + '</select></div>' +
      '<div class="campo" data-outro><label for="pCursoVNome">Nome do curso</label><input type="text" id="pCursoVNome" value="' + esc(selV === 'outro' ? alvo.nome : '') + '" placeholder="Ex.: Medicina"></div></div>' +
      '<p class="pequeno muted" id="pNotaPesos"></p></div>';
    // transferência: curso pretendido
    h += '<div data-so="transferencia"><h3>Curso que você quer na UFU</h3><div class="linha-campos"><div class="campo"><label for="pAlvoNome">Curso</label><input type="text" id="pAlvoNome" value="' + esc(tipo === 'transferencia' ? alvo.nome || '' : '') + '" placeholder="Ex.: Engenharia de Computação"></div>' +
      '<div class="campo"><label for="pAlvoCampus">Campus</label><select id="pAlvoCampus">' + opcoes(CAMPI, alvo.campus, 'Escolha o campus') + '</select></div></div>' +
      '<div class="campo"><label for="pAlvoArea">Grande área do curso na UFU</label><select id="pAlvoArea">' + opcoesArea(alvo.area) + '</select></div></div>';
    // curso atual
    h += '<label class="check" data-so="vestibular"><input type="checkbox" id="pCursando"' + (cursando ? ' checked' : '') + '> Estou cursando uma graduação agora</label>' +
      '<div id="pAtual"><h3>Seu curso atual</h3><div class="linha-campos"><div class="campo"><label for="pAtualNome">Curso</label><input type="text" id="pAtualNome" value="' + esc(atual.nome || '') + '" placeholder="Ex.: Sistemas de Informação"></div>' +
      '<div class="campo"><label for="pAtualInst">Instituição</label><input type="text" id="pAtualInst" value="' + esc(atual.instituicao || '') + '" placeholder="Ex.: UFU ou outra faculdade"></div></div>' +
      '<div class="campo"><label for="pAtualArea">Grande área do seu curso</label><select id="pAtualArea">' + opcoesArea(atual.area) + '</select></div>' +
      '<p class="pequeno muted" data-so="vestibular">Com uma graduação em andamento, as manhãs do cronograma ficam para a faculdade e a aba Faculdade organiza trabalhos e provas.</p></div>';
    // transferência: afinidade e data
    var edT = edAtual.tipo === 'transferencia' ? edAtual : edsDe('transferencia')[0];
    var ult = edT && edT.prova.ultimaData;
    h += '<div data-so="transferencia"><div id="pAfin"></div>' +
      '<div class="campo"><label for="pData">Data da prova</label><input type="date" id="pData" value="' + esc(tipo === 'transferencia' ? c.dataProva : '') + '" min="' + P.addDays(P.hoje(), 7) + '">' +
      '<p class="pequeno muted" style="margin-top:4px">' + (edT && edT.prova.data ? 'Data do edital.' : 'O edital ainda não saiu: use uma data estimada' + (ult ? ' (a última prova foi em ' + App.dataCurta(ult) + '/' + ult.slice(0, 4) + ')' : '') + ' e atualize em Ajustes quando ele for publicado.') + '</p></div></div>';
    if (primeiro) {
      h += '<h3>Sobre você</h3><div class="linha-campos"><div class="campo"><label for="pNome">Como você quer que o app te chame?</label><input type="text" id="pNome" value="' + esc(c.nome) + '"></div>' +
        '<div class="campo" data-so="vestibular"><label for="pIdioma">Língua estrangeira</label><select id="pIdioma">' + opcoes((edV && edV.linguaEstrangeira) || ['Inglês'], c.idioma) + '</select></div></div>' +
        '<div id="pFerias"><p class="pequeno muted">Férias da faculdade: se souber as datas, informe. Nas férias o plano usa 2 blocos de manhã para a prova. Dá para preencher depois em Ajustes.</p><div class="linha-campos"><div class="campo"><label for="pFI">Início das férias</label><input type="date" id="pFI"></div><div class="campo"><label for="pFF">Fim das férias</label><input type="date" id="pFF"></div></div></div>' +
        '<p class="pequeno">Tudo começa no nível 1. Nos primeiros dias, o plano traz um <b>simulado diagnóstico</b> para descobrir o seu nível real.</p>';
    }
    return h;
  }

  function ligar(corpo) {
    var q = function (s) { return corpo.querySelector(s); };
    function atualizar() {
      var r = corpo.querySelector('input[name="pObj"]:checked'), t = r ? r.value : '';
      corpo.querySelectorAll('[data-so]').forEach(function (el) {
        var mostra = el.getAttribute('data-so') === t;
        if (el.matches('.campo') && el.querySelector('select[id^="pEd-"]')) mostra = mostra && el.querySelector('select').options.length > 1;
        el.hidden = !mostra;
      });
      var cursando = t === 'transferencia' || (q('#pCursando') && q('#pCursando').checked);
      q('#pAtual').hidden = !t || !cursando;
      if (q('#pFerias')) q('#pFerias').hidden = !cursando;
      var sel = q('#pCursoV'), outro = corpo.querySelector('[data-outro]');
      if (outro) outro.hidden = sel.value !== 'outro';
      var ed = U.EDICOES[q('#pEd-vestibular') ? q('#pEd-vestibular').value : ''], cEd = ed && sel.value && sel.value !== 'outro' ? U.curso(ed, sel.value) : null;
      q('#pNotaPesos').textContent = cEd ? 'O plano usa os pesos de ' + cEd.nome + ' (' + cEd.fonte + ').' : sel.value === 'outro' ? 'Depois, informe os pesos do seu curso em Ajustes > Pesos (estão no ' + ((ed && ed.documentoPesos) || 'Quadro de Pesos') + '). Até lá, todas as matérias têm peso 1.' : 'Sem curso escolhido, todas as matérias têm peso 1. Dá para escolher depois em Ajustes.';
      if (t === 'transferencia') {
        var af = App.afinidade({ area: q('#pAtualArea').value }, { area: q('#pAlvoArea').value, nome: q('#pAlvoNome').value.trim() });
        q('#pAfin').innerHTML = af ? '<div class="afinidade ' + (af.ok ? 'ok' : af.ok === false ? 'alerta' : '') + '"><p>' + esc(af.txt) + '</p></div>' : '<div class="afinidade"><p>Na transferência, o curso de origem precisa ser afim ao curso pretendido. Escolha a grande área dos dois cursos para uma verificação inicial.</p></div>';
      }
    }
    corpo.addEventListener('change', atualizar);
    corpo.addEventListener('input', function (e) { if (e.target.id === 'pAlvoNome') atualizar(); });
    atualizar();
  }

  function ler(corpo, primeiro) {
    var q = function (s) { return corpo.querySelector(s); }, v = function (s) { return q(s) ? q(s).value.trim() : ''; };
    var r = corpo.querySelector('input[name="pObj"]:checked');
    if (!r) return { erro: 'Escolha se você vai prestar o vestibular ou a transferência.' };
    var t = r.value, ed = U.EDICOES[v('#pEd-' + t)];
    var out = { tipo: t, edicao: ed.id, curso: null, cursoAtual: null, dataProva: null };
    var cursando = t === 'transferencia' || q('#pCursando').checked;
    if (cursando) {
      out.cursoAtual = { nome: v('#pAtualNome'), instituicao: v('#pAtualInst'), area: v('#pAtualArea') };
      if (!out.cursoAtual.nome) { if (t === 'transferencia') return { erro: 'Informe o curso que você faz hoje.' }; out.cursoAtual = null; }
    }
    out.faculdade = cursando;
    if (t === 'vestibular') {
      var sel = v('#pCursoV');
      if (sel === 'outro') { if (!v('#pCursoVNome')) return { erro: 'Informe o nome do curso que você quer.' }; out.curso = { nome: v('#pCursoVNome') }; }
      else if (sel) { var cEd = U.curso(ed, sel); out.curso = { id: cEd.id, nome: cEd.nome }; }
    } else {
      out.curso = { nome: v('#pAlvoNome'), campus: v('#pAlvoCampus'), area: v('#pAlvoArea') };
      if (!out.curso.nome) return { erro: 'Informe o curso que você quer na UFU.' };
      if (!out.cursoAtual.area || !out.curso.area) return { erro: 'Escolha a grande área dos dois cursos: é o que permite verificar a afinidade.' };
      out.dataProva = v('#pData');
      if (!out.dataProva || out.dataProva <= P.hoje()) return { erro: 'Informe a data da prova (ou uma estimativa) depois de hoje.' };
    }
    if (primeiro) {
      out.nome = v('#pNome');
      out.idioma = t === 'vestibular' ? v('#pIdioma') : null;
      var fi = v('#pFI'), ff = v('#pFF');
      out.ferias = cursando && fi && ff && ff >= fi ? [{ inicio: fi, fim: ff }] : [];
    }
    return out;
  }

  function aplicar(dados, primeiro) {
    var s = st(), c = s.config, hoje = P.hoje();
    var mudouEd = c.edicao !== dados.edicao, mudouCurso = JSON.stringify(c.curso || null) !== JSON.stringify(dados.curso);
    var mudouData = dados.dataProva && dados.dataProva !== c.dataProva;
    c.cursoAtual = dados.cursoAtual;
    c.faculdadeAtiva = dados.faculdade;
    if (primeiro) {
      c.nome = dados.nome; if (dados.idioma) c.idioma = dados.idioma; c.ferias = dados.ferias;
      // só Português e redação: começa com 2 blocos por tarde
      if (dados.tipo === 'transferencia') c.tardeFim = '15:00';
    }
    if (primeiro || mudouEd || mudouCurso) P.aplicarEdicao(s, dados.edicao, { dataProva: dados.dataProva, curso: dados.curso });
    else if (mudouData) { c.dataProva = dados.dataProva; P.invalidarFuturo(s, P.addDays(hoje, -1)); s.semanas = {}; }
    if (primeiro) {
      s.configurado = true; s.inicio = hoje;
      P.invalidarFuturo(s, hoje); delete s.planos[hoje]; s.semanas = {};
      P.garantirPlano(s, hoje);
    } else {
      delete s.semanas[P.inicioSemana(hoje)];
      P.replanejarRestante(s, hoje, App.agoraMin(), 'Prova ou curso alterado', [App.timer.estado().item]);
    }
    if (App.ui) App.ui.proj = null;
    App.salvar(true);
    App.montarMarca();
    App.render();
    return { mudouEd: mudouEd, mudouCurso: mudouCurso };
  }

  /* --------------------------- primeiro acesso ---------------------- */
  App.boasVindas = function () {
    App.modal({
      titulo: 'Boas-vindas ao Meu Plano UFU',
      sub: 'Algumas perguntas rápidas e o plano começa hoje. Tudo pode ser mudado depois em Ajustes.',
      fixo: true,
      html: form(st().config, true),
      aoAbrir: function (corpo) { ligar(corpo); },
      botoes: [{ rot: 'Começar', pri: true, acao: function (corpo) {
        var d = ler(corpo, true);
        if (d.erro) { App.toast(d.erro); return false; }
        aplicar(d, true);
      } }]
    });
  };

  /* ------------------------------ Ajustes --------------------------- */
  App.cartaoPerfil = function () {
    var c = st().config, ed = U.EDICAO, transf = ed.tipo === 'transferencia';
    var h = '<div class="cartao secao perfil"><div class="perfil-topo"><div><h2>Prova e curso</h2><p class="pequeno muted" style="margin:0">' + esc(ed.situacao || '') + '</p></div><button class="bt" data-acao="editar-perfil">Alterar prova ou curso</button></div>' +
      '<dl class="perfil-dados"><div><dt>Prova</dt><dd>' + esc(ed.nome) + ' · ' + App.dataCurta(c.dataProva) + '/' + c.dataProva.slice(0, 4) + '</dd></div>';
    if (!transf) h += '<div><dt>Curso na UFU</dt><dd>' + (c.curso ? esc(c.curso.nome) : 'ainda não escolhido') + '</dd></div>' + (c.cursoAtual ? '<div><dt>Curso atual</dt><dd>' + esc(c.cursoAtual.nome) + (c.cursoAtual.instituicao ? ' · ' + esc(c.cursoAtual.instituicao) : '') + '</dd></div>' : '');
    h += '</dl>';
    if (transf) h += App.htmlAfinidade(c);
    return h + '</div>';
  };
  A['editar-perfil'] = function () {
    App.modal({
      titulo: 'Prova e curso',
      sub: 'Mudar a prova ou o curso recalcula o cronograma. Níveis dos conteúdos, histórico e pendências da faculdade continuam.',
      html: form(st().config, false),
      aoAbrir: function (corpo) { ligar(corpo); },
      botoes: [{ rot: 'Cancelar' }, { rot: 'Salvar', pri: true, acao: function (corpo) {
        var d = ler(corpo, false);
        if (d.erro) { App.toast(d.erro); return false; }
        var r = aplicar(d, false);
        App.toast(r.mudouEd ? 'Edição alterada. O cronograma foi refeito para a nova prova.' : r.mudouCurso ? 'Curso alterado. Os pesos e o cronograma foram atualizados.' : 'Dados salvos.');
      } }]
    });
  };
})();
