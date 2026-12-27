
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

    address public admin;

    mapping(uint256 => Medicine) public medicines;
    mapping(address => bool) public manufacturers;

    event ManufacturerRegistered(address indexed manufacturer);

    event MedicineRegistered(
        uint256 indexed batchId,
        string medicineName,
        address indexed manufacturer
    );

    constructor() {
        admin = msg.sender;
    }

    modifier onlyAdmin() {
        require(msg.sender == admin, "Only admin");
        _;
    }

    modifier onlyManufacturer() {
        require(
            manufacturers[msg.sender],
            "Only registered manufacturers"
        );
        _;
    }

    function registerManufacturer(address _manufacturer)
        public
        onlyAdmin
    {
        require(_manufacturer != address(0), "Invalid address");
        require(!manufacturers[_manufacturer], "Already registered");

        manufacturers[_manufacturer] = true;

        emit ManufacturerRegistered(_manufacturer);
    }

    function registerMedicine(
        uint256 _batchId,
        string memory _medicineName,
        uint256 _manufacturingDate,
        uint256 _expiryDate
    )
        public
        onlyManufacturer
    {
        require(_batchId != 0, "Invalid batch ID");

        require(
            !medicines[_batchId].isRegistered,
            "Batch already registered"
        );

        require(bytes(_medicineName).length > 0, "Empty medicine name");

        require(
            _manufacturingDate <= block.timestamp,
            "Manufacturing date cannot be in future"
        );

        require(
            _expiryDate > _manufacturingDate,
            "Invalid expiry date"
        );

        medicines[_batchId] = Medicine({
            batchId: _batchId,
            medicineName: _medicineName,
            manufacturer: msg.sender,
            manufacturingDate: _manufacturingDate,
            expiryDate: _expiryDate,
            currentOwner: msg.sender,
            isRegistered: true
        });

        emit MedicineRegistered(
            _batchId,
            _medicineName,
            msg.sender
        );
    }
}
