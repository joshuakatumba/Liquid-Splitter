"use client";

import React, { createContext, useContext, useState, useEffect } from 'react';
import { ethers } from 'ethers';

interface WalletContextType {
    isConnected: boolean;
    walletType: 'marina' | 'metamask' | null;
    address: string | null;
    balance: {
        lbtc: number;
        usdt: number;
        eth: number;
    };
    connectWallet: (type: 'marina' | 'metamask') => Promise<boolean>;
    disconnectWallet: () => void;
    sendPayment: (to: string, amount: number, asset: string) => Promise<string>;
}

const WalletContext = createContext<WalletContextType | undefined>(undefined);

export const WalletProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
    const [isConnected, setIsConnected] = useState(false);
    const [walletType, setWalletType] = useState<'marina' | 'metamask' | null>(null);
    const [address, setAddress] = useState<string | null>(null);
    const [balance, setBalance] = useState({ lbtc: 0, usdt: 0, eth: 0 });

    // Check if Marina is installed
    const isMarinaInstalled = () => {
        return typeof window !== 'undefined' && 'marina' in window;
    };

    // Check if MetaMask is installed
    const isMetaMaskInstalled = () => {
        return typeof window !== 'undefined' && 'ethereum' in window;
    };

    // Connect wallet
    const connectWallet = async (type: 'marina' | 'metamask'): Promise<boolean> => {
        if (type === 'marina') {
            return connectMarina();
        } else {
            return connectMetaMask();
        }
    };

    const connectMarina = async (): Promise<boolean> => {
        if (!isMarinaInstalled()) {
            window.open('https://vulpem.com/marina', '_blank');
            return false;
        }

        try {
            await (window as any).marina.enable();
            const addresses = await (window as any).marina.getAddresses();
            const mainAddress = addresses[0];

            setAddress(mainAddress);
            setWalletType('marina');
            setIsConnected(true);
            await updateBalance(mainAddress, 'marina');
            return true;
        } catch (error) {
            console.error('Error connecting Marina:', error);
            return false;
        }
    };

    const connectMetaMask = async (): Promise<boolean> => {
        if (!isMetaMaskInstalled()) {
            window.open('https://metamask.io/download/', '_blank');
            return false;
        }

        try {
            const provider = new ethers.BrowserProvider((window as any).ethereum);
            const accounts = await provider.send("eth_requestAccounts", []);
            const mainAddress = accounts[0];

            setAddress(mainAddress);
            setWalletType('metamask');
            setIsConnected(true);
            await updateBalance(mainAddress, 'metamask');
            return true;
        } catch (error) {
            console.error('Error connecting MetaMask:', error);
            return false;
        }
    };

    // Disconnect wallet
    const disconnectWallet = () => {
        setIsConnected(false);
        setWalletType(null);
        setAddress(null);
        setBalance({ lbtc: 0, usdt: 0, eth: 0 });
    };

    // Update balance
    const updateBalance = async (addr: string, type: 'marina' | 'metamask') => {
        try {
            if (type === 'marina') {
                const balances = await (window as any).marina.getBalances();
                const LBTC_ASSET = '6f0279e9ed041c3d710a9f57d0c02928416460c4b722ae3457a11eec381c526d';
                const USDT_ASSET = 'ce091c998b83c78bb71a632313ba3760f1763d9cfcffae02258ffa9865a37bd2';

                setBalance({
                    lbtc: (balances[LBTC_ASSET] || 0) / 100000000,
                    usdt: (balances[USDT_ASSET] || 0) / 100000000,
                    eth: 0
                });
            } else if (type === 'metamask') {
                const provider = new ethers.BrowserProvider((window as any).ethereum);
                const balanceWei = await provider.getBalance(addr);
                const balanceEth = parseFloat(ethers.formatEther(balanceWei));

                setBalance({
                    lbtc: 0,
                    usdt: 0,
                    eth: balanceEth
                });
            }
        } catch (error) {
            console.error('Error fetching balance:', error);
        }
    };

    // Send payment
    const sendPayment = async (to: string, amount: number, asset: string): Promise<string> => {
        if (!isConnected) throw new Error('Wallet not connected');

        if (walletType === 'marina') {
            try {
                const LBTC_ASSET = '6f0279e9ed041c3d710a9f57d0c02928416460c4b722ae3457a11eec381c526d';
                const USDT_ASSET = 'ce091c998b83c78bb71a632313ba3760f1763d9cfcffae02258ffa9865a37bd2';
                const assetId = asset === 'L-BTC' ? LBTC_ASSET : USDT_ASSET;
                const amountSats = Math.floor(amount * 100000000);

                const txid = await (window as any).marina.sendTransaction({
                    recipients: [{ address: to, asset: assetId, value: amountSats }]
                });
                if (address) await updateBalance(address, 'marina');
                return txid;
            } catch (error) {
                console.error('Error sending Marina payment:', error);
                throw error;
            }
        } else {
            // MetaMask Send Logic (simplistic ETH send for now)
            try {
                const provider = new ethers.BrowserProvider((window as any).ethereum);
                const signer = await provider.getSigner();
                const tx = await signer.sendTransaction({
                    to: to,
                    value: ethers.parseEther(amount.toString())
                });
                await tx.wait();
                if (address) await updateBalance(address, 'metamask');
                return tx.hash;
            } catch (error) {
                console.error('Error sending MetaMask payment:', error);
                throw error;
            }
        }
    };

    // Listen for MetaMask account changes
    useEffect(() => {
        if (typeof window !== 'undefined' && (window as any).ethereum) {
            (window as any).ethereum.on('accountsChanged', (accounts: string[]) => {
                if (accounts.length > 0 && walletType === 'metamask') {
                    setAddress(accounts[0]);
                    updateBalance(accounts[0], 'metamask');
                } else if (accounts.length === 0 && walletType === 'metamask') {
                    disconnectWallet();
                }
            });
        }
    }, [walletType]);


    // Auto-connect if previously connected (Optional - keeping simple for now)
    // Removed old auto-connect to avoid confusion between two wallets

    return (
        <WalletContext.Provider
            value={{
                isConnected,
                walletType,
                address,
                balance,
                connectWallet,
                disconnectWallet,
                sendPayment
            }}
        >
            {children}
        </WalletContext.Provider>
    );
};

export const useWallet = () => {
    const context = useContext(WalletContext);
    if (!context) {
        throw new Error('useWallet must be used within WalletProvider');
    }
    return context;
};
