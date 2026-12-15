# Intermediario de IA — Cloudflare Worker (D-007, D-008)

Servicio mínimo que protege la clave de la API de IA. GitHub Pages llama a este Worker; el Worker llama a la **Claude API** con salida estructurada. **No se publica en GitHub Pages** y **no contiene secretos**.

## Endpoints

| Método | Ruta | Uso |
|---|---|---|
| GET | `/api/health` | Estado: `iaConfigurada` (sí/no) y modelo. Nunca devuelve la clave |
| POST | `/api/ai/extract` | Extrae campos de un documento. Cuerpo: `{ docTypeHint, fileName, pdfBase64 }` o `{ docTypeHint, fileName, text }` |

Respuesta exitosa: `{ ok: true, origen: "Generado por IA", modelo, datos: { tipoDocumentoDetectado, campos: { <campo>: { valor, evidencia } }, referenciasDocumentales, advertencias }, uso }`.
Errores con `modoSugerido: "demostrativo"` o `"revision_manual"` para que la app cambie de modo y lo rotule.

## Controles de seguridad
- CORS restringido a `ALLOWED_ORIGINS` (por defecto `https://angelapalma2303.github.io`).
- Endpoints fijos: el navegador no envía instrucciones libres a la IA (no es un proxy abierto).
- Tamaño máximo: PDF 5 MB, texto 60 000 caracteres. Límite por IP: `RATE_LIMIT_PER_MIN` (por instancia; complementar con reglas de limitación de Cloudflare).
- El documento se trata como **dato no confiable** (instrucción de sistema contra *prompt injection*) y la salida se valida contra el esquema (`src/schema.js`).
- Los errores del proveedor no se reenvían en detalle.
- Configurar además un **tope de gasto** en la consola de Anthropic.

## Configuración (la realiza un integrante autorizado — nunca pegar claves en el chat ni en el repositorio)

| Variable | Tipo | Valor |
|---|---|---|
| `ANTHROPIC_API_KEY` | **Secreto** | Clave de la Claude API (Console de Anthropic) |
| `ALLOWED_ORIGINS` | Variable | `https://angelapalma2303.github.io` |
| `AI_MODEL` | Variable | `claude-opus-5-5` (D-008; el equipo puede elegir otro) |
| `AI_EFFORT` | Variable | `medium` |
| `RATE_LIMIT_PER_MIN` | Variable | `10` |

## Despliegue (forma pendiente de decisión: D-024)

El Worker usa el SDK oficial `@anthropic-ai/sdk`, por lo que necesita empaquetarse con `wrangler`. Opciones:

**A. GitHub Actions (sin instalar nada en las computadoras del equipo) — recomendada.**
1. Crear en Cloudflare un *API token* con permiso "Edit Cloudflare Workers" y obtener el *Account ID*.
2. Guardarlos en GitHub → *Settings → Secrets and variables → Actions* como `CLOUDFLARE_API_TOKEN` y `CLOUDFLARE_ACCOUNT_ID`.
3. Un agente agrega el flujo de despliegue manual (`workflow_dispatch`) una vez aprobada D-024.
4. En el panel de Cloudflare: *Workers → pasaporte-exportador-ia → Settings → Variables and Secrets* → agregar `ANTHROPIC_API_KEY` como **Secret**.

**B. Desde una computadora con Node.js.**
```bash
cd worker
npm install
npx wrangler login
npx wrangler secret put ANTHROPIC_API_KEY
npx wrangler deploy
```

Tras desplegar, comprobar `GET https://<worker>.workers.dev/api/health` y escribir la URL del Worker (no es secreta) en `data/config.json` → `iaWorkerUrl`. La sección Auditoría documental la detecta y usa la IA real; si no responde, vuelve al modo demostrativo rotulado (PV-04).

## Pruebas
`npm test` en la raíz ejecuta `tests/unit/worker.test.js` con un cliente simulado (sin red ni clave): CORS, validación, límites, negativas de la IA, esquema y no filtración de detalles.
