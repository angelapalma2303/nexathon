// Esquema JSON de extracción documental (salida estructurada de la IA).
// Cada campo devuelve { valor, evidencia }: el valor tal como aparece y el fragmento textual
// del documento que lo respalda. Si el dato no está en el documento: valor = null.
const campo = {
  type: 'object',
  properties: {
    valor: { type: ['string', 'null'] },
    evidencia: { type: ['string', 'null'] },
  },
  required: ['valor', 'evidencia'],
  additionalProperties: false,
};

// Mismos campos que la extracción local por reglas (js/domain/extraccion.js).
export const CAMPOS = [
  'numeroDocumento', 'fechaEmision', 'fechaEmbarque', 'vigenciaHasta', 'referenciaFactura',
  'exportador', 'importador', 'producto', 'codigoArancelario', 'lote', 'cantidad',
  'pesoNeto', 'pesoBruto', 'paisOrigen', 'paisDestino', 'incoterm',
  'analisisRealizados', 'resultadoAnalisis',
];

export const EXTRACTION_SCHEMA = {
  type: 'object',
  properties: {
    tipoDocumentoDetectado: {
      type: 'string',
      enum: ['factura_comercial', 'packing_list', 'certificado_fitosanitario', 'certificado_sanitario', 'certificado_origen', 'informe_laboratorio', 'documento_transporte', 'otro', 'ilegible'],
    },
    campos: {
      type: 'object',
      properties: Object.fromEntries(CAMPOS.map((c) => [c, campo])),
      required: CAMPOS,
      additionalProperties: false,
    },
    referenciasDocumentales: { type: 'array', items: { type: 'string' } },
    advertencias: { type: 'array', items: { type: 'string' } },
  },
  required: ['tipoDocumentoDetectado', 'campos', 'referenciasDocumentales', 'advertencias'],
  additionalProperties: false,
};

/** Validación mínima (defensa adicional a la salida estructurada). Devuelve lista de errores. */
export function validateExtraction(obj) {
  const errors = [];
  if (!obj || typeof obj !== 'object') return ['La respuesta no es un objeto'];
  if (!EXTRACTION_SCHEMA.properties.tipoDocumentoDetectado.enum.includes(obj.tipoDocumentoDetectado)) errors.push('tipoDocumentoDetectado inválido');
  if (!obj.campos || typeof obj.campos !== 'object') errors.push('Falta "campos"');
  else for (const c of CAMPOS) {
    const v = obj.campos[c];
    if (!v || typeof v !== 'object' || !('valor' in v) || !('evidencia' in v)) errors.push(`Campo ${c} incompleto`);
    else if ((v.valor !== null && typeof v.valor !== 'string') || (v.evidencia !== null && typeof v.evidencia !== 'string')) errors.push(`Campo ${c} con tipo inválido`);
  }
  if (!Array.isArray(obj.referenciasDocumentales)) errors.push('referenciasDocumentales no es lista');
  if (!Array.isArray(obj.advertencias)) errors.push('advertencias no es lista');
  return errors;
}
