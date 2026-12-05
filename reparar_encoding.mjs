import { readFileSync, writeFileSync } from "node:fs";

const pares = new Map(
  Object.entries({
    "€": 0x80, "‚": 0x82, "ƒ": 0x83, "„": 0x84, "…": 0x85, "†": 0x86,
    "‡": 0x87, "ˆ": 0x88, "‰": 0x89, "Š": 0x8a, "‹": 0x8b, "Œ": 0x8c,
    "Ž": 0x8e, "‘": 0x91, "’": 0x92, "“": 0x93, "”": 0x94, "•": 0x95,
    "–": 0x96, "—": 0x97, "˜": 0x98, "™": 0x99, "š": 0x9a, "›": 0x9b,
    "œ": 0x9c, "ž": 0x9e, "Ÿ": 0x9f
  })
);

function reparar(texto) {
  let saida = "";
  let buffer = [];

  const despejar = () => {
    if (!buffer.length) return;
    try {
      saida += new TextDecoder("utf-8", { fatal: true }).decode(Uint8Array.from(buffer));
    } catch {
      saida += String.fromCharCode(...buffer);
    }
    buffer = [];
  };

  for (const caractere of texto) {
    const ponto = caractere.codePointAt(0);

    if (ponto === 0xc3 || ponto === 0xc2 || ponto === 0xe2) {
      despejar();
      buffer = [ponto];
      continue;
    }

    const byte = pares.has(caractere)
      ? pares.get(caractere)
      : ponto >= 0x80 && ponto <= 0xbf
        ? ponto
        : null;

    if (buffer.length && byte !== null) {
      buffer.push(byte);
      continue;
    }

    despejar();
    saida += caractere;
  }

  despejar();
  return saida;
}

for (const arquivo of ["index.html", "styles.css", "app.js"]) {
  const original = readFileSync(arquivo, "utf8").replace(/^\uFEFF/, "");
  const corrigido = reparar(original);
  writeFileSync(arquivo, corrigido, "utf8");
  const restantes = (corrigido.match(/Ã|Â/g) || []).length;
  console.log(arquivo, "restantes:", restantes, "travessoes:", (corrigido.match(/—/g) || []).length);
}
