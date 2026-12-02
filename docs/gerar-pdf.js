#!/usr/bin/env node
// Gera docs/plano-projeto-integrador-ii.pdf a partir da fonte editável docs/plano-projeto-integrador-ii.md.
//
//   cd docs && npm install && npm run pdf
//
// Converte o Markdown em HTML (marked), desenha os diagramas Mermaid e imprime em PDF com o Chrome/Edge sem interface.
// Variável opcional CHROME: caminho do navegador (o script procura Chrome e Edge nos lugares padrão).

const fs = require("node:fs");
const path = require("node:path");
const { execFileSync } = require("node:child_process");
const { pathToFileURL } = require("node:url");
const { marked } = require("marked");

const PASTA = __dirname;
const FONTE = path.join(PASTA, "plano-projeto-integrador-ii.md");
const SAIDA = path.join(PASTA, "plano-projeto-integrador-ii.pdf");
const HTML = path.join(PASTA, ".plano-projeto-integrador-ii.html");

const navegador = () => {
    const candidatos = [
        process.env.CHROME,
        "C:/Program Files/Google/Chrome/Application/chrome.exe",
        "C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe",
        "/usr/bin/google-chrome",
        "/usr/bin/chromium-browser",
        "/usr/bin/chromium",
        "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome"
    ].filter(Boolean);
    const achado = candidatos.find((caminho) => fs.existsSync(caminho));
    if (!achado) throw new Error("Chrome ou Edge não encontrado. Defina a variável CHROME com o caminho do navegador.");
    return achado;
};

const markdown = fs.readFileSync(FONTE, "utf8").replace(/^---[\s\S]*?---\s*/, "");

// Blocos ```mermaid viram <pre class="mermaid"> para o Mermaid desenhar.
const renderer = new marked.Renderer();
const codigoPadrao = renderer.code.bind(renderer);
renderer.code = (token) => {
    if (token.lang === "mermaid") return `<pre class="mermaid">${token.text.replace(/</g, "&lt;")}</pre>`;
    return codigoPadrao(token);
};
const corpo = marked.parse(markdown, { renderer, gfm: true });

const html = `<!DOCTYPE html>
<html lang="pt-BR"><head><meta charset="utf-8">
<title>Plano de execução e evidências — Projeto Integrador II</title>
<style>
  @page { size: A4; margin: 18mm 16mm 18mm 16mm; }
  body { font-family: "Segoe UI", Arial, sans-serif; font-size: 10.5pt; line-height: 1.45; color: #1f2937; }
  h1 { font-size: 22pt; color: #1f3349; margin: 0 0 6pt; }
  h2 { font-size: 15pt; color: #1f3349; border-bottom: 2px solid #1f3349; padding-bottom: 3pt; margin-top: 18pt; break-after: avoid; }
  h3 { font-size: 12pt; color: #1f3349; margin-top: 12pt; break-after: avoid; }
  table { border-collapse: collapse; width: 100%; margin: 6pt 0 10pt; font-size: 9pt; break-inside: auto; }
  tr { break-inside: avoid; }
  th { background: #1f3349; color: #fff; text-align: left; }
  th, td { border: 1px solid #cbd5e1; padding: 4pt 6pt; vertical-align: top; }
  tr:nth-child(even) td { background: #f1f5f9; }
  code { font-family: Consolas, monospace; font-size: 8.8pt; background: #eef2f7; padding: 0 2pt; border-radius: 2pt; }
  pre { background: #f1f5f9; padding: 8pt; border-radius: 4pt; font-size: 8.5pt; white-space: pre-wrap; break-inside: avoid; }
  pre code { background: none; padding: 0; }
  pre.mermaid { background: #fff; text-align: center; }
  pre.mermaid svg { max-height: 150mm; max-width: 100%; height: auto; }
  img { max-width: 82%; display: block; margin: 6pt auto; break-inside: avoid; }
  a { color: #1d4ed8; text-decoration: none; }
  hr { border: none; break-after: page; margin: 0; }
  .capa { min-height: 240mm; display: flex; flex-direction: column; justify-content: center; }
  .capa h1 { font-size: 28pt; }
  .capa h2 { border: none; font-size: 16pt; margin-top: 4pt; }
  .capa h3 { font-size: 13pt; color: #475569; font-weight: normal; margin-bottom: 18pt; }
  .capa table th { display: none; }
  .capa td:first-child { width: 28%; }
</style></head>
<body>${corpo}
<script type="module">
  import mermaid from "https://cdn.jsdelivr.net/npm/mermaid@11/dist/mermaid.esm.min.mjs";
  mermaid.initialize({ startOnLoad: false, theme: "neutral", flowchart: { htmlLabels: true }, securityLevel: "loose" });
  // Um diagrama por vez, com id fixo: o id automático (baseado no horário) pode se repetir e quebrar o desenho.
  let indice = 0;
  for (const bloco of document.querySelectorAll("pre.mermaid")) {
    const { svg } = await mermaid.render("diagrama-" + indice++, bloco.textContent);
    bloco.innerHTML = svg;
  }
  document.body.dataset.pronto = "sim";
</script>
</body></html>`;

fs.writeFileSync(HTML, html);
execFileSync(
    navegador(),
    [
        "--headless=new",
        "--disable-gpu",
        "--no-pdf-header-footer",
        "--run-all-compositor-stages-before-draw",
        "--virtual-time-budget=30000",
        `--print-to-pdf=${SAIDA}`,
        pathToFileURL(HTML).href
    ],
    { stdio: "ignore" }
);
if (!process.env.MANTER_HTML) fs.rmSync(HTML);
const tamanho = fs.statSync(SAIDA).size;
if (tamanho < 50000) throw new Error(`PDF gerado parece incompleto (${tamanho} bytes)`);
console.log(`PDF gerado: ${SAIDA} (${Math.round(tamanho / 1024)} KB)`);
