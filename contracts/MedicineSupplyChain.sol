
// SPDX-License-Identifier: MIT
pragma solidity ^0.8.39;

contract MedicineSupplyChain {

    // Different roles in the pharmaceutical supply chain
    enum ParticipantRole {
        None,
        Manufacturer,
        Distributor,
        Wholesaler,
        Pharmacy
    }

    // Medicine batch structure
    struct Medicine {
        uint256 batchId;
        string medicineName;
        address manufacturer;
        uint256 manufacturingDate;
        uint256 expiryDate;
        address currentOwner;
        bool isRegistered;
    }

    // Contract administrator
    address public admin;

    // Stores medicine batches
    mapping(uint256 => Medicine) public medicines;

    // Stores the role assigned to each wallet
    mapping(address => ParticipantRole) public participantRoles;

    // Events
    event ManufacturerRegistered(address indexed manufacturer);

    event ParticipantRegistered(
        address indexed participant,
        ParticipantRole role
    );

    event MedicineRegistered(
        uint256 indexed batchId,
        string medicineName,
        address indexed manufacturer
    );

    // Contract deployer becomes admin
    constructor() {
        admin = msg.sender;
    }

    // Admin-only access
    modifier onlyAdmin() {
        require(msg.sender == admin, "Only admin");
        _;
    }

    // Role-based access control
    modifier onlyRole(ParticipantRole _requiredRole) {
        require(
            participantRoles[msg.sender] == _requiredRole,
            "Unauthorized participant role"
        );
        _;
    }

    // Register a manufacturer
    function registerManufacturer(address _manufacturer)
        public
        onlyAdmin
    {
        require(_manufacturer != address(0), "Invalid address");
        require(_manufacturer != admin, "Admin cannot be manufacturer");

        require(
            participantRoles[_manufacturer] == ParticipantRole.None,
            "Participant already registered"
        );

        participantRoles[_manufacturer] = ParticipantRole.Manufacturer;

        emit ManufacturerRegistered(_manufacturer);

        emit ParticipantRegistered(
            _manufacturer,
            ParticipantRole.Manufacturer
        );
    }

    // Register distributor, wholesaler or pharmacy
    function registerParticipant(
        address _participant,
        ParticipantRole _role
    )
        public
        onlyAdmin
    {
        require(_participant != address(0), "Invalid address");
        require(_participant != admin, "Admin cannot be participant");

        require(
            _role == ParticipantRole.Distributor ||
            _role == ParticipantRole.Wholesaler ||
            _role == ParticipantRole.Pharmacy,
            "Invalid participant role"
        );

        require(
            participantRoles[_participant] == ParticipantRole.None,
            "Participant already registered"
        );

        participantRoles[_participant] = _role;

        emit ParticipantRegistered(_participant, _role);
    }

    // Register medicine batch
    function registerMedicine(
        uint256 _batchId,
        string memory _medicineName,
        uint256 _manufacturingDate,
        uint256 _expiryDate
    )
        public
        onlyRole(ParticipantRole.Manufacturer)
    {
        require(_batchId != 0, "Invalid batch ID");

        require(
            !medicines[_batchId].isRegistered,
            "Batch already registered"
        );

        require(
            bytes(_medicineName).length > 0,
            "Empty medicine name"
        );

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
