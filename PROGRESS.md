# PROGRESS — Estado del proyecto

_Última actualización: 2026-12-15 — Claude Code (sesión web)_

## Estado general

| Campo | Valor |
|---|---|
| Producto | **Pasaporte Exportador IA** |
| Etapa actual | **1 — Validación técnica temprana (en curso)**. Arquitectura aprobada el 2026-12-15 (D-006…D-011, D-016) |
| Agente responsable de los últimos cambios | Claude Code |
| Aplicación publicada | https://angelapalma2303.github.io/nexathon/ — sirve el **login provisional** (sin cambios) |
| Código de producto | Ninguno todavía (por instrucción: no implementar antes de aprobar la arquitectura) |

## Tareas en curso

| Tarea | Agente | Rama | Archivos bloqueados |
|---|---|---|---|
| Etapa 1: pruebas de viabilidad sin credenciales (PV-01, 02, 03, 08, 09), `.nojekyll`, CI de pruebas, contrato `EvidenceRegistry` con pruebas, código del intermediario | Claude Code | `claude/sweet-hypatia-urrd2w` | `.nojekyll`, `.github/workflows/*`, `poc/`, `js/core/`, `vendor/`, `contracts/`, `worker/`, `tools/`, `tests/`, `package.json`, `TESTING.md`, `PROGRESS.md` |

## Funcionalidades implementadas
- Ninguna funcionalidad de producto. Existe solo el login provisional (`index.html`, commit `085b1c4`), que no forma parte del producto.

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
1. **Aprobación de la arquitectura y decisiones técnicas** D-006…D-013 y D-016…D-029 (equipo humano).
2. **Credenciales externas** (acción humana, nunca por chat ni en el repositorio): cuenta y clave del proveedor de IA (como secreto del intermediario, con tope de gasto); cuenta de Cloudflare; wallet de testnet exclusiva con fondos de *faucet*.
3. Confirmar duración y hora de entrega de la hackathon, y responsables humanos de cuentas, wallet y presentación.

## Próxima tarea concreta
**Etapa 1 — Validación técnica temprana**, una vez aprobada la arquitectura:
1. El equipo aprueba o ajusta D-006 (frontend), D-007 (intermediario), D-008 (proveedor/modelo/presupuesto IA), D-009/D-010/D-011 (contrato, testnet, escritura) y D-016 (publicación/CI) en `DECISIONS.md`.
2. El agente ejecuta PV-01, PV-02, PV-03, PV-08 y PV-09 (no requieren credenciales) y prepara el código del contrato con pruebas (`contracts/`) y del Worker (`worker/`).
3. Un integrante configura las credenciales; luego se ejecutan PV-04…PV-07 con su apoyo.
4. Resultados en `TESTING.md`; ajustes de arquitectura en `DECISIONS.md`.

## Rama y commits relevantes
- `main` @ `3249c24` — fusión del PR #2 (segunda iteración de la etapa 0). Antes: `17295df`, fusión del PR #1.
- Rama de trabajo: `claude/sweet-hypatia-urrd2w`.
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

### Sesión 2026-12-15 (2) — Claude Code
- Etapa: 0 (segunda iteración, con las 15 decisiones aprobadas por el equipo).
- Hecho: registro de DH-01…DH-15; brief oficial vs. alcance aprobado; arquitectura propuesta (`ARCHITECTURE.md`); evaluación de IA (Claude API, Gemini, OpenAI, modelos abiertos, IA en navegador) y testnets (Sepolia, Base Sepolia, Amoy, Arbitrum Sepolia, Hedera); estrategia de Pages; QR verificable desde otro dispositivo vía lectura de cadena; costos y credenciales; pruebas de viabilidad; roadmap; nuevos `SOURCES.md`, `TESTING.md`, `DEMO.md`.
- Archivos: ver tabla "Archivos de la etapa 0".
- Pruebas: `TESTING.md` §1.
- Errores / bloqueos: ver secciones anteriores.
- Commits: `5ac7bd2`, `ba10a9d`, `15c9f83` en `claude/sweet-hypatia-urrd2w`; PR: https://github.com/angelapalma2303/nexathon/pull/2.
- Próxima tarea concreta: etapa 1 (ver arriba).
