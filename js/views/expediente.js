// M5 — Pasaporte técnico digital (vista del expediente) y listado de expedientes.
import { h, icon, origen, chipEstado, chipDiagnostico, valor, barra, fechaCorta, vacio } from '../ui/dom.js';
import { resumenRequisitos, diagnostico, TIPOS_DOCUMENTO } from '../domain/expediente.js';
import * as store from '../state/store.js';
import { cargarDatos } from '../state/datos.js';
import { cita } from '../ui/dom.js';

const EVENTOS = ['Creación del expediente', 'Identificación del lote', 'Procesamiento de la pulpa', 'Almacenamiento congelado', 'Registro documental', 'Auditoría', 'Detección de inconsistencias', 'Registro de versiones corregidas', 'Preparación del embarque', 'Salida de origen', 'Llegada al destino', 'Inspección aduanera', 'Recepción por el importador'];

const fila = (etiqueta, contenido, extra) => h('div', { class: 'dato' }, h('dt', {}, etiqueta), h('dd', {}, contenido, extra ? [' ', extra] : null));

export function renderLista(root) {
  const empresa = store.empresaActiva();
  const exps = empresa ? store.expedientesDe(empresa.id) : [];
  root.append(
    h('section', { class: 'cabecera' },
      h('div', {}, h('p', { class: 'sobretitulo' }, 'Pasaportes técnicos'), h('h1', {}, 'Expedientes de exportación'), h('p', { class: 'muted' }, empresa ? empresa.razonSocial : '')),
      h('a', { class: 'btn', href: '#/empresa' }, 'Nuevo expediente')),
    exps.length ? h('div', { class: 'tarjetas' }, exps.map((x) => {
      const r = resumenRequisitos(x.requisitos);
      return h('a', { class: 'card tarjeta-exp', href: `#/expediente/${encodeURIComponent(x.id)}` },
        h('div', { class: 'mono small muted' }, x.id),
        h('h3', {}, x.producto.nombreComercial),
        h('p', { class: 'muted' }, `${x.mercado.pais} · ${x.mercado.ciudad}`),
        barra(r.preparacion),
        h('div', {}, chipDiagnostico(diagnostico(x))));
    })) : vacio('Aún no hay expedientes para esta empresa.', 'Crea uno desde la sección Empresa.'),
  );
}

export async function render(root, id) {
  const x = store.expediente(id);
  if (!x) return root.append(vacio('Expediente no encontrado.', 'Puede haber sido creado en otro navegador. Los expedientes se guardan solo en este dispositivo.'));
  const empresa = store.obtener().empresas.find((e) => e.id === x.empresaId);
  const r = resumenRequisitos(x.requisitos);
  const d = diagnostico(x);
  const cumplidosEventos = new Set((x.trazabilidad || []).map((t) => t.evento));
  const acuerdos = await cargarDatos('acuerdos').catch(() => null);
  const ac = acuerdos?.[x.mercado.codigo];

  root.append(
    h('section', { class: 'cabecera' },
      h('div', {},
        h('p', { class: 'sobretitulo' }, 'Pasaporte técnico digital'),
        h('h1', { class: 'mono-titulo' }, x.publicId),
        h('p', { class: 'muted' }, `${x.producto.nombreComercial} → ${x.mercado.pais} (${x.mercado.ciudad})`, x.escenario ? ` · Escenario ${x.escenario}` : '', ' · ', origen(x.origenDatos))),
      h('div', { class: 'cabecera__estado' }, chipDiagnostico(d), barra(r.preparacion, 'Preparación del expediente'), h('a', { class: 'small', href: `#/diagnostico?exp=${encodeURIComponent(x.id)}` }, 'Ver diagnóstico preembarque e informe →'))),

    h('p', { class: 'aviso' }, icon('alerta'), 'Herramienta de apoyo empresarial. No es un certificado oficial ni una autorización de exportación; la clasificación y los requisitos requieren validación especializada.'),

    h('div', { class: 'grid-2' },
      h('section', { class: 'card' },
        h('h2', {}, 'Datos de la operación'),
        h('dl', { class: 'datos' },
          fila('Exportador', empresa?.razonSocial ?? valor(null), empresa ? origen(empresa.origenDatos) : null),
          fila('Producto', x.producto.nombreComercial, x.producto.nombreCientifico ? h('em', { class: 'muted' }, `(${x.producto.nombreCientifico})`) : null),
          fila('Mercado de destino', `${x.mercado.pais} — ${x.mercado.ciudad}`),
          fila('Importador', valor(x.mercado.importador), h('span', { class: 'muted small' }, '(no se publica)')),
          fila('Lote', valor(x.lote?.codigo), x.lote?.codigo ? h('span', { class: 'muted small' }, x.lote.publicable ? '(publicable)' : '(no publicable)') : null),
          fila('Cantidades', x.cantidades ? `${x.cantidades.bultos} ${x.cantidades.descripcion}` : valor(null)),
          fila('Peso neto / bruto', x.pesos?.neto ? `${x.pesos.neto.toLocaleString('es-PE')} / ${x.pesos.bruto?.toLocaleString('es-PE') ?? '—'} ${x.pesos.unidad}` : valor(null)),
          fila('Conservación', valor(x.conservacion)),
          fila('Transporte', valor(x.transporte)),
          fila('Versión del expediente', String(x.version)),
        )),
      h('section', { class: 'card' },
        h('h2', {}, 'Clasificación arancelaria'),
        h('dl', { class: 'datos' },
          x.clasificacion?.declarada ? fila('Declarada', x.clasificacion.declarada, origen(x.clasificacion.origenDatos)) : null,
          fila('Código HS (6 dígitos)', valor(x.clasificacion?.hs6)),
          fila('Subpartida nacional (10 dígitos)', valor(x.clasificacion?.nacional10)),
          fila('Nomenclatura del destino', valor(x.clasificacion?.destino)),
          fila('Estado', chipEstado(x.clasificacion?.estado || 'pendiente'))),
        x.clasificacion?.nota ? h('p', { class: 'muted small' }, x.clasificacion.nota) : null,
        h('h2', {}, 'Beneficios arancelarios'),
        ac ? h('div', { class: 'beneficio' },
          h('strong', {}, ac.acuerdo), ' ', origen('Fuente oficial'),
          h('dl', { class: 'datos' },
            fila('Línea de destino', h('span', { class: 'mono' }, ac.linea)),
            fila('Arancel general / base', `${ac.arancelBase.valor} %`),
            fila('Arancel preferencial', `${ac.preferencial.valor} %`, ac.preferencial.origen === 'Estimación' ? origen('Simulado') : null),
            fila('Condición clave', ac.condiciones[0].texto)),
          h('p', { class: 'small' }, cita(ac.arancelBase.fuente, acuerdos.fuentes)),
          h('p', { class: 'small' }, h('a', { href: '#/requisitos' }, 'Ver requisitos y condiciones completas →'))) : null,
        (ac ? [] : x.beneficios || []).map((b) => h('div', { class: 'beneficio' },
          h('strong', {}, b.acuerdo), ' ', b.origenDatos ? origen(b.origenDatos) : null,
          h('dl', { class: 'datos' }, fila('Arancel general', valor(b.arancelGeneral, ' %')), fila('Arancel preferencial', valor(b.arancelPreferencial, ' %')), fila('Verificado', b.verificado ? 'Sí' : 'No')),
          b.nota ? h('p', { class: 'muted small' }, b.nota) : null))),
    ),

    h('section', { class: 'card' },
      h('h2', {}, 'Requisitos y cumplimiento'),
      h('div', { class: 'tabla-wrap' }, h('table', { class: 'tabla' },
        h('thead', {}, h('tr', {}, h('th', {}, 'Requisito'), h('th', {}, 'Categoría'), h('th', {}, 'Estado'), h('th', {}, 'Observación'), h('th', {}, 'Origen'))),
        h('tbody', {}, x.requisitos.map((q) => h('tr', {},
          h('td', {}, q.nombre), h('td', {}, q.categoria), h('td', {}, chipEstado(q.estado)),
          h('td', { class: 'small' }, q.nota || '—', q.accion ? h('div', { class: 'accion-sug' }, 'Acción: ', q.accion) : null),
          h('td', {}, origen(q.origen)))))))),

    h('div', { class: 'grid-2' },
      h('section', { class: 'card' },
        h('h2', {}, icon('doc'), 'Documentación y auditoría'),
        x.documentos?.length ? h('ul', { class: 'lista' }, x.documentos.map((doc) => h('li', {}, TIPOS_DOCUMENTO[doc.tipo]?.nombre || doc.tipo, ' · v', String(doc.version), doc.vigente ? ' (vigente)' : ' (reemplazada)', ' · ', h('span', { class: 'mono small', title: doc.sha256 }, doc.sha256?.slice(0, 12) + '…'))))
          : vacio('Sin documentos registrados.', 'Carga y audita los documentos en la sección Auditoría documental.'),
        x.hallazgos?.length ? h('p', {}, `${x.hallazgos.length} hallazgo(s) abiertos en la última auditoría (${x.hallazgos.filter((z) => z.gravedad === 'critica').length} crítico(s)).`) : (x.auditorias?.length ? h('p', { class: 'ok-msg' }, 'Última auditoría sin hallazgos dentro del alcance evaluado.') : null),
        h('p', { class: 'small' }, h('a', { href: '#/auditoria' }, 'Ir a Auditoría documental →'))),
      h('section', { class: 'card' },
        h('h2', {}, icon('cadena'), 'Referencias blockchain y verificación'),
        x.blockchain?.length ? h('ul', { class: 'lista' }, x.blockchain.map((b) => h('li', {}, b.estado, ' · ', b.red, ' · ', h('a', { href: b.explorador, target: '_blank', rel: 'noopener' }, 'Ver en explorador'))))
          : vacio('Sin evidencias registradas en blockchain.', `${(x.registroLocal || []).length} evidencia(s) local(es). El registro en testnet se habilita al desplegar el contrato (PV-05).`),
        h('p', { class: 'small' }, h('a', { href: `#/trazabilidad?exp=${encodeURIComponent(x.id)}` }, 'Registrar, verificar y generar QR →'))),
    ),

    h('section', { class: 'card' },
      h('h2', {}, icon('dinero'), 'Diagnóstico financiero ', x.finanzas ? origen('Simulado') : null),
      x.finanzas ? h('dl', { class: 'datos' },
        fila('Mercado / Incoterm', `${x.finanzas.mercado} · ${x.finanzas.incoterm}`),
        fila('Utilidad planificada', `USD ${x.finanzas.utilidadPlanificada.toLocaleString('es-PE')}`),
        fila('Utilidad con errores y retención', `USD ${x.finanzas.utilidadErrores.toLocaleString('es-PE')}`),
        fila('Impacto de la retención', `USD ${x.finanzas.impactoRetencion.toLocaleString('es-PE')} (valor de la mercancía: USD ${x.finanzas.valorMercancia.toLocaleString('es-PE')})`),
        fila('Ahorro arancelario con TLC (importador)', `USD ${x.finanzas.ahorroArancelario.toLocaleString('es-PE')}`),
        fila('Exposición evitable potencial', `USD ${x.finanzas.exposicionEvitable.toLocaleString('es-PE')}`),
        fila('Origen', x.finanzas.origen)) : vacio('Sin diagnóstico financiero.', 'Calcúlalo en el Simulador financiero.'),
      h('p', { class: 'small' }, h('a', { href: '#/finanzas' }, 'Abrir el simulador financiero →'))),

    h('section', { class: 'card' },
      h('h2', {}, 'Trazabilidad de la operación'),
      h('ol', { class: 'linea-tiempo' }, EVENTOS.map((nombre, i) => {
        const ev = (x.trazabilidad || []).find((t) => t.evento === i + 1);
        return h('li', { class: cumplidosEventos.has(i + 1) ? 'lt lt--hecho' : 'lt' },
          h('span', { class: 'lt__num' }, String(i + 1)),
          h('div', {}, h('div', {}, nombre), ev ? h('div', { class: 'muted small' }, fechaCorta(ev.fecha), ' · ', ev.tipo === 'declarado' ? 'Evento declarado' : ev.tipo) : h('div', { class: 'muted small' }, 'Sin registrar')));
      })),
      h('p', { class: 'muted small' }, 'Los eventos son declarados o de prueba: no hay monitoreo de temperatura, GPS ni sensores IoT.')),

    h('section', { class: 'card' },
      h('h2', {}, 'Historial de versiones'),
      h('ul', { class: 'actividad' }, (x.historial || []).map((a) => h('li', {}, h('span', { class: 'muted small' }, fechaCorta(a.fecha)), h('div', {}, a.accion), a.detalle ? h('div', { class: 'muted small' }, a.detalle) : null)))),
  );
}
