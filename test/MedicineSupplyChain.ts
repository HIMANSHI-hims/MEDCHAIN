
import { expect } from "chai";
import { network } from "hardhat";

const { ethers } = await network.create();

describe("MedicineSupplyChain", function () {

  // 1. Deployment
  it("Should assign the deployer as admin", async function () {
    const [admin] = await ethers.getSigners();

    const contract = await ethers.deployContract("MedicineSupplyChain");

    expect(await contract.admin()).to.equal(admin.address);
  });

  // 2. Manufacturer registration
  it("Should allow admin to register a manufacturer", async function () {
    const [, manufacturer] = await ethers.getSigners();

    const contract = await ethers.deployContract("MedicineSupplyChain");

    await expect(contract.registerManufacturer(manufacturer.address))
      .to.emit(contract, "ManufacturerRegistered")
      .withArgs(manufacturer.address);

    expect(await contract.participantRoles(manufacturer.address)).to.equal(1);
  });

  // 3. Non-admin cannot register manufacturers
  it("Should reject manufacturer registration by non-admin", async function () {
    const [, manufacturer, outsider] = await ethers.getSigners();

    const contract = await ethers.deployContract("MedicineSupplyChain");

    await expect(
      contract.connect(outsider).registerManufacturer(manufacturer.address)
    ).to.be.revertedWith("Only admin");
  });

  // 4. Zero address validation
  it("Should reject zero address registration", async function () {
    const contract = await ethers.deployContract("MedicineSupplyChain");

    await expect(
      contract.registerManufacturer(ethers.ZeroAddress)
    ).to.be.revertedWith("Invalid address");
  });

  // 5. Duplicate manufacturer validation
  it("Should reject duplicate manufacturer registration", async function () {
    const [, manufacturer] = await ethers.getSigners();

    const contract = await ethers.deployContract("MedicineSupplyChain");

    await contract.registerManufacturer(manufacturer.address);

    await expect(
      contract.registerManufacturer(manufacturer.address)
    ).to.be.revertedWith("Participant already registered");
  });

  // 6. Register distributor
  it("Should allow admin to register a distributor", async function () {
    const [, distributor] = await ethers.getSigners();

    const contract = await ethers.deployContract("MedicineSupplyChain");

    await expect(
      contract.registerParticipant(distributor.address, 2)
    )
      .to.emit(contract, "ParticipantRegistered")
      .withArgs(distributor.address, 2);

    expect(await contract.participantRoles(distributor.address)).to.equal(2);
  });

  // 7. Register wholesaler
  it("Should allow admin to register a wholesaler", async function () {
    const [, wholesaler] = await ethers.getSigners();

    const contract = await ethers.deployContract("MedicineSupplyChain");

    await contract.registerParticipant(wholesaler.address, 3);

    expect(await contract.participantRoles(wholesaler.address)).to.equal(3);
  });

  // 8. Register pharmacy
  it("Should allow admin to register a pharmacy", async function () {
    const [, pharmacy] = await ethers.getSigners();

    const contract = await ethers.deployContract("MedicineSupplyChain");

    await contract.registerParticipant(pharmacy.address, 4);

    expect(await contract.participantRoles(pharmacy.address)).to.equal(4);
  });

  // 9. Non-admin cannot register participants
  it("Should reject participant registration by non-admin", async function () {
    const [, distributor, outsider] = await ethers.getSigners();

    const contract = await ethers.deployContract("MedicineSupplyChain");

    await expect(
      contract.connect(outsider).registerParticipant(distributor.address, 2)
    ).to.be.revertedWith("Only admin");
  });

  // 10. Invalid role validation
  it("Should reject invalid participant roles", async function () {
    const [, participant] = await ethers.getSigners();

    const contract = await ethers.deployContract("MedicineSupplyChain");

    await expect(
      contract.registerParticipant(participant.address, 0)
    ).to.be.revertedWith("Invalid participant role");

    await expect(
      contract.registerParticipant(participant.address, 1)
    ).to.be.revertedWith("Invalid participant role");
  });

  // 11. Duplicate participant validation
  it("Should reject duplicate participant registration", async function () {
    const [, participant] = await ethers.getSigners();

    const contract = await ethers.deployContract("MedicineSupplyChain");

    await contract.registerParticipant(participant.address, 2);

    await expect(
      contract.registerParticipant(participant.address, 3)
    ).to.be.revertedWith("Participant already registered");
  });

  // 12. Admin cannot be registered as a participant
  it("Should reject registration of the admin as a participant", async function () {
    const [admin] = await ethers.getSigners();

    const contract = await ethers.deployContract("MedicineSupplyChain");

    await expect(
      contract.registerParticipant(admin.address, 2)
    ).to.be.revertedWith("Admin cannot be participant");
  });

  // 13. Authorized manufacturer can register medicine
  it("Should allow an authorized manufacturer to register medicine", async function () {
    const [, manufacturer] = await ethers.getSigners();

    const contract = await ethers.deployContract("MedicineSupplyChain");

    await contract.registerManufacturer(manufacturer.address);

    const latestBlock = await ethers.provider.getBlock("latest");
    if (!latestBlock) throw new Error("Latest block not found");

    const manufacturingDate = BigInt(latestBlock.timestamp - 100);
    const expiryDate = BigInt(latestBlock.timestamp + 86400);

    await expect(
      contract.connect(manufacturer).registerMedicine(
        1001,
        "Paracetamol",
        manufacturingDate,
        expiryDate
      )
    )
      .to.emit(contract, "MedicineRegistered")
      .withArgs(1001, "Paracetamol", manufacturer.address);

    const medicine = await contract.medicines(1001);

    expect(medicine.batchId).to.equal(1001);
    expect(medicine.manufacturer).to.equal(manufacturer.address);
    expect(medicine.currentOwner).to.equal(manufacturer.address);
    expect(medicine.isRegistered).to.equal(true);
  });

  // 14. Distributor cannot register medicine
  it("Should reject medicine registration by a distributor", async function () {
    const [, distributor] = await ethers.getSigners();

    const contract = await ethers.deployContract("MedicineSupplyChain");

    await contract.registerParticipant(distributor.address, 2);

    const latestBlock = await ethers.provider.getBlock("latest");
    if (!latestBlock) throw new Error("Latest block not found");

    await expect(
      contract.connect(distributor).registerMedicine(
        1002,
        "Paracetamol",
        BigInt(latestBlock.timestamp - 100),
        BigInt(latestBlock.timestamp + 86400)
      )
    ).to.be.revertedWith("Unauthorized participant role");
  });

  // 15. Duplicate batch IDs
  it("Should reject duplicate batch IDs", async function () {
    const [, manufacturer] = await ethers.getSigners();

    const contract = await ethers.deployContract("MedicineSupplyChain");

    await contract.registerManufacturer(manufacturer.address);

    const latestBlock = await ethers.provider.getBlock("latest");
    if (!latestBlock) throw new Error("Latest block not found");

    const connectedContract = contract.connect(manufacturer);

    await connectedContract.registerMedicine(
      1003,
      "Paracetamol",
      BigInt(latestBlock.timestamp - 100),
      BigInt(latestBlock.timestamp + 86400)
    );

    await expect(
      connectedContract.registerMedicine(
        1003,
        "Ibuprofen",
        BigInt(latestBlock.timestamp - 100),
        BigInt(latestBlock.timestamp + 86400)
      )
    ).to.be.revertedWith("Batch already registered");
  });

  // 16. Empty medicine name
  it("Should reject an empty medicine name", async function () {
    const [, manufacturer] = await ethers.getSigners();

    const contract = await ethers.deployContract("MedicineSupplyChain");

    await contract.registerManufacturer(manufacturer.address);

    const latestBlock = await ethers.provider.getBlock("latest");
    if (!latestBlock) throw new Error("Latest block not found");

    await expect(
      contract.connect(manufacturer).registerMedicine(
        1004,
        "",
        BigInt(latestBlock.timestamp - 100),
        BigInt(latestBlock.timestamp + 86400)
      )
    ).to.be.revertedWith("Empty medicine name");
  });

  // 17. Invalid expiry date
  it("Should reject an expiry date before manufacturing date", async function () {
    const [, manufacturer] = await ethers.getSigners();

    const contract = await ethers.deployContract("MedicineSupplyChain");

    await contract.registerManufacturer(manufacturer.address);

    const latestBlock = await ethers.provider.getBlock("latest");
    if (!latestBlock) throw new Error("Latest block not found");

    await expect(
      contract.connect(manufacturer).registerMedicine(
        1005,
        "Paracetamol",
        BigInt(latestBlock.timestamp - 100),
        BigInt(latestBlock.timestamp - 200)
      )
    ).to.be.revertedWith("Invalid expiry date");
  });

  // 18. Future manufacturing date
  it("Should reject a future manufacturing date", async function () {
    const [, manufacturer] = await ethers.getSigners();

    const contract = await ethers.deployContract("MedicineSupplyChain");

    await contract.registerManufacturer(manufacturer.address);

    const latestBlock = await ethers.provider.getBlock("latest");
    if (!latestBlock) throw new Error("Latest block not found");

    await expect(
      contract.connect(manufacturer).registerMedicine(
        1006,
        "Paracetamol",
        BigInt(latestBlock.timestamp + 86400),
        BigInt(latestBlock.timestamp + 172800)
      )
    ).to.be.revertedWith("Manufacturing date cannot be in future");
  });

});
