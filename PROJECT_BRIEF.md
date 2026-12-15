# PROJECT_BRIEF — Pasaporte Exportador IA

**Evento:** Hackathon NEXATON ADEX 2026 · **Reto 3: Aduanas y Mercados**
**Título oficial del reto:** *Pasaporte técnico: dominando el acceso a mercados.*
**Producto del equipo:** **Pasaporte Exportador IA** (nombre aprobado, DH-01).

> Este documento separa **(A) los hechos y requisitos oficiales de ADEX**, que no deben alterarse, de **(B) la propuesta y el alcance aprobados por nuestro equipo**, que no deben presentarse como exigencias oficiales.

---

## A. Información oficial del reto (no modificar)

### A.1 Datos del caso
| Campo | Valor oficial |
|---|---|
| Empresa exportadora del caso | **Selva Viva Agroexport S.R.L.** (ficticia; representa una problemática real del sector mipyme exportador peruano) |
| Ubicación y origen | Tarapoto, San Martín (Amazonía) |
| Producto agroindustrial | Pulpa congelada de **camu camu** y **aguaje** |
| Mercado de destino | **Corea del Sur (Seúl)** y **Alemania (Hamburgo)** |

### A.2 Contexto de la operación
Tras participar en una feria internacional, la empresa recibió muestras de interés de compradores en Seúl y Hamburgo.
Al intentar concretar el **primer envío aéreo de prueba**, el equipo administrativo clasificó erróneamente el producto bajo una **subpartida arancelaria de frutas frescas en lugar de preparaciones congeladas**.
Además, **desconocían los límites máximos de residuos de pesticidas (LMR) exigidos por la Unión Europea** y **no tramitaron a tiempo el Certificado de Origen bajo el TLC Perú–Corea**.

### A.3 Problema crítico
La carga quedó **retenida en aduanas de destino** por **inconsistencias entre la factura comercial, el packing list y el certificado fitosanitario**, generando **costos de almacenaje en frío que superaron el valor de la mercancía** y **obligando al importador coreano a pagar un arancel completo que pudo ser del 0 %**.

### A.4 Desafío tecnológico oficial
> Desarrollar una herramienta digital impulsada por IA que permita a una mipyme **validar el mejor mercado** para su producto, **sugerir la subpartida nacional**, **requisitos de acceso**, **identificación de beneficios arancelarios vigentes (TLCs)** y **verificación de documentos** (factura, packing list, certificado de origen, etc.).

### A.5 Criterios oficiales de evaluación
| Criterio | Peso |
|---|---|
| Comprensión y pertinencia | 20 % |
| Innovación y uso de IA | 25 % |
| Prototipo funcional | 25 % |
| Viabilidad e impacto | 15 % |
| Pitch y respuestas | 15 % |

Reglas: todo el código, diseño y prototipo se desarrolla durante el evento; se permite usar librerías, frameworks y APIs públicas; los integrantes humanos son responsables de comprender, validar y sustentar la propuesta; la IA actúa como asistente del equipo. Exposición total: **3 minutos**, incluida la demo en vivo.

---

## B. Propuesta y alcance aprobados por el equipo

### B.1 Propuesta de valor
Ayudar a las mipymes exportadoras a **identificar oportunidades**, **prevenir errores antes del embarque**, **proteger su rentabilidad** y **generar confianza** entre los participantes de una operación internacional, integrando inteligencia comercial, benchmarking, IA aplicada, clasificación arancelaria, cumplimiento regulatorio, TLC, auditoría documental, trazabilidad blockchain, simulación financiera y verificación pública de evidencias.

**Siete preguntas que responde:**
1. ¿Dónde conviene exportar?
2. ¿Cómo podemos competir?
3. ¿Qué requisitos debemos cumplir?
4. ¿Qué beneficios comerciales podemos aprovechar?
5. ¿Nuestros documentos contienen inconsistencias?
6. ¿Cómo verificamos que las evidencias no han sido alteradas?
7. ¿Cuánto dinero podemos perder si no validamos la operación?

**Principio de integración:** el **expediente de exportación** es la entidad central que conecta análisis comercial, requisitos, documentos, riesgos financieros y trazabilidad blockchain. No se construyen módulos aislados.

### B.2 Decisiones funcionales aprobadas (resumen; detalle en `DECISIONS.md`)
DH-01 nombre · DH-02 cualquier mipyme, Selva Viva como caso demo · DH-03 Corea y Alemania (ampliable) · DH-04 camu camu y aguaje (ampliable) · DH-05 estadísticas reales y simulaciones diferenciadas · DH-06 benchmarking con empresas reales y países · DH-07 carga funcional de PDF + documentos ficticios de prueba · DH-08 IA por API real + modo demostrativo · DH-09 blockchain real en testnet + respaldo local · DH-10 trazabilidad documental y logística básica · DH-11 registro de hashes, versiones y eventos · DH-12 verificación pública por QR · DH-13 sin login en la demo · DH-14 simulador financiero completo por operación · DH-15 estilo empresarial moderno con identidad amazónica.

### B.3 Alcance funcional aprobado (12 módulos)

| # | Módulo | Contenido esencial |
|---|---|---|
| M1 | Dashboard ejecutivo | Empresa, productos, mercados, oportunidades, preparación, riesgos críticos, documentos pendientes, inconsistencias, exposición económica, expedientes, evidencias blockchain, actividad reciente, acciones prioritarias. Selva Viva precargada; formulario simple para otra empresa sin crear cuenta |
| M2 | Inteligencia de mercados | Corea vs. Alemania: tamaño, valor/volumen de importaciones, evolución, crecimiento, participación de Perú, proveedores, valores unitarios, tendencias, intensidad competitiva, barreras, tratados, costos logísticos estimados, segmentos, rentabilidad potencial. Cada dato con fuente, enlace, periodo, unidad, categoría arancelaria, fecha de consulta y limitaciones. Recomendación explicable con criterios y ponderaciones transparentes en **3 dimensiones separadas**: atractivo comercial · capacidad y preparación empresarial · admisibilidad y cumplimiento regulatorio |
| M3 | Benchmarking competitivo | Internacional (países, participación, volúmenes, valores unitarios, crecimiento, posición de Perú) y empresarial (empresas reales: portafolio, mercados verificables, certificaciones comprobables, presentaciones, diferenciación, capacidades y brechas). FODA, segmentación (distribuidores, importadores, bebidas, alimentos funcionales, helados, industria) y recomendaciones por IA. Competidores directos ≠ referentes. "No disponible" cuando falte información |
| M4 | Clasificación arancelaria inteligente | Entrada: nombre comercial y científico, composición, procesamiento, estado físico, presentación, ingredientes, azúcar, conservación, uso. Sugerencia preliminar por IA + referencias oficiales. Distinguir HS 6 dígitos / subpartida nacional 10 dígitos / nomenclatura del importador. Detectar incompatibilidades y demostrar el error del caso (fruta fresca vs. preparación congelada). Justificación, fuentes, alternativas e incertidumbre. No vinculante |
| M5 | Pasaporte técnico digital | Expediente por operación: ID único, empresa, producto, destino, importador, lote, cantidades, pesos, conservación, clasificación, requisitos, documentación, evidencias sanitarias, beneficios arancelarios, auditoría, cumplimiento, diagnóstico financiero, versiones, referencias blockchain, QR. Se actualiza con nuevos documentos y validaciones. No es certificado oficial |
| M6 | Requisitos de acceso y TLC | Por mercado: admisibilidad, sanitarios, fitosanitarios, certificaciones, registro de establecimientos, etiquetado, conservación, LMR (por sustancia activa, producto, categoría, procesamiento y mercado — nunca un límite genérico), microbiológicos, reglas y pruebas de origen, arancel general y preferencial, condiciones. UE: posible condición de **nuevo alimento (Novel Food)**. Corea: TLC Perú–Corea y autoridades. Competencias de SUNAT, SENASA, DIGESA y autoridades extranjeras. No asumir certificado fitosanitario obligatorio para toda pulpa congelada. El 0 % del caso debe comprobarse (clasificación, origen, fecha, condiciones) antes de presentarlo como aplicable. Checklist con estados: *Cumplimiento acreditado · Pendiente · Inconsistencia · No aplicable · Requiere verificación especializada* |
| M7 | Auditoría documental con IA | Carga real de PDF + documentos ficticios de prueba. Factura, packing list, certificado fitosanitario o sanitario, prueba de origen, informes de laboratorio (transporte si aporta). Extraer y comparar: exportador, importador, producto, código, lote, peso neto/bruto, cantidades, unidades, origen, destino, fechas, vigencia, referencias. IA interpreta; reglas deterministas comparan. Por inconsistencia: documento, campo, valor encontrado, valor de referencia, evidencia/fragmento, gravedad, consecuencia, acción correctiva. PDF escaneado ilegible → advertencia / revisión manual. **Escenario A** (con errores) y **Escenario B** (subsanado, con historial). Distinguir inconsistencias subsanadas de requisitos aún pendientes |
| M8 | Web3 y blockchain real | SHA-256 de PDFs y evidencias; registro de ID de expediente, hash, versión, tipo de evento, referencia a versión anterior, fecha, identidad criptográfica del participante. Contrato inteligente sencillo y auditable en testnet. Historial de versiones sin sobrescritura. Verificación: coincide / versión anterior / no coincide / sin registro, consultando la red. Mostrar tx, red, contrato, bloque, confirmación y enlace al explorador. Respaldo local identificado |
| M9 | Trazabilidad documental y logística | Línea de tiempo de 13 eventos (creación → recepción por importador). Eventos manuales o de prueba; distinguir declarados, simulados y respaldados por evidencia. Sin IoT/GPS ficticio |
| M10 | Verificación pública por QR | URL pública sin login ni wallet, funcional desde otro dispositivo, sin depender del `localStorage` de quien la generó. Solo datos no confidenciales. Verificar un archivo contra la evidencia registrada. Lectura pública separada de la escritura |
| M11 | Simulador financiero | Ingresos y costos, condiciones comerciales y tributarias (Incoterm, moneda, tipo de cambio, aranceles, valor en aduana, reparto exportador/importador, pagos), riesgos (retención, frío, pérdida de preferencia, reprocesos, mermas, deterioro, extraordinarios, retraso de cobro), resultados (ingresos, costo total y unitario, utilidad, margen, equilibrio, capital de trabajo, flujo de caja, ahorro arancelario, exposición de cada parte, impacto de retención, ROI de la solución). 3 escenarios (planificada / con errores y retención / con controles), sensibilidad, Corea vs. Alemania. Sin duplicar gastos ni asignar todos los aranceles al exportador. No es un ERP |
| M12 | Diagnóstico preembarque | Consolida todos los módulos. Estados: *Bloqueado por inconsistencias críticas · Pendiente de verificaciones · Sin inconsistencias detectadas dentro del alcance evaluado*. Nunca "autorizado". Informe descargable o imprimible |

### B.4 IA real (DH-08)
Usos principales: extracción documental, interpretación de características del producto, explicación de clasificaciones, análisis de oportunidades, recomendaciones de benchmarking, explicación de inconsistencias, estrategias y acciones correctivas. Contexto basado en datos estructurados y fuentes verificables; validación de resultados antes de incorporarlos; documentos tratados como datos no confiables; claves fuera del repositorio vía intermediario con control de consumo; **modo demostrativo** sin llamadas externas, rotulado.

### B.5 Experiencia de usuario (DH-15)
Empresarial moderno con identidad amazónica (verdes amazónicos, verde oscuro, esmeralda, blanco, tierras, dorado moderado). Paleta exacta y tipografía definidas por accesibilidad y consistencia. Navegación lateral, dashboard, gráficos interactivos, comparativas, matrices de benchmarking, indicadores financieros, carga de documentos, inconsistencias, línea de tiempo, versiones, identificadores blockchain, QR, responsive, en español. Sin exceso de texto, animaciones innecesarias ni aspecto de plantilla genérica. Sin botones sin función. La página inicial abre directamente la demo, sin login.

### B.6 Demostración en vivo (operación ficticia de Selva Viva)
1. Comparación de mercados y recomendación. 2. Clasificación arancelaria y requisitos. 3. Auditoría de documentos con errores. 4. Riesgos de retención y pérdida de beneficios. 5. Exposición económica. 6. Registro o consulta de evidencia blockchain. 7. Verificación de documento original. 8. Detección de copia alterada. 9. Consulta de QR desde otro dispositivo. 10. Diagnóstico del expediente subsanado.
Evidencia **preconfirmada** en testnet antes del pitch; si se hace una transacción en vivo, mostrar su estado real. Guion detallado en `DEMO.md`.

### B.7 Presentación (5 diapositivas)
1. El problema · 2. Nuestra solución · 3. Innovación tecnológica (IA interpreta, reglas validan, blockchain verifica) · 4. Demostración funcional · 5. Impacto y viabilidad. Respuestas preparadas para el jurado en `DEMO.md`.

---

## C. Conocimiento de dominio inicial (hipótesis a verificar — no son datos validados)

> Sirve para orientar la investigación. Ningún punto se mostrará en la interfaz sin fuente registrada en `SOURCES.md`.
>
> **Verificado en la etapa 3 (ver `SOURCES.md` S-001…S-006):** camu camu congelado tiene subpartida nacional propia **0811.90.92.00** (Arancel 2022); el ALC Perú–Corea (vigente desde 2011-08-01) fija para 0811909000 una base de 30 % con desgravación categoría "5"; la UE aplica 14,40 % erga omnes y **0 %** a Perú desde 2013-03-01; el fruto de camu camu es "no novel" **solo en complementos alimenticios** en la UE; el aguaje no figura en el catálogo Novel Food.

- **Clasificación:** el error del caso es usar una subpartida de fruta fresca (capítulo 08, partida 08.10). Candidatas para la pulpa congelada: **0811.90** (frutas sin cocer o cocidas en agua o vapor, congeladas, incluso con azúcar) o, si la pulpa está cocida/pasteurizada o preparada de otro modo, partidas del **capítulo 20** (p. ej., 2008.99). La elección depende del proceso real → incertidumbre explícita. Subpartida nacional de 10 dígitos: Arancel de Aduanas vigente (SUNAT). Destino: HSK de Corea (10 dígitos); NC/TARIC de la UE (8/10 dígitos).
- **Acuerdos:** TLC Perú–Corea (vigente desde 2011) y Acuerdo Comercial Perú–UE (vigente desde 2013). Tasas preferenciales, reglas y pruebas de origen a confirmar por subpartida.
- **UE:** LMR — Reglamento (CE) 396/2005 y base de datos de plaguicidas de la UE; controles oficiales — Reglamento (UE) 2017/625; contaminantes — Reglamento (UE) 2023/915; **Novel Food** — Reglamento (UE) 2015/2283 y Catálogo de nuevos alimentos (riesgo potencialmente crítico para camu camu/aguaje según uso; verificar).
- **Corea:** MFDS (seguridad alimentaria de importados), sistema de lista positiva de plaguicidas (PLS), KCS (aduanas).
- **Perú:** SUNAT (aduanas), SENASA (sanidad agraria, productos de procesamiento primario), DIGESA (alimentos industrializados), VUCE, MINCETUR (acuerdos y origen). El tipo de certificado sanitario/fitosanitario depende del producto y del destino.
