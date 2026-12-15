// Datos y privacidad: exportar, importar y restablecer el estado local.
import { h, icon } from '../ui/dom.js';
import * as store from '../state/store.js';

export function render(root, { rerender }) {
  const msg = h('p', { class: 'form-msg', role: 'status', 'aria-live': 'polite' });
  const ok = (t) => { msg.className = 'form-msg form-msg--ok'; msg.textContent = t; };
  const err = (t) => { msg.className = 'form-msg form-msg--error'; msg.textContent = t; };

  const exportar = () => {
    const blob = new Blob([store.exportarJSON()], { type: 'application/json' });
    const a = h('a', { href: URL.createObjectURL(blob), download: `pasaporte-exportador-ia-${new Date().toISOString().slice(0, 10)}.json` });
    document.body.append(a);
    a.click();
    a.remove();
    ok('Archivo exportado.');
  };
  const input = h('input', {
    type: 'file', accept: 'application/json,.json', id: 'importar', onchange: async (e) => {
      const f = e.target.files[0];
      if (!f) return;
      try {
        store.importarJSON(await f.text());
        ok('Datos importados.');
        rerender();
      } catch (x) {
        err(x.message);
      }
    },
  });
  const restablecer = async () => {
    if (!confirm('¿Restablecer el caso de demostración? Se perderán las empresas y expedientes creados en este navegador.')) return;
    await store.restablecerDemo();
    ok('Caso de demostración restablecido.');
    rerender();
  };

  root.append(
    h('section', { class: 'cabecera' }, h('div', {}, h('p', { class: 'sobretitulo' }, 'Datos y privacidad'), h('h1', {}, 'Tus datos se quedan en este dispositivo'))),
    h('div', { class: 'grid-2' },
      h('section', { class: 'card' },
        h('h2', {}, icon('datos'), 'Dónde se guarda la información'),
        h('ul', { class: 'lista' },
          h('li', {}, 'Empresas y expedientes: en el almacenamiento local de este navegador (no hay servidor ni cuentas).'),
          h('li', {}, 'Blockchain (etapa 5): solo huellas criptográficas, versiones y eventos; nunca documentos, precios ni datos personales.'),
          h('li', {}, 'IA (etapas 3–4): solo el documento o texto que decidas analizar, a través de un intermediario seguro.'),
          h('li', {}, 'Para usar tus datos en otro equipo, exporta e importa el archivo JSON.'))),
      h('section', { class: 'card' },
        h('h2', {}, icon('datos'), 'Acciones'),
        h('div', { class: 'acciones-datos' },
          h('button', { type: 'button', class: 'btn', onclick: exportar }, 'Exportar datos (JSON)'),
          h('label', { class: 'campo' }, 'Importar datos (JSON)', input),
          h('button', { type: 'button', class: 'btn btn--secundario', onclick: restablecer }, 'Restablecer caso de demostración')),
        msg)),
  );
}
