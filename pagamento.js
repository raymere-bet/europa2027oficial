/* ==========================================================================
   EuroDocs — etapa de pagamento
   1. Referência com o primeiro nome do pedido
   2. Botões de copiar
   3. Envio do comprovante e tela de verificação
   ========================================================================== */

(function () {
  "use strict";

  var CHAVE_QUIZ = "eurodocs.quiz";
  var DOIS_SEGUNDOS = 2000;

  var pagamento = document.getElementById("pagamento");
  var final = document.getElementById("verificacao-final");
  var referencia = document.getElementById("v-referencia");
  var campo = document.getElementById("comprovante");
  var previa = document.getElementById("previa");
  var previaImg = document.getElementById("previa-img");
  var confirmar = document.getElementById("confirmar");
  var urlAtual = "";

  /* 1. Referência ---------------------------------------------------------- */

  function primeiroNome() {
    var bruto = "";

    try {
      bruto = window.localStorage.getItem(CHAVE_QUIZ) || "";
    } catch (erro) {
      return "";
    }

    if (!bruto) {
      return "";
    }

    try {
      var guardado = JSON.parse(bruto);
      var nome = String(guardado.nome || "").trim();
      return nome ? nome.split(/\s+/)[0] : "";
    } catch (erro) {
      return "";
    }
  }

  referencia.textContent = primeiroNome() || "seu primeiro nome";

  /* 2. Copiar -------------------------------------------------------------- */

  function copiaLegada(texto) {
    var area = document.createElement("textarea");
    var deu = false;

    area.value = texto;
    area.setAttribute("readonly", "");
    area.style.position = "fixed";
    area.style.opacity = "0";
    document.body.appendChild(area);
    area.select();

    try {
      deu = document.execCommand("copy");
    } catch (erro) {
      deu = false;
    }

    document.body.removeChild(area);
    return deu;
  }

  function copiarTexto(texto) {
    if (navigator.clipboard && navigator.clipboard.writeText) {
      return navigator.clipboard.writeText(texto).then(
        function () {
          return true;
        },
        function () {
          return copiaLegada(texto);
        }
      );
    }

    return Promise.resolve(copiaLegada(texto));
  }

  Array.prototype.forEach.call(document.querySelectorAll(".copiar"), function (botao) {
    botao.addEventListener("click", function () {
      var alvo = document.getElementById(botao.getAttribute("data-copia"));
      var rotulo = botao.textContent;
      var texto = alvo ? alvo.textContent.trim() : "";

      function confirmarCopia() {
        botao.textContent = "Copiado";
        botao.setAttribute("data-copiado", "true");
        window.setTimeout(function () {
          botao.textContent = rotulo;
          botao.removeAttribute("data-copiado");
        }, DOIS_SEGUNDOS);
      }

      function semCopia() {
        botao.textContent = "Copie à mão";
        window.setTimeout(function () {
          botao.textContent = rotulo;
        }, DOIS_SEGUNDOS);
      }

      copiarTexto(texto).then(function (deu) {
        if (deu) {
          confirmarCopia();
        } else {
          semCopia();
        }
      });
    });
  });

  /* 3. Comprovante --------------------------------------------------------- */

  campo.addEventListener("change", function () {
    var arquivo = campo.files && campo.files[0];

    if (!arquivo || arquivo.type.indexOf("image/") !== 0) {
      previa.hidden = true;
      confirmar.disabled = true;
      return;
    }

    if (urlAtual) {
      window.URL.revokeObjectURL(urlAtual);
    }

    urlAtual = window.URL.createObjectURL(arquivo);
    previaImg.src = urlAtual;
    previa.hidden = false;
    confirmar.disabled = false;
  });

  confirmar.addEventListener("click", function () {
    document.title = "Verificando o pagamento — EuroDocs";
    pagamento.hidden = true;
    final.hidden = false;
    final.querySelector("h1").focus();
    window.scrollTo(0, 0);
  });
})();
