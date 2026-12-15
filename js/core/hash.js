// Huellas criptográficas SHA-256 con la Web Crypto API (navegador y Node.js >= 20).
// Etiqueta de evidencia: "Hash criptográfico real" (AGENTS.md §8.3).

/** Convierte un ArrayBuffer/TypedArray en hexadecimal en minúsculas. */
export function toHex(buffer) {
  const bytes = buffer instanceof Uint8Array ? buffer : new Uint8Array(buffer);
  let out = '';
  for (const b of bytes) out += b.toString(16).padStart(2, '0');
  return out;
}

/**
 * SHA-256 de un archivo o datos binarios.
 * @param {Blob|ArrayBuffer|Uint8Array} data
 * @returns {Promise<string>} 64 caracteres hexadecimales
 */
export async function sha256Hex(data) {
  let buf = data;
  if (typeof Blob !== 'undefined' && data instanceof Blob) buf = await data.arrayBuffer();
  const digest = await globalThis.crypto.subtle.digest('SHA-256', buf);
  return toHex(digest);
}

/** Formato bytes32 para el contrato: "0x" + 64 hex. */
export function toBytes32(hex) {
  const clean = String(hex).toLowerCase().replace(/^0x/, '');
  if (!/^[0-9a-f]{64}$/.test(clean)) throw new Error('Hash SHA-256 inválido');
  return '0x' + clean;
}

/** Abreviación legible: 0x1234…abcd */
export function shortHash(hex, n = 6) {
  const h = String(hex).replace(/^0x/, '');
  return `0x${h.slice(0, n)}…${h.slice(-4)}`;
}

/** Compara dos hashes ignorando mayúsculas y prefijo 0x. */
export function sameHash(a, b) {
  const norm = (x) => String(x || '').toLowerCase().replace(/^0x/, '');
  return norm(a).length === 64 && norm(a) === norm(b);
}
