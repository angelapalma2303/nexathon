// M4 — Clasificación arancelaria inteligente (reglas verificables + fuentes oficiales).
import { h, icon, origen, cita, vacio } from '../ui/dom.js';
import { cargarTodos } from '../state/datos.js';
import { sugerirClasificacion, codigoDestino, detectarIncompatibilidad } from '../domain/clasificacion.js';
import * as store from '../state/store.js';

const INC = { baja: 'ok', media: 'medio', alta: 'critico' };

export async function render(root, { rerender } = {}) {
  const [clas] = await cargarTodos('clasificacion');
  const empresa = store.empresaActiva();
  const exps = empresa ? store.expedientesDe(empresa.id) : [];
  const out = h('div', { class: 'resultado-clas' });
  const lineaPE = (c) => clas.peru.lineas.find((l) => l.codigo === c);

  const form = h('form', { class: 'form card', onsubmit: (ev) => { ev.preventDefault(); calcular(); } },
    h('h2', {}, icon('doc'), 'Características del producto'),
    h('div', { class: 'form-fila' },
      h('label', { class: 'campo' }, 'Producto del expediente', h('select', { name: 'exp' }, h('option', { value: '' }, '— Sin expediente —'), exps.map((x) => h('option', { value: x.id, selected: x.id === exps[0]?.id }, `${x.id} · ${x.producto.nombreComercial} → ${x.mercado.pais}`)))),
      h('label', { class: 'campo' }, 'Nombre comercial', h('input', { name: 'nombre', value: exps[0]?.producto.nombreComercial || '' })),
      h('label', { class: 'campo' }, 'Nombre científico', h('input', { name: 'cientifico', value: exps[0]?.producto.nombreCientifico || '' }))),
    h('div', { class: 'form-fila' },
      h('label', { class: 'campo' }, 'Estado físico', h('select', { name: 'estado' }, [['congelado', 'Congelado'], ['fresco', 'Fresco'], ['refrigerado', 'Refrigerado (sin congelar)']].map(([v, t]) => h('option', { value: v }, t)))),
      h('label', { class: 'campo' }, 'Procesamiento', h('select', { name: 'proc' }, [['pulpa', 'Pulpa sin cocer (despulpado)'], ['cocido_agua_vapor', 'Cocida en agua o vapor'], ['pasteurizado', 'Pasteurizada / tratamiento térmico distinto'], ['jugo', 'Jugo'], ['otro', 'Otra preparación']].map(([v, t]) => h('option', { value: v }, t)))),
      h('label', { class: 'campo' }, 'Uso previsto', h('input', { name: 'uso', placeholder: 'Ej.: insumo para bebidas y helados' }))),
    h('div', { class: 'row' },
      h('label', { class: 'check' }, h('input', { type: 'checkbox', name: 'azucar' }), 'Con azúcar u otro edulcorante'),
      h('label', { class: 'check' }, h('input', { type: 'checkbox', name: 'otros' }), 'Con otros ingredientes o aditivos')),
    h('label', { class: 'campo' }, 'Subpartida declarada actualmente (opcional)', h('input', { name: 'declarada', placeholder: 'Ej.: 0810.90.90.00' })),
    h('button', { class: 'btn', type: 'submit' }, 'Sugerir clasificación'));

  function calcular() {
    const f = new FormData(form);
    const p = { nombreComercial: f.get('nombre'), nombreCientifico: f.get('cientifico'), estadoFisico: f.get('estado'), procesamiento: f.get('proc'), azucar: !!f.get('azucar'), otrosIngredientes: !!f.get('otros'), uso: f.get('uso') };
    const r = sugerirClasificacion(p);
    const expId = f.get('exp');
    const x = expId ? store.expediente(expId) : null;
    const inc = detectarIncompatibilidad(f.get('declarada'), p);
    const dest = r.candidata && x ? codigoDestino(r.candidata, x.mercado.codigo, clas) : null;
    const l = lineaPE(r.candidata);
    out.replaceChildren(
      inc ? h('div', { class: 'card alerta-critica' }, h('h3', {}, icon('alerta'), 'Clasificación incompatible detectada'), h('p', {}, inc.texto), h('p', { class: 'muted' }, 'Posible consecuencia: ', inc.consecuencia)) : null,
      h('section', { class: 'card' },
        h('h2', {}, 'Resultado preliminar ', h('span', { class: `chip chip--${INC[r.incertidumbre]}` }, `Incertidumbre ${r.incertidumbre}`)),
        r.candidata ? h('dl', { class: 'datos' },
          h('div', { class: 'dato' }, h('dt', {}, 'HS internacional (6 dígitos)'), h('dd', { class: 'mono' }, r.candidata.slice(0, 7))),
          h('div', { class: 'dato' }, h('dt', {}, 'Subpartida nacional Perú (10 dígitos)'), h('dd', {}, h('strong', { class: 'mono' }, r.candidata), l ? ` — ${l.descripcion}` : '')),
          h('div', { class: 'dato' }, h('dt', {}, 'Nomenclatura de destino'), h('dd', {}, dest ? [h('span', { class: 'mono' }, dest.codigo), ` — ${dest.descripcion}`] : h('span', { class: 'nd' }, x ? 'No disponible para esta subpartida' : 'Selecciona un expediente para ver el código de destino')))) : vacio('No se pudo sugerir una subpartida.'),
        h('h3', {}, 'Justificación'), h('ul', { class: 'lista' }, r.razones.map((t) => h('li', {}, t))),
        r.alternativas.length ? [h('h3', {}, 'Alternativas'), h('ul', { class: 'lista' }, r.alternativas.map((a) => h('li', {}, h('span', { class: 'mono' }, a.codigo), ' — ', a.motivo)))] : null,
        r.advertencias.length ? [h('h3', {}, 'Advertencias'), h('ul', { class: 'lista' }, r.advertencias.map((a) => h('li', {}, a)))] : null,
        h('h3', {}, 'Fuentes'),
        h('p', { class: 'small' }, cita('S-001', clas.fuentes, l?.pagina ? `pág. ${l.pagina}` : null)),
        dest ? h('p', { class: 'small' }, cita(dest.fuente, clas.fuentes, dest.pagina ? `pág. ${dest.pagina}` : null)) : null,
        h('p', { class: 'aviso' }, icon('alerta'), clas.aviso),
        x && r.candidata ? h('button', { class: 'btn', type: 'button', onclick: () => {
          store.aplicarClasificacion(x.id, { nacional10: r.candidata, hs6: r.candidata.slice(0, 7), destino: dest?.codigo || null, razones: r.razones, incertidumbre: r.incertidumbre });
          location.hash = `#/expediente/${encodeURIComponent(x.id)}`;
        } }, `Registrar como candidata en ${x.id}`) : null),
    );
  }

  root.append(
    h('section', { class: 'cabecera' }, h('div', {}, h('p', { class: 'sobretitulo' }, 'Clasificación arancelaria'), h('h1', {}, '¿Qué subpartida corresponde?'), h('p', { class: 'muted' }, 'Reglas verificables sobre el texto oficial del Arancel de Aduanas; distingue HS, subpartida nacional y código de destino.'))),
    h('div', { class: 'grid-2' }, form, out),
  );
  // Precarga el caso: pulpa congelada declarada como fruta fresca (error oficial del caso)
  const declarada = form.querySelector('[name=declarada]');
  if (exps[0]?.clasificacion?.declarada?.includes('08.10')) declarada.value = '0810.90.90.00';
  calcular();
}
