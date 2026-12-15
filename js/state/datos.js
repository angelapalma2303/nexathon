// Carga (con caché) de los datos curados del repositorio (D-013). Solo lectura.
const cache = new Map();
const RUTAS = {
  empresas: '../../data/mercado/empresas.json',
  comtrade: '../../data/mercado/comtrade-081190.json',
  clasificacion: '../../data/regulatorio/clasificacion.json',
  acuerdos: '../../data/regulatorio/acuerdos.json',
  requisitos: '../../data/regulatorio/requisitos.json',
};
export async function cargarDatos(nombre) {
  if (!cache.has(nombre)) {
    cache.set(nombre, fetch(new URL(RUTAS[nombre], import.meta.url)).then((r) => {
      if (!r.ok) throw new Error(`No se pudo cargar ${nombre}`);
      return r.json();
    }));
  }
  return cache.get(nombre);
}
export const cargarTodos = (...nombres) => Promise.all(nombres.map(cargarDatos));
