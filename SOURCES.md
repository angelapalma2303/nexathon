# SOURCES — Registro de fuentes

> **Estado (2026-12-15, etapa 3):** fuentes S-001 a S-006 consultadas y registradas en §3; sus datos están en `data/regulatorio/` y `data/mercado/`. Las demás tablas de §2 siguen siendo **candidatas**. Un dato solo puede mostrarse como *Fuente oficial* cuando tenga un registro completo en §3.
> Los enlaces apuntan al sitio principal de cada entidad; la ruta exacta de cada consulta se registra al usarla.

## 1. Reglas de registro

Cada dato estadístico, regulatorio, arancelario o empresarial debe registrar:

| Campo | Descripción |
|---|---|
| ID | `S-###` (referenciado desde `data/*.json`) |
| Fuente | Entidad y nombre de la base o documento |
| Enlace | URL exacta de la consulta o del documento |
| Año o periodo | Periodo de los datos |
| Unidad de medida | USD FOB/CIF, kg, t, %, etc. |
| Categoría arancelaria | Código y nivel (HS6, nacional 10 dígitos, NC/TARIC, HSK) o "producto específico" |
| Fecha de consulta | AAAA-MM-DD |
| Limitaciones | P. ej., "categoría 0811.90 agrupa varias frutas; no es exclusivo de camu camu" |
| Usado en | Módulo y archivo de datos |
| Registrado por | Agente o integrante |

Reglas:
- No confundir una **categoría arancelaria** con el **producto específico**.
- Los **valores unitarios** estadísticos (valor/volumen) no son precios comerciales.
- Para empresas reales, solo información **pública y verificable** (sitio web oficial, registros públicos, certificaciones con número verificable). Si no hay evidencia: "No disponible".
- Respetar los términos de uso de cada fuente; no hacer *scraping* donde esté prohibido.

## 2. Fuentes candidatas

### 2.1 Comerciales y estadísticas
| Fuente | Enlace | Uso previsto | Notas |
|---|---|---|---|
| SUNAT — estadísticas de comercio exterior | https://www.sunat.gob.pe/ | Exportaciones peruanas por subpartida | Oficial Perú |
| ADEX Data Trade | https://www.adexdatatrade.com/ | Exportadores y destinos por subpartida | Puede requerir suscripción |
| CIEN-ADEX | https://www.cien.adexperu.org.pe/ | Informes sectoriales | |
| PROMPERÚ / SIICEX | https://www.siicex.gob.pe/ | Fichas de producto y mercado, perfiles | |
| UN Comtrade | https://comtradeplus.un.org/ | Importaciones por país y HS6 | Clave gratuita para API; límites |
| ITC Trade Map | https://www.trademap.org/ | Importaciones, proveedores, valores unitarios | Requiere registro gratuito |
| ITC Market Access Map | https://www.macmap.org/ | Aranceles aplicados y preferenciales | Requiere registro |
| WITS (Banco Mundial) | https://wits.worldbank.org/ | Aranceles y comercio | |
| Eurostat Comext | https://ec.europa.eu/eurostat/comext/ | Importaciones UE/Alemania por NC8 | |
| Korea Customs Service | https://www.customs.go.kr/ | Importaciones y aranceles de Corea | Inglés/coreano |
| KITA (Korea International Trade Association) | https://www.kita.org/ | Estadísticas comerciales de Corea | |

### 2.2 Arancelarias y acuerdos comerciales
| Fuente | Enlace | Uso previsto |
|---|---|---|
| SUNAT — Arancel de Aduanas vigente | https://www.sunat.gob.pe/ | Subpartida nacional de 10 dígitos y notas |
| MINCETUR — Acuerdos Comerciales del Perú | https://www.acuerdoscomerciales.gob.pe/ | Textos del TLC Perú–Corea y Acuerdo Perú–UE, reglas y pruebas de origen, cronogramas |
| Comisión Europea — Access2Markets | https://trade.ec.europa.eu/access-to-markets/ | Aranceles UE, preferencias, requisitos por producto |
| Comisión Europea — TARIC | https://ec.europa.eu/taxation_customs/dds2/taric/ | Nomenclatura y medidas UE |
| Korea Customs Service — UNI-PASS | https://unipass.customs.go.kr/ | HSK y aranceles coreanos |
| Organización Mundial de Aduanas | https://www.wcoomd.org/ | Sistema Armonizado y notas explicativas |

### 2.3 Regulatorias y sanitarias
| Fuente | Enlace | Uso previsto |
|---|---|---|
| EUR-Lex | https://eur-lex.europa.eu/ | Reglamentos (CE) 396/2005, (UE) 2017/625, (UE) 2023/915, (UE) 2015/2283 |
| Comisión Europea — base de datos de plaguicidas (LMR) | https://food.ec.europa.eu/ | LMR por sustancia activa y producto |
| Comisión Europea — Catálogo de nuevos alimentos (Novel Food) | https://food.ec.europa.eu/ | Estatus de camu camu y aguaje |
| MFDS — Ministerio de Seguridad de Alimentos y Medicamentos de Corea | https://www.mfds.go.kr/eng/ | Importación de alimentos, PLS, registro |
| SENASA | https://www.gob.pe/senasa | Certificación fitosanitaria/sanitaria de origen |
| DIGESA | https://www.digesa.minsa.gob.pe/ | Certificación sanitaria de alimentos industrializados |
| VUCE | https://www.vuce.gob.pe/ | Trámites de certificados (origen, sanitarios) |

### 2.4 Financieras
| Fuente | Enlace | Uso previsto |
|---|---|---|
| Banco Central de Reserva del Perú | https://www.bcrp.gob.pe/ | Tipo de cambio de referencia |
| Superintendencia de Banca, Seguros y AFP | https://www.sbs.gob.pe/ | Tipo de cambio |
| Cotizaciones de flete, frío y seguro | — | Se ingresarán como **supuestos simulados** salvo que exista una fuente citable |

### 2.5 Empresariales (benchmarking)
Pendiente de investigación en la etapa 3. Criterios de inclusión: empresa real relacionada con pulpas, frutas amazónicas, ingredientes naturales o superalimentos; sitio web oficial o registro público; mercados y certificaciones solo si son verificables (p. ej., número de certificado consultable). Se distinguirá **competidor directo** de **referente**.

## 3. Registro de consultas

| ID | Fuente | Enlace | Periodo | Unidad | Categoría arancelaria | Fecha de consulta | Limitaciones | Usado en | Registrado por |
|---|---|---|---|---|---|---|---|---|---|
| S-000 | Anthropic — referencia de la API de Claude (precios de lista) | https://platform.claude.com/ | Caché 2026-11-03 | USD por millón de tokens | — | 2026-12-15 | Precios de lista sujetos a cambio; verificar antes de presupuestar | `ARCHITECTURE.md` §6.3 | Claude Code |
| S-001 | SUNAT / MEF — Arancel de Aduanas 2022 (D.S. N.° 404-2021-EF, El Peruano 31/12/2021) | https://www.sunat.gob.pe/legislacion/procedim/normasadua/gja-04/ctrlCambios/anexos/Arancel_2022.pdf | Vigente desde 2022 (última versión consultada) | % ad valorem (importación Perú) | Nacional 10 dígitos: 0810.90.90.00, 0811.90.10.00, **0811.90.92.00 (Camu Camu)**, 0811.90.99.00, 2008.99.90.00, 2009.89.50.00 | 2026-12-15 | No se verificaron modificaciones posteriores a 2022; la columna A/V es arancel de importación del Perú; aguaje sin línea propia (deducción: "Los demás") | M4, `data/regulatorio/clasificacion.json` | Claude Code (texto extraído del PDF, págs. 32 y 54) |
| S-002 | Free Trade Agreement Republic of Korea – Republic of Peru (publicado por Korea Customs Service) | https://www.customs.go.kr/download/ftaportalkor/_down/trty/eng.pdf | Texto del Acuerdo | % (tasa base) | HSK 0811909000 "Other": base 30.0, categoría "5" (pág. 43); categoría "5" definida en pág. 19; capítulo 4 (arts. 4.1–4.5) | 2026-12-15 | La tasa preferencial actual se deduce de la categoría (no se consultó la tasa aplicada vigente en KCS) | M6, `data/regulatorio/acuerdos.json` | Claude Code |
| S-003 | MINCETUR — Acuerdos Comerciales del Perú, ALC Perú–Corea "Sobre el acuerdo" | https://www.acuerdoscomerciales.gob.pe/en_vigencia/corea_sur/Sobre_Acuerdo.html | — | Fecha | — | 2026-12-15 | Entrada en vigencia: 1 de agosto de 2011 | M6 | Claude Code |
| S-004 | Comisión Europea — TARIC, medidas 0811 90 95 90, origen Perú | https://ec.europa.eu/taxation_customs/dds2/taric/measures.jsp?Lang=en&SimDate=20261215&Area=PE&Taric=0811909590&LangDescr=en | Simulación al 15/12/2026 | % ad valorem | NC/TARIC 0811 90 95 90 "Other" | 2026-12-15 | Derecho terceros países 14,40 % (R2204/99); preferencia Perú 0 % desde 01-03-2013 (D0735/12); medida CD808 (ecológico). Página leída con navegador (contenido dinámico) | M6, `data/regulatorio/acuerdos.json` | Claude Code |
| S-005 | Comisión Europea — EU Novel Food status Catalogue | https://ec.europa.eu/food/food-feed-portal/screen/novel-food-catalogue/search | Entrada *Myrciaria dubia* actualizada 21/07/2023 | Estatus | Producto específico (fruto de camu camu) | 2026-12-15 | Camu camu: "NOT NOVEL IN FOOD SUPPLEMENTS"; otros usos podrían requerir autorización (Reg. (UE) 2015/2283). *Mauritia flexuosa* (aguaje) no figura (la ausencia no determina el estatus). Catálogo no vinculante | M2, M6, `data/regulatorio/requisitos.json` | Claude Code |
| S-006 | UN Comtrade Database — API pública (preview) | https://comtradeplus.un.org/ | 2019–2025 (anual) | USD CIF; kg peso neto | **Categoría** HS 081190 (no producto específico) | 2026-12-15 | Agrupa muchas frutas; valor unitario estadístico, no precio; datos declarados por el importador; Alemania incluye intra-UE. Reproducible con `NODE_USE_ENV_PROXY=1 node tools/fetch-comtrade.mjs` | M2, M3, `data/mercado/comtrade-081190.json` | Claude Code |

### Consultas que no pudieron completarse (no usar sus datos)
| Fuente | Motivo | Consecuencia |
|---|---|---|
| EUR-Lex — Reglamento (CE) 396/2005 (texto consolidado) | El sitio bloquea el acceso automatizado (desafío AWS WAF) | No se muestra ningún LMR numérico; el requisito queda "verificar por sustancia activa" |
| Access2Markets (API) | Ruta de API no disponible (HTTP 404/400) | Se usó TARIC (S-004) |
| Korea Customs Service — tasa aplicada vigente | No consultada | La tasa preferencial de Corea se presenta como **estimación** a partir de la categoría "5" |
| MFDS (Corea) — requisitos y LMR | No consultada | Requisitos de Corea marcados "requiere verificación especializada" sin fuente |
