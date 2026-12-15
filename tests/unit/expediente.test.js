// Pruebas de la lógica determinista del expediente (js/domain/expediente.js) y de los datos de demo.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {
  plantillaRequisitos, resumenRequisitos, diagnostico, accionesPrioritarias, documentosPendientes,
  nuevoIdPublico, crearExpediente, validarEmpresa, DIAGNOSTICO,
} from '../../js/domain/expediente.js';
import { normalizarDemo } from '../../js/state/store.js';

const demo = JSON.parse(fs.readFileSync('data/demo/selva-viva.json', 'utf8'));

test('plantilla de Alemania incluye Novel Food y la de Corea no', () => {
  assert.ok(plantillaRequisitos('DE').some((r) => r.id === 'novel_food'));
  assert.ok(!plantillaRequisitos('KR').some((r) => r.id === 'novel_food'));
  assert.throws(() => plantillaRequisitos('XX'));
});

test('plantilla nunca inicia requisitos como acreditados', () => {
  for (const m of ['KR', 'DE']) for (const r of plantillaRequisitos(m)) assert.notEqual(r.estado, 'acreditado');
});

test('resumen y preparación', () => {
  const reqs = [{ estado: 'acreditado' }, { estado: 'no_aplica' }, { estado: 'pendiente' }, { estado: 'inconsistencia' }];
  const r = resumenRequisitos(reqs);
  assert.equal(r.total, 4);
  assert.equal(r.cumplidos, 2);
  assert.equal(r.preparacion, 50);
  assert.throws(() => resumenRequisitos([{ estado: 'aprobado' }]));
});

test('diagnóstico: inconsistencia bloquea; pendiente deja pendiente; nunca "autorizado"', () => {
  assert.equal(diagnostico({ requisitos: [{ estado: 'inconsistencia' }, { estado: 'acreditado' }] }).clave, 'bloqueado');
  assert.equal(diagnostico({ requisitos: [{ estado: 'verificacion_especializada' }] }).clave, 'pendiente');
  assert.equal(diagnostico({ requisitos: [{ estado: 'acreditado' }, { estado: 'no_aplica' }] }).texto, DIAGNOSTICO.sin_inconsistencias);
  assert.equal(diagnostico({ requisitos: [{ estado: 'acreditado' }], hallazgos: [{ gravedad: 'critica', estado: 'abierto' }] }).clave, 'bloqueado');
  assert.equal(diagnostico({ requisitos: [{ estado: 'acreditado' }], hallazgos: [{ gravedad: 'critica', estado: 'subsanado' }] }).clave, 'sin_inconsistencias');
  for (const t of Object.values(DIAGNOSTICO)) assert.doesNotMatch(t, /autoriza/i);
});

test('acciones prioritarias ordenan inconsistencias primero', () => {
  const x = { requisitos: [
    { id: 'a', nombre: 'A', estado: 'pendiente' },
    { id: 'b', nombre: 'B', estado: 'inconsistencia', accion: 'Corregir B' },
    { id: 'c', nombre: 'C', estado: 'acreditado' },
    { id: 'd', nombre: 'D', estado: 'verificacion_especializada' },
  ] };
  const acc = accionesPrioritarias(x);
  assert.deepEqual(acc.map((a) => a.requisito), ['b', 'a', 'd']);
  assert.equal(acc[0].texto, 'Corregir B');
  assert.equal(acc[0].nivel, 'critico');
});

test('documentos pendientes excluye acreditados', () => {
  const x = { requisitos: [{ documento: 'factura_comercial', estado: 'acreditado' }, { documento: 'packing_list', estado: 'pendiente' }, { estado: 'pendiente' }] };
  assert.deepEqual(documentosPendientes(x).map((d) => d.tipo), ['packing_list']);
});

test('ID público con iniciales y sin colisiones', () => {
  assert.equal(nuevoIdPublico('Selva Viva Agroexport S.R.L.', [], 2026), 'PEI-2026-SV-0001');
  assert.equal(nuevoIdPublico('Selva Viva Agroexport S.R.L.', ['PEI-2026-SV-0001'], 2026), 'PEI-2026-SV-0002');
  assert.equal(nuevoIdPublico('Ñuñoa Frutas', [], 2026), 'PEI-2026-NF-0001');
});

test('crearExpediente no inventa datos de la operación', () => {
  const x = crearExpediente({ empresaId: 'e1', razonSocial: 'Amazonía Fresca SAC', producto: { id: 'p', nombreComercial: 'Pulpa de cocona' }, mercadoCodigo: 'DE', ahora: new Date('2026-12-15T10:00:00Z') });
  assert.equal(x.publicId, 'PEI-2026-AF-0001');
  assert.equal(x.lote.codigo, null);
  assert.equal(x.pesos.neto, null);
  assert.equal(x.mercado.importador, null);
  assert.equal(x.blockchain.length, 0);
  assert.equal(diagnostico(x).clave, 'pendiente');
  assert.throws(() => crearExpediente({ empresaId: 'e1', razonSocial: 'X', producto: {}, mercadoCodigo: 'KR' }));
});

test('validarEmpresa', () => {
  assert.deepEqual(validarEmpresa({ razonSocial: 'X', productos: [{ nombreComercial: 'p' }], mercados: ['KR'] }), []);
  assert.ok(validarEmpresa({ razonSocial: '', productos: [], mercados: [] }).length >= 3);
  assert.ok(validarEmpresa({ razonSocial: 'X', ruc: '123', productos: [{}], mercados: ['KR'] }).some((e) => /RUC/.test(e)));
  assert.ok(validarEmpresa({ razonSocial: 'X', productos: [{}], mercados: ['US'] }).some((e) => /soportado/.test(e)));
});

test('demo: escenario A reproduce el caso (bloqueado) y Alemania usa la plantilla con Novel Food', () => {
  const st = normalizarDemo(demo);
  const a = st.expedientes.find((x) => x.id === 'PEI-2026-SV-0001');
  const de = st.expedientes.find((x) => x.id === 'PEI-2026-SV-0002');
  assert.equal(diagnostico(a).clave, 'bloqueado');
  assert.equal(a.requisitos.find((r) => r.id === 'prueba_origen').estado, 'pendiente');
  assert.equal(a.requisitos.find((r) => r.id === 'clasificacion').estado, 'inconsistencia');
  assert.ok(de.requisitos.some((r) => r.id === 'novel_food'));
  assert.equal(st.empresas[0].ruc, null, 'no se inventa RUC para la empresa ficticia');
  assert.equal(st.empresas[0].caso.hechos.length, 6);
});
