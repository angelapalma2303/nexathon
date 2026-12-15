// Pruebas de viabilidad de la etapa 1 (PV-01, PV-02, PV-03, PV-07 preparación, PV-09).
// Todo el texto proveniente de documentos se inserta con textContent (dato no confiable).
import { sha256Hex, shortHash } from '../js/core/hash.js';
import { NETWORKS } from '../js/core/networks.js';
import { probeRpc } from '../js/core/rpc.js';
import { qrSvg } from '../js/core/qr.js';

const $ = (s) => document.querySelector(s);
const el = (tag, props = {}, text) => {
  const n = Object.assign(document.createElement(tag), props);
  if (text !== undefined) n.textContent = text;
  return n;
};
const PDF_DIR = '../demo/pdf/poc/';
let manifest = null;

// ---------- Estado de conexión ----------
function updateNet() {
  $('#net-status').textContent = navigator.onLine ? 'En línea' : 'Sin conexión';
}
addEventListener('online', updateNet);
addEventListener('offline', updateNet);
updateNet();

// ---------- PV-01 ----------
const pv01 = $('#pv01-list');
const check = (ok, text) => pv01.append(el('li', {}, `${ok ? '✅' : '❌'} ${text}`));
check(true, 'Módulos ES (import) cargados desde Pages');
check(typeof globalThis.qrcode === 'function', 'Librería local vendor/qrcode cargada');
check(!!globalThis.crypto?.subtle, 'Web Crypto API disponible');
try {
  const res = await fetch('../data/poc-manifest.json', { cache: 'no-store' });
  manifest = await res.json();
  check(res.ok, `JSON de datos servido (${Object.keys(manifest.archivos).length} documentos de prueba)`);
} catch (e) {
  check(false, `No se pudo leer data/poc-manifest.json: ${e.message}`);
}
import('../js/core/pdf.js').then(
  () => check(true, 'pdf.js (vendor/pdfjs, .mjs) cargado'),
  (e) => check(false, `pdf.js no cargó: ${e.message}`),
);

// ---------- PV-03 ----------
function matchManifest(hash) {
  if (!manifest) return null;
  return Object.entries(manifest.archivos).find(([, v]) => v.sha256 === hash) || null;
}

$('#pv03-run').addEventListener('click', async () => {
  const table = $('#pv03-table');
  const tbody = table.querySelector('tbody');
  tbody.replaceChildren();
  table.hidden = false;
  for (const [file, info] of Object.entries(manifest?.archivos || {})) {
    const tr = el('tr');
    tr.append(el('td', {}, file));
    try {
      const buf = await (await fetch(PDF_DIR + file, { cache: 'no-store' })).arrayBuffer();
      const h = await sha256Hex(buf);
      tr.append(el('td', { className: 'mono', title: h }, shortHash(h, 10)));
      const ok = h === info.sha256;
      tr.append(el('td', { className: ok ? 'ok' : 'bad' }, ok ? 'Coincide con el manifiesto' : 'NO coincide'));
    } catch (e) {
      tr.append(el('td', {}, '—'), el('td', { className: 'bad' }, `Error: ${e.message}`));
    }
    tbody.append(tr);
  }
});

$('#pv03-file').addEventListener('change', async (ev) => {
  const out = $('#pv03-file-result');
  const f = ev.target.files[0];
  if (!f) return;
  out.textContent = 'Calculando…';
  const h = await sha256Hex(f);
  const m = matchManifest(h);
  out.className = 'result ' + (m ? (m[0].includes('alterada') ? 'warn' : 'ok') : 'bad');
  out.textContent = m
    ? `SHA-256 ${shortHash(h, 10)} → coincide con «${m[0]}» (${m[1].descripcion}).`
    : `SHA-256 ${shortHash(h, 10)} → no coincide con ningún documento del manifiesto de prueba.`;
});

// ---------- PV-02 ----------
async function readPdf(buf, label) {
  const box = $('#pv02-out');
  box.hidden = false;
  $('#pv02-summary').textContent = `Leyendo ${label}…`;
  $('#pv02-text').textContent = '';
  try {
    const { extractPdfText } = await import('../js/core/pdf.js');
    const r = await extractPdfText(buf);
    const s = $('#pv02-summary');
    if (r.probablyScanned) {
      s.className = 'result warn';
      s.textContent = `⚠️ ${label}: ${r.numPages} página(s), ${r.totalChars} caracteres de texto. Posible documento escaneado: requiere revisión manual o lectura visual por IA.`;
    } else {
      s.className = 'result ok';
      s.textContent = `✅ ${label}: ${r.numPages} página(s), ${r.totalChars} caracteres de texto extraídos.`;
    }
    $('#pv02-text').textContent = r.text.slice(0, 2000) || '(sin texto)';
  } catch (e) {
    $('#pv02-summary').className = 'result bad';
    $('#pv02-summary').textContent = `❌ No se pudo leer el PDF: ${e.message}`;
  }
}
document.querySelectorAll('[data-pdf]').forEach((b) =>
  b.addEventListener('click', async () => {
    const buf = await (await fetch(PDF_DIR + b.dataset.pdf)).arrayBuffer();
    readPdf(buf, b.dataset.pdf);
  }),
);
$('#pv02-file').addEventListener('change', async (ev) => {
  const f = ev.target.files[0];
  if (f) readPdf(await f.arrayBuffer(), f.name);
});

// ---------- PV-09 ----------
$('#pv09-run').addEventListener('click', async () => {
  const table = $('#pv09-table');
  const tbody = table.querySelector('tbody');
  tbody.replaceChildren();
  table.hidden = false;
  const jobs = [];
  for (const net of Object.values(NETWORKS).filter((n) => !n.local)) {
    for (const url of net.rpcs) {
      const tr = el('tr');
      tr.append(el('td', {}, net.name), el('td', { className: 'mono' }, new URL(url).host), el('td', {}, 'Probando…'), el('td'), el('td'));
      tbody.append(tr);
      jobs.push(
        probeRpc(url, net.chainId).then((r) => {
          tr.children[2].className = r.ok ? 'ok' : 'bad';
          tr.children[2].textContent = r.ok ? 'Responde' : `Falla: ${r.error}`;
          tr.children[3].textContent = r.blockNumber ? r.blockNumber.toLocaleString('es-PE') : '—';
          tr.children[4].textContent = `${r.ms} ms`;
        }),
      );
    }
  }
  await Promise.all(jobs);
});

// ---------- PV-07 (preparación) ----------
const here = location.href.split('#')[0];
$('#pv07-qr').innerHTML = qrSvg(here, { alt: 'QR de la página de validación' }); // SVG generado localmente desde la URL actual
$('#pv07-url').textContent = here;
