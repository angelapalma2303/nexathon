// Genera los PDF FICTICIOS de las pruebas de viabilidad (etapa 1) y su manifiesto de hashes.
//   demo/pdf/poc/factura-ficticia.pdf           PDF digital con texto
//   demo/pdf/poc/factura-ficticia-alterada.pdf  Misma factura con UN dígito cambiado (peso neto)
//   demo/pdf/poc/escaneado-ficticio.pdf         PDF solo con imagen (simula un escaneo, sin texto)
//   data/poc-manifest.json                      SHA-256 esperados (para PV-03 y PV-07)
// Todos los documentos son ficticios, llevan marca de agua y no imitan formatos oficiales.
// Uso: npm run gen:poc   (requiere pdf-lib y, para la imagen, Playwright/Chromium del entorno)
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { createRequire } from 'node:module';
import { PDFDocument, StandardFonts, rgb, degrees } from 'pdf-lib';

const root = path.resolve(path.dirname(new URL(import.meta.url).pathname), '..');
const outDir = path.join(root, 'demo', 'pdf', 'poc');
fs.mkdirSync(outDir, { recursive: true });

const FIXED_DATE = new Date('2026-12-15T00:00:00Z'); // fechas fijas => hashes reproducibles
const WATERMARK = 'DOCUMENTO FICTICIO — DEMOSTRACIÓN';

function setMeta(doc, title) {
  doc.setTitle(title);
  doc.setAuthor('Pasaporte Exportador IA (datos ficticios)');
  doc.setProducer('Pasaporte Exportador IA — tools/generate-poc-pdfs.mjs');
  doc.setCreator('Pasaporte Exportador IA');
  doc.setCreationDate(FIXED_DATE);
  doc.setModificationDate(FIXED_DATE);
}

function watermark(page, font) {
  const { width, height } = page.getSize();
  page.drawText(WATERMARK, {
    x: 70, y: height / 2 - 120, size: 30, font, rotate: degrees(35),
    color: rgb(0.85, 0.3, 0.2), opacity: 0.18,
  });
  page.drawText(WATERMARK + ' · Sin valor legal ni comercial', {
    x: 40, y: 24, size: 8, font, color: rgb(0.6, 0.2, 0.1),
  });
}

async function invoice({ netWeight }) {
  const doc = await PDFDocument.create();
  setMeta(doc, 'Factura comercial ficticia FF-0001');
  const page = doc.addPage([595, 842]); // A4
  const font = await doc.embedFont(StandardFonts.Helvetica);
  const bold = await doc.embedFont(StandardFonts.HelveticaBold);
  let y = 790;
  const line = (label, value, opts = {}) => {
    page.drawText(label, { x: 50, y, size: 10, font: bold });
    page.drawText(value, { x: 210, y, size: 10, font });
    y -= opts.gap || 18;
  };
  page.drawText('FACTURA COMERCIAL (FICTICIA) N.º FF-0001', { x: 50, y, size: 15, font: bold, color: rgb(0.05, 0.3, 0.2) });
  y -= 30;
  line('Exportador:', 'Selva Viva Agroexport S.R.L. (empresa ficticia del caso ADEX)');
  line('Dirección:', 'Tarapoto, San Martín, Perú');
  line('Importador:', 'Importador ficticio de demostración — Seúl, Corea del Sur', { gap: 26 });
  line('Fecha de emisión:', '2026-12-10');
  line('Producto:', 'Pulpa congelada de camu camu (Myrciaria dubia)');
  line('Presentación:', '120 cajas de 10 kg, conservación a -18 °C');
  line('Lote:', 'SV-CC-2026-014');
  line('Peso neto:', `${netWeight} kg`);
  line('Peso bruto:', '1 290,00 kg');
  line('País de origen:', 'Perú');
  line('País de destino:', 'Corea del Sur');
  line('Incoterm:', 'FCA Lima (ficticio)');
  line('Valor total:', 'USD 6 600,00 (valor ficticio)', { gap: 30 });
  page.drawText('Documento generado para pruebas técnicas de Pasaporte Exportador IA.', { x: 50, y, size: 9, font });
  watermark(page, bold);
  return doc.save({ useObjectStreams: false });
}

async function scannedPdf() {
  // Renderiza un documento ficticio como imagen PNG con Chromium y lo inserta sin capa de texto.
  const require = createRequire(import.meta.url);
  let chromium;
  try {
    ({ chromium } = require('playwright'));
  } catch {
    throw new Error('Playwright no disponible: no se puede generar el PDF escaneado.');
  }
  const html = `<!doctype html><meta charset="utf-8"><body style="margin:0;font:18px Arial;background:#f4f1ea">
    <div style="padding:40px;width:720px;height:960px;position:relative;filter:contrast(.9)">
      <h2 style="color:#1d4d3a">PACKING LIST (FICTICIO) N.º PL-0001</h2>
      <p>Exportador: Selva Viva Agroexport S.R.L. (ficticia)</p>
      <p>Producto: Pulpa congelada de camu camu</p><p>Lote: SV-CC-2026-014</p>
      <p>Bultos: 120 cajas · Peso neto: 1 200,00 kg · Peso bruto: 1 290,00 kg</p>
      <p style="position:absolute;top:420px;left:60px;transform:rotate(-30deg);font-size:34px;color:rgba(200,60,40,.3)">${WATERMARK}</p>
      <p style="position:absolute;bottom:30px;font-size:13px;color:#933">Imagen sin capa de texto: simula un documento escaneado.</p>
    </div></body>`;
  const browser = await chromium.launch();
  const page = await browser.newPage({ viewport: { width: 800, height: 1040 } });
  await page.setContent(html);
  const png = await page.screenshot({ type: 'png' });
  await browser.close();

  const doc = await PDFDocument.create();
  setMeta(doc, 'Packing list ficticio escaneado PL-0001');
  const img = await doc.embedPng(png);
  const p = doc.addPage([595, 842]);
  const w = 595;
  const h = Math.min(842, w * (img.height / img.width)); // ajusta al ancho de la página A4
  p.drawImage(img, { x: 0, y: 842 - h, width: w, height: h });
  return { bytes: await doc.save({ useObjectStreams: false }), png };
}

const sha256 = (buf) => crypto.createHash('sha256').update(buf).digest('hex');
const files = {};

const original = await invoice({ netWeight: '1 200,00' });
const altered = await invoice({ netWeight: '1 260,00' }); // un solo dígito distinto
fs.writeFileSync(path.join(outDir, 'factura-ficticia.pdf'), original);
fs.writeFileSync(path.join(outDir, 'factura-ficticia-alterada.pdf'), altered);
files['factura-ficticia.pdf'] = { sha256: sha256(original), descripcion: 'Factura ficticia digital (original)', tieneTexto: true };
files['factura-ficticia-alterada.pdf'] = { sha256: sha256(altered), descripcion: 'Copia alterada: peso neto 1 200,00 → 1 260,00 kg', tieneTexto: true };

const scanned = await scannedPdf();
fs.writeFileSync(path.join(outDir, 'escaneado-ficticio.pdf'), scanned.bytes);
files['escaneado-ficticio.pdf'] = { sha256: sha256(scanned.bytes), descripcion: 'Packing list ficticio solo con imagen (simula escaneo)', tieneTexto: false };

const manifest = {
  aviso: 'Documentos FICTICIOS para pruebas de viabilidad. Hashes SHA-256 calculados con Node.js al generarlos.',
  generado: FIXED_DATE.toISOString().slice(0, 10),
  ruta: 'demo/pdf/poc/',
  archivos: files,
};
fs.mkdirSync(path.join(root, 'data'), { recursive: true });
fs.writeFileSync(path.join(root, 'data', 'poc-manifest.json'), JSON.stringify(manifest, null, 2) + '\n');
for (const [f, v] of Object.entries(files)) console.log(v.sha256, f);
