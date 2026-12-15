// Pasaporte Exportador IA — arranque y enrutamiento por hash (D-006).
import { h, icon, origen } from './ui/dom.js';
import * as store from './state/store.js';
import * as dashboard from './views/dashboard.js';
import * as expediente from './views/expediente.js';
import * as empresa from './views/empresa.js';
import * as datos from './views/datos.js';

const NAV = [
  { href: '#/', etiqueta: 'Panel ejecutivo', icono: 'panel', activo: (r) => r === '' },
  { href: '#/expedientes', etiqueta: 'Expedientes', icono: 'expedientes', activo: (r) => r.startsWith('expediente') },
  { href: '#/empresa', etiqueta: 'Empresa', icono: 'empresa', activo: (r) => r === 'empresa' },
  { href: '#/datos', etiqueta: 'Datos y privacidad', icono: 'datos', activo: (r) => r === 'datos' },
];

const main = document.getElementById('contenido');
const nav = document.getElementById('nav');
const modo = document.getElementById('modo');

function ruta() {
  return decodeURIComponent(location.hash.replace(/^#\/?/, ''));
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

function render(opciones = {}) {
  const r = ruta();
  pintarNav(r);
  pintarModo();
  main.replaceChildren();
  const [seccion, param] = r.split('/');
  try {
    if (seccion === 'expediente' && param) expediente.render(main, param);
    else if (seccion === 'expedientes') expediente.renderLista(main);
    else if (seccion === 'empresa') empresa.render(main, { rerender: render, mensaje: opciones.mensaje });
    else if (seccion === 'datos') datos.render(main, { rerender: () => render() });
    else dashboard.render(main);
  } catch (e) {
    console.error(e);
    main.append(h('div', { class: 'vacio' }, h('p', { class: 'vacio__texto' }, 'Ocurrió un error al mostrar esta sección.'), h('p', { class: 'vacio__detalle' }, 'Puedes restablecer el caso de demostración en "Datos y privacidad".')));
  }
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
