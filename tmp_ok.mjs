import { spawn } from "node:child_process";
import { mkdtempSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { setTimeout as sleep } from "node:timers/promises";

const CHROME = "C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe";
const RAIZ = "file:///C:/Users/Acer/Documents/eurodocs/";
const PORTA = 9461;
const perfil = mkdtempSync(join(tmpdir(), "ok-"));

const chrome = spawn(CHROME, ["--headless=new", "--disable-gpu", "--hide-scrollbars", "--no-first-run",
  "--remote-debugging-port=" + PORTA, "--user-data-dir=" + perfil, "about:blank"]);

async function alvo() {
  for (let i = 0; i < 80; i += 1) {
    try {
      const r = await fetch(`http://127.0.0.1:${PORTA}/json/list`);
      const lista = await r.json();
      const pagina = lista.find((t) => t.type === "page");
      if (pagina) return pagina;
    } catch { /* subindo */ }
    await sleep(250);
  }
  throw new Error("sem porta");
}

const pagina = await alvo();
const ws = new WebSocket(pagina.webSocketDebuggerUrl);
await new Promise((ok, falha) => {
  ws.addEventListener("open", ok, { once: true });
  ws.addEventListener("error", falha, { once: true });
});

let proximoId = 1;
const pendentes = new Map();
const logs = [];

ws.addEventListener("message", (evento) => {
  const msg = JSON.parse(evento.data);
  if (msg.id && pendentes.has(msg.id)) { pendentes.get(msg.id)(msg); pendentes.delete(msg.id); return; }
  if (msg.method === "Runtime.consoleAPICalled" && msg.params.type === "error") {
    logs.push("console.error: " + msg.params.args.map((a) => a.value ?? a.description).join(" "));
  }
  if (msg.method === "Runtime.exceptionThrown") {
    logs.push("exception: " + (msg.params.exceptionDetails.exception?.description || msg.params.exceptionDetails.text));
  }
  if (msg.method === "Log.entryAdded" && msg.params.entry.level === "error") {
    logs.push("log: " + msg.params.entry.text + " " + (msg.params.entry.url || ""));
  }
});

function enviar(method, params = {}) {
  const id = proximoId++;
  ws.send(JSON.stringify({ id, method, params }));
  return new Promise((ok) => pendentes.set(id, ok));
}

async function avaliar(expressao) {
  const r = await enviar("Runtime.evaluate", { expression: expressao, returnByValue: true, awaitPromise: true });
  if (r.result?.exceptionDetails) logs.push("eval: " + r.result.exceptionDetails.text);
  return r.result?.result?.value;
}

async function navegar(url) { await enviar("Page.navigate", { url }); await sleep(1100); }

async function tela(nome) {
  const r = await enviar("Page.captureScreenshot", { format: "png", captureBeyondViewport: false });
  writeFileSync(join("C:\\Users\\Acer\\Documents\\eurodocs", nome), Buffer.from(r.result.data, "base64"));
}

/* clica na opção de texto indicado dentro do grupo e lê a reação */
async function responder(grupo, texto) {
  return avaliar(`(() => {
    const grupo = document.getElementById(${JSON.stringify(grupo)});
    const alvo = ${JSON.stringify(texto)}
      ? [...grupo.querySelectorAll('.opcao')].find(b => b.dataset.valor === ${JSON.stringify(texto)})
      : grupo.querySelector('.opcao');
    alvo.click();
    return { reacao: document.getElementById('reacao').textContent, visivel: !document.getElementById('reacao').hidden };
  })()`);
}
await enviar("Page.enable");
await enviar("Runtime.enable");
await enviar("Log.enable");
await enviar("Emulation.setDeviceMetricsOverride", { width: 390, height: 844, deviceScaleFactor: 1, mobile: true });

await navegar(RAIZ + "index.html");
await sleep(1800);

const landing = await avaliar(`(() => {
  const h1 = document.querySelector('h1');
  const estilo = getComputedStyle(h1);
  const logo = document.querySelector('.cabecalho img');
  const marca = document.querySelector('.rodape__marca');
  return {
    h1: h1.textContent,
    h1Fonte: estilo.fontSize,
    h1Peso: estilo.fontWeight,
    h1Linhas: Math.round(h1.getBoundingClientRect().height / parseFloat(estilo.lineHeight)),
    barra: document.querySelector('.barra-vagas p').textContent.replace(/\\s+/g, ' ').trim(),
    contador: document.getElementById('contador').textContent,
    contadorFonte: getComputedStyle(document.getElementById('contador')).fontSize,
    faixa: document.querySelector('.faixa').textContent,
    menu: [...document.querySelectorAll('.menu__link')].map(a => a.textContent + '>' + a.getAttribute('href')),
    menuFonte: getComputedStyle(document.querySelector('.menu__link')).fontSize,
    logoAltura: Math.round(logo.getBoundingClientRect().height),
    logoMax: getComputedStyle(logo).maxWidth,
    logoFit: getComputedStyle(logo).objectFit,
    logoLink: logo.closest('a').getAttribute('href'),
    cabecalhoFundo: getComputedStyle(document.querySelector('.cabecalho')).backgroundColor,
    rodapeLogoAltura: Math.round(document.querySelector('.rodape__marca img').getBoundingClientRect().height),
    rodapeLogoFundo: getComputedStyle(marca).backgroundColor,
    rodapeLogoRaio: getComputedStyle(marca).borderRadius,
    rodapeLogoPad: getComputedStyle(marca).padding,
    copyright: document.querySelector('.rodape__copyright').textContent,
    email: document.querySelector('a[href^="mailto"]').textContent,
    parceiroTitulo: document.querySelector('#parceiro .rodape__titulo').textContent,
    parceiroLink: document.querySelector('#parceiro .rodape__link a').getAttribute('href'),
    titulo: document.title,
    ogSite: document.querySelector('meta[property="og:site_name"]').content,
    favicon: document.querySelector('link[rel="icon"]').getAttribute('href'),
    corBotao: getComputedStyle(document.querySelector('.cta')).backgroundColor,
    transbordo: document.documentElement.scrollWidth - innerWidth
  };
})()`);

await tela("ok-landing.png");

const ancoragem = await avaliar(`(() => {
  document.querySelector('.menu__link[href="#sobre"]').click();
  return new Promise(ok => setTimeout(() => ok({
    topo: Math.round(document.getElementById('sobre').getBoundingClientRect().top),
    rolou: Math.round(window.scrollY)
  }), 900));
})()`);

async function familia(produto, pais, roteiro) {
  await navegar(RAIZ + "index.html");
  await avaliar(`document.querySelector('[data-produto="${produto}"]').click()`);
  await sleep(800);
  const urlQuiz = await avaliar("location.href");

  const etapaZero = await avaliar(`(() => {
    const html = document.querySelector('.aviso-importante');
    return {
      pergunta: document.getElementById('pergunta').textContent,
      comentarios: document.querySelectorAll('.comentario').length,
      primeira: document.querySelector('.comentario__texto').textContent,
      notas: [...document.querySelectorAll('.comentario__nota')].map(n => n.textContent.length),
      estrelas: document.querySelectorAll('.estrela').length,
      enviar: document.getElementById('avaliacao-enviar').textContent,
      avisoTitulo: html.querySelector('.aviso-importante__titulo').textContent,
      avisoFundo: getComputedStyle(html).backgroundColor,
      avisoRaio: getComputedStyle(html).borderRadius,
      avisoPad: getComputedStyle(html).padding,
      progresso: document.getElementById('progresso-rotulo').textContent,
      preenchido: document.querySelector('.progresso-etapa__preenchimento').style.width,
      entregas: (() => {
        const linhas = [...document.querySelectorAll('.entregas__fileira')];
        const primeira = linhas[0] && linhas[0].querySelector('img');
        const caixa = primeira.getBoundingClientRect();
        const repetidas = linhas.map(l => {
          const srcs = [...l.querySelectorAll('img')].slice(0, 8).map(i => i.getAttribute('src'));
          return srcs.some((s, i) => i > 0 && s === srcs[i - 1]) || srcs[0] === srcs[7];
        });
        return {
          linhas: linhas.length,
          fotos: linhas.map(l => l.querySelectorAll('img').length),
          primeiras: linhas.map(l => l.querySelector('img').getAttribute('src')),
          duracoes: linhas.map(l => l.style.animationDuration),
          direcoes: linhas.map(l => getComputedStyle(l).animationDirection),
          largura: Math.round(caixa.width),
          altura: Math.round(caixa.height),
          raio: getComputedStyle(primeira).borderRadius,
          repetidas,
          lazy: [...document.querySelectorAll('.entregas img')].every(i => i.loading === 'lazy')
        };
      })()
    };
  })()`);

  await avaliar("document.getElementById('avaliacao-enviar').click()");
  await sleep(200);
  const erroAvaliacao = await avaliar("document.getElementById('erro-avaliacao').textContent");

  await avaliar(`(() => {
    document.querySelectorAll('.estrela')[3].click();
    const campo = document.getElementById('avaliacao-texto');
    campo.value = 'chegou tudo certo, obrigado';
    campo.dispatchEvent(new Event('input', { bubbles: true }));
    document.getElementById('avaliacao-enviar').click();
  })()`);
  await sleep(300);

  const avaliacaoEnviada = await avaliar(`({
    campoOculto: document.getElementById('avaliacao').hidden,
    feito: document.getElementById('avaliacao-feito').textContent,
    feitoVisivel: !document.getElementById('avaliacao-feito').hidden,
    guardado: localStorage.getItem('eurodocs.avaliacao')
  })`);

  await tela(produto + "-comentarios.png");

  await avaliar("document.getElementById('continuar').click()");
  await sleep(400);

  await avaliar(`(() => {
    const b = document.getElementById('busca-pais');
    b.value = ${JSON.stringify(pais)};
    b.dispatchEvent(new Event('input', { bubbles: true }));
    document.querySelector('.pais').click();
  })()`);
  await sleep(300);
  const passo2 = await avaliar("document.getElementById('passo-atual').textContent");
  const ddd = await avaliar("document.getElementById('telefone').value");

  const reacoes = {};
  for (const [grupo, texto] of roteiro) {
    const r = await responder(grupo, texto);
    reacoes[grupo] = r;
    if (grupo === "situacao") {
      r.confetes = await avaliar("document.querySelectorAll('.confete').length");
    }
    await sleep(1450);
  }

  const confetesDepois = await avaliar("document.querySelectorAll('.confete').length");

  const contato = await avaliar(`({
    passo: document.getElementById('passo-atual').textContent,
    total: document.getElementById('total-passos').textContent,
    telefone: document.getElementById('telefone').value,
    label: document.querySelector('label[for="telefone"]').textContent,
    temEmail: !!document.getElementById('email'),
    campos: document.querySelectorAll('#quiz .campo').length
  })`);

  await avaliar(`(() => {
    const poe = (id, v) => {
      const el = document.getElementById(id);
      el.value = v;
      el.dispatchEvent(new Event('input', { bubbles: true }));
    };
    poe('nome', 'Maria Oliveira');
    poe('telefone', '+${"351"} 912345678');
    document.getElementById('continuar').click();
  })()`);
  await sleep(500);

  const transparencia = await avaliar(`({
    titulo: document.getElementById('pergunta').textContent,
    secao: document.querySelector('.transparencia__titulo').textContent,
    texto: document.querySelector('.transparencia__texto').textContent,
    imagem: document.querySelector('.transparencia__img').naturalWidth,
    raio: getComputedStyle(document.querySelector('.transparencia__img')).borderRadius,
    botao: document.getElementById('continuar').textContent,
    progressoOculto: document.getElementById('progresso-etapa').hidden
  })`);

  await tela(produto + "-transparencia.png");
  await avaliar("document.getElementById('continuar').click()");
  await sleep(500);

  const revisao = await avaliar(`(() => {
    const card = document.querySelector('.resumo-produto');
    const img = document.getElementById('resumo-img');
    const caixa = img.getBoundingClientRect();
    return {
      titulo: document.getElementById('pergunta').textContent,
      botao: document.getElementById('continuar').textContent,
      linhas: [...document.querySelectorAll('.resumo__linha dt')].map(d => d.textContent),
      editar: document.querySelectorAll('.editar').length,
      proporcao: (caixa.width / caixa.height).toFixed(2),
      cardLargura: Math.round(card.getBoundingClientRect().width),
      imagemLargura: Math.round(caixa.width),
      transbordo: document.documentElement.scrollWidth - innerWidth
    };
  })()`);

  await tela(produto + "-revisao.png");

  await avaliar("document.getElementById('continuar').click()");
  await sleep(700);

  const carregando = await avaliar(`({
    texto: document.getElementById('carregando-texto').textContent,
    url: location.href
  })`);

  await sleep(5100);

  const resultado = await avaliar(`(() => {
    const cards = [...document.querySelectorAll('.parceiro')];
    return {
      titulo: document.getElementById('pergunta').textContent,
      total: cards.length,
      nomes: cards.map(c => c.querySelector('.parceiro__nome').textContent),
      telefones: cards.map(c => c.querySelector('.parceiro__telefone').textContent),
      botoes: cards.map(c => c.querySelector('.whatsapp').textContent.trim()),
      hrefs: cards.map(c => c.querySelector('.whatsapp').getAttribute('href')),
      reserva: document.getElementById('reserva-texto').textContent,
      relogio: document.getElementById('reserva-tempo').textContent,
      depoimento: document.getElementById('depoimento').textContent,
      depoimentoFonte: getComputedStyle(document.getElementById('depoimento')).fontSize,
      prova: document.getElementById('prova-social').textContent,
      provaFonte: getComputedStyle(document.getElementById('prova-social')).fontSize,
      verde: getComputedStyle(document.querySelector('.whatsapp')).backgroundColor,
      alturaBotao: Math.round(document.querySelector('.whatsapp').getBoundingClientRect().height),
      transbordo: document.documentElement.scrollWidth - innerWidth
    };
  })()`);

  await tela(produto + "-resultado.png");

  await avaliar("document.querySelector('.whatsapp').click()");
  await sleep(1300);

  const pagamento = await avaliar(`({
    url: location.href,
    valores: ['v-nome', 'v-iban', 'v-swift', 'v-banco', 'v-montante', 'v-referencia'].map(id => document.getElementById(id).textContent.trim()),
    colunas: getComputedStyle(document.querySelector('.banco__linha')).gridTemplateColumns,
    copiarAltura: Math.round(document.querySelector('.copiar').getBoundingClientRect().height),
    desativado: document.getElementById('confirmar').disabled,
    transbordo: document.documentElement.scrollWidth - innerWidth
  })`);

  await avaliar("document.querySelectorAll('.copiar')[0].click()");
  await sleep(250);
  const copiado = await avaliar("document.querySelectorAll('.copiar')[0].textContent");
  await sleep(2100);
  const voltou = await avaliar("document.querySelectorAll('.copiar')[0].textContent");

  await avaliar(`(() => {
    const b64 = 'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8BQDwAEhQGAhKmMIQAAAABJRU5ErkJggg==';
    const bin = atob(b64);
    const bytes = new Uint8Array(bin.length);
    for (let i = 0; i < bin.length; i += 1) bytes[i] = bin.charCodeAt(i);
    const dt = new DataTransfer();
    dt.items.add(new File([bytes], 'c.png', { type: 'image/png' }));
    const campo = document.getElementById('comprovante');
    campo.files = dt.files;
    campo.dispatchEvent(new Event('change', { bubbles: true }));
  })()`);
  await sleep(400);
  const ativo = await avaliar("!document.getElementById('confirmar').disabled");

  await avaliar("document.getElementById('confirmar').click()");
  await sleep(1500);
  const final = await avaliar(`({
    titulo: document.querySelector('#verificacao-final h1').textContent,
    sub: document.querySelector('#verificacao-final .explicacao').textContent,
    giro: getComputedStyle(document.querySelector('.giro')).animationName,
    url: location.href
  })`);

  await tela(produto + "-final.png");

  return { urlQuiz, etapaZero, erroAvaliacao, avaliacaoEnviada, passo2, ddd, reacoes, confetesDepois, contato, transparencia, revisao, carregando, resultado, pagamento, copiado, voltou, ativo, final };
}

const A = await familia("carta-europeia", "Portugal", [
  ["situacao", "Não tenho nenhuma documentação europeia"],
  ["tempo", "Não sei dirigir, mas quero mesmo assim"],
  ["acidente", "Sim, com vítima"],
  ["cnh", "Não"],
  ["prazo", "O quanto antes"],
  ["categoria", "Carro — categoria B"]
]);

const B = await familia("cidadania", "França", [
  ["situacao", "Tenho documentação legal"],
  ["negado", "Sim"],
  ["prazo", "Esta semana"]
]);

await enviar("Emulation.setDeviceMetricsOverride", { width: 1280, height: 900, deviceScaleFactor: 1, mobile: false });
await navegar(RAIZ + "index.html");
const desktop = await avaliar(`({
  logo: Math.round(document.querySelector('.cabecalho img').getBoundingClientRect().height),
  transbordo: document.documentElement.scrollWidth - innerWidth
})`);
await tela("ok-desktop.png");

writeFileSync(join("C:\\Users\\Acer\\Documents\\eurodocs", "tmp_ok_out.json"),
  JSON.stringify({ landing, ancoragem, A, B, desktop, logs }, null, 2), "utf8");

ws.close();
chrome.kill();

