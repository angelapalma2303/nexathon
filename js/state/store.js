// Estado de la aplicación en el navegador (D-020, propuesta): localStorage + exportar/importar JSON.
// Los datos sensibles NO salen del dispositivo. Los datos de demostración se cargan desde data/demo/.
import { plantillaRequisitos, crearExpediente, validarEmpresa } from '../domain/expediente.js';
import { estadosDesdeAuditoria } from '../domain/auditoria.js';

const KEY = 'pasaporte-exportador-ia:v1';
const listeners = new Set();
let state = null;

/** Completa campos derivados del archivo de demostración (p. ej., plantilla de requisitos). */
export function normalizarDemo(demo) {
  const copia = structuredClone(demo);
  for (const e of copia.expedientes) {
    if (!e.requisitos) e.requisitos = plantillaRequisitos(e.mercado.codigo);
  }
  return {
    version: 1,
    modo: 'demostracion',
    empresaActivaId: copia.empresas[0]?.id ?? null,
    empresas: copia.empresas,
    expedientes: copia.expedientes,
    cargado: new Date().toISOString(),
  };
}

function persist() {
  try {
    localStorage.setItem(KEY, JSON.stringify(state));
  } catch {
    // Almacenamiento lleno o bloqueado (modo privado): la app sigue funcionando en memoria.
  }
  for (const fn of listeners) fn(state);
}

export async function cargar({ forzarDemo = false } = {}) {
  if (!forzarDemo) {
    try {
      const raw = localStorage.getItem(KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (parsed?.version === 1 && Array.isArray(parsed.empresas)) {
          state = parsed;
          return state;
        }
      }
    } catch {
      /* datos corruptos: se recarga la demo */
    }
  }
  const res = await fetch(new URL('../../data/demo/selva-viva.json', import.meta.url));
  if (!res.ok) throw new Error('No se pudo cargar el caso de demostración');
  state = normalizarDemo(await res.json());
  persist();
  return state;
}

export const obtener = () => state;
export const suscribir = (fn) => (listeners.add(fn), () => listeners.delete(fn));

export const empresaActiva = () => state.empresas.find((e) => e.id === state.empresaActivaId) || state.empresas[0] || null;
export const expedientesDe = (empresaId) => state.expedientes.filter((x) => x.empresaId === empresaId);
export const expediente = (id) => state.expedientes.find((x) => x.id === id) || null;

export function activarEmpresa(id) {
  if (!state.empresas.some((e) => e.id === id)) throw new Error('Empresa no encontrada');
  state.empresaActivaId = id;
  persist();
}

/** Crea o actualiza una empresa ingresada por el usuario. Devuelve { ok, errores, empresa }. */
export function guardarEmpresa(datos) {
  const errores = validarEmpresa(datos);
  if (errores.length) return { ok: false, errores };
  const id = datos.id || 'emp-' + Date.now().toString(36);
  const empresa = {
    id,
    razonSocial: datos.razonSocial.trim(),
    ruc: datos.ruc ? String(datos.ruc).trim() : null,
    region: (datos.region || '').trim() || null,
    ciudad: (datos.ciudad || '').trim() || null,
    descripcion: (datos.descripcion || '').trim() || null,
    origenDatos: 'Ingresado por el usuario',
    productos: datos.productos.map((p, i) => ({
      id: p.id || `prod-${i + 1}`,
      nombreComercial: p.nombreComercial.trim(),
      nombreCientifico: (p.nombreCientifico || '').trim() || null,
      origenDatos: 'Ingresado por el usuario',
    })),
    mercados: [...datos.mercados],
    caso: null,
  };
  const i = state.empresas.findIndex((e) => e.id === id);
  if (i >= 0) state.empresas[i] = { ...state.empresas[i], ...empresa, caso: state.empresas[i].caso };
  else state.empresas.push(empresa);
  state.empresaActivaId = id;
  persist();
  return { ok: true, errores: [], empresa };
}

export function nuevoExpediente({ empresaId, productoId, mercadoCodigo }) {
  const empresa = state.empresas.find((e) => e.id === empresaId);
  if (!empresa) throw new Error('Empresa no encontrada');
  const producto = empresa.productos.find((p) => p.id === productoId);
  if (!producto) throw new Error('Producto no encontrado');
  const exp = crearExpediente({
    empresaId,
    razonSocial: empresa.razonSocial,
    producto,
    mercadoCodigo,
    existentes: state.expedientes.map((x) => x.id),
  });
  state.expedientes.push(exp);
  persist();
  return exp;
}

export function exportarJSON() {
  return JSON.stringify({ ...state, exportado: new Date().toISOString(), aviso: 'Exportación local de Pasaporte Exportador IA. Puede contener datos de tu empresa: compártela con cuidado.' }, null, 2);
}

export function importarJSON(texto) {
  const data = JSON.parse(texto);
  if (data?.version !== 1 || !Array.isArray(data.empresas) || !Array.isArray(data.expedientes)) {
    throw new Error('El archivo no es una exportación válida de Pasaporte Exportador IA (versión 1).');
  }
  delete data.exportado;
  delete data.aviso;
  state = data;
  persist();
}

export async function restablecerDemo() {
  return cargar({ forzarDemo: true });
}

/**
 * Registra en el expediente la clasificación CANDIDATA calculada por reglas (M4). Queda como
 * "verificación especializada": nunca se marca como acreditada automáticamente.
 */
export function aplicarClasificacion(expedienteId, { nacional10, hs6, destino, razones, incertidumbre }) {
  const x = expediente(expedienteId);
  if (!x) throw new Error('Expediente no encontrado');
  const fecha = new Date().toISOString();
  x.clasificacion = {
    ...x.clasificacion,
    hs6, nacional10, destino,
    estado: 'verificacion_especializada',
    origenDatos: 'Fuente oficial',
    nota: `Candidata por reglas (incertidumbre ${incertidumbre}). ${razones[0] || ''} Requiere validación de un agente de aduanas.`,
  };
  const req = x.requisitos.find((r) => r.id === 'clasificacion');
  if (req) Object.assign(req, { estado: 'verificacion_especializada', nota: `Candidata ${nacional10} (destino ${destino || 'por confirmar'}). Pendiente de validación especializada y de corregir todos los documentos.`, accion: 'Validar la subpartida con un agente de aduanas y usarla en factura, packing list y certificados.' });
  x.version += 1;
  x.actualizado = fecha;
  x.historial.push({ fecha, accion: `Clasificación candidata registrada: ${nacional10}`, detalle: `Versión ${x.version}. Antes: ${x.clasificacion.declarada || 'sin clasificación'}.` });
  persist();
  return x;
}

/**
 * Registra una auditoría documental en el expediente (M7): documentos con versiones (sin sobrescribir:
 * la versión anterior queda como no vigente), hallazgos, estados de requisitos y eventos de trazabilidad.
 */
export function registrarAuditoria(expedienteId, { etiqueta, documentos, hallazgos, resumen, origenExtraccion }) {
  const x = expediente(expedienteId);
  if (!x) throw new Error('Expediente no encontrado');
  const fecha = new Date().toISOString();
  x.documentos ||= [];
  let nuevasVersiones = 0;
  for (const d of documentos) {
    const vigente = x.documentos.filter((o) => o.tipo === d.tipo && o.vigente).at(-1);
    if (vigente && vigente.sha256 === d.sha256) continue; // mismo archivo: sin nueva versión
    if (vigente) { vigente.vigente = false; nuevasVersiones++; }
    x.documentos.push({ tipo: d.tipo, archivo: d.archivo, sha256: d.sha256, version: vigente ? vigente.version + 1 : 1, prevSha256: vigente ? vigente.sha256 : null, vigente: true, registrado: fecha, origenExtraccion: d.origenExtraccion, campos: d.campos });
  }
  x.hallazgos = hallazgos.map((h) => ({ ...h, auditoria: fecha }));
  const est = estadosDesdeAuditoria({ documentos, hallazgos });
  for (const r of x.requisitos) {
    if (!(r.id in est)) continue;
    r.estado = est[r.id];
    r.origen = 'Auditoría documental';
    r.nota = r.estado === 'acreditado' ? 'Documento presente y consistente con los demás documentos (auditoría por reglas).'
      : r.estado === 'verificacion_especializada' ? 'Sin inconsistencias documentales; el cumplimiento regulatorio requiere verificación especializada.'
      : r.estado === 'pendiente' ? 'Documento o evidencia faltante según la auditoría.' : 'Inconsistencias detectadas: ver hallazgos de la auditoría.';
  }
  const anterior = (x.auditorias || []).at(-1) || null;
  x.auditorias = [...(x.auditorias || []), { fecha, etiqueta, resumen, origenExtraccion, hallazgos: hallazgos.map((h) => ({ campo: h.campo, documento: h.documento, gravedad: h.gravedad, tipo: h.tipo })) }];
  const ev = (evento, nombre) => { if (!x.trazabilidad.some((t) => t.evento === evento && t.fecha === fecha)) x.trazabilidad.push({ evento, nombre, fecha, tipo: 'respaldado', detalle: etiqueta }); };
  ev(5, 'Registro documental');
  ev(6, 'Auditoría');
  if (resumen.inconsistencias > 0) ev(7, 'Detección de inconsistencias');
  if (nuevasVersiones > 0) ev(8, 'Registro de versiones corregidas');
  x.version += 1;
  x.actualizado = fecha;
  x.historial.push({ fecha, accion: `Auditoría documental: ${etiqueta}`, detalle: `${documentos.length} documento(s), ${resumen.criticos} crítico(s), ${resumen.altos} alto(s), ${resumen.medios} medio(s)${nuevasVersiones ? `, ${nuevasVersiones} versión(es) corregida(s)` : ''}. Versión ${x.version}.${anterior ? ` Antes: ${anterior.resumen.criticos} crítico(s).` : ''}` });
  persist();
  return x;
}

// Cola que serializa las escrituras en la cadena local: cada entrada se calcula sobre la cadena ACTUAL
// (evita entradas con el mismo índice si el usuario pulsa dos veces seguidas).
let colaLocal = Promise.resolve();

/** Calcula y agrega una entrada a la cadena de hashes LOCAL (respaldo; no es blockchain). */
export function registrarEvidenciaLocal(expedienteId, datos) {
  const tarea = colaLocal.then(async () => {
    const x = expediente(expedienteId);
    if (!x) throw new Error('Expediente no encontrado');
    if (datos.docHash && (x.registroLocal || []).some((e) => e.docHash === String(datos.docHash).toLowerCase().replace(/^0x/, ''))) return null; // ya registrada
    const { nuevaEntradaLocal } = await import('../domain/verificacion.js');
    const entrada = await nuevaEntradaLocal(x.registroLocal || [], datos);
    agregarEntradaLocal(expedienteId, entrada);
    return entrada;
  });
  colaLocal = tarea.catch(() => {});
  return tarea;
}

function agregarEntradaLocal(expedienteId, entrada) {
  const x = expediente(expedienteId);
  if (!x) throw new Error('Expediente no encontrado');
  x.registroLocal = [...(x.registroLocal || []), entrada];
  x.historial.push({ fecha: entrada.fecha, accion: 'Evidencia local registrada', detalle: `Cadena de hashes local, entrada ${entrada.indice}${entrada.docHash ? ` · huella ${entrada.docHash.slice(0, 12)}…` : ''}.` });
  persist();
}

/** Registra (o actualiza) una transacción blockchain real asociada al expediente. */
export function registrarTransaccion(expedienteId, t) {
  const x = expediente(expedienteId);
  if (!x) throw new Error('Expediente no encontrado');
  x.blockchain ||= [];
  const i = x.blockchain.findIndex((b) => b.tx === t.tx);
  if (i >= 0) x.blockchain[i] = { ...x.blockchain[i], ...t };
  else {
    x.blockchain.push(t);
    x.historial.push({ fecha: new Date().toISOString(), accion: `Transacción ${t.tipo === 'evento' ? 'de evento' : 'de evidencia'} enviada a ${t.redNombre}`, detalle: `tx ${t.tx.slice(0, 14)}…` });
  }
  persist();
}

/** Registra un evento de trazabilidad declarado (logístico o documental). */
export function registrarEventoTrazabilidad(expedienteId, { evento, nombre, tipo = 'declarado', nota = null, tx = null }) {
  const x = expediente(expedienteId);
  if (!x) throw new Error('Expediente no encontrado');
  const fecha = new Date().toISOString();
  x.trazabilidad.push({ evento, nombre, fecha, tipo, nota, tx });
  x.historial.push({ fecha, accion: `Evento registrado: ${nombre}`, detalle: tipo === 'respaldado' ? 'Respaldado por evidencia en blockchain.' : 'Evento declarado (sin verificación física).' });
  persist();
}

/** Guarda el diagnóstico financiero (M11) del expediente. Los valores son simulados salvo que se indique. */
export function guardarFinanzas(expedienteId, resumen) {
  const x = expediente(expedienteId);
  if (!x) throw new Error('Expediente no encontrado');
  const fecha = new Date().toISOString();
  x.finanzas = { fecha, ...resumen };
  x.historial.push({ fecha, accion: 'Diagnóstico financiero guardado', detalle: `${resumen.mercado} · exposición evitable potencial USD ${resumen.exposicionEvitable.toLocaleString('es-PE')} (simulado).` });
  persist();
}
