// M2 — Recomendación de mercado explicable con tres dimensiones SEPARADAS (D-027):
// atractivo comercial, preparación empresarial y admisibilidad regulatoria.
// Pesos visibles y editables. Un bloqueo regulatorio no se compensa con atractivo comercial.

export const PESOS_ATRACTIVO = { tamano: 0.35, crecimiento: 0.35, posicionPeru: 0.3 };

/** CAGR entre el primer y último año de la serie (en %). */
export function cagr(serie) {
  const s = (serie || []).filter((x) => x.valorUSD > 0);
  if (s.length < 2) return null;
  const n = s.at(-1).anio - s[0].anio;
  return +((Math.pow(s.at(-1).valorUSD / s[0].valorUSD, 1 / n) - 1) * 100).toFixed(1);
}

/** Atractivo comercial (0–100) relativo entre los mercados comparados. */
export function atractivo(mercados, pesos = PESOS_ATRACTIVO) {
  const claves = Object.keys(mercados);
  const ult = (k) => mercados[k].serie.at(-1)?.valorUSD || 0;
  const maxTam = Math.max(...claves.map(ult));
  const crec = Object.fromEntries(claves.map((k) => [k, cagr(mercados[k].serie) ?? 0]));
  const maxCrec = Math.max(...Object.values(crec).map((v) => Math.max(v, 0)), 0.0001);
  const maxPart = Math.max(...claves.map((k) => mercados[k].peru?.participacion || 0), 0.0001);
  const total = pesos.tamano + pesos.crecimiento + pesos.posicionPeru;
  return Object.fromEntries(claves.map((k) => {
    const comp = {
      tamano: (ult(k) / maxTam) * 100,
      crecimiento: (Math.max(crec[k], 0) / maxCrec) * 100,
      posicionPeru: ((mercados[k].peru?.participacion || 0) / maxPart) * 100,
    };
    const puntaje = (comp.tamano * pesos.tamano + comp.crecimiento * pesos.crecimiento + comp.posicionPeru * pesos.posicionPeru) / total;
    return [k, { puntaje: Math.round(puntaje), componentes: Object.fromEntries(Object.entries(comp).map(([a, b]) => [a, Math.round(b)])), cagr: crec[k] }];
  }));
}

/**
 * Admisibilidad regulatoria a partir de los requisitos del mercado.
 * nivel: 'riesgo_alto' si hay un requisito que podría impedir la comercialización (p. ej., Novel Food
 * para un uso no autorizado); 'por_verificar' si hay requisitos pendientes; 'sin_restricciones'.
 */
export function admisibilidad(mercado, producto, uso) {
  const motivos = [];
  let nivel = 'por_verificar';
  if (mercado === 'DE') {
    const camu = /myrciaria dubia/i.test(producto?.nombreCientifico || '');
    const aguaje = /mauritia flexuosa/i.test(producto?.nombreCientifico || '');
    if (camu && uso !== 'complemento_alimenticio') {
      nivel = 'riesgo_alto';
      motivos.push('Camu camu: "no novel" solo en complementos alimenticios. Como pulpa para alimentos convencionales podría requerir autorización de nuevo alimento (Reglamento (UE) 2015/2283).');
    } else if (camu) {
      motivos.push('Camu camu en complementos alimenticios: no se considera nuevo alimento según el catálogo de la UE.');
    }
    if (aguaje) {
      nivel = 'riesgo_alto';
      motivos.push('Aguaje: no figura en el catálogo de nuevos alimentos de la UE; su estatus debe determinarse antes de comercializarlo.');
    }
    motivos.push('LMR de la UE por sustancia activa: por verificar.');
  } else if (mercado === 'KR') {
    motivos.push('No se identificó una restricción específica; LMR, registro y etiquetado por verificar con MFDS.');
  }
  return { nivel, motivos };
}

/** Preparación empresarial a partir del expediente (si existe) para ese mercado. */
export function preparacion(expediente, resumen, diag) {
  if (!expediente) return { puntaje: null, motivos: ['No hay expediente para este mercado.'] };
  const motivos = [`Preparación del expediente: ${resumen.preparacion} %.`];
  if (diag.clave === 'bloqueado') motivos.push('Expediente bloqueado por inconsistencias críticas.');
  return { puntaje: resumen.preparacion, motivos };
}

/** Recomendación textual determinista. */
export function recomendar(dims) {
  const orden = Object.entries(dims).sort((a, b) => b[1].atractivo.puntaje - a[1].atractivo.puntaje);
  const [mejor] = orden;
  const viables = orden.filter(([, d]) => d.admisibilidad.nivel !== 'riesgo_alto');
  const recomendado = viables[0] || null;
  const notas = [];
  if (recomendado && recomendado[0] !== mejor[0]) notas.push(`El mercado con mayor atractivo comercial (${mejor[1].nombre}) presenta un riesgo regulatorio alto; se prioriza ${recomendado[1].nombre}.`);
  if (recomendado && (recomendado[1].preparacion.puntaje ?? 0) < 50) notas.push('Atractivo no implica preparación: corregir el expediente antes de embarcar.');
  if (!recomendado) notas.push('Todos los mercados presentan riesgo regulatorio alto: resolver la admisibilidad antes de exportar.');
  return { mercado: recomendado?.[0] || null, notas };
}
