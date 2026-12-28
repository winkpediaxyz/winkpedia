// SPDX-License-Identifier: MIT
pragma solidity 0.8.26;

import {Script, console2} from "forge-std/Script.sol";
import {WinkRegistry} from "../src/WinkRegistry.sol";

contract Deploy is Script {
    error WrongChain(uint256 expected, uint256 actual);

    function run() external returns (WinkRegistry registry) {
        uint256 expected = vm.envUint("EXPECTED_CHAIN_ID");
        if (block.chainid != expected) revert WrongChain(expected, block.chainid);

        uint256 key = vm.envOr("DEPLOYER_PRIVATE_KEY", uint256(0));
        address deployer = key == 0 ? msg.sender : vm.addr(key);
        address initialOwner = vm.envOr("WINK_OWNER", deployer);

        if (key == 0) vm.startBroadcast();
        else vm.startBroadcast(key);
        registry = new WinkRegistry(initialOwner);
        vm.stopBroadcast();

        console2.log("chainId", block.chainid);
        console2.log("deployer", deployer);
        console2.log("WinkRegistry", address(registry));
    }
}
