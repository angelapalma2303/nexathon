// Redes de prueba aprobadas (D-010): Ethereum Sepolia (principal) y Base Sepolia (respaldo).
// Solo RPC públicos SIN clave. Nunca agregar URLs con claves privadas o tokens.
export const NETWORKS = {
  sepolia: {
    key: 'sepolia',
    name: 'Ethereum Sepolia (testnet)',
    chainId: 11155111,
    explorer: 'https://sepolia.etherscan.io',
    rpcs: [
      'https://ethereum-sepolia-rpc.publicnode.com',
      'https://sepolia.drpc.org',
    ],
    // Descartados en PV-09 (2026-12-15): 1rpc.io (exige plan por límite de uso), rpc.sepolia.org (no responde).
    contract: null, // dirección de EvidenceRegistry: se completa tras el despliegue (PV-05)
  },
  baseSepolia: {
    key: 'baseSepolia',
    name: 'Base Sepolia (testnet)',
    chainId: 84532,
    explorer: 'https://sepolia.basescan.org',
    rpcs: [
      'https://sepolia.base.org',
      'https://base-sepolia-rpc.publicnode.com',
      'https://base-sepolia.drpc.org',
    ],
    contract: null,
  },
};

// Red LOCAL solo para pruebas automáticas (Hardhat). No se usa en la demo pública.
NETWORKS.hardhat = {
  key: 'hardhat',
  name: 'Red local de pruebas (Hardhat)',
  chainId: 31337,
  explorer: null,
  rpcs: ['http://127.0.0.1:8545'],
  contract: null,
  local: true,
};

export const explorerTx = (net, tx) => (NETWORKS[net]?.explorer ? `${NETWORKS[net].explorer}/tx/${tx}` : null);
export const explorerAddress = (net, addr) => (NETWORKS[net]?.explorer ? `${NETWORKS[net].explorer}/address/${addr}` : null);
