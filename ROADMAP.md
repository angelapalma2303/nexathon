# ROADMAP — Plan de desarrollo por etapas

> Plan **propuesto** (etapa 0). El alcance y la arquitectura quedan sujetos a la aprobación del equipo (`DECISIONS.md`: D-006 a D-019).
> Duración disponible de la hackathon: **pendiente de confirmar por el equipo** (afecta los cortes de alcance).

---

## 1. Principios de planificación

1. **Esqueleto navegable primero:** tener cuanto antes en Pages el recorrido completo de la demo (aunque sea con datos precargados) y luego profundizar cada módulo. Así `main` siempre es demostrable.
2. **Rúbrica manda:** IA con valor real (25 %) y prototipo funcional (25 %) pesan más; Web3 es el diferenciador, pero debe servir al cumplimiento aduanero.
3. **Una historia, no ocho módulos aislados:** el expediente de exportación de camu camu hacia Corea/Alemania atraviesa todos los módulos.
4. **Respaldo para todo lo externo:** IA, testnet y fuentes de datos con alternativa precargada y rotulada.
5. **Demo de 3 minutos:** cada funcionalidad debe aportar a ese guion o se recorta.

## 2. Secuencia de etapas propuesta (ajustada)

Se propone adelantar un **esqueleto navegable** (antes etapa 2) e intercalar la prueba técnica de Web3, que es el mayor riesgo, para validarla temprano.

| Etapa | Contenido | Resultado verificable | Depende de |
|---|---|---|---|
| **0** ✅ | Protocolo de colaboración, diagnóstico, propuestas | Archivos de continuidad en GitHub | — |
| **1** | Aprobación de decisiones (D-006…D-019), flujo de usuario, guion de demo, estructura de carpetas | `DECISIONS.md` con estados actualizados; mapa de pantallas en `ROADMAP.md` | Equipo humano |
| **2** | Interfaz base: estructura de la app, navegación, diseño visual, dashboard con datos del escenario, flujo guiado de demo | App navegable publicada en Pages, sin botones muertos | D-006, D-015, D-016 |
| **2b** | *Prueba técnica Web3 temprana* (en paralelo): desplegar contrato mínimo en testnet o crear esquema EAS; registrar y leer un hash desde la página | Hash de transacción visible en el explorador | D-009, D-010, D-011 |
| **3** | Inteligencia de mercados y benchmarking: dataset curado con fuentes; comparación Corea vs. Alemania; competidores (países); FODA rotulado como hipótesis | Gráficos y tablas con etiqueta de fuente | D-013, D-017 |
| **4** | Pasaporte técnico, clasificación arancelaria asistida, requisitos regulatorios, LMR, TLC y preferencias | Expediente digital completo del caso | Investigación de fuentes oficiales |
| **5** | Auditoría documental: formularios/carga de documentos, motor de reglas de consistencia, integración de IA vía intermediario, corrección guiada | Detección y corrección de las inconsistencias del escenario | D-007, D-008 |
| **6** | Web3 completo: identidad del expediente, versiones, eventos, verificación por ID/QR, vista para compradores, demostración de alteración | Registro y verificación en testnet + respaldo local | Etapa 2b |
| **7** | Integración, pruebas (escritorio/móvil, sin conexión), correcciones, diagnóstico preembarque e impacto económico | Checklist de aceptación completo en Pages | Etapas 2–6 |
| **8** | Demo y pitch: guion de 3 min, datos de demo, modo respaldo, preguntas frecuentes del jurado | Ensayo cronometrado documentado | Etapa 7 |

## 3. Alcance del MVP propuesto (D-014, pendiente de aprobación)

### Debe (núcleo de la demo)
| Funcionalidad | Módulo | Rúbrica |
|---|---|---|
| Flujo guiado de demo "paso a paso" sobre el expediente de camu camu | A/E | Prototipo, Pitch |
| Comparación Corea del Sur vs. Alemania con datos curados y fuente visible, más recomendación explicada | B | Pertinencia, IA |
| Clasificación arancelaria sugerida (fresca 08.10 → congelada 0811.90 candidata), con justificación, niveles HS / nacional / destino y aviso de validación | D | Pertinencia, IA |
| Pasaporte técnico del expediente: requisitos, LMR, TLC, preferencias, documentos exigibles y semáforo de cumplimiento | E | Pertinencia |
| Auditoría documental: factura, packing list y certificados con inconsistencias sembradas; reglas deterministas + explicación por IA; corrección | F | IA, Prototipo |
| Hash SHA-256 de documentos, registro en testnet, verificación, prueba de alteración e historial cronológico; respaldo local rotulado | G | Innovación, Prototipo |
| Diagnóstico preembarque con estimación de pérdidas evitables (supuestos explícitos) | H | Viabilidad e impacto |
| Etiquetas de origen de datos y niveles de evidencia Web3 | Transversal | Pertinencia |

### Debería
- IA que extrae campos de texto o PDF cargado por el usuario (no solo datos sembrados).
- Página pública de verificación con código QR para el comprador.
- Benchmarking: países competidores por valor/volumen y valor unitario, FODA y estrategia de ingreso (hipótesis rotuladas).
- Segundo producto (aguaje) con datos básicos.

### Podría
- Identidad verificable de varios participantes (exportador, laboratorio, agente de aduanas) mediante firmas de wallets distintas o atestaciones.
- OCR de imágenes de documentos.
- Exportar el pasaporte técnico a PDF.
- Modo claro/oscuro.

### No hará (fuera de alcance)
- Autenticación real de usuarios, pagos, mainnet, tokens o criptomonedas.
- Emisión de certificados oficiales o garantía de despacho aduanero.
- Almacenar documentos completos en blockchain o IPFS público.
- Integraciones oficiales con VUCE/SUNAT (solo enlaces y referencias).

## 4. Propuesta de arquitectura (resumen; detalle en `DECISIONS.md`)

```
Navegador (GitHub Pages, estático)                 Servicios externos (opcionales, con respaldo)
┌──────────────────────────────────────────┐
│ index.html + módulos JS (SPA por hash)   │──HTTPS──▶ Intermediario serverless (D-007)
│  · Dashboard / Mercados / Expediente     │            · /ia   → proveedor de IA (D-008)
│  · Clasificación / Auditoría / Trazab.   │            · /firmar → relayer testnet (D-011, opc.)
│ data/*.json  (datos curados + escenario) │
│ Motor de reglas (JS determinista)        │──RPC────▶ Testnet pública (D-010): contrato
│ Web Crypto SHA-256 + historial local     │            ExpedienteRegistry o EAS (D-009)
│ vendor/ (gráficos, ethers, QR, pdf.js)   │──enlace─▶ Explorador de bloques (verificación pública)
└──────────────────────────────────────────┘
Respaldo sin conexión: respuestas de IA precargadas + registro local (Nivel 1), rotulados.
```

**Costo estimado para la mipyme (a validar):** hosting estático gratuito; intermediario en capa gratuita; IA por consumo (centavos de USD por expediente, según proveedor); testnet gratis. En producción real, una red pública con comisiones bajas (L2) o una red permisionada tendría costos a evaluar.

## 5. Criterios de aceptación por módulo (borrador)

- **General:** carga en < 3 s en Pages; sin errores de consola; usable a 375 px; todos los botones hacen algo; cada dato con etiqueta de origen.
- **B Mercados:** al menos 5 indicadores por mercado con fuente y fecha; se indica si el dato es de categoría HS o de producto; recomendación con razones visibles.
- **D Clasificación:** muestra la subpartida errónea del escenario y la sugerida, con justificación por reglas generales de interpretación y nota de validación especializada.
- **E Pasaporte:** todos los campos del componente E del brief; semáforo de cumplimiento coherente con la auditoría.
- **F Auditoría:** detecta al menos las inconsistencias sembradas del escenario (peso, lote, producto/código, fecha, origen/destino); la corrección cambia el estado a "consistente".
- **G Web3:** registrar un documento → ver hash de transacción y enlace al explorador → verificar el mismo archivo = coincide → modificar 1 carácter = no coincide → historial cronológico visible; sin conexión, el Nivel 1 funciona y se rotula.
- **H Diagnóstico:** lista de alertas por severidad, acciones correctivas y monto de pérdida evitable con supuestos explícitos.

## 6. Guion preliminar de demo (3 min)

| Tiempo | Paso |
|---|---|
| 0:00–0:25 | Problema: envío retenido de Selva Viva (escenario ficticio) y costo del error |
| 0:25–0:55 | Elegir camu camu → comparación Corea vs. Alemania → recomendación con IA |
| 0:55–1:20 | Clasificación corregida + requisitos, LMR y preferencia del TLC en el pasaporte técnico |
| 1:20–1:55 | Auditoría: la IA y las reglas detectan inconsistencias → corregir |
| 1:55–2:30 | Registrar evidencia en testnet → verificar → alterar 1 dato → la huella no coincide → trazabilidad/QR |
| 2:30–3:00 | Diagnóstico preembarque: pérdida evitable estimada; viabilidad y escalabilidad para mipymes |

## 7. Riesgos

| # | Riesgo | Tipo | Prob. | Impacto | Mitigación |
|---|---|---|---|---|---|
| R1 | *Faucet* de testnet sin fondos o con requisitos (saldo en mainnet, captcha) | Técnico | Media | Alto | Probar el primer día (etapa 2b); dos redes candidatas; respaldo Nivel 1 |
| R2 | RPC público lento o con límite durante la demo | Técnico | Media | Alto | RPC de respaldo; transacción pre-registrada para verificar; video de respaldo |
| R3 | Exposición de clave API o de wallet | Seguridad | Baja | Crítico | D-004; intermediario; revisión de diffs; wallet de testnet exclusiva |
| R4 | Costo o abuso del endpoint de IA | Económico | Baja | Medio | Límite de tasa, tope de gasto, CORS restringido |
| R5 | Alucinaciones de IA en datos regulatorios | Calidad | Media | Alto | Reglas deterministas para cálculos; IA solo explica; fuentes citadas; aviso de validación |
| R6 | Datos de mercado no disponibles a nivel de producto (solo categoría HS) | Datos | Alta | Medio | Mostrar explícitamente el nivel del dato; no extrapolar sin rotular |
| R7 | Estatus regulatorio (p. ej., Novel Food UE) cambia la recomendación de mercado | Dominio | Media | Alto | Investigar en etapa 4 antes de fijar la recomendación |
| R8 | Conectividad en el lugar del evento | Operativo | Media | Alto | Modo respaldo sin conexión, datos precargados, video corto |
| R9 | La compilación Jekyll rompe la publicación (Liquid, carpetas con `_`) | Técnico | Media | Medio | D-016 (`.nojekyll`); verificar Actions tras cada push |
| R10 | Conflictos entre agentes trabajando en paralelo | Proceso | Media | Medio | Protocolo de `AGENTS.md`; ramas + PR; sin force push |
| R11 | Alcance excesivo para el tiempo disponible | Proceso | Alta | Alto | Prioridades de §3; esqueleto navegable temprano |
| R12 | Jurado sin wallet o con navegador restringido | Operativo | Alta | Medio | Verificación de solo lectura sin wallet; demo en equipo propio |
| R13 | Percepción de "blockchain decorativa" | Pitch | Media | Medio | Ligarla al problema real: inconsistencias documentales y confianza del comprador; niveles rotulados |

## 8. Decisiones pendientes (para el equipo)

1. Duración y hora de entrega de la hackathon; quién presenta.
2. Arquitectura frontend (D-006) y tratamiento de Jekyll (D-016).
3. Intermediario serverless y quién crea la cuenta (D-007).
4. Proveedor de IA según créditos disponibles (D-008).
5. Mecanismo Web3 (contrato propio vs. EAS) y testnet (D-009, D-010); quién firma (D-011).
6. Login de prueba: mantener, mover o retirar (D-015).
7. Alcance del MVP (D-014) y producto foco (D-018).
8. Identidad visual (nombre de la plataforma, logo, paleta).
