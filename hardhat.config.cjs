// Hardhat se usa SOLO como cadena EVM local para pruebas del contrato.
// La compilación la hace tools/compile-contracts.mjs con solc-js (sin descargas),
// por eso "sources" apunta a una carpeta vacía.
require('@nomicfoundation/hardhat-ethers');

module.exports = {
  paths: {
    sources: './tools/hardhat-empty-sources',
    tests: './tests/contracts',
    cache: './cache',
    artifacts: './artifacts',
  },
  networks: { hardhat: { hardfork: 'cancun' } },
  mocha: { timeout: 60000 },
};
