// M12 — Diagnóstico preembarque e informe imprimible.
import { h, icon, origen, chipDiagnostico, chipEstado, barra, vacio } from '../ui/dom.js';
import { cargarTodos } from '../state/datos.js';
import { consolidar } from '../domain/diagnostico.js';
import { atractivo, admisibilidad, preparacion, recomendar } from '../domain/mercados.js';
import { resumenRequisitos, diagnostico as diag } from '../domain/expediente.js';
import * as chain from '../core/chain.js';
import * as store from '../state/store.js';

const NOMBRE = { KR: 'Corea del Sur', DE: 'Alemania' };
const usd = (n) => `USD ${Math.round(n).toLocaleString('es-PE')}`;

export async function render(root) {
  const empresa = store.empresaActiva();
  const exps = empresa ? store.expedientesDe(empresa.id) : [];
  if (!exps.length) return root.append(vacio('No hay expedientes.', 'Crea un expediente en la sección Empresa.'));
  const params = new URLSearchParams(location.hash.split('?')[1] || '');
  const x = store.expediente(params.get('exp')) || exps[0];
  const [ct, acuerdos] = await cargarTodos('comtrade', 'acuerdos');
  const enRed = await chain.leerExpediente(x.publicId).catch((e) => ({ disponible: false, motivo: e.message }));

  // Recomendación de mercado con el mismo motor de M2 (uso convencional por defecto)
  const a = atractivo(ct.mercados);
  const dims = Object.fromEntries(['KR', 'DE'].map((k) => {
    const e = exps.find((o) => o.mercado.codigo === k && o.producto.id === x.producto.id);
    return [k, { nombre: NOMBRE[k], atractivo: a[k], admisibilidad: admisibilidad(k, x.producto, 'pulpa_industrial'), preparacion: e ? preparacion(e, resumenRequisitos(e.requisitos), diag(e)) : preparacion(null) }];
  }));
  const rec = recomendar(dims);
  const d = consolidar(x, { recomendacion: rec, acuerdo: acuerdos[x.mercado.codigo], enRed });
  const peru = ct.mercados[x.mercado.codigo]?.peru;
  const fechaInforme = new Date().toLocaleString('es-PE');

  const seccion = (titulo, ...contenido) => h('section', { class: 'card informe__seccion' }, h('h2', {}, titulo), ...contenido);
  const fila = (k, v) => h('div', { class: 'dato' }, h('dt', {}, k), h('dd', {}, v));

  root.append(
    h('section', { class: 'cabecera no-imprimir' },
      h('div', {}, h('p', { class: 'sobretitulo' }, 'Diagnóstico preembarque'), h('h1', {}, '¿Está lista la operación para embarcar?'), h('p', { class: 'muted' }, 'Consolida mercado, clasificación, requisitos, documentos, evidencias y exposición económica.')),
      h('div', { class: 'row' },
        h('label', { class: 'campo' }, 'Expediente', h('select', { onchange: (e) => { location.hash = `#/diagnostico?exp=${encodeURIComponent(e.target.value)}`; } }, exps.map((e) => h('option', { value: e.id, selected: e.id === x.id }, `${e.id} · ${e.mercado.pais}`)))),
        h('button', { type: 'button', class: 'btn', onclick: () => window.print() }, 'Imprimir o guardar informe (PDF)'))),

    h('article', { class: 'informe' },
      h('header', { class: 'informe__cab' },
        h('div', {}, h('p', { class: 'sobretitulo' }, 'Pasaporte Exportador IA · Informe de diagnóstico preembarque'), h('h1', { class: 'mono-titulo' }, x.publicId),
          h('p', { class: 'muted' }, `${empresa.razonSocial} · ${x.producto.nombreComercial} → ${x.mercado.pais} (${x.mercado.ciudad})`), h('p', { class: 'small muted' }, `Generado: ${fechaInforme} · Versión del expediente ${x.version} · `, origen(x.origenDatos))),
        h('div', { class: `estado-global estado-global--${d.estado.clave}` }, h('span', { class: 'small' }, 'Estado'), h('strong', {}, d.estado.texto), barra(d.preparacion, 'Preparación'))),
      h('p', { class: 'aviso' }, icon('alerta'), d.aviso),

      h('div', { class: 'grid-2' },
        seccion('1. Mercado recomendado',
          h('p', {}, rec.mercado ? h('strong', {}, NOMBRE[rec.mercado]) : 'Ningún mercado sin resolver la admisibilidad.', ' ', origen('Simulado')),
          h('ul', { class: 'lista small' }, rec.notas.map((n) => h('li', {}, n))),
          peru ? h('p', { class: 'small' }, `Oportunidad en ${x.mercado.pais}: Perú es el proveedor n.° ${peru.ranking} (${peru.participacion} %) en la categoría HS 081190 (${ct.mercados[x.mercado.codigo].proveedoresAnio}, UN Comtrade). Dato de categoría, no exclusivo del producto.`) : null),
        seccion('2. Clasificación arancelaria candidata',
          h('dl', { class: 'datos' },
            x.clasificacion?.declarada ? fila('Declarada en el caso', x.clasificacion.declarada) : null,
            fila('Subpartida nacional', x.clasificacion?.nacional10 || h('span', { class: 'nd' }, 'Sin candidata registrada (ver Clasificación)')),
            fila('Destino', x.clasificacion?.destino || h('span', { class: 'nd' }, 'No disponible')),
            fila('Estado', chipEstado(x.clasificacion?.estado || 'pendiente'))))),

      h('div', { class: 'grid-2' },
        seccion('3. Requisitos regulatorios',
          h('p', { class: 'small' }, `${d.requisitos.total - d.requisitos.pendientes.length} de ${d.requisitos.total} acreditados o no aplicables.`),
          d.requisitos.pendientes.length ? h('ul', { class: 'lista small' }, d.requisitos.pendientes.map((r) => h('li', {}, r.nombre, ' — ', chipEstado(r.estado)))) : h('p', { class: 'ok-msg' }, 'Sin requisitos pendientes en el checklist.')),
        seccion('4. Beneficios arancelarios potenciales',
          d.beneficio ? h('dl', { class: 'datos' }, fila('Acuerdo', d.beneficio.acuerdo), fila('Arancel general', `${d.beneficio.general} %`), fila('Arancel preferencial', [`${d.beneficio.preferencial} %`, d.beneficio.estimado ? [' ', origen('Simulado')] : null])) : vacio('No disponible.'),
          d.finanzas ? h('p', { class: 'small' }, `Ahorro arancelario potencial para el importador: ${usd(d.finanzas.ahorroArancelario)} (simulado). Condicionado a la prueba de origen y a la regla de origen.`) : null)),

      h('div', { class: 'grid-2' },
        seccion('5. Documentos e inconsistencias',
          h('p', { class: 'small' }, `${d.auditorias} auditoría(s) · ${d.hallazgosAbiertos} hallazgo(s) abiertos · ${d.inconsistenciasCriticas.length} crítico(s).`),
          d.inconsistenciasCriticas.length ? h('ul', { class: 'lista small' }, d.inconsistenciasCriticas.map((i) => h('li', {}, `${i.campo} — ${i.documento}: «${i.valor ?? '—'}» vs. «${i.referencia ?? '—'}»`))) : null,
          d.documentosFaltantes.length ? [h('h3', {}, 'Documentos faltantes o por verificar'), h('ul', { class: 'lista small' }, d.documentosFaltantes.map((f) => h('li', {}, f.nombre, ' — ', chipEstado(f.estado))))] : h('p', { class: 'ok-msg' }, 'Sin documentos faltantes.')),
        seccion('6. Evidencias y verificación blockchain',
          h('dl', { class: 'datos' },
            fila('Documentos vigentes / versiones', `${d.evidencias.documentosVigentes} / ${d.evidencias.versiones}`),
            fila('Evidencia local (cadena de hashes local)', `${d.evidencias.locales} entrada(s)`),
            fila('Blockchain (testnet)', d.blockchain.nivel === 'sin_red' ? d.blockchain.texto : `${d.blockchain.vigentesEnRed} de ${d.evidencias.documentosVigentes} documento(s) vigente(s) registrados en la red`)),
          h('p', { class: 'small muted' }, 'La blockchain prueba integridad y fecha de registro; no la veracidad del contenido ni la identidad legal del emisor.'))),

      seccion('7. Exposición económica',
        d.finanzas ? h('dl', { class: 'datos' },
          fila('Utilidad planificada / con errores', `${usd(d.finanzas.utilidadPlanificada)} / ${usd(d.finanzas.utilidadErrores)}`),
          fila('Impacto de una retención', `${usd(d.finanzas.impactoRetencion)} (valor de la mercancía ${usd(d.finanzas.valorMercancia)})`),
          fila('Exposición evitable potencial', [usd(d.finanzas.exposicionEvitable), ' ', origen('Simulado')])) : vacio('No calculada.', 'Usa el Simulador financiero y guarda el diagnóstico.')),

      seccion('8. Acciones correctivas priorizadas',
        h('ol', { class: 'acciones' }, d.acciones.map((ac) => h('li', { class: `accion accion--${ac.nivel}` }, ac.texto, h('span', { class: 'muted small' }, ` (${ac.origen})`))))),

      h('footer', { class: 'informe__pie small muted' }, 'Pasaporte Exportador IA — prototipo NEXATON ADEX 2026. Empresa y documentos del caso: ficticios. Este informe no reemplaza la validación de SUNAT, SENASA, DIGESA, las autoridades del país de destino ni de un agente de aduanas.')),
  );
}
