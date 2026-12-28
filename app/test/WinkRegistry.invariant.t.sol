// SPDX-License-Identifier: MIT
pragma solidity 0.8.26;

import {Test} from "forge-std/Test.sol";
import {WinkRegistry} from "../src/WinkRegistry.sol";

contract WinkHandler is Test {
    WinkRegistry public reg;
    address public owner;
    uint256 public registered;

    constructor(WinkRegistry _reg, address _owner) {
        reg = _reg;
        owner = _owner;
    }

    function register(uint256 seed) public {
        bytes32 h = keccak256(abi.encodePacked("h", seed % 8));
        vm.prank(owner);
        try reg.register(h, "slug") returns (uint256) { registered++; } catch {}
    }

    function revoke(uint256 seed) public {
        if (reg.entryCount() == 0) return;
        vm.prank(owner);
        try reg.revoke(seed % reg.entryCount()) {} catch {}
    }
}

contract WinkRegistryInvariant is Test {
    WinkRegistry reg;
    WinkHandler handler;

    function setUp() public {
        reg = new WinkRegistry(address(this));
        handler = new WinkHandler(reg, address(this));
        targetContract(address(handler));
    }

    function invariant_count_never_shrinks() public view {
        assertGe(reg.entryCount(), handler.registered());
    }

    function invariant_ids_consistent() public view {
        uint256 n = reg.entryCount();
        for (uint256 i = 0; i < n && i < 64; i++) {
            WinkRegistry.Entry memory e = reg.getEntry(i);
            (uint256 id, bool found) = reg.entryId(e.contentHash);
            assertTrue(found);
            assertEq(id, i);
        }
    }
}
