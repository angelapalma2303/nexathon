// Extrae estadísticas de importación de UN Comtrade (API pública "preview", sin clave) para la
// categoría HS 081190 ("las demás frutas congeladas") en Corea del Sur (410) y Alemania (276).
// IMPORTANTE: es una CATEGORÍA arancelaria que agrupa muchas frutas; NO son datos exclusivos de
// camu camu ni de aguaje. El valor unitario es estadístico (CIF/kg), no un precio comercial.
// Uso: node tools/fetch-comtrade.mjs   → escribe data/mercado/comtrade-081190.json
import fs from 'node:fs';

const BASE = 'https://comtradeapi.un.org/public/v1/preview/C/A/HS';
const CMD = '081190';
const REPORTERS = { KR: 410, DE: 276 };
const PERU = 604;
const ANIOS = [2019, 2020, 2021, 2022, 2023, 2024, 2025];

async function get(params) {
  const url = `${BASE}?${new URLSearchParams(params)}`;
  for (let intento = 0; intento < 3; intento++) {
    const res = await fetch(url);
    if (res.ok) return { url, json: await res.json() };
    await new Promise((r) => setTimeout(r, 1500 * (intento + 1)));
  }
  throw new Error(`Comtrade no respondió: ${url}`);
}

const ref = await (await fetch('https://comtradeapi.un.org/files/v1/app/reference/partnerAreas.json')).json();
const nombres = Object.fromEntries(ref.results.map((p) => [p.id, p.text]));
const ES = { 'Viet Nam': 'Vietnam', USA: 'Estados Unidos', China: 'China', Chile: 'Chile', Peru: 'Perú', Canada: 'Canadá', 'Türkiye': 'Turquía', Netherlands: 'Países Bajos', Poland: 'Polonia', Serbia: 'Serbia', Belgium: 'Bélgica', Spain: 'España', Italy: 'Italia', Ukraine: 'Ucrania', Morocco: 'Marruecos', Ecuador: 'Ecuador', Mexico: 'México', 'Costa Rica': 'Costa Rica', Brazil: 'Brasil', Thailand: 'Tailandia', France: 'Francia', Austria: 'Austria', Greece: 'Grecia', India: 'India', 'Bosnia Herzegovina': 'Bosnia y Herzegovina', Philippines: 'Filipinas', Colombia: 'Colombia', 'Rep. of Korea': 'Corea del Sur', Germany: 'Alemania', Denmark: 'Dinamarca', Lithuania: 'Lituania', 'South Africa': 'Sudáfrica', Egypt: 'Egipto', Portugal: 'Portugal', Hungary: 'Hungría', Bulgaria: 'Bulgaria', Indonesia: 'Indonesia', 'New Zealand': 'Nueva Zelanda', Australia: 'Australia', Japan: 'Japón', 'Other Asia, nes': 'Otros de Asia (n.e.p.)', Romania: 'Rumania', Czechia: 'Chequia', 'United Kingdom': 'Reino Unido', Switzerland: 'Suiza' };
const nombre = (code) => ES[nombres[code]] || nombres[code] || String(code);

const fechaConsulta = new Date().toISOString().slice(0, 10);
const salida = {
  fuente: 'UN Comtrade Database — API pública (preview), Naciones Unidas',
  enlace: 'https://comtradeplus.un.org/',
  categoria: { codigo: 'HS 081190', descripcion: 'Las demás frutas y otros frutos, sin cocer o cocidos en agua o vapor, congelados (categoría que agrupa numerosas frutas)' },
  unidadValor: 'USD (valor CIF declarado por el importador)',
  unidadVolumen: 'kg (peso neto)',
  fechaConsulta,
  limitaciones: [
    'Estadística de CATEGORÍA arancelaria HS 081190: incluye mango, frutas tropicales, berries no clasificados en otras subpartidas, etc. No es exclusiva de camu camu ni de aguaje.',
    'El valor unitario (USD/kg) es un cociente estadístico CIF, no un precio comercial ni de venta.',
    'Los datos los declara el país importador; pueden revisarse posteriormente.',
    'Alemania: incluye comercio intra-UE según su declaración a Naciones Unidas.',
  ],
  mercados: {},
};

for (const [mk, rep] of Object.entries(REPORTERS)) {
  const serie = [];
  for (const anio of ANIOS) {
    const { url, json } = await get({ reporterCode: rep, period: anio, partnerCode: 0, cmdCode: CMD, flowCode: 'M' });
    const r = (json.data || []).find((d) => d.partnerCode === 0 && d.customsCode === 'C00' && d.motCode === 0 && d.partner2Code === 0) || (json.data || [])[0];
    if (r) serie.push({ anio, valorUSD: r.primaryValue, pesoKg: r.netWgt || null, valorUnitarioUSDkg: r.netWgt ? +(r.primaryValue / r.netWgt).toFixed(3) : null, consulta: url });
  }
  const ultimo = serie.at(-1)?.anio;
  const { url, json } = await get({ reporterCode: rep, period: ultimo, cmdCode: CMD, flowCode: 'M' });
  const filas = (json.data || []).filter((d) => d.partnerCode !== 0 && d.customsCode === 'C00' && d.motCode === 0 && d.partner2Code === 0);
  const total = serie.at(-1).valorUSD;
  const proveedores = filas
    .sort((a, b) => b.primaryValue - a.primaryValue)
    .map((d) => ({ codigo: d.partnerCode, pais: nombre(d.partnerCode), valorUSD: d.primaryValue, pesoKg: d.netWgt || null, participacion: +((d.primaryValue / total) * 100).toFixed(2), valorUnitarioUSDkg: d.netWgt ? +(d.primaryValue / d.netWgt).toFixed(3) : null }));
  const peruIdx = proveedores.findIndex((p) => p.codigo === PERU);
  salida.mercados[mk] = {
    reporter: { codigo: rep, pais: mk === 'KR' ? 'Corea del Sur' : 'Alemania' },
    serie,
    proveedoresAnio: ultimo,
    proveedoresConsulta: url,
    proveedores: proveedores.slice(0, 10),
    peru: peruIdx >= 0 ? { ...proveedores[peruIdx], ranking: peruIdx + 1, totalProveedores: proveedores.length } : null,
  };
  console.log(mk, serie.map((s) => `${s.anio}:${Math.round(s.valorUSD / 1e6)}M`).join(' '), '| Perú:', salida.mercados[mk].peru ? `#${peruIdx + 1} ${salida.mercados[mk].peru.participacion}%` : 'sin datos');
}
fs.writeFileSync('data/mercado/comtrade-081190.json', JSON.stringify(salida, null, 2) + '\n');
