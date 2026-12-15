// Generación de códigos QR en el navegador con qrcode-generator (MIT, Kazuhiko Arase).
// Requiere cargar antes vendor/qrcode/qrcode.js con una etiqueta <script> clásica (define globalThis.qrcode).

/**
 * Devuelve un <svg> (texto) con el QR de `text`.
 * @param {string} text  normalmente una URL de verificación pública
 */
export function qrSvg(text, { cellSize = 4, margin = 8, alt = 'Código QR' } = {}) {
  const factory = globalThis.qrcode;
  if (typeof factory !== 'function') throw new Error('Librería QR no cargada (vendor/qrcode/qrcode.js)');
  const qr = factory(0, 'M'); // versión automática, corrección de errores media
  qr.addData(text);
  qr.make();
  return qr.createSvgTag({ cellSize, margin, scalable: true, alt });
}
