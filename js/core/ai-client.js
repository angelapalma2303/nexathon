// Cliente del intermediario de IA (D-007/D-008). La clave NUNCA está en el navegador: solo la URL pública
// del Worker (data/config.json). Si no está configurada o falla, la app usa el modo demostrativo.
let configPromesa = null;
export function configIA() {
  configPromesa ??= fetch(new URL('../../data/config.json', import.meta.url)).then((r) => (r.ok ? r.json() : {})).catch(() => ({}));
  return configPromesa;
}

const HINT = { prueba_origen: 'certificado_origen', certificado_sanitario: 'certificado_sanitario', factura_comercial: 'factura_comercial', packing_list: 'packing_list', informe_laboratorio: 'informe_laboratorio', documento_transporte: 'documento_transporte' };

function base64(bytes) {
  let s = '';
  const u = new Uint8Array(bytes);
  for (let i = 0; i < u.length; i += 0x8000) s += String.fromCharCode(...u.subarray(i, i + 0x8000));
  return btoa(s);
}

/** Estado de la IA: { disponible, url, motivo } */
export async function estadoIA() {
  const { iaWorkerUrl } = await configIA();
  if (!iaWorkerUrl) return { disponible: false, motivo: 'IA no configurada (intermediario pendiente de despliegue, PV-04)' };
  try {
    const r = await fetch(`${iaWorkerUrl.replace(/\/$/, '')}/api/health`);
    const j = await r.json();
    return j.iaConfigurada ? { disponible: true, url: iaWorkerUrl, modelo: j.modelo } : { disponible: false, motivo: 'El intermediario no tiene la clave configurada' };
  } catch {
    return { disponible: false, motivo: 'El intermediario no responde' };
  }
}

/** Extrae campos con la IA real. Devuelve { ok, campos, advertencias, modelo } o { ok:false, motivo }. */
export async function extraerConIA(bytes, tipo, nombre) {
  const { iaWorkerUrl } = await configIA();
  if (!iaWorkerUrl) return { ok: false, motivo: 'no_configurada' };
  try {
    const r = await fetch(`${iaWorkerUrl.replace(/\/$/, '')}/api/ai/extract`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ docTypeHint: HINT[tipo] || 'otro', fileName: nombre, pdfBase64: base64(bytes) }),
    });
    const j = await r.json();
    if (!r.ok || !j.ok) return { ok: false, motivo: j.error || `HTTP ${r.status}` };
    return { ok: true, campos: j.datos.campos, advertencias: j.datos.advertencias || [], modelo: j.modelo, ilegible: j.datos.tipoDocumentoDetectado === 'ilegible' };
  } catch (e) {
    return { ok: false, motivo: e.message };
  }
}
