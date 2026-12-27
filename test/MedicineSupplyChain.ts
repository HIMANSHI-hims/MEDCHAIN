
import { expect } from "chai";
import { network } from "hardhat";

const { ethers } = await network.create();

describe("MedicineSupplyChain", function () {

  // Test 1: Contract deployment
  it("Should assign the deployer as admin", async function () {
    const [admin] = await ethers.getSigners();

    const contract = await ethers.deployContract("MedicineSupplyChain");

    expect(await contract.admin()).to.equal(admin.address);
  });

  // Test 2: Admin can register a manufacturer
  it("Should allow admin to register a manufacturer", async function () {
    const [, manufacturer] = await ethers.getSigners();

    const contract = await ethers.deployContract("MedicineSupplyChain");

    await expect(
      contract.registerManufacturer(manufacturer.address)
    )
      .to.emit(contract, "ManufacturerRegistered")
      .withArgs(manufacturer.address);

    expect(await contract.manufacturers(manufacturer.address)).to.equal(true);
  });

  // Test 3: Non-admin cannot register manufacturers
  it("Should reject manufacturer registration by non-admin", async function () {
    const [, manufacturer, outsider] = await ethers.getSigners();

    const contract = await ethers.deployContract("MedicineSupplyChain");

    await expect(
      contract.connect(outsider).registerManufacturer(manufacturer.address)
    ).to.be.revertedWith("Only admin");
  });

  // Test 4: Zero address cannot be registered
  it("Should reject the zero address as a manufacturer", async function () {
    const contract = await ethers.deployContract("MedicineSupplyChain");

    await expect(
      contract.registerManufacturer(ethers.ZeroAddress)
    ).to.be.revertedWith("Invalid address");
  });

  // Test 5: Duplicate manufacturer registration is rejected
  it("Should reject duplicate manufacturer registration", async function () {
    const [, manufacturer] = await ethers.getSigners();

    const contract = await ethers.deployContract("MedicineSupplyChain");

    await contract.registerManufacturer(manufacturer.address);

    await expect(
      contract.registerManufacturer(manufacturer.address)
    ).to.be.revertedWith("Already registered");
  });

  // Test 6: Authorized manufacturer can register a medicine batch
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

  // Test 7: Unauthorized wallet cannot register medicine
  it("Should reject medicine registration by unauthorized users", async function () {
    const [, outsider] = await ethers.getSigners();

    const contract = await ethers.deployContract("MedicineSupplyChain");

    const latestBlock = await ethers.provider.getBlock("latest");
    if (!latestBlock) throw new Error("Latest block not found");

    await expect(
      contract.connect(outsider).registerMedicine(
        1002,
        "Paracetamol",
        BigInt(latestBlock.timestamp - 100),
        BigInt(latestBlock.timestamp + 86400)
      )
    ).to.be.revertedWith("Only registered manufacturers");
  });

  // Test 8: Duplicate batch IDs are rejected
  it("Should reject duplicate batch IDs", async function () {
    const [, manufacturer] = await ethers.getSigners();

    const contract = await ethers.deployContract("MedicineSupplyChain");

    await contract.registerManufacturer(manufacturer.address);

    const latestBlock = await ethers.provider.getBlock("latest");
    if (!latestBlock) throw new Error("Latest block not found");

    const manufacturingDate = BigInt(latestBlock.timestamp - 100);
    const expiryDate = BigInt(latestBlock.timestamp + 86400);

    const connectedContract = contract.connect(manufacturer);

    await connectedContract.registerMedicine(
      1003,
      "Paracetamol",
      manufacturingDate,
      expiryDate
    );

    await expect(
      connectedContract.registerMedicine(
        1003,
        "Ibuprofen",
        manufacturingDate,
        expiryDate
      )
    ).to.be.revertedWith("Batch already registered");
  });

  // Test 9: Empty medicine name is rejected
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

  // Test 10: Invalid expiry date is rejected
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

  // Test 11: Future manufacturing date is rejected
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
