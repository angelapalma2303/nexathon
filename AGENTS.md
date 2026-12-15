# AGENTS.md — Instrucciones compartidas para agentes de desarrollo

> Este archivo es la **fuente única de instrucciones** para cualquier agente de IA (Claude, ChatGPT/Codex u otro) que trabaje en este repositorio.
> `CLAUDE.md` lo importa; no dupliques aquí instrucciones en otros archivos.

Proyecto: **NEXATON ADEX 2026 — Reto 3: Aduanas y Mercados — "Pasaporte técnico: dominando el acceso a mercados"**.
Empresa del caso (ficticia): **Selva Viva Agroexport S.R.L.** (Tarapoto, San Martín, Perú).

---

## 1. Orden de lectura obligatorio al iniciar

Antes de modificar cualquier archivo, lee en este orden:

1. `AGENTS.md` (este archivo): reglas.
2. `PROGRESS.md`: estado actual, última etapa y **próxima tarea concreta**.
3. `DECISIONS.md`: qué está **aprobado** y qué está solo **propuesto**.
4. `ROADMAP.md`: etapas, prioridades, criterios de aceptación y riesgos.
5. `PROJECT_BRIEF.md`: reto, contexto empresarial y requisitos oficiales.
6. `README.md`: visión general y enlace de publicación.

No dependas de conversaciones anteriores: si algo no está escrito en estos archivos, no se considera acordado.

## 2. Fuente de verdad y publicación

| Elemento | Valor |
|---|---|
| Repositorio | `angelapalma2303/nexathon` — https://github.com/angelapalma2303/nexathon |
| Rama principal | `main` (debe estar siempre funcional y demostrable) |
| Publicación | GitHub Pages — https://angelapalma2303.github.io/nexathon/ |
| Modo de Pages (observado el 2026-12-15) | Despliegue clásico desde la rama `main`, raíz `/`, procesado por **Jekyll** (flujo automático "pages build and deployment") |
| CI adicional | `.github/workflows/jekyll-docker.yml` (compila el sitio con Jekyll en Docker en cada push/PR a `main`) |

GitHub Pages **solo sirve contenido estático**: no ejecuta servidores, no guarda secretos y todo el JavaScript publicado es público.

## 3. Protocolo de inicio de sesión de trabajo

```bash
git fetch origin
git status
git log --oneline -15 origin/main
git branch -a
```

1. Comprueba si hay ramas o PR abiertos de otro agente y no los pises.
2. Parte de la última versión de `origin/main` (o de la rama de trabajo indicada en `PROGRESS.md`).
3. Lee la sección **"Próxima tarea concreta"** de `PROGRESS.md` y trabaja sobre ella, salvo nueva instrucción humana.
4. Si una decisión que necesitas está en estado *propuesta* en `DECISIONS.md`, **no la asumas aprobada**: pregunta al equipo o trabaja en algo que no dependa de ella.

## 4. Protocolo de cierre de cada etapa o sesión

1. Verifica localmente (ver §8).
2. Actualiza `PROGRESS.md` (estado, agente, archivos, pruebas, errores, bloqueos, próxima tarea, commits).
3. Registra en `DECISIONS.md` toda decisión nueva o cambio de estado.
4. Actualiza `ROADMAP.md` y `README.md` si cambió el alcance, la arquitectura o el estado.
5. Haz commit con mensaje descriptivo y envíalo a GitHub.
6. Verifica GitHub Actions y GitHub Pages (ver §8). **No declares un despliegue exitoso sin verificarlo.**

## 5. Ramas, commits e integración

- Commits pequeños, frecuentes y verificables. Formato recomendado: `tipo(ámbito): descripción en español`
  (tipos: `feat`, `fix`, `docs`, `style`, `refactor`, `test`, `chore`). Ej.: `docs(progreso): cierre de etapa 0`.
- **Prohibido** `git push --force`, reescribir historia publicada o sobrescribir cambios de otro agente.
- Antes de hacer push: `git fetch origin` y, si `main` avanzó, integra con `git merge` (no rebase sobre trabajo ajeno ya publicado).
- Si el agente no puede o no debe escribir en `main`, trabaja en una rama (`agente/tema`, p. ej. `claude/...`, `chatgpt/...`) y abre un pull request hacia `main`, indicando en `PROGRESS.md` la rama y el PR.
- No elimines ni reconstruyas funcionalidades existentes sin justificarlo en `DECISIONS.md`.
- Respeta el trabajo existente: si algo parece un error de otro agente, documéntalo y corrígelo de forma mínima.

## 6. Seguridad (obligatorio)

- **Nunca** subas contraseñas, tokens, claves API, claves privadas, frases semilla (*seed phrases*), archivos `.env` ni credenciales, ni en código ni en documentación ni en el historial.
- **Nunca** pongas una clave API privada en JavaScript del navegador, en GitHub Pages ni en peticiones visibles desde el cliente. Si se necesita IA o un firmante blockchain con secreto, usa un servicio intermediario (*proxy* serverless) cuyos secretos se configuren en el panel del proveedor, fuera del repositorio.
- Las wallets de testnet usadas en la demo deben ser **exclusivas para la hackathon**, sin fondos reales.
- No uses dinero real, no crees criptomonedas ni tokens, y no exijas al jurado instalar wallets ni comprar activos.
- En blockchain pública solo se registran **huellas criptográficas (hashes) y referencias no sensibles**. Nunca documentos completos, datos personales ni información comercial confidencial.
- Todos los datos de la empresa y del expediente son **ficticios** y deben identificarse como tales en la interfaz.

## 7. Honestidad de datos e IA (obligatorio)

Toda información visible debe poder etiquetarse con su origen (taxonomía propuesta en `DECISIONS.md`, D-012):

| Etiqueta | Significado |
|---|---|
| **Fuente oficial** | Dato tomado de una fuente oficial o reconocida, con referencia y fecha de consulta |
| **Escenario ficticio** | Dato del caso Selva Viva Agroexport (inventado para la hackathon) |
| **Estimación** | Cálculo propio a partir de supuestos explícitos |
| **Generado por IA** | Respuesta real de un modelo de IA en ese momento |
| **Precargado / simulado** | Respuesta o dato preparado de antemano (p. ej., respaldo sin conexión) |

- No inventar información empresarial; las hipótesis comerciales deben presentarse como hipótesis.
- Distinguir estadísticas de una **categoría arancelaria** (p. ej., HS 0811.90) de las del **producto específico** (camu camu, aguaje).
- La clasificación arancelaria es **sugerida** y requiere validación de un especialista (agente de aduanas).
- La aplicación no emite certificaciones oficiales ni garantiza la autorización aduanera.
- Las reglas verificables (pesos, cantidades, lotes, fechas, códigos, cálculos) deben hacerse con **código determinista**; la IA interpreta texto no estructurado y explica, pero no decide los cálculos críticos.

### Niveles de evidencia Web3 (distinción obligatoria en la interfaz y la documentación)

| Nivel | Nombre | Qué demuestra |
|---|---|---|
| 1 | **Registro criptográfico local** | Hash SHA-256 calculado en el navegador y guardado localmente (incluida una cadena de hashes). Detecta alteraciones, pero **no es una blockchain**. |
| 2 | **Simulación de blockchain** | Representación didáctica sin red real. Debe rotularse como simulación. |
| 3 | **Transacción real en testnet** | Transacción enviada a una red de pruebas pública (sin valor económico), con hash de transacción y enlace al explorador. Indicar si está *pendiente* o *confirmada*. |
| 4 | **Transacción confirmada en blockchain pública principal (mainnet)** | Fuera del alcance de la hackathon (implicaría dinero real). |

Una cadena de hashes en el navegador **no** debe presentarse como blockchain descentralizada. La blockchain prueba integridad y momento de registro de una evidencia, **no** que el documento original sea auténtico, que lo haya emitido una autoridad competente ni que cumpla la normativa.

## 8. Validación antes y después de publicar

Antes del commit:
- Abrir la página (o servirla con cualquier servidor estático) y revisar que no haya errores en la consola.
- Probar el flujo modificado en escritorio y en ancho móvil (~375 px).
- No dejar botones sin funcionalidad.
- Revisar que no haya secretos: `git diff --cached` y búsqueda de patrones (`key`, `secret`, `token`, `private`, `0x` de 64 hex).

Después del push a `main`:
- GitHub Actions: `gh api 'repos/angelapalma2303/nexathon/actions/runs?per_page=5'` (o pestaña *Actions*). Deben terminar en `success` tanto "Jekyll site CI" como "pages build and deployment".
- GitHub Pages: abrir https://angelapalma2303.github.io/nexathon/ (o `curl -sI`) y comprobar que se sirve la versión nueva (el despliegue puede tardar 1–3 minutos; usar recarga forzada por la caché).
- Registrar el resultado de la verificación en `PROGRESS.md`.

### Particularidades de Jekyll en GitHub Pages
- Los archivos y carpetas que empiezan con `_` o `.` **no se publican** (salvo que se agregue `.nojekyll`; decisión pendiente D-016).
- Los archivos `.md` del repositorio también se publican como páginas HTML. No escribas en ellos nada que no deba ser público.
- Jekyll interpreta la sintaxis Liquid (dobles llaves, llave con porcentaje) en archivos con *front matter* y puede romper la compilación; evítala en documentación o protégela.

## 9. Restricciones de la hackathon

- Todo el código, diseño y prototipo se desarrolla durante el evento. No reutilizar prototipos previos.
- Los integrantes humanos son los autores responsables: el código debe ser comprensible y explicable por ellos (preferir soluciones simples y comentadas).
- Interfaz y documentación en **español**.
- La aplicación debe poder usarse desde el navegador, sin instalar programas, en las computadoras del equipo y del jurado.
- La demostración final dura como máximo **3 minutos** (incluido el pitch): priorizar un flujo guiado y una alternativa sin conexión.

## 10. Login de prueba actual (provisional)

`index.html` contiene un login **estático de demostración** creado por el equipo (commit `085b1c4`):
- Credenciales ficticias visibles en la propia página (`demo@example.com` / `demo123`), comparadas en JavaScript del cliente.
- **No es autenticación real**: no protege nada, cualquiera puede leer el código. No debe presentarse como mecanismo de seguridad.
- No debe sustituirse ni eliminarse sin una decisión aprobada en `DECISIONS.md` (ver D-015).

## 11. Plantilla de traspaso (añadir en `PROGRESS.md` al cerrar)

```
### Sesión AAAA-MM-DD — <agente>
- Etapa: ...
- Hecho: ...
- Archivos: ...
- Pruebas: ... (resultado)
- Errores conocidos / bloqueos: ...
- Commits: <hash> en <rama>; PR: <enlace o "ninguno">
- Verificación Actions/Pages: ...
- Próxima tarea concreta: ...
```
