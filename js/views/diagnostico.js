// M12 — informe privado local e imprimible, conectado al expediente.
import { h, icon, origen, chipEstado, chipDiagnostico, barra, usd, vacio, fechaCorta } from '../ui/dom.js';
import * as store from '../state/store.js';
import { cargarDatos } from '../state/datos.js';
import { consolidar } from '../domain/diagnostico.js';
import { TIPOS_DOCUMENTO } from '../domain/expediente.js';

const fila = (k,v) => h('div',{class:'dato'},h('dt',{},k),h('dd',{},v ?? 'No disponible'));
const tabla = (titulos, filas) => h('div',{class:'tabla-wrap'},h('table',{class:'tabla'},h('thead',{},h('tr',{},titulos.map(t=>h('th',{},t)))),h('tbody',{},filas.map(f=>h('tr',{},f.map(v=>h('td',{},v ?? 'No disponible')))))));
const enlace = (href, texto) => h('a',{href,class:'btn btn--sec'},texto);

export async function render(root,id) {
  const empresa = store.empresaActiva();
  const exps = empresa ? store.expedientesDe(empresa.id) : [];
  const x = exps.find(e=>e.id===id) || exps[0];
  if (!x) return root.append(vacio('No hay expedientes.','Crea uno desde Empresa.'));
  const [ct,acuerdos] = await Promise.all([cargarDatos('comtrade').catch(()=>null),cargarDatos('acuerdos').catch(()=>null)]);
  const d = consolidar(x,exps,ct?.mercados);
  const ac = acuerdos?.[x.mercado.codigo];
  const rec = d.recomendacion;
  const f = d.finanzas;
  root.append(h('section',{class:'cabecera no-imprimir'},
    h('div',{},h('p',{class:'sobretitulo'},'M12 · Decisión preembarque'),h('h1',{},'Diagnóstico e informe'),h('p',{class:'muted'},'Consolida las evidencias disponibles sin emitir autorización aduanera.')),
    h('button',{class:'btn',type:'button',onclick:()=>window.print()},icon('doc'),' Imprimir / guardar PDF')),
    h('section',{class:'card no-imprimir'},h('label',{class:'campo'},'Expediente',h('select',{onchange:e=>{location.hash='#/diagnostico/'+encodeURIComponent(e.target.value);}},exps.map(e=>h('option',{value:e.id,selected:e.id===x.id},e.id+' · '+e.producto.nombreComercial+' → '+e.mercado.pais)))),
      h('p',{class:'small muted'},'El informe contiene datos locales del expediente. Compártelo solo con personas autorizadas; no se publica mediante el QR.')));
  const report=h('article',{class:'informe-preembarque'});
  report.append(
    h('section',{class:'card'},h('p',{class:'sobretitulo'},'PASAPORTE EXPORTADOR IA · Informe preembarque'),h('h2',{},x.publicId || x.id),h('p',{},empresa.razonSocial,' · ',x.producto.nombreComercial,' → ',x.mercado.pais,' · ',origen(x.origenDatos)),h('p',{class:'small muted'},'Generado: '+new Date().toLocaleString('es-PE')+' · versión '+x.version),chipDiagnostico(d.estado),barra(d.requisitos.preparacion,'Preparación según checklist'),h('p',{class:'aviso'},'No es certificado oficial, autorización de exportación ni verificación de autenticidad de los emisores.')),
    h('section',{class:'card'},h('h2',{},'Mercado y clasificación'),h('dl',{class:'datos'},
      fila('Mercado prioritario (uso convencional)',rec?.mercado ? rec.dims[rec.mercado].nombre : 'Por determinar'),
      fila('Admisibilidad del destino actual',d.adm.nivel==='riesgo_alto'?'Riesgo alto':'Por verificar'),
      fila('HS / subpartida peruana', [x.clasificacion?.hs6,x.clasificacion?.nacional10].filter(Boolean).join(' / ') || 'Pendiente'),
      fila('Línea en destino (candidata)',x.clasificacion?.destino || ac?.linea || 'Pendiente'),
      fila('Acuerdo',ac?.acuerdo),
      fila('Tasas de referencia',ac ? ac.arancelBase.valor+' % general/base · '+ac.preferencial.valor+' % preferencial ('+(ac.preferencial.origen || 'por verificar')+')' : null)),
      h('ul',{class:'lista small'},[...(rec?.notas || []),...d.adm.motivos].map(t=>h('li',{},t))),
      h('p',{class:'muted small'},'Recomendación por reglas y pesos por defecto; datos HS 081190 de UN Comtrade, no exclusivos del producto. Tasas sujetas a clasificación, origen y requisitos. '+(ac?.preferencial?.nota || '')),
      h('div',{class:'no-imprimir'},enlace('#/mercados','Mercados'), ' ', enlace('#/benchmarking','Referentes y brechas'), ' ', enlace('#/requisitos','Requisitos y TLC'))),
    h('section',{class:'card'},h('h2',{},'Auditoría y requisitos'),h('p',{},d.auditoria?'Última auditoría registrada: '+fechaCorta(d.auditoria.fecha)+' · '+(d.auditoria.origenExtraccion || 'Origen no indicado'):'No se ha registrado una auditoría documental.'),h('p',{},d.hallazgos.length+' hallazgo(s) abierto(s) · '+d.pendientes.length+' requisito(s) documental(es) pendiente(s).'),
      tabla(['Requisito','Estado','Observación'],(x.requisitos||[]).map(q=>[q.nombre,chipEstado(q.estado),q.nota || q.accion || '—'])),
      d.hallazgos.length?tabla(['Gravedad','Documento / campo','Acción'],d.hallazgos.map(z=>[z.gravedad,z.documento+' · '+z.campo,z.accion || 'Revisar'])):h('p',{class:'small muted'},'Sin hallazgos abiertos registrados; esto no prueba cumplimiento integral.'),
      h('div',{class:'no-imprimir'},enlace('#/auditoria','Auditar documentos'))),
    h('section',{class:'card'},h('h2',{},'Evidencias y trazabilidad'),h('p',{},d.documentos.length+' documento(s) vigente(s) · '+d.locales+' registro(s) local(es) · '+d.evidencias.length+' transacción(es) con confirmación guardada.'),
      h('p',{class:'small muted'},'La confirmación guardada no sustituye la consulta actual de la red. Una huella acredita coincidencia de bytes, no autenticidad legal ni hechos físicos.'),
      d.documentos.length?tabla(['Documento','Versión','SHA-256'],d.documentos.map(z=>[TIPOS_DOCUMENTO[z.tipo]?.nombre || z.tipo,String(z.version),h('span',{class:'hash-informe'},z.sha256 || 'No disponible')])):h('p',{},'No hay documentos vigentes registrados.'),
      d.evidencias.length?tabla(['Red','Transacción guardada'],d.evidencias.map(z=>[z.redNombre || z.red,h('span',{class:'hash-informe'},z.tx)])):h('p',{class:'muted small'},'Sin evidencia confirmada guardada; el modo local no es una testnet.'),
      h('div',{class:'no-imprimir'},enlace('#/trazabilidad?exp='+encodeURIComponent(x.id),'Verificar en la red / QR'))),
    h('section',{class:'card'},h('h2',{},'Impacto financiero ',origen('Simulado')),
      f?h('dl',{class:'datos'},fila('Mercado / Incoterm',f.mercado+' · '+f.incoterm),fila('Utilidad planificada',usd(f.utilidadPlanificada)),fila('Utilidad con errores',usd(f.utilidadErrores)),fila('Retención',usd(f.impactoRetencion)),fila('Exposición potencialmente evitable',usd(f.exposicionEvitable)),fila('Preferencia potencial',usd(f.ahorroArancelario)),fila('Exportador / importador',usd(f.exposicionExportador)+' / '+usd(f.exposicionImportador))):h('p',{},'No calculado. Guarda el resultado del simulador en este expediente.'),
      h('p',{class:'muted small'},'Estimaciones, no ahorros garantizados. Verifica el mercado y los supuestos del cálculo guardado.'),h('div',{class:'no-imprimir'},enlace('#/finanzas','Simulador financiero'))),
    h('section',{class:'card'},h('h2',{},'Plan de acción priorizado'),d.acciones.length?h('ol',{class:'acciones'},d.acciones.map(a=>h('li',{class:'accion accion--'+a.nivel},a.texto,a.detalle?' · '+a.detalle:''))):h('p',{},'Sin acciones registradas dentro del alcance evaluado.'),
      h('p',{class:'small muted'},'Consultar fuentes y obtener validación especializada antes del embarque.')), 
  );
  root.append(report);
}
