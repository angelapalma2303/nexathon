// Pruebas de M7: extracción local por reglas, normalización y motor de auditoría (escenarios A y B).
import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { extraerCampos } from '../../js/domain/extraccion.js';
import { auditar, normalizarPeso, normalizarLote, normalizarFecha, normalizarPais, estadosDesdeAuditoria } from '../../js/domain/auditoria.js';

const man = JSON.parse(fs.readFileSync('data/demo/documentos.json', 'utf8'));
// Simula el texto que produce pdf.js: título + pares "Etiqueta: valor" + pie con marca de agua.
const texto = (d) => `TÍTULO ${d.archivo} ${Object.entries(d.campos).map(([k, v]) => `${k}: ${v}`).join(' ')} Documento generado para la demostración. DOCUMENTO FICTICIO — DEMOSTRACIÓN`;
const docsDe = (esc) => man.escenarios[esc].documentos.map((d) => ({ tipo: d.tipo, nombre: d.archivo, ...extraerCampos(texto(d)) }));

test('normalización de pesos en varios formatos', () => {
  assert.equal(normalizarPeso('1 200,00 kg'), 1200);
  assert.equal(normalizarPeso('1,200.00 kg'), 1200);
  assert.equal(normalizarPeso('1.200,50 kg'), 1200.5);
  assert.equal(normalizarPeso('1,2 t'), 1200);
  assert.equal(normalizarPeso('1200'), 1200);
  assert.equal(Math.round(normalizarPeso('2645.55 lb')), 1200);
  assert.equal(normalizarPeso(null), null);
});

test('normalización de lote, fecha y país', () => {
  assert.equal(normalizarLote(' sv-cc-2026-014 '), 'SV-CC-2026-014');
  assert.equal(normalizarFecha('02/12/2026'), '2026-12-02');
  assert.equal(normalizarFecha('2026-12-12'), '2026-12-12');
  assert.equal(normalizarPais('Corea del Sur'), 'KR');
  assert.equal(normalizarPais('Perú'), 'PE');
});

test('extracción local recupera los campos con evidencia', () => {
  const d = man.escenarios.A.documentos[0];
  const r = extraerCampos(texto(d));
  assert.equal(r.campos.lote.valor, 'SV-CC-2026-014');
  assert.equal(r.campos.pesoNeto.valor, '1 200,00 kg');
  assert.equal(r.campos.codigoArancelario.valor, '0810.90.90.00');
  assert.equal(r.campos.fechaEmbarque.valor, '2026-12-12');
  assert.match(r.campos.lote.evidencia, /^Lote: SV-CC-2026-014/);
  assert.equal(r.campos.paisDestino.valor, 'Corea del Sur');
  assert.ok(!/FICTICIO/.test(r.campos.paisDestino.valor));
  assert.equal(r.campos.importador.valor, d.campos.Importador);
});

test('extracción no inventa campos ausentes', () => {
  const r = extraerCampos('Factura sin datos estructurados');
  assert.equal(r.encontrados, 0);
  assert.equal(r.campos.lote.valor, null);
});

test('escenario A: detecta todas las inconsistencias sembradas del caso', () => {
  const { hallazgos, resumen } = auditar({ documentos: docsDe('A'), mercado: 'KR' });
  const campos = hallazgos.map((h) => `${h.campo}|${h.documento}`);
  const tiene = (re) => campos.some((c) => re.test(c));
  assert.ok(tiene(/^Lote\|Packing list/), 'lote');
  assert.ok(tiene(/^Peso neto \(kg\)\|Packing list/), 'peso neto');
  assert.ok(tiene(/^Peso bruto \(kg\)\|Packing list/), 'peso bruto');
  assert.ok(tiene(/^Producto \(estado\)\|Certificado/), 'producto fresco vs congelado');
  assert.ok(tiene(/^Subpartida vs\. producto\|Factura/), 'clasificación fruta fresca');
  assert.ok(tiene(/^Vigencia\|Certificado/), 'certificado vencido');
  assert.ok(tiene(/^Presencia\|Certificado \/ prueba de origen/), 'prueba de origen ausente');
  assert.ok(tiene(/^Análisis de residuos/), 'LMR insuficiente');
  assert.ok(resumen.criticos >= 5);
  const lote = hallazgos.find((h) => h.campo === 'Lote');
  assert.equal(lote.valor, 'SV-CC-2026-041');
  assert.equal(lote.referencia, 'SV-CC-2026-014');
  assert.ok(lote.evidencia && lote.consecuencia && lote.accion);
  const est = estadosDesdeAuditoria({ documentos: docsDe('A'), hallazgos });
  assert.equal(est.factura_comercial, 'inconsistencia');
  assert.equal(est.prueba_origen, 'pendiente');
  assert.equal(est.lmr, 'pendiente');
  assert.equal(est.clasificacion, 'inconsistencia');
});

test('escenario B: sin inconsistencias ni requisitos documentales pendientes', () => {
  const { hallazgos, resumen } = auditar({ documentos: docsDe('B'), mercado: 'KR' });
  assert.deepEqual(hallazgos, []);
  assert.equal(resumen.criticos, 0);
  const est = estadosDesdeAuditoria({ documentos: docsDe('B'), hallazgos });
  assert.equal(est.factura_comercial, 'acreditado');
  assert.equal(est.prueba_origen, 'acreditado');
  // Lo regulatorio sigue requiriendo verificación aunque los documentos sean consistentes
  assert.equal(est.certificado_sanitario, 'verificacion_especializada');
  assert.equal(est.lmr, 'verificacion_especializada');
  assert.equal(est.clasificacion, 'verificacion_especializada');
});

test('versiones: el escenario B referencia las huellas del escenario A', () => {
  const a = Object.fromEntries(man.escenarios.A.documentos.map((d) => [d.tipo, d.sha256]));
  const fac = man.escenarios.B.documentos.find((d) => d.tipo === 'factura_comercial');
  assert.equal(fac.version, 2);
  assert.equal(fac.prevSha256, a.factura_comercial);
  const co = man.escenarios.B.documentos.find((d) => d.tipo === 'prueba_origen');
  assert.equal(co.version, 1);
  assert.equal(co.prevSha256, null);
});

test('documento ilegible genera advertencia de revisión manual', () => {
  const docs = docsDe('B');
  docs[0] = { ...docs[0], ilegible: true };
  const { hallazgos } = auditar({ documentos: docs, mercado: 'KR' });
  assert.ok(hallazgos.some((h) => h.tipo === 'advertencia'));
});
