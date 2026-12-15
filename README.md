# Sello Perú

**Calidad de nuestra tierra** · Pasaporte digital inteligente para exportadores.

Marca del prototipo, no certificación oficial del Estado.

Proyecto del equipo para la **Hackathon NEXATON ADEX 2026 — Reto 3: Aduanas y Mercados** (*"Pasaporte técnico: dominando el acceso a mercados"*).

🔗 **Aplicación publicada:** https://angelapalma2303.github.io/nexathon/

## Descripción

Plataforma web para mipymes exportadoras peruanas que integra **inteligencia comercial**, **benchmarking**, **IA aplicada al comercio exterior**, **clasificación arancelaria**, **cumplimiento regulatorio y TLC**, **auditoría documental**, **trazabilidad blockchain**, **simulación financiera** y **verificación pública de evidencias por QR**, alrededor de un **expediente de exportación** único.

Responde siete preguntas: ¿dónde exportar?, ¿cómo competir?, ¿qué requisitos cumplir?, ¿qué beneficios aprovechar?, ¿hay inconsistencias en los documentos?, ¿cómo verificar que las evidencias no se alteraron?, ¿cuánto dinero se puede perder sin validar la operación?

## Contexto empresarial (caso oficial del reto, empresa ficticia)

**Selva Viva Agroexport S.R.L.** (Tarapoto, San Martín) exporta pulpa congelada de **camu camu** y **aguaje** hacia **Corea del Sur (Seúl)** y **Alemania (Hamburgo)**. En su primer envío aéreo de prueba clasificó el producto como fruta fresca en lugar de preparación congelada, desconocía los LMR de la UE y no tramitó a tiempo el certificado de origen del TLC Perú–Corea. La carga quedó retenida por inconsistencias entre factura, packing list y certificado fitosanitario; el almacenaje en frío superó el valor de la mercancía y el importador coreano pagó un arancel completo que pudo ser del 0 %. Detalle en [`PROJECT_BRIEF.md`](PROJECT_BRIEF.md).

## Funcionalidades (alcance aprobado)

1. Dashboard ejecutivo · 2. Inteligencia de mercados · 3. Benchmarking competitivo · 4. Clasificación arancelaria inteligente · 5. Pasaporte técnico digital · 6. Requisitos de acceso y TLC · 7. Auditoría documental con IA · 8. Web3 y blockchain real (testnet) · 9. Trazabilidad documental y logística · 10. Verificación pública por QR · 11. Simulador financiero · 12. Diagnóstico preembarque.

## Estado del desarrollo

| Etapa | Estado |
|---|---|
| 0 — Inicialización y continuidad | ✅ Completada (2026-12-15) |
| 1 — Validación técnica temprana | ⏳ En curso: arquitectura aprobada; página de pruebas `poc/`, contrato y intermediario de IA listos; faltan las pruebas con credenciales |
| 2 — Interfaz y expediente | ✅ Base completada: aplicación sin login, panel ejecutivo, pasaporte técnico, perfil de empresa y datos locales |
| 3 — Inteligencia comercial y regulación | ✅ Mercados (UN Comtrade 2019–2025), clasificación arancelaria por reglas, requisitos y TLC con fuentes oficiales, benchmarking por países; empresas de referencia pendientes |
| 4 — Auditoría documental | ✅ Carga de PDF, extracción (IA real cuando se configure el intermediario; modo demostrativo rotulado), motor de reglas, hallazgos con evidencia, versiones y comparación escenario A vs. B |
| 5 — Blockchain y QR | ✅ Registro y verificación contra el contrato (probado en cadena local), evidencia local rotulada, trazabilidad, QR y vista pública `verificar.html`; ⏳ falta desplegar el contrato en Sepolia (PV-05) |
| 6 — Simulador financiero | ✅ Tres escenarios, reparto por Incoterm, aranceles verificados, retención, flujo de caja, sensibilidad y Corea vs. Alemania |
| 7–8 | Por iniciar |

La URL publicada abre directamente la aplicación, **sin inicio de sesión** (DH-13), con el caso Selva Viva Agroexport precargado. Los módulos de mercados, auditoría, blockchain y finanzas se incorporan en las etapas 3–7.

## Instrucciones de ejecución

- **Usuarios y jurado:** abrir https://angelapalma2303.github.io/nexathon/ en cualquier navegador. No requiere instalación ni cuenta.
- **Validación técnica (etapa 1):** https://angelapalma2303.github.io/nexathon/poc/.
- **Desarrollo:** servir la carpeta con cualquier servidor estático (p. ej., `python3 -m http.server`). Pruebas: `npm ci && npm test && npm run test:contracts` (Node 22). Instrucciones para agentes en [`AGENTS.md`](AGENTS.md); despliegue del contrato en [`contracts/README.md`](contracts/README.md); intermediario de IA en [`worker/README.md`](worker/README.md).

## Tecnologías

| Componente | Estado |
|---|---|
| GitHub (repositorio) y GitHub Pages (publicación) | Aprobado |
| Frontend estático sin compilación (D-006) | Aprobado |
| pdf.js, ethers.js, Web Crypto, generador QR (D-017) | Propuesto; usados en las pruebas de viabilidad |
| Intermediario serverless (Cloudflare Worker) para IA (D-007) | Aprobado; código en `worker/` |
| IA por API real: Claude API (D-008) + modo demostrativo | Aprobado |
| Contrato `EvidenceRegistry` en Sepolia / Base Sepolia + respaldo local (D-009, D-010, D-011) | Aprobado; código y pruebas en `contracts/` |

Detalle en [`ARCHITECTURE.md`](ARCHITECTURE.md) y [`DECISIONS.md`](DECISIONS.md).

## Configuración externa (la realiza un integrante autorizado; nunca en el repositorio)

- Cuenta del proveedor de IA, con clave guardada como **secreto del intermediario** y tope de gasto.
- Cuenta de Cloudflare (u otro intermediario aprobado).
- Wallet de **testnet** exclusiva para la hackathon y fondos de prueba de un *faucet*.

Nunca se publican claves, frases semilla ni tokens en el repositorio ni en chats.

## Limitaciones

- No emite certificados oficiales ni garantiza autorización aduanera; la clasificación arancelaria es preliminar y requiere validación especializada.
- La blockchain verifica la integridad y el momento de registro de una evidencia, no la veracidad del contenido ni la identidad legal del emisor.
- Solo redes de prueba, sin dinero real ni tokens. Los eventos logísticos son declarados o de prueba (sin IoT).
- Los datos de la empresa y los documentos de prueba son **ficticios**.

## Documentación del proyecto

| Archivo | Contenido |
|---|---|
| [`AGENTS.md`](AGENTS.md) | Instrucciones compartidas para agentes (protocolo, seguridad, validación) |
| [`CLAUDE.md`](CLAUDE.md) | Importa `AGENTS.md` |
| [`PROGRESS.md`](PROGRESS.md) | Estado, tareas en curso y próxima tarea |
| [`DECISIONS.md`](DECISIONS.md) | Decisiones aprobadas y propuestas |
| [`ARCHITECTURE.md`](ARCHITECTURE.md) | Arquitectura propuesta y evaluación técnica |
| [`ROADMAP.md`](ROADMAP.md) | Etapas, criterios de aceptación y riesgos |
| [`PROJECT_BRIEF.md`](PROJECT_BRIEF.md) | Reto oficial y alcance aprobado |
| [`SOURCES.md`](SOURCES.md) | Registro de fuentes |
| [`TESTING.md`](TESTING.md) | Pruebas y resultados |
| [`DEMO.md`](DEMO.md) | Guion de demo, contingencias y preguntas del jurado |
