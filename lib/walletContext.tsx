"use client";

import React, { createContext, useContext, useState, useEffect } from 'react';

interface WalletContextType {
    isConnected: boolean;
    address: string | null;
    balance: {
        lbtc: number;
        usdt: number;
    };
    connectWallet: () => Promise<boolean>;
    disconnectWallet: () => void;
    sendPayment: (to: string, amount: number, asset: string) => Promise<string>;
}

const WalletContext = createContext<WalletContextType | undefined>(undefined);

export const WalletProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
    const [isConnected, setIsConnected] = useState(false);
    const [address, setAddress] = useState<string | null>(null);
    const [balance, setBalance] = useState({ lbtc: 0, usdt: 0 });

    // Check if Marina is installed
    const isMarinaInstalled = () => {
        return typeof window !== 'undefined' && 'marina' in window;
    };

    // Connect wallet
    const connectWallet = async (): Promise<boolean> => {
        if (!isMarinaInstalled()) {
            // alert('Please install Marina wallet extension from https://vulpem.com/marina'); // Removed for custom modal
            // window.open('https://vulpem.com/marina', '_blank');
            return false;
        }

        try {
            // Request connection
            await (window as any).marina.enable();

            // Get addresses
            const addresses = await (window as any).marina.getAddresses();
            const mainAddress = addresses[0]; // First address

            setAddress(mainAddress);
            setIsConnected(true);

            // Fetch balance
            await updateBalance(mainAddress);
            return true;
        } catch (error) {
            console.error('Error connecting wallet:', error);
            // alert('Failed to connect wallet. Please try again.');
            return false;
        }
    };

    // Disconnect wallet
    const disconnectWallet = () => {
        setIsConnected(false);
        setAddress(null);
        setBalance({ lbtc: 0, usdt: 0 });
    };

    // Update balance
    const updateBalance = async (addr: string) => {
        try {
            const balances = await (window as any).marina.getBalances();

            // L-BTC asset ID (Liquid mainnet)
            const LBTC_ASSET = '6f0279e9ed041c3d710a9f57d0c02928416460c4b722ae3457a11eec381c526d';
            // USDT asset ID (Liquid mainnet)
            const USDT_ASSET = 'ce091c998b83c78bb71a632313ba3760f1763d9cfcffae02258ffa9865a37bd2';

            const lbtcBalance = balances[LBTC_ASSET] || 0;
            const usdtBalance = balances[USDT_ASSET] || 0;

            setBalance({
                lbtc: lbtcBalance / 100000000, // Convert satoshis to BTC
                usdt: usdtBalance / 100000000
            });
        } catch (error) {
            console.error('Error fetching balance:', error);
        }
    };

    // Send payment
    const sendPayment = async (to: string, amount: number, asset: string): Promise<string> => {
        if (!isConnected) {
            throw new Error('Wallet not connected');
        }

        try {
            // Asset IDs
            const LBTC_ASSET = '6f0279e9ed041c3d710a9f57d0c02928416460c4b722ae3457a11eec381c526d';
            const USDT_ASSET = 'ce091c998b83c78bb71a632313ba3760f1763d9cfcffae02258ffa9865a37bd2';

            const assetId = asset === 'L-BTC' ? LBTC_ASSET : USDT_ASSET;
            const amountSats = Math.floor(amount * 100000000); // Convert to satoshis

            // Create transaction via Marina
            const txid = await (window as any).marina.sendTransaction({
                recipients: [
                    {
                        address: to,
                        asset: assetId,
                        value: amountSats
                    }
                ]
            });

            // Update balance after transaction
            if (address) {
                await updateBalance(address);
            }

            return txid;
        } catch (error) {
            console.error('Error sending payment:', error);
            throw error;
        }
    };

    // Auto-connect if previously connected
    useEffect(() => {
        if (isMarinaInstalled()) {
            (window as any).marina.isEnabled().then((enabled: boolean) => {
                if (enabled) {
                    connectWallet();
                }
            }).catch(() => {
                // Marina not enabled, do nothing
            });
        }
    }, []);

    return (
        <WalletContext.Provider
            value={{
                isConnected,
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
