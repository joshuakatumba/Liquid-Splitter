
import { ethers } from 'ethers';
// We'll import liquidjs-lib dynamically or normally if available
// import * as liquid from 'liquidjs-lib'; // Assuming installed or will be

import PaymentSplitterArtifact from './abis/PaymentSplitter.json';

// Minimal definition for Liquid simulation
const generateLiquidAddress = () => {
    // In a real app, this would generate a script or covenant.
    // Here we return a mock Liquid address format.
    const chars = '0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz';
    let addr = 'lq1';
    for (let i = 0; i < 40; i++) {
        addr += chars.charAt(Math.floor(Math.random() * chars.length));
    }
    return addr;
};

export interface DeployResult {
    address: string;
    network: 'evm' | 'liquid';
    txHash?: string;
}

export const deploySplitterContract = async (
    walletType: 'marina' | 'metamask',
    beneficiaries: { address: string; percent: number }[]
): Promise<DeployResult> => {

    if (walletType === 'marina') {
        // Liquid Network Deployment (Simulation)
        // In reality: Construct a Miniscript or P2WSH script
        const address = generateLiquidAddress();
        return {
            address,
            network: 'liquid',
            txHash: 'mock_tx_' + Math.random().toString(36).substring(7)
        };
    } else {
        // EVM Deployment (Real)
        if (typeof window === 'undefined' || !(window as any).ethereum) {
            throw new Error("MetaMask not found");
        }

        const provider = new ethers.BrowserProvider((window as any).ethereum);
        const signer = await provider.getSigner();

        const Factory = new ethers.ContractFactory(
            PaymentSplitterArtifact.abi,
            PaymentSplitterArtifact.bytecode,
            signer
        );

        // Prepare arguments
        // PaymentSplitter takes (address[] payees, uint256[] shares)
        // Shares in OpenZeppelin are "shares", usually relative.
        // If users pass percent (e.g. 50, 50), that sums to 100. Correct.
        const payees = beneficiaries.map(b => b.address);
        const shares = beneficiaries.map(b => Math.floor(b.percent));

        // Validate addresses
        if (payees.some(addr => !ethers.isAddress(addr))) {
            throw new Error("Invalid EVM address detected in beneficiaries");
        }

        try {
            const contract = await Factory.deploy(payees, shares);
            await contract.waitForDeployment();

            const deployedAddress = await contract.getAddress();
            const receipt = await contract.deploymentTransaction()?.wait();

            return {
                address: deployedAddress,
                network: 'evm',
                txHash: receipt?.hash
            };

        } catch (error) {
            console.error("Deployment Error:", error);
            throw error;
        }
    }
};
