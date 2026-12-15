// Pruebas de M12: consolidación del diagnóstico preembarque.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { consolidar } from '../../js/domain/diagnostico.js';
import { normalizarDemo } from '../../js/state/store.js';

const demo = normalizarDemo(JSON.parse(fs.readFileSync('data/demo/selva-viva.json', 'utf8')));
const acuerdos = JSON.parse(fs.readFileSync('data/regulatorio/acuerdos.json', 'utf8'));
const x0 = () => structuredClone(demo.expedientes.find((e) => e.id === 'PEI-2026-SV-0001'));

test('escenario A: bloqueado, con acciones y sin la palabra "autorizado"', () => {
  const d = consolidar(x0(), { acuerdo: acuerdos.KR });
  assert.equal(d.estado.clave, 'bloqueado');
  assert.ok(d.acciones.length >= 5);
  assert.equal(d.acciones[0].nivel, 'critico');
  assert.equal(d.beneficio.general, 30);
  assert.equal(d.beneficio.estimado, true);
  assert.doesNotMatch(JSON.stringify(d), /autorizad[oa] para exportar|exportación autorizada/i);
  assert.match(d.aviso, /No es una autorización/);
});

test('hallazgos críticos abiertos aparecen como inconsistencias y bloquean', () => {
  const x = x0();
  x.requisitos.forEach((r) => (r.estado = 'acreditado'));
  x.hallazgos = [{ id: 'H-01', gravedad: 'critica', estado: 'abierto', campo: 'Lote', documento: 'Packing list', accion: 'Corregir el lote' }];
  const d = consolidar(x);
  assert.equal(d.estado.clave, 'bloqueado');
  assert.equal(d.inconsistenciasCriticas.length, 1);
  assert.equal(d.acciones[0].texto, 'Corregir el lote');
});

test('todo acreditado y sin hallazgos → "sin inconsistencias dentro del alcance"', () => {
  const x = x0();
  x.requisitos.forEach((r) => (r.estado = 'acreditado'));
  x.hallazgos = [];
  x.finanzas = { exposicionEvitable: 1 };
  const d = consolidar(x);
  assert.equal(d.estado.clave, 'sin_inconsistencias');
  assert.match(d.estado.texto, /dentro del alcance evaluado/);
});

test('estado blockchain: sin red, parcial y completo', () => {
  const x = x0();
  x.documentos = [{ tipo: 'factura_comercial', sha256: 'aa'.repeat(32), vigente: true }, { tipo: 'packing_list', sha256: 'bb'.repeat(32), vigente: true }];
  assert.equal(consolidar(x, { enRed: { disponible: false, motivo: 'Contrato no desplegado' } }).blockchain.nivel, 'sin_red');
  assert.equal(consolidar(x, { enRed: { disponible: true, evidencias: [{ docHash: '0x' + 'aa'.repeat(32) }] } }).blockchain.nivel, 'parcial');
  assert.equal(consolidar(x, { enRed: { disponible: true, evidencias: [{ docHash: '0x' + 'aa'.repeat(32) }, { docHash: '0x' + 'bb'.repeat(32) }] } }).blockchain.nivel, 'completo');
});
