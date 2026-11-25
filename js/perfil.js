/* =====================================================================
   Meu Plano UFU — perfil: o que a pessoa vai prestar, o curso que quer
   na UFU e o curso que faz hoje. Usado no primeiro acesso e em Ajustes.

   Vestibular: o curso vem do Quadro de Pesos da edição (com campus).
   Transferência: só pode concorrer quem está cursando uma graduação em
   curso afim ao pretendido. O Quadro 1 do edital divide os cursos em nove
   áreas (I a IX) e o Anexo II diz quais áreas cada curso da UFU aceita:
   o app confere com essa tabela. Dados salvos antes dela (grandes áreas
   do CNPq) continuam com a comparação antiga.
   ===================================================================== */
(function () {
  'use strict';
  var App = window.App, P = App.P, U = App.U, esc = App.esc;
  var A = App.acoes;
  var st = function () { return App.st; };

  // os sete campi da UFU
  var CAMPI = U.CAMPI.map(function (c) { return c.nome; });

  function opcoes(lista, sel, vazio) {
    return (vazio ? '<option value="">' + esc(vazio) + '</option>' : '') + lista.map(function (x) {
      var v = typeof x === 'string' ? x : x.id, r = typeof x === 'string' ? x : x.nome;
      return '<option value="' + esc(v) + '"' + (v === sel ? ' selected' : '') + '>' + esc(r) + '</option>';
    }).join('');
  }
  function campusCurto(c) { return String(c || '').replace(/ \(.*\)$/, ''); }
  // cursos da edição agrupados por campus, e no fim "Outro curso". Se o mesmo
  // curso existe em mais de um campus, a opção leva o campus no nome (o select
  // fechado não mostra o grupo).
  function opcoesCursos(lista, sel, vazio) {
    var h = '<option value="">' + esc(vazio) + '</option>', vezes = {};
    lista.forEach(function (x) { vezes[x.nome] = (vezes[x.nome] || 0) + 1; });
    CAMPI.forEach(function (cp) {
      var doCampus = lista.filter(function (x) { return x.campus === cp; });
      if (!doCampus.length) return;
      h += '<optgroup label="' + esc(cp) + '">' + doCampus.map(function (x) {
        return '<option value="' + esc(x.id) + '"' + (x.id === sel ? ' selected' : '') + '>' + esc(x.nome + (vezes[x.nome] > 1 ? ' · ' + campusCurto(cp) : '')) + '</option>';
      }).join('') + '</optgroup>';
    });
    return h + '<option value="outro"' + (sel === 'outro' ? ' selected' : '') + '>Outro curso (não está na lista)</option>';
  }
  function opcoesArea(ed, sel) {
    return '<option value="">Escolha a área</option>' + ((ed && ed.areas) || []).map(function (a) {
      return '<option value="' + a.id + '"' + (a.id === sel ? ' selected' : '') + ' title="' + esc(a.afins) + '">' + a.id + ' · ' + esc(a.nome) + '</option>';
    }).join('');
  }

  /* ---------------------- áreas do edital (Quadro 1) ---------------- */
  function normal(s) {
    return String(s || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase()
      .replace(/^(bacharelado|licenciatura|tecnologia|curso)( em| de)? /, '').replace(/[^a-z0-9]+/g, ' ').trim();
  }
  function areaEdital(ed, id) { return ((ed && ed.areas) || []).filter(function (a) { return a.id === id; })[0] || null; }
  // áreas em que o Quadro 1 coloca um curso, pelo nome (pode ser mais de uma)
  App.areasDoNome = function (ed, nome) {
    var n = normal(nome); if (!n || !ed || !ed.areas) return [];
    return ed.areas.filter(function (a) {
      return a.afins.split(/,\s*/).concat(a.busca || []).some(function (x) {
        if (/\*$/.test(x)) return n.indexOf(normal(x.slice(0, -1))) === 0;
        return normal(x) === n;
      });
    }).map(function (a) { return a.id; });
  };
  function rotuloArea(ed, id) { var a = areaEdital(ed, id); return a ? id + ' (' + a.nome + ')' : id; }
  function juntar(l) { return l.length < 2 ? l.join('') : l.slice(0, -1).join(', ') + ' e ' + l[l.length - 1]; }

  /* ------------------------------ afinidade ------------------------- */
  App.afinidade = function (atual, alvo, ed) {
    ed = ed || U.EDICAO;
    if (!atual || !alvo) return null;
    // tabela do edital: áreas do Quadro 1 e cursos do Anexo II
    if (ed && ed.areas && areaEdital(ed, atual.area)) {
      var cAlvo = alvo.id ? U.curso(ed, alvo.id) : null;
      if (!cAlvo || !cAlvo.aceita) return { ok: null, txt: (alvo.nome ? alvo.nome + ' não está' : 'Esse curso não está') + ' no ' + ed.fonteCursos + ', o último publicado. Quando o edital de ' + ed.nome.replace(/\D+/g, '') + ' sair, confira quais áreas de origem ele aceita.' };
      var minhas = [atual.area].concat(App.areasDoNome(ed, atual.nome).filter(function (a) { return a !== atual.area; }));
      var comum = minhas.filter(function (a) { return cAlvo.aceita.indexOf(a) >= 0; });
      var nomeAlvo = cAlvo.nome + ' no campus ' + cAlvo.campus;
      var aceitas = juntar(cAlvo.aceita.map(function (a) { return rotuloArea(ed, a); }));
      if (cAlvo.aceita.length === ed.areas.length) return { ok: true, txt: 'Pelo último edital, ' + nomeAlvo + ' aceita cursos de origem de todas as áreas. Confira de novo quando o edital novo sair.' };
      if (comum.length) return { ok: true, txt: 'Pelo último edital, ' + nomeAlvo + ' aceita cursos de origem ' + (cAlvo.aceita.length > 1 ? 'das áreas ' : 'da área ') + aceitas + '. O seu curso é da área ' + rotuloArea(ed, comum[0]) + ', então você pode concorrer. Confira de novo quando o edital novo sair: a lista pode mudar.' };
      var outros = ed.cursos.filter(function (c) { return minhas.some(function (a) { return c.aceita.indexOf(a) >= 0; }); });
      return { ok: false, txt: 'Pelo último edital, ' + nomeAlvo + ' só aceita cursos de origem ' + (cAlvo.aceita.length > 1 ? 'das áreas ' : 'da área ') + aceitas + '. O seu curso é da área ' + juntar(minhas.map(function (a) { return rotuloArea(ed, a); })) + ', que não está entre elas: com esse curso, você não poderia concorrer a essa vaga.' +
        (outros.length ? ' ' + outros.length + (outros.length > 1 ? ' cursos aceitam' : ' curso aceita') + ' a sua área, por exemplo: ' + outros.slice(0, 5).map(function (c) { return c.nome + ' (' + campusCurto(c.campus) + ')'; }).join(', ') + '.' : '') };
    }
    // dados antigos: grandes áreas do CNPq
    if (!atual.area || !alvo.area || !U.area(atual.area) || !U.area(alvo.area)) return null;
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
      (af ? '<p>' + esc(af.txt) + '</p>' : '<p>Informe a área do seu curso atual em Ajustes > Prova e curso para o app verificar a afinidade.</p>') + '</div>';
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
    var selV = tipo !== 'vestibular' ? '' : alvo.id && U.curso(edV, alvo.id) ? alvo.id : alvo.nome ? 'outro' : '';
    h += '<div data-so="vestibular"><div class="linha-campos"><div class="campo"><label for="pCursoV">Curso que você quer na UFU</label><select id="pCursoV">' +
      opcoesCursos(cursosV, selV, 'Ainda não decidi') + '</select></div>' +
      '<div class="campo" data-outro><label for="pCursoVNome">Nome do curso</label><input type="text" id="pCursoVNome" value="' + esc(selV === 'outro' ? alvo.nome : '') + '" placeholder="Ex.: Medicina"></div></div>' +
      '<p class="pequeno muted" id="pNotaPesos"></p></div>';
    // transferência: curso pretendido, da tabela do edital
    var edT = edAtual.tipo === 'transferencia' ? edAtual : edsDe('transferencia')[0];
    var selT = tipo !== 'transferencia' ? '' : alvo.id && U.curso(edT, alvo.id) ? alvo.id : alvo.nome ? 'outro' : '';
    h += '<div data-so="transferencia"><h3>Curso que você quer na UFU</h3><div class="campo"><label for="pAlvo">Curso e campus</label><select id="pAlvo">' +
      opcoesCursos((edT && edT.cursos) || [], selT, 'Escolha o curso') + '</select>' +
      '<p class="pequeno muted" style="margin-top:4px">Cursos com vagas no último edital: ' + esc((edT && edT.fonteCursos) || '') + '. A lista de 2027 pode mudar.</p></div>' +
      '<div class="linha-campos" data-outro-t><div class="campo"><label for="pAlvoNome">Nome do curso</label><input type="text" id="pAlvoNome" value="' + esc(selT === 'outro' ? alvo.nome || '' : '') + '" placeholder="Ex.: Engenharia de Computação"></div>' +
      '<div class="campo"><label for="pAlvoCampus">Campus</label><select id="pAlvoCampus">' + opcoes(CAMPI, alvo.campus, 'Escolha o campus') + '</select></div></div></div>';
    // curso atual
    h += '<label class="check" data-so="vestibular"><input type="checkbox" id="pCursando"' + (cursando ? ' checked' : '') + '> Estou cursando uma graduação agora</label>' +
      '<div id="pAtual"><h3>Seu curso atual</h3><div class="linha-campos"><div class="campo"><label for="pAtualNome">Curso</label><input type="text" id="pAtualNome" value="' + esc(atual.nome || '') + '" placeholder="Ex.: Sistemas de Informação"></div>' +
      '<div class="campo"><label for="pAtualInst">Instituição</label><input type="text" id="pAtualInst" value="' + esc(atual.instituicao || '') + '" placeholder="Ex.: UFU ou outra faculdade"></div></div>' +
      '<div class="campo" data-so="transferencia"><label for="pAtualArea">Área do seu curso (Quadro 1 do edital)</label><select id="pAtualArea">' + opcoesArea(edT, areaEdital(edT, atual.area) ? atual.area : '') + '</select><p class="pequeno muted" id="pAreaDica" style="margin-top:4px"></p></div>' +
      '<p class="pequeno muted" data-so="vestibular">Com uma graduação em andamento, as manhãs do cronograma ficam para a faculdade e a aba Faculdade organiza trabalhos e provas.</p></div>';
    // transferência: afinidade e data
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
      q('#pNotaPesos').textContent = cEd ? 'O plano usa os pesos de ' + cEd.nome + ' no campus ' + cEd.campus + ', do ' + cEd.fonte + '.' : sel.value === 'outro' ? 'Depois, informe os pesos do seu curso em Ajustes > Pesos (estão no ' + ((ed && ed.documentoPesos) || 'Quadro de Pesos') + '). Até lá, todas as matérias têm peso 1.' : 'Sem curso escolhido, todas as matérias têm peso 1. Dá para escolher depois em Ajustes.';
      if (t === 'transferencia') {
        var edT = U.EDICOES[q('#pEd-transferencia').value], selT = q('#pAlvo');
        corpo.querySelector('[data-outro-t]').hidden = selT.value !== 'outro';
        // área do curso atual: dica pelo Quadro 1 e a lista de cursos da área escolhida
        var nome = q('#pAtualNome').value.trim(), achadas = App.areasDoNome(edT, nome), areaSel = q('#pAtualArea'), aSel = areaEdital(edT, areaSel.value);
        var dica = achadas.length ? 'Pelo Quadro 1 do edital, ' + nome + ' é da área ' + juntar(achadas.map(function (a) { return rotuloArea(edT, a); })) + '. ' :
          nome ? 'Esse nome não aparece no Quadro 1 do edital. Escolha a área mais próxima: os cursos de cada uma aparecem aqui. ' : '';
        q('#pAreaDica').textContent = (dica + (aSel ? 'Área ' + aSel.id + ': ' + aSel.afins + '.' : '')).trim();
        var alvoT = selT.value === 'outro' ? { nome: q('#pAlvoNome').value.trim() } : selT.value ? { id: selT.value } : null;
        var af = alvoT && aSel ? App.afinidade({ nome: nome, area: aSel.id }, alvoT, edT) : null;
        q('#pAfin').innerHTML = af ? '<div class="afinidade ' + (af.ok ? 'ok' : af.ok === false ? 'alerta' : '') + '"><p>' + esc(af.txt) + '</p></div>' : '<div class="afinidade"><p>Na transferência, o curso de origem precisa ser afim ao curso pretendido. Escolha o curso que você quer e a área do seu curso atual: o app confere na tabela do edital.</p></div>';
      }
    }
    // o nome do curso atual sugere a área (enquanto a pessoa não escolher outra)
    function sugerirArea() {
      var edT = U.EDICOES[q('#pEd-transferencia') ? q('#pEd-transferencia').value : ''], sel = q('#pAtualArea');
      if (!edT || !sel || (sel.value && sel.getAttribute('data-auto') !== '1')) return;
      var achadas = App.areasDoNome(edT, q('#pAtualNome').value);
      sel.value = achadas[0] || '';
      sel.setAttribute('data-auto', '1');
    }
    corpo.addEventListener('change', function (e) { if (e.target.id === 'pAtualArea') e.target.removeAttribute('data-auto'); atualizar(); });
    corpo.addEventListener('input', function (e) {
      if (e.target.id === 'pAtualNome') { sugerirArea(); atualizar(); }
      if (e.target.id === 'pAlvoNome') atualizar();
    });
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
      out.cursoAtual = { nome: v('#pAtualNome'), instituicao: v('#pAtualInst') };
      if (t === 'transferencia') out.cursoAtual.area = v('#pAtualArea');
      if (!out.cursoAtual.nome) { if (t === 'transferencia') return { erro: 'Informe o curso que você faz hoje.' }; out.cursoAtual = null; }
    }
    out.faculdade = cursando;
    if (t === 'vestibular') {
      var sel = v('#pCursoV');
      if (sel === 'outro') { if (!v('#pCursoVNome')) return { erro: 'Informe o nome do curso que você quer.' }; out.curso = { nome: v('#pCursoVNome') }; }
      else if (sel) { var cEd = U.curso(ed, sel); out.curso = { id: cEd.id, nome: cEd.nome, campus: cEd.campus }; }
    } else {
      var selT = v('#pAlvo');
      if (!selT) return { erro: 'Escolha o curso que você quer na UFU.' };
      if (selT === 'outro') {
        out.curso = { nome: v('#pAlvoNome'), campus: v('#pAlvoCampus') };
        if (!out.curso.nome) return { erro: 'Informe o nome do curso que você quer na UFU.' };
      } else { var cT = U.curso(ed, selT); out.curso = { id: cT.id, nome: cT.nome, campus: cT.campus }; }
      if (!out.cursoAtual.area) return { erro: 'Escolha a área do seu curso atual: é o que permite conferir a afinidade.' };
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
    if (!transf) h += '<div><dt>Curso na UFU</dt><dd>' + (c.curso ? esc(c.curso.nome) + (c.curso.campus ? ' · ' + esc(c.curso.campus) : '') : 'ainda não escolhido') + '</dd></div>' + (c.cursoAtual ? '<div><dt>Curso atual</dt><dd>' + esc(c.cursoAtual.nome) + (c.cursoAtual.instituicao ? ' · ' + esc(c.cursoAtual.instituicao) : '') + '</dd></div>' : '');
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
