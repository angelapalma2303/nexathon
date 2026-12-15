# PROGRESS — Estado del proyecto

_Última actualización: 2026-12-15 — Claude Code (sesión web)_

## Estado general

- **Etapa actual:** 0 completada. **En espera de instrucciones del equipo** para iniciar la etapa 1.
- **Funcionalidad publicada:** solo el login estático de prueba (sin cambios en esta etapa).
- **Aplicación:** https://angelapalma2303.github.io/nexathon/ — verificada el 2026-12-15 tras fusionar la etapa 0: HTTP 200, sirve el login de prueba; los `.md` se publican como páginas (`AGENTS.html`, `PROGRESS.html`, etc.).

## Última etapa completada

**Etapa 0 — Inicialización del protocolo de colaboración y diagnóstico del repositorio.**
Agente responsable: **Claude Code** (Anthropic), sesión web, 2026-12-15.

## Diagnóstico del repositorio (2026-12-15)

| Aspecto | Hallazgo |
|---|---|
| Ramas | `main` (principal, sin protección) y `claude/sweet-hypatia-urrd2w` (rama de trabajo de Claude) |
| Historial de `main` | `9c50eb9` Initial commit · `085b1c4` Crear login estático de prueba · `a2fa599` Create jekyll-docker.yml (todos de angelapalma2303, 2026-12-15) |
| Archivos | `README.md` (solo título), `index.html` (login de prueba), `.github/workflows/jekyll-docker.yml` |
| GitHub Pages | Activo; despliegue clásico desde `main` (flujo automático "pages build and deployment", último `success` en `a2fa599`) |
| GitHub Actions | "Jekyll site CI" (compila con `jekyll/builder:latest` en Docker; no despliega), último `success` en `a2fa599` |
| Dependencias | Ninguna (HTML/CSS/JS en línea, sin paquetes) |
| Login de prueba | Estático; credenciales ficticias `demo@example.com` / `demo123` visibles en la página y validadas en el cliente; **provisional, no es autenticación real**. No se modificó |
| Secretos | No se encontraron credenciales reales en el repositorio |

## Funcionalidades desarrolladas

- Ninguna funcionalidad de producto todavía (por instrucción: la etapa 0 es solo documentación y diagnóstico).

## Archivos relevantes

| Archivo | Estado en etapa 0 |
|---|---|
| `AGENTS.md` | Creado — protocolo, seguridad, honestidad de datos, niveles Web3, validación |
| `CLAUDE.md` | Creado — importa `@AGENTS.md` |
| `PROGRESS.md` | Creado (este archivo) |
| `DECISIONS.md` | Creado — D-001 a D-004 aprobadas (instrucciones del equipo); D-005 a D-019 propuestas |
| `ROADMAP.md` | Creado — etapas, MVP propuesto, arquitectura propuesta, guion de demo, riesgos |
| `PROJECT_BRIEF.md` | Creado — reto, contexto, requisitos oficiales, rúbrica, fuentes candidatas |
| `README.md` | Actualizado — propósito, contexto, uso, estado, documentación |
| `index.html` | Sin cambios (login de prueba) |
| `.github/workflows/jekyll-docker.yml` | Sin cambios |

## Pruebas ejecutadas

- `git fetch` y revisión de ramas e historial: OK.
- Consulta de ejecuciones de Actions por API: "Jekyll site CI" y "pages build and deployment" en `success` para `a2fa599`.
- `curl` a https://angelapalma2303.github.io/nexathon/: HTTP 200, sirve el login de prueba.
- Verificación del push de la etapa 0: ver sección "Rama y commits".

## Errores conocidos

- Ninguno en el código actual.
- Observación: la API de configuración de Pages (`/pages`) no está accesible desde la sesión de Claude Code; el modo de despliegue se infiere del flujo "pages build and deployment".

## Bloqueos

- Las decisiones D-005 a D-019 requieren aprobación humana antes de desarrollar (arquitectura, IA, red blockchain, alcance, login).
- D-007/D-008/D-010/D-011 requieren acciones humanas: crear cuentas (intermediario serverless, proveedor de IA), obtener fondos de testnet y guardar secretos fuera del repositorio.
- Falta confirmar la duración y la hora de entrega de la hackathon.

## Próxima tarea concreta

**Etapa 1 — Definición del MVP, arquitectura, tecnologías y flujo de usuario.**
1. ✅ PR de la etapa 0 fusionado en `main` (`17295df`).
2. El equipo marca como *aprobada* / *rechazada* cada decisión D-006 a D-019 en `DECISIONS.md` (o da instrucciones al agente para hacerlo).
3. Con las decisiones aprobadas, el agente documenta: mapa de pantallas, estructura de carpetas, modelo de datos del expediente (JSON) y guion de demo definitivo; luego inicia la etapa 2 (esqueleto navegable) y, en paralelo, la prueba técnica Web3 (etapa 2b).

## Rama y commits

- Rama de trabajo: `claude/sweet-hypatia-urrd2w`.
- Base: `main` @ `a2fa599`.
- Commit de la etapa 0: `b9b753c` (`docs: etapa 0 - protocolo de colaboración y diagnóstico`) + commit de registro del PR.
- Pull request hacia `main`: https://github.com/angelapalma2303/nexathon/pull/1 — **fusionado** (merge commit `17295df`) a pedido del equipo.
- Verificación posterior en `main` @ `17295df`: "Jekyll site CI" = success; "pages build and deployment" = success; Pages HTTP 200.

---

## Historial de sesiones

### Sesión 2026-12-15 — Claude Code
- Etapa: 0.
- Hecho: diagnóstico del repositorio y de la publicación; creación de los archivos de continuidad; propuestas de arquitectura, IA, Web3 y MVP; registro de riesgos y decisiones pendientes.
- Archivos: `AGENTS.md`, `CLAUDE.md`, `PROGRESS.md`, `DECISIONS.md`, `ROADMAP.md`, `PROJECT_BRIEF.md`, `README.md`.
- Pruebas: ver "Pruebas ejecutadas".
- Errores conocidos / bloqueos: ver secciones anteriores.
- Commits: `b9b753c` en `claude/sweet-hypatia-urrd2w`; PR: https://github.com/angelapalma2303/nexathon/pull/1.
- Verificación Actions/Pages: tras fusionar el PR #1, ambos flujos en `success` y Pages sirve el login y las páginas de documentación.
- Próxima tarea concreta: etapa 1 (ver arriba).
