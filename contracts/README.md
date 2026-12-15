# Contrato `EvidenceRegistry` — guía de despliegue en testnet (PV-05 / PV-06)

Contrato aprobado en D-009/D-011 para registrar **huellas SHA-256, versiones y eventos** de los expedientes en una **red de pruebas** (D-010: Ethereum Sepolia; respaldo Base Sepolia). Sin dinero real, sin tokens.

- Código: `EvidenceRegistry.sol` · ABI y bytecode: `build/EvidenceRegistry.json` (compilado con solc 0.8.28, optimizador 200, EVM `cancun`).
- Pruebas: `npm run test:contracts` (10 pruebas en cadena local).

## Reglas de seguridad (obligatorias)
- Usar una **wallet exclusiva para la hackathon**, solo con fondos de prueba.
- La **frase semilla y la clave privada no se escriben nunca** en el repositorio, chats, documentos, capturas ni mensajes a los agentes.
- La dirección del contrato, las direcciones de wallet y los hashes de transacción **son públicos** y sí se registran en `PROGRESS.md` y `js/core/networks.js`.

## Paso a paso (solo navegador; lo realiza un integrante)

1. **Wallet:** instalar la extensión MetaMask en el navegador de la computadora de demo, crear una cuenta nueva solo para la hackathon y activar la red **Sepolia** (redes de prueba).
2. **Fondos de prueba:** pedir ETH de Sepolia a un *faucet* (p. ej., el *faucet* de Google Cloud Web3 o el de Alchemy; algunos piden cuenta o un saldo mínimo en mainnet; verificar disponibilidad el día de la prueba). Si ninguno entrega fondos, repetir con **Base Sepolia** (D-010 lo permite sin nueva aprobación) y avisar al agente.
3. **Remix:** abrir https://remix.ethereum.org → crear `EvidenceRegistry.sol` y pegar el contenido de `contracts/EvidenceRegistry.sol`.
4. **Compilar:** pestaña *Solidity compiler* → versión **0.8.28** → *Advanced configurations*: **Enable optimization = 200**, **EVM version = cancun** → *Compile*.
5. **Desplegar:** pestaña *Deploy & run* → *Environment*: **Injected Provider – MetaMask** (confirmar red Sepolia) → contrato `EvidenceRegistry` → *Deploy* → confirmar en MetaMask.
6. **Registrar resultados (públicos):** dirección del contrato, hash de la transacción de despliegue y dirección del owner → en `PROGRESS.md` (o enviarlos al agente).
7. **Verificar el código** en https://sepolia.etherscan.io → dirección del contrato → *Contract → Verify and Publish* → *Solidity (Single file)*, compilador `v0.8.28`, licencia MIT, optimización **Yes / 200**, EVM `cancun` → pegar el código. (Alternativa: plugin *Contract Verification* de Remix.)
8. **Autorizar participantes (opcional):** desde Remix, `setRegistrar(<dirección>, true)` para otras wallets del equipo (p. ej., rol "laboratorio" o "agente de aduanas", D-025).
9. **Prueba PV-06:** en Remix, `registerEvidence` con:
   - `expedienteId` = `0x3c883a77498949f1992be8860268c3afa580d3a1fb2433e5250ec1b51ec5dbed` (= `keccak256("PEI-2026-SV-0001")`, ID público del expediente de demostración).
   - `docHash` = `0xbe6eb02cd08296a3c2a633f2bc52ad3012c08c3ce855bae5fe6e2ba99d5533dc` (SHA-256 de `demo/pdf/poc/factura-ficticia.pdf`, ver `data/poc-manifest.json`).
   - `prevHash` = `0x000…000` (32 bytes en cero), `version` = 1, `docType` = 1, `eventType` = 1.

10. **Conectar la app (sin agente):** editar `data/config.json` (valores públicos):
    ```json
    "red": "sepolia",
    "contratos": { "sepolia": "0x<dirección del contrato>" },
    "bloquesDespliegue": { "sepolia": <número de bloque del despliegue> }
    ```
    Tras publicar en `main`, la sección **Blockchain y QR** lee el contrato por RPC público y permite registrar con MetaMask (solo direcciones autorizadas); `verificar.html` (QR) muestra las evidencias desde cualquier celular.
11. **Antes del pitch:** registrar con anticipación las evidencias del escenario A y B (para que estén **confirmadas**) y publicar la etiqueta pública; probar el QR con datos móviles (PV-07).

Prueba local sin fondos (solo agentes): `npx hardhat node` y `node tools/deploy-local.mjs` despliegan el contrato en una cadena local; la prueba E2E usa la red `hardhat` de `js/core/networks.js` (no se usa en la demo pública).

## Tablas de códigos
| `docType` | Documento |
|---|---|
| 0 | Otro |
| 1 | Factura comercial |
| 2 | Packing list |
| 3 | Certificado fitosanitario o sanitario |
| 4 | Certificado / prueba de origen |
| 5 | Informe de laboratorio |
| 6 | Documento de transporte |

| `eventType` (evidencias) | Significado |
|---|---|
| 1 | Registro inicial |
| 2 | Corrección (nueva versión) |
| 3 | Auditoría |

| `eventType` (trazabilidad, `registerEvent`) | Evento |
|---|---|
| 1 | Creación del expediente |
| 2 | Identificación del lote |
| 3 | Procesamiento de la pulpa |
| 4 | Almacenamiento congelado |
| 5 | Registro documental |
| 6 | Auditoría |
| 7 | Detección de inconsistencias |
| 8 | Registro de versiones corregidas |
| 9 | Preparación del embarque |
| 10 | Salida de origen |
| 11 | Llegada a destino |
| 12 | Inspección aduanera |
| 13 | Recepción por el importador |
