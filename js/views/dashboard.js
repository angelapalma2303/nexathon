// M1 — Dashboard ejecutivo.
import { h, icon, origen, chipDiagnostico, barra, fechaCorta, vacio } from '../ui/dom.js';
import { resumenRequisitos, diagnostico, accionesPrioritarias, documentosPendientes, mercado, ESTADOS } from '../domain/expediente.js';
import * as store from '../state/store.js';

const MODULOS = [
  ['Dashboard ejecutivo', 'Disponible (etapa 2)', true],
  ['Pasaporte técnico digital', 'Disponible (etapa 2)', true],
  ['Inteligencia de mercados', 'Disponible (etapa 3)', true],
  ['Benchmarking competitivo', 'Disponible (países y referentes empresariales)', true],
  ['Clasificación arancelaria', 'Disponible (etapa 3)', true],
  ['Requisitos de acceso y TLC', 'Disponible (etapa 3)', true],
  ['Auditoría documental con IA', 'Disponible (etapa 4; IA real al desplegar PV-04)', true],
  ['Blockchain y verificación QR', 'Disponible (etapa 5; testnet al desplegar PV-05)', true],
  ['Trazabilidad', 'Disponible (etapa 5)', true],
  ['Simulador financiero', 'Disponible (etapa 6)', true],
  ['Diagnóstico preembarque', 'Disponible (etapa 7)', true],
];

function kpi(iconName, titulo, valorNodo, detalle, nivel = '') {
  return h('div', { class: `kpi ${nivel ? 'kpi--' + nivel : ''}` },
    h('div', { class: 'kpi__cab' }, icon(iconName), h('span', { class: 'kpi__titulo' }, titulo)),
    h('div', { class: 'kpi__valor' }, valorNodo),
    h('div', { class: 'kpi__detalle' }, detalle));
}

/** Dona SVG de estados de requisitos (sin librería de gráficos). */
function dona(conteo, total) {
  const colores = { inconsistencia: 'var(--critico)', pendiente: 'var(--medio)', verificacion_especializada: 'var(--dorado)', acreditado: 'var(--ok)', no_aplica: 'var(--neutro)' };
  const r = 15.915; // circunferencia 100
  let offset = 25;
  const ns = 'http://www.w3.org/2000/svg';
  const svg = document.createElementNS(ns, 'svg');
  svg.setAttribute('viewBox', '0 0 42 42');
  svg.setAttribute('class', 'dona');
  svg.setAttribute('role', 'img');
  svg.setAttribute('aria-label', 'Distribución de estados de requisitos');
  const base = document.createElementNS(ns, 'circle');
  Object.entries({ cx: 21, cy: 21, r, fill: 'none', stroke: 'var(--borde)', 'stroke-width': 6 }).forEach(([k, v]) => base.setAttribute(k, v));
  svg.append(base);
  for (const [k, n] of Object.entries(conteo)) {
    if (!n || !total) continue;
    const pct = (n / total) * 100;
    const c = document.createElementNS(ns, 'circle');
    Object.entries({ cx: 21, cy: 21, r, fill: 'none', stroke: colores[k], 'stroke-width': 6, 'stroke-dasharray': `${pct} ${100 - pct}`, 'stroke-dashoffset': offset }).forEach(([a, v]) => c.setAttribute(a, v));
    svg.append(c);
    offset -= pct;
  }
  const leyenda = h('ul', { class: 'leyenda' }, Object.entries(conteo).filter(([, n]) => n).map(([k, n]) =>
    h('li', {}, h('span', { class: 'punto', style: `background:${colores[k]}` }), `${ESTADOS[k].etiqueta}: ${n}`)));
  return h('div', { class: 'dona-wrap' }, svg, leyenda);
}

export function render(root) {
  const empresa = store.empresaActiva();
  if (!empresa) return root.append(vacio('No hay empresa configurada.', 'Configura una empresa en la sección Empresa.'));
  const exps = store.expedientesDe(empresa.id);
  const resumenes = exps.map((x) => ({ x, r: resumenRequisitos(x.requisitos), d: diagnostico(x) }));
  const conteoTotal = Object.fromEntries(Object.keys(ESTADOS).map((k) => [k, 0]));
  let totalReq = 0;
  for (const { r } of resumenes) { for (const k in r.conteo) conteoTotal[k] += r.conteo[k]; totalReq += r.total; }
  const preparacion = resumenes.length ? Math.round(resumenes.reduce((s, { r }) => s + r.preparacion, 0) / resumenes.length) : 0;
  const bloqueados = resumenes.filter(({ d }) => d.clave === 'bloqueado').length;
  const docsPend = exps.reduce((s, x) => s + documentosPendientes(x).length, 0);
  const evidencias = exps.reduce((s, x) => s + (x.blockchain?.length || 0), 0);
  const principal = resumenes.find(({ d }) => d.clave === 'bloqueado')?.x || exps[0];

  root.append(
    h('section', { class: 'cabecera' },
      h('div', {},
        h('p', { class: 'sobretitulo' }, 'Panel ejecutivo'),
        h('h1', {}, empresa.razonSocial),
        h('p', { class: 'muted' }, [empresa.ciudad, empresa.region, 'Perú'].filter(Boolean).join(', '), ' · ', origen(empresa.origenDatos))),
      h('a', { class: 'btn', href: '#/empresa' }, 'Configurar empresa o crear expediente')),

    h('section', { class: 'kpis' },
      kpi('expedientes', 'Expedientes', String(exps.length), `${bloqueados} bloqueado(s) por inconsistencias`, bloqueados ? 'critico' : ''),
      kpi('check', 'Preparación exportadora', barra(preparacion, 'Preparación promedio'), 'Requisitos acreditados o no aplicables (promedio)'),
      kpi('alerta', 'Inconsistencias / riesgos críticos', String(conteoTotal.inconsistencia), 'Del checklist de requisitos', conteoTotal.inconsistencia ? 'critico' : 'ok'),
      kpi('doc', 'Documentos pendientes', String(docsPend), 'Por cargar, corregir o verificar', docsPend ? 'medio' : 'ok'),
      (() => {
        const conFin = exps.filter((e) => e.finanzas);
        const total = conFin.reduce((t, e) => t + (e.finanzas.exposicionEvitable || 0), 0);
        return conFin.length
          ? kpi('dinero', 'Exposición económica', `USD ${Math.round(total).toLocaleString('es-PE')}`, `Exposición evitable potencial (simulada) en ${conFin.length} expediente(s)`, 'critico')
          : kpi('dinero', 'Exposición económica', h('span', { class: 'nd' }, 'No calculada'), h('a', { href: '#/finanzas' }, 'Calcular en el simulador financiero →'));
      })(),
      kpi('cadena', 'Evidencias en blockchain', String(evidencias), evidencias ? 'Registradas en testnet' : 'Contrato pendiente de despliegue (etapa 1, PV-05)'),
    ),

    h('div', { class: 'grid-2 grid-2--ancho' },
      h('section', { class: 'card' },
        h('h2', {}, icon('expedientes'), 'Expedientes de exportación'),
        exps.length ? h('div', { class: 'tabla-wrap' }, h('table', { class: 'tabla' },
          h('thead', {}, h('tr', {}, h('th', {}, 'Expediente'), h('th', {}, 'Producto → mercado'), h('th', {}, 'Preparación'), h('th', {}, 'Diagnóstico'))),
          h('tbody', {}, resumenes.map(({ x, r, d }) => h('tr', {},
            h('td', {}, h('a', { href: `#/expediente/${encodeURIComponent(x.id)}`, class: 'mono' }, x.id), x.escenario ? h('div', { class: 'muted small' }, x.escenario) : null),
            h('td', {}, x.producto.nombreComercial, h('div', { class: 'muted small' }, `${x.mercado.pais} (${x.mercado.ciudad})`)),
            h('td', {}, barra(r.preparacion)),
            h('td', {}, chipDiagnostico(d))))))) : vacio('Aún no hay expedientes.', 'Créalos desde la sección Empresa.'),
      ),
      h('section', { class: 'card' },
        h('h2', {}, icon('check'), 'Estado de requisitos'),
        totalReq ? dona(conteoTotal, totalReq) : vacio('Sin requisitos registrados.'),
        h('p', { class: 'muted small' }, 'Checklist preliminar; los requisitos con fuentes oficiales se incorporan en la etapa 3.')),
    ),

    h('div', { class: 'grid-2' },
      h('section', { class: 'card' },
        h('h2', {}, icon('alerta'), 'Acciones prioritarias'),
        principal ? h('p', {}, h('a', { class:'btn', href: '#/diagnostico/'+encodeURIComponent(principal.id) }, 'Abrir diagnóstico e informe')) : null,
        principal ? h('p', { class: 'muted small' }, 'Expediente ', h('a', { href: `#/expediente/${encodeURIComponent(principal.id)}`, class: 'mono' }, principal.id)) : null,
        principal ? h('ol', { class: 'acciones' }, accionesPrioritarias(principal).map((a) => h('li', { class: `accion accion--${a.nivel}` }, a.texto))) : vacio('Sin acciones pendientes.')),
      h('section', { class: 'card' },
        h('h2', {}, icon('doc'), 'Documentos pendientes'),
        principal ? h('ul', { class: 'lista' }, documentosPendientes(principal).map((d) => h('li', {}, d.nombre, ' ', h('span', { class: 'muted small' }, `(${ESTADOS[d.estado].etiqueta.toLowerCase()})`)))) : null,
        h('p', { class: 'small' }, h('a', { href: '#/auditoria' }, 'Cargar y auditar documentos →'))),
    ),

    empresa.caso ? h('section', { class: 'card card--caso' },
      h('h2', {}, icon('alerta'), 'Riesgos críticos del caso ', origen('Caso oficial ADEX')),
      h('p', { class: 'muted' }, empresa.caso.contexto),
      h('ul', { class: 'hechos' }, empresa.caso.hechos.map((f) => h('li', { class: `hecho hecho--${f.nivel}` }, f.texto)))) : null,

    h('div', { class: 'grid-2' },
      h('section', { class: 'card' },
        h('h2', {}, icon('mundo'), 'Productos y mercados analizados'),
        h('h3', {}, 'Productos'),
        h('ul', { class: 'lista' }, empresa.productos.map((p) => h('li', {}, p.nombreComercial, p.nombreCientifico ? h('em', { class: 'muted' }, ` (${p.nombreCientifico})`) : null))),
        h('h3', {}, 'Mercados'),
        h('ul', { class: 'lista' }, empresa.mercados.map((c) => { const m = mercado(c); return h('li', {}, `${m.pais} — ${m.ciudad} · ${m.acuerdo}`); })),
        h('p', { class: 'small' }, h('a', { href: '#/mercados' }, 'Ver estadísticas con fuentes y recomendación de mercado →'))),
      h('section', { class: 'card' },
        h('h2', {}, icon('expedientes'), 'Actividad reciente'),
        h('ul', { class: 'actividad' }, exps.flatMap((x) => (x.historial || []).map((a) => ({ ...a, exp: x.id })))
          .sort((a, b) => String(b.fecha).localeCompare(String(a.fecha))).slice(0, 6)
          .map((a) => h('li', {}, h('span', { class: 'muted small' }, fechaCorta(a.fecha), ' · ', h('span', { class: 'mono' }, a.exp)), h('div', {}, a.accion), a.detalle ? h('div', { class: 'muted small' }, a.detalle) : null)))),
    ),

    h('section', { class: 'card' },
      h('h2', {}, 'Módulos de la plataforma'),
      h('ul', { class: 'modulos' }, MODULOS.map(([n, e, ok]) => h('li', { class: ok ? 'modulo modulo--ok' : 'modulo' }, h('span', {}, n), h('span', { class: 'muted small' }, e))))),
  );
}
