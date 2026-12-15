# DEMO — Guion de demostración y sustentación

> **Borrador (etapa 0).** Las funcionalidades aún no existen; este guion define qué debe estar listo. Se actualizará en la etapa 8 con URL, IDs, hashes y transacciones reales.

## 1. Datos de prueba necesarios (preparar antes del evento final)

| Elemento | Descripción | Etapa | Estado |
|---|---|---|---|
| Expediente `PEI-2026-SV-0001` | Selva Viva · pulpa congelada de camu camu · Corea del Sur (y comparación con Alemania) | 2 | Pendiente |
| PDF escenario A | `demo/pdf/escenario-a/`: factura, packing list, certificado fitosanitario (modelo ficticio) e informe de laboratorio; prueba de origen ausente; errores sembrados | 4 | ✅ Listo |
| PDF escenario B | `demo/pdf/escenario-b/`: documentos corregidos (v2), certificado de origen y análisis multirresiduo | 4 | ✅ Listo |
| PDF alterado | Copia de un documento registrado con un cambio mínimo (p. ej., 1 dígito del peso) | 4–5 | Pendiente |
| Evidencias en testnet | Versiones A y B registradas y **confirmadas** antes del pitch (sección Blockchain y QR) | 5, 8 | ⏳ Requiere PV-05 |
| QR impreso / en pantalla | `verificar.html?id=PEI-2026-SV-0001&red=sepolia` (generado en Blockchain y QR) | 5 | ✅ Listo (con contrato: lectura en vivo) |
| Modo demostrativo de extracción | Extracción local por reglas rotulada (sin IA) cuando el intermediario no está configurado | 4 | ✅ Listo |
| Escenarios financieros | Simulador financiero: planificada / con errores y retención / con controles (supuestos simulados rotulados) | 6 | ✅ Listo |

Todos los documentos llevan la marca "DOCUMENTO FICTICIO — DEMOSTRACIÓN".

## 2. Guion de 3 minutos (borrador)

| Tiempo | Paso (flujo oficial) | Pantalla | Mensaje clave |
|---|---|---|---|
| 0:00–0:20 | Problema | Dashboard Selva Viva | "Carga retenida, frío que superó el valor de la mercancía, arancel que pudo ser 0 %." |
| 0:20–0:45 | 1. Mercados y recomendación | M2 | Atractivo ≠ preparación ≠ admisibilidad; fuentes visibles |
| 0:45–1:05 | 2. Clasificación y requisitos | M4 + M6 | Fruta fresca → preparación congelada (candidata, no vinculante); checklist y TLC |
| 1:05–1:35 | 3–4. Auditoría con errores y riesgos | M7 | Auditoría documental → "Cargar escenario A" → "Auditar": 6 críticos (lote, peso, producto fresco, subpartida, vigencia) + origen ausente → registrar; luego escenario B → 0 hallazgos, antes/después |
| 1:35–1:55 | 5. Exposición económica | M11 | Simulador: utilidad USD 1 922 → −5 799 con errores; retención USD 7 721 > valor de la mercancía; exposición evitable potencial USD 11 231 (simulado) |
| 1:55–2:30 | 6–8. Blockchain: consulta, original y alterado | M8 | Blockchain y QR → "Factura v2": coincide (tx, bloque, explorador) → "Copia alterada": no coincide → "Factura v1": versión anterior |
| 2:30–2:45 | 9. QR desde otro dispositivo | Celular | Comprador verifica sin login ni wallet |
| 2:45–3:00 | 10. Diagnóstico subsanado + cierre | M12 | "Sin inconsistencias detectadas dentro del alcance evaluado" — no es una autorización oficial; viabilidad para mipymes |

## 3. Plan de contingencia

| Falla | Respuesta |
|---|---|
| Sin internet | Modo demostrativo (IA precargada, snapshot de cadena) rotulado; video corto de respaldo |
| Worker/IA lento o caído | Cambiar a modo demostrativo (rotulado) y explicarlo en una frase |
| RPC caído | Conmutación automática; si falla, snapshot rotulado + enlace al explorador desde el celular |
| Transacción en vivo sin confirmar | Mostrar estado "pendiente" real y continuar con la evidencia preconfirmada |
| MetaMask no disponible | Usar evidencia preconfirmada (no se requiere escribir en vivo) |
| Celular del jurado no abre el QR | Celular del equipo con datos móviles; URL corta visible |

## 4. Presentación de 5 diapositivas (estructura)
1. **El problema:** Selva Viva Agroexport, errores aduaneros, pérdida económica y falta de preparación (hechos oficiales del reto).
2. **Nuestra solución:** Pasaporte Exportador IA — inteligencia comercial, benchmarking y cumplimiento aduanero alrededor del expediente.
3. **Innovación tecnológica:** IA para interpretar, reglas para validar, blockchain para verificar evidencias.
4. **Demostración funcional:** operación realista, auditoría, simulación financiera y verificación blockchain.
5. **Impacto y viabilidad:** rentabilidad, reducción potencial de riesgos (estimada), costos de implementación y escalabilidad hacia otras mipymes.

## 5. Preguntas probables del jurado (borrador de respuestas)

| Pregunta | Respuesta base |
|---|---|
| ¿Para qué blockchain? | Para que comprador, agente y exportador comprueben, sin confiar en nosotros, que un documento no cambió desde que se registró y cuál es su versión vigente. |
| ¿Por qué no una base de datos? | Una base de datos la controla un operador que puede alterarla; aquí la evidencia es pública, con fecha del bloque e inmutable. Para datos de negocio sí usamos almacenamiento convencional. |
| ¿Garantiza que el documento es verdadero? | No. Garantiza integridad y momento del registro. La autenticidad depende del emisor (SENASA, cámara, laboratorio); por eso mostramos quién registró cada evidencia. |
| Seguridad | Sin claves en el navegador; intermediario con límites; solo direcciones autorizadas escriben; vista pública de solo lectura. |
| Privacidad | En cadena solo huellas y etiquetas autorizadas; documentos y precios no salen del equipo de la empresa. |
| Precisión de la IA | La IA extrae e interpreta; las reglas deciden; las salidas se validan contra esquemas; lo ausente se marca "No disponible"; la clasificación es preliminar. |
| Fuentes regulatorias | Cada dato muestra fuente, enlace, periodo y fecha de consulta (`SOURCES.md`). |
| Costo | Hosting gratuito; IA de centavos por expediente (estimado); testnet gratis; en producción, L2 de bajo costo (por validar). |
| Modelo de negocio | Suscripción o pago por operación; canal gremial (p. ej., asociaciones de exportadores). Hipótesis por validar. |
| Escalabilidad | Nuevos mercados y productos son datos y reglas adicionales; el contrato y el flujo no cambian. |
| Limitaciones | Prototipo; datos regulatorios requieren validación especializada; no reemplaza a SUNAT/SENASA/DIGESA ni a un agente de aduanas; logística declarada, sin IoT. |
