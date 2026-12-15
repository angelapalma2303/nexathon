// M2 — Inteligencia de mercados: Corea del Sur vs. Alemania con datos de UN Comtrade (categoría HS 081190)
// y recomendación explicable en tres dimensiones separadas.
import { h, icon, origen, cita, usd, grafico, vacio } from '../ui/dom.js';
import { cargarTodos } from '../state/datos.js';
import { atractivo, admisibilidad, preparacion, recomendar, PESOS_ATRACTIVO, cagr } from '../domain/mercados.js';
import { resumenRequisitos, diagnostico } from '../domain/expediente.js';
import * as store from '../state/store.js';

const NOMBRE = { KR: 'Corea del Sur', DE: 'Alemania' };
const COLOR = { KR: '#0b7a5a', DE: '#8a5a2b' };
const NIVEL = { riesgo_alto: ['critico', 'Riesgo regulatorio alto'], por_verificar: ['medio', 'Por verificar'], sin_restricciones: ['ok', 'Sin restricciones identificadas'] };
const USOS = { pulpa_industrial: 'Pulpa para alimentos y bebidas (uso convencional)', complemento_alimenticio: 'Ingrediente de complementos alimenticios' };

export async function render(root) {
  const [ct] = await cargarTodos('comtrade');
  const empresa = store.empresaActiva();
  const productos = empresa?.productos || [];
  let productoId = productos[0]?.id;
  let uso = 'pulpa_industrial';
  const pesos = { ...PESOS_ATRACTIVO };
  const zona = h('div', { class: 'zona-recomendacion' });

  const pintar = () => {
    const producto = productos.find((p) => p.id === productoId);
    const a = atractivo(ct.mercados, pesos);
    const dims = {};
    for (const k of ['KR', 'DE']) {
      const x = store.expedientesDe(empresa?.id).find((e) => e.mercado.codigo === k && e.producto.id === productoId);
      dims[k] = {
        nombre: NOMBRE[k],
        atractivo: a[k],
        admisibilidad: admisibilidad(k, producto, uso),
        preparacion: x ? preparacion(x, resumenRequisitos(x.requisitos), diagnostico(x)) : preparacion(null),
      };
    }
    const rec = recomendar(dims);
    zona.replaceChildren(
      h('div', { class: 'dimensiones' }, ['KR', 'DE'].map((k) => {
        const d = dims[k];
        const [nv, txt] = NIVEL[d.admisibilidad.nivel];
        return h('article', { class: `card dim ${rec.mercado === k ? 'dim--recomendado' : ''}` },
          h('h3', { class: 'dim__titulo' }, NOMBRE[k], rec.mercado === k ? h('span', { class: 'chip chip--ok' }, 'Recomendado') : null),
          h('div', { class: 'dim__fila' }, h('span', {}, '1. Atractivo comercial'), h('strong', {}, `${d.atractivo.puntaje}/100`)),
          h('p', { class: 'muted small' }, `Tamaño ${d.atractivo.componentes.tamano} · crecimiento ${d.atractivo.componentes.crecimiento} (CAGR ${d.atractivo.cagr} %) · posición de Perú ${d.atractivo.componentes.posicionPeru}`),
          h('div', { class: 'dim__fila' }, h('span', {}, '2. Preparación empresarial'), h('strong', {}, d.preparacion.puntaje === null ? 'Sin expediente' : `${d.preparacion.puntaje} %`)),
          h('ul', { class: 'lista small' }, d.preparacion.motivos.map((m) => h('li', {}, m))),
          h('div', { class: 'dim__fila' }, h('span', {}, '3. Admisibilidad regulatoria'), h('span', { class: `chip chip--${nv}` }, txt)),
          h('ul', { class: 'lista small' }, d.admisibilidad.motivos.map((m) => h('li', {}, m))));
      })),
      h('div', { class: 'card recomendacion' },
        h('h3', {}, icon('check'), 'Recomendación explicable ', origen('Simulado'), ' '),
        h('p', {}, rec.mercado ? `Mercado recomendado para ${producto?.nombreComercial || 'el producto'}: ${NOMBRE[rec.mercado]}.` : 'Ningún mercado es recomendable sin resolver primero la admisibilidad regulatoria.'),
        h('ul', { class: 'lista' }, rec.notas.map((n) => h('li', {}, n))),
        h('p', { class: 'muted small' }, 'Cálculo por reglas con pesos visibles (no es una respuesta de IA). El atractivo usa estadísticas de la CATEGORÍA HS 081190, no del producto específico. La explicación con IA real se habilita al desplegar el intermediario (PV-04).')),
    );
  };

  const slider = (clave, etiqueta) => h('label', { class: 'campo peso' }, `${etiqueta}: `, h('output', { id: `o-${clave}` }, String(pesos[clave])),
    h('input', { type: 'range', min: 0, max: 1, step: 0.05, value: pesos[clave], oninput: (e) => { pesos[clave] = +e.target.value; e.target.previousSibling.textContent = String(pesos[clave]); pintar(); } }));

  const serieChart = grafico({
    titulo: 'Importaciones HS 081190 por año',
    type: 'line',
    data: { labels: ct.mercados.KR.serie.map((s) => s.anio), datasets: ['KR', 'DE'].map((k) => ({ label: NOMBRE[k], data: ct.mercados[k].serie.map((s) => +(s.valorUSD / 1e6).toFixed(1)), borderColor: COLOR[k], backgroundColor: COLOR[k], tension: 0.25 })) },
    options: { plugins: { tooltip: { callbacks: { label: (c) => `${c.dataset.label}: USD ${c.parsed.y} M` } } }, scales: { y: { title: { display: true, text: 'USD millones (CIF)' } } } },
  });
  const vuChart = grafico({
    titulo: 'Valor unitario estadístico USD/kg',
    type: 'bar',
    data: { labels: ct.mercados.KR.serie.map((s) => s.anio), datasets: ['KR', 'DE'].map((k) => ({ label: NOMBRE[k], data: ct.mercados[k].serie.map((s) => s.valorUnitarioUSDkg), backgroundColor: COLOR[k] })) },
    options: { scales: { y: { title: { display: true, text: 'USD/kg (CIF, estadístico)' } } } },
  }, 220);

  const tablaMercado = (k) => {
    const m = ct.mercados[k];
    const ult = m.serie.at(-1);
    return h('section', { class: 'card' },
      h('h2', {}, icon('mundo'), `${NOMBRE[k]} — ${ult.anio}`),
      h('dl', { class: 'datos' },
        h('div', { class: 'dato' }, h('dt', {}, 'Importaciones HS 081190'), h('dd', {}, usd(ult.valorUSD), ` · ${(ult.pesoKg / 1e6).toLocaleString('es-PE', { maximumFractionDigits: 1 })} mil t`)),
        h('div', { class: 'dato' }, h('dt', {}, `Crecimiento ${m.serie[0].anio}–${ult.anio}`), h('dd', {}, `CAGR ${cagr(m.serie)} %`)),
        h('div', { class: 'dato' }, h('dt', {}, 'Valor unitario estadístico'), h('dd', {}, `${ult.valorUnitarioUSDkg} USD/kg (CIF; no es un precio comercial)`)),
        h('div', { class: 'dato' }, h('dt', {}, 'Participación de Perú'), h('dd', {}, m.peru ? `${m.peru.participacion} % · puesto ${m.peru.ranking} de ${m.peru.totalProveedores} · ${usd(m.peru.valorUSD)} · ${m.peru.valorUnitarioUSDkg} USD/kg` : h('span', { class: 'nd' }, 'No disponible'))),
        h('div', { class: 'dato' }, h('dt', {}, 'Principales proveedores'), h('dd', {}, m.proveedores.slice(0, 5).map((p) => `${p.pais} ${p.participacion} %`).join(' · ')))),
      h('p', { class: 'small' }, cita('S-006', { c: { id: 'S-006', fuente: ct.fuente, enlace: ct.enlace, fechaConsulta: ct.fechaConsulta } }, 'consulta API pública, flujo M, socio "World"')));
  };

  root.append(
    h('section', { class: 'cabecera' }, h('div', {}, h('p', { class: 'sobretitulo' }, 'Inteligencia de mercados'), h('h1', {}, '¿Dónde conviene exportar?'), h('p', { class: 'muted' }, 'Corea del Sur vs. Alemania · estadísticas reales con fuente y recomendación en tres dimensiones.'))),
    h('p', { class: 'aviso' }, icon('alerta'), `Las estadísticas corresponden a la CATEGORÍA ${ct.categoria.codigo} (${ct.categoria.descripcion}). No son exclusivas de camu camu ni de aguaje. Los valores unitarios son estadísticos, no precios comerciales.`),
    productos.length ? h('section', { class: 'card filtros' },
      h('label', { class: 'campo' }, 'Producto', h('select', { onchange: (e) => { productoId = e.target.value; pintar(); } }, productos.map((p) => h('option', { value: p.id }, p.nombreComercial)))),
      h('label', { class: 'campo' }, 'Uso previsto en destino', h('select', { onchange: (e) => { uso = e.target.value; pintar(); } }, Object.entries(USOS).map(([v, t]) => h('option', { value: v }, t)))),
      h('fieldset', { class: 'campo pesos' }, h('legend', {}, 'Pesos del atractivo comercial (editables)'), slider('tamano', 'Tamaño'), slider('crecimiento', 'Crecimiento'), slider('posicionPeru', 'Posición de Perú'))) : vacio('Configura una empresa con productos.'),
    zona,
    h('div', { class: 'grid-2' },
      h('section', { class: 'card' }, h('h2', {}, 'Evolución de importaciones (USD millones)'), serieChart),
      h('section', { class: 'card' }, h('h2', {}, 'Valor unitario estadístico (USD/kg)'), vuChart)),
    h('div', { class: 'grid-2' }, tablaMercado('KR'), tablaMercado('DE')),
    h('section', { class: 'card' }, h('h2', {}, 'Limitaciones de los datos'), h('ul', { class: 'lista small' }, ct.limitaciones.map((l) => h('li', {}, l)))),
  );
  pintar();
}
