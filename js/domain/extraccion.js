// Extracción LOCAL por reglas (sin IA) de campos de documentos de embarque a partir del texto del PDF.
// Se usa en el modo demostrativo o cuando la IA no está configurada; se rotula como tal.
// Devuelve el mismo formato que el intermediario de IA: campos[c] = { valor, evidencia }.

export const ETIQUETAS = {
  numeroDocumento: ['N.º de documento', 'N° de documento', 'Número de documento', 'Invoice No', 'N.º factura'],
  fechaEmision: ['Fecha de emisión', 'Fecha emisión', 'Date of issue'],
  fechaEmbarque: ['Fecha de embarque', 'Shipment date'],
  vigenciaHasta: ['Válido hasta', 'Vigencia hasta', 'Valid until'],
  referenciaFactura: ['Referencia factura', 'Factura de referencia', 'Invoice reference'],
  exportador: ['Exportador', 'Exporter'],
  importador: ['Importador', 'Importer', 'Consignatario'],
  producto: ['Producto', 'Descripción de la mercancía', 'Product'],
  codigoArancelario: ['Subpartida arancelaria', 'Subpartida', 'HS code', 'Código arancelario'],
  lote: ['Lote', 'Lot'],
  cantidad: ['Cantidad', 'Bultos', 'Quantity'],
  pesoNeto: ['Peso neto', 'Net weight'],
  pesoBruto: ['Peso bruto', 'Gross weight'],
  paisOrigen: ['País de origen', 'Country of origin'],
  paisDestino: ['País de destino', 'Country of destination'],
  incoterm: ['Incoterm'],
  analisisRealizados: ['Análisis realizados', 'Analyses'],
  resultadoAnalisis: ['Resultado', 'Results'],
  version: ['Versión', 'Version'],
  reemplazaA: ['Reemplaza a', 'Replaces'],
  firmadoPor: ['Firmado por', 'Signed by'],
  valorTotal: ['Valor total', 'Total value'],
};
export const CAMPOS = Object.keys(ETIQUETAS);

const escapar = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

/**
 * @param {string} texto texto plano del documento (pdf.js)
 * @returns {{ campos: Record<string,{valor:string|null,evidencia:string|null}>, encontrados:number }}
 */
export function extraerCampos(texto) {
  const t = String(texto || '').replace(/\s+/g, ' ');
  const marcas = [];
  for (const [campo, etiquetas] of Object.entries(ETIQUETAS)) {
    for (const et of etiquetas) {
      const re = new RegExp(`(?:^|\\s)${escapar(et)}\\s*:`, 'gi');
      let m;
      while ((m = re.exec(t))) marcas.push({ campo, inicio: m.index + (m[0].startsWith(' ') ? 1 : 0), fin: m.index + m[0].length, etiqueta: et });
    }
  }
  marcas.sort((a, b) => a.inicio - b.inicio);
  // Elimina marcas contenidas en otra (p. ej., "Resultado" dentro de una frase)
  const limpias = marcas.filter((m, i) => !marcas.some((o, j) => j !== i && o.inicio < m.inicio && o.fin > m.inicio));
  const campos = Object.fromEntries(CAMPOS.map((c) => [c, { valor: null, evidencia: null }]));
  limpias.forEach((m, i) => {
    if (campos[m.campo].valor !== null) return; // primera aparición
    const fin = i + 1 < limpias.length ? limpias[i + 1].inicio : t.length;
    let valor = t.slice(m.fin, fin).trim();
    valor = valor.replace(/DOCUMENTO FICTICIO.*$/i, '').replace(/Documento generado para.*$/i, '').trim();
    if (!valor) return;
    campos[m.campo] = { valor, evidencia: `${m.etiqueta}: ${valor}`.slice(0, 160) };
  });
  return { campos, encontrados: Object.values(campos).filter((c) => c.valor !== null).length };
}
