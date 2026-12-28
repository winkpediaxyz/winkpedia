// SPDX-License-Identifier: MIT
pragma solidity 0.8.26;

import {Test} from "forge-std/Test.sol";
import {WinkRegistry} from "../src/WinkRegistry.sol";

contract WinkRegistryTest is Test {
    WinkRegistry reg;
    address owner = address(0xA11CE);
    address stranger = address(0xB0B);
    bytes32 h1 = keccak256("page:ink-chain:v1");
    bytes32 h2 = keccak256("page:winkpedia:v1");

    function setUp() public {
        reg = new WinkRegistry(owner);
    }

    function test_deploy_sets_owner() public view {
        assertEq(reg.owner(), owner);
        assertEq(reg.entryCount(), 0);
    }

    function test_register_stores_entry() public {
        vm.prank(owner);
        uint256 id = reg.register(h1, "ink-chain");
        assertEq(id, 0);
        assertTrue(reg.isRegistered(h1));
        WinkRegistry.Entry memory e = reg.getEntry(0);
        assertEq(e.contentHash, h1);
        assertEq(e.slug, "ink-chain");
        assertEq(e.curator, owner);
        assertFalse(e.revoked);
    }

    function test_register_rejects_zero_hash() public {
        vm.prank(owner);
        vm.expectRevert(WinkRegistry.EmptyHash.selector);
        reg.register(bytes32(0), "x");
    }

    function test_register_rejects_empty_slug() public {
        vm.prank(owner);
        vm.expectRevert(WinkRegistry.EmptySlug.selector);
        reg.register(h1, "");
    }

    function test_register_rejects_duplicate() public {
        vm.startPrank(owner);
        reg.register(h1, "ink-chain");
        vm.expectRevert(abi.encodeWithSelector(WinkRegistry.AlreadyRegistered.selector, h1));
        reg.register(h1, "ink-chain-v2");
        vm.stopPrank();
    }

    function test_register_rejects_stranger() public {
        vm.prank(stranger);
        vm.expectRevert(WinkRegistry.NotOwner.selector);
        reg.register(h1, "ink-chain");
    }

    function test_revoke_marks_unregistered() public {
        vm.startPrank(owner);
        uint256 id = reg.register(h1, "ink-chain");
        reg.revoke(id);
        vm.stopPrank();
        assertFalse(reg.isRegistered(h1));
        assertTrue(reg.getEntry(id).revoked);
    }

    function test_revoke_unknown_reverts() public {
        vm.prank(owner);
        vm.expectRevert(abi.encodeWithSelector(WinkRegistry.UnknownEntry.selector, 7));
        reg.revoke(7);
    }

    function test_entryId_lookup() public {
        vm.startPrank(owner);
        reg.register(h1, "a");
        reg.register(h2, "b");
        vm.stopPrank();
        (uint256 id, bool found) = reg.entryId(h2);
        assertTrue(found);
        assertEq(id, 1);
        (, found) = reg.entryId(keccak256("nope"));
        assertFalse(found);
    }

    function test_two_step_ownership() public {
        vm.prank(owner);
        reg.transferOwnership(stranger);
        vm.prank(stranger);
        reg.acceptOwnership();
        assertEq(reg.owner(), stranger);
        assertEq(reg.pendingOwner(), address(0));
    }

    function test_accept_ownership_rejects_wrong_caller() public {
        vm.prank(owner);
        reg.transferOwnership(stranger);
        vm.prank(owner);
        vm.expectRevert(WinkRegistry.NotPendingOwner.selector);
        reg.acceptOwnership();
    }
}
