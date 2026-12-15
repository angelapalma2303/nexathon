// SPDX-License-Identifier: MIT
pragma solidity ^0.8.28;

/// @title EvidenceRegistry — Pasaporte Exportador IA (NEXATON ADEX 2026)
/// @notice Registro público de huellas criptográficas (SHA-256) de documentos y eventos de un
///         expediente de exportación. Solo se agregan registros: nunca se sobrescriben.
/// @dev    Diseñado para una red de PRUEBAS. No guarda documentos, precios ni datos personales:
///         solo hashes, versiones, tipos y referencias no sensibles.
///         La blockchain prueba integridad y momento de registro; NO prueba la veracidad del
///         contenido ni la identidad legal de quien registra.
contract EvidenceRegistry {
    // ---------------------------------------------------------------------
    // Tipos
    // ---------------------------------------------------------------------

    struct Evidence {
        bytes32 expedienteId; // keccak256 del ID público del expediente (p. ej. "PEI-2026-SV-0001")
        bytes32 docHash;      // SHA-256 del archivo (32 bytes)
        bytes32 prevHash;     // hash de la versión anterior del mismo documento (0x0 si es la primera)
        uint32 version;       // 1, 2, 3...
        uint8 docType;        // 1 factura, 2 packing list, 3 cert. fitosanitario/sanitario, 4 prueba de origen,
                              // 5 informe de laboratorio, 6 transporte, 0 otro (tabla en ARCHITECTURE.md)
        uint8 eventType;      // 1 registro, 2 corrección (nueva versión), 3 auditoría
        uint64 timestamp;     // block.timestamp
        address registrar;    // identidad criptográfica (dirección) de quien registró
    }

    struct LogEvent {
        bytes32 expedienteId;
        uint8 eventType;      // eventos de trazabilidad (1..13, tabla en ARCHITECTURE.md)
        bytes32 evidenceHash; // hash de la evidencia que respalda el evento (0x0 si es declarado)
        uint64 timestamp;
        address registrar;
        string note;          // nota pública corta (máx. 140 bytes), sin datos sensibles
    }

    // ---------------------------------------------------------------------
    // Estado
    // ---------------------------------------------------------------------

    address public owner;
    mapping(address => bool) public registrars;

    Evidence[] private _evidences;
    LogEvent[] private _events;

    mapping(bytes32 => uint256[]) private _evidenceByExpediente; // índices en _evidences
    mapping(bytes32 => uint256[]) private _eventsByExpediente;   // índices en _events
    mapping(bytes32 => uint256) private _indexByHash;            // índice + 1 (0 = no registrado)
    mapping(bytes32 => bytes32) private _nextVersionOf;          // docHash => hash de la versión siguiente
    mapping(bytes32 => string) public publicLabel;               // etiqueta pública opcional por expediente

    uint256 public constant MAX_TEXT = 140;

    // ---------------------------------------------------------------------
    // Eventos
    // ---------------------------------------------------------------------

    event RegistrarUpdated(address indexed account, bool allowed);
    event OwnershipTransferred(address indexed previousOwner, address indexed newOwner);
    event EvidenceRegistered(
        bytes32 indexed expedienteId,
        bytes32 indexed docHash,
        bytes32 prevHash,
        uint32 version,
        uint8 docType,
        uint8 eventType,
        address indexed registrar,
        uint256 index
    );
    event EventLogged(bytes32 indexed expedienteId, uint8 eventType, bytes32 evidenceHash, address indexed registrar, uint256 index);
    event PublicLabelSet(bytes32 indexed expedienteId, string label);

    // ---------------------------------------------------------------------
    // Errores
    // ---------------------------------------------------------------------

    error NotOwner();
    error NotRegistrar();
    error ZeroAddress();
    error EmptyHash();
    error AlreadyRegistered(bytes32 docHash);
    error UnknownPrevious(bytes32 prevHash);
    error PreviousFromOtherExpediente(bytes32 prevHash);
    error PreviousAlreadySuperseded(bytes32 prevHash);
    error BadVersion(uint32 expected, uint32 given);
    error TextTooLong();

    // ---------------------------------------------------------------------
    // Control de acceso
    // ---------------------------------------------------------------------

    modifier onlyOwner() {
        if (msg.sender != owner) revert NotOwner();
        _;
    }

    modifier onlyRegistrar() {
        if (!registrars[msg.sender]) revert NotRegistrar();
        _;
    }

    constructor() {
        owner = msg.sender;
        registrars[msg.sender] = true;
        emit OwnershipTransferred(address(0), msg.sender);
        emit RegistrarUpdated(msg.sender, true);
    }

    function setRegistrar(address account, bool allowed) external onlyOwner {
        if (account == address(0)) revert ZeroAddress();
        registrars[account] = allowed;
        emit RegistrarUpdated(account, allowed);
    }

    function transferOwnership(address newOwner) external onlyOwner {
        if (newOwner == address(0)) revert ZeroAddress();
        emit OwnershipTransferred(owner, newOwner);
        owner = newOwner;
    }

    // ---------------------------------------------------------------------
    // Escritura (solo registradores autorizados)
    // ---------------------------------------------------------------------

    /// @notice Registra la huella de un documento. Para una corrección, `prevHash` debe ser la
    ///         versión vigente del mismo expediente y `version` = versión anterior + 1.
    function registerEvidence(
        bytes32 expedienteId,
        bytes32 docHash,
        bytes32 prevHash,
        uint32 version,
        uint8 docType,
        uint8 eventType
    ) external onlyRegistrar returns (uint256 index) {
        if (docHash == bytes32(0)) revert EmptyHash();
        if (_indexByHash[docHash] != 0) revert AlreadyRegistered(docHash);

        if (prevHash == bytes32(0)) {
            if (version != 1) revert BadVersion(1, version);
        } else {
            uint256 p = _indexByHash[prevHash];
            if (p == 0) revert UnknownPrevious(prevHash);
            Evidence storage prev = _evidences[p - 1];
            if (prev.expedienteId != expedienteId) revert PreviousFromOtherExpediente(prevHash);
            if (_nextVersionOf[prevHash] != bytes32(0)) revert PreviousAlreadySuperseded(prevHash);
            if (version != prev.version + 1) revert BadVersion(prev.version + 1, version);
            _nextVersionOf[prevHash] = docHash;
        }

        index = _evidences.length;
        _evidences.push(
            Evidence({
                expedienteId: expedienteId,
                docHash: docHash,
                prevHash: prevHash,
                version: version,
                docType: docType,
                eventType: eventType,
                timestamp: uint64(block.timestamp),
                registrar: msg.sender
            })
        );
        _evidenceByExpediente[expedienteId].push(index);
        _indexByHash[docHash] = index + 1;

        emit EvidenceRegistered(expedienteId, docHash, prevHash, version, docType, eventType, msg.sender, index);
    }

    /// @notice Registra un evento de trazabilidad (documental o logístico) del expediente.
    /// @dev    El evento es declarado por quien lo registra; la cadena no verifica que el hecho físico ocurrió.
    function registerEvent(bytes32 expedienteId, uint8 eventType, bytes32 evidenceHash, string calldata note)
        external
        onlyRegistrar
        returns (uint256 index)
    {
        if (bytes(note).length > MAX_TEXT) revert TextTooLong();
        index = _events.length;
        _events.push(
            LogEvent({
                expedienteId: expedienteId,
                eventType: eventType,
                evidenceHash: evidenceHash,
                timestamp: uint64(block.timestamp),
                registrar: msg.sender,
                note: note
            })
        );
        _eventsByExpediente[expedienteId].push(index);
        emit EventLogged(expedienteId, eventType, evidenceHash, msg.sender, index);
    }

    /// @notice Etiqueta pública opcional (producto, origen, lote autorizado). Nunca datos sensibles.
    function setPublicLabel(bytes32 expedienteId, string calldata label) external onlyRegistrar {
        if (bytes(label).length > MAX_TEXT) revert TextTooLong();
        publicLabel[expedienteId] = label;
        emit PublicLabelSet(expedienteId, label);
    }

    // ---------------------------------------------------------------------
    // Lectura pública (sin wallet)
    // ---------------------------------------------------------------------

    function evidenceCount(bytes32 expedienteId) external view returns (uint256) {
        return _evidenceByExpediente[expedienteId].length;
    }

    function evidenceAt(bytes32 expedienteId, uint256 i) external view returns (Evidence memory) {
        return _evidences[_evidenceByExpediente[expedienteId][i]];
    }

    function eventCount(bytes32 expedienteId) external view returns (uint256) {
        return _eventsByExpediente[expedienteId].length;
    }

    function eventAt(bytes32 expedienteId, uint256 i) external view returns (LogEvent memory) {
        return _events[_eventsByExpediente[expedienteId][i]];
    }

    /// @notice Busca una huella. `found` = false si no existe registro verificable.
    ///         `isCurrent` = true si es la versión vigente; si no, `supersededBy` indica la siguiente.
    function findByHash(bytes32 docHash)
        external
        view
        returns (bool found, Evidence memory evidence, bool isCurrent, bytes32 supersededBy)
    {
        uint256 p = _indexByHash[docHash];
        if (p == 0) return (false, evidence, false, bytes32(0));
        evidence = _evidences[p - 1];
        supersededBy = _nextVersionOf[docHash];
        return (true, evidence, supersededBy == bytes32(0), supersededBy);
    }

    function totalEvidences() external view returns (uint256) {
        return _evidences.length;
    }
}
