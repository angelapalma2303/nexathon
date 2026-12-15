// Utilidades de interfaz. Todo texto variable se inserta con textContent (nunca innerHTML),
// porque puede provenir de documentos o del usuario (dato no confiable).
import { ESTADOS } from '../domain/expediente.js';

/**
 * Crea un elemento: h('div', { class: 'card', onclick: fn }, 'texto', otroNodo, [lista]).
 * Los hijos string se agregan como nodos de texto.
 */
export function h(tag, attrs = {}, ...children) {
  const el = document.createElement(tag);
  for (const [k, v] of Object.entries(attrs || {})) {
    if (v === null || v === undefined || v === false) continue;
    if (k === 'class') el.className = v;
    else if (k.startsWith('on') && typeof v === 'function') el.addEventListener(k.slice(2), v);
    else if (k === 'dataset') Object.assign(el.dataset, v);
    else if (v === true) el.setAttribute(k, '');
    else el.setAttribute(k, String(v));
  }
  append(el, children);
  return el;
}

function append(el, children) {
  for (const c of children.flat(Infinity)) {
    if (c === null || c === undefined || c === false) continue;
    el.append(c instanceof Node ? c : document.createTextNode(String(c)));
  }
}

/** Ícono SVG estático (contenido constante del código, no de datos). */
const ICONS = {
  panel: '<path d="M3 3h8v8H3zM13 3h8v5h-8zM13 10h8v11h-8zM3 13h8v8H3z"/>',
  expedientes: '<path d="M6 2h9l5 5v15H6zM14 2v6h6M9 13h8M9 17h8"/>',
  empresa: '<path d="M3 21V8l7-4v17M10 21V10l11 4v7M6 10h1M6 14h1M6 18h1M14 15h1M17 16h1"/>',
  datos: '<path d="M4 6c0-2 16-2 16 0v12c0 2-16 2-16 0zM4 6c0 2 16 2 16 0M4 12c0 2 16 2 16 0"/>',
  prueba: '<path d="M9 3h6M10 3v6L4 19a2 2 0 0 0 2 3h12a2 2 0 0 0 2-3l-6-10V3"/>',
  alerta: '<path d="M12 3 2 21h20zM12 10v5M12 18v.01"/>',
  check: '<path d="M4 12l5 5L20 6"/>',
  cadena: '<path d="M10 14a4 4 0 0 0 6 0l3-3a4 4 0 0 0-6-6l-1 1M14 10a4 4 0 0 0-6 0l-3 3a4 4 0 0 0 6 6l1-1"/>',
  dinero: '<path d="M3 7h18v10H3zM12 9.5a2.5 2.5 0 1 0 0 5 2.5 2.5 0 0 0 0-5M6 10v4M18 10v4"/>',
  doc: '<path d="M6 2h9l5 5v15H6zM14 2v6h6"/>',
  mundo: '<path d="M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18M3 12h18M12 3c3 3 3 15 0 18M12 3c-3 3-3 15 0 18"/>',
  menu: '<path d="M4 6h16M4 12h16M4 18h16"/>',
};
export function icon(name, cls = 'icon') {
  const span = document.createElement('span');
  span.className = cls;
  span.setAttribute('aria-hidden', 'true');
  span.innerHTML = `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">${ICONS[name] || ''}</svg>`;
  return span;
}

/** Etiqueta de origen de datos (D-012 / AGENTS.md §8.1). */
const ORIGENES = {
  'Caso oficial ADEX': 'oficial-caso',
  'Fuente oficial': 'oficial',
  'Escenario ficticio': 'ficticio',
  'Ingresado por el usuario': 'usuario',
  'Simulado': 'simulado',
  'Generado por IA': 'ia',
  'Modo demostrativo': 'demo',
  'No disponible': 'nd',
  'Plantilla preliminar (etapa 2)': 'plantilla',
};
export function origen(texto) {
  return h('span', { class: `origen origen--${ORIGENES[texto] || 'nd'}`, title: 'Origen del dato' }, texto || 'No disponible');
}

export function chipEstado(estado) {
  const e = ESTADOS[estado];
  return h('span', { class: `chip chip--${e ? e.nivel : 'neutro'}` }, e ? e.etiqueta : estado);
}

export function chipDiagnostico(d) {
  const nivel = { bloqueado: 'critico', pendiente: 'medio', sin_inconsistencias: 'ok' }[d.clave];
  return h('span', { class: `chip chip--${nivel}` }, d.texto);
}

/** Valor o "No disponible" rotulado. */
export function valor(v, sufijo = '') {
  if (v === null || v === undefined || v === '') return h('span', { class: 'nd' }, 'No disponible');
  return `${v}${sufijo}`;
}

export function barra(porcentaje, etiqueta) {
  const p = Math.max(0, Math.min(100, Math.round(porcentaje)));
  return h('div', { class: 'barra', role: 'meter', 'aria-valuemin': 0, 'aria-valuemax': 100, 'aria-valuenow': p, 'aria-label': etiqueta || 'Preparación' },
    h('div', { class: 'barra__relleno', style: `width:${p}%` }),
    h('span', { class: 'barra__texto' }, `${p} %`));
}

export const fechaCorta = (iso) => {
  try {
    return new Date(iso).toLocaleDateString('es-PE', { day: '2-digit', month: 'short', year: 'numeric' });
  } catch {
    return iso;
  }
};

export function vacio(texto, detalle) {
  return h('div', { class: 'vacio' }, h('p', { class: 'vacio__texto' }, texto), detalle ? h('p', { class: 'vacio__detalle' }, detalle) : null);
}

/** Cita de fuente oficial: etiqueta + enlace + fecha de consulta. `fuentes` = mapa de S-xxx. */
export function cita(id, fuentes, extra) {
  const f = Object.values(fuentes || {}).find((x) => x.id === id);
  if (!f) return h('span', { class: 'cita cita--nd' }, 'Sin fuente registrada — requiere verificación');
  return h('span', { class: 'cita' }, origen('Fuente oficial'), ' ', h('a', { href: f.enlace, target: '_blank', rel: 'noopener' }, f.fuente), extra ? ` (${extra})` : '', ` · consultado ${f.fechaConsulta} · ${f.id}`);
}

/** Formato de moneda compacto en USD. */
export const usd = (v) => (v === null || v === undefined ? 'No disponible' : 'USD ' + (v >= 1e6 ? (v / 1e6).toLocaleString('es-PE', { maximumFractionDigits: 1 }) + ' M' : Math.round(v).toLocaleString('es-PE')));

/** Lienzo para Chart.js (si la librería no cargó, muestra aviso). */
export function grafico(config, alto = 260) {
  const wrap = h('div', { class: 'grafico', style: `height:${alto}px` });
  if (typeof globalThis.Chart !== 'function') {
    wrap.append(h('p', { class: 'nd' }, 'Gráfico no disponible (librería no cargada).'));
    return wrap;
  }
  const canvas = h('canvas', { role: 'img', 'aria-label': config.titulo || 'Gráfico' });
  wrap.append(canvas);
  requestAnimationFrame(() => new globalThis.Chart(canvas, { ...config, options: { responsive: true, maintainAspectRatio: false, animation: false, ...config.options } }));
  return wrap;
}
