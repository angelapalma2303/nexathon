// M12 — Diagnóstico preembarque: consolida los resultados de todos los módulos del expediente.
// Estados posibles (nunca "autorizado"): bloqueado · pendiente · sin_inconsistencias (dentro del alcance evaluado).
import { diagnostico, resumenRequisitos, accionesPrioritarias, documentosPendientes, ESTADOS } from './expediente.js';

/**
 * @param {object} x expediente
 * @param {object} ctx { recomendacion?: {mercado, notas}, acuerdo?: object, enRed?: {disponible, evidencias[]} }
 */
export function consolidar(x, ctx = {}) {
  const estado = diagnostico(x);
  const req = resumenRequisitos(x.requisitos);
  const hallazgosAbiertos = (x.hallazgos || []).filter((hz) => hz.estado !== 'subsanado');
  const criticos = hallazgosAbiertos.filter((hz) => hz.gravedad === 'critica');
  const docsVigentes = (x.documentos || []).filter((d) => d.vigente);
  const huellas = docsVigentes.map((d) => d.sha256);
  const enRed = ctx.enRed?.disponible ? new Set(ctx.enRed.evidencias.map((e) => String(e.docHash).toLowerCase().replace(/^0x/, ''))) : null;
  const locales = new Set((x.registroLocal || []).map((e) => e.docHash).filter(Boolean));

  const blockchain = !ctx.enRed?.disponible
    ? { nivel: 'sin_red', texto: ctx.enRed?.motivo || 'Sin consulta a la red.', vigentesEnRed: 0, vigentesLocales: huellas.filter((h) => locales.has(h)).length }
    : { nivel: huellas.length && huellas.every((h) => enRed.has(h)) ? 'completo' : huellas.some((h) => enRed.has(h)) ? 'parcial' : 'ninguno', texto: '', vigentesEnRed: huellas.filter((h) => enRed.has(h)).length, vigentesLocales: huellas.filter((h) => locales.has(h)).length };

  // Acciones: primero hallazgos críticos abiertos, luego requisitos (sin duplicar textos)
  const acciones = [];
  const vistas = new Set();
  for (const hz of [...criticos, ...hallazgosAbiertos.filter((z) => z.gravedad !== 'critica')]) {
    if (hz.accion && !vistas.has(hz.accion)) { vistas.add(hz.accion); acciones.push({ nivel: hz.gravedad === 'critica' ? 'critico' : 'medio', texto: hz.accion, origen: `Hallazgo ${hz.id}` }); }
  }
  for (const a of accionesPrioritarias(x, 10)) if (!vistas.has(a.texto)) { vistas.add(a.texto); acciones.push({ ...a, origen: 'Requisito' }); }
  if (blockchain.nivel !== 'completo' && docsVigentes.length) acciones.push({ nivel: 'medio', texto: 'Registrar las huellas de los documentos vigentes en la testnet y compartir el QR con el comprador.', origen: 'Trazabilidad' });
  if (!x.finanzas) acciones.push({ nivel: 'medio', texto: 'Calcular la exposición económica en el simulador financiero.', origen: 'Finanzas' });

  return {
    estado,
    preparacion: req.preparacion,
    requisitos: {
      conteo: req.conteo, total: req.total,
      pendientes: x.requisitos.filter((r) => r.estado !== 'acreditado' && r.estado !== 'no_aplica').map((r) => ({ nombre: r.nombre, estado: r.estado, etiqueta: ESTADOS[r.estado].etiqueta })),
    },
    documentosFaltantes: documentosPendientes(x),
    inconsistenciasCriticas: criticos.map((hz) => ({ id: hz.id, campo: hz.campo, documento: hz.documento, valor: hz.valor, referencia: hz.referencia })),
    hallazgosAbiertos: hallazgosAbiertos.length,
    auditorias: (x.auditorias || []).length,
    clasificacion: x.clasificacion || null,
    beneficio: ctx.acuerdo ? { acuerdo: ctx.acuerdo.acuerdo, general: ctx.acuerdo.arancelBase.valor, preferencial: ctx.acuerdo.preferencial.valor, estimado: ctx.acuerdo.preferencial.origen === 'Estimación' } : null,
    mercado: ctx.recomendacion || null,
    evidencias: { documentosVigentes: docsVigentes.length, versiones: (x.documentos || []).length, locales: (x.registroLocal || []).length },
    blockchain,
    finanzas: x.finanzas || null,
    acciones,
    aviso: 'Diagnóstico de apoyo empresarial dentro del alcance evaluado. No es una autorización de exportación ni un certificado oficial; los requisitos regulatorios requieren verificación especializada.',
  };
}
