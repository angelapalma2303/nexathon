// Pruebas de M11 (simulador financiero) con casos calculados a mano.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { calcularEscenario, simular, sensibilidad, exportadorAsume, LINEAS } from '../../js/domain/finanzas.js';

// Caso mínimo calculable a mano
const base = {
  cantidadKg: 1000, precioUSDkg: 5, incoterm: 'FCA',
  costos: { produccion: 2, empaque: 0, almacenOrigen: 100, certificaciones: 0, comision: 0, otros: 0, transporteInterno: 200, aduanaExport: 100, fleteInternacional: 4, seguro: 0, aduanaImport: 300 },
  aranceles: { general: 30, preferencial: 0 },
  riesgos: { diasRetencion: 10, frioUSDkgDia: 0.5, reprocesoUSD: 0, mermaPct: 0, extraordinariosUSD: 0, diasRetrasoCobro: 0, responsableRetencion: 'exportador' },
  pago: { adelantoPct: 0, plazoDias: 30, tasaAnual: 0 },
  costoSolucionUSD: 50,
};

test('escenario planificado FCA calculado a mano', () => {
  const r = calcularEscenario(base, 'planificada');
  assert.equal(r.ingresos, 5000);
  // Exportador FCA: producción 2000 + almacén 100 + transporte 200 + aduana 100 = 2400
  assert.equal(r.costoExportador, 2400);
  assert.equal(r.utilidad, 2600);
  assert.equal(r.margen, 52);
  assert.equal(r.costoUnitario, 2.4);
  // Importador: flete 4000 + despacho 300 + arancel 0 = 4300
  assert.equal(r.costoImportador, 4300);
  // Valor en aduana = 5000 + flete 4000 (no incluido en FCA)
  assert.equal(r.valorAduana, 9000);
  assert.equal(r.ahorroArancelario, 2700);
  // Punto de equilibrio: fijos 400 / (5 − 2) = 134 kg
  assert.equal(r.puntoEquilibrioKg, 134);
});

test('sin duplicidad: cada línea tiene un solo responsable y la suma cuadra', () => {
  for (const inc of ['EXW', 'FCA', 'CPT', 'CIP', 'DAP', 'DDP']) {
    const r = calcularEscenario({ ...base, incoterm: inc }, 'errores');
    const total = r.lineas.reduce((t, l) => t + l.importe, 0);
    assert.ok(Math.abs(total - (r.costoExportador + r.costoImportador)) < 0.01, inc);
    assert.equal(new Set(r.lineas.map((l) => l.id)).size, r.lineas.length, `ids únicos en ${inc}`);
  }
});

test('el arancel lo paga el importador salvo en DDP', () => {
  assert.equal(calcularEscenario(base, 'errores').lineas.find((l) => l.id === 'arancel').responsable, 'importador');
  assert.equal(calcularEscenario({ ...base, incoterm: 'DDP' }, 'errores').lineas.find((l) => l.id === 'arancel').responsable, 'exportador');
  assert.equal(exportadorAsume('FCA', 'fleteInternacional'), false);
  assert.equal(exportadorAsume('CPT', 'fleteInternacional'), true);
  assert.equal(LINEAS.length, 11);
});

test('escenario con errores: pierde la preferencia y suma retención', () => {
  const r = calcularEscenario(base, 'errores');
  assert.equal(r.tasaArancel, 30);
  assert.equal(r.arancel, 2700); // 30 % de 9000, lo paga el importador
  // Frío destino: 0,5 × 1000 × 10 = 5000 → exportador
  assert.equal(r.impactoRetencion, 5000);
  assert.equal(r.costoExportador, 7400);
  assert.equal(r.utilidad, -2400);
});

test('responsabilidad compartida divide la retención sin duplicarla', () => {
  const r = calcularEscenario({ ...base, riesgos: { ...base.riesgos, responsableRetencion: 'compartido' } }, 'errores');
  assert.equal(r.costoExportador, 4900);
  assert.equal(r.costoImportador, 4300 + 2700 + 2500);
});

test('simulación: exposiciones, ROI potencial y retención que supera el valor', () => {
  const sim = simular(base);
  assert.equal(sim.exposicionExportador, 5000);
  assert.equal(sim.exposicionImportador, 2700);
  assert.equal(sim.exposicionEvitable, 7700);
  assert.equal(sim.roiPotencial, 154);
  assert.equal(sim.retencionSuperaValor, false); // 5000 no supera 5000
  assert.equal(sim.controles.costoExportador, 2450);
});

test('flujo de caja: adelanto y retraso de cobro', () => {
  const s = { ...base, pago: { adelantoPct: 30, plazoDias: 60, tasaAnual: 12 }, riesgos: { ...base.riesgos, diasRetrasoCobro: 14 } };
  const p = calcularEscenario(s, 'planificada');
  assert.equal(p.flujo[1].monto, 1500);
  assert.equal(p.capitalTrabajo, 900);
  assert.equal(p.diasCobro, 60);
  const e = calcularEscenario(s, 'errores');
  assert.equal(e.diasCobro, 74);
  // Costo financiero: 3500 × 12 % × 14/365
  assert.equal(e.lineas.find((l) => l.id === 'financiero').importe, Math.round(3500 * 0.12 * (14 / 365) * 100) / 100);
  assert.equal(e.flujo.at(-1).acumulado, Math.round((5000 - e.costoExportador) * 100) / 100);
});

test('sensibilidad: más precio, más utilidad; más días de retención, más exposición', () => {
  const s = sensibilidad(base, 0.2);
  const precio = s.find((v) => v.id === 'precioUSDkg');
  assert.ok(precio.utilidadAlta > precio.utilidadBaja);
  const dias = s.find((v) => v.id === 'diasRetencion');
  assert.ok(dias.exposicionAlta > dias.exposicionBaja);
});
