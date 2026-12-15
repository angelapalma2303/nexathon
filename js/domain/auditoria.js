// M7 — Motor de reglas de consistencia documental (determinista y verificable).
// La IA (o la extracción local) solo aporta los campos; aquí se normalizan y comparan.
import { detectarIncompatibilidad, normCodigo } from './clasificacion.js';
import { TIPOS_DOCUMENTO } from './expediente.js';

// ---------------------------------------------------------------- normalización
/** "1 200,00 kg" | "1,200.00 kg" | "1.2 t" | "2645 lb" → kilogramos (número) o null. */
export function normalizarPeso(texto) {
  if (texto === null || texto === undefined) return null;
  const s = String(texto).toLowerCase().replace(/ /g, ' ');
  const m = s.match(/(-?\d[\d\s.,]*)\s*(kg|kilo\w*|t\b|ton\w*|tm\b|lb\w*|g\b|gramos?)?/);
  if (!m) return null;
  let num = m[1].replace(/\s/g, '');
  const ultimaComa = num.lastIndexOf(','), ultimoPunto = num.lastIndexOf('.');
  if (ultimaComa > -1 && ultimoPunto > -1) {
    num = ultimaComa > ultimoPunto ? num.replace(/\./g, '').replace(',', '.') : num.replace(/,/g, '');
  } else if (ultimaComa > -1) {
    num = /,\d{3}$/.test(num) && !/,\d{3},/.test(num) && num.split(',')[0].length <= 3 && num.length > 4 ? num.replace(/,/g, '') : num.replace(',', '.');
  } else if ((num.match(/\./g) || []).length > 1) num = num.replace(/\./g, '');
  const v = parseFloat(num);
  if (!Number.isFinite(v)) return null;
  const u = m[2] || 'kg';
  if (/^(t|ton|tm)/.test(u)) return +(v * 1000).toFixed(3);
  if (/^lb/.test(u)) return +(v * 0.45359237).toFixed(3);
  if (/^g/.test(u)) return +(v / 1000).toFixed(3);
  return +v.toFixed(3);
}

export const normalizarLote = (s) => (s ? String(s).toUpperCase().replace(/\s+/g, '').trim() : null);

/** "2026-12-10" | "10/12/2026" | "10.12.2026" → "2026-12-10" */
export function normalizarFecha(s) {
  if (!s) return null;
  const t = String(s).trim();
  let m = t.match(/(\d{4})-(\d{2})-(\d{2})/);
  if (m) return `${m[1]}-${m[2]}-${m[3]}`;
  m = t.match(/(\d{1,2})[/.-](\d{1,2})[/.-](\d{4})/);
  if (m) return `${m[3]}-${m[2].padStart(2, '0')}-${m[1].padStart(2, '0')}`;
  return null;
}

const PAISES = { peru: 'PE', perú: 'PE', 'corea del sur': 'KR', 'república de corea': 'KR', 'republic of korea': 'KR', 'south korea': 'KR', korea: 'KR', alemania: 'DE', germany: 'DE' };
export function normalizarPais(s) {
  if (!s) return null;
  const t = String(s).toLowerCase().trim();
  for (const [k, v] of Object.entries(PAISES)) if (t.startsWith(k)) return v;
  return t;
}

const sinAcentos = (s) => String(s || '').normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase();
/** Rasgos del producto declarados en el texto. */
export function rasgosProducto(s) {
  const t = sinAcentos(s);
  return {
    fresco: /\bfresc[oa]s?\b/.test(t),
    congelado: /congelad|pulpa|frozen/.test(t),
    especie: (t.match(/myrciaria dubia|mauritia flexuosa|camu camu|aguaje/) || [null])[0],
  };
}
const nombreEmpresa = (s) => sinAcentos(s).split('(')[0].replace(/[^a-z0-9 ]/g, ' ').replace(/\s+/g, ' ').trim();

// ---------------------------------------------------------------- reglas
const REQUERIDOS = {
  KR: ['factura_comercial', 'packing_list', 'certificado_sanitario', 'prueba_origen', 'informe_laboratorio'],
  DE: ['factura_comercial', 'packing_list', 'certificado_sanitario', 'prueba_origen', 'informe_laboratorio'],
};
const nombreTipo = (t) => TIPOS_DOCUMENTO[t]?.nombre || t;

/**
 * @param {{ documentos: {tipo:string, nombre?:string, campos:Record<string,{valor:string|null,evidencia:string|null}>, ilegible?:boolean}[],
 *           mercado: 'KR'|'DE', estadoFisico?: string }} entrada
 * @returns {{ hallazgos: object[], resumen: { criticos:number, altos:number, medios:number, requisitos:number, advertencias:number } }}
 */
export function auditar({ documentos, mercado, estadoFisico = 'congelado' }) {
  const hallazgos = [];
  let n = 0;
  const add = (h) => hallazgos.push({ id: `H-${String(++n).padStart(2, '0')}`, estado: 'abierto', ...h });
  const docs = documentos.filter(Boolean);
  const por = Object.fromEntries(docs.map((d) => [d.tipo, d]));
  const v = (d, c) => d?.campos?.[c]?.valor ?? null;
  const ev = (d, c) => d?.campos?.[c]?.evidencia ?? null;
  const ref = por.factura_comercial || docs[0];

  // Documentos ilegibles
  for (const d of docs) if (d.ilegible) add({ tipo: 'advertencia', gravedad: 'media', documento: nombreTipo(d.tipo), campo: '—', valor: 'Sin texto legible', referencia: '—', evidencia: null, consecuencia: 'No se pueden verificar sus datos automáticamente.', accion: 'Revisión manual o lectura visual con IA.' });

  // Documentos requeridos
  for (const t of REQUERIDOS[mercado] || []) {
    if (por[t]) continue;
    if (t === 'prueba_origen') add({ tipo: 'requisito', gravedad: 'alta', documento: nombreTipo(t), campo: 'Presencia', valor: 'Ausente', referencia: 'Requerido para el arancel preferencial', evidencia: null, consecuencia: 'El importador paga el arancel general (p. ej., 30 % base en Corea para 0811909000) en lugar del preferencial.', accion: mercado === 'KR' ? 'Emitir el Certificado de Origen del ALC Perú–Corea; si ya se importó, el importador puede pedir la devolución dentro de un año (art. 4.5).' : 'Emitir la prueba de origen del Acuerdo Perú–UE.' });
    else if (t === 'informe_laboratorio') add({ tipo: 'requisito', gravedad: 'media', documento: nombreTipo(t), campo: 'Presencia', valor: 'Ausente', referencia: 'Evidencia de LMR', evidencia: null, consecuencia: 'Sin evidencia de cumplimiento de LMR del destino.', accion: 'Realizar un análisis multirresiduo de plaguicidas y compararlo con los LMR del destino por sustancia activa.' });
    else add({ tipo: 'inconsistencia', gravedad: 'critica', documento: nombreTipo(t), campo: 'Presencia', valor: 'Ausente', referencia: 'Documento obligatorio de embarque', evidencia: null, consecuencia: 'Riesgo de retención en destino.', accion: `Incorporar ${nombreTipo(t).toLowerCase()}.` });
  }

  // Comparaciones contra la factura (referencia)
  const comparar = (campo, etiqueta, norm, gravedad, consecuencia, accion, tipos = null) => {
    const base = norm(v(ref, campo));
    if (base === null || base === undefined) return;
    for (const d of docs) {
      if (d === ref || (tipos && !tipos.includes(d.tipo))) continue;
      const val = norm(v(d, campo));
      if (val === null || val === undefined) continue;
      const iguales = typeof base === 'number' ? Math.abs(base - val) < 0.05 : base === val;
      if (!iguales) add({ tipo: 'inconsistencia', gravedad, documento: `${nombreTipo(d.tipo)} vs. ${nombreTipo(ref.tipo)}`, campo: etiqueta, valor: v(d, campo), referencia: v(ref, campo), evidencia: ev(d, campo), consecuencia, accion });
    }
  };
  comparar('lote', 'Lote', normalizarLote, 'critica', 'La autoridad no puede vincular el producto con sus certificados: riesgo de retención.', 'Corregir el lote para que coincida en todos los documentos.');
  comparar('pesoNeto', 'Peso neto (kg)', normalizarPeso, 'critica', 'Diferencia de peso: riesgo de observación aduanera, retención y almacenaje en frío.', 'Repesar o corregir el documento erróneo y emitir una nueva versión.');
  comparar('pesoBruto', 'Peso bruto (kg)', normalizarPeso, 'alta', 'Inconsistencia con el documento de transporte.', 'Conciliar el peso bruto entre factura y packing list.', ['packing_list']);
  comparar('codigoArancelario', 'Subpartida arancelaria', (x) => normCodigo(x) || null, 'alta', 'Clasificación distinta entre documentos.', 'Usar la misma subpartida validada en todos los documentos.');
  comparar('exportador', 'Exportador', (x) => (x ? nombreEmpresa(x) : null), 'alta', 'Inconsistencia en la identidad del exportador.', 'Unificar la razón social del exportador.');
  comparar('importador', 'Importador', (x) => (x ? nombreEmpresa(x) : null), 'media', 'Inconsistencia en el consignatario.', 'Unificar los datos del importador.');
  comparar('paisOrigen', 'País de origen', normalizarPais, 'critica', 'Afecta el origen y la preferencia arancelaria.', 'Corregir el país de origen.');
  comparar('paisDestino', 'País de destino', normalizarPais, 'alta', 'Documento emitido para otro destino.', 'Corregir el país de destino.');

  // Producto: estado (fresco vs. congelado) y especie
  const rRef = rasgosProducto(v(ref, 'producto'));
  for (const d of docs) {
    if (d === ref || !v(d, 'producto')) continue;
    const r = rasgosProducto(v(d, 'producto'));
    if ((r.fresco && rRef.congelado && !r.congelado) || (rRef.fresco && r.congelado && !rRef.congelado)) {
      add({ tipo: 'inconsistencia', gravedad: 'critica', documento: `${nombreTipo(d.tipo)} vs. ${nombreTipo(ref.tipo)}`, campo: 'Producto (estado)', valor: v(d, 'producto'), referencia: v(ref, 'producto'), evidencia: ev(d, 'producto'), consecuencia: 'El certificado describe otra mercancía (fresca vs. congelada): causa típica de retención.', accion: 'Solicitar un certificado que describa el producto real (pulpa congelada).' });
    }
  }

  // Clasificación incompatible con el producto
  for (const d of docs) {
    const c = v(d, 'codigoArancelario');
    const inc = c ? detectarIncompatibilidad(c, { estadoFisico }) : null;
    if (inc) add({ tipo: 'inconsistencia', gravedad: 'critica', documento: nombreTipo(d.tipo), campo: 'Subpartida vs. producto', valor: c, referencia: 'Partida 08.11 (frutas congeladas) o capítulo 20 si está preparado', evidencia: ev(d, 'codigoArancelario'), consecuencia: inc.consecuencia, accion: 'Reclasificar (ver módulo Clasificación) y corregir el documento.' });
  }

  // Vigencia de certificados frente a la fecha de embarque
  const embarque = normalizarFecha(v(ref, 'fechaEmbarque'));
  for (const d of docs) {
    const hasta = normalizarFecha(v(d, 'vigenciaHasta'));
    if (embarque && hasta && hasta < embarque) add({ tipo: 'inconsistencia', gravedad: 'critica', documento: nombreTipo(d.tipo), campo: 'Vigencia', valor: `Válido hasta ${hasta}`, referencia: `Embarque ${embarque}`, evidencia: ev(d, 'vigenciaHasta'), consecuencia: 'Documento vencido al momento del embarque.', accion: 'Obtener un documento vigente antes del embarque.' });
  }

  // Referencias documentales
  const numFactura = v(por.factura_comercial, 'numeroDocumento');
  for (const d of docs) {
    const r = v(d, 'referenciaFactura');
    if (numFactura && r && r.trim() !== numFactura.trim()) add({ tipo: 'inconsistencia', gravedad: 'media', documento: nombreTipo(d.tipo), campo: 'Referencia a factura', valor: r, referencia: numFactura, evidencia: ev(d, 'referenciaFactura'), consecuencia: 'Documentos no vinculados a la misma operación.', accion: 'Corregir la referencia.' });
  }

  // Evidencia de LMR
  const lab = por.informe_laboratorio;
  if (lab) {
    const analisis = sinAcentos(`${v(lab, 'analisisRealizados') || ''} ${v(lab, 'resultadoAnalisis') || ''}`);
    if (!/plaguicid|pesticid|multirresiduo|multiresiduo|residuos/.test(analisis)) {
      add({ tipo: 'requisito', gravedad: 'media', documento: nombreTipo('informe_laboratorio'), campo: 'Análisis de residuos de plaguicidas', valor: v(lab, 'analisisRealizados'), referencia: 'Análisis por sustancia activa frente al LMR del destino', evidencia: ev(lab, 'analisisRealizados'), consecuencia: 'Evidencia de LMR insuficiente.', accion: 'Realizar un análisis multirresiduo y compararlo con los LMR del destino.' });
    }
  }

  const resumen = {
    criticos: hallazgos.filter((h) => h.gravedad === 'critica').length,
    altos: hallazgos.filter((h) => h.gravedad === 'alta').length,
    medios: hallazgos.filter((h) => h.gravedad === 'media').length,
    inconsistencias: hallazgos.filter((h) => h.tipo === 'inconsistencia').length,
    requisitos: hallazgos.filter((h) => h.tipo === 'requisito').length,
    advertencias: hallazgos.filter((h) => h.tipo === 'advertencia').length,
  };
  return { hallazgos, resumen };
}

/**
 * Estados de requisitos del expediente derivados de la auditoría. Distingue la consistencia documental
 * (que la auditoría sí puede acreditar) de los requisitos regulatorios que siguen necesitando verificación.
 */
export function estadosDesdeAuditoria({ documentos, hallazgos }) {
  const presentes = new Set(documentos.map((d) => d.tipo));
  const conInc = (tipo) => hallazgos.some((h) => h.tipo === 'inconsistencia' && h.documento.includes(nombreTipo(tipo)));
  const est = {};
  for (const t of ['factura_comercial', 'packing_list']) est[t] = !presentes.has(t) ? 'pendiente' : conInc(t) ? 'inconsistencia' : 'acreditado';
  est.certificado_sanitario = !presentes.has('certificado_sanitario') ? 'pendiente' : conInc('certificado_sanitario') ? 'inconsistencia' : 'verificacion_especializada';
  est.prueba_origen = !presentes.has('prueba_origen') ? 'pendiente' : conInc('prueba_origen') ? 'inconsistencia' : 'acreditado';
  est.lmr = hallazgos.some((h) => h.tipo === 'requisito' && /Informe de laboratorio/.test(h.documento)) ? 'pendiente' : 'verificacion_especializada';
  est.clasificacion = hallazgos.some((h) => /Subpartida/.test(h.campo)) ? 'inconsistencia' : 'verificacion_especializada';
  return est;
}
