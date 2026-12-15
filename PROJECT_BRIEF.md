# PROJECT_BRIEF — NEXATON ADEX 2026 · Reto 3: Aduanas y Mercados

**Reto asignado:** *Pasaporte técnico: dominando el acceso a mercados.*
**Objetivo:** aplicación web innovadora, funcional y demostrable en vivo que combine inteligencia artificial, inteligencia comercial, cumplimiento aduanero y trazabilidad blockchain para facilitar la internacionalización de las mipymes exportadoras peruanas.

> Documento de referencia del problema y de los requisitos. Las decisiones técnicas están en `DECISIONS.md` y el plan en `ROADMAP.md`.

---

## 1. Contexto empresarial (escenario ficticio)

| Campo | Valor |
|---|---|
| Empresa | **Selva Viva Agroexport S.R.L.** — ficticia, representa una problemática real de las mipymes exportadoras peruanas |
| Ubicación | Tarapoto, San Martín, Amazonía peruana |
| Productos | Pulpa congelada de **camu camu** (*Myrciaria dubia*); pulpa congelada de **aguaje** (*Mauritia flexuosa*) |
| Mercados objetivo | **Corea del Sur** (Seúl) y **Alemania** (Hamburgo) |
| Situación | Tras una feria internacional recibió interés de compradores de ambos mercados. Su primer envío aéreo de prueba tuvo problemas. |

### Problemas ocurridos en el envío de prueba (escenario)

1. Clasificación arancelaria incorrecta: se usó una subpartida de **frutas frescas** en lugar de productos **congelados**.
2. Inconsistencias entre **factura comercial**, **packing list** y **certificado fitosanitario**.
3. Desconocimiento de los **límites máximos de residuos (LMR)** de plaguicidas exigidos por la Unión Europea.
4. Falta de gestión oportuna del **certificado de origen** bajo el **TLC Perú–Corea**.
5. Retención de mercancías en las aduanas de destino.
6. Costos de almacenaje en frío superiores al valor de la mercancía.
7. Pérdida potencial de una preferencia arancelaria que, **según el escenario**, pudo haber sido del 0 %.
8. Falta de herramientas para analizar mercados y competidores internacionales.

La empresa necesita tomar mejores decisiones comerciales y **prevenir errores antes de exportar**.

## 2. Desafío oficial de ADEX (componentes obligatorios)

1. Evaluar el **mercado óptimo** para un producto.
2. Sugerir la **subpartida arancelaria nacional** correspondiente.
3. Identificar los **requisitos de acceso** al mercado internacional.
4. Identificar **preferencias arancelarias vigentes** derivadas de tratados de libre comercio.
5. Verificar **documentos clave de embarque** (factura comercial, packing list, certificado de origen).

**Blockchain complementa estos componentes; no los sustituye.**

## 3. Preguntas que la plataforma debe responder

- ¿Dónde conviene exportar?
- ¿Contra quién competimos?
- ¿Qué oportunidades comerciales existen?
- ¿Qué requisitos debemos cumplir?
- ¿Qué beneficios arancelarios podemos aprovechar?
- ¿Nuestros documentos son consistentes?
- ¿Cómo demostramos que los documentos y registros no se alteraron después de registrarse?

## 4. Funcionalidades candidatas (no aprobadas todavía)

La priorización propuesta está en `ROADMAP.md` (§3).

| Id | Módulo | Resumen |
|---|---|---|
| A | Dashboard ejecutivo | Situación exportadora, oportunidades, alertas regulatorias, documentos y preparación de embarques |
| B | Inteligencia de mercados | Corea del Sur vs. Alemania: tamaño, importaciones, crecimiento, participación peruana, proveedores, valores unitarios, barreras, preferencias, posicionamiento, recomendación explicable por IA. Distinguir categoría arancelaria vs. producto específico |
| C | Benchmarking competitivo | Empresas y países de referencia, portafolio, diferenciación, certificaciones verificables, ventajas/brechas, FODA, segmentación, estrategias de ingreso. Sin inventar datos empresariales |
| D | Clasificación arancelaria inteligente | A partir de descripción, composición, procesamiento y presentación, sugerir subpartida nacional. Distinguir HS (6 dígitos), subpartida nacional peruana (10 dígitos) y clasificación del país de destino. Fuentes, justificación y aviso de validación especializada |
| E | Pasaporte técnico digital | Expediente por operación: exportador, producto, lote, destino, clasificación, requisitos sanitarios y regulatorios, LMR, TLC, preferencias, documentos exigibles, estado de cumplimiento |
| F | Auditoría documental con IA | Cargar o ingresar factura, packing list, certificados (fitosanitario, sanitario, origen), análisis de laboratorio. Detectar inconsistencias en pesos, lotes, cantidades, productos, fechas, códigos, origen y destino. IA para texto no estructurado; reglas deterministas para comparaciones y cálculos |
| G | Web3 y trazabilidad | Identidad digital del expediente, hashes de documentos, detección de alteraciones, versiones, eventos, consulta por ID/QR, verificación de integridad, identidad del participante cuando sea verificable, historial cronológico, vista para compradores |
| H | Diagnóstico de riesgo preembarque | Alertas críticas, pendientes, inconsistencias, riesgos sanitarios y arancelarios, acciones correctivas, estimación de pérdidas evitables, estado de preparación. Sin certificar ni garantizar autorización aduanera |

## 5. Lineamientos de inteligencia artificial

- Debe aportar valor real (no chatbot decorativo): análisis de mercados, interpretación documental, clasificación asistida, identificación de riesgos, benchmarking, recomendaciones, explicación de inconsistencias y acciones correctivas.
- Nunca exponer claves API en el cliente, en GitHub Pages ni en el repositorio. Si hace falta, usar un intermediario de bajo costo.
- Diferenciar claramente las **respuestas reales de IA** de los **datos precargados o simulados**.

## 6. Lineamientos Web3 / blockchain

- Considerar contratos inteligentes y una red de pruebas (testnet) pública, si es viable en la hackathon.
- Sin dinero real, sin criptomoneda propia, sin exigir al jurado comprar activos digitales.
- Documentos fuera de la cadena (*off-chain*); en la cadena (*on-chain*) solo hashes y referencias no sensibles.
- Distinción obligatoria: registro criptográfico local / simulación / transacción real en testnet / transacción confirmada en blockchain pública (ver `AGENTS.md` §7).
- La blockchain verifica integridad y registro de una evidencia; no garantiza autenticidad del original, competencia del emisor ni cumplimiento normativo.

## 7. Experiencia de usuario

Interfaz en español, profesional y moderna, comparable con una plataforma empresarial de comercio exterior; responsive; navegación intuitiva; dashboard visual; gráficos interactivos; tablas comparativas; indicadores de cumplimiento; alertas por nivel de riesgo; visualización de trazabilidad; carga de documentos; explicaciones para usuarios no técnicos. Sin botones sin función ni complejidad innecesaria. Orientada a empresarios exportadores.

## 8. Arquitectura y publicación (restricciones)

- Publicación preferente en GitHub Pages: https://angelapalma2303.github.io/nexathon/ (solo contenido estático).
- Avances visibles desde el navegador, sin instalar programas en las computadoras del equipo.
- Libertad tecnológica: no es obligatorio Python ni Streamlit.
- Servicios externos solo si son de bajo costo y mantienen GitHub Pages como interfaz principal.

## 9. Criterios oficiales de evaluación (rúbrica)

| Criterio | Peso |
|---|---|
| Comprensión y pertinencia | 20 % |
| Innovación y uso de inteligencia artificial | 25 % |
| Prototipo funcional | 25 % |
| Viabilidad e impacto | 15 % |
| Pitch y respuestas ante el jurado | 15 % |

- Viable para una mipyme peruana: costos, facilidad de uso, escalabilidad, impacto económico.
- Todo se desarrolla durante el evento; los integrantes humanos son autores responsables y deben poder sustentar la solución.
- Presentación final: **máximo 3 minutos**, incluida la demo en vivo.

## 10. Requisitos de la demostración final

Desde https://angelapalma2303.github.io/nexathon/, según el alcance aprobado:

1. Seleccionar un producto de Selva Viva Agroexport.
2. Comparar mercados internacionales.
3. Evaluar oportunidades y requisitos de acceso.
4. Detectar inconsistencias en un expediente de exportación.
5. Corregir las inconsistencias.
6. Registrar y verificar la integridad de una evidencia con el mecanismo Web3 implementado.
7. Demostrar que una modificación posterior cambia la huella criptográfica.
8. Consultar la trazabilidad del expediente.
9. Mostrar el impacto económico potencial de prevenir los errores.

Preparar **datos ficticios claramente identificados** y una **alternativa ante fallas** de conectividad o de servicios externos.

## 11. Conocimiento de dominio de partida (a verificar en etapas 3–4)

> Lo siguiente es orientación inicial para investigar; **no son datos validados**. Cada dato que llegue a la interfaz debe citar su fuente oficial y fecha de consulta.

### Clasificación arancelaria
- El error del escenario: uso de una subpartida de fruta **fresca** (capítulo 08, partida 08.10 "las demás frutas u otros frutos, frescos").
- Candidata a evaluar para pulpa **congelada** sin cocción o cocida en agua/vapor: **HS 0811.90** ("las demás frutas congeladas, incluso con azúcar o edulcorante"). Si la pulpa está pasteurizada o preparada de otro modo, evaluar capítulo 20 (p. ej., 2008.99) — depende del proceso real.
- Niveles a distinguir: HS 6 dígitos (internacional, OMA) → subpartida nacional peruana 10 dígitos (Arancel de Aduanas, SUNAT) → nomenclatura de destino (Corea: HSK 10 dígitos; UE: Nomenclatura Combinada 8 dígitos / TARIC 10 dígitos).

### Acuerdos comerciales (verificar en acuerdoscomerciales.gob.pe — MINCETUR)
- **TLC Perú–Corea** (vigente desde 2011): preferencia condicionada a la prueba de origen (certificado de origen) y a las reglas de origen del acuerdo.
- **Acuerdo Comercial Perú–Unión Europea** (vigente desde 2013): prueba de origen según el protocolo de origen del acuerdo.
- Las tasas preferenciales concretas por subpartida deben obtenerse de fuentes oficiales (cronogramas de desgravación, Access2Markets, KCS).

### Requisitos sanitarios y regulatorios (a investigar)
- **UE:** LMR de plaguicidas (Reglamento (CE) n.º 396/2005 y base de datos de la UE); controles oficiales (Reglamento (UE) 2017/625); contaminantes (Reglamento (UE) 2023/915); **estatus Novel Food** de camu camu y aguaje (Reglamento (UE) 2015/2283 y Catálogo Novel Food) — **riesgo regulatorio potencialmente crítico, verificar**.
- **Corea del Sur:** MFDS (Ministerio de Seguridad de Alimentos y Medicamentos), registro/inspección de alimentos importados, sistema de lista positiva de plaguicidas (PLS).
- **Perú (origen):** SENASA y/o DIGESA según el tipo de producto y su procesamiento; VUCE para certificados.

### Fuentes oficiales o reconocidas candidatas
SUNAT (Arancel de Aduanas, estadísticas), MINCETUR (acuerdos comerciales), PROMPERÚ / SIICEX, ADEX Data Trade, SENASA, DIGESA, VUCE; ITC Trade Map y Market Access Map; UN Comtrade; Comisión Europea — Access2Markets, base de datos de LMR, TARIC, Eurostat; Corea — KCS (aduanas), MFDS, KITA. Verificar condiciones de uso y si requieren registro o clave.

## 12. Glosario breve

- **HS / SA:** Sistema Armonizado de designación y codificación de mercancías (6 dígitos, OMA).
- **Subpartida nacional:** código de 10 dígitos del Arancel de Aduanas del Perú.
- **LMR:** límite máximo de residuos de plaguicidas en alimentos.
- **TLC:** tratado de libre comercio. **Preferencia arancelaria:** arancel reducido o 0 % aplicable si se cumplen reglas de origen y se presenta la prueba de origen.
- **Hash (huella criptográfica):** resumen único de un archivo; cualquier cambio en el archivo produce un hash distinto.
- **Testnet:** red blockchain pública de pruebas, sin valor económico.
