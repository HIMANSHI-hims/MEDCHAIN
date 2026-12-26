// SPDX-License-Identifier: MIT
pragma solidity ^0.8.39;

contract MedicineSupplyChain {

    struct Medicine {
        uint256 batchId;
        string medicineName;
        address manufacturer;
        uint256 manufacturingDate;
        uint256 expiryDate;
        address currentOwner;
        bool isRegistered;
    }
    // Stores medicine batches using their batch IDs
    mapping(uint256 => Medicine) public medicines;
}