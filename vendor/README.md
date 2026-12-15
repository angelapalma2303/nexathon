# vendor/ — librerías de terceros (copiadas sin modificar)

| Librería | Versión | Archivos | Licencia | Origen |
|---|---|---|---|---|
| pdf.js (`pdfjs-dist`) | 4.10.38 | `pdfjs/pdf.min.mjs`, `pdfjs/pdf.worker.min.mjs` | Apache-2.0 (`pdfjs/LICENSE`) | npm `pdfjs-dist@4.10.38`, carpeta `build/` |
| ethers.js | 6.17.0 | `ethers/ethers.min.js` (módulo ES) | MIT (`ethers/LICENSE.md`) | npm `ethers@6.17.0`, carpeta `dist/` |
| qrcode-generator | 1.5.2 | `qrcode/qrcode.js` (script clásico; define `qrcode`) | MIT (encabezado del archivo) | npm `qrcode-generator@1.5.2` |
| Chart.js | 4.6.3 | `chartjs/chart.umd.min.js` (script clásico; define `Chart`) | MIT (`chartjs/LICENSE.md`) | npm `chart.js@4.6.3`, carpeta `dist/` |

Se copian al repositorio para que la demo no dependa de CDN externos (D-006, D-017).
Para actualizar: `npm pack <paquete>@<versión>`, extraer y reemplazar los archivos indicados.
