// M4 — Clasificación arancelaria asistida por REGLAS (determinista y explicable).
// Usa las líneas verificadas de data/regulatorio/clasificacion.json. La IA (cuando el intermediario
// esté desplegado) solo redacta explicaciones; nunca decide el código. Resultado NO vinculante.

/** Normaliza un código: "0811.90.92.00" → "0811909200". */
export const normCodigo = (c) => String(c || '').replace(/\D/g, '');

const ESPECIFICAS_0811 = { 'myrciaria dubia': '0811.90.92.00' }; // líneas propias verificadas en el Arancel 2022

/**
 * @param {object} p características del producto
 *   { nombreComercial, nombreCientifico, estadoFisico: 'fresco'|'congelado'|'refrigerado'|'seco',
 *     procesamiento: 'ninguno'|'pulpa'|'cocido_agua_vapor'|'pasteurizado'|'jugo'|'otro',
 *     azucar: boolean, otrosIngredientes: boolean, uso }
 * @returns {{ candidata, alternativas[], razones[], incertidumbre:'baja'|'media'|'alta', advertencias[] }}
 */
export function sugerirClasificacion(p) {
  const razones = [];
  const advertencias = [];
  const alternativas = [];
  const cientifico = String(p.nombreCientifico || '').trim().toLowerCase().replace(/\s*\(.*\)\s*/g, '').split(/\s+/).slice(0, 2).join(' ');
  let candidata = null;
  let incertidumbre = 'media';

  if (p.procesamiento === 'jugo') {
    candidata = cientifico === 'myrciaria dubia' ? '2009.89.50.00' : null;
    razones.push('Los jugos de frutas se clasifican en la partida 20.09, no en el capítulo 08.');
    if (!candidata) advertencias.push('No hay una subpartida específica verificada para este jugo: revisar 2009.89 con un especialista.');
    incertidumbre = candidata ? 'baja' : 'alta';
  } else if (p.estadoFisico === 'fresco' || p.estadoFisico === 'refrigerado') {
    candidata = '0810.90.90.00';
    razones.push('Fruta fresca o refrigerada sin congelar: capítulo 08, partida 08.10 ("las demás frutas frescas").');
    advertencias.push('Si el producto está congelado, esta clasificación es incorrecta (error del caso Selva Viva).');
    incertidumbre = 'media';
  } else if (p.estadoFisico === 'congelado') {
    const cocidoDistinto = p.procesamiento === 'pasteurizado' || p.procesamiento === 'otro' || p.otrosIngredientes;
    if (cocidoDistinto) {
      candidata = '2008.99.90.00';
      razones.push('La partida 08.11 solo cubre frutas "sin cocer o cocidas en agua o vapor" (texto del Arancel). Un proceso distinto (p. ej., pasteurizado) u otros ingredientes orientan al capítulo 20 (preparaciones de frutas).');
      alternativas.push({ codigo: specific(cientifico, p.azucar), motivo: 'Si el tratamiento térmico es solo cocción en agua o vapor, o si no hay otros ingredientes.' });
      incertidumbre = 'alta';
    } else {
      candidata = specific(cientifico, p.azucar);
      razones.push('Fruta congelada, sin cocer o cocida en agua o vapor: partida 08.11 (texto del Arancel 2022).');
      if (p.azucar) razones.push('Con adición de azúcar u otro edulcorante: subpartida 0811.90.10.00.');
      else if (ESPECIFICAS_0811[cientifico]) razones.push(`El Arancel 2022 tiene una línea propia para ${p.nombreCientifico}: ${candidata}.`);
      else {
        razones.push('No existe una línea propia para esta especie en el Arancel 2022: corresponde "Los demás" (0811.90.99.00).');
        advertencias.push('Clasificación por exclusión ("Los demás"): confirmar con un especialista.');
      }
      alternativas.push({ codigo: '2008.99.90.00', motivo: 'Si la pulpa fue pasteurizada o preparada de otro modo, o contiene otros ingredientes.' });
      incertidumbre = ESPECIFICAS_0811[cientifico] && !p.azucar ? 'baja' : 'media';
    }
  } else {
    advertencias.push('Estado físico no reconocido: no se puede sugerir una subpartida.');
    incertidumbre = 'alta';
  }
  return { candidata, alternativas, razones, incertidumbre, advertencias };
}

function specific(cientifico, azucar) {
  if (azucar) return '0811.90.10.00';
  return ESPECIFICAS_0811[cientifico] || '0811.90.99.00';
}

/** Código del país de destino para una subpartida peruana (solo correspondencias verificadas). */
export function codigoDestino(nacional, mercado, datos) {
  const hs6 = normCodigo(nacional).slice(0, 6);
  const linea = datos?.destino?.[mercado]?.lineas?.find((l) => l.hs6 === hs6);
  return linea ? { ...linea } : null;
}

/** Detecta incompatibilidades entre la clasificación declarada y las características del producto. */
export function detectarIncompatibilidad(declarada, p) {
  const c = normCodigo(declarada);
  if (!c) return null;
  if (c.startsWith('0810') && p.estadoFisico === 'congelado') {
    return { gravedad: 'critica', texto: 'Se declaró una subpartida de fruta FRESCA (08.10) para un producto CONGELADO. Corresponde la partida 08.11 (o el capítulo 20 si está preparado).', consecuencia: 'Riesgo de observación o retención en destino, rectificación documental y pérdida de la preferencia arancelaria.' };
  }
  if (c.startsWith('0811') && (p.estadoFisico === 'fresco' || p.estadoFisico === 'refrigerado')) {
    return { gravedad: 'critica', texto: 'Se declaró una subpartida de fruta congelada (08.11) para un producto fresco o refrigerado.', consecuencia: 'Inconsistencia con certificados y packing list.' };
  }
  return null;
}
