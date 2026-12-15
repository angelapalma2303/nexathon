// Pruebas de js/core/hash.js (PV-03): el SHA-256 calculado con Web Crypto coincide con el
// manifiesto generado por Node y una copia alterada produce otra huella.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { sha256Hex, toBytes32, sameHash, shortHash } from '../../js/core/hash.js';

const manifest = JSON.parse(fs.readFileSync('data/poc-manifest.json', 'utf8'));

test('SHA-256 de un texto conocido', async () => {
  const h = await sha256Hex(new TextEncoder().encode('abc'));
  assert.equal(h, 'ba7816bf8f01cfea414140de5dae2223b00361a396177a9cb410ff61f20015ad');
});

for (const [file, info] of Object.entries(manifest.archivos)) {
  test(`hash de ${file} coincide con el manifiesto`, async () => {
    const bytes = fs.readFileSync(`demo/pdf/poc/${file}`);
    assert.equal(await sha256Hex(bytes), info.sha256);
  });
}

test('la copia alterada tiene una huella distinta del original', () => {
  const a = manifest.archivos['factura-ficticia.pdf'].sha256;
  const b = manifest.archivos['factura-ficticia-alterada.pdf'].sha256;
  assert.notEqual(a, b);
  assert.equal(sameHash(a, b), false);
});

test('cambiar un solo byte cambia la huella', async () => {
  const bytes = new Uint8Array(fs.readFileSync('demo/pdf/poc/factura-ficticia.pdf'));
  const copy = bytes.slice();
  copy[copy.length - 10] ^= 1;
  assert.notEqual(await sha256Hex(bytes), await sha256Hex(copy));
});

test('formato bytes32 y utilidades', () => {
  const h = manifest.archivos['factura-ficticia.pdf'].sha256;
  assert.equal(toBytes32(h), '0x' + h);
  assert.equal(toBytes32('0x' + h.toUpperCase()), '0x' + h);
  assert.throws(() => toBytes32('123'));
  assert.equal(sameHash('0x' + h, h.toUpperCase()), true);
  assert.match(shortHash(h), /^0x[0-9a-f]{6}…[0-9a-f]{4}$/);
});
