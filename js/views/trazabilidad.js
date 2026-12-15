// M8 Blockchain + M9 Trazabilidad + M10 QR (gestión). Distingue siempre:
// hash real · evidencia local · cadena de hashes local · transacción pendiente · confirmada en testnet.
import { h, icon, origen, vacio, fechaCorta } from '../ui/dom.js';
import { sha256Hex, shortHash } from '../core/hash.js';
import { qrSvg } from '../core/qr.js';
import { TIPOS_DOCUMENTO } from '../domain/expediente.js';
import { verificarHuella, RESULTADOS, verificarCadenaLocal } from '../domain/verificacion.js';
import * as chain from '../core/chain.js';
import * as store from '../state/store.js';

const EVENTOS = ['Creación del expediente', 'Identificación del lote', 'Procesamiento de la pulpa', 'Almacenamiento congelado', 'Registro documental', 'Auditoría', 'Detección de inconsistencias', 'Registro de versiones corregidas', 'Preparación del embarque', 'Salida de origen', 'Llegada al destino', 'Inspección aduanera', 'Recepción por el importador'];
const ETQ = { hash: 'Hash criptográfico real', local: 'Evidencia local', cadena: 'Cadena de hashes local', pendiente: 'Transacción pendiente', confirmada: 'Transacción confirmada en testnet' };
let redLocal = false; // en la red local de pruebas no se rotula como testnet
const badge = (k) => h('span', { class: `nivel nivel--${k}` }, k === 'confirmada' && redLocal ? 'Transacción confirmada (red local de pruebas)' : ETQ[k]);

let manifiesto = null;
const cargarManifiesto = async () => (manifiesto ??= await (await fetch(new URL('../../data/demo/documentos.json', import.meta.url))).json());

export async function render(root, { rerender, mensaje } = {}) {
  const empresa = store.empresaActiva();
  const exps = empresa ? store.expedientesDe(empresa.id) : [];
  if (!exps.length) return root.append(vacio('No hay expedientes.', 'Crea un expediente en la sección Empresa.'));
  const params = new URLSearchParams(location.hash.split('?')[1] || '');
  const expId = exps.find((e) => e.id === params.get('exp'))?.id || exps[0].id;
  const x = store.expediente(expId);
  const [net, enRed, man] = await Promise.all([chain.redActiva(), chain.leerExpediente(x.publicId).catch((e) => ({ disponible: false, motivo: e.message })), cargarManifiesto()]);
  const wallet = Boolean(globalThis.ethereum);
  redLocal = Boolean(net.local);
  const local = x.registroLocal || [];
  const integridadLocal = await verificarCadenaLocal(local);
  const enCadena = new Set((enRed.evidencias || []).map((e) => e.docHash.toLowerCase()));
  const estadoTx = (sha) => (x.blockchain || []).find((b) => b.sha256 === sha && b.tipo !== 'evento');
  const msg = h('p', { class: 'form-msg', role: 'status', 'aria-live': 'polite' });
  const recargar = (texto) => rerender?.({ mensaje: texto });

  // ------------------------------------------------------------- registro de evidencias
  const docs = [...(x.documentos || [])].sort((a, b) => a.tipo.localeCompare(b.tipo) || a.version - b.version);
  const filaDoc = (d) => {
    const enLocal = local.some((e) => e.docHash === d.sha256);
    const onchain = enCadena.has('0x' + d.sha256);
    const tx = estadoTx(d.sha256);
    const prevEnRed = !d.prevSha256 || enCadena.has('0x' + d.prevSha256);
    const prevEnLocal = !d.prevSha256 || local.some((e) => e.docHash === d.prevSha256);
    const datos = { publicId: x.publicId, sha256: d.sha256, prevSha256: d.prevSha256, version: d.version, docType: TIPOS_DOCUMENTO[d.tipo]?.codigo ?? 0, eventType: d.version > 1 ? 2 : 1 };
    const btnLocal = enLocal ? null : h('button', { type: 'button', class: 'btn btn--secundario btn--chico', disabled: !prevEnLocal, title: prevEnLocal ? '' : 'Registra primero la versión anterior', onclick: async () => {
      await store.registrarEvidenciaLocal(x.id, { expedienteId: x.publicId, docHash: d.sha256, prevHash: d.prevSha256, version: d.version, docType: datos.docType, eventType: datos.eventType });
      recargar('Evidencia local registrada (solo en este navegador; no es blockchain).');
    } }, 'Registrar evidencia local');
    let btnRed = null;
    if (!onchain && !(tx && tx.estado === 'pendiente')) {
      const motivo = !enRed.disponible ? enRed.motivo : !wallet ? 'Se necesita una wallet (MetaMask) de una dirección autorizada.' : !prevEnRed ? 'Registra primero la versión anterior en la red.' : '';
      btnRed = h('button', { type: 'button', class: 'btn btn--chico', disabled: Boolean(motivo), title: motivo, onclick: async (ev) => {
        ev.currentTarget.disabled = true;
        await chain.registrarEvidencia(datos, (e) => {
          msg.className = `form-msg ${e.estado === 'error' ? 'form-msg--error' : ''}`;
          msg.textContent = e.mensaje || '';
          if (e.tx) store.registrarTransaccion(x.id, { tipo: 'evidencia', sha256: d.sha256, documento: d.tipo, version: d.version, ...e });
        });
        if (!msg.className.includes('error')) recargar(msg.textContent);
      } }, 'Registrar en testnet');
    }
    return h('tr', {},
      h('td', {}, TIPOS_DOCUMENTO[d.tipo]?.nombre || d.tipo, h('div', { class: 'muted small' }, `v${d.version} · ${d.vigente ? 'vigente' : 'reemplazada'}`)),
      h('td', { class: 'mono small', title: d.sha256 }, shortHash(d.sha256, 8), h('div', {}, badge('hash'))),
      h('td', {}, enLocal ? badge('local') : btnLocal),
      h('td', {}, onchain ? [badge('confirmada'), tx?.explorador ? h('div', {}, h('a', { href: tx.explorador, target: '_blank', rel: 'noopener', class: 'small' }, 'Ver transacción')) : null]
        : tx?.estado === 'pendiente' ? [badge('pendiente'), tx.explorador ? h('div', {}, h('a', { href: tx.explorador, target: '_blank', rel: 'noopener', class: 'small' }, 'Ver en explorador')) : null]
        : btnRed));
  };

  // ------------------------------------------------------------- verificación
  const salidaVer = h('div', { class: 'zona' });
  const verificar = async (bytes, nombre) => {
    const sha = await sha256Hex(bytes);
    const rLocal = verificarHuella(sha, local);
    let rRed = null, txInfo = null, errorRed = null;
    if (enRed.disponible) {
      try {
        const evs = (await chain.leerExpediente(x.publicId)).evidencias;
        rRed = verificarHuella(sha, evs);
        if (rRed.registro) txInfo = await chain.buscarTransaccion(sha);
      } catch (e) { errorRed = e.message; }
    }
    const tarjeta = (titulo, r, nivelEtiqueta, extra) => {
      const info = RESULTADOS[r.resultado];
      return h('div', { class: `verif verif--${info.nivel}` }, h('div', { class: 'verif__cab' }, nivelEtiqueta, h('strong', {}, titulo)), h('p', { class: 'verif__res' }, info.titulo),
        r.registro ? h('p', { class: 'small muted' }, `Versión ${r.registro.version} · ${TIPOS_DOCUMENTO[Object.keys(TIPOS_DOCUMENTO).find((k) => TIPOS_DOCUMENTO[k].codigo === r.registro.docType)]?.nombre || 'documento'}${r.registro.timestamp ? ` · registrada ${new Date(r.registro.timestamp * 1000).toLocaleString('es-PE')}` : r.registro.fecha ? ` · ${fechaCorta(r.registro.fecha)}` : ''}`) : null,
        extra);
    };
    salidaVer.replaceChildren(
      h('p', {}, 'Archivo: ', h('strong', {}, nombre), ' · SHA-256 ', h('span', { class: 'mono small', title: sha }, shortHash(sha, 10)), ' ', badge('hash')),
      h('div', { class: 'grid-2' },
        enRed.disponible
          ? tarjeta(`Blockchain — ${net.name}`, rRed || { resultado: 'sin_registro' }, badge('confirmada'), [
            txInfo?.tx ? h('dl', { class: 'datos small' },
              h('div', { class: 'dato' }, h('dt', {}, 'Transacción'), h('dd', { class: 'mono' }, txInfo.explorador ? h('a', { href: txInfo.explorador, target: '_blank', rel: 'noopener' }, shortHash(txInfo.tx, 10)) : shortHash(txInfo.tx, 10))),
              h('div', { class: 'dato' }, h('dt', {}, 'Red'), h('dd', {}, txInfo.redNombre)),
              h('div', { class: 'dato' }, h('dt', {}, 'Contrato'), h('dd', { class: 'mono' }, shortHash(txInfo.contrato, 8))),
              h('div', { class: 'dato' }, h('dt', {}, 'Bloque'), h('dd', {}, `${txInfo.bloque} · ${txInfo.confirmaciones} confirmación(es)`))) : txInfo?.error ? h('p', { class: 'small muted' }, txInfo.error) : null,
            errorRed ? h('p', { class: 'form-msg form-msg--error' }, errorRed) : null,
            h('p', { class: 'small muted' }, 'Consultado directamente en la red mediante RPC público (sin wallet).')])
          : h('div', { class: 'verif verif--neutro' }, h('strong', {}, 'Blockchain'), h('p', {}, enRed.motivo || 'No disponible'), h('p', { class: 'small muted' }, 'No se muestran resultados de blockchain hasta que exista un contrato desplegado.')),
        tarjeta('Evidencia local (este navegador)', rLocal, badge('cadena'), h('p', { class: 'small muted' }, 'Respaldo local: no es una blockchain ni sirve para verificar desde otro dispositivo.'))),
    );
  };
  const demos = [
    ...man.escenarios.A.documentos.filter((d) => d.tipo === 'factura_comercial').map((d) => ({ etiqueta: 'Factura v1 (escenario A)', url: `../../${man.escenarios.A.ruta}${d.archivo}`, nombre: d.archivo })),
    ...man.escenarios.B.documentos.filter((d) => d.tipo === 'factura_comercial').map((d) => ({ etiqueta: 'Factura v2 (escenario B)', url: `../../${man.escenarios.B.ruta}${d.archivo}`, nombre: d.archivo })),
    { etiqueta: 'Copia alterada (1 dígito distinto)', url: '../../demo/pdf/poc/factura-ficticia-alterada.pdf', nombre: 'factura-ficticia-alterada.pdf' },
  ];

  // ------------------------------------------------------------- eventos
  const selEvento = h('select', { name: 'evento' }, EVENTOS.map((n, i) => h('option', { value: i + 1, selected: i === 8 }, `${i + 1}. ${n}`)));
  const notaEvento = h('input', { name: 'nota', maxlength: 140, placeholder: 'Nota pública opcional (sin datos sensibles)' });
  const registrarEventoUI = async (enTestnet) => {
    const evento = Number(selEvento.value);
    const nombre = EVENTOS[evento - 1];
    if (!enTestnet) {
      store.registrarEventoTrazabilidad(x.id, { evento, nombre, tipo: 'declarado', nota: notaEvento.value || null });
      await store.registrarEvidenciaLocal(x.id, { expedienteId: x.publicId, eventType: 100 + evento, nota: nombre });
      return recargar(`Evento "${nombre}" declarado (evidencia local).`);
    }
    await chain.registrarEvento({ publicId: x.publicId, eventType: evento, nota: notaEvento.value || nombre }, (e) => {
      msg.className = `form-msg ${e.estado === 'error' ? 'form-msg--error' : ''}`;
      msg.textContent = e.mensaje || '';
      if (e.tx) store.registrarTransaccion(x.id, { tipo: 'evento', evento, ...e });
      if (e.estado === 'confirmada') store.registrarEventoTrazabilidad(x.id, { evento, nombre, tipo: 'declarado', nota: notaEvento.value || null, tx: e.tx });
    });
    if (!msg.className.includes('error')) recargar(msg.textContent);
  };

  // ------------------------------------------------------------- QR
  const etiquetaSugerida = [x.producto.nombreComercial, 'Origen: Perú', x.lote?.publicable && x.lote?.codigo ? `Lote ${x.lote.codigo}` : null].filter(Boolean).join(' · ').slice(0, 140);
  const inputEtiqueta = h('input', { value: (enRed.etiqueta || etiquetaSugerida), maxlength: 140, 'aria-label': 'Etiqueta pública' });
  const publicarEtiqueta = async () => {
    await chain.fijarEtiquetaPublica(x.publicId, inputEtiqueta.value, (e) => {
      msg.className = `form-msg ${e.estado === 'error' ? 'form-msg--error' : ''}`;
      msg.textContent = e.estado === 'confirmada' ? `Etiqueta pública registrada (bloque ${e.bloque}).` : e.mensaje || 'Enviando…';
    });
    if (!msg.className.includes('error')) recargar(msg.textContent);
  };
  const urlPublica = new URL(`verificar.html?id=${encodeURIComponent(x.publicId)}&red=${net.key}`, location.href.split('#')[0]).href;

  root.append(
    h('section', { class: 'cabecera' }, h('div', {}, h('p', { class: 'sobretitulo' }, 'Blockchain y trazabilidad'), h('h1', {}, '¿Cómo verificamos que las evidencias no fueron alteradas?'), h('p', { class: 'muted' }, 'Huellas SHA-256 registradas en una red de pruebas pública; verificación sin wallet desde cualquier dispositivo.'))),
    mensaje ? h('p', { class: 'form-msg form-msg--ok', role: 'status' }, mensaje) : null,
    h('section', { class: 'card' },
      h('div', { class: 'form-fila' },
        h('label', { class: 'campo' }, 'Expediente', h('select', { onchange: (e) => { location.hash = `#/trazabilidad?exp=${encodeURIComponent(e.target.value)}`; } }, exps.map((e) => h('option', { value: e.id, selected: e.id === expId }, `${e.id} · ${e.producto.nombreComercial} → ${e.mercado.pais}`)))),
        h('div', { class: 'campo' }, 'Red', h('div', {}, h('strong', {}, net.name), !net.contrato ? h('div', { class: 'small muted' }, 'Contrato aún no desplegado (PV-05).') : net.explorerContrato ? [' · ', h('a', { href: net.explorerContrato, target: '_blank', rel: 'noopener' }, `contrato ${shortHash(net.contrato, 6)}`)] : h('div', { class: 'small mono' }, `contrato ${shortHash(net.contrato, 6)}`))),
        h('div', { class: 'campo' }, 'Estado de lectura', h('div', { class: 'small' }, enRed.disponible ? `Conectado vía ${new URL(enRed.rpc).host} · bloque ${enRed.bloqueActual} · ${enRed.evidencias.length} evidencia(s) y ${enRed.eventos.length} evento(s) en la red` : enRed.motivo)),
        h('div', { class: 'campo' }, 'Wallet para registrar', h('div', { class: 'small' }, wallet ? 'Detectada (solo direcciones autorizadas pueden escribir).' : 'No detectada. No es necesaria para verificar.'))),
      h('p', { class: 'small muted' }, 'Niveles de evidencia: ', badge('hash'), ' ', badge('local'), ' ', badge('cadena'), ' ', badge('pendiente'), ' ', badge('confirmada'), '. Esta app no usa simulaciones de blockchain: lo que no está en la red se rotula como local.')),
    h('section', { class: 'card' },
      h('h2', {}, icon('cadena'), 'Registro de evidencias'),
      docs.length ? h('div', { class: 'tabla-wrap' }, h('table', { class: 'tabla' }, h('thead', {}, h('tr', {}, h('th', {}, 'Documento'), h('th', {}, 'Huella'), h('th', {}, 'Evidencia local'), h('th', {}, 'Blockchain (testnet)'))), h('tbody', {}, docs.map(filaDoc))))
        : vacio('El expediente no tiene documentos registrados.', 'Registra documentos en Auditoría documental (se calculan sus huellas).'),
      msg,
      local.length ? h('p', { class: 'small' }, badge('cadena'), ` ${local.length} entrada(s) · `, integridadLocal.integra ? h('span', { class: 'ok-msg' }, 'cadena íntegra') : h('strong', { class: 'form-msg--error' }, `cadena alterada desde la entrada ${integridadLocal.primeraAlterada}`)) : null,
      h('p', { class: 'small muted' }, 'En la red se guarda solo: ID del expediente (hash), huella, versión, tipo de documento, tipo de evento, versión anterior, fecha del bloque y dirección del registrador. Nunca documentos, precios ni datos personales.')),
    h('section', { class: 'card' },
      h('h2', {}, icon('check'), 'Verificar un documento'),
      h('div', { class: 'row' }, demos.map((d) => h('button', { type: 'button', class: 'btn btn--secundario btn--chico', onclick: async () => verificar(await (await fetch(new URL(d.url, import.meta.url))).arrayBuffer(), d.nombre) }, d.etiqueta)),
        h('label', { class: 'btn btn--chico' }, 'Verificar otro PDF', h('input', { type: 'file', accept: 'application/pdf,.pdf', onchange: async (e) => { const f = e.target.files[0]; if (f) verificar(await f.arrayBuffer(), f.name); } }))),
      salidaVer),
    h('div', { class: 'grid-2' },
      h('section', { class: 'card' },
        h('h2', {}, 'Trazabilidad documental y logística'),
        h('ul', { class: 'eventos eventos--sin' }, (x.trazabilidad || []).map((t) => h('li', {}, h('strong', {}, `${t.evento}. ${t.nombre}`), ' ', h('span', { class: `chip chip--${t.tipo === 'respaldado' ? 'ok' : 'neutro'}` }, t.tipo === 'respaldado' ? 'Respaldado por evidencia' : 'Declarado'), t.tx ? h('span', { class: 'chip chip--ok' }, 'En testnet') : null, h('div', { class: 'small muted' }, fechaCorta(t.fecha), t.nota ? ` · ${t.nota}` : '')))),
        h('div', { class: 'form-fila' }, h('label', { class: 'campo' }, 'Nuevo evento', selEvento), h('label', { class: 'campo' }, 'Nota', notaEvento)),
        h('div', { class: 'row' },
          h('button', { type: 'button', class: 'btn btn--secundario', onclick: () => registrarEventoUI(false) }, 'Declarar evento (local)'),
          h('button', { type: 'button', class: 'btn', disabled: !enRed.disponible || !wallet, title: !enRed.disponible ? enRed.motivo : !wallet ? 'Se necesita una wallet autorizada' : '', onclick: () => registrarEventoUI(true) }, 'Registrar evento en testnet')),
        h('p', { class: 'small muted' }, 'Los eventos logísticos son declarados por quien los registra: no hay sensores IoT, GPS ni monitoreo de temperatura. La blockchain registra la declaración, no verifica que el hecho físico ocurrió.')),
      h('section', { class: 'card' },
        h('h2', {}, icon('mundo'), 'Verificación pública por QR'),
        h('div', { class: 'qr-row' }, (() => { const q = h('div', { class: 'qr', 'aria-label': 'Código QR de verificación pública' }); q.innerHTML = qrSvg(urlPublica, { alt: 'QR de verificación pública' }); return q; })(),
          h('div', {}, h('label', { class: 'campo' }, 'Información pública del expediente (se guarda en la red; sin datos confidenciales)', inputEtiqueta),
            h('button', { type: 'button', class: 'btn btn--secundario btn--chico', disabled: !enRed.disponible || !wallet, title: !enRed.disponible ? enRed.motivo : !wallet ? 'Se necesita una wallet autorizada' : '', onclick: publicarEtiqueta }, enRed.etiqueta ? 'Actualizar etiqueta pública' : 'Publicar etiqueta pública'),
            h('p', { class: 'small' }, 'El comprador lo abre desde su celular, sin iniciar sesión ni wallet. La vista consulta la red directamente (no depende de este navegador) y muestra solo datos no confidenciales.'), h('p', { class: 'mono small' }, urlPublica), h('a', { class: 'btn btn--secundario btn--chico', href: urlPublica, target: '_blank', rel: 'noopener' }, 'Abrir vista pública'))))),
  );
}
