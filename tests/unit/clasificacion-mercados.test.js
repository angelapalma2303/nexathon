// Pruebas de M4 (clasificación por reglas) y M2 (recomendación en 3 dimensiones).
import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { sugerirClasificacion, codigoDestino, detectarIncompatibilidad, normCodigo } from '../../js/domain/clasificacion.js';
import { cagr, atractivo, admisibilidad, recomendar } from '../../js/domain/mercados.js';

const clas = JSON.parse(fs.readFileSync('data/regulatorio/clasificacion.json', 'utf8'));
const comtrade = JSON.parse(fs.readFileSync('data/mercado/comtrade-081190.json', 'utf8'));
const camu = { nombreCientifico: 'Myrciaria dubia', estadoFisico: 'congelado', procesamiento: 'pulpa', azucar: false, otrosIngredientes: false };

test('camu camu congelado sin azúcar → 0811.90.92.00 con baja incertidumbre', () => {
  const r = sugerirClasificacion(camu);
  assert.equal(r.candidata, '0811.90.92.00');
  assert.equal(r.incertidumbre, 'baja');
  assert.ok(r.alternativas.some((a) => a.codigo === '2008.99.90.00'));
});

test('las líneas sugeridas existen en el Arancel verificado', () => {
  const codigos = new Set(clas.peru.lineas.map((l) => l.codigo));
  for (const p of [camu, { ...camu, azucar: true }, { ...camu, nombreCientifico: 'Mauritia flexuosa' }, { ...camu, procesamiento: 'pasteurizado' }, { ...camu, estadoFisico: 'fresco' }, { ...camu, procesamiento: 'jugo' }]) {
    const r = sugerirClasificacion(p);
    assert.ok(codigos.has(r.candidata), `${r.candidata} no está en data/regulatorio/clasificacion.json`);
  }
});

test('aguaje congelado → "Los demás" con advertencia de exclusión', () => {
  const r = sugerirClasificacion({ ...camu, nombreCientifico: 'Mauritia flexuosa' });
  assert.equal(r.candidata, '0811.90.99.00');
  assert.equal(r.incertidumbre, 'media');
  assert.ok(r.advertencias.length > 0);
});

test('pasteurizado u otros ingredientes → capítulo 20 con incertidumbre alta', () => {
  assert.equal(sugerirClasificacion({ ...camu, procesamiento: 'pasteurizado' }).candidata, '2008.99.90.00');
  assert.equal(sugerirClasificacion({ ...camu, otrosIngredientes: true }).incertidumbre, 'alta');
});

test('con azúcar → 0811.90.10.00; fresco → 0810.90.90.00', () => {
  assert.equal(sugerirClasificacion({ ...camu, azucar: true }).candidata, '0811.90.10.00');
  assert.equal(sugerirClasificacion({ ...camu, estadoFisico: 'fresco' }).candidata, '0810.90.90.00');
});

test('correspondencia de destino solo con líneas verificadas', () => {
  assert.equal(codigoDestino('0811.90.92.00', 'KR', clas).codigo, '0811909000');
  assert.equal(codigoDestino('0811.90.92.00', 'DE', clas).codigo, '0811909590');
  assert.equal(codigoDestino('2008.99.90.00', 'KR', clas), null);
});

test('detecta el error del caso: fruta fresca declarada para producto congelado', () => {
  const inc = detectarIncompatibilidad('0810.90.90.00', camu);
  assert.equal(inc.gravedad, 'critica');
  assert.equal(detectarIncompatibilidad('0811.90.92.00', camu), null);
  assert.equal(normCodigo('0811.90.92.00'), '0811909200');
});

test('CAGR y atractivo con datos reales de Comtrade', () => {
  const kr = comtrade.mercados.KR, de = comtrade.mercados.DE;
  assert.ok(cagr(kr.serie) > 0);
  const a = atractivo({ KR: kr, DE: de });
  for (const k of ['KR', 'DE']) assert.ok(a[k].puntaje >= 0 && a[k].puntaje <= 100);
  assert.equal(cagr([{ anio: 2020, valorUSD: 100 }, { anio: 2022, valorUSD: 121 }]), 10);
});

test('admisibilidad: camu camu en Alemania (uso convencional) es riesgo alto; en complementos no', () => {
  assert.equal(admisibilidad('DE', { nombreCientifico: 'Myrciaria dubia' }, 'pulpa_industrial').nivel, 'riesgo_alto');
  assert.equal(admisibilidad('DE', { nombreCientifico: 'Myrciaria dubia' }, 'complemento_alimenticio').nivel, 'por_verificar');
  assert.equal(admisibilidad('DE', { nombreCientifico: 'Mauritia flexuosa' }, 'complemento_alimenticio').nivel, 'riesgo_alto');
  assert.equal(admisibilidad('KR', { nombreCientifico: 'Myrciaria dubia' }, 'pulpa_industrial').nivel, 'por_verificar');
});

test('la recomendación no compensa un riesgo regulatorio alto con atractivo', () => {
  const dims = {
    DE: { nombre: 'Alemania', atractivo: { puntaje: 90 }, admisibilidad: { nivel: 'riesgo_alto' }, preparacion: { puntaje: 0 } },
    KR: { nombre: 'Corea del Sur', atractivo: { puntaje: 70 }, admisibilidad: { nivel: 'por_verificar' }, preparacion: { puntaje: 0 } },
  };
  const r = recomendar(dims);
  assert.equal(r.mercado, 'KR');
  assert.ok(r.notas.some((n) => /riesgo regulatorio alto/.test(n)));
  assert.ok(r.notas.some((n) => /no implica preparación/.test(n)));
});
