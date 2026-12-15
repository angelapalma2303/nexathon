// Perfil de empresa, configuración de otra empresa (sin cuenta) y creación de expedientes.
import { h, icon, origen, vacio } from '../ui/dom.js';
import { mercado, mercadosDisponibles } from '../domain/expediente.js';
import * as store from '../state/store.js';

function selectorEmpresa() {
  const st = store.obtener();
  const sel = h('select', { id: 'empresa-activa', onchange: (e) => { store.activarEmpresa(e.target.value); location.hash = '#/'; } },
    st.empresas.map((e) => h('option', { value: e.id, selected: e.id === st.empresaActivaId }, e.razonSocial)));
  return h('label', { class: 'campo' }, 'Empresa activa', sel);
}

function formExpediente(empresa) {
  const msg = h('p', { class: 'form-msg', role: 'status', 'aria-live': 'polite' });
  const prod = h('select', { name: 'producto', required: true }, empresa.productos.map((p) => h('option', { value: p.id }, p.nombreComercial)));
  const merc = h('select', { name: 'mercado', required: true }, empresa.mercados.map((c) => h('option', { value: c }, `${mercado(c).pais} (${mercado(c).ciudad})`)));
  return h('form', {
    class: 'form', onsubmit: (ev) => {
      ev.preventDefault();
      try {
        const x = store.nuevoExpediente({ empresaId: empresa.id, productoId: prod.value, mercadoCodigo: merc.value });
        location.hash = `#/expediente/${encodeURIComponent(x.id)}`;
      } catch (e) {
        msg.textContent = e.message;
        msg.className = 'form-msg form-msg--error';
      }
    },
  },
  h('div', { class: 'form-fila' }, h('label', { class: 'campo' }, 'Producto', prod), h('label', { class: 'campo' }, 'Mercado de destino', merc)),
  h('button', { type: 'submit', class: 'btn' }, 'Crear expediente'),
  msg);
}

function filaProducto(i) {
  return h('div', { class: 'form-fila producto-fila' },
    h('label', { class: 'campo' }, `Producto ${i + 1}${i === 0 ? ' *' : ''}`, h('input', { name: `prod-nombre-${i}`, placeholder: 'Ej.: Pulpa congelada de maracuyá', required: i === 0, maxlength: 80 })),
    h('label', { class: 'campo' }, 'Nombre científico (opcional)', h('input', { name: `prod-cientifico-${i}`, maxlength: 80 })));
}

function formEmpresa(rerender) {
  const msg = h('p', { class: 'form-msg', role: 'status', 'aria-live': 'polite' });
  const form = h('form', {
    class: 'form', novalidate: true, onsubmit: (ev) => {
      ev.preventDefault();
      const f = new FormData(form);
      const productos = [0, 1, 2].map((i) => ({ nombreComercial: String(f.get(`prod-nombre-${i}`) || '').trim(), nombreCientifico: String(f.get(`prod-cientifico-${i}`) || '').trim() })).filter((p) => p.nombreComercial);
      const res = store.guardarEmpresa({
        razonSocial: String(f.get('razonSocial') || ''),
        ruc: String(f.get('ruc') || '').trim() || null,
        region: String(f.get('region') || ''),
        ciudad: String(f.get('ciudad') || ''),
        productos,
        mercados: f.getAll('mercados'),
      });
      if (!res.ok) {
        msg.className = 'form-msg form-msg--error';
        msg.textContent = res.errores.join(' ');
        return;
      }
      // La URL no cambia (#/empresa): se vuelve a dibujar para reflejar la empresa activa.
      rerender({ mensaje: `Empresa «${res.empresa.razonSocial}» guardada y activada.` });
    },
  },
  h('div', { class: 'form-fila' },
    h('label', { class: 'campo' }, 'Razón social *', h('input', { name: 'razonSocial', required: true, maxlength: 120 })),
    h('label', { class: 'campo' }, 'RUC (opcional, no se publica)', h('input', { name: 'ruc', inputmode: 'numeric', pattern: '\\d{11}', maxlength: 11 }))),
  h('div', { class: 'form-fila' },
    h('label', { class: 'campo' }, 'Región', h('input', { name: 'region', maxlength: 60 })),
    h('label', { class: 'campo' }, 'Ciudad', h('input', { name: 'ciudad', maxlength: 60 }))),
  [0, 1, 2].map(filaProducto),
  h('fieldset', { class: 'campo' }, h('legend', {}, 'Mercados de interés *'),
    mercadosDisponibles().map((m) => h('label', { class: 'check' }, h('input', { type: 'checkbox', name: 'mercados', value: m.codigo }), `${m.pais} (${m.ciudad})`)),
    h('p', { class: 'muted small' }, 'Mercados iniciales del prototipo; se podrán agregar otros.')),
  h('button', { type: 'submit', class: 'btn' }, 'Guardar y activar empresa'),
  msg);
  return form;
}

export function render(root, { rerender, mensaje } = {}) {
  const empresa = store.empresaActiva();
  root.append(
    h('section', { class: 'cabecera' }, h('div', {}, h('p', { class: 'sobretitulo' }, 'Perfil empresarial'), h('h1', {}, 'Empresa y expedientes'), h('p', { class: 'muted' }, 'Selva Viva Agroexport está precargada como caso de demostración. Puedes configurar otra empresa sin crear una cuenta.'))),
    mensaje ? h('p', { class: 'form-msg form-msg--ok', role: 'status' }, mensaje) : null,
    h('div', { class: 'grid-2' },
      h('section', { class: 'card' },
        h('h2', {}, icon('empresa'), 'Empresa activa'),
        selectorEmpresa(),
        empresa ? h('dl', { class: 'datos' },
          h('div', { class: 'dato' }, h('dt', {}, 'Razón social'), h('dd', {}, empresa.razonSocial, ' ', origen(empresa.origenDatos))),
          h('div', { class: 'dato' }, h('dt', {}, 'Ubicación'), h('dd', {}, [empresa.ciudad, empresa.region].filter(Boolean).join(', ') || h('span', { class: 'nd' }, 'No disponible'))),
          h('div', { class: 'dato' }, h('dt', {}, 'RUC'), h('dd', {}, empresa.ruc ? 'Registrado (no se publica)' : h('span', { class: 'nd' }, 'No disponible'))),
          h('div', { class: 'dato' }, h('dt', {}, 'Productos'), h('dd', {}, empresa.productos.map((p) => p.nombreComercial).join(' · '))),
          h('div', { class: 'dato' }, h('dt', {}, 'Mercados'), h('dd', {}, empresa.mercados.map((c) => mercado(c).pais).join(' · ')))) : vacio('Sin empresa.')),
      h('section', { class: 'card' },
        h('h2', {}, icon('expedientes'), 'Crear expediente de exportación'),
        h('p', { class: 'muted small' }, 'Selecciona producto y mercado. Se crea con un checklist preliminar de requisitos; los datos de la operación se completan después.'),
        empresa ? formExpediente(empresa) : vacio('Configura una empresa primero.'))),
    h('section', { class: 'card' },
      h('h2', {}, icon('empresa'), 'Configurar otra empresa'),
      h('p', { class: 'muted small' }, 'Los datos se guardan solo en este navegador. No ingreses información confidencial en una demostración pública.'),
      formEmpresa(rerender)),
  );
}
