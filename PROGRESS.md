# PROGRESS — Estado del proyecto

_Última actualización: 2026-12-15 — Claude Code (sesión web)_

## Estado general

| Campo | Valor |
|---|---|
| Producto | **Sello Perú** (antes Pasaporte Exportador IA) |
| Etapa actual | **6 completada** (simulador financiero). Siguiente: etapa 7 (diagnóstico preembarque, informe imprimible e integración). Pendientes humanos: PV-04, PV-05/06, PV-07 (probada en cadena local); falta desplegar el contrato en Sepolia (PV-05, humano). Siguiente: etapa 6 (simulador financiero) (auditoría documental con modo demostrativo). Siguiente: etapa 5 (blockchain y QR; depende de PV-05) (M2, M3 por países, M4, M6 con fuentes oficiales); pendiente 3b (empresas reales). Siguiente: etapa 4 (auditoría documental) (app sin login, M1, M5, empresa, datos). Etapa 1 pendiente solo de PV-04…PV-07 (credenciales). Siguiente: etapa 3. Arquitectura aprobada el 2026-12-15 (D-006…D-011, D-016). Pruebas sin credenciales hechas; faltan PV-04…PV-07 (requieren credenciales y acciones humanas) |
| Agente responsable de los últimos cambios | Claude Code |
| Aplicación publicada | https://angelapalma2303.github.io/nexathon/ — **aplicación sin login** publicada (PR #4, `6a05bb0`). Página de pruebas: https://angelapalma2303.github.io/nexathon/poc/ |
| Código | Núcleo (`js/core/`), página de validación (`poc/`), contrato (`contracts/`), intermediario de IA (`worker/`), pruebas (`tests/`). Aún no hay módulos de producto (M1–M12) |

## Tareas en curso

| Tarea | Agente | Rama | Archivos bloqueados |
|---|---|---|---|
| — | — | — | Ninguno. Archivos liberados al cerrar la sesión |

## Funcionalidades implementadas (etapa 1 — base técnica, no módulos de producto)
- **Hash SHA-256 real** en el navegador (`js/core/hash.js`).
- **Lectura de PDF** con pdf.js y detección de escaneados (`js/core/pdf.js`).
- **Sondeo de RPC públicos** de Sepolia y Base Sepolia sin wallet (`js/core/rpc.js`, `js/core/networks.js`).
- **Generación de QR** (`js/core/qr.js`).
- **Página de validación** `poc/` (PV-01, PV-02, PV-03, PV-09 y QR para PV-07).
- **Contrato `EvidenceRegistry`** con 10 pruebas (`contracts/`), aún **no desplegado**.
- **Intermediario de IA** (Cloudflare Worker, Claude API) con 11 pruebas (`worker/`), aún **no desplegado**.
- **PDF ficticios** reproducibles y manifiesto de hashes (`demo/pdf/poc/`, `data/poc-manifest.json`).
- **CI de pruebas** (`.github/workflows/pruebas.yml`) y publicación sin Jekyll (`.nojekyll`).
- El login provisional fue retirado en la etapa 2 (sigue en el historial, commit `085b1c4`).

## Funcionalidades implementadas (etapa 6)
- **Simulador financiero** (`#/finanzas`): tres escenarios, 11 líneas de costo con responsable según Incoterm (sin duplicidad), aranceles general/preferencial verificados, riesgos de retención, utilidad, margen, costo unitario, punto de equilibrio, capital de trabajo, flujo de caja, ahorro arancelario, exposiciones y retorno potencial; sensibilidad ±20 %; Corea vs. Alemania; USD/PEN; guarda el diagnóstico en el expediente (KPI del panel y pasaporte).

## Funcionalidades implementadas (etapa 5)
- **Blockchain y QR** (`#/trazabilidad`): registro por versión de las huellas en la testnet con MetaMask (solo direcciones autorizadas) y como evidencia local (cadena de hashes local con detección de alteraciones); verificación con los 4 resultados y datos de la transacción (tx, red, contrato, bloque, confirmaciones, explorador); eventos logísticos declarados (local o en la red); etiqueta pública; QR.
- **`verificar.html`**: vista pública de solo lectura para compradores, sin wallet ni `localStorage`, que consulta la red; sin contrato muestra "Sin registro verificable" y un respaldo rotulado.
- **Configuración pública** en `data/config.json`: `red`, `contratos`, `bloquesDespliegue`, `iaWorkerUrl`.

## Funcionalidades implementadas (etapa 4)
- **Auditoría documental** (`#/auditoria`): carga de PDF por tipo o escenarios ficticios A/B; huella SHA-256; texto con pdf.js; extracción con IA real (si `data/config.json` → `iaWorkerUrl`) o **modo demostrativo** rotulado (extracción local por reglas con evidencia).
- **Motor de reglas** (`js/domain/auditoria.js`): lote, pesos (normalización de unidades), subpartida y su compatibilidad con el producto, producto fresco vs. congelado, partes, países, vigencia vs. embarque, referencias, documentos requeridos, evidencia de LMR, ilegibles.
- **Registro en el expediente:** versiones de documentos sin sobrescritura (`prevSha256`, vigente/reemplazada), hallazgos, estados de requisitos (documental vs. regulatorio), eventos de trazabilidad 5–8 e historial.
- **Antes/después** entre auditorías (escenario A → B).

## Funcionalidades implementadas (etapa 3)
- **Datos curados con fuentes** (`data/mercado/`, `data/regulatorio/`, `SOURCES.md` S-001…S-006).
- **M2 Mercados:** series 2019–2025 y valores unitarios (Chart.js), ficha por mercado, recomendación explicable en 3 dimensiones con pesos editables y uso previsto (convencional vs. complementos).
- **M3 Benchmarking:** países proveedores con Perú resaltado, FODA citado, segmentos como hipótesis; empresas reales **pendientes** (3b).
- **M4 Clasificación:** reglas sobre el Arancel 2022; HS / nacional / destino; detección del error del caso; registro de la candidata en el expediente (nueva versión).
- **M6 Requisitos y TLC:** aranceles general y preferencial, condiciones de origen (incl. reclamo posterior art. 4.5), checklist por mercado con autoridad y fuente.
- Hallazgos clave: camu camu 0811.90.92.00; Corea base 30 % → 0 % estimado (categoría 5); UE 14,40 % → 0 % para Perú; Novel Food: camu camu solo "no novel" en complementos alimenticios; aguaje sin entrada.

## Funcionalidades implementadas (etapa 2)
- **Aplicación sin login** en `index.html` con identidad amazónica, navegación lateral y menú móvil.
- **M1 Panel ejecutivo:** empresa, productos, mercados, 6 KPI (expedientes, preparación, inconsistencias, documentos pendientes, exposición económica "No calculada", evidencias blockchain), tabla de expedientes, dona de estados, acciones prioritarias, documentos pendientes, riesgos del caso oficial, actividad reciente y estado de los módulos.
- **M5 Pasaporte técnico:** datos de la operación, clasificación, beneficios, checklist de requisitos con estado/origen/acción, documentación, referencias blockchain, línea de tiempo de 13 eventos e historial.
- **Empresa:** selector, perfil, formulario de otra empresa sin cuenta, creación de expedientes (producto + mercado).
- **Datos y privacidad:** exportar/importar JSON y restablecer la demo.
- **Dominio determinista** con pruebas (`js/domain/expediente.js`).
- Pendiente para etapas siguientes: datos con fuentes (3), carga de PDF y auditoría (4), blockchain/QR (5), simulador (6), diagnóstico e informe (7).

## Archivos de la etapa 0

| Archivo | Estado |
|---|---|
| `AGENTS.md` | Actualizado: nombre del producto, 22 reglas del protocolo, tareas en curso, decisiones DH, seguridad, etiquetas de datos, niveles Web3, validación |
| `CLAUDE.md` | Sin cambios (`@AGENTS.md`) |
| `PROJECT_BRIEF.md` | Reescrito: separa hechos oficiales de ADEX (A) del alcance aprobado por el equipo (B: 12 módulos) e hipótesis de dominio (C) |
| `DECISIONS.md` | DH-01…DH-15 aprobadas; D-001…D-005 aprobadas; D-014 y D-015 reemplazadas; D-006…D-013, D-016…D-029 propuestas |
| `ARCHITECTURE.md` | **Nuevo**: arquitectura propuesta, evaluación de IA y testnets, contrato, QR, publicación, costos y credenciales |
| `ROADMAP.md` | Reescrito: etapas 0–8 con tareas, dependencias, 23 criterios de aceptación y riesgos |
| `SOURCES.md` | **Nuevo**: reglas de registro y fuentes candidatas (aún sin datos consultados) |
| `TESTING.md` | **Nuevo**: pruebas de la etapa 0, pruebas de viabilidad PV-01…PV-09, casos de auditoría |
| `DEMO.md` | **Nuevo**: guion borrador de 3 min, datos de prueba, contingencias, 5 diapositivas, respuestas al jurado |
| `README.md` | Reescrito para Pasaporte Exportador IA |
| `PROGRESS.md` | Este archivo |
| `index.html`, `.github/workflows/jekyll-docker.yml` | Sin cambios |

## Pruebas realizadas
Ver `TESTING.md` §1 (E0-01…E0-06). Resumen: repositorio sincronizado, Actions en `success` sobre `main` @ `17295df`, Pages HTTP 200, sin Liquid ni secretos en la documentación.

## Errores
- Ninguno en el código. La API de configuración de Pages no es accesible desde la sesión de Claude Code (limitación del entorno, no del repositorio).

## Bloqueos
1. **Decisiones técnicas aún propuestas:** D-012, D-013, D-017…D-029 (D-024 define cómo se despliega el Worker).
2. **Credenciales externas** (acción humana, nunca por chat ni en el repositorio): cuenta y clave del proveedor de IA (como secreto del intermediario, con tope de gasto); cuenta de Cloudflare; wallet de testnet exclusiva con fondos de *faucet*.
3. Confirmar duración y hora de entrega de la hackathon, y responsables humanos de cuentas, wallet y presentación.

## Próxima tarea concreta
**Completar la etapa 1** (requiere acciones humanas; ningún secreto pasa por el chat ni el repositorio):
1. ✅ PR de la etapa 1 fusionado y `/poc/` verificado en Pages (PV-01, 02, 03, 09).
2. **PV-05/PV-06 (humano + agente):** un integrante sigue `contracts/README.md` (MetaMask, *faucet*, Remix, verificación) y registra en `PROGRESS.md` la **dirección del contrato** y el **hash de la transacción** (datos públicos). El agente los pone en `js/core/networks.js`, agrega lectura del contrato con ethers en `poc/` y registra la evidencia de prueba.
3. **PV-04 (humano + agente):** el equipo decide D-024; un integrante crea cuentas de Anthropic (con tope de gasto) y Cloudflare, configura `ANTHROPIC_API_KEY` como secreto del Worker y despliega (`worker/README.md`). Registra la **URL del Worker** (pública). El agente conecta `poc/` al Worker y prueba la extracción de `factura-ficticia.pdf`.
4. **PV-07 (humano):** escanear el QR de `/poc/` con un celular en datos móviles y verificar factura original vs. alterada.
5. ✅ Etapa 2 (base) completada en paralelo.
6. ✅ Etapa 3 completada (ver arriba).
7. ✅ Etapa 4 completada.
9. ✅ Etapa 5 completada en código.
11. **PV-05/PV-06 (humano, prioritario para la demo):** desplegar `EvidenceRegistry` en Sepolia (`contracts/README.md` pasos 1–9) y poner dirección y bloque en `data/config.json` (paso 10); luego registrar con anticipación las evidencias A y B y la etiqueta pública (paso 11).
12. ✅ Etapa 6 completada.
13. **Siguiente tarea del agente: etapa 7 — diagnóstico preembarque (M12) e integración:** vista que consolida mercado recomendado, brechas, clasificación, requisitos, beneficios, documentos faltantes, inconsistencias, evidencias y estado blockchain, exposición y acciones; estados "Bloqueado / Pendiente / Sin inconsistencias dentro del alcance" (nunca "autorizado"); informe imprimible; pruebas de integración y seguridad; revisión responsive; flujo de demo guiado.
10. **PV-04 (humano):** al desplegar el Worker, poner su URL en `data/config.json` → `iaWorkerUrl`; la auditoría pasará a usar IA real automáticamente.
8. **Etapa 3b (pendiente):** benchmarking de empresas reales con información pública verificable (registrar cada una en `SOURCES.md`).

## Rama y commits relevantes
- `main` @ `3249c24` — fusión del PR #2 (segunda iteración de la etapa 0). Antes: `17295df`, fusión del PR #1.
- Rama de trabajo: `claude/sweet-hypatia-urrd2w`.
- **Etapa 1:** PR https://github.com/angelapalma2303/nexathon/pull/3 **fusionado** a pedido del equipo (merge commit `9fe549e`); Actions y Pages verificados, `/poc/` funcionando en Pages (ver `TESTING.md`). Commits `f27f9cf`, `853c0b7`, `6e362e5`, `6b4af5d`, `59a1b5d`, `3aeb22c`.
  - `5cd538d` — registro de la fusión del PR #1.
  - `5ac7bd2`, `ba10a9d`, `15c9f83` — segunda iteración de la etapa 0.
- PR https://github.com/angelapalma2303/nexathon/pull/2 — **fusionado** a pedido del equipo (merge commit `3249c24`). Verificado: "Jekyll site CI" y "pages build and deployment" en `success`; Pages HTTP 200 (raíz, `ARCHITECTURE.html`, `DECISIONS.html`, `SOURCES.html`, `TESTING.html`, `DEMO.html`).

---

## Historial de sesiones

### Sesión 2026-12-15 (1) — Claude Code
- Etapa: 0 (primera iteración).
- Hecho: diagnóstico; archivos de continuidad iniciales; propuestas D-005…D-019.
- Commits: `b9b753c`, `19ab349`; PR https://github.com/angelapalma2303/nexathon/pull/1 fusionado (`17295df`); `5cd538d`.
- Verificación: Actions `success`; Pages HTTP 200 (login y páginas de documentación).

### Sesión 2026-12-15 (8) — Claude Code
- Etapa: 6 (simulador financiero).
- Hecho: dominio financiero con pruebas; supuestos rotulados; vista con escenarios, gráficos, sensibilidad y comparación; integración con panel y pasaporte.
- Commits: `0456223` y siguientes, en `claude/sweet-hypatia-urrd2w`.

### Sesión 2026-12-15 (7) — Claude Code
- Etapa: 5 (blockchain y QR).
- Hecho: `chain.js`, verificación y cadena local, vista Blockchain y QR, `verificar.html`, configuración pública; pruebas E2E reales contra cadena Hardhat local; DEF-06…DEF-08 corregidos.
- Commits: `7566faf`, `484520d`, `78880a0`; PR https://github.com/angelapalma2303/nexathon/pull/7 **fusionado** (`186bd5e`) y verificado en Pages. DEF-09 corregido después, en un PR de corrección.

### Sesión 2026-12-15 (6) — Claude Code
- Etapa: 4 (auditoría documental).
- Hecho: PDF ficticios A/B reproducibles; extracción local por reglas; motor de auditoría; cliente de IA con modo demostrativo; vista de auditoría con registro, versiones y antes/después; DEF-05 corregido.
- Pruebas: `TESTING.md` (etapa 4).
- Commits: `1eab144`, `2cd7c3e`, `2fa1097`; PR https://github.com/angelapalma2303/nexathon/pull/6 **fusionado** (`7c82edf`). Verificado en Pages: Actions en `success`; E2E de etapa 4 (A→B) y regresión de etapas 2–3 contra el sitio publicado, sin errores.

### Sesión 2026-12-15 (5) — Claude Code
- Etapa: 3 (inteligencia comercial y regulación).
- Hecho: D-013 y D-017 aprobadas; fuentes verificadas en documentos primarios (SUNAT, ALC Perú–Corea, MINCETUR, TARIC, Novel Food, UN Comtrade); datos curados; M2, M3 (países), M4, M6; aranceles verificados en el pasaporte; entorno del agente con acceso a esas fuentes oficiales.
- Pruebas: `TESTING.md` (etapa 3).
- Commits: `fdc1534`, `37967d9`, `cab4374`; PR https://github.com/angelapalma2303/nexathon/pull/5 **fusionado** (`2aef75b`). Verificado en Pages: Actions en `success`; E2E de etapa 3 y regresión de etapa 2 contra https://angelapalma2303.github.io/nexathon/ sin errores ni desborde a 375 px.

### Sesión 2026-12-15 (4) — Claude Code
- Etapa: 2 (interfaz y expediente).
- Hecho: app sin login; identidad visual; dominio del expediente con pruebas; estado local; vistas M1, M5, empresa y datos; caso Selva Viva con etiquetas de origen; DEF-03 y DEF-04 corregidos.
- Pruebas: `TESTING.md` (etapa 2).
- Commits: `f1ad017`, `e82e8e1`, `5c9c13f`; PR https://github.com/angelapalma2303/nexathon/pull/4 **fusionado** (`6a05bb0`). Verificado en Pages: Actions en `success`, prueba E2E completa y 375 px sin desborde.

### Sesión 2026-12-15 (3) — Claude Code
- Etapa: 1 (validación técnica temprana), tras la aprobación de la arquitectura.
- Hecho: aprobación registrada (D-006…D-011, D-016); `vendor/` (pdf.js, ethers, qrcode); núcleo `js/core/`; PDF ficticios reproducibles; página `poc/`; contrato `EvidenceRegistry` + pruebas; intermediario de IA + pruebas; `.nojekyll` y CI `pruebas.yml`; guías `contracts/README.md` y `worker/README.md`; entorno del agente con acceso a los RPC públicos para PV-09.
- Pruebas: `TESTING.md` §1 (etapa 1).
- Commits: `f27f9cf`, `853c0b7`, `6e362e5`, `6b4af5d`, `59a1b5d` y el de documentación de cierre, en `claude/sweet-hypatia-urrd2w`; PR: ver "Rama y commits relevantes".
- Próxima tarea concreta: ver arriba.

### Sesión 2026-12-15 (2) — Claude Code
- Etapa: 0 (segunda iteración, con las 15 decisiones aprobadas por el equipo).
- Hecho: registro de DH-01…DH-15; brief oficial vs. alcance aprobado; arquitectura propuesta (`ARCHITECTURE.md`); evaluación de IA (Claude API, Gemini, OpenAI, modelos abiertos, IA en navegador) y testnets (Sepolia, Base Sepolia, Amoy, Arbitrum Sepolia, Hedera); estrategia de Pages; QR verificable desde otro dispositivo vía lectura de cadena; costos y credenciales; pruebas de viabilidad; roadmap; nuevos `SOURCES.md`, `TESTING.md`, `DEMO.md`.
- Archivos: ver tabla "Archivos de la etapa 0".
- Pruebas: `TESTING.md` §1.
- Errores / bloqueos: ver secciones anteriores.
- Commits: `5ac7bd2`, `ba10a9d`, `15c9f83` en `claude/sweet-hypatia-urrd2w`; PR: https://github.com/angelapalma2303/nexathon/pull/2.
- Próxima tarea concreta: etapa 1 (ver arriba).

### Sesión 2026-12-15 — ChatGPT (marca)
- Cambio de identidad visual y nombre a Sello Perú; lema Calidad de nuestra tierra; emblema recortado de la referencia del usuario.
- Rama chatgpt/sello-peru, basada en main. No modifica la lógica ni el esquema de datos. La rama chatgpt/etapa7 conserva el trabajo pendiente de integración y deberá sincronizarse con main antes de su PR.
- Verificación CI y Pages pendiente al registrar esta nota.
