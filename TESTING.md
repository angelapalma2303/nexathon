# TESTING — Pruebas, resultados y defectos

> Regla: no se declara una prueba como exitosa sin evidencia (salida de comando, captura, hash de transacción, enlace). Las pruebas aún no ejecutadas figuran como **No ejecutada**.

## 1. Pruebas ejecutadas

### Etapa 0 (2026-12-15, Claude Code)
| ID | Prueba | Método | Resultado | Evidencia |
|---|---|---|---|---|
| E0-01 | Estado del repositorio | `git fetch`, `git log`, `git branch -a`, API de PR | ✅ OK | `main` @ `17295df`; PR #1 fusionado; sin ramas ni PR de otros agentes |
| E0-02 | Actions tras fusionar el PR #1 | API de runs | ✅ success | "Jekyll site CI" y "pages build and deployment" en `success` para `17295df` |
| E0-03 | Pages publicado | `curl` a https://angelapalma2303.github.io/nexathon/ | ✅ HTTP 200 | Título "Nexathon \| Login de prueba"; `AGENTS.html`, `PROGRESS.html`, `DECISIONS.html`, `ROADMAP.html`, `PROJECT_BRIEF.html` → 200 |
| E0-04 | Sintaxis Liquid en `.md` | `grep` de dobles llaves / llave-porcentaje | ✅ Ninguna | — |
| E0-05 | Búsqueda de secretos | `grep` de patrones de claves | ✅ Ninguno | — |
| E0-06 | CI del PR #2 y publicación tras fusionarlo | API de runs + `curl` | ✅ success / HTTP 200 | PR: "Jekyll site CI" success en `4dc8de8`; `main` @ `3249c24`: "Jekyll site CI" y "pages build and deployment" success; `ARCHITECTURE.html`, `DECISIONS.html` (contiene DH-15), `SOURCES.html`, `TESTING.html`, `DEMO.html` → 200 |

### Etapa 1 (2026-12-15, Claude Code) — pruebas sin credenciales
Entorno: servidor estático local + Chromium (Playwright) en el entorno del agente; la verificación en GitHub Pages se hará al fusionar en `main`.

| ID | Prueba | Resultado | Evidencia |
|---|---|---|---|
| PV-01 | Módulos ES, `.mjs` (servido como `text/javascript`), librería QR local, Web Crypto y JSON | ✅ OK (local y **GitHub Pages**) | Lista PV-01 toda en ✅ en https://angelapalma2303.github.io/nexathon/poc/; sin errores de consola |
| PV-02 | pdf.js: PDF digital y escaneado | ✅ OK | Factura: 1 página, 618 caracteres extraídos. Escaneado: 0 caracteres → advertencia "posible documento escaneado" |
| PV-03 | SHA-256 navegador = Node = `sha256sum` | ✅ OK | Factura `be6eb02c…33dc`; alterada `7155c6e4…d5e4` (un dígito del peso neto); escaneado `a58e3517…1480`. Archivo cargado → identificado como copia alterada. Generación reproducible (2 corridas, mismos hashes) |
| PV-08 | Funciones del núcleo sin servicios externos | 🟡 Parcial | Hash, lectura de PDF y QR no usan red. El modo demostrativo completo de la app se valida en la etapa 2 |
| PV-09 | RPC públicos desde el navegador (CORS) | ✅ OK con ajustes | Sepolia: publicnode ✅ (bloque 12 343 979, 669 ms), drpc ✅; 1rpc.io ❌ (exige plan por límite de uso), rpc.sepolia.org ❌ (no responde) → retirados. Base Sepolia: sepolia.base.org ✅, publicnode ✅, drpc ✅ |
| PV-07 | QR de la página para abrirla en otro dispositivo | 🟡 Preparado | QR SVG generado. **Pendiente: escaneo con celular (humano)** |
| — | Contrato `EvidenceRegistry` (cadena local Hardhat) | ✅ 10/10 | Registro, búsqueda por hash, copia alterada sin registro, versión 2 con anterior no vigente, escritura no autorizada rechazada, roles, no sobrescritura, validación de versiones, eventos y etiqueta con límite, evento emitido |
| — | Intermediario de IA (cliente simulado) | ✅ 11/11 | CORS, preflight, sin clave → modo demostrativo, `health` sin clave, validación de entrada y tamaño, límite por minuto, negativa de IA, esquema, sin filtrar detalles |
| — | Forma de la solicitud con SDK `@anthropic-ai/sdk` 1.21.0 | ✅ OK | `fetch` interceptado (sin red): `POST /v1/messages`, cabecera `anthropic-beta: server-side-fallback-2026-07-01`, clave en `Authorization: Bearer`, cuerpo con `fallbacks: "default"`, `output_config.format.type = json_schema`, `effort: medium` |
| — | Responsive de `poc/` a 375 px | ✅ OK | Sin desborde horizontal |

**Verificación en GitHub Pages (tras fusionar el PR #3, `main` @ `9fe549e`):** Actions "Pruebas" y "pages build and deployment" en `success`; `/poc/` HTTP 200; `pdf.min.mjs` servido como `text/javascript`; `factura-ficticia.pdf` descargado de Pages con SHA-256 `be6eb02c…33dc` (idéntico al manifiesto). En Chromium contra Pages: PV-01 ✅, PV-02 ✅, PV-03 ✅, PV-09 ✅ (5/5 RPC responden desde el origen `angelapalma2303.github.io`; Sepolia bloque 12 344 029), sin desborde a 375 px y sin errores de consola. La raíz sigue mostrando el login provisional.

Comandos: `npm test` (18 pruebas unitarias) · `npm run test:contracts` (10 pruebas) · `npm run gen:poc` (regenera los PDF ficticios).
Nota: el PDF "escaneado" se genera con una captura de Chromium; en otra máquina la imagen podría variar. El archivo versionado y su hash del manifiesto son la referencia.

### Etapa 2 (2026-12-15, Claude Code) — interfaz y expediente
| Prueba | Resultado | Evidencia |
|---|---|---|
| Pruebas unitarias del dominio (`tests/unit/expediente.test.js`) | ✅ 10/10 (28/28 en total) | Plantillas por mercado, resumen y preparación, diagnóstico (inconsistencia bloquea; nunca "autorizado"), acciones prioritarias, documentos pendientes, ID público, expediente nuevo sin datos inventados, validación de empresa, demo escenario A bloqueado |
| E2E Chromium (servidor local): carga sin login | ✅ | Título "Pasaporte Exportador IA"; sin campo de contraseña |
| Panel ejecutivo | ✅ | 6 KPI; 2 expedientes (1 bloqueado); 4 inconsistencias; 12 documentos pendientes; exposición "No calculada"; 0 evidencias blockchain |
| Pasaporte técnico `PEI-2026-SV-0001` | ✅ | Estado "Bloqueado por inconsistencias críticas"; 7 requisitos con etiqueta de origen; 13 eventos de trazabilidad |
| Formulario de otra empresa | ✅ | Envío vacío muestra 3 errores; empresa nueva queda activa y el modo cambia a "Ingresado por el usuario" |
| Crear expediente | ✅ | `PEI-2026-AF-0001`, "Pendiente de verificaciones", lote "No disponible" |
| Persistencia, exportar, restablecer | ✅ | Expediente se conserva tras recargar; descarga JSON; restablecer vuelve a Selva Viva |
| Responsive 375 px | ✅ | Sin desborde en las 5 rutas; menú lateral se abre con el botón |
| Errores de consola | ✅ | Ninguno |

Defecto encontrado y corregido durante la prueba: DEF-03 (abajo).

**Verificación en GitHub Pages (PR #4 fusionado, `main` @ `6a05bb0`):** "Pruebas" y "pages build and deployment" en `success`; título "Pasaporte Exportador IA" sin login; misma prueba E2E completa en Chromium contra https://angelapalma2303.github.io/nexathon/ con todos los resultados idénticos a los locales, 5 rutas sin desborde a 375 px y sin errores de consola; `/poc/` sigue en HTTP 200.

### Etapa 3 (2026-12-15, Claude Code) — inteligencia comercial y regulación
| Prueba | Resultado | Evidencia |
|---|---|---|
| Pruebas unitarias M2/M4 (`tests/unit/clasificacion-mercados.test.js`) | ✅ 10/10 (38/38 en total) | Camu camu congelado → 0811.90.92.00; todas las sugerencias existen en el Arancel verificado; aguaje → "Los demás" con advertencia; pasteurizado → 2008.99.90.00; destino KR 0811909000 / UE 0811909590; detección fresco vs. congelado; CAGR y atractivo con datos reales; Novel Food → riesgo alto; la recomendación no compensa riesgo regulatorio |
| Verificación de datos contra fuente primaria | ✅ | Texto extraído con `pdftotext` del Arancel 2022 (págs. 32, 54) y del ALC Perú–Corea (págs. 19, 43; arts. 4.1–4.5); TARIC y catálogo Novel Food leídos con Chromium; Comtrade vía API |
| E2E M2 Mercados | ✅ | 2 gráficos; Corea recomendada (atractivo 79 vs. 67; Alemania con riesgo alto para uso convencional); al elegir "complementos alimenticios" Alemania pasa a "Por verificar" |
| E2E M3 Benchmarking | ✅ | Fila de Perú resaltada (Corea: puesto 4, 12,21 %, USD 22,3 M); FODA con fuentes; empresas "No disponible" |
| E2E M4 Clasificación | ✅ | Precarga el error del caso (0810.90.90.00) → alerta crítica; candidata 0811.90.92.00 → destino 0811909000; registrar en expediente → versión 2 y nueva entrada de historial |
| E2E M6 Requisitos y TLC | ✅ | Corea: 6 requisitos, 0 % rotulado como estimación; Alemania: 14,4 % general, 0 % preferencial, Novel Food |
| Responsive 375 px y consola | ✅ | 4 rutas nuevas sin desborde; sin errores de consola; regresión de etapa 2 OK |
| Verificación en GitHub Pages (PR #5, `main` @ `2aef75b`) | ✅ | "Pruebas" y "pages build and deployment" en `success`; mismos resultados E2E de la etapa 3 y de la regresión de la etapa 2 contra el sitio publicado |

### Etapa 4 (2026-12-15, Claude Code) — auditoría documental
| Prueba | Resultado | Evidencia |
|---|---|---|
| Pruebas unitarias (`tests/unit/auditoria.test.js`) | ✅ 8/8 (46/46 en total) | Normalización de pesos (`1 200,00 kg`, `1,200.00 kg`, `1,2 t`, lb), lotes, fechas y países; extracción con evidencia y sin inventar campos; escenario A detecta los 8 tipos de error sembrados; escenario B sin hallazgos; estados de requisitos distinguen documental vs. regulatorio; versiones con `prevSha256`; documento ilegible → advertencia |
| Generación reproducible de los PDF A/B | ✅ | Dos ejecuciones de `npm run gen:docs` producen huellas idénticas |
| E2E (Chromium, extracción real con pdf.js) escenario A | ✅ | Críticos 6 · Altos 2 · Medios 1 · Requisitos pendientes 2; hallazgos: prueba de origen ausente, lote, peso neto, peso bruto, producto fresco vs. congelado, subpartida incompatible (factura y packing), vigencia, análisis de plaguicidas |
| E2E escenario B y comparación | ✅ | 0 hallazgos; antes/después 6→0 críticos; 9 inconsistencias subsanadas; 3 requisitos regulatorios aún por verificar; versiones v1 "Reemplazada" y v2 "Vigente" |
| Pasaporte tras registrar A y B | ✅ | De "Bloqueado" a "Pendiente de verificaciones"; versión 3; 6 eventos de trazabilidad (incluye registro documental, auditoría, detección, versiones corregidas) |
| Modo demostrativo rotulado | ✅ | Aviso "IA no configurada…"; cada extracción rotulada "Modo demostrativo — extracción local por reglas (sin IA)" |
| Revisión de textos en 10 rutas | ✅ | Sin "null", "undefined" ni "NaN" (DEF-05 corregido) |
| Regresión etapas 2–3, 375 px y consola | ✅ | Sin cambios de comportamiento; sin desborde; sin errores |
| Verificación en GitHub Pages (PR #6, `main` @ `7c82edf`) | ✅ | "Pruebas" y "pages build and deployment" en `success`; mismos resultados E2E (A: 6/2/1/2; B: 0; 9 subsanadas) contra el sitio publicado; revisión de textos y regresión OK |

### Etapa 5 (2026-12-15, Claude Code) — blockchain, verificación, trazabilidad y QR
| Prueba | Resultado | Evidencia |
|---|---|---|
| Pruebas unitarias (`tests/unit/verificacion.test.js`) | ✅ 3/3 (49/49 en total) | 4 resultados de verificación; normalización de hashes; cadena de hashes local íntegra y detección de una entrada manipulada |
| E2E contra **cadena EVM local (Hardhat)** con el contrato compilado desplegado y una wallet de prueba EIP-1193 | ✅ | 9 evidencias (A v1 + B v2 + certificado de origen) registradas por versión y **confirmadas** (bloques 2–10); el contrato aceptó la cadena de versiones (`prevHash`) |
| Verificación con transacción | ✅ | Factura v2 → "Coincide con la versión vigente" (bloque 5, 6 confirmaciones); factura v1 → "Versión anterior (reemplazada)" (bloque 4); copia alterada → "No coincide" |
| Evento logístico y etiqueta pública en la red | ✅ | Evento 10 "Salida de origen" confirmado; etiqueta "Pulpa congelada de camu camu · Origen: Perú · Lote SV-CC-2026-014" |
| Vista pública desde "otro dispositivo" (contexto nuevo, 390 px, sin wallet ni datos locales) | ✅ | `localStorage` vacío; lee de la red 9 evidencias (5 vigentes) y 1 evento; alterada → no coincide; original v2 → coincide; sin desborde |
| Modo sin contrato (configuración publicada hoy) | ✅ | "Contrato aún no desplegado (PV-05)"; botones de testnet deshabilitados con motivo; verificación solo local rotulada; vista pública indica "Sin registro verificable en blockchain" y ofrece "Huellas publicadas en el repositorio (respaldo; no es blockchain)" |
| Regresión etapas 2–4, revisión de textos, consola | ✅ | Sin errores |
| Verificación en GitHub Pages (PR #7, `main` @ `186bd5e`) | ✅ | "Pruebas" y "pages build and deployment" en `success`; modo sin contrato, vista pública con respaldo, etapas 2 y 4 y revisión de textos OK; 5/5 RPC responden desde Pages. La regresión de la etapa 3 detectó DEF-09 |

Defectos encontrados y corregidos: DEF-06, DEF-07, DEF-08 (abajo).
**Pendiente con la red pública:** PV-05/PV-06 (despliegue y registro en Sepolia por un integrante) y PV-07 (QR con celular real).

### Etapa 6 (2026-12-15, Claude Code) — simulador financiero
| Prueba | Resultado | Evidencia |
|---|---|---|
| Pruebas unitarias (`tests/unit/finanzas.test.js`) | ✅ 8/8 (57/57 en total) | Caso calculado a mano (FCA: costo 2 400, utilidad 2 600, margen 52 %, valor en aduana 9 000, PE 134 kg); sin duplicidad en 6 Incoterms; arancel del importador salvo DDP; pérdida de preferencia y retención; reparto 50/50; exposiciones y retorno potencial; flujo con adelanto y retraso; sensibilidad |
| E2E con supuestos por defecto | ✅ | Planificada: ingresos USD 6 600, costo 4 678, utilidad 1 922 (29,12 %), PE 485 kg. Con errores: arancel 30 % = USD 3 509 sobre CIF 11 698; retención USD 7 721 > valor USD 6 600 → alerta (como el caso oficial). Exposición evitable potencial USD 11 231 |
| Edición y opciones | ✅ | Precio 7 → utilidad 3 668 y etiqueta "Ingresado por el usuario"; DDP → arancel lo asume el exportador; PEN con tipo de cambio simulado |
| Integración | ✅ | Diagnóstico guardado → KPI "Exposición económica" del panel y sección del pasaporte |
| Regresión, 375 px, consola | ✅ | Sin desborde ni errores |
| Verificación en GitHub Pages (PR #9, `main` @ `8129e7a`) | ✅ | "Pruebas" y "pages build and deployment" en `success`; mismos resultados del simulador y regresión de etapas 2–5 contra el sitio publicado |

## 2. Pruebas de viabilidad (etapa 1) — plan

| ID | Objetivo | Procedimiento | Criterio de éxito | Requiere humano |
|---|---|---|---|---|
| PV-01 | Pages sirve módulos ES y JSON | Publicar página de prueba con `.nojekyll`, `import` de un módulo y `fetch` de un JSON | Carga sin errores en Chrome escritorio y celular | No |
| PV-02 | Lectura de PDF | pdf.js sobre un PDF ficticio digital y uno escaneado | Texto extraído = texto esperado; escaneado → advertencia | No |
| PV-03 | Hash real | SHA-256 en navegador vs. `sha256sum` | Hashes idénticos; 1 byte cambiado → hash distinto | No |
| PV-04 | IA vía intermediario | Worker desplegado; extracción de factura ficticia | JSON válido según esquema; CORS rechaza otro origen; la clave no aparece en el navegador (pestaña Red) | Sí: cuenta, clave como secreto, tope de gasto |
| PV-05 | Testnet y contrato | Obtener fondos; desplegar `EvidenceRegistry` con Remix; verificar código | Dirección del contrato y verificación visibles en el explorador | Sí: wallet y *faucet* |
| PV-06 | Registro y consulta | Registrar hash; leerlo desde la página sin wallet | Tx confirmada; `findByHash` devuelve el registro | Sí: firma |
| PV-07 | QR en otro dispositivo | Escanear QR con celular en datos móviles; verificar PDF original y alterado | Coincide / no coincide | Sí: celular |
| PV-08 | Modo demostrativo | Desactivar red / Worker | App funciona con respaldos rotulados | No |
| PV-09 | RPC públicos | Llamadas desde Pages a 2+ RPC | Respuesta y conmutación ante fallo | No |

## 3. Pruebas de aceptación (por etapa) — No ejecutadas
Se ejecutarán contra los 23 criterios de `ROADMAP.md` §3. Tipos previstos:
- **Unitarias** (`node --test`): motor de reglas, normalización de unidades, simulador financiero, puntaje de mercados, utilidades de hash.
- **Contrato** (solc-js/Hardhat): solo registradores escriben; no hay sobrescritura; vistas devuelven versiones en orden.
- **Extremo a extremo** (Playwright en el entorno del agente): flujo de demo completo en escritorio y 375 px.
- **Seguridad**: búsqueda de secretos; CORS del Worker; intento de escritura desde dirección no autorizada (debe fallar); vista pública sin funciones de escritura.
- **Manual**: verificación QR desde celular; ensayo de demo cronometrado.

### Casos de auditoría documental (escenario A, a sembrar en los PDF ficticios)
| Caso | Esperado |
|---|---|
| Subpartida de fruta fresca en factura vs. producto congelado | Hallazgo crítico de clasificación |
| Peso neto distinto entre factura y packing list | Hallazgo de peso con ambos valores y fragmentos |
| Lote distinto entre packing list y certificado | Hallazgo de lote |
| Prueba de origen ausente para Corea | Requisito pendiente y riesgo de pérdida de preferencia |
| Evidencia de LMR insuficiente para UE | Requisito "requiere verificación especializada" |
| Escenario B | Sin inconsistencias documentales; requisitos pendientes listados aparte |

## 4. Defectos conocidos
| ID | Descripción | Estado |
|---|---|---|
| DEF-01 | RPC `1rpc.io/sepolia` exige plan de pago por límite de uso | Resuelto: retirado de `js/core/networks.js` |
| DEF-02 | RPC `rpc.sepolia.org` no responde | Resuelto: retirado |
| DEF-03 | Al guardar otra empresa la vista no se redibujaba (misma URL) y el expediente se creaba para la empresa anterior | Resuelto: la vista Empresa se redibuja tras guardar |
| DEF-04 | Desborde horizontal de la barra superior a 375 px | Resuelto: la marca se abrevia en pantallas pequeñas |
| DEF-05 | Secciones opcionales nulas se mostraban como el texto "null" (append nativo del DOM) | Resuelto: el contenedor de vistas filtra nulos (`js/app.js`) |
| DEF-06 | La app principal no cargaba la librería QR (la vista fallaba) | Resuelto: `vendor/qrcode/qrcode.js` en `index.html` |
| DEF-07 | Renderizados asíncronos superpuestos duplicaban el contenido | Resuelto: cada renderizado usa su contenedor y solo se muestra el más reciente |
| DEF-08 | Dos clics rápidos generaban entradas locales con el mismo índice (cadena local no íntegra) | Resuelto: escrituras locales serializadas sobre la cadena actual (`registrarEvidenciaLocal`) |
| DEF-09 | El pasaporte mostraba dos bloques de beneficios arancelarios (verificado y el antiguo "No disponible") | Resuelto: si hay datos verificados del acuerdo, solo se muestran esos. (La prueba E2E se ajustó a la nueva navegación, que mantiene la vista anterior hasta que la nueva está lista) |

## 5. Limitaciones del entorno de los agentes
- La API `repos/.../pages` no es accesible desde la sesión de Claude Code; el modo de despliegue se infiere del flujo "pages build and deployment".
- Los agentes no tienen ni deben tener claves de IA ni de wallets: las pruebas PV-04 a PV-07 requieren acciones humanas.
