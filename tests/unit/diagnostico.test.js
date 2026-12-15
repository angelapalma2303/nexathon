import test from 'node:test';
import assert from 'node:assert/strict';
import { consolidar } from '../../js/domain/diagnostico.js';

function exp(codigo='KR') {
  return {producto:{id:'camu',nombreCientifico:'Myrciaria dubia'},mercado:{codigo},requisitos:[{id:'factura',nombre:'Factura',estado:'acreditado'}],hallazgos:[],auditorias:[{fecha:'2026-12-15'}],documentos:[]};
}
test('M12 no libera un expediente con requisitos regulatorios por verificar',()=>{
  assert.equal(consolidar(exp()).estado.clave,'pendiente');
});
test('M12 bloquea inconsistencias críticas y conserva acciones',()=>{
  const x=exp(); x.hallazgos=[{gravedad:'critica',accion:'Corregir peso',estado:'abierto'}];
  const r=consolidar(x); assert.equal(r.estado.clave,'bloqueado');assert.equal(r.acciones[0].texto,'Corregir peso');
});
test('M12 bloquea riesgo de Novel Food para uso convencional',()=>{
  assert.equal(consolidar(exp('DE')).estado.clave,'bloqueado');
});
test('M12 distingue versiones vigentes, transacciones y registros locales',()=>{
  const x=exp();x.documentos=[{vigente:true},{vigente:false}];x.registroLocal=[{}];x.blockchain=[{estado:'pendiente'},{estado:'confirmada'}];
  const r=consolidar(x);assert.equal(r.documentos.length,1);assert.equal(r.locales,1);assert.equal(r.evidencias.length,1);
});
test('M12 excluye hallazgos subsanados y no inventa finanzas',()=>{
  const x=exp();x.hallazgos=[{gravedad:'critica',estado:'subsanado'}];
  const r=consolidar(x);assert.equal(r.hallazgos.length,0);assert.equal(r.finanzas,null);
});
