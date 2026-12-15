// Vista pública de verificación (M10). Solo lectura: consulta el contrato vía RPC público.
// No usa localStorage ni datos del navegador que creó el expediente.
import { h, icon } from './ui/dom.js';
import { sha256Hex, shortHash } from './core/hash.js';
import { verificarHuella, RESULTADOS } from './domain/verificacion.js';
import * as chain from './core/chain.js';

const TIPOS = { 0: 'Otro', 1: 'Factura comercial', 2: 'Packing list', 3: 'Certificado fitosanitario o sanitario', 4: 'Certificado / prueba de origen', 5: 'Informe de laboratorio', 6: 'Documento de transporte' };
const EVENTOS = ['Creación del expediente', 'Identificación del lote', 'Procesamiento de la pulpa', 'Almacenamiento congelado', 'Registro documental', 'Auditoría', 'Detección de inconsistencias', 'Registro de versiones corregidas', 'Preparación del embarque', 'Salida de origen', 'Llegada al destino', 'Inspección aduanera', 'Recepción por el importador'];
const main = document.getElementById('contenido');
const p = new URLSearchParams(location.search);
const id = (p.get('id') || '').trim();
const red = p.get('red') || undefined;
const fecha = (ts) => new Date(ts * 1000).toLocaleString('es-PE');
const corta = (a) => (a ? `${a.slice(0, 6)}…${a.slice(-4)}` : '—');

async function respaldoRepositorio() {
  try {
    const man = await (await fetch('data/demo/documentos.json')).json();
    if (man.expediente !== id) return null;
    const docs = man.escenarios.B.documentos.concat(man.escenarios.A.documentos);
    const producto = docs[0]?.campos?.Producto || null;
    const registros = man.escenarios.A.documentos.map((d) => ({ docHash: d.sha256, prevHash: null, version: 1, docType: d.tipo })).concat(man.escenarios.B.documentos.map((d) => ({ docHash: d.sha256, prevHash: d.prevSha256, version: d.version, docType: d.tipo })));
    return { producto, origen: docs[0]?.campos?.['País de origen'] || null, registros };
  } catch {
    return null;
  }
}

function zonaVerificar(obtenerRegistros, etiqueta) {
  const out = h('div', { class: 'zona' });
  const input = h('input', { type: 'file', accept: 'application/pdf,.pdf', 'aria-label': 'Seleccionar archivo para verificar', onchange: async (e) => {
    const f = e.target.files[0];
    if (!f) return;
    const sha = await sha256Hex(f);
    const r = verificarHuella(sha, await obtenerRegistros());
    const info = RESULTADOS[r.resultado];
    out.replaceChildren(h('div', { class: `verif verif--${info.nivel}` },
      h('div', { class: 'verif__cab' }, etiqueta, h('strong', {}, f.name)),
      h('p', { class: 'verif__res' }, info.titulo),
      h('p', { class: 'small mono' }, `SHA-256 ${shortHash(sha, 10)}`),
      r.registro ? h('p', { class: 'small' }, `Versión ${r.registro.version}${r.registro.timestamp ? ` · registrada el ${fecha(r.registro.timestamp)}` : ''}`) : null));
  } });
  return h('section', { class: 'card' }, h('h2', {}, icon('check'), 'Verificar un archivo'), h('p', { class: 'small muted' }, 'El archivo no se sube a ningún servidor: su huella se calcula en tu dispositivo y se compara con el registro.'), h('label', { class: 'btn' }, 'Seleccionar PDF', input), out);
}

async function iniciar() {
  main.replaceChildren();
  if (!/^[A-Z0-9-]{6,40}$/.test(id)) {
    main.append(h('div', { class: 'vacio' }, h('p', { class: 'vacio__texto' }, 'Código de expediente no válido.'), h('p', { class: 'vacio__detalle' }, 'Escanea nuevamente el código QR del pasaporte técnico.')));
    return;
  }
  const net = await chain.redActiva(red).catch(() => null);
  const datos = net ? await chain.leerExpediente(id, red).catch((e) => ({ disponible: false, motivo: e.message })) : { disponible: false, motivo: 'Red no válida' };
  main.append(h('section', { class: 'cabecera' }, h('div', {}, h('p', { class: 'sobretitulo' }, 'Verificación pública de evidencias'), h('h1', { class: 'mono-titulo' }, id), h('p', { class: 'muted' }, net ? net.name : ''))));

  if (datos.disponible) {
    const evs = datos.evidencias;
    const vigentes = evs.filter((e) => !evs.some((o) => o.prevHash && o.prevHash.toLowerCase() === e.docHash.toLowerCase()));
    main.append(...[
      h('section', { class: 'card' },
        h('h2', {}, icon('cadena'), 'Estado de integridad'),
        h('dl', { class: 'datos' },
          h('div', { class: 'dato' }, h('dt', {}, 'Información pública'), h('dd', {}, datos.etiqueta || h('span', { class: 'nd' }, 'No publicada'))),
          h('div', { class: 'dato' }, h('dt', {}, 'Evidencias registradas'), h('dd', {}, `${evs.length} (${vigentes.length} vigente(s))`)),
          h('div', { class: 'dato' }, h('dt', {}, 'Contrato'), h('dd', {}, net.explorerContrato ? h('a', { href: net.explorerContrato, target: '_blank', rel: 'noopener', class: 'mono' }, corta(net.contrato)) : h('span', { class: 'mono' }, corta(net.contrato)))),
          h('div', { class: 'dato' }, h('dt', {}, 'Consulta'), h('dd', { class: 'small' }, `En vivo vía ${new URL(datos.rpc).host} · bloque ${datos.bloqueActual}`)))),
      h('section', { class: 'card' },
        h('h2', {}, 'Versiones registradas'),
        evs.length ? h('div', { class: 'tabla-wrap' }, h('table', { class: 'tabla' },
          h('thead', {}, h('tr', {}, h('th', {}, 'Documento'), h('th', {}, 'Versión'), h('th', {}, 'Huella'), h('th', {}, 'Fecha del bloque'), h('th', {}, 'Registrado por'), h('th', {}, 'Estado'))),
          h('tbody', {}, evs.map((e) => h('tr', {}, h('td', {}, TIPOS[e.docType] || 'Documento'), h('td', {}, `v${e.version}`), h('td', { class: 'mono small', title: e.docHash }, shortHash(e.docHash, 8)), h('td', { class: 'small' }, fecha(e.timestamp)), h('td', { class: 'mono small' }, corta(e.registrar)), h('td', {}, vigentes.includes(e) ? h('span', { class: 'chip chip--ok' }, 'Vigente') : h('span', { class: 'chip chip--neutro' }, 'Reemplazada')))))))
          : h('p', { class: 'nd' }, 'Este expediente aún no tiene evidencias registradas en la red.'),
        h('p', { class: 'small muted' }, 'La dirección indica la wallet que registró la evidencia; no prueba por sí sola la identidad legal de una persona o empresa.')),
      datos.eventos.length ? h('section', { class: 'card' }, h('h2', {}, 'Eventos publicados'), h('ul', { class: 'eventos eventos--sin' }, datos.eventos.map((e) => h('li', {}, h('strong', {}, `${e.eventType}. ${EVENTOS[e.eventType - 1] || 'Evento'}`), h('div', { class: 'small muted' }, `${fecha(e.timestamp)} · declarado por ${corta(e.registrar)}${e.note ? ` · ${e.note}` : ''}`))))) : null,
      zonaVerificar(async () => (await chain.leerExpediente(id, red)).evidencias, h('span', { class: 'nivel nivel--confirmada' }, 'Blockchain (testnet)')),
    ].filter(Boolean));
    return;
  }

  const respaldo = await respaldoRepositorio();
  main.append(
    h('section', { class: 'card' },
      h('h2', {}, icon('alerta'), 'Sin registro verificable en blockchain'),
      h('p', {}, datos.motivo || 'No se pudo consultar la red.'),
      h('p', { class: 'small muted' }, 'No se muestran transacciones porque no existen o no pudieron consultarse; nunca se presentan datos simulados como registros de blockchain.')),
    ...(respaldo ? [
      h('section', { class: 'card' },
        h('h2', {}, 'Información pública del expediente de demostración'),
        h('dl', { class: 'datos' }, h('div', { class: 'dato' }, h('dt', {}, 'Producto'), h('dd', {}, respaldo.producto || '—')), h('div', { class: 'dato' }, h('dt', {}, 'Origen'), h('dd', {}, respaldo.origen || '—'))),
        h('p', { class: 'small muted' }, 'Datos ficticios del caso. Sin importador, precios ni datos personales.')),
      zonaVerificar(async () => respaldo.registros, h('span', { class: 'nivel nivel--local' }, 'Huellas publicadas en el repositorio (respaldo; no es blockchain)')),
    ] : []),
  );
}
iniciar();
