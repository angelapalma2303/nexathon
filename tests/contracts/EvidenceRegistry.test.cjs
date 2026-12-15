// Pruebas del contrato EvidenceRegistry sobre la cadena local de Hardhat.
// Ejecutar: npm run test:contracts
const { expect } = require('chai');
const hre = require('hardhat');
const artifact = require('../../contracts/build/EvidenceRegistry.json');

const { ethers } = hre;
const id = (s) => ethers.keccak256(ethers.toUtf8Bytes(s));
const h = (s) => ethers.sha256(ethers.toUtf8Bytes(s)); // simula SHA-256 de un archivo
const ZERO = ethers.ZeroHash;
const EXP = id('PEI-2026-SV-0001');
const EXP2 = id('PEI-2026-SV-0002');

async function deploy() {
  const [owner, lab, outsider] = await ethers.getSigners();
  const factory = new ethers.ContractFactory(artifact.abi, artifact.bytecode, owner);
  const c = await factory.deploy();
  await c.waitForDeployment();
  return { c, owner, lab, outsider };
}

const iface = new ethers.Interface(artifact.abi);

// Verifica que la transacción revierta con el error personalizado indicado,
// decodificando los datos del revert con la ABI del contrato.
async function expectRevert(promise, errorName) {
  try {
    await promise;
  } catch (e) {
    const msg = String(e.message || e);
    const data = e.data || (msg.match(/return data: (0x[0-9a-fA-F]+)/) || [])[1];
    const decoded = data ? iface.parseError(data) : null;
    const name = decoded ? decoded.name : msg;
    if (name !== errorName) throw new Error(`Se esperaba ${errorName}, se obtuvo: ${name}`);
    return;
  }
  throw new Error(`Se esperaba revert ${errorName}`);
}

describe('EvidenceRegistry', () => {
  it('el desplegador es owner y registrador', async () => {
    const { c, owner } = await deploy();
    expect(await c.owner()).to.equal(owner.address);
    expect(await c.registrars(owner.address)).to.equal(true);
  });

  it('registra una evidencia y la encuentra por hash como versión vigente', async () => {
    const { c, owner } = await deploy();
    await (await c.registerEvidence(EXP, h('factura v1'), ZERO, 1, 1, 1)).wait();
    const [found, ev, isCurrent, supersededBy] = await c.findByHash(h('factura v1'));
    expect(found).to.equal(true);
    expect(isCurrent).to.equal(true);
    expect(supersededBy).to.equal(ZERO);
    expect(ev.expedienteId).to.equal(EXP);
    expect(ev.version).to.equal(1n);
    expect(ev.docType).to.equal(1n);
    expect(ev.registrar).to.equal(owner.address);
    expect(ev.timestamp > 0n).to.equal(true);
    expect(await c.evidenceCount(EXP)).to.equal(1n);
  });

  it('una copia alterada (otro hash) no tiene registro verificable', async () => {
    const { c } = await deploy();
    await (await c.registerEvidence(EXP, h('factura v1'), ZERO, 1, 1, 1)).wait();
    const [found] = await c.findByHash(h('factura v1 alterada'));
    expect(found).to.equal(false);
  });

  it('una corrección crea versión 2 y conserva la anterior como no vigente', async () => {
    const { c } = await deploy();
    await (await c.registerEvidence(EXP, h('packing v1'), ZERO, 1, 2, 1)).wait();
    await (await c.registerEvidence(EXP, h('packing v2'), h('packing v1'), 2, 2, 2)).wait();

    const [f1, ev1, cur1, next1] = await c.findByHash(h('packing v1'));
    expect(f1).to.equal(true);
    expect(cur1).to.equal(false);
    expect(next1).to.equal(h('packing v2'));
    expect(ev1.version).to.equal(1n);

    const [f2, ev2, cur2] = await c.findByHash(h('packing v2'));
    expect(f2).to.equal(true);
    expect(cur2).to.equal(true);
    expect(ev2.prevHash).to.equal(h('packing v1'));
    expect(await c.evidenceCount(EXP)).to.equal(2n);
    expect((await c.evidenceAt(EXP, 0)).docHash).to.equal(h('packing v1'));
    expect((await c.evidenceAt(EXP, 1)).docHash).to.equal(h('packing v2'));
  });

  it('rechaza escrituras de direcciones no autorizadas', async () => {
    const { c, outsider } = await deploy();
    await expectRevert(c.connect(outsider).registerEvidence(EXP, h('x'), ZERO, 1, 1, 1), 'NotRegistrar');
    await expectRevert(c.connect(outsider).registerEvent(EXP, 1, ZERO, 'x'), 'NotRegistrar');
    await expectRevert(c.connect(outsider).setPublicLabel(EXP, 'x'), 'NotRegistrar');
    await expectRevert(c.connect(outsider).setRegistrar(outsider.address, true), 'NotOwner');
  });

  it('el owner autoriza a otro participante (identidad por dirección)', async () => {
    const { c, lab } = await deploy();
    await (await c.setRegistrar(lab.address, true)).wait();
    await (await c.connect(lab).registerEvidence(EXP, h('informe lab'), ZERO, 1, 5, 1)).wait();
    const [, ev] = await c.findByHash(h('informe lab'));
    expect(ev.registrar).to.equal(lab.address);
    await (await c.setRegistrar(lab.address, false)).wait();
    await expectRevert(c.connect(lab).registerEvidence(EXP, h('otro'), ZERO, 1, 5, 1), 'NotRegistrar');
  });

  it('no permite sobrescribir ni registrar dos veces el mismo hash', async () => {
    const { c } = await deploy();
    await (await c.registerEvidence(EXP, h('factura v1'), ZERO, 1, 1, 1)).wait();
    await expectRevert(c.registerEvidence(EXP, h('factura v1'), ZERO, 1, 1, 1), 'AlreadyRegistered');
  });

  it('valida la cadena de versiones', async () => {
    const { c } = await deploy();
    await expectRevert(c.registerEvidence(EXP, ZERO, ZERO, 1, 1, 1), 'EmptyHash');
    await expectRevert(c.registerEvidence(EXP, h('a'), ZERO, 2, 1, 1), 'BadVersion');
    await expectRevert(c.registerEvidence(EXP, h('b'), h('inexistente'), 2, 1, 2), 'UnknownPrevious');
    await (await c.registerEvidence(EXP, h('a'), ZERO, 1, 1, 1)).wait();
    await expectRevert(c.registerEvidence(EXP, h('b'), h('a'), 3, 1, 2), 'BadVersion');
    await expectRevert(c.registerEvidence(EXP2, h('b'), h('a'), 2, 1, 2), 'PreviousFromOtherExpediente');
    await (await c.registerEvidence(EXP, h('b'), h('a'), 2, 1, 2)).wait();
    await expectRevert(c.registerEvidence(EXP, h('c'), h('a'), 2, 1, 2), 'PreviousAlreadySuperseded');
  });

  it('registra eventos de trazabilidad y etiqueta pública con límite de longitud', async () => {
    const { c, owner } = await deploy();
    await (await c.registerEvent(EXP, 1, ZERO, 'Creación del expediente')).wait();
    await (await c.registerEvent(EXP, 5, h('factura v1'), 'Registro documental')).wait();
    expect(await c.eventCount(EXP)).to.equal(2n);
    const e = await c.eventAt(EXP, 1);
    expect(e.eventType).to.equal(5n);
    expect(e.evidenceHash).to.equal(h('factura v1'));
    expect(e.registrar).to.equal(owner.address);
    expect(e.note).to.equal('Registro documental');

    await (await c.setPublicLabel(EXP, 'Pulpa congelada de camu camu · Perú')).wait();
    expect(await c.publicLabel(EXP)).to.equal('Pulpa congelada de camu camu · Perú');
    await expectRevert(c.setPublicLabel(EXP, 'x'.repeat(141)), 'TextTooLong');
    await expectRevert(c.registerEvent(EXP, 1, ZERO, 'x'.repeat(141)), 'TextTooLong');
  });

  it('emite el evento EvidenceRegistered', async () => {
    const { c, owner } = await deploy();
    const rc = await (await c.registerEvidence(EXP, h('factura v1'), ZERO, 1, 1, 1)).wait();
    const parsed = rc.logs.map((l) => c.interface.parseLog(l)).find((l) => l && l.name === 'EvidenceRegistered');
    expect(parsed.args.docHash).to.equal(h('factura v1'));
    expect(parsed.args.registrar).to.equal(owner.address);
  });
});
