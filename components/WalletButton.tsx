import React, { useState } from 'react';
import { Wallet, LogOut, ExternalLink, Download } from 'lucide-react';
import { useWallet } from '../lib/walletContext';
import { Button } from './Button';
import { Modal } from './Modal';

export const WalletButton: React.FC = () => {
    const { isConnected, walletType, address, balance, connectWallet, disconnectWallet } = useWallet();
    const [showInstallModal, setShowInstallModal] = useState(false);
    const [showSelectionModal, setShowSelectionModal] = useState(false);

    const handleConnectClick = () => {
        setShowSelectionModal(true);
    };

    const handleSelectWallet = async (type: 'marina' | 'metamask') => {
        setShowSelectionModal(false);
        const success = await connectWallet(type);
        if (!success) {
            // Only show install modal if it was a specific failure or user needs to install
            // For now, the context handles opening the install page for them, so we might not need showInstallModal as much, 
            // but let's keep it if connect returns false and we want to guide them.
            // However, context opens new tab. Let's rely on that for now or improve UX later.
        }
    };

    if (!isConnected) {
        return (
            <>
                <Button onClick={handleConnectClick} icon={Wallet} variant="secondary" className="text-sm">
                    Connect Wallet
                </Button>

                {/* Wallet Selection Modal */}
                <Modal
                    isOpen={showSelectionModal}
                    onClose={() => setShowSelectionModal(false)}
                    title="Connect Wallet"
                >
                    <div className="flex flex-col gap-3">
                        <button
                            onClick={() => handleSelectWallet('marina')}
                            className="flex items-center p-4 border border-slate-200 rounded-xl hover:bg-slate-50 transition-colors"
                        >
                            <div className="w-10 h-10 bg-blue-100 rounded-lg flex items-center justify-center text-blue-600 mr-4">
                                <Wallet size={24} />
                            </div>
                            <div className="text-left">
                                <span className="block font-bold text-slate-800">Marina Wallet</span>
                                <span className="text-xs text-slate-500">Connect to Liquid Network</span>
                            </div>
                        </button>

                        <button
                            onClick={() => handleSelectWallet('metamask')}
                            className="flex items-center p-4 border border-slate-200 rounded-xl hover:bg-slate-50 transition-colors"
                        >
                            <div className="w-10 h-10 bg-orange-100 rounded-lg flex items-center justify-center text-orange-600 mr-4">
                                <img src="https://upload.wikimedia.org/wikipedia/commons/3/36/MetaMask_Fox.svg" alt="MetaMask" className="w-6 h-6" />
                            </div>
                            <div className="text-left">
                                <span className="block font-bold text-slate-800">MetaMask</span>
                                <span className="text-xs text-slate-500">Connect to Ethereum/Testnets</span>
                            </div>
                        </button>
                    </div>
                </Modal>
            </>
        );
    }

    return (
        <div className="flex items-center gap-3">
            {/* Balance Display */}
            <div className="hidden md:flex flex-col items-end text-xs">
                {walletType === 'marina' ? (
                    <>
                        <span className="font-medium text-slate-700 dark:text-slate-200">
                            {balance.lbtc.toFixed(8)} L-BTC
                        </span>
                        <span className="text-slate-500 dark:text-slate-400">
                            {balance.usdt.toFixed(2)} USDT
                        </span>
                    </>
                ) : (
                    <span className="font-medium text-slate-700 dark:text-slate-200">
                        {balance.eth.toFixed(4)} ETH
                    </span>
                )}
            </div>

            {/* Address Display */}
            <div className="bg-slate-100 dark:bg-slate-800 px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 flex items-center gap-2">
                {walletType === 'metamask' && (
                    <div className="w-2 h-2 rounded-full bg-orange-500"></div>
                )}
                {walletType === 'marina' && (
                    <div className="w-2 h-2 rounded-full bg-blue-500"></div>
                )}
                <p className="text-xs font-mono text-slate-600 dark:text-slate-300">
                    {address?.slice(0, 6)}...{address?.slice(-4)}
                </p>
            </div>

            {/* Disconnect Button */}
            <button
                onClick={disconnectWallet}
                className="p-2 text-slate-400 hover:text-red-600 hover:bg-red-50 dark:hover:bg-red-900/20 rounded-lg transition-colors"
                title="Disconnect Wallet"
            >
                <LogOut size={18} />
            </button>
        </div>
    );
};
