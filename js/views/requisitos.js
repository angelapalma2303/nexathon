// M6 — Requisitos de acceso y TLC por mercado, con fuentes y estados.
import { h, icon, origen, cita, chipEstado } from '../ui/dom.js';
import { cargarTodos } from '../state/datos.js';

const NOMBRE = { KR: 'Corea del Sur', DE: 'Alemania (Unión Europea)' };

function tlc(ac, fuentes) {
  return h('section', { class: 'card' },
    h('h2', {}, icon('dinero'), ac.acuerdo),
    h('dl', { class: 'datos' },
      h('div', { class: 'dato' }, h('dt', {}, 'Vigencia'), h('dd', {}, ac.vigencia.fecha, ' ', cita(ac.vigencia.fuente, fuentes))),
      h('div', { class: 'dato' }, h('dt', {}, 'Línea de destino'), h('dd', { class: 'mono' }, ac.linea)),
      h('div', { class: 'dato' }, h('dt', {}, 'Arancel general / base'), h('dd', {}, h('strong', {}, `${ac.arancelBase.valor} %`), ' — ', ac.arancelBase.nota, ' ', cita(ac.arancelBase.fuente, fuentes, ac.arancelBase.pagina ? `pág. ${ac.arancelBase.pagina}` : null))),
      ac.categoria ? h('div', { class: 'dato' }, h('dt', {}, 'Categoría de desgravación'), h('dd', {}, `"${ac.categoria.codigo}": ${ac.categoria.texto} `, cita(ac.categoria.fuente, fuentes, `pág. ${ac.categoria.pagina}`))) : null,
      h('div', { class: 'dato' }, h('dt', {}, 'Arancel preferencial (Perú)'), h('dd', {}, h('strong', {}, `${ac.preferencial.valor} %`), ' ', ac.preferencial.origen === 'Estimación' ? origen('Simulado') : null, ' — ', ac.preferencial.nota, ac.preferencial.fuente ? [' ', cita(ac.preferencial.fuente, fuentes)] : null))),
    h('h3', {}, 'Condiciones para obtener la preferencia'),
    h('ul', { class: 'lista' }, ac.condiciones.map((c) => h('li', { class: c.relevanteCaso ? 'destacado' : '' }, c.texto, c.relevanteCaso ? h('strong', {}, ' — Relevante para el caso Selva Viva.') : null, ' ', cita(c.fuente, fuentes)))));
}

export async function render(root) {
  const [ac, rq] = await cargarTodos('acuerdos', 'requisitos');
  let mercado = 'KR';
  const zona = h('div', { class: 'zona' });
  const pintar = () => {
    zona.replaceChildren(
      tlc(ac[mercado], ac.fuentes),
      h('section', { class: 'card' },
        h('h2', {}, icon('check'), `Checklist de requisitos — ${NOMBRE[mercado]}`),
        h('div', { class: 'tabla-wrap' }, h('table', { class: 'tabla' },
          h('thead', {}, h('tr', {}, h('th', {}, 'Requisito'), h('th', {}, 'Detalle'), h('th', {}, 'Autoridad'), h('th', {}, 'Estado sugerido'), h('th', {}, 'Fuente'))),
          h('tbody', {}, rq[mercado].map((r) => h('tr', {}, h('td', {}, h('strong', {}, r.nombre), h('div', { class: 'muted small' }, r.categoria)), h('td', { class: 'small' }, r.detalle), h('td', { class: 'small' }, r.autoridad), h('td', {}, chipEstado(r.estadoSugerido)), h('td', { class: 'small' }, cita(r.fuente, rq.fuentes)))))))),
    );
  };
  root.append(
    h('section', { class: 'cabecera' }, h('div', {}, h('p', { class: 'sobretitulo' }, 'Requisitos de acceso y TLC'), h('h1', {}, '¿Qué debemos cumplir y qué beneficios podemos aprovechar?'), h('p', { class: 'muted' }, 'Requisitos por mercado con su fuente; lo no verificado se marca como "requiere verificación".'))),
    h('div', { class: 'tabs', role: 'tablist' }, ['KR', 'DE'].map((k) => h('button', { type: 'button', role: 'tab', class: 'tab', 'aria-selected': k === mercado, onclick: (e) => { mercado = k; e.currentTarget.parentElement.querySelectorAll('.tab').forEach((t) => t.setAttribute('aria-selected', String(t === e.currentTarget))); pintar(); } }, NOMBRE[k]))),
    zona,
    h('section', { class: 'card' }, h('h2', {}, 'Competencias de las autoridades'), h('ul', { class: 'lista' }, rq.competencias.map((c) => h('li', {}, h('strong', {}, c.entidad), ': ', c.rol))),
      h('p', { class: 'muted small' }, 'No se asume que toda pulpa congelada requiera certificado fitosanitario; el tipo de certificado se confirma según producto y destino.')),
  );
  pintar();
}
