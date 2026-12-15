// Sondeo de RPC públicos con JSON-RPC simple (fetch), sin wallet ni claves.
// Sirve para PV-09 y para elegir automáticamente un RPC que responda.
import { NETWORKS } from './networks.js';

async function call(url, method, params = [], timeoutMs = 8000) {
  const ctrl = new AbortController();
  const t = setTimeout(() => ctrl.abort(), timeoutMs);
  try {
    const res = await fetch(url, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ jsonrpc: '2.0', id: 1, method, params }),
      signal: ctrl.signal,
    });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const json = await res.json();
    if (json.error) throw new Error(json.error.message || 'Error JSON-RPC');
    return json.result;
  } finally {
    clearTimeout(t);
  }
}

/** Prueba un RPC: devuelve { url, ok, chainId, blockNumber, ms, error } */
export async function probeRpc(url, expectedChainId) {
  const t0 = performance.now();
  try {
    const chainId = parseInt(await call(url, 'eth_chainId'), 16);
    const blockNumber = parseInt(await call(url, 'eth_blockNumber'), 16);
    const ms = Math.round(performance.now() - t0);
    const ok = expectedChainId ? chainId === expectedChainId : true;
    return { url, ok, chainId, blockNumber, ms, error: ok ? null : `chainId inesperado (${chainId})` };
  } catch (e) {
    return { url, ok: false, ms: Math.round(performance.now() - t0), error: e.name === 'AbortError' ? 'Tiempo agotado' : String(e.message || e) };
  }
}

/** Devuelve el primer RPC que responde con la red correcta, o null. */
export async function firstWorkingRpc(netKey) {
  const net = NETWORKS[netKey];
  for (const url of net.rpcs) {
    const r = await probeRpc(url, net.chainId);
    if (r.ok) return r;
  }
  return null;
}
