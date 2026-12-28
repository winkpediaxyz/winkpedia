// SPDX-License-Identifier: MIT
pragma solidity 0.8.26;

contract WinkRegistry {
    struct Entry {
        bytes32 contentHash;
        string slug;
        uint64 timestamp;
        address curator;
        bool revoked;
    }

    address public owner;
    address public pendingOwner;
    Entry[] private _entries;
    mapping(bytes32 contentHash => uint256 idPlusOne) private _ids;
    mapping(bytes32 contentHash => bool revoked) private _revokedHash;

    error NotOwner();
    error NotPendingOwner();
    error ZeroAddress();
    error EmptyHash();
    error EmptySlug();
    error AlreadyRegistered(bytes32 contentHash);
    error UnknownEntry(uint256 id);

    event PageRegistered(uint256 indexed id, bytes32 indexed contentHash, string slug, address indexed curator);
    event PageRevoked(uint256 indexed id, bytes32 indexed contentHash);
    event OwnershipTransferStarted(address indexed owner, address indexed pendingOwner);
    event OwnershipTransferred(address indexed previousOwner, address indexed newOwner);

    modifier onlyOwner() {
        if (msg.sender != owner) revert NotOwner();
        _;
    }

    constructor(address initialOwner) {
        if (initialOwner == address(0)) revert ZeroAddress();
        owner = initialOwner;
        emit OwnershipTransferred(address(0), initialOwner);
    }

    function register(bytes32 contentHash, string calldata slug) external onlyOwner returns (uint256 id) {
        if (contentHash == bytes32(0)) revert EmptyHash();
        if (bytes(slug).length == 0 || bytes(slug).length > 128) revert EmptySlug();
        if (_ids[contentHash] != 0) revert AlreadyRegistered(contentHash);
        id = _entries.length;
        _entries.push(Entry(contentHash, slug, uint64(block.timestamp), msg.sender, false));
        _ids[contentHash] = id + 1;
        emit PageRegistered(id, contentHash, slug, msg.sender);
    }

    function revoke(uint256 id) external onlyOwner {
        if (id >= _entries.length) revert UnknownEntry(id);
        Entry storage e = _entries[id];
        e.revoked = true;
        _revokedHash[e.contentHash] = true;
        emit PageRevoked(id, e.contentHash);
    }

    function isRegistered(bytes32 contentHash) external view returns (bool) {
        uint256 p = _ids[contentHash];
        return p != 0 && !_revokedHash[contentHash];
    }

    function entryId(bytes32 contentHash) external view returns (uint256 id, bool found) {
        uint256 p = _ids[contentHash];
        if (p == 0) return (0, false);
        return (p - 1, true);
    }

    function entryCount() external view returns (uint256) {
        return _entries.length;
    }

    function getEntry(uint256 id) external view returns (Entry memory) {
        if (id >= _entries.length) revert UnknownEntry(id);
        return _entries[id];
    }

    function transferOwnership(address next) external onlyOwner {
        if (next == address(0)) revert ZeroAddress();
        pendingOwner = next;
        emit OwnershipTransferStarted(owner, next);
    }

    function acceptOwnership() external {
        if (msg.sender != pendingOwner) revert NotPendingOwner();
        emit OwnershipTransferred(owner, msg.sender);
        owner = msg.sender;
        pendingOwner = address(0);
    }
}
