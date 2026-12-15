// Guía de demostración (3 minutos) con el flujo oficial del reto y plan de contingencia.
import { h, icon } from '../ui/dom.js';
import * as store from '../state/store.js';
import { config } from '../core/config.js';

const PASOS = [
  ['0:00', 'Problema', '#/', 'Panel ejecutivo: riesgos del caso oficial y expediente bloqueado.'],
  ['0:20', '1. Mercados y recomendación', '#/mercados', 'Corea vs. Alemania: atractivo ≠ preparación ≠ admisibilidad (Novel Food).'],
  ['0:45', '2. Clasificación y requisitos', '#/clasificacion', 'Fruta fresca 08.10 → 0811.90.92.00; luego Requisitos y TLC (30 % → 0 % con certificado de origen).'],
  ['1:05', '3–4. Auditoría con errores y riesgos', '#/auditoria', 'Cargar escenario A → Auditar: 6 críticos, origen ausente → Registrar.'],
  ['1:35', '5. Exposición económica', '#/finanzas', 'Retención > valor de la mercancía; exposición evitable potencial (simulada).'],
  ['1:55', '6–8. Blockchain: original, alterado y versión anterior', '#/trazabilidad', 'Verificar factura v2 (coincide, tx y bloque) → copia alterada (no coincide).'],
  ['2:30', '9. QR desde otro dispositivo', '#/trazabilidad', 'Escanear el QR con el celular: verificación pública sin login ni wallet.'],
  ['2:45', '10. Diagnóstico del expediente subsanado', '#/diagnostico', 'Auditoría escenario B registrada → "Pendiente de verificaciones" (nunca "autorizado"); informe imprimible.'],
];

export async function render(root, { rerender, mensaje } = {}) {
  const cfg = await config();
  const listoIA = Boolean(cfg.iaWorkerUrl);
  const listoRed = Boolean(cfg.contratos?.[cfg.red]);
  const chk = (ok, texto, detalle) => h('li', { class: ok ? 'chk chk--ok' : 'chk chk--pend' }, h('strong', {}, ok ? '✅ ' : '⏳ ', texto), detalle ? h('div', { class: 'small muted' }, detalle) : null);
  root.append(
    h('section', { class: 'cabecera' }, h('div', {}, h('p', { class: 'sobretitulo' }, 'Guía de demostración'), h('h1', {}, 'Demo de 3 minutos'), h('p', { class: 'muted' }, 'Flujo oficial del reto con la operación ficticia de Selva Viva Agroexport.'))),
    mensaje ? h('p', { class: 'form-msg form-msg--ok', role: 'status' }, mensaje) : null,
    h('div', { class: 'grid-2' },
      h('section', { class: 'card' },
        h('h2', {}, icon('check'), 'Antes de presentar'),
        h('ul', { class: 'checklist' },
          chk(true, 'Datos de demostración y documentos ficticios A/B', 'Restablecer para empezar desde el escenario A.'),
          chk(listoIA, 'IA real conectada (PV-04)', listoIA ? 'Extracción con IA real.' : 'Sin intermediario: la auditoría usa el modo demostrativo rotulado.'),
          chk(listoRed, 'Contrato en testnet (PV-05)', listoRed ? `Red ${cfg.red}.` : 'Sin contrato: la verificación se muestra como evidencia local rotulada.'),
          chk(listoRed, 'Evidencias preconfirmadas en la red', 'Registrar A y B con anticipación para no esperar confirmaciones durante el pitch.'),
          chk(false, 'QR probado en un celular con datos móviles (PV-07)', 'Comprobación manual del equipo.')),
        h('button', { type: 'button', class: 'btn', onclick: async () => {
          if (!confirm('¿Restablecer el caso de demostración? Se borran los cambios hechos en este navegador.')) return;
          await store.restablecerDemo();
          rerender?.({ mensaje: 'Caso de demostración restablecido: listo para empezar por el escenario A.' });
        } }, 'Preparar demo (restablecer datos)')),
      h('section', { class: 'card' },
        h('h2', {}, icon('alerta'), 'Plan de contingencia'),
        h('ul', { class: 'lista small' },
          h('li', {}, 'Sin internet: todo salvo IA y blockchain funciona localmente; los respaldos están rotulados.'),
          h('li', {}, 'IA caída: la auditoría cambia sola al modo demostrativo (rotulado).'),
          h('li', {}, 'RPC caído: conmutación automática entre RPC públicos; si fallan todos, se indica "sin registro verificable".'),
          h('li', {}, 'Transacción en vivo lenta: mostrar su estado "pendiente" real y verificar la evidencia preconfirmada.'),
          h('li', {}, 'QR no abre en el celular del jurado: usar el celular del equipo con datos móviles.')))),
    h('section', { class: 'card' },
      h('h2', {}, 'Recorrido (3 minutos)'),
      h('ol', { class: 'pasos' }, PASOS.map(([t, titulo, ruta, texto]) => h('li', { class: 'paso' }, h('span', { class: 'paso__t mono' }, t), h('div', {}, h('a', { href: ruta }, h('strong', {}, titulo)), h('div', { class: 'small muted' }, texto)))))),
  );
}
