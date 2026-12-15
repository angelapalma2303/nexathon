# Pasaporte Exportador IA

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
| 1 — Validación técnica temprana | ⏳ En espera de aprobación de la arquitectura |
| 2–8 | Por iniciar |

Actualmente la URL publicada muestra un **login provisional** que solo sirve para verificar la publicación; no es parte del producto. Por decisión del equipo la demo **no tendrá inicio de sesión** y el login se reemplazará al aprobarse la arquitectura.

## Instrucciones de ejecución

- **Usuarios y jurado:** abrir https://angelapalma2303.github.io/nexathon/ en cualquier navegador. No requiere instalación ni cuenta.
- **Desarrollo:** abrir `index.html` o servir la carpeta con cualquier servidor estático. Las instrucciones para agentes están en [`AGENTS.md`](AGENTS.md).

## Tecnologías

| Componente | Estado |
|---|---|
| GitHub (repositorio) y GitHub Pages (publicación) | Aprobado |
| Frontend estático sin compilación, pdf.js, ethers.js, Web Crypto, QR | Propuesto |
| Intermediario serverless (Cloudflare Worker) para IA | Propuesto |
| IA por API real (proveedor propuesto: Claude API) + modo demostrativo | API real aprobada; proveedor propuesto |
| Contrato `EvidenceRegistry` en testnet EVM (Sepolia / Base Sepolia) + respaldo local | Testnet real aprobada; red y contrato propuestos |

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
