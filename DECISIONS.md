# DECISIONS — Registro de decisiones

Estados: **propuesta** · **aprobada** · **rechazada** · **reemplazada**.

> Reglas:
> - Las decisiones **DH-01…DH-15** fueron aprobadas expresamente por el equipo humano. **No se vuelve a pedir su aprobación** ni se reemplazan unilateralmente; solo pueden reabrirse ante un impedimento técnico justificado y documentado aquí.
> - Una decisión técnica en estado *propuesta* **no** está aprobada. Para aprobarla: cambiar el estado, anotar fecha y responsable, y registrar el cambio en `PROGRESS.md`.
> - No se borran entradas: las decisiones superadas se marcan como *reemplazada* indicando por cuál.

## Resumen

### Decisiones funcionales del equipo humano (aprobadas 2026-12-15)
| Id | Decisión | Estado |
|---|---|---|
| DH-01 | Nombre: **Sello Perú** (antes Pasaporte Exportador IA) | aprobada |
| DH-02 | Alcance: cualquier mipyme exportadora; Selva Viva Agroexport como caso de demostración | aprobada |
| DH-03 | Mercados iniciales: Corea del Sur y Alemania (ampliable) | aprobada |
| DH-04 | Productos iniciales: pulpa congelada de camu camu y aguaje (ampliable) | aprobada |
| DH-05 | Análisis comercial: estadísticas reales y simulaciones claramente diferenciadas | aprobada |
| DH-06 | Benchmarking: empresas reales y países competidores | aprobada |
| DH-07 | Documentos: carga funcional de PDF y documentos ficticios de prueba | aprobada |
| DH-08 | IA: API real + modo demostrativo alternativo | aprobada |
| DH-09 | Blockchain: implementación real en testnet + respaldo local | aprobada |
| DH-10 | Trazabilidad: documental y logística básica | aprobada |
| DH-11 | Registro blockchain: hashes criptográficos, versiones documentales y eventos | aprobada |
| DH-12 | Verificación por compradores: acceso público mediante QR | aprobada |
| DH-13 | Acceso: sin inicio de sesión para la demostración | aprobada |
| DH-14 | Impacto económico: simulador financiero completo por operación exportadora | aprobada |
| DH-15 | Estilo visual: empresarial moderno con identidad amazónica | aprobada |

### Decisiones de proceso y técnicas
| Id | Tema | Estado |
|---|---|---|
| D-001 | GitHub como fuente central; GitHub Pages como publicación | aprobada |
| D-002 | Protocolo entre agentes y archivos de continuidad | aprobada |
| D-003 | Restricciones Web3: testnet, sin dinero real, sin token, solo hashes en cadena | aprobada |
| D-004 | Ningún secreto en cliente ni repositorio | aprobada |
| D-005 | Etapa 0 en rama de trabajo + PR | aprobada |
| D-006 | Arquitectura frontend: estático sin compilación | aprobada |
| D-007 | Intermediario serverless (Cloudflare Worker) para IA | aprobada |
| D-008 | Proveedor y modelo de IA | aprobada |
| D-009 | Mecanismo Web3: contrato propio `EvidenceRegistry` | aprobada |
| D-010 | Testnet: Sepolia principal, Base Sepolia respaldo | aprobada |
| D-011 | Control de escritura: MetaMask con lista de registradores; relayer opcional | aprobada |
| D-012 | Etiquetas de origen de datos y niveles de evidencia | propuesta |
| D-013 | Datos de mercado curados y estáticos con fuentes | aprobada |
| D-014 | Alcance del MVP | reemplazada por DH-01…DH-15 y `PROJECT_BRIEF.md` §B.3 |
| D-015 | Tratamiento del login de prueba | reemplazada por DH-13 (ejecutada en la etapa 2: login retirado) |
| D-016 | `.nojekyll` y nuevo flujo de CI de pruebas | aprobada |
| D-017 | Librerías: pdf.js, ethers v6, Chart.js, generador QR | aprobada |
| D-018 | Producto foco del guion de demo: camu camu | propuesta |
| D-019 | Convención de idioma | propuesta |
| D-020 | Persistencia: IndexedDB + exportación; blockchain como registro compartido | propuesta |
| D-021 | Procesamiento PDF: pdf.js en navegador + IA para escaneados | propuesta |
| D-022 | Documentos ficticios generados por script, rotulados | propuesta |
| D-023 | Vista pública QR en `verificar.html` leyendo la cadena | propuesta |
| D-024 | Gestión de secretos y despliegue del Worker | propuesta |
| D-025 | Identidad de participantes por dirección de wallet | propuesta |
| D-026 | Modelo de datos del expediente (JSON) | propuesta |
| D-027 | Recomendación de mercado: 3 dimensiones con pesos transparentes | propuesta |
| D-028 | Simulador financiero determinista en el navegador | propuesta |
| D-029 | Identidad visual: paleta y tipografía accesibles | propuesta |

---

## Decisiones funcionales del equipo (DH)

Todas: **Fecha** 2026-12-15 · **Responsable de aprobación:** equipo humano (integrantes del proyecto) · **Estado:** aprobada.

- **DH-01 — Nombre.** La aplicación se llama *Sello Perú* (antes *Pasaporte Exportador IA*). Lema: *Calidad de nuestra tierra*.
- **DH-02 — Alcance empresarial.** Sirve a cualquier mipyme exportadora; Selva Viva Agroexport S.R.L. es el caso precargado de demostración. Se puede configurar otra empresa con un formulario sencillo, sin crear cuenta.
- **DH-03 — Mercados iniciales.** Corea del Sur (Seúl) y Alemania (Hamburgo), con posibilidad de incorporar otros mercados.
- **DH-04 — Productos iniciales.** Pulpa congelada de camu camu y de aguaje, con posibilidad de incorporar otros productos.
- **DH-05 — Análisis comercial.** Estadísticas reales con fuentes identificadas y simulaciones económicas claramente diferenciadas.
- **DH-06 — Benchmarking.** Con empresas reales (sin inventar datos) y países competidores.
- **DH-07 — Documentos.** Carga funcional de archivos PDF y disponibilidad de documentos ficticios de prueba.
- **DH-08 — IA.** Integración mediante una API real, con un modo demostrativo alternativo rotulado.
- **DH-09 — Blockchain.** Implementación real mediante una testnet (no solo simulación visual), con respaldo local claramente identificado.
- **DH-10 — Trazabilidad.** Documental y logística básica (eventos manuales o de prueba, sin IoT ficticio).
- **DH-11 — Registro blockchain.** Hashes criptográficos, versiones documentales y eventos.
- **DH-12 — Verificación por compradores.** Acceso público mediante código QR, sin login ni wallet.
- **DH-13 — Acceso.** Sin inicio de sesión para la demostración.
- **DH-14 — Impacto económico.** Simulador financiero completo a nivel de operación exportadora (no un ERP).
- **DH-15 — Estilo visual.** Empresarial moderno con identidad amazónica.

---

## Decisiones de proceso y técnicas (D)

### D-001 — GitHub como fuente central y GitHub Pages como publicación
- **Fecha:** 2026-12-15 · **Responsable:** equipo humano · **Estado:** aprobada.
- **Descripción:** repositorio `angelapalma2303/nexathon` (`main`) como fuente única; publicación en https://angelapalma2303.github.io/nexathon/.
- **Justificación:** avances visibles en el navegador sin instalar nada.
- **Alternativas:** Vercel/Netlify como hosting principal (solo como complemento).

### D-002 — Protocolo entre agentes y archivos de continuidad
- **Fecha:** 2026-12-15 · **Responsable:** equipo humano · **Estado:** aprobada.
- **Descripción:** `AGENTS.md` (instrucciones), `CLAUDE.md` (`@AGENTS.md`), `PROGRESS.md`, `DECISIONS.md`, `README.md`, `PROJECT_BRIEF.md`, `ROADMAP.md`, `SOURCES.md`, `TESTING.md`, `DEMO.md`; además `ARCHITECTURE.md` (agregado por el agente para concentrar la propuesta técnica).
- **Justificación:** continuidad entre Claude Code y ChatGPT sin depender de conversaciones.

### D-003 — Restricciones Web3
- **Fecha:** 2026-12-15 · **Responsable:** equipo humano · **Estado:** aprobada.
- **Descripción:** solo testnets; sin dinero real; sin token propio; jurado sin wallet; en cadena solo hashes y referencias no sensibles; distinción obligatoria de niveles de evidencia (AGENTS §8.3).

### D-004 — Ningún secreto en cliente ni repositorio
- **Fecha:** 2026-12-15 · **Responsable:** equipo humano · **Estado:** aprobada.
- **Descripción:** claves API, claves privadas, frases semilla y tokens solo en gestores de secretos de proveedores, configurados por un integrante autorizado; nunca en el repositorio, JavaScript público, documentación ni chat.

### D-005 — Etapa 0 en rama de trabajo + PR
- **Fecha:** 2026-12-15 · **Responsable:** equipo humano · **Estado:** aprobada.
- **Descripción:** la sesión de Claude Code publica en `claude/sweet-hypatia-urrd2w` y abre PR hacia `main`. El PR #1 se fusionó a pedido del equipo (merge commit `17295df`).

### D-006 — Arquitectura frontend
- **Fecha:** 2026-12-15 · **Responsable:** equipo humano (aprobada 2026-12-15) · **Estado:** aprobada.
- **Descripción:** sitio estático **sin compilación** (HTML/CSS/JS con módulos ES nativos), SPA por hash, librerías en `vendor/`. Detalle en `ARCHITECTURE.md` §3.
- **Justificación:** compatible con el despliegue actual de Pages, sin configuración adicional, editable por cualquier agente o integrante, fácil de sustentar.
- **Alternativas:** Vite + React/TS con despliegue por Actions; Vite + Preact/Lit; Streamlit (descartado: requiere servidor).
- **Al aprobarse:** se reemplaza el login provisional por la aplicación (DH-13), conservando el historial.

### D-007 — Intermediario serverless para IA
- **Fecha:** 2026-12-15 · **Responsable:** equipo humano (aprobada 2026-12-15) · **Estado:** aprobada.
- **Descripción:** **Cloudflare Worker** con endpoints fijos (`/api/ai/extract`, `/api/ai/analyze`), clave de IA como secreto, CORS restringido a `angelapalma2303.github.io`, límites de tamaño y frecuencia, y tope de gasto en el proveedor de IA.
- **Justificación:** capa gratuita, despliegue sin instalar nada (panel web), latencia baja, secretos cifrados.
- **Alternativas:** Vercel Functions, Netlify Functions, Supabase Edge Functions, Deno Deploy (equivalentes); Google Apps Script (lento); "trae tu propia clave" (expone la clave; descartado para la demo).

### D-008 — Proveedor y modelo de IA
- **Fecha:** 2026-12-15 · **Responsable:** equipo humano (aprobada 2026-12-15) · **Estado:** aprobada. *(La integración por API real está aprobada por DH-08.)*
- **Descripción:** **Claude API (Anthropic)** como proveedor principal (aprobado). El presupuesto exacto lo fija el integrante que configura la cuenta (tope sugerido USD 10–20); modelo por defecto propuesto `claude-opus-5-5`; el equipo decide si usa un modelo más económico (`claude-sonnet-5-5`, `claude-haiku-5-5`) para extracción y fija el presupuesto. Comparativa y costos en `ARCHITECTURE.md` §6.
- **Justificación:** entrada PDF nativa (incluida lectura visual de escaneados), salidas estructuradas con esquema JSON, calidad en clasificación y requisitos.
- **Alternativas:** Google Gemini (capa gratuita), OpenAI, modelos abiertos vía Groq, IA en el navegador (WebLLM/Transformers.js).

### D-009 — Mecanismo Web3
- **Fecha:** 2026-12-15 · **Responsable:** equipo humano (aprobada 2026-12-15) · **Estado:** aprobada. *(Blockchain real en testnet aprobada por DH-09/DH-11.)*
- **Descripción:** contrato propio **`EvidenceRegistry`** (Solidity, solo agregar, lista de registradores, vistas públicas) desplegado con Remix; respaldo local (hash + cadena de hashes local rotulada). Diseño en `ARCHITECTURE.md` §7.1.
- **Alternativas:** Ethereum Attestation Service (respaldo), OpenTimestamps (confirmación lenta), Hedera HCS, IPFS para documentos (descartado por privacidad), solo simulación (descartado por DH-09).

### D-010 — Testnet
- **Fecha:** 2026-12-15 · **Responsable:** equipo humano (aprobada 2026-12-15) · **Estado:** aprobada.
- **Descripción:** **Ethereum Sepolia** principal; **Base Sepolia** respaldo y ruta de producción de bajo costo. Aprobado el esquema; si el *faucet* de Sepolia falla en PV-05 se usa Base Sepolia sin nueva aprobación. Comparativa en `ARCHITECTURE.md` §7.2.
- **Alternativas:** Polygon Amoy, Arbitrum Sepolia, Hedera testnet.

### D-011 — Control de escritura blockchain
- **Fecha:** 2026-12-15 · **Responsable:** equipo humano (aprobada 2026-12-15) · **Estado:** aprobada.
- **Descripción:** escrituras firmadas con **MetaMask** por integrantes cuyas direcciones están en `registrars`; vista pública sin escritura. *Relayer* en el Worker solo como opción, protegido por código de operador y límites.
- **Alternativas:** solo relayer (firmas indistinguibles, clave en servidor); escritura abierta (descartada: incumple el control requerido).

### D-012 — Etiquetas de origen de datos y niveles de evidencia
- **Fecha:** 2026-12-15 · **Responsable:** pendiente · **Estado:** propuesta.
- **Descripción:** etiquetas *Fuente oficial · Ingresado por el usuario · Escenario ficticio · Simulado/estimación · Generado por IA · Modo demostrativo · No disponible*; niveles Web3 de AGENTS §8.3.

### D-013 — Datos de mercado
- **Fecha:** 2026-12-15 · **Responsable:** equipo humano (aprobada 2026-12-15) · **Estado:** aprobada.
- **Descripción:** conjunto **curado y estático** (JSON) construido a partir de fuentes oficiales, con los metadatos de `SOURCES.md` por registro.
- **Alternativas:** APIs en vivo (UN Comtrade, etc.): claves, límites, CORS y riesgo en la demo; *scraping* (frágil, posibles términos de uso).

### D-014 — Alcance del MVP
- **Estado:** reemplazada (2026-12-15) por DH-01…DH-15 y `PROJECT_BRIEF.md` §B.3. Priorización en `ROADMAP.md`.

### D-015 — Login de prueba
- **Estado:** reemplazada (2026-12-15) por DH-13 (sin login). Ejecutada en la etapa 2: `index.html` es la aplicación; el login queda en el historial (commit `085b1c4`).

### D-016 — Publicación y CI
- **Fecha:** 2026-12-15 · **Responsable:** equipo humano (aprobada 2026-12-15) · **Estado:** aprobada.
- **Descripción:** mantener Pages desde `main`; agregar `.nojekyll`; reemplazar `jekyll-docker.yml` por un flujo de pruebas en Node (reglas, finanzas, hashing, compilación del contrato).
- **Ejecución (2026-12-15):** `.nojekyll` agregado; `jekyll-docker.yml` eliminado; `.github/workflows/pruebas.yml` creado.
- **Alternativas:** mantener Jekyll (riesgo con Liquid y carpetas `_`); despliegue por Actions (solo si se aprueba una arquitectura con compilación).

### D-017 — Librerías
- **Fecha:** 2026-12-15 · **Responsable:** equipo humano (aprobada 2026-12-15) · **Estado:** aprobada.
- **Descripción:** pdf.js, ethers.js v6, Chart.js (o ECharts), generador de QR en cliente, Web Crypto API; copiadas en `vendor/` con licencias.
- **Nota (2026-12-15):** para las pruebas de viabilidad de la etapa 1 se copiaron en `vendor/` pdf.js 4.10.38, ethers 6.17.0 y qrcode-generator 1.5.2 (ver `vendor/README.md`). Siguen sujetas a esta decisión; la librería de gráficos no se ha elegido.
- **Aprobación:** gráficos con **Chart.js** (no ECharts).
- **Alternativas:** viem; ECharts; ApexCharts; jsPDF para informes.

### D-018 — Producto foco del guion
- **Fecha:** 2026-12-15 · **Responsable:** pendiente · **Estado:** propuesta.
- **Descripción:** el guion de 3 minutos usa pulpa congelada de **camu camu** con la comparación Corea vs. Alemania; aguaje disponible en la aplicación (DH-04).

### D-019 — Convención de idioma
- **Fecha:** 2026-12-15 · **Responsable:** pendiente · **Estado:** propuesta.
- **Descripción:** interfaz, documentación y commits en español; identificadores de código en inglés o español de forma consistente por módulo.

### D-020 — Persistencia
- **Fecha:** 2026-12-15 · **Responsable:** pendiente · **Estado:** propuesta.
- **Descripción:** expedientes en IndexedDB + exportar/importar JSON; datos de demo en el repositorio; la blockchain como registro compartido de hashes/versiones/eventos para verificación entre dispositivos.
- **Alternativas:** Cloudflare KV/D1 o Supabase (sincronización completa; más superficie de seguridad y datos sensibles fuera del equipo).
- **Nota (2026-12-15):** la etapa 2 usa `localStorage` (más simple que IndexedDB para el volumen actual) con exportar/importar JSON (`js/state/store.js`). Sigue sujeta a aprobación; migrar a IndexedDB si se guardan PDF.

### D-021 — Procesamiento PDF
- **Fecha:** 2026-12-15 · **Responsable:** pendiente · **Estado:** propuesta.
- **Descripción:** texto con pdf.js en el navegador; si no hay texto (escaneado) → advertencia y opción de lectura visual por la IA o revisión manual.
- **Nota (2026-12-15):** validado en PV-02 (`js/core/pdf.js`).
- **Alternativas:** OCR en el navegador (Tesseract.js: pesado y lento); procesar todo en el servidor (envía siempre el archivo a terceros).

### D-022 — Documentos ficticios de prueba
- **Fecha:** 2026-12-15 · **Responsable:** pendiente · **Estado:** propuesta.
- **Descripción:** generados por script reproducible (`tools/`), con marca de agua "DOCUMENTO FICTICIO — DEMOSTRACIÓN", sin logotipos, sellos ni formatos de entidades reales. Conjuntos: escenario A (con errores), escenario B (subsanado), copia alterada para la prueba de integridad.
- **Nota (2026-12-15):** aplicado a los PDF de las pruebas de viabilidad (`tools/generate-poc-pdfs.mjs`).

### D-023 — Vista pública QR
- **Fecha:** 2026-12-15 · **Responsable:** pendiente · **Estado:** propuesta.
- **Descripción:** `verificar.html?id=…&red=…` lee la cadena por RPC público; solo datos no confidenciales; instantánea rotulada como respaldo. Detalle en `ARCHITECTURE.md` §8.
- **Nota (2026-12-15):** implementado. Sin contrato, en lugar de una instantánea de blockchain (que no existe aún) se ofrecen las huellas publicadas en el repositorio, rotuladas como "respaldo; no es blockchain". La dirección del contrato se configura en `data/config.json`.

### D-024 — Secretos y despliegue del Worker
- **Fecha:** 2026-12-15 · **Responsable:** pendiente · **Estado:** propuesta.
- **Descripción:** un integrante autorizado crea la cuenta del proveedor de IA y de Cloudflare, guarda la clave como secreto del Worker y fija el tope de gasto. El código del Worker está en `worker/`; los agentes no reciben secretos.
- **Alternativas:** despliegue automático por GitHub Actions con token de Cloudflare en *GitHub Secrets* (posible más adelante).

### D-025 — Identidad de participantes
- **Fecha:** 2026-12-15 · **Responsable:** pendiente · **Estado:** propuesta.
- **Descripción:** cada registro guarda la dirección de wallet que firmó; la app asocia direcciones a roles (exportador, laboratorio, agente de aduanas) en una lista pública de demostración. Se aclara que una dirección no prueba la identidad legal sin verificación adicional.

### D-026 — Modelo de datos del expediente
- **Fecha:** 2026-12-15 · **Responsable:** pendiente · **Estado:** propuesta.
- **Descripción:** esquema JSON de `ARCHITECTURE.md` §4; campos marcados como no publicables nunca salen a la vista pública ni a la cadena.
- **Nota (2026-12-15):** implementado en `js/domain/expediente.js` y `data/demo/selva-viva.json` para la etapa 2; sujeto a revisión.

### D-027 — Recomendación de mercado
- **Fecha:** 2026-12-15 · **Responsable:** pendiente · **Estado:** propuesta.
- **Descripción:** puntaje por criterios con pesos visibles y editables, en tres dimensiones separadas (atractivo comercial, preparación empresarial, admisibilidad regulatoria); un bloqueo regulatorio no se compensa con atractivo comercial. La IA explica el resultado; no lo calcula.
- **Nota (2026-12-15):** implementado en `js/domain/mercados.js` (pesos por defecto: tamaño 0,35, crecimiento 0,35, posición de Perú 0,30) para revisión del equipo.

### D-028 — Simulador financiero
- **Fecha:** 2026-12-15 · **Responsable:** pendiente · **Estado:** propuesta.
- **Descripción:** cálculo determinista en el navegador con pruebas unitarias; supuestos editables; reparto de costos según Incoterm; cada valor etiquetado (oficial / usuario / simulado).
- **Nota (2026-12-15):** implementado en `js/domain/finanzas.js` con supuestos en `data/demo/finanzas-supuestos.json`. Supuesto editable: los costos de retención los asume el exportador (errores documentales propios). Flujo de caja simplificado (costos en el día 0).

### D-029 — Identidad visual
- **Fecha:** 2026-12-15 · **Responsable:** pendiente · **Estado:** propuesta.
- **Descripción:** paleta basada en verdes amazónicos, esmeralda, tierra y dorado moderado, validada con contraste WCAG AA; tipografía legible autoalojada (sin dependencia de CDN); se define en la etapa 2.
- **Nota (2026-12-15):** primera versión aplicada en `assets/css/app.css` (verde selva `#0f5132`, esmeralda `#0b7a5a`, hoja `#2fa37a`, tierra `#8a5a2b`, dorado `#c9a24a` solo en acentos; texto `#16231d`/`#53645b`) y logo `assets/img/logo.svg`. Tipografía del sistema (sin descargas). Pendiente de revisión del equipo.

### Actualización DH-01 — identidad de marca (2026-12-15)
- El usuario propuso Sello Perú y compartió la referencia visual con el lema Calidad de nuestra tierra. Se interpreta como elección de marca para el prototipo; no implica certificación oficial ni registro marcario.
- Se conserva el alcance DH-02…DH-15, arquitectura, URL, expediente, almacenamiento y contratos. El emblema de cabecera es un recorte reducido de la referencia facilitada; no un rediseño.
- Pendiente: revisar visualmente y confirmar la marca con el equipo; verificar disponibilidad antes de uso comercial.
