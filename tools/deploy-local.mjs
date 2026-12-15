// SOLO PRUEBAS: despliega EvidenceRegistry en un nodo Hardhat local (http://127.0.0.1:8545)
// usando la primera cuenta de prueba del nodo (sin claves reales). Imprime la dirección.
// Uso: npx hardhat node &  →  node tools/deploy-local.mjs
import fs from 'node:fs';
import { ethers } from 'ethers';

const artifact = JSON.parse(fs.readFileSync(new URL('../contracts/build/EvidenceRegistry.json', import.meta.url)));
const provider = new ethers.JsonRpcProvider('http://127.0.0.1:8545');
const signer = await provider.getSigner(0);
const c = await new ethers.ContractFactory(artifact.abi, artifact.bytecode, signer).deploy();
await c.waitForDeployment();
console.log(JSON.stringify({ contrato: await c.getAddress(), bloque: await provider.getBlockNumber(), owner: await signer.getAddress() }));
