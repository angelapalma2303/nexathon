// Pruebas de M8: resultados de verificación y cadena de hashes local.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { verificarHuella, nuevaEntradaLocal, verificarCadenaLocal } from '../../js/domain/verificacion.js';

const man = JSON.parse(fs.readFileSync('data/demo/documentos.json', 'utf8'));
const A = Object.fromEntries(man.escenarios.A.documentos.map((d) => [d.tipo, d.sha256]));
const B = Object.fromEntries(man.escenarios.B.documentos.map((d) => [d.tipo, d.sha256]));
const poc = JSON.parse(fs.readFileSync('data/poc-manifest.json', 'utf8')).archivos;
const registros = [
  { docHash: '0x' + A.factura_comercial, prevHash: null, version: 1 },
  { docHash: '0x' + B.factura_comercial, prevHash: '0x' + A.factura_comercial, version: 2 },
];

test('los cuatro resultados de verificación', () => {
  assert.equal(verificarHuella(B.factura_comercial, registros).resultado, 'coincide');
  const ant = verificarHuella(A.factura_comercial, registros);
  assert.equal(ant.resultado, 'version_anterior');
  assert.equal(ant.reemplazadaPor.version, 2);
  assert.equal(verificarHuella(poc['factura-ficticia-alterada.pdf'].sha256, registros).resultado, 'no_coincide');
  assert.equal(verificarHuella(B.factura_comercial, []).resultado, 'sin_registro');
});

test('acepta hashes con o sin prefijo y en mayúsculas', () => {
  assert.equal(verificarHuella('0x' + B.factura_comercial.toUpperCase(), registros).resultado, 'coincide');
});

test('cadena de hashes local: íntegra y detecta alteraciones', async () => {
  const c = [];
  c.push(await nuevaEntradaLocal(c, { expedienteId: 'PEI-2026-SV-0001', docHash: A.factura_comercial, version: 1, docType: 1, eventType: 1, fecha: '2026-12-15T10:00:00Z' }));
  c.push(await nuevaEntradaLocal(c, { expedienteId: 'PEI-2026-SV-0001', docHash: B.factura_comercial, prevHash: A.factura_comercial, version: 2, docType: 1, eventType: 2, fecha: '2026-12-15T11:00:00Z' }));
  assert.equal(c[1].prevEntryHash, c[0].entryHash);
  assert.deepEqual(await verificarCadenaLocal(c), { integra: true, primeraAlterada: null });
  const alterada = structuredClone(c);
  alterada[0].version = 9; // manipulación en el almacenamiento local
  assert.deepEqual(await verificarCadenaLocal(alterada), { integra: false, primeraAlterada: 0 });
  assert.equal(verificarHuella(A.factura_comercial, c).resultado, 'version_anterior');
});
