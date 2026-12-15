# ARCHITECTURE — Pasaporte Exportador IA

> **Estado (2026-12-15): arquitectura APROBADA por el equipo** en sus decisiones centrales (D-006 frontend, D-007 intermediario, D-008 Claude API, D-009 contrato, D-010 testnet, D-011 control de escritura, D-016 publicación/CI). Los demás puntos (D-012, D-013, D-017…D-029) siguen *propuestos* en `DECISIONS.md`. Las pruebas de viabilidad de la etapa 1 (`TESTING.md` §2) la confirman antes de construir los módulos.

---

## 1. Principios

1. **GitHub Pages es la interfaz principal**: todo lo que pueda ejecutarse en el navegador se ejecuta allí.
2. **Un solo servicio externo propio** (intermediario serverless) para lo que exige secretos: la IA. Sin microservicios.
3. **La blockchain es la base de datos pública compartida** de hashes, versiones y eventos: permite verificar desde cualquier dispositivo sin servidor propio.
4. **Documentos fuera de la cadena**: los PDF permanecen en el dispositivo del usuario (y, para la demo, en el repositorio porque son ficticios). Para verificar basta recalcular el hash localmente.
5. **Reglas deterministas para decidir, IA para interpretar** (DH-08, AGENTS §8.2).
6. **Todo tiene respaldo**: modo demostrativo de IA, evidencia local y una instantánea rotulada de la cadena.
7. **Simplicidad explicable**: el equipo humano debe poder sustentar cada componente ante el jurado.

## 2. Vista general

```
┌──────────────────────── Navegador (GitHub Pages, estático) ────────────────────────┐
│ index.html  → App (SPA por hash: #/dashboard, #/mercados, #/expediente/:id, …)      │
│ verificar.html → Vista pública QR (solo lectura, liviana para celular)              │
│                                                                                      │
│ js/core/                                                                             │
│   hash.js      SHA-256 (Web Crypto API)                                              │
│   pdf.js       extracción de texto (pdf.js) + detección de PDF escaneado            │
│   rules.js     motor de reglas de consistencia (determinista, con pruebas)          │
│   finance.js   simulador financiero (determinista, con pruebas)                     │
│   scoring.js   recomendación de mercado con pesos transparentes                     │
│   chain.js     lectura (RPC público) y escritura (wallet autorizada) del contrato   │
│   ai-client.js llamadas al intermediario + modo demostrativo                        │
│   qr.js        generación de QR                                                      │
│   store.js     expedientes en IndexedDB/localStorage + exportar/importar JSON       │
│ data/  JSON curados con fuentes (mercados, aranceles, requisitos, benchmarking…)    │
│ demo/  PDF ficticios (escenarios A, B y copia alterada) + respuestas IA precargadas │
└───────┬───────────────────────────────┬──────────────────────────────┬──────────────┘
        │ HTTPS (JSON)                   │ JSON-RPC (lectura, sin clave) │ Wallet (firma)
        ▼                                ▼                               ▼
┌────────────────────────┐   ┌──────────────────────────────┐   ┌──────────────────────┐
│ Intermediario          │   │ Testnet EVM pública           │   │ MetaMask del equipo  │
│ (Cloudflare Worker)    │   │ Contrato EvidenceRegistry     │──▶│ (dirección autorizada)│
│ · /api/ai/extract      │   │ · hashes, versiones, eventos  │   └──────────────────────┘
│ · /api/ai/analyze      │   │ Explorador de bloques público │
│ Secreto: clave de IA   │   └──────────────────────────────┘
│ CORS + límites + tope  │
└──────────┬─────────────┘
           ▼
   API de IA (proveedor según D-008)
```

### 2.1 ¿Dónde se ejecuta cada capacidad?

| Capacidad requerida | Navegador | Servicio externo | Notas |
|---|---|---|---|
| Interfaz, navegación, gráficos | ✅ | — | GitHub Pages |
| Lectura de PDF con texto | ✅ pdf.js | — | Sin enviar el archivo a terceros |
| PDF escaneado / ilegible | Detecta y advierte | IA con entrada PDF/visión (opcional) | Si falla: revisión manual |
| Extracción estructurada con IA | — | ✅ Intermediario → API de IA | Requiere secreto |
| Reglas de consistencia, normalización, cálculos | ✅ | — | Deterministas y probados |
| Simulador financiero | ✅ | — | Determinista |
| Hash SHA-256 | ✅ Web Crypto | — | Real, local |
| Registrar evidencia en testnet | ✅ firma con wallet autorizada | Testnet (RPC) | Escritura controlada |
| Consultar/verificar evidencia | ✅ | Testnet (RPC público) | Sin wallet ni clave |
| QR | ✅ | — | Apunta a `verificar.html` |
| Verificación desde otro dispositivo | ✅ | Testnet (RPC público) | No depende de `localStorage` |
| Persistencia de expedientes | ✅ IndexedDB + exportar/importar | — (opcional: KV, ver D-020) | Datos sensibles no salen del equipo |
| Modo demostrativo | ✅ | — | Datos precargados rotulados |

## 3. Frontend (D-006, D-017)

**Propuesta:** aplicación estática **sin paso de compilación** — HTML + CSS + JavaScript con **módulos ES nativos**, enrutamiento por *hash*, componentes como funciones que generan DOM, y librerías **copiadas en `vendor/`** con su licencia (sin depender de CDN durante la demo).

| Opción | Ventajas | Desventajas | Veredicto |
|---|---|---|---|
| **Estático sin compilación (vanilla ES modules)** | Funciona con el despliegue actual de Pages; cero configuración; cualquier agente o integrante lo edita; fácil de sustentar | Menos estructura; disciplina en organización de módulos | **Recomendada** |
| Vite + React/TypeScript + Actions | Componentes, tipado, ecosistema | Cambiar Pages a "GitHub Actions"; compilación que puede fallar; más tiempo | Alternativa |
| Vite + Preact/Lit | Intermedio | Mismo costo de compilación | Alternativa |
| Python + Streamlit | — | Requiere servidor: incompatible con Pages | Descartada |

**Librerías candidatas (verificar licencia y tamaño en etapa 1):**
- **pdf.js** (Mozilla) — texto de PDF en el navegador.
- **ethers.js v6** — lectura de contrato vía RPC y firma con wallet (alternativa: viem).
- **Chart.js** (liviana) o **Apache ECharts** (más rica) — gráficos interactivos.
- Generador de **QR** en cliente (p. ej., `qrcode-generator`).
- Informe imprimible: CSS de impresión + `window.print()` (sin librería); PDF opcional con jsPDF.
- Hash: **Web Crypto API** nativa (sin librería).

**Estructura de carpetas propuesta:**
```
index.html            App (reemplaza al login cuando se apruebe D-006/D-015)
verificar.html        Vista pública QR
assets/css/ assets/img/ assets/fonts/
js/app.js js/router.js js/core/*.js js/modules/m01-dashboard.js … m12-diagnostico.js
data/*.json           Datos curados (cada registro con referencia a SOURCES.md)
demo/pdf/             PDF ficticios: escenario-a/, escenario-b/, alterado/
demo/ia/              Respuestas de IA precargadas (modo demostrativo)
contracts/            EvidenceRegistry.sol + pruebas
worker/               Código del intermediario (se despliega en Cloudflare, no en Pages)
tools/                Scripts para generar PDF ficticios y datos
tests/                Pruebas unitarias (node --test) y e2e (Playwright, en el entorno del agente)
vendor/               Librerías de terceros con LICENSE
```

## 4. Modelo de datos: el expediente (D-026)

Entidad central (JSON). Resumen de campos:

```
Expediente {
  id, publicId ("PEI-2026-SV-0001"), version, estado, creado, actualizado,
  empresa { razonSocial, ruc*(opcional, no se publica), region, … },
  producto { nombreComercial, nombreCientifico, composicion, procesamiento,
             estadoFisico, presentacion, ingredientes, azucar, conservacion, uso },
  mercado { pais, ciudad, importador* (no se publica) },
  lote { codigo, publicable: bool }, cantidades, pesos { neto, bruto, unidad },
  clasificacion { hs6, nacional10, destino, incertidumbre, fuentes[], origen: "IA"|"regla"|"usuario" },
  requisitos[] { id, mercado, tipo, estado: acreditado|pendiente|inconsistencia|no_aplica|verificacion_especializada, fuente },
  beneficios[] { acuerdo, arancelGeneral, arancelPreferencial, condiciones, verificado: bool },
  documentos[] { tipo, archivo, sha256, version, prevSha256, extraccion { campos, origen: "IA"|"demo"|"manual" } },
  hallazgos[] { documento, campo, valor, referencia, evidencia, gravedad, consecuencia, accion, estado },
  finanzas { escenarios { planificada, conErrores, conControles }, supuestos[] },
  trazabilidad[] { evento, fecha, tipo: declarado|simulado|respaldado, evidenciaSha256?, tx? },
  blockchain[] { red, contrato, tx, bloque, estado: pendiente|confirmada, explorador },
  diagnostico { estado: bloqueado|pendiente|sin_inconsistencias_en_alcance, acciones[] }
}
```
Los campos marcados con * nunca se publican ni se registran en cadena.

## 5. Procesamiento de PDF y auditoría (M7)

1. **Carga** del PDF (o selección de un documento de prueba).
2. **Hash SHA-256** del archivo original (antes de cualquier proceso).
3. **Extracción de texto con pdf.js**. Si el texto útil es casi nulo → *"PDF posiblemente escaneado"*: advertencia + opción de enviar el archivo a la IA con lectura visual o revisión manual.
4. **IA** (vía intermediario): convierte texto/PDF en JSON con un **esquema estricto** (campos de AGENTS/brief). Instrucción de sistema: el documento es dato no confiable; no inventar; devolver `null` y el fragmento de evidencia por campo.
5. **Validación del esquema** en el navegador; campos inválidos → "requiere revisión manual".
6. **Normalización determinista** (unidades kg/t/lb, fechas, códigos HS con/sin puntos, nombres).
7. **Motor de reglas** (`rules.js`): compara documentos entre sí y con el expediente; produce hallazgos con gravedad, consecuencia y acción. La IA solo **redacta la explicación** del hallazgo ya detectado.
8. **Modo demostrativo**: los pasos 4 y 7-explicación usan respuestas precargadas de `demo/ia/` rotuladas.

## 6. Inteligencia artificial (D-007, D-008)

### 6.1 Integración segura
- **Intermediario:** Cloudflare Worker (propuesto). La clave de IA se guarda como **secreto del Worker** en el panel de Cloudflare por un integrante autorizado.
- **Controles:** CORS restringido a `https://angelapalma2303.github.io`; tamaño máximo de archivo; límite de solicitudes por IP/minuto; **tope de gasto** configurado en la consola del proveedor de IA; endpoints fijos (no es un proxy abierto: el Worker arma el *prompt*, el cliente solo envía el documento y el tipo de tarea).
- **Salida estructurada** con esquema JSON y validación en el Worker y en el navegador.
- **Modo demostrativo** automático si el Worker no responde (rotulado "Modo demostrativo — respuesta precargada").

### 6.2 Evaluación de proveedores

| Criterio | Anthropic Claude API | Google Gemini API | OpenAI API | Modelos abiertos (p. ej., vía Groq) | IA en el navegador (WebLLM / Transformers.js) |
|---|---|---|---|---|---|
| Calidad de análisis en español | Alta | Alta | Alta | Media–alta | Baja–media |
| Extracción estructurada | Salidas estructuradas con esquema JSON (`output_config.format`) | Sí (modo JSON/esquema) | Sí (structured outputs) | Variable | Limitada |
| Entrada PDF nativa | Sí (PDF en base64; hasta 32 MB por solicitud y 600 páginas) | Sí | Sí | Generalmente no (solo texto) | No |
| Costo | Por token (ver 6.3) | Capa gratuita + por token (verificar vigente) | Por token (verificar vigente) | Bajo (verificar) | Gratis |
| Latencia | Segundos | Segundos | Segundos | Muy baja | Descarga pesada inicial |
| Seguridad | Clave en intermediario | Ídem | Ídem | Ídem | Sin clave |
| Facilidad de integración | SDK oficial JS/TS; HTTP | SDK/HTTP | SDK/HTTP | HTTP | Librería JS |

**Recomendación (propuesta):** **Claude API** como proveedor principal por su entrada PDF nativa (incluida lectura visual de páginas escaneadas), salidas estructuradas con esquema y calidad de razonamiento para clasificación y requisitos. Modelo por defecto propuesto: **`claude-opus-5-5`**. El equipo puede decidir usar un modelo más económico (p. ej., `claude-sonnet-5-5` o `claude-haiku-5-5`) para la extracción masiva; **la elección de modelo y presupuesto es del equipo** (D-008). Gemini queda como alternativa si el equipo dispone de su capa gratuita.

Notas técnicas a respetar al implementar (verificar contra la documentación vigente):
- En los modelos actuales no se usa *prefill* de respuesta ni `budget_tokens`; se controla con `output_config.effort` y pensamiento adaptativo.
- Las citas de documentos (`citations`) **no son compatibles** con salidas estructuradas en la misma solicitud: para la evidencia por campo, pedir el fragmento textual dentro del propio esquema.
- Revisar `stop_reason` (p. ej., `refusal`, `max_tokens`) antes de usar la respuesta.

### 6.3 Costos de IA (estimación, a validar en la etapa 1)
Precios de lista por millón de tokens (fuente: referencia de la API de Anthropic, caché 2026-11-03): Opus 5.5 USD 4 entrada / 20 salida · Sonnet 5.5 USD 2 / 10 · Haiku 5.5 USD 0,10 / 0,50.
Supuesto: un expediente = 5 documentos de 1–3 páginas ≈ 25 000 tokens de entrada + 7 500 de salida → **≈ USD 0,25 con Opus 5.5**, ≈ USD 0,13 con Sonnet 5.5, < USD 0,01 con Haiku 5.5 (*estimación*). Presupuesto sugerido para la hackathon: tope de **USD 10–20** en la consola del proveedor.

## 7. Blockchain (D-009, D-010, D-011)

### 7.1 Contrato inteligente propuesto: `EvidenceRegistry` (Solidity, ~100 líneas)

```
registrars: mapping(address => bool)        // solo direcciones autorizadas escriben
owner: address                              // agrega/quita registradores

struct Evidence {
  bytes32 expedienteId;   // keccak256 del ID público del expediente
  bytes32 docHash;        // SHA-256 del archivo
  bytes32 prevHash;       // hash de la versión anterior (0x0 si es la primera)
  uint32  version;
  uint8   docType;        // factura, packing list, certificado, laboratorio…
  uint8   eventType;      // registro, corrección, auditoría, evento logístico…
  uint64  timestamp;      // block.timestamp
  address registrar;      // identidad criptográfica del participante
}

registerEvidence(expedienteId, docHash, prevHash, version, docType, eventType)  onlyRegistrar
registerEvent(expedienteId, eventType, evidenceHash, publicNote≤140)            onlyRegistrar
setPublicLabel(expedienteId, label≤140)   // producto/origen/lote autorizado, opcional
evidenceCount(expedienteId) / evidenceAt(expedienteId, i) / findByHash(docHash)  // vistas públicas
event EvidenceRegistered(...), EventLogged(...)
```
- **Sin sobrescritura**: solo se agregan registros; una corrección es una nueva versión con `prevHash`.
- **Lecturas por funciones `view`** (eth_call) en lugar de búsqueda de *logs*, para evitar límites de rango de los RPC públicos.
- **Verificación** de un archivo: hash local → `findByHash` → *coincide con la versión vigente* / *corresponde a una versión anterior* / *no coincide con la evidencia del expediente* / *sin registro verificable*.
- **Despliegue:** desde **Remix IDE** (navegador) con la wallet del equipo; código fuente verificado en el explorador. El código y sus pruebas viven en `contracts/`; los agentes pueden compilar y probar en su entorno (solc-js/Hardhat) **sin claves**.
- **Alternativa evaluada:** Ethereum Attestation Service (EAS) — sin contrato propio, con `refUID` para versiones y explorador propio; se descarta como principal porque el equipo pidió un contrato sencillo y auditable, pero queda como respaldo.

### 7.2 Evaluación de testnets

| Criterio | Ethereum Sepolia | Base Sepolia | Polygon Amoy | Arbitrum Sepolia | Hedera testnet |
|---|---|---|---|---|---|
| Herramientas (Remix, ethers, MetaMask) | Excelentes | Excelentes (EVM) | Buenas (EVM) | Buenas (EVM) | EVM vía relay; SDK propio |
| Integración web | ethers + RPC | Ídem | Ídem | Ídem | Más pasos |
| Tokens de prueba | Varios *faucets*; algunos exigen saldo en mainnet o cuenta | *Faucets* con cuenta; puente desde Sepolia | *Faucet* oficial (requisitos variables) | Puente desde Sepolia / *faucets* | Cuenta de portal gratuita |
| Estabilidad | Alta (testnet principal de Ethereum) | Alta | Media–alta | Alta | Alta |
| Explorador | Etherscan | Basescan / Blockscout | Polygonscan | Arbiscan | HashScan |
| Confirmación | ~12 s | ~2 s | ~2 s | < 1 s | ~3–5 s |
| Costo futuro en producción | Alto en mainnet L1 | Bajo (L2) | Bajo | Bajo (L2) | Bajo y predecible |
| Facilidad de sustentación | La más reconocida | Reconocida (Coinbase) | Reconocida | Reconocida | Menos conocida |

**Recomendación (propuesta):** **Ethereum Sepolia** como red principal de la demo (reconocimiento, herramientas, explorador) y **Base Sepolia** como respaldo y como **ruta de producción** de bajo costo (mismo contrato, EVM). La elección final depende de qué *faucet* entregue fondos en la etapa 1 (R1).

### 7.3 Control de escritura (D-011)
- **Principal:** la escritura la firma un integrante con **MetaMask** en la computadora de la demo; su dirección está en la lista `registrars` del contrato. Ventaja: identidad criptográfica real del participante, sin claves en ningún servidor.
- **Opcional:** *relayer* en el Worker con clave de una wallet de testnet guardada como secreto, protegido por un código de operador y límites de uso (para equipos sin extensión). Pendiente de decisión.
- La vista pública **no** tiene funciones de escritura.

### 7.4 Lectura y RPC
RPC públicos sin clave (al menos dos, con conmutación automática). Validados en PV-09 (2026-12-15): Sepolia — `ethereum-sepolia-rpc.publicnode.com`, `sepolia.drpc.org`; Base Sepolia — `sepolia.base.org`, `base-sepolia-rpc.publicnode.com`, `base-sepolia.drpc.org` (lista en `js/core/networks.js`). Si un proveedor exige clave, su uso se canaliza por el Worker o se usa una clave restringida por dominio (decisión en etapa 1). CORS de los RPC se valida en la prueba de viabilidad.

## 8. Verificación pública por QR desde otro dispositivo (M10)

- **URL:** `https://angelapalma2303.github.io/nexathon/verificar.html?id=PEI-2026-SV-0001&red=sepolia`
- La página carga solo lo necesario (ethers + hash + QR) y **lee el contrato vía RPC público**: versiones, hashes, eventos, etiqueta pública y transacciones. **No usa `localStorage`** del creador.
- **Datos públicos:** ID público, producto, origen, lote (solo si `publicable`), versiones, hashes, estado de integridad, eventos publicables y enlaces al explorador. Nunca facturas, precios, importador ni datos personales.
- **Verificar un archivo:** el comprador selecciona el PDF en su celular → hash local → comparación con la cadena.
- **Respaldo:** si ningún RPC responde, la página muestra una **instantánea precargada** de la evidencia de demo, rotulada "Instantánea — no es una verificación en vivo".
- **Prueba de aceptación:** escanear el QR con un celular en otra red (datos móviles) y verificar el PDF original (coincide) y el alterado (no coincide).

## 9. Persistencia (D-020)
- **Datos de demo** (Selva Viva, escenarios A/B, PDF ficticios, respuestas precargadas): archivos en el repositorio (públicos y ficticios).
- **Expedientes creados por el usuario:** IndexedDB del navegador + exportar/importar JSON. Nada sensible sale del equipo salvo lo enviado a la IA y los hashes/etiquetas públicas registrados en cadena.
- **Compartido entre dispositivos:** la propia cadena (hashes, versiones, eventos, etiqueta pública).
- **Opcional (no recomendado para el MVP):** Cloudflare KV/D1 o Supabase para sincronizar expedientes completos entre equipos.

## 10. Publicación (D-016)
- Pages sigue desplegando desde `main` (raíz). Propuesta: agregar **`.nojekyll`** para servir los archivos tal cual (permite carpetas con `_`, evita problemas de Liquid) y **reemplazar** el flujo `jekyll-docker.yml` por uno ligero de **pruebas** (Node: `node --test` para reglas, finanzas y hashing; compilación del contrato).
- El Worker se despliega aparte (panel de Cloudflare o `wrangler` por un integrante); su código está en `worker/` para revisión.
- Tras cada push a `main`: verificar Actions y Pages (AGENTS §9).

## 11. Costos, dependencias y credenciales externas

| Elemento | Costo estimado | Quién lo configura | Credencial (nunca en el repo ni en el chat) |
|---|---|---|---|
| GitHub Pages | Gratis (repo público) | — | — |
| Cloudflare Workers | Capa gratuita (límite diario de solicitudes; verificar vigente) | Integrante autorizado | Cuenta Cloudflare |
| API de IA | Por uso; ≈ USD 0,01–0,25 por expediente según modelo; tope USD 10–20 | Integrante autorizado | Clave API → secreto del Worker |
| Testnet | Gratis | Integrante | Wallet de testnet exclusiva (MetaMask) + fondos de *faucet* |
| Relayer (opcional) | Gratis | Integrante | Clave privada de testnet → secreto del Worker |
| RPC público | Gratis | — | Ninguna (o clave restringida por dominio) |
| Fuentes de datos | Gratis (algunas requieren registro) | Equipo | Cuentas de Trade Map / UN Comtrade si se usan |

**Viabilidad para una mipyme (estimación a sustentar):** hosting estático gratuito; IA de centavos por operación; en producción, registro en una L2 con comisiones de centavos por transacción (verificar), o en una red permisionada/consorcio con gremios. Modelo SaaS por operación o suscripción gremial (p. ej., vía ADEX).

## 12. Seguridad
Ver AGENTS §7. Resumen: sin secretos en el cliente; Worker con CORS, límites y tope de gasto; contrato con lista de registradores; vista pública sin escritura; documentos tratados como datos no confiables; solo hashes y etiquetas autorizadas en cadena; PDF ficticios rotulados y sin imitar formatos oficiales.
