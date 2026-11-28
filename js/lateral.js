/* ============================================================
   Meu Plano UFU — coluna lateral recolhível
   Recolhida, mostra só os ícones; o nome aparece ao lado ao passar o
   mouse (ou com o foco do teclado). Na animação, só a largura da coluna
   muda: os textos somem enquanto ela encolhe (recolhendo) e surgem logo
   depois que ela começa a abrir (expandindo). Ícones, botões e alturas
   não saem do lugar. Os estilos ficam em css/app.css.
   A escolha fica neste navegador (meuPlanoUFU.menu). Sem escolha, a
   coluna acompanha a janela: recolhida abaixo de 1200px de largura.
   ============================================================ */
(function () {
  'use strict';
  var CHAVE = 'meuPlanoUFU.menu';
  var DURACAO = 300; // um pouco mais que a transição da largura (.26s)
  var raiz = document.documentElement;
  var botao = document.getElementById('recolherMenu');
  var lateral = document.getElementById('lateral');
  var dica = document.getElementById('menuDica');
  if (!botao || !lateral) return;
  var computador = matchMedia('(min-width: 821px)');
  var janelaMedia = matchMedia('(max-width: 1199px)');
  var tempo = null;

  function escolha() { try { return localStorage.getItem(CHAVE); } catch (e) { return null; } }
  function recolhida() { return raiz.classList.contains('menu-recolhido'); }
  function animando() { return raiz.classList.contains('menu-animando'); }

  function atualizarBotao() {
    var r = recolhida(), txt = r ? 'Expandir menu' : 'Recolher menu';
    botao.setAttribute('aria-label', txt);
    botao.setAttribute('aria-expanded', String(!r));
    if (!(dicaAtual && dicaAtual.alvo === botao)) botao.title = txt;
  }

  function alternar() {
    if (!computador.matches) return;
    var recolher = !recolhida();
    esconderDica();
    clearTimeout(tempo);
    raiz.classList.remove('menu-recolhendo', 'menu-expandindo');
    void raiz.offsetWidth; // recomeça a animação dos textos se clicar de novo no meio
    raiz.classList.add('menu-animando', recolher ? 'menu-recolhendo' : 'menu-expandindo');
    raiz.classList.toggle('menu-recolhido', recolher);
    tempo = setTimeout(function () { raiz.classList.remove('menu-animando', 'menu-recolhendo', 'menu-expandindo'); }, DURACAO);
    try { localStorage.setItem(CHAVE, recolher ? '1' : '0'); } catch (e) { /* sem armazenamento: vale só nesta visita */ }
    atualizarBotao();
  }

  // sem escolha salva, a coluna acompanha a largura da janela (sem animação)
  janelaMedia.addEventListener('change', function () {
    var e = escolha();
    if (e === '1' || e === '0') return;
    raiz.classList.toggle('menu-recolhido', janelaMedia.matches);
    atualizarBotao();
  });

  /* ---------- nome ao lado do ícone, com a coluna recolhida ---------- */
  var ALVOS = '.nav a, .bt-registrar, #recolherMenu, #miniTimer';
  var dicaAtual = null;
  function textoDaDica(alvo) {
    if (alvo.id === 'miniTimer') {
      var r = alvo.querySelector('.r').textContent;
      return alvo.querySelector('.t').textContent + (r ? ' · ' + r : '');
    }
    return alvo.getAttribute('aria-label') || '';
  }
  function mostrarDica(alvo) {
    if (!dica || (dicaAtual && dicaAtual.alvo === alvo)) return;
    esconderDica();
    if (!recolhida() || !computador.matches || animando()) return;
    var txt = textoDaDica(alvo);
    if (!txt) return;
    // a dica do navegador (title) sai do caminho enquanto esta aparece
    dicaAtual = { alvo: alvo, title: alvo.getAttribute('title') };
    alvo.removeAttribute('title');
    dica.textContent = txt;
    dica.hidden = false;
    var b = alvo.getBoundingClientRect();
    dica.style.left = Math.round(b.right + 10) + 'px';
    dica.style.top = Math.round(b.top + b.height / 2 - dica.offsetHeight / 2) + 'px';
  }
  function esconderDica() {
    if (dica) dica.hidden = true;
    if (!dicaAtual) return;
    if (dicaAtual.title !== null) dicaAtual.alvo.setAttribute('title', dicaAtual.title);
    dicaAtual = null;
  }
  lateral.addEventListener('mouseover', function (e) { var a = e.target.closest(ALVOS); if (a) mostrarDica(a); else esconderDica(); });
  lateral.addEventListener('mouseleave', esconderDica);
  lateral.addEventListener('focusin', function (e) { var a = e.target.closest(ALVOS); if (a && a.matches(':focus-visible')) mostrarDica(a); });
  lateral.addEventListener('focusout', esconderDica);
  lateral.addEventListener('scroll', esconderDica, { passive: true });
  lateral.addEventListener('click', function (e) { if (e.target.closest('.nav a')) esconderDica(); });

  botao.addEventListener('click', alternar);
  atualizarBotao();
})();
