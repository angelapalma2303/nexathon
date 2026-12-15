// Genera los documentos FICTICIOS de la auditoría documental (etapa 4, D-022):
//   demo/pdf/escenario-a/  expediente con errores (reproduce el caso oficial ADEX)
//   demo/pdf/escenario-b/  expediente subsanado (nuevas versiones)
//   data/demo/documentos.json  manifiesto: SHA-256, versiones y campos esperados (para pruebas)
// Ningún documento imita formatos, sellos ni logotipos de SENASA, DIGESA, SUNAT u otra entidad.
// Uso: npm run gen:docs
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { PDFDocument, StandardFonts, rgb, degrees } from 'pdf-lib';

const root = path.resolve(path.dirname(new URL(import.meta.url).pathname), '..');
const FECHA_FIJA = new Date('2026-12-15T00:00:00Z');
const MARCA = 'DOCUMENTO FICTICIO — DEMOSTRACIÓN';

const BASE = {
  exportador: 'Selva Viva Agroexport S.R.L. (empresa ficticia del caso ADEX)',
  direccion: 'Tarapoto, San Martín, Perú',
  importador: 'Importador ficticio de demostración — Seúl, Corea del Sur',
  origen: 'Perú',
  destino: 'Corea del Sur',
};

// Definición de documentos por escenario. Los errores del escenario A están marcados con // ERROR.
const ESCENARIOS = {
  A: {
    carpeta: 'escenario-a',
    titulo: 'Escenario A — operación con errores',
    docs: [
      { tipo: 'factura_comercial', archivo: 'factura-FF-0001.pdf', titulo: 'FACTURA COMERCIAL (FICTICIA)', campos: [
        ['N.º de documento', 'FF-0001'], ['Fecha de emisión', '2026-12-10'], ['Fecha de embarque', '2026-12-12'],
        ['Exportador', BASE.exportador], ['Importador', BASE.importador],
        ['Producto', 'Pulpa congelada de camu camu (Myrciaria dubia)'],
        ['Subpartida arancelaria', '0810.90.90.00'], // ERROR: fruta fresca
        ['Lote', 'SV-CC-2026-014'], ['Cantidad', '120 cajas de 10 kg'],
        ['Peso neto', '1 200,00 kg'], ['Peso bruto', '1 290,00 kg'],
        ['País de origen', BASE.origen], ['País de destino', BASE.destino],
        ['Incoterm', 'FCA Lima'], ['Valor total', 'USD 6 600,00 (valor ficticio)'],
      ] },
      { tipo: 'packing_list', archivo: 'packing-list-PL-0001.pdf', titulo: 'PACKING LIST (FICTICIO)', campos: [
        ['N.º de documento', 'PL-0001'], ['Referencia factura', 'FF-0001'], ['Fecha de emisión', '2026-12-10'],
        ['Exportador', BASE.exportador], ['Importador', BASE.importador],
        ['Producto', 'Pulpa congelada de camu camu (Myrciaria dubia)'],
        ['Subpartida arancelaria', '0810.90.90.00'], // ERROR
        ['Lote', 'SV-CC-2026-041'], // ERROR: dígitos invertidos
        ['Cantidad', '120 cajas de 10 kg'],
        ['Peso neto', '1 260,00 kg'], // ERROR: difiere de la factura
        ['Peso bruto', '1 350,00 kg'], // ERROR
        ['País de origen', BASE.origen], ['País de destino', BASE.destino],
      ] },
      { tipo: 'certificado_sanitario', archivo: 'certificado-fitosanitario-CF-0001.pdf', titulo: 'CERTIFICADO FITOSANITARIO — MODELO FICTICIO (no emitido por ninguna autoridad)', campos: [
        ['N.º de documento', 'CF-0001'], ['Fecha de emisión', '2026-11-02'],
        ['Válido hasta', '2026-12-02'], // ERROR: vencido antes del embarque
        ['Exportador', BASE.exportador], ['Importador', BASE.importador],
        ['Producto', 'Camu camu fresco'], // ERROR: producto distinto
        ['Lote', 'SV-CC-2026-014'], ['Peso neto', '1 200,00 kg'],
        ['País de origen', BASE.origen], ['País de destino', BASE.destino],
      ] },
      { tipo: 'informe_laboratorio', archivo: 'informe-laboratorio-LAB-0001.pdf', titulo: 'INFORME DE LABORATORIO (FICTICIO)', campos: [
        ['N.º de documento', 'LAB-0001'], ['Fecha de emisión', '2026-11-20'],
        ['Exportador', BASE.exportador], ['Producto', 'Pulpa congelada de camu camu (Myrciaria dubia)'],
        ['Lote', 'SV-CC-2026-014'],
        ['Análisis realizados', 'Microbiológico (recuento de aerobios, mohos y levaduras)'], // ERROR: sin residuos de plaguicidas
        ['Resultado', 'Conforme a los límites microbiológicos del cliente (valores ficticios)'],
      ] },
      // ERROR: no existe Certificado de Origen del ALC Perú–Corea
    ],
  },
  B: {
    carpeta: 'escenario-b',
    titulo: 'Escenario B — expediente subsanado',
    docs: [
      { tipo: 'factura_comercial', archivo: 'factura-FF-0001-v2.pdf', titulo: 'FACTURA COMERCIAL (FICTICIA) — VERSIÓN 2', campos: [
        ['N.º de documento', 'FF-0001'], ['Versión', '2 (corrige subpartida)'], ['Fecha de emisión', '2026-12-14'], ['Fecha de embarque', '2026-12-18'],
        ['Exportador', BASE.exportador], ['Importador', BASE.importador],
        ['Producto', 'Pulpa congelada de camu camu (Myrciaria dubia)'],
        ['Subpartida arancelaria', '0811.90.92.00'],
        ['Lote', 'SV-CC-2026-014'], ['Cantidad', '120 cajas de 10 kg'],
        ['Peso neto', '1 200,00 kg'], ['Peso bruto', '1 290,00 kg'],
        ['País de origen', BASE.origen], ['País de destino', BASE.destino],
        ['Incoterm', 'FCA Lima'], ['Valor total', 'USD 6 600,00 (valor ficticio)'],
      ] },
      { tipo: 'packing_list', archivo: 'packing-list-PL-0001-v2.pdf', titulo: 'PACKING LIST (FICTICIO) — VERSIÓN 2', campos: [
        ['N.º de documento', 'PL-0001'], ['Versión', '2 (corrige lote, pesos y subpartida)'], ['Referencia factura', 'FF-0001'], ['Fecha de emisión', '2026-12-14'],
        ['Exportador', BASE.exportador], ['Importador', BASE.importador],
        ['Producto', 'Pulpa congelada de camu camu (Myrciaria dubia)'],
        ['Subpartida arancelaria', '0811.90.92.00'],
        ['Lote', 'SV-CC-2026-014'], ['Cantidad', '120 cajas de 10 kg'],
        ['Peso neto', '1 200,00 kg'], ['Peso bruto', '1 290,00 kg'],
        ['País de origen', BASE.origen], ['País de destino', BASE.destino],
      ] },
      { tipo: 'certificado_sanitario', archivo: 'certificado-fitosanitario-CF-0002.pdf', titulo: 'CERTIFICADO FITOSANITARIO — MODELO FICTICIO (no emitido por ninguna autoridad)', campos: [
        ['N.º de documento', 'CF-0002'], ['Reemplaza a', 'CF-0001'], ['Fecha de emisión', '2026-12-14'], ['Válido hasta', '2027-01-13'],
        ['Exportador', BASE.exportador], ['Importador', BASE.importador],
        ['Producto', 'Pulpa congelada de camu camu (Myrciaria dubia)'],
        ['Lote', 'SV-CC-2026-014'], ['Peso neto', '1 200,00 kg'],
        ['País de origen', BASE.origen], ['País de destino', BASE.destino],
      ] },
      { tipo: 'informe_laboratorio', archivo: 'informe-laboratorio-LAB-0002.pdf', titulo: 'INFORME DE LABORATORIO (FICTICIO)', campos: [
        ['N.º de documento', 'LAB-0002'], ['Fecha de emisión', '2026-12-11'],
        ['Exportador', BASE.exportador], ['Producto', 'Pulpa congelada de camu camu (Myrciaria dubia)'],
        ['Lote', 'SV-CC-2026-014'],
        ['Análisis realizados', 'Microbiológico; análisis multirresiduo de plaguicidas'],
        ['Resultado', 'Residuos de plaguicidas: no detectados por encima del límite de cuantificación del método (valores ficticios). Comparar con el LMR de destino por sustancia activa.'],
      ] },
      { tipo: 'prueba_origen', archivo: 'certificado-origen-CO-0001.pdf', titulo: 'CERTIFICADO DE ORIGEN — ALC PERÚ–COREA (MODELO FICTICIO; no reproduce el formato oficial del Anexo 4-B)', campos: [
        ['N.º de documento', 'CO-0001'], ['Referencia factura', 'FF-0001'], ['Fecha de emisión', '2026-12-14'], ['Válido hasta', '2027-12-14'],
        ['Exportador', BASE.exportador], ['Importador', BASE.importador],
        ['Producto', 'Pulpa congelada de camu camu (Myrciaria dubia)'],
        ['Subpartida arancelaria', '0811.90.92.00'], ['Lote', 'SV-CC-2026-014'], ['Peso neto', '1 200,00 kg'],
        ['País de origen', BASE.origen], ['País de destino', BASE.destino],
        ['Firmado por', 'Exportador (art. 4.1 del ALC Perú–Corea) — firma ficticia'],
      ] },
    ],
  },
};

async function documento({ titulo, campos }) {
  const doc = await PDFDocument.create();
  doc.setTitle(titulo);
  doc.setAuthor('Pasaporte Exportador IA (datos ficticios)');
  doc.setProducer('Pasaporte Exportador IA — tools/generate-demo-docs.mjs');
  doc.setCreator('Pasaporte Exportador IA');
  doc.setCreationDate(FECHA_FIJA);
  doc.setModificationDate(FECHA_FIJA);
  const page = doc.addPage([595, 842]);
  const font = await doc.embedFont(StandardFonts.Helvetica);
  const bold = await doc.embedFont(StandardFonts.HelveticaBold);
  let y = 790;
  const lineas = (texto, max) => {
    const out = []; let cur = '';
    for (const w of texto.split(' ')) { if ((cur + ' ' + w).trim().length > max) { out.push(cur.trim()); cur = w; } else cur += ' ' + w; }
    if (cur.trim()) out.push(cur.trim());
    return out;
  };
  for (const l of lineas(titulo, 60)) { page.drawText(l, { x: 50, y, size: 13, font: bold, color: rgb(0.05, 0.3, 0.2) }); y -= 18; }
  y -= 12;
  for (const [k, v] of campos) {
    page.drawText(`${k}:`, { x: 50, y, size: 10, font: bold });
    const ls = lineas(String(v), 62);
    for (const [i, l] of ls.entries()) { page.drawText(l, { x: 200, y: y - i * 13, size: 10, font }); }
    y -= 13 * ls.length + 6;
  }
  y -= 14;
  page.drawText('Documento generado para la demostración de Pasaporte Exportador IA. Sin valor legal ni comercial.', { x: 50, y, size: 8.5, font });
  page.drawText(MARCA, { x: 70, y: 300, size: 30, font: bold, rotate: degrees(35), color: rgb(0.85, 0.3, 0.2), opacity: 0.16 });
  page.drawText(`${MARCA} · Sin valor legal ni comercial`, { x: 40, y: 24, size: 8, font: bold, color: rgb(0.6, 0.2, 0.1) });
  return doc.save({ useObjectStreams: false });
}

const sha256 = (b) => crypto.createHash('sha256').update(b).digest('hex');
const manifiesto = {
  aviso: 'Documentos FICTICIOS de demostración (D-022). Hashes SHA-256 calculados al generarlos; "campos" es la referencia para pruebas automáticas, no la salida de la IA.',
  generado: FECHA_FIJA.toISOString().slice(0, 10),
  expediente: 'PEI-2026-SV-0001',
  escenarios: {},
};
const previo = {};
for (const [clave, esc] of Object.entries(ESCENARIOS)) {
  const dir = path.join(root, 'demo', 'pdf', esc.carpeta);
  fs.mkdirSync(dir, { recursive: true });
  manifiesto.escenarios[clave] = { titulo: esc.titulo, ruta: `demo/pdf/${esc.carpeta}/`, documentos: [] };
  for (const d of esc.docs) {
    const bytes = await documento(d);
    fs.writeFileSync(path.join(dir, d.archivo), bytes);
    const h = sha256(bytes);
    manifiesto.escenarios[clave].documentos.push({ tipo: d.tipo, archivo: d.archivo, sha256: h, version: previo[d.tipo] ? 2 : 1, prevSha256: previo[d.tipo] || null, campos: Object.fromEntries(d.campos) });
    previo[d.tipo] = previo[d.tipo] || h;
    console.log(clave, h.slice(0, 12), d.archivo);
  }
}
fs.writeFileSync(path.join(root, 'data', 'demo', 'documentos.json'), JSON.stringify(manifiesto, null, 2) + '\n');
