/* ==========================================================================
   EuroDocs — etapa 2 do funil
   1. Dados do funil
   2. Estado, rascunho em localStorage e navegação
   3. Revisão, verificação de parceiros e entrega para o pagamento
   ========================================================================== */

(function () {
  "use strict";

  var CHAVE_QUIZ = "eurodocs.quiz";
  var CHAVE_PRODUTO = "eurodocs.produto";
  var CHAVE_FAMILIA = "eurodocs.familia";
  var CINCO_SEGUNDOS = 5000;
  var GIRO_TEXTO = 1200;

  /* ------------------------------------------------------------------------
     1. Dados
     ------------------------------------------------------------------------ */

  var PRODUTOS = {
    "carta-europeia": {
      nome: "Carta Europeia",
      familia: "A",
      img: "img/carta-europeia.jpg",
      alt: "Frente e verso de uma carta de condução europeia portuguesa"
    },
    "cnh-brasileira": {
      nome: "Renovação de CNH",
      familia: "A",
      img: "img/cnh-brasileira.jpg",
      alt: "Mão segurando uma CNH brasileira"
    },
    "cnh-primeira": {
      nome: "Primeira CNH",
      familia: "A",
      img: "img/cnh-primeira.jpg",
      alt: "Mão segurando a primeira via da CNH brasileira"
    },
    "licenca-internacional": {
      nome: "Licença Internacional",
      familia: "A",
      img: "img/licenca-internacional.jpg",
      alt: "Permissão Internacional para Dirigir emitida pelo Denatran"
    },
    "passaporte-europeu": {
      nome: "Passaporte Europeu",
      familia: "B",
      img: "img/passaporte-europeu.jpg",
      alt: "Passaporte europeu cor vinho com o círculo de estrelas da União Europeia"
    },
    "titulo-residencia": {
      nome: "Título de Residência",
      familia: "B",
      img: "img/titulo-residencia.jpg",
      alt: "Cartão de título de residência português seguro na mão"
    },
    "cidadania": {
      nome: "Cidadania Europeia",
      familia: "B",
      img: "img/cidadania.jpg",
      alt: "Envelope aberto com documentos e certidão para pedido de cidadania"
    }
  };

  var PRIMEIRO_DA_FAMILIA = { A: "carta-europeia", B: "passaporte-europeu" };

  var SITUACOES = [
    "Tenho documentação legal",
    "Está em processo",
    "Não tenho nenhuma documentação europeia"
  ];

  var TRABALHOS = [
    "Sim, com contrato",
    "Sim, sem contrato",
    "Trabalho por conta própria",
    "Não trabalho no momento"
  ];

  var PRAZOS = [
    "O quanto antes",
    "Esta semana",
    "Sem pressa"
  ];

  var TEMPOS = [
    "Menos de 2 anos",
    "De 2 a 5 anos",
    "Mais de 5 anos",
    "Não sei dirigir, mas quero mesmo assim"
  ];

  var ACIDENTES = [
    "Não",
    "Sim, sem vítima",
    "Sim, com vítima"
  ];

  var CNHS = [
    "Sim",
    "Não",
    "Já tive e está vencida"
  ];

  var NEGADOS = ["Sim", "Não"];

  var CATEGORIAS = [
    "Carro — categoria B",
    "Moto — categoria A",
    "Pesados — categoria C",
    "Leves — categoria B1"
  ];

  /* Depoimentos por país: [nome, cidade, duas linhas de texto] */
  var DEPOIMENTOS = {
    pt: ["Carla M.", "Lisboa", "Fiz tudo pelo celular e só paguei depois de receber. Levou 9 dias e chegou em casa.", "Consegui resolver sem sair do trabalho."],
    es: ["Rafael S.", "Barcelona", "Tinha medo de cair em golpe, então paguei só no fim. Deu certo e chegou.", "Hoje o meu documento está em dia."],
    fr: ["Juliana P.", "Lyon", "Preenchi tudo em português, do meu jeito. Recebi o contato em minutos.", "A taxa saiu depois do comprovante, nada antes."],
    it: ["Marcos A.", "Milão", "Estava sem documentação nenhuma e achava impossível. Resolveram sem drama.", "Em duas semanas o processo estava pronto."],
    de: ["Patrícia L.", "Hamburgo", "Já tinha tentado sozinha e errei um anexo. Aqui conferiram tudo antes.", "Chegou certo, sem retrabalho."],
    be: ["Tiago F.", "Bruxelas", "Cheguei a pensar que precisaria voltar ao Brasil. Não precisei.", "Resolvi tudo daqui, pelo telefone."],
    nl: ["Aline C.", "Roterdã", "O atendimento foi por telefone, sem enrolação e sem robô.", "Paguei depois de receber, como prometido."],
    ie: ["Bruno T.", "Dublin", "Precisava renovar e estava com prazo curto. Priorizaram o meu caso.", "Chegou antes do prazo que eu precisava."],
    gb: ["Sandra R.", "Londres", "Meu pedido já tinha sido negado uma vez. Agora revisaram antes de enviar.", "Passou de primeira."],
    ch: ["Eduardo N.", "Genebra", "Fui atendido no mesmo dia e recebi em casa.", "Sem fila e sem precisar ir a lugar nenhum."],
    geral: ["Renata G.", "na Europa", "Resolvi o meu documento sem sair de casa e sem pagar nada antes.", "Recebi primeiro e só depois acertei."]
  };

  var LETRAS = "ABCDEFGHIJKLMNOPQRSTUVWXYZ";

  /* Comentários por produto: nome|nota|quando|texto */
  var COMENTARIOS = {
    "carta-europeia": [
      "Camila R.|5|há 2 dias|gente isso podia ter todo ano kk que loucura",
      "Douglas M.|5|há 4 dias|fiz e recomendo viu",
      "Patrícia L.|5|há 1 semana|chegou antes do prazo, nem acreditei",
      "Rodrigo S.|5|há 1 semana|muito top 👏",
      "Aline C.|4|há 2 semanas|demorou um pouco mais que o combinado, mas chegou",
      "Fábio N.|5|há 2 semanas|atendimento humano de verdade, respondia tudo",
      "Juliana P.|5|há 3 semanas|já indiquei pra dois amigos",
      "Marcos A.|3|há 3 semanas|demorou mais que o prazo, mas no fim deu certo",
      "Renata G.|5|há 1 mês|tava com medo de cair em golpe, mas é sério mesmo",
      "Bruno T.|5|há 1 mês|sem teste e sem fila, igual falaram"
    ],
    "cnh-brasileira": [
      "Sandra R.|5|há 1 dia|renovei sem sair de casa, surreal",
      "Eduardo N.|5|há 3 dias|resolveram rápido e sem enrolação",
      "Tatiane F.|5|há 5 dias|já indiquei pra dois amigos",
      "Márcio L.|5|há 1 semana|chegou tudo certo aqui em casa",
      "Cristina A.|4|há 2 semanas|demorou um pouco mais que o combinado, mas chegou",
      "Paulo H.|5|há 2 semanas|atendimento educado do começo ao fim",
      "Luciana M.|5|há 3 semanas|não precisei me estressar em nada",
      "Rogério C.|3|há 3 semanas|atrasou uma semana, mas resolveu",
      "Fernanda B.|5|há 1 mês|preço justo pelo que entrega",
      "Tiago F.|5|há 1 mês|correu tudo bem, recomendo"
    ],
    "cnh-primeira": [
      "Bianca M.|5|há 2 dias|primeira via sem voar pro Brasil, obrigado",
      "Gustavo P.|5|há 4 dias|melhor que a escola que eu tinha ido",
      "Débora S.|5|há 1 semana|simples e direto, do jeito que precisa ser",
      "Anderson L.|4|há 2 semanas|deu certo, só demorou um pouco",
      "Michele R.|5|há 2 semanas|resolveu minha vida, obrigado 🙏",
      "Vagner A.|5|há 3 semanas|muito atenciosos no telefone",
      "Carla M.|5|há 3 semanas|deu certo, já quero outro",
      "Jonas T.|3|há 1 mês|demorou mais que o prazo, mas no fim deu certo",
      "Priscila N.|5|há 1 mês|tava com medo de cair em golpe, mas é sério mesmo",
      "Leandro S.|5|há 1 mês|sem teste e sem fila, igual falaram"
    ],
    "licenca-internacional": [
      "Rafael S.|5|há 3 dias|documento chegou certinho e rápido",
      "Elaine C.|5|há 5 dias|fiz e recomendo viu",
      "Sérgio M.|5|há 1 semana|excelente, sem enrolação",
      "Vanessa P.|4|há 2 semanas|funcionou, mas o prazo foi maior",
      "Cláudio F.|5|há 2 semanas|atendimento humano de verdade, respondia tudo",
      "Simone R.|5|há 3 semanas|já indiquei pra dois amigos",
      "Alexandre B.|5|há 3 semanas|chegou tudo certo aqui em casa",
      "Rosana L.|3|há 1 mês|esperei mais do que queria",
      "Diego A.|5|há 1 mês|preço justo pelo que entrega",
      "Kátia M.|5|há 1 mês|correu tudo bem, recomendo"
    ],
    "passaporte-europeu": [
      "Marcela T.|5|há 1 dia|nem acreditei que saiu tão rápido",
      "Henrique P.|5|há 4 dias|muito top 👏",
      "Denise C.|5|há 6 dias|gente isso podia ter todo ano kk que loucura",
      "Wagner S.|5|há 1 semana|já quero resolver o dos meus filhos",
      "Adriana M.|4|há 2 semanas|demorou um pouco mais que o combinado, mas chegou",
      "Otávio R.|5|há 2 semanas|me acompanharam em cada etapa",
      "Lívia F.|5|há 3 semanas|melhor que a escola que eu tinha ido",
      "Jorge A.|3|há 3 semanas|atrasou, mas no fim deu certo",
      "Sueli N.|5|há 1 mês|tava com medo de cair em golpe, mas é sério mesmo",
      "Felipe G.|5|há 1 mês|simples e direto, do jeito que precisa ser"
    ],
    "titulo-residencia": [
      "Débora L.|5|há 2 dias|resolveram o que eu não conseguia sozinha",
      "Márcio B.|5|há 5 dias|atendimento educado do começo ao fim",
      "Alessandra R.|5|há 1 semana|chegou tudo certo aqui em casa",
      "Ivan C.|4|há 2 semanas|deu certo, apesar da demora",
      "Priscila S.|5|há 2 semanas|não precisei me estressar em nada",
      "Roney M.|5|há 3 semanas|muito atenciosos no telefone",
      "Luana P.|5|há 3 semanas|resolveu minha vida, obrigado 🙏",
      "Célio A.|3|há 1 mês|demorou mais que o prazo, mas no fim deu certo",
      "Tânia F.|5|há 1 mês|indiquei pro meu irmão também",
      "Everton S.|5|há 1 mês|correu tudo bem, recomendo"
    ],
    "cidadania": [
      "Regina C.|5|há 1 dia|papelada difícil e eles deram conta",
      "Marcelo T.|5|há 4 dias|fiz e recomendo viu",
      "Sônia M.|5|há 1 semana|muito top 👏",
      "Ari P.|4|há 2 semanas|demorou um pouco mais que o combinado, mas chegou",
      "Cíntia R.|5|há 2 semanas|gente de confiança, sem enrolação",
      "Jair L.|5|há 3 semanas|explicaram cada documento",
      "Eliane B.|5|há 3 semanas|resolveu minha vida, obrigado 🙏",
      "Nilton A.|3|há 1 mês|atrasou uma etapa, mas deu certo",
      "Rosângela D.|5|há 1 mês|já indiquei pra dois amigos",
      "Hamilton S.|5|há 1 mês|preço justo pelo que entrega"
    ]
  };

  var TEXTO_CARREGANDO = {
    A: [
      "Verificando escolas de condução parceiras no seu país...",
      "Conferindo disponibilidade de vagas...",
      "Comparando horários de atendimento..."
    ],
    B: [
      "Verificando escritórios parceiros no seu país...",
      "Conferindo disponibilidade de agenda...",
      "Comparando horários de atendimento..."
    ]
  };

  var TITULO_RESULTADO = {
    A: "Encontramos 2 escolas parceiras com vaga",
    B: "Encontramos 2 escritórios parceiros com vaga"
  };

  /* Nomes inventados. A primeira palavra vem do tipo de parceiro e o restante
     do sobrenome, sempre embaralhados de forma estável pelo país escolhido. */
  var TIPOS_PARCEIRO = {
    A: ["Autoescola", "Escola de Condução", "Centro de Condução", "Auto-escola"],
    B: ["Advocacia", "Escritório de Advocacia", "Jurídico", "Sociedade de Advogados"]
  };

  var NOMES_PARCEIRO = {
    A: [
      "Martins", "Almeida", "Ferreira", "Carvalho", "Pereira",
      "Lopes", "Rocha", "Teixeira", "Mendes", "Sousa"
    ],
    B: [
      "Vieira & Costa", "Lima & Associados", "Moraes & Duarte",
      "Andrade & Pires", "Nogueira & Matos", "Batista & Reis",
      "Correia & Faria", "Simões & Braga", "Tavares & Nunes", "Freitas & Amaral"
    ]
  };

  /* ------------------------------------------------------------------------
     2. Estado, elementos e armazenamento
     ------------------------------------------------------------------------ */

  var form = document.getElementById("quiz");
  var pergunta = document.getElementById("pergunta");
  var anuncio = document.getElementById("anuncio");
  var pontos = document.getElementById("pontos");
  var passoAtual = document.getElementById("passo-atual");
  var totalPassos = document.getElementById("total-passos");
  var aviso = document.getElementById("aviso");
  var voltar = document.getElementById("voltar");
  var continuar = document.getElementById("continuar");
  var busca = document.getElementById("busca-pais");
  var listaPaises = document.getElementById("lista-paises");
  var semPais = document.getElementById("sem-pais");
  var opcoesSituacao = document.getElementById("opcoes-situacao");
  var opcoesTrabalho = document.getElementById("opcoes-trabalho");
  var opcoesTempo = document.getElementById("opcoes-tempo");
  var opcoesAcidente = document.getElementById("opcoes-acidente");
  var opcoesCnh = document.getElementById("opcoes-cnh");
  var opcoesNegado = document.getElementById("opcoes-negado");
  var opcoesPrazo = document.getElementById("opcoes-prazo");
  var opcoesCategoria = document.getElementById("opcoes-categoria");
  var reacao = document.getElementById("reacao");
  var comentarios = document.getElementById("comentarios");
  var avaliacao = document.getElementById("avaliacao");
  var estrelas = document.getElementById("estrelas");
  var avaliacaoTexto = document.getElementById("avaliacao-texto");
  var avaliacaoEnviar = document.getElementById("avaliacao-enviar");
  var avaliacaoFeito = document.getElementById("avaliacao-feito");
  var erroAvaliacao = document.getElementById("erro-avaliacao");
  var notaAvaliacao = 5;
  var CHAVE_AVALIACAO = "eurodocs.avaliacao";
  var progressoEtapa = document.getElementById("progresso-etapa");
  var progressoRotulo = document.getElementById("progresso-rotulo");
  var progressoPreenchimento = document.getElementById("progresso-preenchimento");
  var blocoEntregas = document.getElementById("bloco-entregas");
  var resumo = document.getElementById("resumo");
  var resumoImg = document.getElementById("resumo-img");
  var resumoProduto = document.getElementById("resumo-produto");
  var entradas = {
    nome: document.getElementById("nome"),
    telefone: document.getElementById("telefone")
  };
  var erros = {
    nome: document.getElementById("erro-nome"),
    telefone: document.getElementById("erro-telefone")
  };

  var respostas = {
    produto: "",
    familia: "",
    paisIso: "",
    pais: "",
    ddd: "",
    situacao: "",
    trabalho: "",
    tempo: "",
    acidente: "",
    cnh: "",
    negado: "",
    prazo: "",
    categoria: "",
    nome: "",
    telefone: ""
  };

  var etapas = [];
  var atual = 0;
  var voltarParaRevisao = false;
  var verificando = false;
  var atrasoReacao = 0;

  function normalizar(texto) {
    return String(texto)
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "")
      .toLowerCase()
      .trim();
  }

  function familiaAtual() {
    return respostas.familia === "A" ? "A" : "B";
  }

  function produtoAtual() {
    var familia = familiaAtual();
    var escolhido = PRODUTOS[respostas.produto];

    if (escolhido) {
      return escolhido;
    }
    return PRODUTOS[PRIMEIRO_DA_FAMILIA[familia]];
  }

  function salvar() {
    try {
      window.localStorage.setItem(CHAVE_QUIZ, JSON.stringify(respostas));
      window.localStorage.setItem(CHAVE_PRODUTO, respostas.produto);
      window.localStorage.setItem(CHAVE_FAMILIA, familiaAtual());
    } catch (erro) {
      /* sem armazenamento o funil segue no mesmo carregamento */
    }
  }

  function restaurar() {
    var bruto = "";

    try {
      bruto = window.localStorage.getItem(CHAVE_QUIZ) || "";
    } catch (erro) {
      return;
    }

    if (!bruto) {
      return;
    }

    try {
      var guardado = JSON.parse(bruto);
      Object.keys(respostas).forEach(function (chave) {
        if (typeof guardado[chave] === "string") {
          respostas[chave] = guardado[chave];
        }
      });
    } catch (erro) {
      respostas.produto = "";
    }
  }

  function parametro(nome) {
    var pares = window.location.search.replace(/^\?/, "").split("&");

    for (var i = 0; i < pares.length; i += 1) {
      var par = pares[i].split("=");
      if (par[0] === nome) {
        return decodeURIComponent(par[1] || "");
      }
    }
    return "";
  }

  function textoLido(chave) {
    try {
      return window.localStorage.getItem(chave) || "";
    } catch (erro) {
      return "";
    }
  }

  /* ------------------------------------------------------------------------
     3. Lista de países e opções
     ------------------------------------------------------------------------ */

  function montarPaises(filtro) {
    var alvo = normalizar(filtro);
    var itens = [];

    for (var i = 0; i < window.PAISES.length; i += 1) {
      var linha = window.PAISES[i];
      if (!alvo || normalizar(linha[1]).indexOf(alvo) >= 0 || linha[2].indexOf(alvo) === 0) {
        itens.push(linha);
      }
    }

    listaPaises.textContent = "";

    itens.forEach(function (pais) {
      var botao = document.createElement("button");
      botao.type = "button";
      botao.className = "pais";
      botao.setAttribute("data-iso", pais[0]);
      botao.setAttribute("aria-pressed", respostas.paisIso === pais[0] ? "true" : "false");
      botao.setAttribute("aria-label", pais[1] + ", " + pais[2]);

      var bandeira = document.createElement("img");
      bandeira.className = "pais__bandeira";
      bandeira.src = "https://flagcdn.com/w40/" + pais[0] + ".png";
      bandeira.alt = "";
      bandeira.width = 24;
      bandeira.height = 18;
      bandeira.loading = "lazy";
      bandeira.decoding = "async";

      var nome = document.createElement("span");
      nome.className = "pais__nome";
      nome.textContent = pais[1];

      var flecha = document.createElement("span");
      flecha.className = "pais__flecha";
      flecha.setAttribute("aria-hidden", "true");

      botao.appendChild(bandeira);
      botao.appendChild(nome);
      botao.appendChild(flecha);

      botao.addEventListener("click", function () {
        respostas.paisIso = pais[0];
        respostas.pais = pais[1];
        respostas.ddd = pais[2];
        marcarPaises();
        atualizarTelefone();
        limparAviso();
        salvar();
        irPara(atual + 1);
      });

      var item = document.createElement("li");
      item.appendChild(botao);
      listaPaises.appendChild(item);
    });

    semPais.hidden = itens.length > 0;
  }

  function marcarPaises() {
    var botoes = listaPaises.querySelectorAll(".pais");

    Array.prototype.forEach.call(botoes, function (botao) {
      var escolhido = botao.getAttribute("data-iso") === respostas.paisIso;
      botao.setAttribute("aria-pressed", escolhido ? "true" : "false");
    });
  }

  function atualizarTelefone() {
    var ddd = respostas.ddd || "+";

    if (!respostas.telefone || respostas.telefone.indexOf("+") === 0) {
      respostas.telefone = ddd + " ";
      entradas.telefone.value = respostas.telefone;
    }
    entradas.telefone.placeholder = ddd + " 912 345 678";
  }

  function montarOpcoes(alvo, lista, chave, secao) {
    alvo.textContent = "";

    lista.forEach(function (texto) {
      var botao = document.createElement("button");
      botao.type = "button";
      botao.className = "opcao";
      botao.setAttribute("data-valor", texto);
      botao.setAttribute("aria-pressed", respostas[chave] === texto ? "true" : "false");

      var rotulo = document.createElement("span");
      rotulo.textContent = texto;

      var marca = document.createElement("span");
      marca.className = "opcao__marca";
      marca.setAttribute("aria-hidden", "true");

      botao.appendChild(rotulo);
      botao.appendChild(marca);
      alvo.appendChild(botao);

      botao.addEventListener("click", function (evento) {
        respostas[chave] = texto;
        marcarOpcoes(alvo, chave);
        limparAviso();
        salvar();
        reagir(secao, texto);
        agendarAvanco();
        dispararConfete(evento, botao);
      });
    });
  }

  function marcarOpcoes(alvo, chave) {
    var botoes = alvo.querySelectorAll(".opcao");

    Array.prototype.forEach.call(botoes, function (botao) {
      var escolhido = botao.getAttribute("data-valor") === respostas[chave];
      botao.setAttribute("aria-pressed", escolhido ? "true" : "false");
    });
  }

  /* ------------------------------------------------------------------------
     4. Reação, avanço automático e confete
     ------------------------------------------------------------------------ */

  var semMovimento = window.matchMedia("(prefers-reduced-motion: reduce)");
  var CORES_CONFETE = ["#0A1A3A", "#128C4A", "#C9A227"];

  function reagir(secao, valor) {
    var texto = "Anotado.";

    if (secao === "situacao" && valor === SITUACOES[2]) {
      texto = "Isso é mais comum do que parece. Dá pra resolver.";
    } else if (secao === "trabalho") {
      if (valor === TRABALHOS[1]) {
        texto = "Sem problema, dá pra resolver.";
      } else if (valor === TRABALHOS[3]) {
        texto = "Tudo bem, não impede.";
      } else {
        texto = "Boa, isso ajuda no processo.";
      }
    } else if (secao === "prazo" && valor === PRAZOS[0]) {
      texto = "Vamos priorizar o seu caso então.";
    } else if (secao === "negado" && valor === "Sim") {
      texto = "É por isso que a gente confere tudo antes de protocolar.";
    } else if (secao === "tempo" && valor === TEMPOS[3]) {
      texto = "Sem problema, o processo não exige que você já dirija.";
    } else if (secao === "acidente" && valor === ACIDENTES[2]) {
      texto = "Vamos checar se há pendência no seu registro.";
    }

    reacao.textContent = texto;
    reacao.hidden = false;
  }

  function limparReacao() {
    reacao.hidden = true;
    reacao.textContent = "";
  }

  function agendarAvanco() {
    window.clearTimeout(atrasoReacao);
    atrasoReacao = window.setTimeout(function () {
      atrasoReacao = 0;
      avancar();
    }, 1200);
  }

  var lonaConfete = null;
  var contextoConfete = null;
  var particulas = [];
  var confeteRodando = false;
  var ultimoQuadro = 0;
  var CONFETE_QTD = 14;
  var CONFETE_DURACAO = 520;

  function ajustarLona() {
    var densidade = Math.min(window.devicePixelRatio || 1, 3);

    lonaConfete.width = Math.round(window.innerWidth * densidade);
    lonaConfete.height = Math.round(window.innerHeight * densidade);
    lonaConfete.style.width = window.innerWidth + "px";
    lonaConfete.style.height = window.innerHeight + "px";
    contextoConfete.setTransform(densidade, 0, 0, densidade, 0, 0);
  }

  function criarLona() {
    if (lonaConfete) {
      return;
    }

    lonaConfete = document.createElement("canvas");
    lonaConfete.className = "confete-lona";
    lonaConfete.setAttribute("aria-hidden", "true");
    document.body.appendChild(lonaConfete);
    contextoConfete = lonaConfete.getContext("2d");
    ajustarLona();
  }

  function encerrarLona() {
    confeteRodando = false;
    particulas.length = 0;
    ultimoQuadro = 0;

    if (lonaConfete) {
      lonaConfete.remove();
      lonaConfete = null;
      contextoConfete = null;
    }
  }

  function confete(x, y) {
    criarLona();

    for (var i = 0; i < CONFETE_QTD; i += 1) {
      var angulo = (Math.PI * 2 * i) / CONFETE_QTD + Math.random() * 0.5;
      var forca = 90 + Math.random() * 90;

      particulas.push({
        x: x,
        y: y,
        vx: Math.cos(angulo) * forca,
        vy: Math.sin(angulo) * forca - 130,
        giro: Math.random() * 360,
        velocidadeGiro: (Math.random() - 0.5) * 720,
        tamanho: 4 + Math.random() * 2,
        cor: CORES_CONFETE[i % CORES_CONFETE.length],
        inicio: 0,
        duracao: CONFETE_DURACAO + Math.random() * 160
      });
    }

    if (!confeteRodando) {
      confeteRodando = true;
      window.requestAnimationFrame(desenharConfete);
    }
  }

  var ultimoQuadro = 0;

  function desenharConfete(agora) {
    if (!contextoConfete) {
      return;
    }

    var intervalo = ultimoQuadro ? agora - ultimoQuadro : 16;
    var passo = Math.min(intervalo, 48) / 1000;
    ultimoQuadro = agora;

    contextoConfete.clearRect(0, 0, window.innerWidth, window.innerHeight);

    for (var i = particulas.length - 1; i >= 0; i -= 1) {
      var particula = particulas[i];

      if (!particula.inicio) {
        particula.inicio = agora;
      }

      var vida = (agora - particula.inicio) / particula.duracao;

      if (vida >= 1) {
        particulas.splice(i, 1);
        continue;
      }

      particula.vy += 900 * passo;
      particula.x += particula.vx * passo;
      particula.y += particula.vy * passo;
      particula.giro += particula.velocidadeGiro * passo;

      contextoConfete.save();
      contextoConfete.globalAlpha = 1 - vida * vida;
      contextoConfete.translate(particula.x, particula.y);
      contextoConfete.rotate((particula.giro * Math.PI) / 180);
      contextoConfete.fillStyle = particula.cor;
      contextoConfete.fillRect(-particula.tamanho / 2, -particula.tamanho / 2,
        particula.tamanho, particula.tamanho * 1.6);
      contextoConfete.restore();
    }

    if (particulas.length) {
      window.requestAnimationFrame(desenharConfete);
    } else {
      encerrarLona();
    }
  }

  function dispararConfete(evento, botao) {
    if (semMovimento.matches) {
      return;
    }

    var caixa = botao.getBoundingClientRect();
    var x = evento && evento.clientX ? evento.clientX : caixa.left + caixa.width / 2;
    var y = evento && evento.clientY ? evento.clientY : caixa.top + caixa.height / 2;

    confete(x, y);
  }

  /* ------------------------------------------------------------------------
     5. Comentários e avaliação
     ------------------------------------------------------------------------ */

  function montarComentarios() {
    var lista = COMENTARIOS[respostas.produto] || COMENTARIOS["carta-europeia"];

    comentarios.textContent = "";

    lista.forEach(function (linha) {
      var partes = linha.split("|");
      var nota = Number(partes[1]);
      var item = document.createElement("li");
      item.className = "comentario";

      var topo = document.createElement("div");
      topo.className = "comentario__topo";

      var autor = document.createElement("p");
      autor.className = "comentario__autor";
      autor.textContent = partes[0];

      var quando = document.createElement("p");
      quando.className = "comentario__data";
      quando.textContent = partes[2];

      var marca = document.createElement("p");
      marca.className = "comentario__nota";
      marca.setAttribute("aria-label", "Nota " + nota + " de 5");
      marca.textContent = "★".repeat(nota) + "☆".repeat(5 - nota);

      var texto = document.createElement("p");
      texto.className = "comentario__texto";
      texto.textContent = partes[3];

      topo.appendChild(autor);
      topo.appendChild(quando);
      item.appendChild(topo);
      item.appendChild(marca);
      item.appendChild(texto);
      comentarios.appendChild(item);
    });
  }

  function marcarEstrelas() {
    Array.prototype.forEach.call(estrelas.children, function (botao) {
      var ativa = Number(botao.getAttribute("data-nota")) <= notaAvaliacao;
      botao.setAttribute("aria-pressed", ativa ? "true" : "false");
    });
  }

  function montarEstrelas() {
    estrelas.textContent = "";

    for (var i = 1; i <= 5; i += 1) {
      var botao = document.createElement("button");
      botao.type = "button";
      botao.className = "estrela";
      botao.setAttribute("data-nota", String(i));
      botao.setAttribute("aria-label", i === 1 ? "1 estrela" : i + " estrelas");
      botao.textContent = "★";
      botao.setAttribute("aria-pressed", i <= notaAvaliacao ? "true" : "false");

      botao.addEventListener("click", function (evento) {
        notaAvaliacao = Number(evento.currentTarget.getAttribute("data-nota"));
        marcarEstrelas();
      });

      estrelas.appendChild(botao);
    }
  }

  function montarEntregas() {
    var entregas = document.getElementById("entregas");
    var fotos = [];
    var duracoes = ["19s", "26s", "22s"];

    for (var n = 1; n <= 8; n += 1) {
      fotos.push("img/entregas/entregas-" + doisDigitos(n) + ".jpg");
    }

    for (var i = fotos.length - 1; i > 0; i -= 1) {
      var troca = Math.floor(Math.random() * (i + 1));
      var guardada = fotos[i];
      fotos[i] = fotos[troca];
      fotos[troca] = guardada;
    }

    entregas.textContent = "";

    for (var linha = 0; linha < 3; linha += 1) {
      var fileira = document.createElement("div");
      fileira.className = "entregas__fileira";
      fileira.style.setProperty("--duracao-fileira", duracoes[linha]);

      if (linha % 2 === 1) {
        fileira.setAttribute("data-lado", "volta");
      }

      var ordem = fotos.slice(linha).concat(fotos.slice(0, linha));

      for (var copia = 0; copia < 2; copia += 1) {
        ordem.forEach(function (caminho) {
          var foto = document.createElement("img");
          foto.src = caminho;
          foto.alt = "";
          foto.width = 92;
          foto.height = 115;
          foto.loading = "lazy";
          foto.decoding = "async";
          fileira.appendChild(foto);
        });
      }

      entregas.appendChild(fileira);
    }
  }

  function iniciarAvaliacao() {
    var guardado = textoLido(CHAVE_AVALIACAO);
    var enviada = false;

    montarEstrelas();

    if (guardado) {
      try {
        enviada = JSON.parse(guardado).produto === respostas.produto;
      } catch (erro) {
        enviada = false;
      }
    }

    avaliacao.hidden = enviada;
    avaliacaoFeito.hidden = !enviada;
  }

  /* ------------------------------------------------------------------------
     4. Etapas do funil
     ------------------------------------------------------------------------ */

  var ETAPAS_POR_FAMILIA = {
    A: ["depoimentos", "pais", "situacao", "trabalho", "tempo", "acidente", "cnh", "prazo", "categoria", "contato", "taxa", "transparencia", "revisao"],
    B: ["depoimentos", "pais", "situacao", "trabalho", "negado", "prazo", "contato", "taxa", "transparencia", "revisao"]
  };

  var NOMES_ETAPA = {
    depoimentos: "Avaliações",
    pais: "País",
    situacao: "Documentação",
    trabalho: "Trabalho",
    tempo: "Tempo de direção",
    acidente: "Acidentes",
    cnh: "CNH",
    negado: "Pedido negado",
    prazo: "Prazo",
    categoria: "Categoria",
    contato: "Contato",
    taxa: "Pagamento",
    transparencia: "Transparência",
    revisao: "Revisão"
  };

  function construirEtapas() {
    etapas = ETAPAS_POR_FAMILIA[familiaAtual()];
    pontos.textContent = "";

    etapas.forEach(function () {
      var ponto = document.createElement("li");
      ponto.className = "ponto";
      pontos.appendChild(ponto);
    });

    pontos.hidden = false;
    totalPassos.textContent = String(etapas.length);
  }

  function limparAviso() {
    aviso.textContent = "";
    aviso.hidden = true;
  }

  function mostrarAviso(texto) {
    aviso.textContent = texto;
    aviso.hidden = false;
  }

  function limparErro(chave) {
    erros[chave].textContent = "";
    erros[chave].hidden = true;
    entradas[chave].removeAttribute("aria-invalid");
  }

  function mostrarErro(chave, texto) {
    erros[chave].textContent = texto;
    erros[chave].hidden = false;
    entradas[chave].setAttribute("aria-invalid", "true");
  }
  /* ------------------------------------------------------------------------
     5. Validação e navegação
     ------------------------------------------------------------------------ */

  function apenasDigitos(texto) {
    return String(texto).replace(/\D/g, "");
  }

  function secaoAtual() {
    return document.querySelector('[data-etapa="' + etapas[atual] + '"]');
  }

  function validar(posicao, marcar) {
    var indice = typeof posicao === "number" ? posicao : atual;
    var secao = etapas[indice];

    if (secao === "pais" && !respostas.paisIso) {
      return "Escolha o país onde você mora.";
    }
    if (secao === "situacao" && !respostas.situacao) {
      return "Escolha a sua situação de documentação.";
    }
    if (secao === "trabalho" && !respostas.trabalho) {
      return "Escolha uma das opções sobre trabalho.";
    }
    if (secao === "tempo" && !respostas.tempo) {
      return "Escolha há quanto tempo você dirige.";
    }
    if (secao === "acidente" && !respostas.acidente) {
      return "Escolha uma das opções sobre acidente.";
    }
    if (secao === "cnh" && !respostas.cnh) {
      return "Escolha se você já tem CNH de algum país.";
    }
    if (secao === "negado" && !respostas.negado) {
      return "Escolha se você já teve um pedido negado.";
    }
    if (secao === "prazo" && !respostas.prazo) {
      return "Escolha em quanto tempo você precisa do documento.";
    }
    if (secao === "categoria" && !respostas.categoria) {
      return "Escolha a categoria que você quer habilitar.";
    }
    if (secao === "contato") {
      var nome = respostas.nome.trim();
      var telefone = apenasDigitos(respostas.telefone);
      var primeiro = "";
      var problemas = {
        nome: nome.length < 5 || nome.indexOf(" ") < 0,
        telefone: telefone.length < 9
      };

      if (problemas.nome && marcar) {
        mostrarErro("nome", "Escreva o nome completo.");
        primeiro = "nome";
      }
      if (problemas.telefone && marcar) {
        mostrarErro("telefone", "Informe um número válido com DDI.");
        primeiro = primeiro || "telefone";
      }
      if (primeiro) {
        entradas[primeiro].focus();
      }
      if (problemas.nome || problemas.telefone) {
        return "Confira os campos destacados.";
      }
    }
    return "";
  }

  function avancar() {
    var proximo = voltarParaRevisao ? etapas.length - 1 : atual + 1;
    voltarParaRevisao = false;
    irPara(proximo);
  }

  function rolarAoTopo() {
    var raiz = document.documentElement;
    var anterior = raiz.style.scrollBehavior;

    raiz.style.scrollBehavior = "auto";
    window.scrollTo(0, 0);

    window.requestAnimationFrame(function () {
      raiz.style.scrollBehavior = anterior;
    });
  }

  function irPara(posicao) {
    window.clearTimeout(atrasoReacao);
    atrasoReacao = 0;
    limparReacao();
    atual = Math.min(Math.max(posicao, 0), etapas.length - 1);
    limparAviso();

    if (etapas[atual] === "revisao") {
      montarResumo();
    }
    render();
    rolarAoTopo();
  }

  function render() {
    var secoes = document.querySelectorAll(".etapa");
    var secao = etapas[atual];
    var blocoAtual = secaoAtual();

    Array.prototype.forEach.call(secoes, function (bloco) {
      bloco.hidden = bloco.getAttribute("data-etapa") !== secao;
      bloco.removeAttribute("data-entrando");
    });

    var texto = blocoAtual.getAttribute("data-pergunta") || "Seu pedido";
    var titulo = texto;

    if (secao === "transparencia") {
      titulo = "Como trabalhamos";
    } else if (secao === "taxa") {
      titulo = "Como funciona o pagamento";
    }

    pergunta.textContent = titulo;
    passoAtual.textContent = String(atual + 1);

    Array.prototype.forEach.call(pontos.children, function (ponto, indice) {
      ponto.setAttribute("data-atual", indice === atual ? "true" : "false");
      ponto.setAttribute("data-feito", indice < atual ? "true" : "false");
    });

    progressoPreenchimento.style.width = (((atual + 1) / etapas.length) * 100) + "%";
    progressoRotulo.textContent = "Etapa " + (atual + 1) + " de " + etapas.length +
      " · " + (NOMES_ETAPA[secao] || "");
    progressoEtapa.hidden = secao === "transparencia";
    blocoEntregas.hidden = secao !== "depoimentos";

    voltar.hidden = atual === 0;

    if (secao === "transparencia") {
      continuar.textContent = "ENTENDI, CONTINUAR";
    } else if (secao === "taxa") {
      continuar.textContent = "ENTENDI";
    } else {
      continuar.textContent = "CONTINUAR";
    }

    anuncio.textContent = "Passo " + (atual + 1) + " de " + etapas.length + ": " + titulo;

    if (secao === "pais") {
      busca.focus();
    } else {
      pergunta.focus();
    }

    /* reinicia a entrada da etapa, sempre em transform + opacity */
    void blocoAtual.offsetWidth;
    blocoAtual.setAttribute("data-entrando", "true");
    window.setTimeout(function () {
      blocoAtual.removeAttribute("data-entrando");
    }, 260);
  }

  /* ------------------------------------------------------------------------
     6. Revisão
     ------------------------------------------------------------------------ */

  function posicaoDe(secao) {
    var posicao = etapas.indexOf(secao);
    return posicao < 0 ? 0 : posicao;
  }

  function linhaResumo(rotulo, valor, secao) {
    var caixa = document.createElement("div");
    caixa.className = "resumo__linha";

    var termo = document.createElement("dt");
    termo.textContent = rotulo;

    var definicao = document.createElement("dd");
    var texto = document.createElement("span");
    texto.textContent = valor;

    var editar = document.createElement("button");
    editar.type = "button";
    editar.className = "editar";
    editar.textContent = "editar";
    editar.setAttribute("aria-label", "Editar " + rotulo.toLowerCase());
    editar.addEventListener("click", function () {
      voltarParaRevisao = true;
      irPara(posicaoDe(secao));
    });

    definicao.appendChild(texto);
    definicao.appendChild(editar);
    caixa.appendChild(termo);
    caixa.appendChild(definicao);
    resumo.appendChild(caixa);
  }

  function montarResumo() {
    var produto = produtoAtual();
    resumo.textContent = "";

    resumoImg.src = produto.img;
    resumoImg.alt = produto.alt;
    resumoProduto.textContent = produto.nome;

    linhaResumo("País onde mora", respostas.pais || "—", "pais");
    linhaResumo("Documentação", respostas.situacao || "—", "situacao");
    linhaResumo("Trabalho no país onde mora", respostas.trabalho || "—", "trabalho");

    if (familiaAtual() === "A") {
      linhaResumo("Tempo de direção", respostas.tempo || "—", "tempo");
      linhaResumo("Acidente de trânsito", respostas.acidente || "—", "acidente");
      linhaResumo("CNH de outro país", respostas.cnh || "—", "cnh");
    } else {
      linhaResumo("Pedido negado antes", respostas.negado || "—", "negado");
    }

    linhaResumo("Prazo", respostas.prazo || "—", "prazo");

    if (familiaAtual() === "A") {
      linhaResumo("Categoria", respostas.categoria || "—", "categoria");
    }

    linhaResumo("Nome", respostas.nome.trim() || "—", "contato");
    linhaResumo("WhatsApp ou telefone", respostas.telefone.trim() || "—", "contato");
  }

  /* ------------------------------------------------------------------------
     7. Verificação de parceiros
     ------------------------------------------------------------------------ */

  var verificacao = document.getElementById("verificacao");
  var blocoCarregando = document.getElementById("carregando");
  var carregandoTexto = document.getElementById("carregando-texto");
  var resultado = document.getElementById("resultado");
  var resultadoNota = document.getElementById("resultado-nota");
  var parceiros = document.getElementById("parceiros");
  var progresso = document.getElementById("progresso");
  var reserva = document.getElementById("reserva");
  var reservaTexto = document.getElementById("reserva-texto");
  var reservaTempo = document.getElementById("reserva-tempo");
  var depoimento = document.getElementById("depoimento");
  var provaSocial = document.getElementById("prova-social");
  var giroTexto = 0;
  var relogioReserva = 0;
  var reservaSobrando = 0;
  var PEDIDOS_SEMANA = 2 + Math.floor(Math.random() * 4);

  /* Sorteio estável: o mesmo país sempre devolve os mesmos parceiros */
  function semente(texto) {
    var total = 7;

    for (var i = 0; i < texto.length; i += 1) {
      total = (total * 31 + texto.charCodeAt(i)) % 9973;
    }
    return total;
  }

  function geradorNumerico(inicio) {
    var estado = (inicio % 2147483646) + 1;

    return function () {
      estado = (estado * 16807) % 2147483647;
      return (estado - 1) / 2147483646;
    };
  }

  function mascarar(texto) {
    var partes = String(texto).split(" ");
    var visivel = partes[0];

    if (partes[1]) {
      visivel += " " + partes[1].charAt(0);
    }

    var restante = (partes[1] ? partes[1].slice(1) : "") +
      (partes.length > 2 ? " " + partes.slice(2).join(" ") : "");

    return {
      visivel: visivel,
      difuso: restante.replace(/[^\s]/g, "•")
    };
  }

  function montarProva() {
    var item = DEPOIMENTOS[respostas.paisIso] || DEPOIMENTOS.geral;

    depoimento.textContent = "\u201C" + item[2] + " " + item[3] + "\u201D \u2014 " +
      item[0] + ", " + item[1];
    provaSocial.textContent = PEDIDOS_SEMANA +
      " pessoas do seu país pediram isso nos últimos 7 dias";
  }

  function doisDigitos(valor) {
    return String(valor).padStart(2, "0");
  }

  function pintarReserva() {
    reservaTempo.textContent =
      doisDigitos(Math.floor(reservaSobrando / 60)) + ":" + doisDigitos(reservaSobrando % 60);
  }

  function iniciarReserva() {
    window.clearInterval(relogioReserva);
    reservaSobrando = 15 * 60;
    reservaTexto.textContent = "Seu atendimento fica reservado por 15 minutos";
    reservaTempo.hidden = false;
    pintarReserva();

    relogioReserva = window.setInterval(function () {
      reservaSobrando -= 1;

      if (reservaSobrando <= 0) {
        window.clearInterval(relogioReserva);
        reservaTexto.textContent = "Reserva expirada";
        reservaTempo.textContent = "00:00";
        return;
      }

      pintarReserva();
    }, 1000);
  }

  function montarParceiros() {
    var familia = familiaAtual();
    var tipos = TIPOS_PARCEIRO[familia];
    var nomes = NOMES_PARCEIRO[familia];
    var base = semente(respostas.paisIso + familia);
    var sorteio = geradorNumerico(base + 31);
    var ddd = respostas.ddd || "+";
    var usados = {};

    parceiros.textContent = "";

    for (var i = 0; i < 2; i += 1) {
      var indice = (base + i * 5) % nomes.length;

      if (usados[indice]) {
        indice = (indice + 1) % nomes.length;
      }
      usados[indice] = true;

      var nome = tipos[(base + i * 3) % tipos.length] + " " + nomes[indice];
      var digitos = "";

      for (var d = 0; d < 7; d += 1) {
        digitos += String(Math.floor(sorteio() * 10));
      }

      var completo = ddd + " " + digitos.slice(0, 2) + " " +
        digitos.slice(2, 5) + " " + digitos.slice(5);
      var partesNome = mascarar(nome);

      var item = document.createElement("li");
      item.className = "parceiro";

      var titulo = document.createElement("p");
      titulo.className = "parceiro__nome";
      titulo.setAttribute("aria-label", nome + ", telefone " + completo);
      titulo.textContent = partesNome.visivel + " ";

      var restoNome = document.createElement("span");
      restoNome.className = "difuso";
      restoNome.setAttribute("aria-hidden", "true");
      restoNome.textContent = partesNome.difuso;

      var linha = document.createElement("p");
      linha.className = "parceiro__telefone";
      linha.setAttribute("aria-label", "Telefone " + completo);
      linha.textContent = ddd + " " + digitos.slice(0, 2);

      var restoNumero = document.createElement("span");
      restoNumero.className = "difuso";
      restoNumero.setAttribute("aria-hidden", "true");
      restoNumero.textContent = "• ••• •••";

      var botao = document.createElement("a");
      botao.className = "whatsapp";
      botao.href = "pagamento.html";
      botao.setAttribute("aria-label", "Garantir a minha vaga no WhatsApp com " + nome);
      botao.innerHTML =
        '<svg class="whatsapp__icone" viewBox="0 0 24 24" aria-hidden="true" focusable="false">' +
        '<path d="M12 2.6a9.3 9.3 0 0 0-8 14.1L2.6 21.4l4.8-1.3A9.3 9.3 0 1 0 12 2.6Z" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round"/>' +
        '<path d="M8.7 7.6h1.5l.9 2.2-1.1.8a6.3 6.3 0 0 0 3.4 3.4l.8-1.1 2.2.9v1.5c0 .8-.7 1.5-1.6 1.4A8.4 8.4 0 0 1 7.3 9.2c-.1-.9.6-1.6 1.4-1.6Z" fill="currentColor"/>' +
        "</svg>" +
        "<span>GARANTIR MINHA VAGA</span>";

      botao.addEventListener("click", function () {
        salvar();
      });

      titulo.appendChild(restoNome);
      linha.appendChild(restoNumero);
      item.appendChild(titulo);
      item.appendChild(linha);
      item.appendChild(botao);
      parceiros.appendChild(item);
    }

    pergunta.focus();
  }

  function mostrarResultado() {
    window.clearInterval(giroTexto);
    verificando = false;
    blocoCarregando.hidden = true;
    resultado.hidden = false;
    pergunta.textContent = TITULO_RESULTADO[familiaAtual()];
    anuncio.textContent = pergunta.textContent;
    resultadoNota.textContent = respostas.pais
      ? "Parceiros em " + respostas.pais + ". O contato completo é liberado quando o atendimento começa."
      : "O contato completo é liberado quando o atendimento começa.";
    montarProva();
    iniciarReserva();
    montarParceiros();
    rolarAoTopo();
  }

  function iniciarVerificacao() {
    var textos = TEXTO_CARREGANDO[familiaAtual()];
    var indice = 0;

    verificando = true;
    salvar();
    form.hidden = true;
    pontos.hidden = true;
    progressoEtapa.hidden = true;
    blocoEntregas.hidden = true;
    verificacao.hidden = false;
    resultado.hidden = true;
    blocoCarregando.hidden = false;
    parceiros.textContent = "";
    progresso.removeAttribute("data-ativo");

    window.requestAnimationFrame(function () {
      window.requestAnimationFrame(function () {
        progresso.setAttribute("data-ativo", "true");
      });
    });

    pergunta.textContent = familiaAtual() === "A"
      ? "Procurando escolas com vaga"
      : "Procurando escritórios com vaga";
    carregandoTexto.textContent = textos[0];
    anuncio.textContent = textos[0];
    rolarAoTopo();

    giroTexto = window.setInterval(function () {
      indice = (indice + 1) % textos.length;
      carregandoTexto.textContent = textos[indice];
    }, GIRO_TEXTO);

    window.setTimeout(mostrarResultado, CINCO_SEGUNDOS);
  }

  /* ------------------------------------------------------------------------
     8. Eventos e inicialização
     ------------------------------------------------------------------------ */

  form.addEventListener("submit", function (evento) {
    evento.preventDefault();

    if (verificando) {
      return;
    }

    window.clearTimeout(atrasoReacao);
    atrasoReacao = 0;
    limparReacao();

    if (etapas[atual] === "revisao") {
      iniciarVerificacao();
      return;
    }

    var impedimento = validar(atual, true);

    if (impedimento) {
      mostrarAviso(impedimento);
      return;
    }

    avancar();
  });

  voltar.addEventListener("click", function () {
    voltarParaRevisao = false;
    irPara(atual - 1);
  });

  busca.addEventListener("input", function () {
    montarPaises(busca.value);
  });

  avaliacaoEnviar.addEventListener("click", function () {
    var texto = avaliacaoTexto.value.trim();

    if (!texto) {
      erroAvaliacao.textContent = "Escreva uma linha antes de enviar.";
      erroAvaliacao.hidden = false;
      avaliacaoTexto.focus();
      return;
    }

    try {
      window.localStorage.setItem(CHAVE_AVALIACAO, JSON.stringify({
        produto: respostas.produto,
        nota: notaAvaliacao,
        texto: texto,
        em: new Date().toISOString()
      }));
    } catch (erro) {
      /* sem armazenamento a mensagem ainda aparece nesta sessão */
    }

    erroAvaliacao.hidden = true;
    avaliacao.hidden = true;
    avaliacaoFeito.hidden = false;
  });

  avaliacaoTexto.addEventListener("input", function () {
    erroAvaliacao.hidden = true;
  });

  entradas.telefone.addEventListener("input", function () {
    entradas.telefone.value = entradas.telefone.value.replace(/[^\d+\s-]/g, "");
    respostas.telefone = entradas.telefone.value;
  });

  Object.keys(entradas).forEach(function (chave) {
    entradas[chave].addEventListener("input", function () {
      respostas[chave] = entradas[chave].value;
      limparErro(chave);
      limparAviso();
      salvar();
    });
  });

  function limparRespostas() {
    ["paisIso", "pais", "ddd", "situacao", "trabalho", "tempo", "acidente", "cnh", "negado", "prazo", "categoria", "nome", "telefone"].forEach(function (chave) {
      respostas[chave] = "";
    });
  }

  function iniciar() {
    var daUrl = parametro("produto");
    var anterior = respostas.produto;
    var guardado = textoLido(CHAVE_PRODUTO);
    var produto = PRODUTOS[daUrl] ? daUrl : guardado;
    var produtoNovo = !!PRODUTOS[daUrl] && anterior !== daUrl;

    if (produtoNovo) {
      limparRespostas();
    }

    if (PRODUTOS[produto]) {
      respostas.produto = produto;
    } else {
      respostas.produto = "";
    }

    respostas.familia = respostas.produto
      ? PRODUTOS[respostas.produto].familia
      : (textoLido(CHAVE_FAMILIA) === "A" ? "A" : "B");

    if (!respostas.produto) {
      respostas.produto = PRIMEIRO_DA_FAMILIA[respostas.familia];
    }

    construirEtapas();
    montarComentarios();
    montarEntregas();
    iniciarAvaliacao();
    montarPaises("");
    montarOpcoes(opcoesSituacao, SITUACOES, "situacao", "situacao");
    montarOpcoes(opcoesTrabalho, TRABALHOS, "trabalho", "trabalho");
    montarOpcoes(opcoesTempo, TEMPOS, "tempo", "tempo");
    montarOpcoes(opcoesAcidente, ACIDENTES, "acidente", "acidente");
    montarOpcoes(opcoesCnh, CNHS, "cnh", "cnh");
    montarOpcoes(opcoesNegado, NEGADOS, "negado", "negado");
    montarOpcoes(opcoesPrazo, PRAZOS, "prazo", "prazo");
    montarOpcoes(opcoesCategoria, CATEGORIAS, "categoria", "categoria");

    Object.keys(entradas).forEach(function (chave) {
      entradas[chave].value = respostas[chave];
    });
    atualizarTelefone();

    var retomar = 0;

    if (!produtoNovo) {
      retomar = 1;

      while (retomar < etapas.length - 1 && !validar(retomar, false)) {
        retomar += 1;
      }
    }

    irPara(retomar);
    salvar();
  }

  if ("scrollRestoration" in window.history) {
    window.history.scrollRestoration = "manual";
  }

  restaurar();
  iniciar();
})();

