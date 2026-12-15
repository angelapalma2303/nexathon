// M3 — Benchmarking competitivo. Internacional: países proveedores (UN Comtrade, categoría HS 081190).
// Empresarial: solo empresas reales con información verificable (pendiente: "No disponible").
import { h, icon, origen, usd, grafico, vacio } from '../ui/dom.js';
import { cargarTodos } from '../state/datos.js';
import { cagr } from '../domain/mercados.js';

const NOMBRE = { KR: 'Corea del Sur', DE: 'Alemania' };

function tablaPaises(m) {
  return h('div', { class: 'tabla-wrap' }, h('table', { class: 'tabla' },
    h('thead', {}, h('tr', {}, h('th', {}, '#'), h('th', {}, 'País proveedor'), h('th', {}, 'Valor (USD)'), h('th', {}, 'Participación'), h('th', {}, 'Valor unitario USD/kg'))),
    h('tbody', {}, m.proveedores.map((p, i) => h('tr', { class: p.codigo === 604 ? 'fila-peru' : '' }, h('td', {}, String(i + 1)), h('td', {}, p.pais), h('td', {}, usd(p.valorUSD)), h('td', {}, `${p.participacion} %`), h('td', {}, p.valorUnitarioUSDkg ?? '—'))))));
}

export async function render(root) {
  const [ct, referencias] = await cargarTodos('comtrade','empresas');
  const kr = ct.mercados.KR, de = ct.mercados.DE;
  const anio = kr.proveedoresAnio;
  const fuente = `UN Comtrade (consulta ${ct.fechaConsulta}), categoría HS 081190`;
  const foda = {
    Fortalezas: [
      `Perú es el proveedor n.° ${kr.peru.ranking} de Corea del Sur en HS 081190 (${kr.peru.participacion} % en ${anio}) y el n.° ${de.peru.ranking} de Alemania (${de.peru.participacion} %). Fuente: ${fuente}.`,
      'El camu camu congelado tiene subpartida nacional propia (0811.90.92.00). Fuente: Arancel de Aduanas 2022.',
      'Preferencia arancelaria de 0 % en la UE (TARIC) y 0 % estimado en Corea con certificado de origen (ALC Perú–Corea).',
    ],
    Debilidades: [
      'Errores documentales y de clasificación en el primer envío (caso oficial ADEX).',
      'Falta de gestión del certificado de origen y desconocimiento de LMR (caso oficial ADEX).',
      `El valor unitario estadístico de Perú en Corea (${kr.peru.valorUnitarioUSDkg} USD/kg) se compara con el de otros proveedores en la tabla; la diferencia puede deberse a la mezcla de frutas dentro de la categoría.`,
    ],
    Oportunidades: [
      `Las importaciones de HS 081190 de Corea crecieron a un CAGR de ${cagr(kr.serie)} % (${kr.serie[0].anio}–${kr.serie.at(-1).anio}); las de Alemania, ${cagr(de.serie)} %. Fuente: ${fuente}.`,
      'En la UE, el fruto de camu camu no se considera nuevo alimento en complementos alimenticios: posible nicho de ingredientes para suplementos. Fuente: catálogo Novel Food de la UE.',
      'Reclamo posterior de preferencia en Corea dentro de un año (art. 4.5 del ALC) para recuperar aranceles pagados en exceso.',
    ],
    Amenazas: [
      `Competencia de ${kr.proveedores.slice(0, 3).map((p) => p.pais).join(', ')} en Corea y de ${de.proveedores.slice(0, 3).map((p) => p.pais).join(', ')} en Alemania (categoría HS 081190).`,
      'Posible exigencia de autorización como nuevo alimento para usos convencionales del camu camu en la UE, y estatus no determinado del aguaje.',
      'Costos de almacenaje en frío ante retenciones (caso oficial ADEX).',
    ],
  };
  const segmentos = [
    ['Importadores y distribuidores de fruta congelada', 'Canal de entrada habitual para pulpas congeladas.'],
    ['Fabricantes de bebidas y jugos', 'Uso de pulpa como insumo; en la UE verificar estatus de nuevo alimento.'],
    ['Heladerías y postres industriales', 'Uso de pulpa congelada; mismas condiciones regulatorias.'],
    ['Alimentos funcionales y complementos alimenticios', 'En la UE el camu camu no es nuevo alimento en complementos alimenticios.'],
  ];
  const barras = (m, color) => grafico({
    titulo: 'Participación por país proveedor',
    type: 'bar',
    data: { labels: m.proveedores.slice(0, 8).map((p) => p.pais), datasets: [{ label: `Participación ${anio} (%)`, data: m.proveedores.slice(0, 8).map((p) => p.participacion), backgroundColor: m.proveedores.slice(0, 8).map((p) => (p.codigo === 604 ? '#c9a24a' : color)) }] },
    options: { indexAxis: 'y', plugins: { legend: { display: false } }, scales: { x: { title: { display: true, text: '% del valor importado' } } } },
  }, 280);

  root.append(
    h('section', { class: 'cabecera' }, h('div', {}, h('p', { class: 'sobretitulo' }, 'Benchmarking competitivo'), h('h1', {}, '¿Cómo podemos competir?'), h('p', { class: 'muted' }, `Países proveedores de la categoría HS 081190 (${anio}). Perú resaltado en dorado.`))),
    h('p', { class: 'aviso' }, icon('alerta'), 'Benchmarking internacional basado en la CATEGORÍA HS 081190 (no exclusiva de camu camu o aguaje). Valores unitarios estadísticos, no precios.'),
    h('div', { class: 'grid-2' },
      h('section', { class: 'card' }, h('h2', {}, icon('mundo'), `Corea del Sur — proveedores ${anio}`), barras(kr, '#0b7a5a'), tablaPaises(kr), h('p', { class: 'small muted' }, origen('Fuente oficial'), ' ', fuente)),
      h('section', { class: 'card' }, h('h2', {}, icon('mundo'), `Alemania — proveedores ${anio}`), barras(de, '#8a5a2b'), tablaPaises(de), h('p', { class: 'small muted' }, origen('Fuente oficial'), ' ', fuente))),
    h('section', { class: 'card' },
      h('h2', {}, 'Análisis FODA de la oferta peruana y de Selva Viva'),
      h('p', { class: 'muted small' }, 'Cada punto proviene de una fuente o del caso oficial; no incluye datos empresariales inventados.'),
      h('div', { class: 'foda' }, Object.entries(foda).map(([k, items]) => h('div', { class: `foda__q foda__q--${k.toLowerCase()}` }, h('h3', {}, k), h('ul', { class: 'lista small' }, items.map((t) => h('li', {}, t))))))),
    h('div', { class: 'grid-2' },
      h('section', { class: 'card' }, h('h2', {}, 'Segmentos de compradores potenciales ', origen('Simulado')), h('p', { class: 'muted small' }, 'Hipótesis comerciales del equipo para validar con compradores; no son datos comprobados.'),
        h('ul', { class: 'lista' }, segmentos.map(([s, d]) => h('li', {}, h('strong', {}, s), ': ', d)))),
      h('section', { class: 'card' }, h('h2', {}, 'Benchmarking empresarial'),
        h('p',{class:'small muted'},referencias.alcance), h('p',{class:'small muted'},'Consulta: '+referencias.fechaConsulta), referencias.empresas.map(e=>h('article',{class:'referente'},h('h3',{},e.nombre),h('p',{class:'small muted'},e.tipo+' · '+e.pais),h('p',{},e.oferta),h('p',{class:'small'},'Mercados: '+e.mercados+' · Certificaciones: '+e.certificaciones),h('p',{class:'small'},h('strong',{},'Acción sugerida: '),e.brecha),h('a',{href:e.enlace,target:'_blank',rel:'noopener noreferrer'},'Fuente empresarial · '+e.fuente))),
        h('p', { class: 'muted small' }, 'Las recomendaciones estratégicas con IA real se habilitan al desplegar el intermediario (PV-04).'))),
  );
}
