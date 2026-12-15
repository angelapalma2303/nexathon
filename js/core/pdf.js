// Extracción de texto de PDF en el navegador con pdf.js (Mozilla, Apache-2.0).
// El archivo NO sale del dispositivo. Si casi no hay texto, se marca como posible escaneado
// para advertir y pedir revisión manual o lectura visual por la IA (D-021).
import * as pdfjsLib from '../../vendor/pdfjs/pdf.min.mjs';

pdfjsLib.GlobalWorkerOptions.workerSrc = new URL('../../vendor/pdfjs/pdf.worker.min.mjs', import.meta.url).href;

/** Mínimo de caracteres útiles por página para considerar que el PDF tiene capa de texto. */
export const MIN_CHARS_PER_PAGE = 20;

/**
 * @param {ArrayBuffer|Uint8Array} data  bytes del PDF (se copia: el original no se modifica)
 * @returns {Promise<{numPages:number, pages:{page:number,text:string,chars:number}[], text:string, totalChars:number, probablyScanned:boolean}>}
 */
export async function extractPdfText(data) {
  const bytes = data instanceof Uint8Array ? data.slice() : new Uint8Array(data.slice(0));
  const doc = await pdfjsLib.getDocument({ data: bytes, isEvalSupported: false }).promise;
  const pages = [];
  try {
    for (let i = 1; i <= doc.numPages; i++) {
      const page = await doc.getPage(i);
      const content = await page.getTextContent();
      const text = content.items
        .map((it) => ('str' in it ? it.str + (it.hasEOL ? '\n' : ' ') : ''))
        .join('')
        .replace(/[ \t]+/g, ' ')
        .trim();
      pages.push({ page: i, text, chars: text.replace(/\s/g, '').length });
    }
  } finally {
    await doc.destroy();
  }
  const totalChars = pages.reduce((s, p) => s + p.chars, 0);
  return {
    numPages: pages.length,
    pages,
    text: pages.map((p) => p.text).join('\n\n'),
    totalChars,
    probablyScanned: totalChars < MIN_CHARS_PER_PAGE * Math.max(1, pages.length),
  };
}
