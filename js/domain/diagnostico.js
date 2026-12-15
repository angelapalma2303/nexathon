// M12: consolidación determinista. Nunca autoriza la exportación.
import { diagnostico, resumenRequisitos, accionesPrioritarias, documentosPendientes, DIAGNOSTICO } from './expediente.js';
import { atractivo, admisibilidad, preparacion, recomendar } from './mercados.js';

export function consolidar(x, expedientes = [], mercados = null) {
  const requisitos = resumenRequisitos(x.requisitos || []);
  const hallazgos = (x.hallazgos || []).filter(h => h.estado !== 'subsanado');
  const auditoria = (x.auditorias || []).at(-1) || null;
  const base = diagnostico(x);
  const documentos = (x.documentos || []).filter(d => d.vigente);
  const pendientes = documentosPendientes(x);
  const evidencias = (x.blockchain || []).filter(b => b.estado === 'confirmada' || b.estado === 'confirmado');
  const adm = admisibilidad(x.mercado.codigo, x.producto, 'pulpa_industrial');
  const acciones = [
    ...hallazgos.map(h => ({nivel:h.gravedad === 'critica' ? 'critico' : 'medio', texto:h.accion || h.campo, detalle:h.documento})),
    ...accionesPrioritarias(x, Infinity),
  ];
  if (!auditoria) acciones.push({nivel:'medio',texto:'Ejecutar y registrar una auditoría documental.'});
  if (adm.nivel === 'riesgo_alto') acciones.push({nivel:'critico',texto:'Resolver la admisibilidad del producto en destino antes del embarque.'});
  if (!x.finanzas) acciones.push({nivel:'medio',texto:'Calcular y guardar la exposición financiera.'});
  if (!evidencias.length) acciones.push({nivel:'medio',texto:'Registrar evidencias en testnet si está disponible. El respaldo local no es blockchain.'});
  let estado = base;
  if (adm.nivel === 'riesgo_alto') estado = {clave:'bloqueado',texto:DIAGNOSTICO.bloqueado};
  else if (base.clave === 'sin_inconsistencias' && (!auditoria || !requisitos.total || hallazgos.length || adm.nivel === 'por_verificar')) estado = {clave:'pendiente',texto:DIAGNOSTICO.pendiente};
  let recomendacion = null;
  if (mercados?.KR && mercados?.DE) {
    const a = atractivo(mercados);
    const dims = Object.fromEntries(['KR','DE'].map(k => {
      const e = k === x.mercado.codigo ? x : expedientes.find(z => z.producto?.id === x.producto?.id && z.mercado?.codigo === k);
      return [k,{nombre:k === 'KR' ? 'Corea del Sur' : 'Alemania', atractivo:a[k], admisibilidad:admisibilidad(k,x.producto,'pulpa_industrial'), preparacion:e ? preparacion(e,resumenRequisitos(e.requisitos),diagnostico(e)) : preparacion(null)}];
    }));
    if (Object.values(a).every(v => Number.isFinite(v.puntaje))) recomendacion = { ...recomendar(dims), dims };
  }
  return {estado,requisitos,hallazgos,auditoria,documentos,pendientes,evidencias,locales:(x.registroLocal || []).length,adm,recomendacion,finanzas:x.finanzas || null,acciones:acciones.sort((a,b)=>Number(b.nivel==='critico')-Number(a.nivel==='critico')).filter((a,i,arr)=>arr.findIndex(v=>v.texto===a.texto)===i)};
}
