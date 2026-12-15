// M7 — Auditoría documental: carga de PDF, extracción (IA real o modo demostrativo rotulado),
// motor de reglas, hallazgos con evidencia y comparación entre auditorías (escenario A vs. B).
import { h, icon, origen, chipEstado, vacio, fechaCorta } from '../ui/dom.js';
import { sha256Hex, shortHash } from '../core/hash.js';
import { extraerCampos, ETIQUETAS } from '../domain/extraccion.js';
import { auditar } from '../domain/auditoria.js';
import { TIPOS_DOCUMENTO, diagnostico } from '../domain/expediente.js';
import { estadoIA, extraerConIA } from '../core/ai-client.js';
import * as store from '../state/store.js';

const TIPOS = ['factura_comercial', 'packing_list', 'certificado_sanitario', 'prueba_origen', 'informe_laboratorio'];
const GRAV = { critica: ['critico', 'Crítica'], alta: ['critico', 'Alta'], media: ['medio', 'Media'] };
const NOMBRE_CAMPO = { numeroDocumento: 'N.º de documento', fechaEmision: 'Fecha de emisión', fechaEmbarque: 'Fecha de embarque', vigenciaHasta: 'Válido hasta', referenciaFactura: 'Referencia factura', exportador: 'Exportador', importador: 'Importador', producto: 'Producto', codigoArancelario: 'Subpartida', lote: 'Lote', cantidad: 'Cantidad', pesoNeto: 'Peso neto', pesoBruto: 'Peso bruto', paisOrigen: 'País de origen', paisDestino: 'País de destino', incoterm: 'Incoterm', analisisRealizados: 'Análisis realizados', resultadoAnalisis: 'Resultado', version: 'Versión', reemplazaA: 'Reemplaza a', firmadoPor: 'Firmado por', valorTotal: 'Valor total' };

let manifiesto = null;
async function cargarManifiesto() {
  manifiesto ??= await (await fetch(new URL('../../data/demo/documentos.json', import.meta.url))).json();
  return manifiesto;
}

export async function render(root, { rerender, mensaje } = {}) {
  const man = await cargarManifiesto();
  const ia = await estadoIA();
  const empresa = store.empresaActiva();
  const exps = empresa ? store.expedientesDe(empresa.id) : [];
  let expId = exps.find((x) => x.id === man.expediente)?.id || exps[0]?.id;
  /** slots[tipo] = { archivo, bytes, origen: 'demo'|'usuario' } */
  let slots = {};
  let etiqueta = 'Documentos cargados por el usuario';
  let resultado = null;

  const tablaSlots = h('tbody');
  const zonaResultado = h('div', { class: 'zona' });
  const estadoProceso = h('p', { class: 'form-msg', role: 'status', 'aria-live': 'polite' });

  const pintarSlots = () => {
    tablaSlots.replaceChildren(...TIPOS.map((t) => {
      const s = slots[t];
      const input = h('input', { type: 'file', accept: 'application/pdf,.pdf', 'aria-label': `Cargar ${TIPOS_DOCUMENTO[t].nombre}`, onchange: async (e) => {
        const f = e.target.files[0];
        if (!f) return;
        slots[t] = { archivo: f.name, bytes: await f.arrayBuffer(), origen: 'usuario' };
        etiqueta = 'Documentos cargados por el usuario';
        resultado = null; pintarSlots(); zonaResultado.replaceChildren();
      } });
      return h('tr', {},
        h('td', {}, h('strong', {}, TIPOS_DOCUMENTO[t].nombre)),
        h('td', {}, s ? [s.archivo, ' ', s.origen === 'demo' ? origen('Escenario ficticio') : origen('Ingresado por el usuario')] : h('span', { class: 'nd' }, 'Sin documento')),
        h('td', {}, h('label', { class: 'btn btn--secundario btn--chico' }, s ? 'Reemplazar PDF' : 'Cargar PDF', input)),
        h('td', {}, s ? h('button', { type: 'button', class: 'btn-link', onclick: () => { delete slots[t]; resultado = null; pintarSlots(); zonaResultado.replaceChildren(); } }, 'Quitar') : null));
    }));
  };

  const cargarEscenario = async (clave) => {
    const esc = man.escenarios[clave];
    estadoProceso.textContent = `Cargando ${esc.titulo}…`;
    slots = {};
    for (const d of esc.documentos) {
      const bytes = await (await fetch(new URL(`../../${esc.ruta}${d.archivo}`, import.meta.url))).arrayBuffer();
      slots[d.tipo] = { archivo: d.archivo, bytes, origen: 'demo' };
    }
    etiqueta = esc.titulo;
    resultado = null;
    pintarSlots();
    zonaResultado.replaceChildren();
    estadoProceso.textContent = `${esc.documentos.length} documento(s) ficticios cargados. Presiona "Auditar documentos".`;
  };

  const procesar = async () => {
    const x = store.expediente(expId);
    if (!x) return;
    const tipos = Object.keys(slots);
    if (!tipos.length) { estadoProceso.textContent = 'Carga al menos un documento.'; return; }
    const { extractPdfText } = await import('../core/pdf.js');
    const docs = [];
    for (const t of tipos) {
      const s = slots[t];
      estadoProceso.textContent = `Procesando ${TIPOS_DOCUMENTO[t].nombre}…`;
      const sha = await sha256Hex(s.bytes);
      let texto = null, ilegible = false, error = null;
      try {
        const r = await extractPdfText(s.bytes);
        texto = r.text; ilegible = r.probablyScanned;
      } catch (e) { error = e.message; ilegible = true; }
      let extr = null, origenExtraccion = null, advertencias = [];
      if (ia.disponible) {
        const r = await extraerConIA(s.bytes, t, s.archivo);
        if (r.ok) { extr = { campos: r.campos }; origenExtraccion = `Generado por IA (${r.modelo})`; advertencias = r.advertencias; ilegible = r.ilegible; }
        else advertencias.push(`IA no disponible (${r.motivo}); se usó la extracción local.`);
      }
      if (!extr) { extr = extraerCampos(texto || ''); origenExtraccion = 'Modo demostrativo — extracción local por reglas (sin IA)'; }
      docs.push({ tipo: t, archivo: s.archivo, sha256: sha, campos: extr.campos, ilegible: ilegible && !Object.values(extr.campos).some((c) => c.valor), origenExtraccion, advertencias, error });
    }
    const auditoria = auditar({ documentos: docs, mercado: x.mercado.codigo, estadoFisico: /fresc/i.test(`${x.producto.estadoFisico || ''} ${x.producto.nombreComercial || ''}`) ? 'fresco' : 'congelado' });
    resultado = { docs, ...auditoria };
    estadoProceso.textContent = 'Auditoría completada.';
    pintarResultado();
  };

  const tarjetaHallazgo = (hz) => {
    const [nv, txt] = GRAV[hz.gravedad];
    return h('article', { class: `hallazgo hallazgo--${nv}` },
      h('div', { class: 'hallazgo__cab' }, h('span', { class: `chip chip--${nv}` }, txt), h('span', { class: 'chip chip--neutro' }, hz.tipo === 'requisito' ? 'Requisito pendiente' : hz.tipo === 'advertencia' ? 'Advertencia' : 'Inconsistencia'), h('strong', {}, hz.campo), h('span', { class: 'muted small' }, `${hz.id} · ${hz.documento}`)),
      h('dl', { class: 'datos' },
        h('div', { class: 'dato' }, h('dt', {}, 'Valor encontrado'), h('dd', {}, hz.valor ?? '—')),
        h('div', { class: 'dato' }, h('dt', {}, 'Valor de referencia'), h('dd', {}, hz.referencia ?? '—')),
        h('div', { class: 'dato' }, h('dt', {}, 'Evidencia del documento'), h('dd', {}, hz.evidencia ? h('q', { class: 'evidencia' }, hz.evidencia) : h('span', { class: 'nd' }, 'No aplica'))),
        h('div', { class: 'dato' }, h('dt', {}, 'Posible consecuencia'), h('dd', {}, hz.consecuencia)),
        h('div', { class: 'dato' }, h('dt', {}, 'Acción correctiva'), h('dd', { class: 'accion-sug' }, hz.accion))));
  };

  const pintarResultado = () => {
    const x = store.expediente(expId);
    const { docs, hallazgos, resumen } = resultado;
    zonaResultado.replaceChildren(
      h('section', { class: 'card' },
        h('h2', {}, icon('alerta'), 'Resultado de la auditoría'),
        h('div', { class: 'resumen-aud' },
          h('div', { class: 'kpi kpi--critico' }, h('div', { class: 'kpi__titulo' }, 'Críticos'), h('div', { class: 'kpi__valor' }, String(resumen.criticos))),
          h('div', { class: 'kpi kpi--medio' }, h('div', { class: 'kpi__titulo' }, 'Altos'), h('div', { class: 'kpi__valor' }, String(resumen.altos))),
          h('div', { class: 'kpi kpi--medio' }, h('div', { class: 'kpi__titulo' }, 'Medios'), h('div', { class: 'kpi__valor' }, String(resumen.medios))),
          h('div', { class: 'kpi' }, h('div', { class: 'kpi__titulo' }, 'Requisitos pendientes'), h('div', { class: 'kpi__valor' }, String(resumen.requisitos)))),
        hallazgos.length ? null : h('p', { class: 'ok-msg' }, icon('check'), 'Sin inconsistencias documentales detectadas dentro del alcance evaluado. Los requisitos regulatorios (tipo de certificado, LMR por sustancia, clasificación) siguen requiriendo verificación especializada.'),
        h('p', { class: 'muted small' }, 'Comparaciones, normalización de unidades y gravedad calculadas por reglas deterministas (js/domain/auditoria.js). La extracción solo aporta los campos.'),
        h('button', { type: 'button', class: 'btn', onclick: () => {
          store.registrarAuditoria(x.id, { etiqueta, documentos: docs.map((d) => ({ tipo: d.tipo, archivo: d.archivo, sha256: d.sha256, campos: d.campos, origenExtraccion: d.origenExtraccion })), hallazgos, resumen, origenExtraccion: docs[0]?.origenExtraccion });
          rerender?.({ mensaje: `Auditoría registrada en ${x.id}.` });
        } }, `Registrar resultados en ${x.id}`)),
      hallazgos.length ? h('section', { class: 'card' }, h('h2', {}, `Hallazgos (${hallazgos.length})`), h('div', { class: 'hallazgos' }, hallazgos.map(tarjetaHallazgo))) : null,
      h('section', { class: 'card' },
        h('h2', {}, icon('doc'), 'Datos extraídos por documento'),
        docs.map((d) => h('details', { class: 'extraccion' },
          h('summary', {}, h('strong', {}, TIPOS_DOCUMENTO[d.tipo].nombre), ' · ', d.archivo, ' · ', h('span', { class: 'mono small' }, shortHash(d.sha256, 8)), ' ', origen(d.origenExtraccion.startsWith('Generado por IA') ? 'Generado por IA' : 'Modo demostrativo')),
          h('p', { class: 'muted small' }, d.origenExtraccion),
          d.ilegible ? h('p', { class: 'form-msg form-msg--error' }, 'Documento sin texto legible: requiere revisión manual o lectura visual por IA.') : null,
          d.advertencias?.length ? h('ul', { class: 'lista small' }, d.advertencias.map((a) => h('li', {}, a))) : null,
          h('div', { class: 'tabla-wrap' }, h('table', { class: 'tabla' },
            h('thead', {}, h('tr', {}, h('th', {}, 'Campo'), h('th', {}, 'Valor'), h('th', {}, 'Evidencia'))),
            h('tbody', {}, Object.keys(ETIQUETAS).filter((c) => d.campos[c]?.valor).map((c) => h('tr', {}, h('td', {}, NOMBRE_CAMPO[c] || c), h('td', {}, d.campos[c].valor), h('td', { class: 'small muted' }, d.campos[c].evidencia || '—'))))))))),
    );
  };

  const comparacion = () => {
    const x = store.expediente(expId);
    const aud = x?.auditorias || [];
    if (aud.length < 2) return null;
    const [a, b] = aud.slice(-2);
    const clave = (hz) => `${hz.campo}|${hz.documento}`;
    const subsanados = a.hallazgos.filter((hz) => !b.hallazgos.some((o) => clave(o) === clave(hz)));
    const pendientesReg = x.requisitos.filter((r) => r.estado === 'verificacion_especializada');
    return h('section', { class: 'card comparacion' },
      h('h2', {}, icon('check'), 'Antes y después'),
      h('div', { class: 'tabla-wrap' }, h('table', { class: 'tabla' },
        h('thead', {}, h('tr', {}, h('th', {}, ''), h('th', {}, `Antes · ${a.etiqueta}`), h('th', {}, `Después · ${b.etiqueta}`))),
        h('tbody', {}, [['Críticos', 'criticos'], ['Altos', 'altos'], ['Medios', 'medios'], ['Requisitos pendientes', 'requisitos']].map(([n, k]) => h('tr', {}, h('td', {}, n), h('td', {}, String(a.resumen[k])), h('td', {}, String(b.resumen[k]))))))),
      h('h3', {}, `Inconsistencias subsanadas (${subsanados.length})`),
      subsanados.length ? h('ul', { class: 'lista small' }, subsanados.map((s) => h('li', {}, `${s.campo} — ${s.documento}`))) : h('p', { class: 'muted small' }, 'Ninguna.'),
      h('h3', {}, `Requisitos regulatorios aún por verificar (${pendientesReg.length})`),
      h('ul', { class: 'lista small' }, pendientesReg.map((r) => h('li', {}, r.nombre))),
      h('p', { class: 'muted small' }, 'Subsanar las inconsistencias documentales no equivale a cumplir los requisitos regulatorios: estos requieren verificación especializada.'));
  };

  const historialDocs = () => {
    const x = store.expediente(expId);
    if (!x?.documentos?.length) return null;
    return h('section', { class: 'card' },
      h('h2', {}, icon('doc'), 'Documentos registrados y versiones'),
      h('div', { class: 'tabla-wrap' }, h('table', { class: 'tabla' },
        h('thead', {}, h('tr', {}, h('th', {}, 'Documento'), h('th', {}, 'Versión'), h('th', {}, 'Archivo'), h('th', {}, 'Huella SHA-256'), h('th', {}, 'Versión anterior'), h('th', {}, 'Estado'))),
        h('tbody', {}, x.documentos.map((d) => h('tr', {}, h('td', {}, TIPOS_DOCUMENTO[d.tipo]?.nombre || d.tipo), h('td', {}, `v${d.version}`), h('td', { class: 'small' }, d.archivo), h('td', { class: 'mono small', title: d.sha256 }, shortHash(d.sha256, 8)), h('td', { class: 'mono small' }, d.prevSha256 ? shortHash(d.prevSha256, 8) : '—'), h('td', {}, d.vigente ? h('span', { class: 'chip chip--ok' }, 'Vigente') : h('span', { class: 'chip chip--neutro' }, 'Reemplazada'))))))),
      h('p', { class: 'muted small' }, 'Huella criptográfica real (SHA-256) calculada en este dispositivo · evidencia local. El registro en blockchain se habilita en la etapa 5.'));
  };

  if (!exps.length) return root.append(vacio('No hay expedientes.', 'Crea un expediente en la sección Empresa.'));
  const x0 = store.expediente(expId);
  root.append(
    h('section', { class: 'cabecera' }, h('div', {}, h('p', { class: 'sobretitulo' }, 'Auditoría documental'), h('h1', {}, '¿Nuestros documentos son consistentes?'), h('p', { class: 'muted' }, 'La IA interpreta los documentos; las reglas comparan y deciden.'))),
    mensaje ? h('p', { class: 'form-msg form-msg--ok', role: 'status' }, mensaje) : null,
    h('p', { class: 'aviso' }, icon('alerta'), ia.disponible ? `IA real disponible (${ia.modelo}). Los documentos se tratan como datos no confiables.` : `Modo demostrativo: ${ia.motivo}. La extracción se hace localmente por reglas y se rotula como tal.`),
    h('section', { class: 'card' },
      h('div', { class: 'form-fila' },
        h('label', { class: 'campo' }, 'Expediente', h('select', { onchange: (e) => { expId = e.target.value; rerender?.(); } }, exps.map((x) => h('option', { value: x.id, selected: x.id === expId }, `${x.id} · ${x.producto.nombreComercial} → ${x.mercado.pais}`)))),
        h('div', { class: 'campo' }, 'Diagnóstico actual', h('div', {}, chipEstado(diagnostico(x0).clave === 'bloqueado' ? 'inconsistencia' : 'pendiente'), ' ', h('span', { class: 'small muted' }, diagnostico(x0).texto)))),
      h('div', { class: 'row' },
        h('button', { type: 'button', class: 'btn btn--secundario', onclick: () => cargarEscenario('A') }, 'Cargar escenario A (con errores)'),
        h('button', { type: 'button', class: 'btn btn--secundario', onclick: () => cargarEscenario('B') }, 'Cargar escenario B (subsanado)')),
      h('p', { class: 'muted small' }, 'Documentos ficticios de demostración (no imitan formatos oficiales). También puedes cargar tus propios PDF por tipo de documento.'),
      h('div', { class: 'tabla-wrap' }, h('table', { class: 'tabla' }, h('thead', {}, h('tr', {}, h('th', {}, 'Tipo'), h('th', {}, 'Archivo'), h('th', {}, ''), h('th', {}, ''))), tablaSlots)),
      h('button', { type: 'button', class: 'btn', onclick: procesar }, 'Auditar documentos'),
      estadoProceso),
    zonaResultado,
    comparacion(),
    historialDocs(),
  );
  pintarSlots();
}
