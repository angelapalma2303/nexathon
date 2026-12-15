// Lógica de dominio del expediente de exportación (D-026). Determinista y sin dependencias del DOM,
// para poder probarla con `node --test`. La IA nunca decide estos estados (AGENTS.md §8.2).

/** Estados del checklist de requisitos (PROJECT_BRIEF.md, M6). */
export const ESTADOS = {
  acreditado: { etiqueta: 'Cumplimiento acreditado', nivel: 'ok', orden: 4 },
  no_aplica: { etiqueta: 'No aplicable', nivel: 'neutro', orden: 5 },
  pendiente: { etiqueta: 'Pendiente', nivel: 'medio', orden: 2 },
  verificacion_especializada: { etiqueta: 'Requiere verificación especializada', nivel: 'medio', orden: 3 },
  inconsistencia: { etiqueta: 'Inconsistencia', nivel: 'critico', orden: 1 },
};

/** Estados del diagnóstico preembarque (M12). Nunca "autorizado". */
export const DIAGNOSTICO = {
  bloqueado: 'Bloqueado por inconsistencias críticas',
  pendiente: 'Pendiente de verificaciones',
  sin_inconsistencias: 'Sin inconsistencias detectadas dentro del alcance evaluado',
};

/** Tipos de documento (mismos códigos que el contrato EvidenceRegistry, contracts/README.md). */
export const TIPOS_DOCUMENTO = {
  factura_comercial: { codigo: 1, nombre: 'Factura comercial' },
  packing_list: { codigo: 2, nombre: 'Packing list' },
  certificado_sanitario: { codigo: 3, nombre: 'Certificado fitosanitario o sanitario (según corresponda)' },
  prueba_origen: { codigo: 4, nombre: 'Certificado / prueba de origen' },
  informe_laboratorio: { codigo: 5, nombre: 'Informe de laboratorio (residuos de plaguicidas)' },
  documento_transporte: { codigo: 6, nombre: 'Documento de transporte (guía aérea)' },
};

const MERCADOS = {
  KR: { pais: 'Corea del Sur', ciudad: 'Seúl', acuerdo: 'TLC Perú–Corea' },
  DE: { pais: 'Alemania', ciudad: 'Hamburgo', acuerdo: 'Acuerdo Comercial Perú–Unión Europea' },
};
export const mercado = (codigo) => MERCADOS[codigo] || null;
export const mercadosDisponibles = () => Object.entries(MERCADOS).map(([codigo, m]) => ({ codigo, ...m }));

/**
 * Plantilla PRELIMINAR de requisitos por mercado. Los requisitos detallados, con fuentes oficiales,
 * se incorporan en la etapa 3 (M6). Por eso todo inicia como "pendiente" o "verificación especializada".
 */
export function plantillaRequisitos(codigoMercado) {
  const m = mercado(codigoMercado);
  if (!m) throw new Error(`Mercado no soportado: ${codigoMercado}`);
  const base = [
    { id: 'clasificacion', categoria: 'Arancelario', nombre: 'Clasificación arancelaria validada (HS, subpartida nacional y destino)', estado: 'pendiente' },
    { id: 'factura_comercial', categoria: 'Documental', nombre: 'Factura comercial consistente', estado: 'pendiente', documento: 'factura_comercial' },
    { id: 'packing_list', categoria: 'Documental', nombre: 'Packing list consistente con la factura', estado: 'pendiente', documento: 'packing_list' },
    { id: 'certificado_sanitario', categoria: 'Sanitario', nombre: 'Certificado fitosanitario o sanitario (tipo según producto y destino)', estado: 'verificacion_especializada', documento: 'certificado_sanitario' },
    { id: 'prueba_origen', categoria: 'Origen y TLC', nombre: `Prueba de origen para ${m.acuerdo}`, estado: 'pendiente', documento: 'prueba_origen' },
    { id: 'lmr', categoria: 'Sanitario', nombre: 'Evidencia de límites máximos de residuos (por sustancia activa)', estado: 'verificacion_especializada', documento: 'informe_laboratorio' },
    { id: 'documento_transporte', categoria: 'Logístico', nombre: 'Documento de transporte', estado: 'pendiente', documento: 'documento_transporte' },
  ];
  if (codigoMercado === 'DE') {
    base.push({ id: 'novel_food', categoria: 'Regulatorio', nombre: 'Estatus de nuevo alimento (Novel Food) en la UE', estado: 'verificacion_especializada' });
  }
  return base.map((r) => ({ ...r, origen: 'Plantilla preliminar (etapa 2)' }));
}

/** Resumen de estados de un expediente. */
export function resumenRequisitos(requisitos = []) {
  const conteo = Object.fromEntries(Object.keys(ESTADOS).map((k) => [k, 0]));
  for (const r of requisitos) {
    if (!(r.estado in ESTADOS)) throw new Error(`Estado desconocido: ${r.estado}`);
    conteo[r.estado]++;
  }
  const total = requisitos.length;
  const cumplidos = conteo.acreditado + conteo.no_aplica;
  return { conteo, total, cumplidos, preparacion: total ? Math.round((cumplidos / total) * 100) : 0 };
}

/** Diagnóstico determinista: una inconsistencia bloquea; cualquier pendiente deja "pendiente". */
export function diagnostico(expediente) {
  const { conteo } = resumenRequisitos(expediente.requisitos);
  const hallazgosCriticos = (expediente.hallazgos || []).filter((h) => h.gravedad === 'critica' && h.estado !== 'subsanado').length;
  if (conteo.inconsistencia > 0 || hallazgosCriticos > 0) return { clave: 'bloqueado', texto: DIAGNOSTICO.bloqueado };
  if (conteo.pendiente > 0 || conteo.verificacion_especializada > 0) return { clave: 'pendiente', texto: DIAGNOSTICO.pendiente };
  return { clave: 'sin_inconsistencias', texto: DIAGNOSTICO.sin_inconsistencias };
}

/** Acciones prioritarias ordenadas por gravedad (inconsistencias primero). */
export function accionesPrioritarias(expediente, max = 5) {
  return [...(expediente.requisitos || [])]
    .filter((r) => r.estado !== 'acreditado' && r.estado !== 'no_aplica')
    .sort((a, b) => ESTADOS[a.estado].orden - ESTADOS[b.estado].orden)
    .slice(0, max)
    .map((r) => ({
      requisito: r.id,
      nivel: ESTADOS[r.estado].nivel,
      texto: r.accion || accionPorDefecto(r),
    }));
}

function accionPorDefecto(r) {
  switch (r.estado) {
    case 'inconsistencia': return `Corregir: ${r.nombre}`;
    case 'verificacion_especializada': return `Validar con especialista: ${r.nombre}`;
    default: return `Completar: ${r.nombre}`;
  }
}

/** Documentos pendientes: requisitos documentales sin acreditar. */
export function documentosPendientes(expediente) {
  return (expediente.requisitos || [])
    .filter((r) => r.documento && r.estado !== 'acreditado' && r.estado !== 'no_aplica')
    .map((r) => ({ tipo: r.documento, nombre: TIPOS_DOCUMENTO[r.documento]?.nombre || r.documento, estado: r.estado }));
}

/** Genera un ID público con formato PEI-AAAA-XX-NNNN a partir de las iniciales de la empresa. */
export function nuevoIdPublico(razonSocial, existentes = [], anio = new Date().getFullYear()) {
  const iniciales = String(razonSocial || 'EM')
    .normalize('NFD').replace(/[̀-ͯ]/g, '')
    .replace(/\b(S\.?R\.?L\.?|S\.?A\.?C?\.?|E\.?I\.?R\.?L\.?)\b/gi, '')
    .split(/\s+/).filter(Boolean).map((w) => w[0].toUpperCase()).join('').slice(0, 2) || 'EM';
  let n = 1;
  const usados = new Set(existentes);
  let id;
  do id = `PEI-${anio}-${iniciales.padEnd(2, 'X')}-${String(n++).padStart(4, '0')}`; while (usados.has(id));
  return id;
}

/** Crea un expediente nuevo (sin datos inventados: lo no ingresado queda vacío). */
export function crearExpediente({ empresaId, razonSocial, producto, mercadoCodigo, existentes = [], ahora = new Date() }) {
  const m = mercado(mercadoCodigo);
  if (!m) throw new Error('Mercado inválido');
  if (!producto || !producto.nombreComercial) throw new Error('Producto requerido');
  const publicId = nuevoIdPublico(razonSocial, existentes, ahora.getFullYear());
  const fecha = ahora.toISOString();
  return {
    id: publicId,
    publicId,
    version: 1,
    origenDatos: 'Ingresado por el usuario',
    creado: fecha,
    actualizado: fecha,
    empresaId,
    producto: { ...producto },
    mercado: { codigo: mercadoCodigo, pais: m.pais, ciudad: m.ciudad, importador: null },
    lote: { codigo: null, publicable: false },
    cantidades: null,
    pesos: { neto: null, bruto: null, unidad: 'kg' },
    conservacion: null,
    clasificacion: { hs6: null, nacional10: null, destino: null, estado: 'pendiente', nota: 'Se sugiere en la etapa 3 (M4).' },
    requisitos: plantillaRequisitos(mercadoCodigo),
    beneficios: [{ acuerdo: m.acuerdo, arancelGeneral: null, arancelPreferencial: null, verificado: false, nota: 'Por verificar con fuentes oficiales (etapa 3).' }],
    documentos: [],
    hallazgos: [],
    trazabilidad: [{ evento: 1, nombre: 'Creación del expediente', fecha, tipo: 'declarado' }],
    blockchain: [],
    historial: [{ fecha, accion: 'Expediente creado', detalle: `${producto.nombreComercial} → ${m.pais}` }],
  };
}

/** Valida el perfil mínimo de una empresa ingresada por el usuario. Devuelve lista de errores. */
export function validarEmpresa(e) {
  const errores = [];
  if (!e || !String(e.razonSocial || '').trim()) errores.push('La razón social es obligatoria.');
  if (e?.ruc && !/^\d{11}$/.test(String(e.ruc).trim())) errores.push('El RUC debe tener 11 dígitos (o dejarse vacío).');
  if (!Array.isArray(e?.productos) || e.productos.length === 0) errores.push('Agrega al menos un producto.');
  if (!Array.isArray(e?.mercados) || e.mercados.length === 0) errores.push('Selecciona al menos un mercado.');
  else if (e.mercados.some((c) => !mercado(c))) errores.push('Mercado no soportado.');
  return errores;
}
