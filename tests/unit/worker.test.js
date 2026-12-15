// Pruebas del intermediario de IA con un cliente simulado (sin red ni clave real).
import { test, beforeEach } from 'node:test';
import assert from 'node:assert/strict';
import { createHandler, _resetRateLimit, SYSTEM_EXTRACT } from '../../worker/src/handler.js';
import { CAMPOS, validateExtraction } from '../../worker/src/schema.js';

const ORIGIN = 'https://angelapalma2303.github.io';
const env = { ANTHROPIC_API_KEY: 'clave-de-prueba-no-real', ALLOWED_ORIGINS: ORIGIN, RATE_LIMIT_PER_MIN: '3' };

const validData = {
  tipoDocumentoDetectado: 'factura_comercial',
  campos: Object.fromEntries(CAMPOS.map((c) => [c, { valor: null, evidencia: null }])),
  referenciasDocumentales: [],
  advertencias: [],
};
validData.campos.lote = { valor: 'SV-CC-2026-014', evidencia: 'Lote: SV-CC-2026-014' };

function fakeClient(response, calls = []) {
  return async () => ({ beta: { messages: { create: async (params) => { calls.push(params); return response; } } } });
}
const okResponse = { model: 'claude-opus-5-5', stop_reason: 'end_turn', content: [{ type: 'text', text: JSON.stringify(validData) }], usage: { input_tokens: 100, output_tokens: 50 } };
const req = (body, { origin = ORIGIN, method = 'POST', path = '/api/ai/extract', ip = '1.1.1.1' } = {}) =>
  new Request('https://worker.example' + path, { method, headers: { 'Content-Type': 'application/json', Origin: origin, 'CF-Connecting-IP': ip }, body: method === 'POST' ? JSON.stringify(body) : undefined });

beforeEach(() => _resetRateLimit());

test('extrae y devuelve datos validados con etiqueta "Generado por IA"', async () => {
  const calls = [];
  const res = await createHandler({ createClient: fakeClient(okResponse, calls) })(req({ docTypeHint: 'factura_comercial', text: 'Lote: SV-CC-2026-014' }), env);
  assert.equal(res.status, 200);
  assert.equal(res.headers.get('Access-Control-Allow-Origin'), ORIGIN);
  const body = await res.json();
  assert.equal(body.origen, 'Generado por IA');
  assert.equal(body.datos.campos.lote.valor, 'SV-CC-2026-014');
  // Parámetros enviados al proveedor
  const p = calls[0];
  assert.equal(p.model, 'claude-opus-5-5');
  assert.equal(p.output_config.format.type, 'json_schema');
  assert.deepEqual(p.betas, ['server-side-fallback-2026-07-01']);
  assert.equal(p.fallbacks, 'default');
  assert.equal(p.system, SYSTEM_EXTRACT);
  assert.match(p.messages[0].content[0].text, /<documento/);
});

test('envía el PDF como bloque document en base64', async () => {
  const calls = [];
  await createHandler({ createClient: fakeClient(okResponse, calls) })(req({ pdfBase64: 'JVBERi0xLjc=' }), env);
  assert.deepEqual(calls[0].messages[0].content[0], { type: 'document', source: { type: 'base64', media_type: 'application/pdf', data: 'JVBERi0xLjc=' } });
});

test('rechaza orígenes no permitidos', async () => {
  const res = await createHandler({ createClient: fakeClient(okResponse) })(req({ text: 'x' }, { origin: 'https://otro-sitio.example' }), env);
  assert.equal(res.status, 403);
  assert.equal(res.headers.get('Access-Control-Allow-Origin'), null);
});

test('responde al preflight CORS solo para el origen permitido', async () => {
  const h = createHandler({ createClient: fakeClient(okResponse) });
  const ok = await h(new Request('https://w.example/api/ai/extract', { method: 'OPTIONS', headers: { Origin: ORIGIN } }), env);
  assert.equal(ok.status, 204);
  assert.equal(ok.headers.get('Access-Control-Allow-Origin'), ORIGIN);
});

test('sin clave configurada sugiere el modo demostrativo', async () => {
  const res = await createHandler({ createClient: fakeClient(okResponse) })(req({ text: 'x' }), { ...env, ANTHROPIC_API_KEY: '' });
  assert.equal(res.status, 503);
  assert.equal((await res.json()).modoSugerido, 'demostrativo');
});

test('health no expone la clave', async () => {
  const res = await createHandler({ createClient: fakeClient(okResponse) })(req(null, { method: 'GET', path: '/api/health' }), env);
  const text = await res.text();
  assert.equal(res.status, 200);
  assert.doesNotMatch(text, /clave-de-prueba/);
  assert.match(text, /"iaConfigurada":true/);
});

test('valida entradas: tipo, contenido y tamaño', async () => {
  const h = createHandler({ createClient: fakeClient(okResponse) });
  assert.equal((await h(req({ docTypeHint: 'inventado', text: 'x' }), env)).status, 400);
  assert.equal((await h(req({}), env)).status, 400);
  assert.equal((await h(req({ pdfBase64: 'A'.repeat(8 * 1024 * 1024) }, { ip: '2.2.2.2' }), env)).status, 413);
});

test('limita solicitudes por minuto', async () => {
  const h = createHandler({ createClient: fakeClient(okResponse) });
  const codes = [];
  for (let i = 0; i < 4; i++) codes.push((await h(req({ text: 'x' }, { ip: '9.9.9.9' }), env)).status);
  assert.deepEqual(codes, [200, 200, 200, 429]);
});

test('maneja negativa de la IA y respuestas fuera de esquema', async () => {
  const refusal = { stop_reason: 'refusal', stop_details: { category: null }, content: [] };
  assert.equal((await createHandler({ createClient: fakeClient(refusal) })(req({ text: 'x' }), env)).status, 422);
  const bad = { stop_reason: 'end_turn', content: [{ type: 'text', text: '{"tipoDocumentoDetectado":"factura_comercial"}' }] };
  const res = await createHandler({ createClient: fakeClient(bad) })(req({ text: 'x' }), env);
  assert.equal(res.status, 502);
  assert.ok((await res.json()).errores.length > 0);
});

test('errores del proveedor no filtran detalles internos', async () => {
  const failing = async () => ({ beta: { messages: { create: async () => { const e = new Error('detalle interno con x-api-key'); e.status = 401; throw e; } } } });
  const res = await createHandler({ createClient: failing })(req({ text: 'x' }), env);
  assert.equal(res.status, 502);
  assert.doesNotMatch(await res.text(), /x-api-key|detalle interno/);
});

test('validateExtraction detecta campos faltantes', () => {
  assert.deepEqual(validateExtraction(validData), []);
  assert.ok(validateExtraction({}).length > 0);
});
