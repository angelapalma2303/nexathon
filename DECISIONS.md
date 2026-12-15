# DECISIONS — Registro de decisiones técnicas y funcionales

Estados posibles: **propuesta** · **aprobada** · **rechazada** · **reemplazada**.

> Regla: una decisión en estado *propuesta* **no** está aprobada. Ningún agente debe implementarla como definitiva sin la aprobación del equipo humano. Para aprobar, cambia el estado, anota la fecha y quién aprueba, y registra el cambio en `PROGRESS.md`.

## Resumen

| Id | Tema | Estado |
|---|---|---|
| D-001 | GitHub como fuente central y GitHub Pages como publicación | aprobada |
| D-002 | Protocolo de colaboración entre agentes y archivos de continuidad | aprobada |
| D-003 | Restricciones Web3: testnet, sin dinero real, sin token, solo hashes en cadena | aprobada |
| D-004 | Ningún secreto en cliente ni repositorio | aprobada |
| D-005 | Publicación de la etapa 0 en rama de trabajo + pull request | aprobada |
| D-006 | Arquitectura frontend | propuesta |
| D-007 | Servicio intermediario (proxy) para IA y firma blockchain | propuesta |
| D-008 | Proveedor y modo de integración de IA | propuesta |
| D-009 | Mecanismo Web3 de registro y verificación | propuesta |
| D-010 | Red de pruebas (testnet) | propuesta |
| D-011 | Quién firma las transacciones blockchain | propuesta |
| D-012 | Taxonomía de etiquetas de origen de datos | propuesta |
| D-013 | Estrategia de datos de mercado (curados vs. consulta en vivo) | propuesta |
| D-014 | Alcance del MVP | propuesta |
| D-015 | Tratamiento del login de prueba | propuesta |
| D-016 | Procesamiento Jekyll y flujo de CI existente | propuesta |
| D-017 | Librerías de interfaz (gráficos, Web3, QR, PDF) | propuesta |
| D-018 | Producto y mercado foco de la demo | propuesta |
| D-019 | Convención de idioma en código y documentación | propuesta |

---

## D-001 — GitHub como fuente central y GitHub Pages como publicación
- **Fecha:** 2026-12-15
- **Decisión:** el repositorio `angelapalma2303/nexathon` (rama `main`) es la fuente única del proyecto; la aplicación se publica en https://angelapalma2303.github.io/nexathon/.
- **Justificación:** instrucción del equipo; permite ver avances desde el navegador sin instalar nada.
- **Alternativas evaluadas:** Vercel/Netlify como hosting principal (posibles como complemento, no como interfaz principal).
- **Estado:** aprobada (instrucción del equipo, 2026-12-15).

## D-002 — Protocolo de colaboración y archivos de continuidad
- **Fecha:** 2026-12-15
- **Decisión:** `AGENTS.md` contiene las instrucciones compartidas; `CLAUDE.md` lo importa con `@AGENTS.md`; el estado vive en `PROGRESS.md`, las decisiones aquí, el plan en `ROADMAP.md` y el reto en `PROJECT_BRIEF.md`.
- **Justificación:** continuidad entre agentes (Claude, ChatGPT) sin depender de conversaciones. `AGENTS.md` es además el archivo que leen por defecto agentes como Codex.
- **Alternativas evaluadas:** instrucciones duplicadas por agente (riesgo de desactualización).
- **Estado:** aprobada (instrucción del equipo, 2026-12-15).

## D-003 — Restricciones Web3
- **Fecha:** 2026-12-15
- **Decisión:** solo redes de prueba; sin dinero real; sin crear criptomonedas ni tokens; el jurado no compra activos ni necesita wallet; en cadena solo hashes y referencias no sensibles; documentos fuera de la cadena; distinguir los 4 niveles de evidencia (`AGENTS.md` §7).
- **Justificación:** requisitos del equipo, privacidad, costo cero y honestidad técnica.
- **Estado:** aprobada (instrucción del equipo, 2026-12-15).

## D-004 — Ningún secreto en cliente ni repositorio
- **Fecha:** 2026-12-15
- **Decisión:** claves API, claves privadas de wallets y tokens solo en el gestor de secretos del proveedor del intermediario (D-007); nunca en el repositorio, en JavaScript público ni en la documentación.
- **Estado:** aprobada (instrucción del equipo, 2026-12-15).

## D-005 — Publicación de la etapa 0 en rama de trabajo + PR
- **Fecha:** 2026-12-15
- **Decisión:** la etapa 0 se publica en la rama `claude/sweet-hypatia-urrd2w` con un pull request hacia `main`, porque la sesión de Claude Code solo puede escribir en su rama de trabajo asignada (no por falta de permisos en GitHub).
- **Justificación:** regla 16 del protocolo; `main` permanece funcional (solo se agregan archivos `.md`, el login no cambia).
- **Alternativas evaluadas:** push directo a `main` (requiere autorización explícita del equipo para el agente).
- **Estado:** aprobada — el equipo pidió fusionar el PR #1; fusionado en `main` el 2026-12-15 (commit `17295df`).

## D-006 — Arquitectura frontend
- **Fecha:** 2026-12-15
- **Propuesta recomendada:** **sitio estático sin paso de compilación**: HTML + CSS + JavaScript con módulos ES nativos, una aplicación de una sola página con navegación por *hash* (`#/mercados`, `#/expediente`, …), datos en archivos JSON versionados y librerías copiadas en el repositorio (`vendor/`) para no depender de CDN durante la demo.
- **Justificación:** compatible al 100 % con el despliegue actual de Pages (rama `main`), sin configurar Actions de compilación; cualquier agente o integrante puede editar y ver el resultado; menos puntos de falla; fácil de explicar al jurado.
- **Alternativas evaluadas:**
  - *Vite + React/TypeScript* con despliegue por GitHub Actions: mejor estructura de componentes, pero requiere cambiar la fuente de Pages a "GitHub Actions", un paso de compilación que puede fallar y más tiempo de configuración.
  - *Vite sin framework / Preact*: intermedio; mismo costo de compilación.
  - *Next.js con exportación estática*: excesivo para el alcance.
  - *Python + Streamlit*: incompatible con GitHub Pages (requiere servidor); descartada por la restricción de publicación.
- **Estado:** propuesta.

## D-007 — Servicio intermediario (proxy) para IA y firma blockchain
- **Fecha:** 2026-12-15
- **Problema:** GitHub Pages no puede guardar secretos; la IA real y, opcionalmente, la firma de transacciones sin wallet del usuario necesitan una clave.
- **Propuesta recomendada:** **Cloudflare Workers** (capa gratuita con límite diario de solicitudes, secretos cifrados en el panel, CORS restringido al dominio `angelapalma2303.github.io`, edición posible desde el navegador). El *endpoint* recibe solo el texto necesario, aplica límites de uso y devuelve JSON.
- **Alternativas evaluadas:** Vercel Functions, Netlify Functions, Supabase Edge Functions, Deno Deploy (equivalentes, capa gratuita); Google Apps Script (simple pero lento y con límites de cuota); sin intermediario (solo respuestas precargadas: cero riesgo, pero menor puntaje en "uso de IA"); "trae tu propia clave" en el navegador (la clave quedaría expuesta en el equipo de quien la escribe; no recomendado para la demo).
- **Riesgos:** alguien debe crear la cuenta del proveedor (acción humana); abuso del endpoint público (mitigar con límite de tasa, CORS y tope de gasto en el proveedor de IA).
- **Estado:** propuesta. Requiere decidir proveedor y responsable de la cuenta.

## D-008 — Proveedor y modo de integración de IA
- **Fecha:** 2026-12-15
- **Propuesta:** IA real a través del intermediario (D-007) con **salidas JSON estructuradas** para: (1) extraer campos de documentos no estructurados (texto/PDF/imagen), (2) explicar inconsistencias detectadas por reglas, (3) justificar la clasificación arancelaria sugerida, (4) redactar recomendación de mercado y acciones correctivas. Cada respuesta se etiqueta "Generado por IA" y tiene una versión **precargada** de respaldo etiquetada como tal.
- **Criterios de selección del proveedor:** créditos o capa gratuita disponibles para el equipo, calidad en español, soporte de salida estructurada, lectura de PDF/imágenes, latencia (< 10 s en demo), costo por solicitud.
- **Alternativas evaluadas:** Anthropic (Claude), Google (Gemini, con capa gratuita), OpenAI, proveedores de modelos abiertos (p. ej., Groq); modelos en el navegador (WebLLM / Transformers.js: sin clave ni costo, pero descargas pesadas y calidad inferior en tareas de razonamiento); solo respuestas precargadas.
- **Estado:** propuesta. Decisión pendiente del equipo según créditos disponibles.

## D-009 — Mecanismo Web3 de registro y verificación
- **Fecha:** 2026-12-15
- **Propuesta recomendada (híbrida, por niveles):**
  1. **Nivel 1 – siempre disponible:** hash SHA-256 en el navegador (Web Crypto API) de cada documento, normalizado; historial local de versiones y eventos encadenados. Sirve como respaldo sin conexión. Rotulado como "Registro criptográfico local".
  2. **Nivel 3 – testnet:** contrato inteligente mínimo propio (`ExpedienteRegistry`, Solidity, ~50 líneas) que registra por expediente: hash del documento, tipo, versión, marca de tiempo del bloque, dirección que registra y eventos de la operación. Desplegado desde **Remix IDE** en el navegador (sin instalar nada). Lectura y verificación pública vía RPC público + explorador, **sin wallet para el jurado**. Página de verificación con ID/QR para compradores.
- **Alternativas evaluadas:**
  - *Ethereum Attestation Service (EAS)*: sin desplegar contrato, esquemas y explorador propios, buen modelo de "quién validó qué" (atestaciones por dirección). Recomendable si el equipo prefiere no escribir Solidity; dependencia externa adicional.
  - *OpenTimestamps (anclaje en Bitcoin)*: gratuito y robusto, pero la confirmación tarda horas; poco demostrable en vivo.
  - *Hedera Consensus Service (testnet)*: económico y rápido; requiere SDK y cuenta con clave (intermediario obligatorio).
  - *IPFS para documentos*: **no recomendado** para documentos comerciales (público por diseño); como máximo, metadatos no sensibles.
  - *Solo simulación*: insuficiente para el diferenciador tecnológico; solo como modo didáctico rotulado.
- **Privacidad:** en cadena solo `hash(documento)`, tipo de documento, versión e identificador opaco del expediente; nunca nombres, montos ni contenido.
- **Estado:** propuesta.

## D-010 — Red de pruebas (testnet)
- **Fecha:** 2026-12-15
- **Opciones:** Ethereum **Sepolia** (la más reconocida; algunos *faucets* exigen saldo en mainnet), **Base Sepolia** (L2, comisiones bajas, compatible con EAS), **Polygon Amoy**, **Arbitrum Sepolia**, Hedera testnet.
- **Criterios:** *faucet* accesible el día del evento, RPC público estable con CORS, explorador con verificación de contrato, tiempo de confirmación < 15 s, reconocimiento ante el jurado.
- **Recomendación:** probar *faucets* de Sepolia y Base Sepolia al inicio de la etapa 6 y elegir la que entregue fondos primero; mantener la otra como respaldo.
- **Estado:** propuesta.

## D-011 — Quién firma las transacciones blockchain
- **Fecha:** 2026-12-15
- **Opciones:** (a) wallet del navegador (MetaMask) de un integrante con fondos de testnet — muestra identidad verificable del firmante, pero requiere extensión instalada en la computadora de la demo; (b) *relayer* en el intermediario (D-007) con clave de una wallet de testnet guardada como secreto — sin extensión, pero todas las firmas son de la misma dirección; (c) ambos: relayer por defecto y MetaMask opcional para mostrar "participante validador".
- **Recomendación:** (c) si el tiempo lo permite; si no, (a) con respaldo de Nivel 1.
- **Estado:** propuesta.

## D-012 — Taxonomía de etiquetas de origen de datos
- **Fecha:** 2026-12-15
- **Propuesta:** cada dato visible lleva una de estas etiquetas: *Fuente oficial* (con referencia y fecha), *Escenario ficticio*, *Estimación*, *Generado por IA*, *Precargado / simulado*. Para Web3: los 4 niveles de `AGENTS.md` §7.
- **Justificación:** requisitos de honestidad del reto y credibilidad ante el jurado (criterio "Comprensión y pertinencia").
- **Estado:** propuesta.

## D-013 — Estrategia de datos de mercado
- **Fecha:** 2026-12-15
- **Propuesta recomendada:** conjunto de datos **curado y estático** (JSON en el repositorio) construido durante la etapa 3 a partir de fuentes oficiales (Trade Map, UN Comtrade, SUNAT, Eurostat, KCS…), con fuente, fecha de consulta y nivel (categoría HS vs. producto específico) en cada registro.
- **Alternativas evaluadas:** consultas en vivo a APIs (UN Comtrade y otras): más impactante, pero claves, límites de uso, CORS y riesgo en la demo; *scraping*: frágil y posiblemente contrario a términos de uso.
- **Estado:** propuesta.

## D-014 — Alcance del MVP
- **Fecha:** 2026-12-15
- **Propuesta:** ver `ROADMAP.md` §3 (prioridades Debe / Debería / Podría / No hará).
- **Estado:** propuesta.

## D-015 — Tratamiento del login de prueba
- **Fecha:** 2026-12-15
- **Situación:** `index.html` es un login estático con credenciales ficticias visibles (`demo@example.com` / `demo123`) validadas en el cliente. No es autenticación real.
- **Opciones:** (a) mantenerlo como "puerta de entrada de demostración" que lleva a la app, rotulado como acceso simulado; (b) moverlo a `login.html` y que `index.html` sea la app; (c) retirarlo (el jurado entra directo; menos fricción en 3 minutos); (d) autenticación real con un proveedor externo (fuera de alcance recomendado).
- **Recomendación:** (a) o (c); evitar cualquier fricción en la demo de 3 minutos.
- **Estado:** propuesta. En la etapa 0 **no se modificó** el login.

## D-016 — Procesamiento Jekyll y flujo de CI existente
- **Fecha:** 2026-12-15
- **Situación:** Pages compila con Jekyll desde `main`; además existe `.github/workflows/jekyll-docker.yml`, que repite la compilación con la imagen `jekyll/builder:latest` (solo verifica; no despliega).
- **Opciones:** (a) mantener ambos (estado actual; la CI sirve como alerta temprana); (b) agregar `.nojekyll` para servir archivos tal cual (permite carpetas con `_` y evita problemas de Liquid) y retirar o adaptar el flujo de Jekyll; (c) migrar a despliegue por GitHub Actions (necesario si se aprueba una arquitectura con compilación en D-006).
- **Recomendación:** (b) una vez aprobada D-006 como sitio estático sin compilación.
- **Estado:** propuesta.

## D-017 — Librerías de interfaz
- **Fecha:** 2026-12-15
- **Propuesta:** gráficos con **Chart.js** (simple, liviana) o **Apache ECharts** (más vistosa, mapas); Web3 con **ethers.js v6** (lectura/escritura de contratos) o **viem**; códigos QR con una librería liviana de generación en cliente; extracción de texto de PDF con **pdf.js**; hash con la **Web Crypto API** nativa. Todas copiadas en `vendor/` con su licencia.
- **Estado:** propuesta.

## D-018 — Producto y mercado foco de la demo
- **Fecha:** 2026-12-15
- **Propuesta:** demo principal con **pulpa congelada de camu camu**, comparando Corea del Sur y Alemania (permite mostrar TLC Perú–Corea/certificado de origen y LMR de la UE). Aguaje como segundo producto con menor profundidad de datos.
- **Estado:** propuesta.

## D-019 — Convención de idioma
- **Fecha:** 2026-12-15
- **Propuesta:** interfaz, documentación y mensajes de commit en español; identificadores de código (variables, funciones, archivos) en inglés o español de forma consistente por módulo.
- **Estado:** propuesta.
