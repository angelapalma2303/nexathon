// M11 — Simulador financiero de una operación exportadora (D-028). Determinista y verificable.
// Reglas clave (PROJECT_BRIEF M11):
//   · cada línea de costo la asume UNA sola parte según el Incoterm (sin duplicar gastos);
//   · el arancel lo paga el importador salvo DDP (no se atribuye automáticamente al exportador);
//   · los ahorros son POTENCIALES (exposición evitable), no pérdidas realmente evitadas.

/** Líneas de costo. base: 'kg' (USD/kg), 'total' (USD), 'pctValor' (% del valor de la mercancía), 'pctCIF' (% del valor CIF). */
export const LINEAS = [
  { id: 'produccion', nombre: 'Producción y procesamiento', base: 'kg' },
  { id: 'empaque', nombre: 'Empaque y embalaje', base: 'kg' },
  { id: 'almacenOrigen', nombre: 'Almacenamiento en frío en origen', base: 'total' },
  { id: 'certificaciones', nombre: 'Certificaciones y análisis de laboratorio', base: 'total' },
  { id: 'comision', nombre: 'Comisiones comerciales', base: 'pctValor' },
  { id: 'otros', nombre: 'Otros costos operativos', base: 'total' },
  { id: 'transporteInterno', nombre: 'Transporte interno refrigerado (Tarapoto → Lima)', base: 'total' },
  { id: 'aduanaExport', nombre: 'Trámites aduaneros de exportación', base: 'total' },
  { id: 'fleteInternacional', nombre: 'Flete internacional aéreo', base: 'kg' },
  { id: 'seguro', nombre: 'Seguro de carga', base: 'pctCIF' },
  { id: 'aduanaImport', nombre: 'Despacho de importación en destino', base: 'total' },
];

/** Qué líneas asume el EXPORTADOR en cada Incoterm (el resto, el importador). */
const EXPORTADOR_ASUME = {
  EXW: ['produccion', 'empaque', 'almacenOrigen', 'certificaciones', 'comision', 'otros'],
  FCA: ['produccion', 'empaque', 'almacenOrigen', 'certificaciones', 'comision', 'otros', 'transporteInterno', 'aduanaExport'],
  CPT: ['produccion', 'empaque', 'almacenOrigen', 'certificaciones', 'comision', 'otros', 'transporteInterno', 'aduanaExport', 'fleteInternacional'],
  CIP: ['produccion', 'empaque', 'almacenOrigen', 'certificaciones', 'comision', 'otros', 'transporteInterno', 'aduanaExport', 'fleteInternacional', 'seguro'],
  DAP: ['produccion', 'empaque', 'almacenOrigen', 'certificaciones', 'comision', 'otros', 'transporteInterno', 'aduanaExport', 'fleteInternacional', 'seguro'],
  DDP: ['produccion', 'empaque', 'almacenOrigen', 'certificaciones', 'comision', 'otros', 'transporteInterno', 'aduanaExport', 'fleteInternacional', 'seguro', 'aduanaImport'],
};
export const INCOTERMS = Object.keys(EXPORTADOR_ASUME);
export const exportadorAsume = (incoterm, linea) => (EXPORTADOR_ASUME[incoterm] || EXPORTADOR_ASUME.FCA).includes(linea);

export const ESCENARIOS = {
  planificada: 'Operación planificada sin incidencias',
  errores: 'Operación con errores y retención',
  controles: 'Operación con controles preventivos',
};

const r2 = (n) => Math.round(n * 100) / 100;

/**
 * Calcula un escenario.
 * @param {object} s supuestos (ver data/demo/finanzas-supuestos.json): cantidadKg, precioUSDkg, incoterm,
 *   costos{linea: valor}, aranceles{general, preferencial}, riesgos{...}, pago{adelantoPct, plazoDias, tasaAnual},
 *   costoSolucionUSD
 * @param {'planificada'|'errores'|'controles'} escenario
 */
export function calcularEscenario(s, escenario) {
  const kg = Number(s.cantidadKg) || 0;
  const valorMercancia = kg * (Number(s.precioUSDkg) || 0);
  const ing = valorMercancia;
  const c = s.costos || {};
  const importe = {};
  for (const l of LINEAS) {
    if (l.base === 'kg') importe[l.id] = (Number(c[l.id]) || 0) * kg;
    else if (l.base === 'total') importe[l.id] = Number(c[l.id]) || 0;
    else if (l.base === 'pctValor') importe[l.id] = ((Number(c[l.id]) || 0) / 100) * valorMercancia;
  }
  // Seguro sobre valor CIF aproximado (mercancía + flete)
  importe.seguro = ((Number(c.seguro) || 0) / 100) * (valorMercancia + importe.fleteInternacional);

  const lineas = LINEAS.map((l) => ({ id: l.id, nombre: l.nombre, importe: r2(importe[l.id]), responsable: exportadorAsume(s.incoterm, l.id) ? 'exportador' : 'importador' }));

  // Valor en aduana (base CIF): el valor facturado más flete y seguro si no están incluidos en el precio.
  const incluido = (id) => exportadorAsume(s.incoterm, id);
  let valorAduana = valorMercancia;
  if (!incluido('fleteInternacional')) valorAduana += importe.fleteInternacional;
  if (!incluido('seguro')) valorAduana += importe.seguro;
  if (!incluido('transporteInterno')) valorAduana += importe.transporteInterno + importe.aduanaExport;

  const pierdePreferencia = escenario === 'errores';
  const tasaArancel = pierdePreferencia ? Number(s.aranceles?.general) || 0 : Number(s.aranceles?.preferencial) || 0;
  const arancel = valorAduana * (tasaArancel / 100);
  const ahorroArancelario = valorAduana * (((Number(s.aranceles?.general) || 0) - (Number(s.aranceles?.preferencial) || 0)) / 100);
  lineas.push({ id: 'arancel', nombre: `Arancel de importación (${tasaArancel} %${pierdePreferencia ? ', general: preferencia perdida' : ', preferencial'})`, importe: r2(arancel), responsable: s.incoterm === 'DDP' ? 'exportador' : 'importador' });

  // Riesgos de retención (solo escenario con errores)
  const rg = s.riesgos || {};
  const retencion = [];
  let costoFinanciero = 0;
  if (escenario === 'errores') {
    const dias = Number(rg.diasRetencion) || 0;
    retencion.push({ id: 'almacenFrioDestino', nombre: `Almacenaje en frío en destino (${dias} días)`, importe: (Number(rg.frioUSDkgDia) || 0) * kg * dias });
    retencion.push({ id: 'reproceso', nombre: 'Reprocesamiento documental', importe: Number(rg.reprocesoUSD) || 0 });
    retencion.push({ id: 'merma', nombre: `Mermas y deterioro (${rg.mermaPct || 0} %)`, importe: ((Number(rg.mermaPct) || 0) / 100) * valorMercancia });
    retencion.push({ id: 'extraordinarios', nombre: 'Gastos extraordinarios (inspección, multas)', importe: Number(rg.extraordinariosUSD) || 0 });
    const resp = rg.responsableRetencion || 'exportador';
    for (const r of retencion) {
      if (resp === 'compartido') {
        lineas.push({ id: r.id + '-exp', nombre: `${r.nombre} — 50 %`, importe: r2(r.importe / 2), responsable: 'exportador', riesgo: true });
        lineas.push({ id: r.id + '-imp', nombre: `${r.nombre} — 50 %`, importe: r2(r.importe / 2), responsable: 'importador', riesgo: true });
      } else lineas.push({ id: r.id, nombre: r.nombre, importe: r2(r.importe), responsable: resp, riesgo: true });
    }
    // Retraso de cobro: costo financiero del saldo pendiente para el exportador
    const saldo = valorMercancia * (1 - (Number(s.pago?.adelantoPct) || 0) / 100);
    const diasRetraso = Number(rg.diasRetrasoCobro ?? dias) || 0;
    costoFinanciero = saldo * ((Number(s.pago?.tasaAnual) || 0) / 100) * (diasRetraso / 365);
    lineas.push({ id: 'financiero', nombre: `Costo financiero por retraso de cobro (${diasRetraso} días)`, importe: r2(costoFinanciero), responsable: 'exportador', riesgo: true });
  }
  if (escenario === 'controles') lineas.push({ id: 'solucion', nombre: 'Validación preventiva (Pasaporte Exportador IA)', importe: r2(Number(s.costoSolucionUSD) || 0), responsable: 'exportador' });

  const suma = (resp) => lineas.filter((l) => l.responsable === resp).reduce((t, l) => t + l.importe, 0);
  const costoExportador = suma('exportador');
  const costoImportador = suma('importador');
  const utilidad = ing - costoExportador;

  // Punto de equilibrio (kg): costos fijos / (precio − costo variable unitario), solo costos del exportador.
  const variablesKg = lineas.filter((l) => l.responsable === 'exportador' && ['produccion', 'empaque', 'fleteInternacional'].includes(l.id)).reduce((t, l) => t + l.importe, 0) / (kg || 1)
    + (exportadorAsume(s.incoterm, 'comision') ? ((Number(c.comision) || 0) / 100) * (Number(s.precioUSDkg) || 0) : 0);
  const fijos = costoExportador - variablesKg * kg;
  const margenContribucion = (Number(s.precioUSDkg) || 0) - variablesKg;
  const puntoEquilibrioKg = margenContribucion > 0 ? Math.ceil(fijos / margenContribucion) : null;

  // Flujo de caja simplificado del exportador
  const adelanto = valorMercancia * ((Number(s.pago?.adelantoPct) || 0) / 100);
  const diasCobro = (Number(s.pago?.plazoDias) || 0) + (escenario === 'errores' ? Number(rg.diasRetrasoCobro ?? rg.diasRetencion) || 0 : 0);
  const flujo = [
    { dia: 0, concepto: 'Costos de la operación del exportador', monto: -r2(costoExportador) },
    { dia: 0, concepto: 'Adelanto del importador', monto: r2(adelanto) },
    { dia: diasCobro, concepto: 'Cobro del saldo', monto: r2(valorMercancia - adelanto) },
  ];
  let acumulado = 0;
  for (const f of flujo) f.acumulado = r2((acumulado += f.monto));

  return {
    escenario, titulo: ESCENARIOS[escenario],
    cantidadKg: kg, ingresos: r2(ing), valorMercancia: r2(valorMercancia), valorAduana: r2(valorAduana),
    lineas, costoExportador: r2(costoExportador), costoImportador: r2(costoImportador),
    costoUnitario: kg ? r2(costoExportador / kg) : null,
    utilidad: r2(utilidad), margen: ing ? r2((utilidad / ing) * 100) : null,
    puntoEquilibrioKg,
    capitalTrabajo: r2(Math.max(0, costoExportador - adelanto)),
    flujo, diasCobro,
    arancel: r2(arancel), tasaArancel, ahorroArancelario: r2(ahorroArancelario),
    impactoRetencion: r2(retencion.reduce((t, r) => t + r.importe, 0) + costoFinanciero),
    costoPuestoDestino: r2(ing + costoImportador), costoPuestoDestinoKg: kg ? r2((ing + costoImportador) / kg) : null,
  };
}

/** Los tres escenarios y la comparación de exposición. */
export function simular(s) {
  const planificada = calcularEscenario(s, 'planificada');
  const errores = calcularEscenario(s, 'errores');
  const controles = calcularEscenario(s, 'controles');
  const exposicionExportador = r2(errores.costoExportador - planificada.costoExportador);
  const exposicionImportador = r2(errores.costoImportador - planificada.costoImportador);
  const exposicionEvitable = r2(exposicionExportador + exposicionImportador);
  const costoSolucion = Number(s.costoSolucionUSD) || 0;
  return {
    planificada, errores, controles,
    exposicionExportador, exposicionImportador, exposicionEvitable,
    // Retorno POTENCIAL: exposición que los controles permitirían evitar si el error ocurriera, sobre su costo.
    roiPotencial: costoSolucion > 0 ? r2(exposicionEvitable / costoSolucion) : null,
    retencionSuperaValor: errores.impactoRetencion > errores.valorMercancia,
  };
}

/** Sensibilidad: variación porcentual de una variable y su efecto en la utilidad (planificada) y la exposición. */
export const VARIABLES_SENSIBILIDAD = {
  precioUSDkg: { nombre: 'Precio de venta (USD/kg)', aplicar: (s, f) => ({ ...s, precioUSDkg: s.precioUSDkg * f }) },
  produccion: { nombre: 'Costo de producción (USD/kg)', aplicar: (s, f) => ({ ...s, costos: { ...s.costos, produccion: s.costos.produccion * f } }) },
  fleteInternacional: { nombre: 'Flete internacional (USD/kg)', aplicar: (s, f) => ({ ...s, costos: { ...s.costos, fleteInternacional: s.costos.fleteInternacional * f } }) },
  diasRetencion: { nombre: 'Días de retención', aplicar: (s, f) => ({ ...s, riesgos: { ...s.riesgos, diasRetencion: Math.round(s.riesgos.diasRetencion * f), diasRetrasoCobro: Math.round((s.riesgos.diasRetrasoCobro ?? s.riesgos.diasRetencion) * f) } }) },
  frioUSDkgDia: { nombre: 'Almacenaje en frío (USD/kg/día)', aplicar: (s, f) => ({ ...s, riesgos: { ...s.riesgos, frioUSDkgDia: s.riesgos.frioUSDkgDia * f } }) },
};
export function sensibilidad(s, variacion = 0.2) {
  return Object.entries(VARIABLES_SENSIBILIDAD).map(([id, v]) => {
    const baja = simular(v.aplicar(s, 1 - variacion));
    const alta = simular(v.aplicar(s, 1 + variacion));
    return {
      id, nombre: v.nombre,
      utilidadBaja: baja.planificada.utilidad, utilidadAlta: alta.planificada.utilidad,
      exposicionBaja: baja.exposicionEvitable, exposicionAlta: alta.exposicionEvitable,
    };
  });
}
