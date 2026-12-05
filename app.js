/* ==========================================================================
   EuroDocs — landing
   1. Data de hoje na barra de vagas
   2. Guarda o produto escolhido para a próxima etapa
   ========================================================================== */

(function () {
  "use strict";

  var CHAVE_FAMILIA = "eurodocs.produto";
  var CHAVE_SELECAO = "eurodocs.selecao";
  var CHAVE_GRUPO = "eurodocs.familia";
  var CHAVE_QUIZ = "eurodocs.quiz";

  var GRUPOS = {
    "carta-europeia": "A",
    "cnh-brasileira": "A",
    "cnh-primeira": "A",
    "licenca-internacional": "A",
    "passaporte-europeu": "B",
    "titulo-residencia": "B",
    "cidadania": "B"
  };

  /* ------------------------------------------------------------------------
     1. Dia da semana em Brasília, sempre atual
     ------------------------------------------------------------------------ */

  var elData = document.getElementById("data-hoje");
  var FUSO = "America/Sao_Paulo";
  var formatadorDia = new Intl.DateTimeFormat("pt-BR", {
    timeZone: FUSO,
    weekday: "long"
  });
  var formatadorIso = new Intl.DateTimeFormat("en-CA", {
    timeZone: FUSO,
    year: "numeric",
    month: "2-digit",
    day: "2-digit"
  });

  function escreverData() {
    if (!elData) {
      return;
    }

    var agora = new Date();
    var dia = formatadorDia.format(agora);

    elData.textContent = dia.charAt(0).toUpperCase() + dia.slice(1);
    elData.setAttribute("datetime", formatadorIso.format(agora));
  }

  escreverData();
  window.setInterval(escreverData, 30000);
  document.addEventListener("visibilitychange", escreverData);
  window.addEventListener("focus", escreverData);

  /* ------------------------------------------------------------------------
     2. Contador de processos, uma vez, ao entrar na tela
     ------------------------------------------------------------------------ */

  var contador = document.getElementById("contador");
  var TOTAL = 6000;
  var DURACAO = 1400;
  var animou = false;

  function formatar(valor) {
    return String(valor).replace(/\B(?=(\d{3})+(?!\d))/g, ".");
  }

  function animarContador() {
    if (!contador || animou) {
      return;
    }

    animou = true;

    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      contador.textContent = formatar(TOTAL);
      return;
    }

    var inicio = 0;

    function passo(agora) {
      if (!inicio) {
        inicio = agora;
      }

      var avanco = Math.min((agora - inicio) / DURACAO, 1);
      var suave = 1 - Math.pow(1 - avanco, 3);

      contador.textContent = formatar(Math.round(TOTAL * suave));

      if (avanco < 1) {
        window.requestAnimationFrame(passo);
      }
    }

    window.requestAnimationFrame(passo);
  }

  if (contador) {
    if ("IntersectionObserver" in window) {
      var observador = new IntersectionObserver(function (entradas) {
        entradas.forEach(function (entrada) {
          if (entrada.isIntersecting) {
            animarContador();
            observador.disconnect();
          }
        });
      }, { threshold: 0.4 });

      observador.observe(contador);
    } else {
      animarContador();
    }
  }

  /* ------------------------------------------------------------------------
     3. Guarda a família do produto e segue para o quiz
     ------------------------------------------------------------------------ */

  var botoes = document.querySelectorAll("[data-produto]");

  Array.prototype.forEach.call(botoes, function (botao) {
    botao.addEventListener("click", function () {
      var familia = botao.getAttribute("data-produto");
      var nome = botao.getAttribute("data-nome");

      try {
        window.localStorage.setItem(CHAVE_FAMILIA, familia);
        window.localStorage.setItem(CHAVE_GRUPO, GRUPOS[familia] || "");
        window.localStorage.removeItem(CHAVE_QUIZ);
        window.localStorage.setItem(
          CHAVE_SELECAO,
          JSON.stringify({
            familia: familia,
            nome: nome,
            em: new Date().toISOString()
          })
        );
      } catch (erro) {
        /* sem armazenamento o quiz ainda recebe ?produto= na URL */
      }
    });
  });
})();
