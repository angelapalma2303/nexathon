# ROADMAP — Pasaporte Exportador IA

> Alcance funcional **aprobado** (DH-01…DH-15, `PROJECT_BRIEF.md` §B.3). Arquitectura y tecnologías **propuestas** (`ARCHITECTURE.md`, D-006…D-029).
> Duración y hora de entrega de la hackathon: **pendiente de confirmar** por el equipo.

## 1. Principios de ejecución

1. **Validar primero lo que puede fallar** (testnet, IA vía intermediario, PDF, QR en otro dispositivo) antes de construir pantallas.
2. **Esqueleto navegable temprano**: `main` siempre demostrable con datos de demo rotulados.
3. **Expediente como eje**: cada módulo lee y escribe el mismo expediente.
4. **Prioridad del reto:** auditoría documental, mercados, clasificación, requisitos/TLC y verificación blockchain van primero; el resto se integra sin eliminarse en silencio.
5. **Cada funcionalidad**: entradas, procesamiento, resultados, manejo de errores y pruebas (`TESTING.md`).

## 2. Etapas

Leyenda de estado: ✅ completada · ⏳ en curso · ⬜ pendiente · ⛔ bloqueada.

| Etapa | Nombre | Estado | Depende de |
|---|---|---|---|
| 0 | Inicialización y continuidad | ✅ (2026-12-15) | — |
| 1 | Validación técnica temprana (pruebas de viabilidad) | ⏳ (PV-01/02/03/09 ✅ locales; PV-04…07 esperan credenciales) | Arquitectura aprobada ✅; credenciales externas |
| 2 | Interfaz y expediente exportador | ✅ base (2026-12-15): app sin login, M1, M5, empresa, datos | D-006 ✅, D-026/D-029 propuestas (aplicadas) |
| 3 | Inteligencia comercial y regulación | ✅ (2026-12-15) M2, M4, M6, M3 por países · ⏳ 3b: benchmarking de empresas reales | D-013 ✅, D-017 ✅ |
| 4 | Auditoría documental | ✅ (2026-12-15) con modo demostrativo; IA real al completar PV-04 | Etapa 1 (PDF ✅; IA pendiente), D-022 |
| 5 | Blockchain y Web3 | ✅ código y pruebas en cadena local (2026-12-15) · ⏳ despliegue en Sepolia (PV-05) | PV-05, PV-07 |
| 6 | Simulación financiera | ✅ (2026-12-15) | Etapa 2 ✅ |
| 7 | Integración y publicación | ⬜ | Etapas 2–6 |
| 8 | Preparación de la sustentación | ⬜ | Etapa 7 |

> Las etapas 3–6 pueden avanzar en paralelo (un agente por etapa, archivos distintos; registrar en `PROGRESS.md` → Tareas en curso).

### Etapa 0 — Inicialización y continuidad ✅
- Diagnóstico del repositorio y publicación; archivos de continuidad; 15 decisiones aprobadas registradas; arquitectura, evaluación de IA y testnets; costos y credenciales; pruebas de viabilidad y criterios de aceptación definidos.
- **Aceptación:** documentos en `main`, Pages y Actions verificados.

### Etapa 1 — Validación técnica temprana
Objetivo: detectar problemas de infraestructura antes de construir módulos. Cada prueba deja evidencia en `TESTING.md` (§2, PV-01…PV-09).

| Tarea | Responsable | Criterio de aceptación |
|---|---|---|
| PV-01 Pages con `.nojekyll` y página de prueba de módulos ES | Agente | Página sirve módulos y JSON; Actions en verde |
| PV-02 Lectura de PDF con pdf.js (texto y escaneado) | Agente | Extrae texto de PDF digital; detecta PDF sin texto |
| PV-03 Hash SHA-256 en navegador | Agente | Coincide con `sha256sum` del mismo archivo |
| PV-04 Intermediario de IA | Humano (cuenta y secreto) + Agente (código) | Extracción JSON válida de un PDF ficticio vía Worker; CORS limitado; clave invisible en el navegador |
| PV-05 Testnet: *faucet* y despliegue | Humano (wallet, fondos, Remix) + Agente (contrato y pruebas) | Contrato desplegado y verificado en el explorador |
| PV-06 Registro y consulta de evidencia | Humano firma + Agente | Transacción confirmada; lectura por RPC público sin wallet |
| PV-07 QR desde otro dispositivo | Humano (celular) + Agente | Celular con datos móviles abre la vista y verifica un PDF |
| PV-08 Modo demostrativo sin red | Agente | Con red desactivada, la app funciona y rotula los respaldos |
| PV-09 CORS de RPC públicos y conmutación | Agente | Al menos dos RPC responden desde Pages |

### Etapa 2 — Interfaz y expediente exportador
- Identidad visual (paleta accesible, tipografía, componentes) — D-029.
- Estructura de la app, navegación lateral, enrutamiento; **reemplazo del login** por la app (DH-13, al aprobarse D-006).
- Modelo de expediente (D-026), almacenamiento (D-020), caso Selva Viva precargado, formulario de otra empresa.
- M1 Dashboard con datos del expediente; M5 vista del pasaporte técnico.
- **Aceptación:** app navegable en Pages, sin botones muertos, responsive, datos rotulados.

### Etapa 3 — Inteligencia comercial y regulación
- `SOURCES.md` y `data/*.json` con estadísticas reales (fuente, enlace, periodo, unidad, categoría HS, fecha de consulta, limitaciones).
- M2 mercados (gráficos, recomendación en 3 dimensiones con pesos — D-027).
- M3 benchmarking (países y empresas reales verificables; FODA; segmentos; IA).
- M4 clasificación arancelaria (entrada de características, sugerencia IA + reglas, HS/nacional/destino, error del caso, incertidumbre).
- M6 requisitos y TLC (checklist dinámico de 5 estados; LMR por sustancia; Novel Food; reglas de origen; verificación del 0 %).
- **Aceptación:** cada dato con fuente; "No disponible" donde falte; ninguna afirmación regulatoria sin referencia.

### Etapa 4 — Auditoría documental
- PDF ficticios por script (D-022): escenario A, escenario B, copia alterada.
- Carga PDF → hash → pdf.js → IA (esquema) → validación → normalización → reglas → hallazgos.
- Visualización de inconsistencias (documento, campo, valor, referencia, evidencia, gravedad, consecuencia, acción).
- Comparación A vs. B; separación entre inconsistencias subsanadas y requisitos pendientes.
- **Aceptación:** detecta todas las inconsistencias sembradas del escenario A; B sin inconsistencias documentales; escaneados → advertencia.

### Etapa 5 — Blockchain y Web3
- Contrato `EvidenceRegistry` con pruebas; despliegue y verificación.
- Registro de evidencias y versiones (`prevHash`), eventos logísticos (M9), identidad del registrador.
- Verificación: 4 resultados posibles, con tx, red, contrato, bloque, confirmación y enlace.
- `verificar.html` + QR (M10); respaldo local y snapshot rotulados.
- **Aceptación:** original = coincide; alterado = no coincide; versión anterior identificada; verificación desde celular.

### Etapa 6 — Simulación financiera
- M11: costos, condiciones (Incoterm, aranceles, reparto), riesgos, resultados, 3 escenarios, sensibilidad, Corea vs. Alemania.
- **Aceptación:** pruebas unitarias con casos calculados a mano; sin duplicidad de gastos; etiquetas de origen.

### Etapa 7 — Integración y publicación
- M12 diagnóstico preembarque e informe imprimible; integración de todos los módulos en el expediente.
- Pruebas de integración, seguridad (secretos, CORS, escritura), responsive, sin red; verificación desde otro dispositivo.
- **Aceptación:** checklist §3 completo en Pages.

### Etapa 8 — Preparación de la sustentación
- Evidencia **preconfirmada** en testnet; ensayo cronometrado (3 min); 5 diapositivas; respuestas al jurado; plan de contingencia (`DEMO.md`).

## 3. Criterios de aceptación finales (del equipo)

| # | Criterio | Módulo | Etapa |
|---|---|---|---|
| 1 | Acceso público desde GitHub Pages | — | 1–2 |
| 2 | Selección de empresa, producto y mercado | M1 | 2 |
| 3 | Comparación Corea del Sur vs. Alemania | M2 | 3 |
| 4 | Estadísticas comerciales con fuentes | M2 | 3 |
| 5 | Benchmarking con referentes reales | M3 | 3 |
| 6 | Clasificación arancelaria candidata | M4 | 3 |
| 7 | Requisitos de acceso y preferencias comerciales | M6 | 3 |
| 8 | Carga real de PDF | M7 | 4 |
| 9 | Extracción documental con IA real | M7 | 4 |
| 10 | Inconsistencias por reglas | M7 | 4 |
| 11 | Expediente con errores vs. subsanado | M7 | 4 |
| 12 | Cálculo financiero reproducible | M11 | 6 |
| 13 | Generación real de hashes | M8 | 1, 5 |
| 14 | Registro de evidencia en testnet | M8 | 1, 5 |
| 15 | Consulta de transacción confirmada | M8 | 5 |
| 16 | Verificación de evidencia original | M8 | 5 |
| 17 | Detección de copia modificada | M8 | 5 |
| 18 | Registro de nuevas versiones | M8 | 5 |
| 19 | Trazabilidad documental y logística básica | M9 | 5 |
| 20 | QR funcional | M10 | 5 |
| 21 | Verificación pública desde otro dispositivo | M10 | 5 |
| 22 | Modo demostrativo alternativo | Todos | 1–7 |
| 23 | Diagnóstico preembarque | M12 | 7 |

Si una funcionalidad no puede completarse, se registra en `PROGRESS.md` el impedimento, el alcance real y la alternativa.

## 4. Riesgos

| # | Riesgo | Tipo | Prob. | Impacto | Mitigación |
|---|---|---|---|---|---|
| R1 | *Faucet* sin fondos o con requisitos | Técnico | Media | Alto | PV-05 el primer día; dos redes candidatas; respaldo local |
| R2 | RPC lento o caído en la demo | Técnico | Media | Alto | Varios RPC; evidencia preconfirmada; snapshot rotulado |
| R3 | Filtración de clave API o de wallet | Seguridad | Baja | Crítico | Intermediario; revisión de diffs; wallet exclusiva de testnet |
| R4 | Costo o abuso del endpoint de IA | Económico | Baja | Medio | CORS, límites, tope de gasto |
| R5 | Alucinaciones de IA | Calidad | Media | Alto | Esquemas, validación, reglas deterministas, "No disponible" |
| R6 | *Prompt injection* desde un PDF | Seguridad | Media | Medio | Documento como dato; esquema estricto; sin herramientas en la llamada |
| R7 | Estadísticas solo por categoría HS | Datos | Alta | Medio | Rotular nivel del dato; no extrapolar |
| R8 | Novel Food u otro requisito cambia la recomendación | Dominio | Media | Alto | Investigar en etapa 3; dimensión regulatoria separada |
| R9 | Datos de empresas reales no verificables | Datos | Alta | Medio | Solo información pública citada; resto "No disponible" |
| R10 | Conectividad en el evento | Operativo | Media | Alto | Modo demostrativo; snapshot; video corto de respaldo |
| R11 | Jekyll rompe la publicación | Técnico | Media | Medio | `.nojekyll` (D-016); verificar Actions |
| R12 | Conflictos entre agentes | Proceso | Media | Medio | Tareas en curso en `PROGRESS.md`; ramas + PR |
| R13 | Alcance amplio vs. tiempo | Proceso | Alta | Alto | Orden por riesgo; esqueleto temprano; registro de impedimentos |
| R14 | Celular del jurado sin acceso a la URL | Operativo | Baja | Medio | Probar en datos móviles; URL corta impresa |
| R15 | Percepción de "blockchain decorativa" | Pitch | Media | Medio | Ligarla a la retención por inconsistencias documentales y a la confianza del comprador |

## 5. Decisiones técnicas pendientes (para el equipo)
D-006 arquitectura · D-007 intermediario · D-008 proveedor/modelo/presupuesto de IA · D-009 contrato · D-010 testnet · D-011 control de escritura · D-012 etiquetas · D-013 datos · D-016 publicación/CI · D-017 librerías · D-018 producto foco · D-019 idioma · D-020 persistencia · D-021 PDF · D-022 documentos ficticios · D-023 vista QR · D-024 secretos · D-025 identidad · D-026 modelo de datos · D-027 recomendación · D-028 simulador · D-029 identidad visual. Además: duración del evento y responsables humanos de cuentas, wallet y presentación.
