// Verificación de integridad (M8). Lógica pura, aplicable a registros leídos de la blockchain o a la
// evidencia local. Resultados posibles (PROJECT_BRIEF M8.4):
//   coincide         → la huella es la versión vigente registrada
//   version_anterior → la huella existe pero fue reemplazada por una versión posterior
//   no_coincide      → el expediente tiene registros, pero ninguno con esta huella (archivo distinto/alterado)
//   sin_registro     → no existe un registro verificable para el expediente
import { sha256Hex } from '../core/hash.js';

const norm = (h) => String(h || '').toLowerCase().replace(/^0x/, '');

export const RESULTADOS = {
  coincide: { nivel: 'ok', titulo: 'Coincide con la versión vigente registrada' },
  version_anterior: { nivel: 'medio', titulo: 'Corresponde a una versión anterior (reemplazada)' },
  no_coincide: { nivel: 'critico', titulo: 'No coincide con ninguna evidencia registrada' },
  sin_registro: { nivel: 'neutro', titulo: 'No existe un registro verificable' },
};

/**
 * @param {string} hash SHA-256 del archivo (hex, con o sin 0x)
 * @param {{docHash:string, prevHash?:string|null}[]} registros evidencias del expediente
 */
export function verificarHuella(hash, registros = []) {
  const h = norm(hash);
  const lista = registros.filter((r) => r && r.docHash);
  if (!lista.length) return { resultado: 'sin_registro', registro: null };
  const registro = lista.find((r) => norm(r.docHash) === h);
  if (!registro) return { resultado: 'no_coincide', registro: null };
  const siguiente = lista.find((r) => norm(r.prevHash) === h);
  return siguiente ? { resultado: 'version_anterior', registro, reemplazadaPor: siguiente } : { resultado: 'coincide', registro };
}

// ------------------------------------------------------------------ cadena de hashes LOCAL
// Respaldo ante fallos de conectividad. NO es una blockchain: vive en este navegador y solo permite
// detectar alteraciones de sus propias entradas (AGENTS.md §8.3).
const canonico = (o) => JSON.stringify(Object.keys(o).sort().reduce((a, k) => ((a[k] = o[k]), a), {}));

export async function nuevaEntradaLocal(cadena, { expedienteId, docHash, prevHash = null, version, docType, eventType, nota = null, fecha = new Date().toISOString() }) {
  const anterior = cadena.at(-1)?.entryHash || '0'.repeat(64);
  const base = { indice: cadena.length, expedienteId, docHash: norm(docHash) || null, prevHash: prevHash ? norm(prevHash) : null, version: version ?? null, docType: docType ?? null, eventType, nota, fecha, prevEntryHash: anterior };
  return { ...base, entryHash: await sha256Hex(new TextEncoder().encode(canonico(base))) };
}

/** Recalcula la cadena; devuelve { integra, primeraAlterada } */
export async function verificarCadenaLocal(cadena) {
  let anterior = '0'.repeat(64);
  for (const e of cadena) {
    const { entryHash, ...base } = e;
    const calc = await sha256Hex(new TextEncoder().encode(canonico(base)));
    if (base.prevEntryHash !== anterior || calc !== entryHash) return { integra: false, primeraAlterada: e.indice };
    anterior = entryHash;
  }
  return { integra: true, primeraAlterada: null };
}
