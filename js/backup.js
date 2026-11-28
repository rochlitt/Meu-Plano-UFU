/* =====================================================================
   Meu Plano UFU — backup automático numa pasta escolhida.

   Os dados ficam no navegador (localStorage). Para não depender só dele,
   a pessoa escolhe uma pasta do computador (de preferência uma pasta do
   Google Drive para computador, que leva tudo para a nuvem) e o app grava
   ali, sozinho:
     - meu-plano-ufu-backup.json        a cópia mais recente, refeita
                                        alguns segundos depois de cada mudança;
     - meu-plano-ufu-AAAA-MM-DD.json    uma cópia de cada dia (ficam as 14
                                        mais recentes; as mais velhas saem);
     - meu-plano-ufu-antes-de-...json   cópia feita antes de "Apagar todos
                                        os dados" e de "Restaurar backup".
   Usa a File System Access API do Edge e do Chrome. A pasta escolhida fica
   guardada no IndexedDB; o navegador pode pedir a permissão de novo quando
   o app abre, e aí o Início mostra um botão para continuar.
   Os arquivos são os mesmos do "Salvar backup" e voltam por "Restaurar backup".
   ===================================================================== */
(function () {
  'use strict';
  var App = window.App, P = App.P, esc = App.esc, A = App.acoes;

  var ARQ = 'meu-plano-ufu-backup.json';
  var DIARIO = /^meu-plano-ufu-(\d{4}-\d{2}-\d{2})\.json$/;
  var MANTER = 14;
  var suporte = typeof window.showDirectoryPicker === 'function' && typeof window.indexedDB !== 'undefined';

  // estado: sem-suporte, carregando, desligado, ativo, pedir (falta a permissão), erro
  var B = App.backupAuto = { estado: suporte ? 'carregando' : 'sem-suporte', pasta: '', ultima: null, erro: '', espera: 15000 };
  var pasta = null, ultimoTexto = '', tGravar = null, fila = Promise.resolve();

  /* ----------------------------- IndexedDB --------------------------- */
  function banco() {
    return new Promise(function (ok, falha) {
      var q = indexedDB.open('meuPlanoUFU-backup', 1);
      q.onupgradeneeded = function () { q.result.createObjectStore('kv'); };
      q.onsuccess = function () { ok(q.result); };
      q.onerror = function () { falha(q.error); };
    });
  }
  function noBanco(modo, fn) {
    return banco().then(function (db) {
      return new Promise(function (ok, falha) {
        var tx = db.transaction('kv', modo), r = fn(tx.objectStore('kv'));
        tx.oncomplete = function () { db.close(); ok(r && r.result); };
        tx.onerror = function () { db.close(); falha(tx.error); };
      });
    });
  }
  function lerPasta() { return noBanco('readonly', function (s) { return s.get('pasta'); }); }
  function guardarPasta() { return noBanco('readwrite', function (s) { return s.put({ pasta: pasta, ultima: B.ultima }, 'pasta'); }); }
  function esquecerPasta() { return noBanco('readwrite', function (s) { return s.delete('pasta'); }); }

  /* ------------------------------ gravação --------------------------- */
  function escrever(nome, txt) {
    return pasta.getFileHandle(nome, { create: true }).then(function (fh) {
      return fh.createWritable().then(function (w) {
        return w.write(txt).then(function () { return w.close(); });
      });
    });
  }
  function limparAntigos() {
    var dias = [];
    var it = pasta.values();
    function prox() {
      return it.next().then(function (r) {
        if (r.done) return;
        var m = r.value.kind === 'file' && DIARIO.exec(r.value.name);
        if (m) dias.push(r.value.name);
        return prox();
      });
    }
    return prox().then(function () {
      dias.sort();
      var sair = dias.slice(0, Math.max(0, dias.length - MANTER));
      return Promise.all(sair.map(function (n) { return pasta.removeEntry(n); }));
    });
  }
  function gravar(forcar) {
    if (B.estado !== 'ativo' || !pasta) return Promise.resolve(false);
    var s = App.st;
    // depois de "Apagar todos os dados", o estado novo não substitui a cópia boa
    if (!s || !s.configurado) return Promise.resolve(false);
    var hoje = P.hoje();
    if (s.ultimoBackup !== hoje) { s.ultimoBackup = hoje; App.salvar(true, true); }
    var txt = JSON.stringify(s);
    if (txt === ultimoTexto && !forcar) return Promise.resolve(false);
    return escrever(ARQ, txt)
      .then(function () { return escrever('meu-plano-ufu-' + hoje + '.json', txt); })
      .then(function () {
        ultimoTexto = txt; B.ultima = new Date().toISOString(); B.erro = '';
        return guardarPasta().catch(function () { /* só a hora da última cópia */ });
      })
      .then(limparAntigos)
      .then(function () { atualizarTela(); return true; });
  }
  function falhou(e) {
    console.warn('backup automático:', e);
    if (e && e.name === 'NotAllowedError') { B.estado = 'pedir'; }
    else {
      B.estado = 'erro';
      B.erro = e && e.name === 'NotFoundError' ? 'a pasta não foi encontrada. Ela foi apagada, renomeada ou movida?'
        : e && e.name === 'QuotaExceededError' ? 'o disco está cheio.'
        : 'não consegui gravar na pasta (' + ((e && e.message) || 'erro desconhecido') + ').';
    }
    atualizarTela();
    App.toast(B.estado === 'pedir' ? 'O backup automático está pausado: falta a permissão para gravar na pasta.' : 'O backup automático parou: ' + B.erro);
    return false;
  }
  // as gravações vão uma de cada vez, na ordem em que foram pedidas
  function executar(forcar) {
    clearTimeout(tGravar); tGravar = null;
    fila = fila.then(function () { return gravar(forcar); }).catch(falhou);
    return fila;
  }
  B.agendar = function () {
    if (B.estado !== 'ativo') return;
    clearTimeout(tGravar);
    tGravar = setTimeout(executar, B.espera);
  };
  B.agora = function () { return executar(true); };
  // ao sair da janela, grava o que estiver esperando
  document.addEventListener('visibilitychange', function () { if (document.hidden && tGravar) executar(); });
  window.addEventListener('pagehide', function () { if (tGravar) executar(); });

  // cópia à parte antes de trocar ou apagar tudo (o texto é lido na hora)
  B.copiaAntes = function (motivo) {
    if (B.estado !== 'ativo' || !pasta || !App.st || !App.st.configurado) return Promise.resolve(false);
    var txt = JSON.stringify(App.st), nome = 'meu-plano-ufu-antes-de-' + motivo + '-' + P.hoje() + '.json';
    fila = fila.then(function () { return escrever(nome, txt).then(function () { return true; }); }).catch(falhou);
    return fila;
  };

  /* ------------------------------- início ---------------------------- */
  B.iniciar = function () {
    if (!suporte) return Promise.resolve();
    return lerPasta().then(function (v) {
      if (!v || !v.pasta) { B.estado = 'desligado'; return; }
      pasta = v.pasta; B.pasta = pasta.name; B.ultima = v.ultima || null;
      return pasta.queryPermission({ mode: 'readwrite' }).then(function (p) {
        B.estado = p === 'granted' ? 'ativo' : 'pedir';
      });
    }).catch(function (e) { console.warn('backup automático:', e); B.estado = 'desligado'; })
      .then(function () { atualizarTela(); if (B.estado === 'ativo') return executar(); });
  };

  /* -------------------------------- telas ---------------------------- */
  function quando(iso) {
    if (!iso) return 'ainda nenhuma';
    var d = new Date(iso), dia = P.iso(d);
    var h = (d.getHours() < 10 ? '0' : '') + d.getHours() + ':' + (d.getMinutes() < 10 ? '0' : '') + d.getMinutes();
    return (dia === P.hoje() ? 'hoje' : App.dataLonga(dia)) + ' às ' + h;
  }
  var nomePasta = function () { return '<b>' + esc(B.pasta) + '</b>'; };
  B.htmlAjustes = function () {
    var e = B.estado, h = '';
    if (e === 'sem-suporte') return '<p class="pequeno muted">Este navegador não consegue salvar cópias sozinho numa pasta. Abra o app pelo atalho "Meu Plano UFU" (Microsoft Edge) para usar o backup automático.</p>';
    if (e === 'carregando') return '<p class="pequeno muted">Conferindo o backup automático…</p>';
    if (e === 'desligado') return '<p class="pequeno">Escolha uma pasta e o app salva sozinho uma cópia dos seus dados a cada mudança, além de uma cópia de cada dia (ficam as ' + MANTER + ' mais recentes). Dica: uma pasta do Google Drive no computador leva as cópias para a nuvem.</p>' +
      '<div class="cabeca-acoes"><button class="bt" data-acao="backup-pasta">Escolher pasta</button></div>';
    if (e === 'ativo') h = '<p class="pequeno"><span class="pill-n n4">Ligado</span> Salvando na pasta ' + nomePasta() + '. Última cópia: ' + quando(B.ultima) + '.</p>' +
      '<div class="cabeca-acoes"><button class="bt" data-acao="backup-agora">Salvar agora</button>';
    if (e === 'pedir') h = '<p class="pequeno"><span class="pill-n n2">Pausado</span> O navegador pede a sua permissão para gravar na pasta ' + nomePasta() + '. Se aparecer a opção de permitir sempre, escolha-a para não precisar de novo.</p>' +
      '<div class="cabeca-acoes"><button class="bt pri" data-acao="backup-continuar">Continuar o backup</button>';
    if (e === 'erro') h = '<p class="pequeno"><span class="pill-n n2">Parado</span> Na pasta ' + nomePasta() + ': ' + esc(B.erro) + '</p>' +
      '<div class="cabeca-acoes"><button class="bt pri" data-acao="backup-agora">Tentar de novo</button>';
    return h + '<button class="bt" data-acao="backup-pasta">Trocar pasta</button><button class="bt sutil" data-acao="backup-desligar">Desligar</button></div>';
  };
  // aviso do Início: só quando o backup automático precisa de algo
  B.htmlAviso = function (diasSemBackup) {
    if (B.estado === 'pedir') return '<div class="aviso rosa"><span>O backup automático está pausado: o navegador pede a sua permissão para gravar na pasta ' + nomePasta() + '.</span><button class="bt p" data-acao="backup-continuar">Continuar o backup</button></div>';
    if (B.estado === 'erro') return '<div class="aviso rosa"><span>O backup automático parou: ' + esc(B.erro) + '</span><span><button class="bt p" data-acao="backup-agora">Tentar de novo</button> <button class="bt p sutil" data-acao="backup-pasta">Escolher outra pasta</button></span></div>';
    if (B.estado === 'ativo' || B.estado === 'carregando' || diasSemBackup == null) return '';
    return '<div class="aviso rosa"><span>Faz ' + (diasSemBackup === Infinity ? 'tempo' : diasSemBackup + ' dias') + ' que você não salva uma cópia dos seus dados.' + (B.estado === 'desligado' ? ' Com o backup automático, o app faz isso sozinho.' : ' Leva 5 segundos.') + '</span><span>' +
      (B.estado === 'desligado' ? '<button class="bt p" data-acao="backup-pasta">Ligar o backup automático</button> <button class="bt p sutil" data-acao="backup">Salvar agora</button>' : '<button class="bt p" data-acao="backup">Salvar backup</button>') + '</span></div>';
  };
  // as respostas chegam depois da tela pronta: troca só os pedaços do backup,
  // para não apagar o que a pessoa está digitando em Ajustes
  function atualizarTela() {
    var cx = document.getElementById('cxBackupAuto');
    if (cx) cx.innerHTML = B.htmlAjustes();
    var av = document.getElementById('avisoBackupAuto');
    if (av && App.diasSemBackup) av.innerHTML = B.htmlAviso(App.diasSemBackup());
  }
  B.atualizarTela = atualizarTela;

  /* -------------------------------- ações ---------------------------- */
  A['backup-pasta'] = function () {
    if (!suporte) { App.toast('Este navegador não permite o backup automático. Abra o app pelo atalho (Microsoft Edge).'); return; }
    window.showDirectoryPicker({ id: 'meuPlanoUFU', mode: 'readwrite', startIn: 'documents' }).then(function (h) {
      pasta = h; B.pasta = h.name; B.estado = 'ativo'; B.ultima = null; ultimoTexto = '';
      return guardarPasta().then(function () { return executar(true); }).then(function (ok) {
        atualizarTela();
        if (ok) App.toast('Backup automático ligado: as cópias vão para a pasta "' + h.name + '".');
      });
    }).catch(function (e) {
      if (e && e.name === 'AbortError') return; // fechou a janela sem escolher
      falhou(e);
    });
  };
  A['backup-continuar'] = function () {
    if (!pasta) return;
    pasta.requestPermission({ mode: 'readwrite' }).then(function (p) {
      if (p !== 'granted') { App.toast('Sem a permissão, o backup automático continua pausado.'); return; }
      B.estado = 'ativo'; atualizarTela();
      return executar(true).then(function (ok) { if (ok) App.toast('Backup automático retomado.'); });
    }).catch(falhou);
  };
  A['backup-agora'] = function () {
    if (!pasta) return;
    var tentar = B.estado === 'erro' ? pasta.queryPermission({ mode: 'readwrite' }) : Promise.resolve('granted');
    tentar.then(function (p) {
      if (p !== 'granted') { B.estado = 'pedir'; atualizarTela(); return; }
      B.estado = 'ativo';
      return executar(true).then(function (ok) { if (ok) App.toast('Cópia salva na pasta "' + B.pasta + '".'); });
    }).catch(falhou);
  };
  A['backup-desligar'] = function () {
    App.confirmar('Desligar o backup automático', 'O app deixa de salvar cópias na pasta "' + esc(B.pasta) + '". Os arquivos que já estão lá continuam.', 'Desligar', function () {
      clearTimeout(tGravar); tGravar = null;
      pasta = null; B.pasta = ''; B.ultima = null; B.estado = 'desligado'; ultimoTexto = '';
      esquecerPasta().catch(function () { /* nada */ }).then(function () { atualizarTela(); App.toast('Backup automático desligado.'); });
    });
  };
})();
