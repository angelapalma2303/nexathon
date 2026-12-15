# PROGRESS — Estado del proyecto

_Última actualización: 2026-12-15 — Claude Code (sesión web)_

## Estado general

| Campo | Valor |
|---|---|
| Producto | **Pasaporte Exportador IA** |
| Etapa actual | **3 — Inteligencia comercial y regulación (en curso)**; etapa 2 base completada (app sin login, M1, M5, empresa, datos). Etapa 1 pendiente solo de PV-04…PV-07 (credenciales). Siguiente: etapa 3. Arquitectura aprobada el 2026-12-15 (D-006…D-011, D-016). Pruebas sin credenciales hechas; faltan PV-04…PV-07 (requieren credenciales y acciones humanas) |
| Agente responsable de los últimos cambios | Claude Code |
| Aplicación publicada | https://angelapalma2303.github.io/nexathon/ — **aplicación sin login** publicada (PR #4, `6a05bb0`). Página de pruebas: https://angelapalma2303.github.io/nexathon/poc/ |
| Código | Núcleo (`js/core/`), página de validación (`poc/`), contrato (`contracts/`), intermediario de IA (`worker/`), pruebas (`tests/`). Aún no hay módulos de producto (M1–M12) |

## Tareas en curso

| Tarea | Agente | Rama | Archivos bloqueados |
|---|---|---|---|
| Etapa 3: fuentes oficiales, datos curados, M2 mercados, M3 benchmarking, M4 clasificación, M6 requisitos y TLC | Claude Code | `claude/sweet-hypatia-urrd2w` | `SOURCES.md`, `data/mercado/`, `data/regulatorio/`, `js/domain/`, `js/views/`, `vendor/chartjs/`, `tests/unit/`, `PROGRESS.md`, `TESTING.md`, `DECISIONS.md` |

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
6. **Siguiente tarea del agente: etapa 3** — investigar y registrar en `SOURCES.md` las fuentes oficiales (clasificación, aranceles TLC, requisitos KR/DE, LMR, Novel Food, estadísticas de importación por HS) y construir M2 (mercados con recomendación en 3 dimensiones), M4 (clasificación), M6 (requisitos y TLC) y M3 (benchmarking), conectándolos al expediente. Requiere decidir D-013 (datos curados) y la librería de gráficos (D-017).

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
