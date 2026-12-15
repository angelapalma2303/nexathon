// Interacción con el contrato EvidenceRegistry (D-009/D-010/D-011).
// Lectura: RPC público SIN wallet ni claves (cualquier dispositivo). Escritura: wallet del navegador
// (MetaMask) de una dirección autorizada en el contrato. Nunca se fabrican hashes de transacción:
// todo identificador mostrado proviene de la red.
import { ethers } from '../../vendor/ethers/ethers.min.js';
import { NETWORKS, explorerTx, explorerAddress } from './networks.js';
import { config } from './config.js';

let abiPromesa = null;
const abi = () => (abiPromesa ??= fetch(new URL('../../contracts/build/EvidenceRegistry.json', import.meta.url)).then((r) => r.json()).then((a) => a.abi));

export const idExpediente = (publicId) => ethers.id(String(publicId));
export const bytes32 = (hex) => '0x' + String(hex).toLowerCase().replace(/^0x/, '').padStart(64, '0');
const ZERO = ethers.ZeroHash;

/** Red activa según data/config.json (o parámetro). { key, name, chainId, rpcs, explorer, contrato } */
export async function redActiva(clave) {
  const cfg = await config();
  const key = clave || cfg.red || 'sepolia';
  const net = NETWORKS[key];
  if (!net) throw new Error(`Red desconocida: ${key}`);
  return { ...net, contrato: cfg.contratos?.[key] || null, explorerContrato: cfg.contratos?.[key] ? explorerAddress(key, cfg.contratos[key]) : null };
}

/** Lector de solo lectura con conmutación entre RPC públicos. Devuelve null si no hay contrato. */
export async function lector(clave) {
  const net = await redActiva(clave);
  if (!net.contrato) return { net, contrato: null, motivo: 'Contrato aún no desplegado en esta red (PV-05).' };
  const errores = [];
  for (const rpc of net.rpcs) {
    try {
      const provider = new ethers.JsonRpcProvider(rpc, net.chainId, { staticNetwork: true });
      const bloque = await Promise.race([provider.getBlockNumber(), new Promise((_, rej) => setTimeout(() => rej(new Error('tiempo agotado')), 8000))]);
      return { net, rpc, bloque, provider, contrato: new ethers.Contract(net.contrato, await abi(), provider) };
    } catch (e) {
      errores.push(`${new URL(rpc).host}: ${e.message}`);
    }
  }
  return { net, contrato: null, motivo: `Ningún RPC respondió (${errores.join('; ')})` };
}

const evidencia = (e) => ({
  expedienteId: e.expedienteId, docHash: e.docHash, prevHash: e.prevHash === ZERO ? null : e.prevHash,
  version: Number(e.version), docType: Number(e.docType), eventType: Number(e.eventType),
  timestamp: Number(e.timestamp), registrar: e.registrar,
});

/** Lee todas las evidencias, eventos y la etiqueta pública de un expediente desde la red. */
export async function leerExpediente(publicId, clave) {
  const l = await lector(clave);
  if (!l.contrato) return { disponible: false, net: l.net, motivo: l.motivo };
  const id = idExpediente(publicId);
  const [n, m, etiqueta] = await Promise.all([l.contrato.evidenceCount(id), l.contrato.eventCount(id), l.contrato.publicLabel(id)]);
  const evidencias = await Promise.all(Array.from({ length: Number(n) }, (_, i) => l.contrato.evidenceAt(id, i).then(evidencia)));
  const eventos = await Promise.all(Array.from({ length: Number(m) }, (_, i) => l.contrato.eventAt(id, i).then((e) => ({ eventType: Number(e.eventType), evidenceHash: e.evidenceHash === ZERO ? null : e.evidenceHash, timestamp: Number(e.timestamp), registrar: e.registrar, note: e.note }))));
  return { disponible: true, net: l.net, rpc: l.rpc, bloqueActual: l.bloque, evidencias, eventos, etiqueta };
}

/** Busca una huella en el contrato (sin wallet). */
export async function buscarHuella(sha256, clave) {
  const l = await lector(clave);
  if (!l.contrato) return { disponible: false, motivo: l.motivo };
  const [found, ev, isCurrent, supersededBy] = await l.contrato.findByHash(bytes32(sha256));
  return { disponible: true, found, isCurrent, supersededBy: supersededBy === ZERO ? null : supersededBy, evidencia: found ? evidencia(ev) : null };
}

// ----------------------------------------------------------------------------- escritura
async function firmante(clave) {
  const net = await redActiva(clave);
  if (!net.contrato) throw new Error('El contrato aún no está desplegado en esta red (PV-05).');
  if (!globalThis.ethereum) throw new Error('No se detectó una wallet en el navegador (MetaMask). La verificación pública no la necesita.');
  const provider = new ethers.BrowserProvider(globalThis.ethereum);
  await provider.send('eth_requestAccounts', []);
  const { chainId } = await provider.getNetwork();
  if (Number(chainId) !== net.chainId) {
    try {
      await provider.send('wallet_switchEthereumChain', [{ chainId: '0x' + net.chainId.toString(16) }]);
    } catch {
      throw new Error(`La wallet está en otra red. Cambia a ${net.name}.`);
    }
  }
  const signer = await provider.getSigner();
  return { net, signer, direccion: await signer.getAddress(), contrato: new ethers.Contract(net.contrato, await abi(), signer) };
}

const MENSAJES = {
  NotRegistrar: 'La dirección de tu wallet no está autorizada para registrar en el contrato.',
  AlreadyRegistered: 'Esta huella ya está registrada en la blockchain.',
  UnknownPrevious: 'La versión anterior no está registrada: registra primero la versión 1.',
  PreviousAlreadySuperseded: 'La versión anterior ya fue reemplazada por otra.',
  BadVersion: 'Número de versión incorrecto.',
  PreviousFromOtherExpediente: 'La versión anterior pertenece a otro expediente.',
  TextTooLong: 'Texto demasiado largo (máx. 140).',
};
async function explicarError(e) {
  const iface = new ethers.Interface(await abi());
  const data = e?.data || e?.info?.error?.data || e?.error?.data;
  try {
    const p = data ? iface.parseError(data) : null;
    if (p) return MENSAJES[p.name] || p.name;
  } catch { /* sin datos decodificables */ }
  if (e?.code === 'ACTION_REJECTED') return 'Transacción rechazada en la wallet.';
  return e?.shortMessage || e?.message || 'Error desconocido';
}

/**
 * Registra una huella. onEstado recibe { estado: 'firmando'|'pendiente'|'confirmada'|'error', tx, bloque, explorador, mensaje }.
 */
export async function registrarEvidencia({ publicId, sha256, prevSha256, version, docType, eventType }, onEstado = () => {}, clave) {
  try {
    onEstado({ estado: 'firmando', mensaje: 'Confirma la transacción en tu wallet…' });
    const { net, contrato, direccion } = await firmante(clave);
    const tx = await contrato.registerEvidence(idExpediente(publicId), bytes32(sha256), prevSha256 ? bytes32(prevSha256) : ZERO, version, docType, eventType);
    const base = { tx: tx.hash, red: net.key, redNombre: net.name, contrato: net.contrato, registrador: direccion, explorador: explorerTx(net.key, tx.hash) };
    onEstado({ estado: 'pendiente', ...base, mensaje: 'Transacción enviada; esperando confirmación…' });
    const rc = await tx.wait();
    const final = { estado: rc.status === 1 ? 'confirmada' : 'error', ...base, bloque: rc.blockNumber, mensaje: rc.status === 1 ? `Confirmada en el bloque ${rc.blockNumber}.` : 'La transacción falló.' };
    onEstado(final);
    return final;
  } catch (e) {
    const r = { estado: 'error', mensaje: await explicarError(e) };
    onEstado(r);
    return r;
  }
}

/** Registra un evento de trazabilidad (declarado por quien firma). */
export async function registrarEvento({ publicId, eventType, evidenceSha256 = null, nota = '' }, onEstado = () => {}, clave) {
  try {
    onEstado({ estado: 'firmando', mensaje: 'Confirma la transacción en tu wallet…' });
    const { net, contrato, direccion } = await firmante(clave);
    const tx = await contrato.registerEvent(idExpediente(publicId), eventType, evidenceSha256 ? bytes32(evidenceSha256) : ZERO, String(nota).slice(0, 140));
    const base = { tx: tx.hash, red: net.key, redNombre: net.name, contrato: net.contrato, registrador: direccion, explorador: explorerTx(net.key, tx.hash) };
    onEstado({ estado: 'pendiente', ...base, mensaje: 'Transacción enviada; esperando confirmación…' });
    const rc = await tx.wait();
    const final = { estado: rc.status === 1 ? 'confirmada' : 'error', ...base, bloque: rc.blockNumber, mensaje: `Confirmada en el bloque ${rc.blockNumber}.` };
    onEstado(final);
    return final;
  } catch (e) {
    const r = { estado: 'error', mensaje: await explicarError(e) };
    onEstado(r);
    return r;
  }
}

/** Etiqueta pública opcional del expediente (solo datos no confidenciales). */
export async function fijarEtiquetaPublica(publicId, etiqueta, onEstado = () => {}, clave) {
  try {
    const { contrato } = await firmante(clave);
    const tx = await contrato.setPublicLabel(idExpediente(publicId), String(etiqueta).slice(0, 140));
    onEstado({ estado: 'pendiente', tx: tx.hash });
    const rc = await tx.wait();
    onEstado({ estado: 'confirmada', tx: tx.hash, bloque: rc.blockNumber });
  } catch (e) {
    onEstado({ estado: 'error', mensaje: await explicarError(e) });
  }
}

/**
 * Transacción real que registró una huella, consultando los eventos del contrato en la red.
 * `desdeBloque` (data/config.json → bloquesDespliegue[red]) acota la búsqueda para los RPC públicos.
 */
export async function buscarTransaccion(sha256, clave) {
  const l = await lector(clave);
  if (!l.contrato) return null;
  const cfg = await config();
  const desde = cfg.bloquesDespliegue?.[l.net.key] ?? 0;
  try {
    const filtro = l.contrato.filters.EvidenceRegistered(null, bytes32(sha256));
    const logs = await l.contrato.queryFilter(filtro, desde, 'latest');
    const log = logs[0];
    if (!log) return null;
    return { tx: log.transactionHash, bloque: log.blockNumber, red: l.net.key, redNombre: l.net.name, contrato: l.net.contrato, explorador: explorerTx(l.net.key, log.transactionHash), confirmaciones: l.bloque - log.blockNumber + 1 };
  } catch (e) {
    return { error: `No se pudo consultar el historial de eventos (${e.shortMessage || e.message}).` };
  }
}
