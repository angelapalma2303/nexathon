// M11 — Simulador financiero de la operación: 3 escenarios, reparto por Incoterm, sensibilidad y Corea vs. Alemania.
import { h, icon, origen, grafico, vacio } from '../ui/dom.js';
import { cargarDatos } from '../state/datos.js';
import { simular, sensibilidad, INCOTERMS, LINEAS, ESCENARIOS } from '../domain/finanzas.js';
import * as store from '../state/store.js';

let supuestosDemo = null;
const cargarSupuestos = async () => (supuestosDemo ??= await (await fetch(new URL('../../data/demo/finanzas-supuestos.json', import.meta.url))).json());
const NOMBRE = { KR: 'Corea del Sur', DE: 'Alemania' };
const ESC = ['planificada', 'errores', 'controles'];
const COLOR = { planificada: '#0b7a5a', errores: '#b42318', controles: '#c9a24a' };

export async function render(root, { rerender, mensaje } = {}) {
  const [dem, acuerdos] = await Promise.all([cargarSupuestos(), cargarDatos('acuerdos')]);
  const empresa = store.empresaActiva();
  const exps = empresa ? store.expedientesDe(empresa.id) : [];
  if (!exps.length) return root.append(vacio('No hay expedientes.', 'Crea un expediente en la sección Empresa.'));
  let x = exps[0];
  let mercado = x.mercado.codigo;
  let moneda = 'USD';
  const editados = new Set();

  // Supuestos planos (valores) + metadatos de origen
  const v = (o) => o.valor;
  const s = {
    cantidadKg: x.pesos?.neto || v(dem.base.cantidadKg),
    precioUSDkg: v(dem.base.precioUSDkg),
    incoterm: v(dem.base.incoterm),
    costos: Object.fromEntries(Object.entries(dem.base.costos).map(([k, o]) => [k, v(o)])),
    riesgos: Object.fromEntries(Object.entries(dem.base.riesgos).map(([k, o]) => [k, v(o)])),
    pago: Object.fromEntries(Object.entries(dem.base.pago).map(([k, o]) => [k, v(o)])),
    costoSolucionUSD: v(dem.base.costoSolucionUSD),
  };
  const tipoCambio = { valor: dem.tipoCambio.valor };
  const supuestosMercado = (m) => ({
    ...s,
    costos: { ...s.costos, fleteInternacional: editados.has('costos.fleteInternacional') ? s.costos.fleteInternacional : v(dem.mercados[m].fleteInternacional) },
    aranceles: { general: acuerdos[m].arancelBase.valor, preferencial: acuerdos[m].preferencial.valor },
  });
  s.costos.fleteInternacional = v(dem.mercados[mercado].fleteInternacional);

  const fmt = (usd) => {
    if (usd === null || usd === undefined) return '—';
    const val = moneda === 'PEN' ? usd * tipoCambio.valor : usd;
    return `${moneda === 'PEN' ? 'S/' : 'USD'} ${val.toLocaleString('es-PE', { maximumFractionDigits: 0 })}`;
  };
  const fmt2 = (usd) => (usd === null || usd === undefined ? '—' : `${moneda === 'PEN' ? 'S/' : 'USD'} ${(moneda === 'PEN' ? usd * tipoCambio.valor : usd).toLocaleString('es-PE', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`);
  const resultados = h('div', { class: 'zona' });

  // ---------------------------------------------------------------- formulario de supuestos
  const meta = (ruta) => {
    const [g, k] = ruta.split('.');
    if (g === 'costos' && k === 'fleteInternacional') return dem.mercados[mercado].fleteInternacional;
    return k ? dem.base[g]?.[k] : dem.base[g];
  };
  const campo = (ruta, etiqueta, { step = 'any', tipo = 'number', opciones } = {}) => {
    const [g, k] = ruta.split('.');
    const m = meta(ruta) || {};
    const val = k ? s[g][k] : s[g];
    const chip = h('span', {}, origen(editados.has(ruta) ? 'Ingresado por el usuario' : m.origen === 'Simulado' ? 'Simulado' : m.origen || 'Simulado'));
    const onInput = (e) => {
      const nuevo = tipo === 'number' ? Number(e.target.value) : e.target.value;
      if (k) s[g][k] = nuevo; else s[g] = nuevo;
      editados.add(ruta);
      chip.replaceChildren(origen('Ingresado por el usuario'));
      calcular();
    };
    const control = opciones
      ? h('select', { onchange: onInput }, opciones.map(([ov, ot]) => h('option', { value: ov, selected: ov === val }, ot)))
      : h('input', { type: 'number', min: 0, step, value: val, oninput: onInput, 'aria-label': etiqueta });
    return h('label', { class: 'campo campo-fin', title: m.nota || '' }, h('span', {}, etiqueta, m.unidad ? h('span', { class: 'muted small' }, ` (${m.unidad})`) : null), control, chip);
  };
  const grupo = (titulo, abierto, ...campos) => h('details', { class: 'grupo-fin', open: abierto }, h('summary', {}, titulo), h('div', { class: 'form-fila' }, campos));

  // ---------------------------------------------------------------- cálculo y resultados
  function calcular() {
    const sm = supuestosMercado(mercado);
    const sim = simular(sm);
    const sens = sensibilidad(sm, 0.2);
    const comp = Object.fromEntries(['KR', 'DE'].map((m) => [m, simular(supuestosMercado(m))]));
    const tarjeta = (k) => {
      const r = sim[k];
      return h('article', { class: `card escenario escenario--${k}` },
        h('h3', {}, ESCENARIOS[k]),
        h('dl', { class: 'datos' },
          h('div', { class: 'dato' }, h('dt', {}, 'Ingresos'), h('dd', {}, fmt(r.ingresos))),
          h('div', { class: 'dato' }, h('dt', {}, 'Costo total del exportador'), h('dd', {}, fmt(r.costoExportador))),
          h('div', { class: 'dato' }, h('dt', {}, 'Utilidad'), h('dd', { class: r.utilidad < 0 ? 'neg' : 'pos' }, fmt(r.utilidad))),
          h('div', { class: 'dato' }, h('dt', {}, 'Margen'), h('dd', {}, `${r.margen} %`)),
          h('div', { class: 'dato' }, h('dt', {}, 'Costo unitario'), h('dd', {}, `${fmt2(r.costoUnitario)} por kg`)),
          h('div', { class: 'dato' }, h('dt', {}, 'Punto de equilibrio'), h('dd', {}, r.puntoEquilibrioKg ? `${r.puntoEquilibrioKg.toLocaleString('es-PE')} kg` : 'No alcanzable')),
          h('div', { class: 'dato' }, h('dt', {}, 'Capital de trabajo'), h('dd', {}, fmt(r.capitalTrabajo))),
          h('div', { class: 'dato' }, h('dt', {}, 'Arancel (importador)'), h('dd', {}, `${fmt(r.arancel)} (${r.tasaArancel} %)`)),
          h('div', { class: 'dato' }, h('dt', {}, 'Costo puesto en destino'), h('dd', {}, fmt(r.costoPuestoDestino))),
          k === 'errores' ? h('div', { class: 'dato' }, h('dt', {}, 'Impacto de la retención'), h('dd', { class: 'neg' }, fmt(r.impactoRetencion))) : null));
    };
    const filasLineas = (() => {
      const ids = [...new Set(ESC.flatMap((k) => sim[k].lineas.map((l) => l.id)))];
      return ids.map((id) => {
        const ls = ESC.map((k) => sim[k].lineas.find((l) => l.id === id));
        const ref = ls.find(Boolean);
        return h('tr', { class: ref.riesgo ? 'fila-riesgo' : '' }, h('td', {}, ref.nombre), h('td', {}, ref.responsable === 'exportador' ? 'Exportador' : 'Importador'), ESC.map((_, i) => h('td', { class: 'num' }, ls[i] ? fmt(ls[i].importe) : '—')));
      });
    })();

    resultados.replaceChildren(
      sim.retencionSuperaValor ? h('div', { class: 'card alerta-critica' }, h('h3', {}, icon('alerta'), 'La retención cuesta más que la mercancía'), h('p', {}, `Con estos supuestos, el impacto de la retención (${fmt(sim.errores.impactoRetencion)}) supera el valor de la mercancía (${fmt(sim.errores.valorMercancia)}), como en el caso oficial.`)) : null,
      h('div', { class: 'escenarios' }, ESC.map(tarjeta)),
      h('section', { class: 'card exposicion' },
        h('h2', {}, icon('dinero'), 'Exposición económica ', origen('Simulado')),
        h('div', { class: 'resumen-aud' },
          h('div', { class: 'kpi kpi--critico' }, h('div', { class: 'kpi__titulo' }, 'Exposición del exportador'), h('div', { class: 'kpi__valor' }, fmt(sim.exposicionExportador))),
          h('div', { class: 'kpi kpi--medio' }, h('div', { class: 'kpi__titulo' }, 'Exposición del importador'), h('div', { class: 'kpi__valor' }, fmt(sim.exposicionImportador))),
          h('div', { class: 'kpi' }, h('div', { class: 'kpi__titulo' }, 'Ahorro arancelario con TLC'), h('div', { class: 'kpi__valor' }, fmt(sim.planificada.ahorroArancelario))),
          h('div', { class: 'kpi kpi--ok' }, h('div', { class: 'kpi__titulo' }, 'Retorno potencial de la validación'), h('div', { class: 'kpi__valor' }, sim.roiPotencial ? `${sim.roiPotencial.toLocaleString('es-PE')}×` : '—'))),
        h('p', { class: 'small muted' }, `Exposición evitable potencial: ${fmt(sim.exposicionEvitable)} si ocurrieran los errores del escenario 2. Es una estimación con supuestos, no una pérdida realmente evitada. El retorno compara esa exposición con el costo hipotético de la validación (${fmt(s.costoSolucionUSD)} por operación).`),
        h('button', { type: 'button', class: 'btn', onclick: () => {
          store.guardarFinanzas(x.id, { mercado: NOMBRE[mercado], incoterm: s.incoterm, exposicionExportador: sim.exposicionExportador, exposicionImportador: sim.exposicionImportador, exposicionEvitable: sim.exposicionEvitable, utilidadPlanificada: sim.planificada.utilidad, utilidadErrores: sim.errores.utilidad, ahorroArancelario: sim.planificada.ahorroArancelario, impactoRetencion: sim.errores.impactoRetencion, valorMercancia: sim.errores.valorMercancia, origen: editados.size ? 'Simulado con datos ingresados por el usuario' : 'Simulado' });
          rerender?.({ mensaje: `Diagnóstico financiero guardado en ${x.id}.` });
        } }, `Guardar diagnóstico financiero en ${x.id}`)),
      h('div', { class: 'grid-2' },
        h('section', { class: 'card' }, h('h2', {}, 'Utilidad del exportador y costo del importador'), grafico({
          titulo: 'Comparación de escenarios', type: 'bar',
          data: { labels: ['Planificada', 'Con errores', 'Con controles'], datasets: [
            { label: 'Utilidad del exportador', data: ESC.map((k) => sim[k].utilidad * (moneda === 'PEN' ? tipoCambio.valor : 1)), backgroundColor: ESC.map((k) => COLOR[k]) },
            { label: 'Costo del importador', data: ESC.map((k) => sim[k].costoImportador * (moneda === 'PEN' ? tipoCambio.valor : 1)), backgroundColor: '#9aa8a0' }] },
          options: { scales: { y: { title: { display: true, text: moneda } } } },
        })),
        h('section', { class: 'card' }, h('h2', {}, 'Flujo de caja acumulado del exportador'), grafico({
          titulo: 'Flujo de caja', type: 'line',
          data: { datasets: ESC.map((k) => ({ label: ESCENARIOS[k], data: [{ x: 0, y: 0 }, ...sim[k].flujo.map((f) => ({ x: f.dia, y: f.acumulado * (moneda === 'PEN' ? tipoCambio.valor : 1) }))], borderColor: COLOR[k], backgroundColor: COLOR[k], stepped: true })) },
          options: { parsing: true, scales: { x: { type: 'linear', title: { display: true, text: 'Días desde el embarque' } }, y: { title: { display: true, text: moneda } } } },
        }))),
      h('section', { class: 'card' },
        h('h2', {}, 'Detalle de costos por escenario'),
        h('p', { class: 'small muted' }, `Incoterm ${s.incoterm}: cada costo lo asume una sola parte (sin duplicidad). El arancel lo paga el importador salvo en DDP.`),
        h('div', { class: 'tabla-wrap' }, h('table', { class: 'tabla tabla-fin' },
          h('thead', {}, h('tr', {}, h('th', {}, 'Concepto'), h('th', {}, 'Asume'), ESC.map((k) => h('th', { class: 'num' }, ESCENARIOS[k].replace('Operación ', ''))))),
          h('tbody', {}, filasLineas)))),
      h('div', { class: 'grid-2' },
        h('section', { class: 'card' },
          h('h2', {}, 'Análisis de sensibilidad (±20 %)'),
          h('div', { class: 'tabla-wrap' }, h('table', { class: 'tabla' },
            h('thead', {}, h('tr', {}, h('th', {}, 'Variable'), h('th', { class: 'num' }, 'Utilidad −20 %'), h('th', { class: 'num' }, 'Utilidad +20 %'), h('th', { class: 'num' }, 'Exposición −20 %'), h('th', { class: 'num' }, 'Exposición +20 %'))),
            h('tbody', {}, sens.map((r) => h('tr', {}, h('td', {}, r.nombre), h('td', { class: 'num' }, fmt(r.utilidadBaja)), h('td', { class: 'num' }, fmt(r.utilidadAlta)), h('td', { class: 'num' }, fmt(r.exposicionBaja)), h('td', { class: 'num' }, fmt(r.exposicionAlta)))))))),
        h('section', { class: 'card' },
          h('h2', {}, 'Corea del Sur vs. Alemania'),
          h('div', { class: 'tabla-wrap' }, h('table', { class: 'tabla' },
            h('thead', {}, h('tr', {}, h('th', {}, 'Indicador'), h('th', { class: 'num' }, 'Corea del Sur'), h('th', { class: 'num' }, 'Alemania'))),
            h('tbody', {},
              [['Arancel general / preferencial', (m) => `${acuerdos[m].arancelBase.valor} % / ${acuerdos[m].preferencial.valor} %`],
                ['Utilidad planificada', (m) => fmt(comp[m].planificada.utilidad)],
                ['Costo puesto en destino', (m) => fmt(comp[m].planificada.costoPuestoDestino)],
                ['Ahorro arancelario con TLC', (m) => fmt(comp[m].planificada.ahorroArancelario)],
                ['Exposición evitable potencial', (m) => fmt(comp[m].exposicionEvitable)]].map(([n, f]) => h('tr', {}, h('td', {}, n), h('td', { class: 'num' }, f('KR')), h('td', { class: 'num' }, f('DE'))))))),
          h('p', { class: 'small muted' }, 'Mismos supuestos; cambian el flete y los aranceles de cada mercado. El 0 % de Corea es una estimación (categoría de desgravación "5"); el de la UE es dato oficial (TARIC).'))),
    );
  }

  const selExp = h('select', { onchange: (e) => { x = store.expediente(e.target.value); mercado = x.mercado.codigo; if (!editados.has('cantidadKg')) s.cantidadKg = x.pesos?.neto || v(dem.base.cantidadKg); if (!editados.has('costos.fleteInternacional')) s.costos.fleteInternacional = v(dem.mercados[mercado].fleteInternacional); selMercado.value = mercado; calcular(); } }, exps.map((e) => h('option', { value: e.id }, `${e.id} · ${e.producto.nombreComercial} → ${e.mercado.pais}`)));
  const selMercado = h('select', { onchange: (e) => { mercado = e.target.value; if (!editados.has('costos.fleteInternacional')) s.costos.fleteInternacional = v(dem.mercados[mercado].fleteInternacional); calcular(); } }, ['KR', 'DE'].map((m) => h('option', { value: m, selected: m === mercado }, NOMBRE[m])));
  const selMoneda = h('select', { onchange: (e) => { moneda = e.target.value; calcular(); } }, h('option', { value: 'USD' }, 'USD'), h('option', { value: 'PEN' }, `PEN (tipo de cambio ${tipoCambio.valor}, simulado)`));

  root.append(
    h('section', { class: 'cabecera' }, h('div', {}, h('p', { class: 'sobretitulo' }, 'Simulador financiero'), h('h1', {}, '¿Cuánto dinero podemos perder si no validamos la operación?'), h('p', { class: 'muted' }, 'Rentabilidad y exposición de una operación en tres escenarios. No es un sistema contable.'))),
    mensaje ? h('p', { class: 'form-msg form-msg--ok', role: 'status' }, mensaje) : null,
    h('p', { class: 'aviso' }, icon('alerta'), 'Los costos por defecto son SIMULADOS (supuestos del equipo para el caso ficticio) y los aranceles provienen de fuentes oficiales o de una estimación rotulada. Reemplaza los supuestos por los datos de tu empresa.'),
    h('section', { class: 'card' },
      h('div', { class: 'form-fila' },
        h('label', { class: 'campo' }, 'Expediente', selExp),
        h('label', { class: 'campo' }, 'Mercado', selMercado),
        h('label', { class: 'campo' }, 'Moneda de presentación', selMoneda)),
      grupo('Operación y condiciones comerciales', true,
        campo('cantidadKg', 'Cantidad exportada (kg)'),
        campo('precioUSDkg', 'Precio de venta (USD/kg)'),
        campo('incoterm', 'Incoterm', { tipo: 'text', opciones: INCOTERMS.map((i) => [i, i]) }),
        campo('pago.adelantoPct', 'Adelanto del importador'),
        campo('pago.plazoDias', 'Plazo de pago'),
        campo('pago.tasaAnual', 'Costo financiero')),
      grupo('Costos de la operación', false, ...LINEAS.map((l) => campo(`costos.${l.id}`, l.nombre))),
      grupo('Riesgos del escenario con errores', false,
        campo('riesgos.diasRetencion', 'Días de retención aduanera'),
        campo('riesgos.frioUSDkgDia', 'Almacenaje diario en frío'),
        campo('riesgos.reprocesoUSD', 'Reprocesamiento documental'),
        campo('riesgos.mermaPct', 'Mermas y deterioro'),
        campo('riesgos.extraordinariosUSD', 'Gastos extraordinarios'),
        campo('riesgos.diasRetrasoCobro', 'Retraso de cobro'),
        campo('riesgos.responsableRetencion', 'Quién asume los costos de retención', { tipo: 'text', opciones: [['exportador', 'Exportador'], ['importador', 'Importador'], ['compartido', 'Compartido 50/50']] }),
        campo('costoSolucionUSD', 'Costo de la validación preventiva'))),
    resultados,
  );
  calcular();
}
