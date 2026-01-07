import React, { useState } from 'react';
import { Wallet, LogOut, ExternalLink, Download } from 'lucide-react';
import { useWallet } from '../lib/walletContext';
import { Button } from './Button';
import { Modal } from './Modal';

export const WalletButton: React.FC = () => {
    const { isConnected, address, balance, connectWallet, disconnectWallet } = useWallet();
    const [showInstallModal, setShowInstallModal] = useState(false);

    const handleConnect = async () => {
        const success = await connectWallet();
        if (!success) {
            setShowInstallModal(true);
        }
    };

    if (!isConnected) {
        return (
            <>
                <Button onClick={handleConnect} icon={Wallet} variant="secondary" className="text-sm">
                    Connect Wallet
                </Button>

                <Modal
                    isOpen={showInstallModal}
                    onClose={() => setShowInstallModal(false)}
                    title="Install Marina Wallet"
                >
                    <div className="text-center">
                        <div className="w-16 h-16 bg-blue-50 rounded-2xl flex items-center justify-center text-blue-600 mx-auto mb-4">
                            <Wallet size={32} />
                        </div>
                        <h4 className="text-lg font-bold text-slate-800 mb-2">Wallet Not Detected</h4>
                        <p className="text-slate-500 text-sm mb-6">
                            To use Liquid Splitter, you need to install the Marina wallet extension for your browser.
                        </p>
                        <a
                            href="https://vulpem.com/marina"
                            target="_blank"
                            rel="noopener noreferrer"
                            className="block w-full"
                            onClick={() => setShowInstallModal(false)}
                        >
                            <Button variant="primary" className="w-full">
                                <Download size={18} className="mr-2" />
                                Install Marina
                            </Button>
                        </a>
                        <button
                            onClick={() => setShowInstallModal(false)}
                            className="mt-4 text-sm text-slate-400 hover:text-slate-600"
                        >
                            I'll do this later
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
                <span className="font-medium text-slate-700 dark:text-slate-200">
                    {balance.lbtc.toFixed(8)} L-BTC
                </span>
                <span className="text-slate-500 dark:text-slate-400">
                    {balance.usdt.toFixed(2)} USDT
                </span>
            </div>

            {/* Address Display */}
            <div className="bg-slate-100 dark:bg-slate-800 px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700">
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
