import { spawn } from "node:child_process";
import { mkdtempSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { setTimeout as sleep } from "node:timers/promises";

const CHROME = "C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe";
const RAIZ = "file:///C:/Users/Acer/Documents/eurodocs/";
const PORTA = 9453;
const perfil = mkdtempSync(join(tmpdir(), "val-"));

const chrome = spawn(CHROME, [
  "--headless=new",
  "--disable-gpu",
  "--hide-scrollbars",
  "--no-first-run",
  "--remote-debugging-port=" + PORTA,
  "--user-data-dir=" + perfil,
  "about:blank"
]);

async function alvo() {
  for (let i = 0; i < 80; i += 1) {
    try {
      const r = await fetch(`http://127.0.0.1:${PORTA}/json/list`);
      const lista = await r.json();
      const pagina = lista.find((t) => t.type === "page");
      if (pagina) return pagina;
    } catch {
      /* subindo */
    }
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
  if (msg.id && pendentes.has(msg.id)) {
    pendentes.get(msg.id)(msg);
    pendentes.delete(msg.id);
    return;
  }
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

async function navegar(url) {
  await enviar("Page.navigate", { url });
  await sleep(1000);
}

async function tela(nome) {
  const r = await enviar("Page.captureScreenshot", { format: "png", captureBeyondViewport: false });
  writeFileSync(join("C:\\Users\\Acer\\Documents\\eurodocs", nome), Buffer.from(r.result.data, "base64"));
}
await enviar("Page.enable");
await enviar("Runtime.enable");
await enviar("Log.enable");
await enviar("Emulation.setDeviceMetricsOverride", { width: 390, height: 844, deviceScaleFactor: 1, mobile: true });

await navegar(RAIZ + "index.html");
await sleep(1600);

const landing = await avaliar(`(() => {
  const h1 = document.querySelector('h1');
  const estilo = getComputedStyle(h1);
  const barra = document.querySelector('.barra-vagas p').textContent.replace(/\\s+/g, ' ').trim();
  const logo = document.querySelector('.cabecalho img');
  const rodapeLogo = document.querySelector('.rodape__marca img');
  return {
    h1: h1.textContent,
    h1Fonte: estilo.fontSize,
    h1Peso: estilo.fontWeight,
    h1Transform: estilo.textTransform,
    h1Linhas: Math.round(h1.getBoundingClientRect().height / parseFloat(estilo.lineHeight)),
    barra,
    barraFonte: getComputedStyle(document.querySelector('.barra-vagas')).fontSize,
    barraPeso: getComputedStyle(document.querySelector('.barra-vagas')).fontWeight,
    faixa: document.querySelector('.faixa').textContent,
    faixaFonte: getComputedStyle(document.querySelector('.faixa')).fontSize,
    contador: document.getElementById('contador').textContent,
    contadorFonte: getComputedStyle(document.getElementById('contador')).fontSize,
    menuLinks: [...document.querySelectorAll('.menu__link')].map(a => a.getAttribute('href')),
    logoAltura: Math.round(logo.getBoundingClientRect().height),
    logoLink: logo.closest('a').getAttribute('href'),
    rodapeLogoPaiFundo: getComputedStyle(rodapeLogo.parentElement).backgroundColor,
    rodapeLogoPaiRaio: getComputedStyle(rodapeLogo.parentElement).borderRadius,
    rodapeLogoAltura: Math.round(rodapeLogo.getBoundingClientRect().height),
    copyright: document.querySelector('.rodape__copyright').textContent,
    sobre: document.getElementById('sobre').textContent.slice(0, 40),
    titulo: document.title,
    ogSite: document.querySelector('meta[property="og:site_name"]').content,
    favicon: document.querySelector('link[rel="icon"]').getAttribute('href'),
    transbordo: document.documentElement.scrollWidth - innerWidth,
    corBotao: getComputedStyle(document.querySelector('.cta')).backgroundColor
  };
})()`);

await tela("valida-landing.png");

const ancoragem = await avaliar(`(() => {
  document.querySelector('.menu__link[href="#sobre"]').click();
  return new Promise(ok => setTimeout(() => {
    const alvo = document.getElementById('sobre').getBoundingClientRect().top;
    ok({ topo: Math.round(alvo), rolou: window.scrollY });
  }, 900));
})()`);

async function familia(produto, pais) {
  await navegar(RAIZ + "index.html");
  await avaliar(`document.querySelector('[data-produto="${produto}"]').click()`);
  await sleep(800);
  const urlQuiz = await avaliar("location.href");

  await avaliar(`(() => {
    const b = document.getElementById('busca-pais');
    b.value = ${JSON.stringify(pais)};
    b.dispatchEvent(new Event('input', { bubbles: true }));
    document.querySelector('.pais').click();
  })()`);
  await sleep(450);
  const ddd = await avaliar("document.getElementById('telefone').value");

  await avaliar("document.querySelector('#opcoes-situacao .opcao').click(); document.getElementById('continuar').click()");
  await sleep(300);
  await avaliar("document.querySelector('#opcoes-prazo .opcao').click(); document.getElementById('continuar').click()");
  await sleep(300);

  const temCategoria = await avaliar("!document.querySelector('[data-etapa=\"3\"]').hidden");
  if (temCategoria) {
    await avaliar("document.querySelector('#opcoes-categoria .opcao').click(); document.getElementById('continuar').click()");
    await sleep(300);
  }

  const etapaContato = await avaliar(`({
    passo: document.getElementById('passo-atual').textContent,
    total: document.getElementById('total-passos').textContent,
    telefone: document.getElementById('telefone').value,
    rotuloTelefone: document.querySelector('label[for="telefone"]').textContent,
    temEmail: !!document.getElementById('email'),
    campos: document.querySelectorAll('#quiz .campo').length,
    rotuloBotao: document.getElementById('continuar').textContent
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
  await sleep(450);

  const revisao = await avaliar(`(() => {
    const card = document.querySelector('.resumo-produto');
    const img = document.getElementById('resumo-img');
    const caixa = img.getBoundingClientRect();
    return {
      titulo: document.getElementById('pergunta').textContent,
      botao: document.getElementById('continuar').textContent,
      linhas: document.querySelectorAll('.resumo__linha').length,
      editar: document.querySelectorAll('.editar').length,
      proporcao: (caixa.width / caixa.height).toFixed(2),
      imagemLargura: Math.round(caixa.width),
      cardLargura: Math.round(card.getBoundingClientRect().width),
      cardBorda: getComputedStyle(card).borderTopWidth,
      temBotaoPagamento: !!document.getElementById('pagamento'),
      transbordo: document.documentElement.scrollWidth - innerWidth
    };
  })()`);

  await tela(produto + "-revisao.png");

  await avaliar("document.getElementById('continuar').click()");
  await sleep(700);

  const carregando = await avaliar(`({
    texto: document.getElementById('carregando-texto').textContent,
    animando: getComputedStyle(document.querySelector('.progresso-fino'), '::after').animationName,
    url: location.href
  })`);

  const inicio = Date.now();
  await sleep(5100);
  const esperou = Date.now() - inicio + 700;

  const resultado = await avaliar(`(() => {
    const cards = [...document.querySelectorAll('.parceiro')];
    return {
      titulo: document.getElementById('pergunta').textContent,
      total: cards.length,
      nomes: cards.map(c => c.querySelector('.parceiro__nome').textContent),
      telefones: cards.map(c => c.querySelector('.parceiro__telefone').textContent),
      aria: cards.map(c => c.querySelector('.parceiro__nome').getAttribute('aria-label')),
      botoes: cards.map(c => c.querySelector('.whatsapp').textContent.trim()),
      hrefs: cards.map(c => c.querySelector('.whatsapp').getAttribute('href')),
      resultadoVisivel: !document.getElementById('resultado').hidden,
      formVisivel: !document.getElementById('quiz').hidden,
      fundoBotao: getComputedStyle(document.querySelector('.whatsapp')).backgroundColor,
      alturaBotao: Math.round(document.querySelector('.whatsapp').getBoundingClientRect().height),
      blur: getComputedStyle(document.querySelector('.difuso')).filter,
      transbordo: document.documentElement.scrollWidth - innerWidth
    };
  })()`);

  await tela(produto + "-resultado.png");

  await avaliar("document.querySelector('.whatsapp').click()");
  await sleep(1300);

  const pagamento = await avaliar(`(() => {
    const valores = ['v-nome', 'v-iban', 'v-swift', 'v-banco', 'v-montante', 'v-referencia'].map(id => {
      const el = document.getElementById(id);
      return el ? el.textContent.trim() : 'FALTA';
    });
    const banco = document.querySelector('.banco__linha');
    const copiar = document.querySelector('.copiar');
    const img = document.querySelector('.comprovativo-banco');
    return {
      url: location.href,
      titulo: document.querySelector('h1').textContent,
      tituloFonte: getComputedStyle(document.querySelector('h1')).fontSize,
      tituloPeso: getComputedStyle(document.querySelector('h1')).fontWeight,
      paragrafoFonte: getComputedStyle(document.querySelector('.explicacao')).fontSize,
      colunas: getComputedStyle(banco).gridTemplateColumns,
      valores,
      copiarAltura: copiar ? Math.round(copiar.getBoundingClientRect().height) : 0,
      copiarAria: copiar ? copiar.getAttribute('aria-label') : '',
      imagemRaio: img ? getComputedStyle(img).borderRadius : '',
      imagemLargura: img ? Math.round(img.getBoundingClientRect().width) : 0,
      paginaLargura: Math.round(document.querySelector('.pagina').getBoundingClientRect().width),
      desativado: document.getElementById('confirmar').disabled,
      temWhats: !!document.querySelector('.whatsapp'),
      transbordo: document.documentElement.scrollWidth - innerWidth
    };
  })()`);

  await avaliar("document.querySelectorAll('.copiar')[0].click()");
  await sleep(250);
  const rotuloCopiado = await avaliar("document.querySelectorAll('.copiar')[0].textContent");
  await sleep(2100);
  const rotuloVoltou = await avaliar("document.querySelectorAll('.copiar')[0].textContent");

  await avaliar(`(() => {
    const b64 = 'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8BQDwAEhQGAhKmMIQAAAABJRU5ErkJggg==';
    const bin = atob(b64);
    const bytes = new Uint8Array(bin.length);
    for (let i = 0; i < bin.length; i += 1) bytes[i] = bin.charCodeAt(i);
    const arquivo = new File([bytes], 'comprovante.png', { type: 'image/png' });
    const dt = new DataTransfer();
    dt.items.add(arquivo);
    const campo = document.getElementById('comprovante');
    campo.files = dt.files;
    campo.dispatchEvent(new Event('change', { bubbles: true }));
  })()`);
  await sleep(450);

  const envio = await avaliar(`({
    previa: !document.getElementById('previa').hidden,
    imagem: document.getElementById('previa-img').src.slice(0, 5),
    botaoAtivo: !document.getElementById('confirmar').disabled
  })`);

  await avaliar("document.getElementById('confirmar').click()");
  await sleep(1600);

  const final = await avaliar(`({
    url: location.href,
    tituloVisivel: !document.getElementById('verificacao-final').hidden,
    pagamentoOculto: document.getElementById('pagamento').hidden,
    titulo: document.querySelector('#verificacao-final h1').textContent,
    sub: document.querySelector('#verificacao-final .explicacao').textContent,
    giro: getComputedStyle(document.querySelector('.giro')).animationName,
    pontos: document.querySelectorAll('.pontos-finais i').length,
    temWhats: !!document.querySelector('.whatsapp')
  })`);

  await tela(produto + "-final.png");

  return { urlQuiz, ddd, temCategoria, etapaContato, revisao, carregando, esperou, resultado, pagamento, rotuloCopiado, rotuloVoltou, envio, final };
}

const A = await familia("carta-europeia", "Portugal");
const B = await familia("cidadania", "França");

await enviar("Emulation.setDeviceMetricsOverride", { width: 1280, height: 900, deviceScaleFactor: 1, mobile: false });
await navegar(RAIZ + "index.html");
await tela("valida-desktop.png");

writeFileSync(
  join("C:\\Users\\Acer\\Documents\\eurodocs", "tmp_valida_out.json"),
  JSON.stringify({ landing, ancoragem, A, B, logs }, null, 2),
  "utf8"
);

ws.close();
chrome.kill();

