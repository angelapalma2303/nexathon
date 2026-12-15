// Pasaporte Exportador IA — arranque y enrutamiento por hash (D-006).
import { h, icon, origen } from './ui/dom.js';
import * as store from './state/store.js';
import * as dashboard from './views/dashboard.js';
import * as expediente from './views/expediente.js';
import * as empresa from './views/empresa.js';
import * as datos from './views/datos.js';
import * as mercados from './views/mercados.js';
import * as benchmarking from './views/benchmarking.js';
import * as clasificacion from './views/clasificacion.js';
import * as requisitos from './views/requisitos.js';
import * as auditoria from './views/auditoria.js';
import * as trazabilidad from './views/trazabilidad.js';
import * as finanzas from './views/finanzas.js';
import * as diagnosticoVista from './views/diagnostico.js';
import * as demo from './views/demo.js';

const NAV = [
  { href: '#/', etiqueta: 'Panel ejecutivo', icono: 'panel', activo: (r) => r === '' },
  { href: '#/expedientes', etiqueta: 'Expedientes', icono: 'expedientes', activo: (r) => r.startsWith('expediente') },
  { href: '#/mercados', etiqueta: 'Mercados', icono: 'mundo', activo: (r) => r === 'mercados' },
  { href: '#/benchmarking', etiqueta: 'Benchmarking', icono: 'panel', activo: (r) => r === 'benchmarking' },
  { href: '#/clasificacion', etiqueta: 'Clasificación', icono: 'doc', activo: (r) => r === 'clasificacion' },
  { href: '#/requisitos', etiqueta: 'Requisitos y TLC', icono: 'check', activo: (r) => r === 'requisitos' },
  { href: '#/auditoria', etiqueta: 'Auditoría documental', icono: 'alerta', activo: (r) => r === 'auditoria' },
  { href: '#/trazabilidad', etiqueta: 'Blockchain y QR', icono: 'cadena', activo: (r) => r === 'trazabilidad' },
  { href: '#/finanzas', etiqueta: 'Simulador financiero', icono: 'dinero', activo: (r) => r === 'finanzas' },
  { href: '#/diagnostico', etiqueta: 'Diagnóstico preembarque', icono: 'check', activo: (r) => r === 'diagnostico' },
  { href: '#/empresa', etiqueta: 'Empresa', icono: 'empresa', activo: (r) => r === 'empresa' },
  { href: '#/datos', etiqueta: 'Datos y privacidad', icono: 'datos', activo: (r) => r === 'datos' },
  { href: '#/demo', etiqueta: 'Guía de demo', icono: 'prueba', activo: (r) => r === 'demo' },
];

const main = document.getElementById('contenido');
// Cada renderizado construye su vista en un contenedor propio y solo se muestra el más reciente:
// evita contenido duplicado cuando dos renderizados asíncronos se superponen.
// El append del contenedor ignora secciones opcionales nulas (el DOM las convertiría en "null").
let turno = 0;
function nuevaRaiz() {
  const cont = document.createElement('div');
  cont.className = 'vista';
  return { cont, append: (...nodos) => cont.append(...nodos.flat().filter((n) => n !== null && n !== undefined && n !== false)) };
}
const nav = document.getElementById('nav');
const modo = document.getElementById('modo');

function ruta() {
  return decodeURIComponent(location.hash.replace(/^#\/?/, '').split('?')[0]);
}

function pintarNav(r) {
  nav.replaceChildren(
    ...NAV.map((n) => h('a', { href: n.href, class: n.activo(r) ? 'nav__item nav__item--activo' : 'nav__item', 'aria-current': n.activo(r) ? 'page' : null }, icon(n.icono), h('span', {}, n.etiqueta))),
    h('a', { href: 'poc/', class: 'nav__item nav__item--sec' }, icon('prueba'), h('span', {}, 'Validación técnica')),
  );
}

function pintarModo() {
  const e = store.empresaActiva();
  modo.replaceChildren(e?.origenDatos === 'Ingresado por el usuario' ? origen('Ingresado por el usuario') : origen('Modo demostrativo'), ' ', h('span', { class: 'modo__texto' }, e?.origenDatos === 'Ingresado por el usuario' ? 'Datos de tu empresa (solo en este navegador)' : 'Caso ficticio Selva Viva Agroexport'));
}

async function render(opciones = {}) {
  const r = ruta();
  pintarNav(r);
  pintarModo();
  const miTurno = ++turno;
  const raiz = nuevaRaiz();
  const [seccion, param] = r.split('/');
  try {
    if (seccion === 'expediente' && param) await expediente.render(raiz, param);
    else if (seccion === 'expedientes') expediente.renderLista(raiz);
    else if (seccion === 'empresa') empresa.render(raiz, { rerender: render, mensaje: opciones.mensaje });
    else if (seccion === 'datos') datos.render(raiz, { rerender: () => render() });
    else if (seccion === 'mercados') await mercados.render(raiz);
    else if (seccion === 'benchmarking') await benchmarking.render(raiz);
    else if (seccion === 'clasificacion') await clasificacion.render(raiz);
    else if (seccion === 'requisitos') await requisitos.render(raiz);
    else if (seccion === 'diagnostico') await diagnosticoVista.render(raiz);
    else if (seccion === 'demo') await demo.render(raiz, { rerender: render, mensaje: opciones.mensaje });
    else if (seccion === 'finanzas') await finanzas.render(raiz, { rerender: render, mensaje: opciones.mensaje });
    else if (seccion === 'trazabilidad') await trazabilidad.render(raiz, { rerender: render, mensaje: opciones.mensaje });
    else if (seccion === 'auditoria') await auditoria.render(raiz, { rerender: render, mensaje: opciones.mensaje });
    else dashboard.render(raiz);
  } catch (e) {
    console.error(e);
    raiz.append(h('div', { class: 'vacio' }, h('p', { class: 'vacio__texto' }, 'Ocurrió un error al mostrar esta sección.'), h('p', { class: 'vacio__detalle' }, 'Puedes restablecer el caso de demostración en "Datos y privacidad".')));
  }
  if (miTurno !== turno) return; // llegó un renderizado más reciente
  main.replaceChildren(raiz.cont);
  main.focus({ preventScroll: true });
  window.scrollTo(0, 0);
  document.body.classList.remove('menu-abierto');
}

document.getElementById('menu-btn').addEventListener('click', () => document.body.classList.toggle('menu-abierto'));
addEventListener('hashchange', () => render());

try {
  await store.cargar();
  render();
} catch (e) {
  main.replaceChildren(h('div', { class: 'vacio' }, h('p', { class: 'vacio__texto' }, 'No se pudo cargar el caso de demostración.'), h('p', { class: 'vacio__detalle' }, e.message)));
}
