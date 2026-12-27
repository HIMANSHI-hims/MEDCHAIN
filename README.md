# MEDCHAIN
### Blockchain-Based Pharmaceutical Supply Chain & Counterfeit Medicine Detection System

MEDCHAIN is a blockchain-based pharmaceutical supply chain management system designed to improve transparency, traceability, and trust in medicine distribution.

The project uses Ethereum smart contracts to record medicine batches, authorize manufacturers, and maintain tamper-resistant records of pharmaceutical products.

By leveraging blockchain technology, MEDCHAIN aims to provide a transparent way to track medicine batches throughout the pharmaceutical supply chain and help identify unregistered or suspicious products.

---

## Project Objectives

- Establish a transparent pharmaceutical supply chain.
- Maintain immutable records of registered medicine batches.
- Restrict medicine registration to authorized manufacturers.
- Track medicine ownership across supply-chain participants.
- Enable verification of medicine batch information.
- Identify unregistered, expired, or suspicious medicine batches.

## Technology Stack

| Technology | Purpose |
|---|---|
| Solidity | Smart contract development |
| Hardhat 3 | Smart contract development and testing environment |
| Ethereum | Blockchain platform |
| Ethers.js | Smart contract interaction |
| TypeScript | Automated test development |
| Mocha | Testing framework |
| Chai | Test assertions |
| React | Frontend development (planned) |

## System Architecture

The planned system follows a blockchain-first architecture.

```text
              MEDCHAIN
                  |
          Ethereum Blockchain
                  |
          MedicineSupplyChain
             Smart Contract
                  |
       +----------+----------+
       |          |          |
     Admin   Manufacturer  Participants
       |          |          |
       |     Register       |
       |     Medicine      |
       |      Batches      |
       |          |          |
       +----------+----------+
                  |
          Blockchain Records
                  |
         Medicine Verification
                  |
           React Frontend
             (Planned)
```

## Implemented Features

### 1. Smart Contract Foundation

Developed the `MedicineSupplyChain.sol` smart contract using Solidity 0.8.39.

Implemented the `Medicine` structure containing:

- Batch ID
- Medicine name
- Manufacturer address
- Manufacturing date
- Expiry date
- Current owner
- Registration status

A mapping is used to associate medicine batch IDs with their corresponding records.

### 2. Administrator Authorization

Implemented administrator initialization through the smart contract constructor.

- The contract deployer automatically becomes the administrator.
- Only the administrator can register manufacturers.
- Zero wallet addresses are rejected.
- Duplicate manufacturer registrations are prevented.

### 3. Manufacturer Registration

Implemented manufacturer authorization using a Solidity mapping.

Registered manufacturer addresses are stored on-chain and can be checked before allowing medicine batch registration.

### 4. Medicine Batch Registration

Implemented the `registerMedicine()` function.

Authorized manufacturers can register medicine batches on the blockchain.

Validation includes:

- Non-zero batch ID.
- Unique batch ID.
- Non-empty medicine name.
- Manufacturing date cannot be in the future.
- Expiry date must be later than manufacturing date.

The manufacturer's wallet is automatically assigned as the initial owner of the medicine batch.

### 5. Blockchain Events

Implemented the following Solidity events:

- `ManufacturerRegistered`
- `MedicineRegistered`

These events generate blockchain logs that can later be used to retrieve registration activity and integrate transaction information into the frontend.

### 6. Access Control

Implemented Solidity modifiers:

- `onlyAdmin`
- `onlyManufacturer`

These modifiers restrict sensitive contract operations to authorized wallet addresses.

---

## Smart Contract Testing

Automated testing is implemented using Hardhat 3, Ethers.js, Mocha, and Chai.

The MEDCHAIN test suite currently covers 11 test cases.

| Test Case | Expected Result |
|---|---|
| Deployer becomes administrator | Pass |
| Admin registers manufacturer | Pass |
| Non-admin registration attempt | Rejected |
| Zero address registration | Rejected |
| Duplicate manufacturer registration | Rejected |
| Authorized medicine registration | Pass |
| Unauthorized medicine registration | Rejected |
| Duplicate batch registration | Rejected |
| Empty medicine name | Rejected |
| Invalid expiry date | Rejected |
| Future manufacturing date | Rejected |

### Current Test Results

- MEDCHAIN Mocha tests: 11 passing
- Existing Hardhat Mocha tests: 2 passing
- Existing Solidity template tests: 3 passing
- Total: 16 passing, 0 failing

Run the complete test suite using:

```bash
npx hardhat test
```

Compile smart contracts using:

```bash
npx hardhat build
```

---

## Project Structure

```text
MedChain/
│
├── contracts/
│   ├── Counter.sol
│   └── MedicineSupplyChain.sol
│
├── test/
│   ├── Counter.ts
│   └── MedicineSupplyChain.ts
│
├── ignition/
│   └── modules/
│
├── hardhat.config.ts
├── package.json
├── package-lock.json
└── README.md
```

*Note: The Counter files and other generated Hardhat template files are retained from the initial project setup.*

## Upcoming Development

The following features are planned for subsequent implementation stages.

- [ ] Supply-chain participant registration and role management.
- [ ] Distributor, wholesaler, and pharmacy authorization.
- [ ] Secure medicine ownership transfers.
- [ ] Complete supply-chain transaction history.
- [ ] Medicine verification functionality.
- [ ] Counterfeit and suspicious batch detection.
- [ ] Advanced smart contract security testing.
- [ ] Local Ethereum blockchain deployment.
- [ ] React frontend development.
- [ ] Ethers.js wallet and contract integration.
- [ ] End-to-end application testing.
- [ ] Final technical documentation.

## Important Design Consideration

Blockchain technology ensures the integrity and traceability of recorded transactions. However, it cannot independently verify the physical contents or chemical composition of a medicine package.

MEDCHAIN therefore focuses on verifying registered batch identities and their recorded supply-chain history. Physical authenticity would require additional real-world verification mechanisms.

---

## Project Status

**Current Stage:** Smart Contract Foundation and Initial Testing Completed.

**Development Goal:** Complete the end-to-end implementation, including blockchain functionality, testing, deployment, and frontend integration.

**Development Environment:** Local development using Hardhat and an Ethereum-compatible blockchain.

---

### MEDCHAIN
*Building transparency and trust in pharmaceutical supply chains through blockchain technology.*
