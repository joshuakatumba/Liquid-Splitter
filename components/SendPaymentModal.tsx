import React, { useState } from 'react';
import { Modal } from './Modal';
import { Button } from './Button';
import { useWallet } from '../lib/walletContext';
import { Profile } from './types';
import { Send } from 'lucide-react';

interface SendPaymentModalProps {
    isOpen: boolean;
    onClose: () => void;
    profile: Profile;
}

export const SendPaymentModal: React.FC<SendPaymentModalProps> = ({
    isOpen,
    onClose,
    profile
}) => {
    const { isConnected, walletType, balance, sendPayment } = useWallet();
    const [amount, setAmount] = useState('');
    const [asset, setAsset] = useState<string>(walletType === 'metamask' ? 'ETH' : 'L-BTC');
    const [sending, setSending] = useState(false);
    const [txHash, setTxHash] = useState<string | null>(null);

    // Reset asset when wallet type changes or modal opens
    React.useEffect(() => {
        if (walletType === 'metamask') {
            setAsset('ETH');
        } else {
            setAsset('L-BTC');
        }
    }, [walletType, isOpen]);

    const handleSend = async () => {
        if (!isConnected) {
            alert('Please connect your wallet first');
            return;
        }

        const amountNum = parseFloat(amount);
        if (isNaN(amountNum) || amountNum <= 0) {
            alert('Please enter a valid amount');
            return;
        }

        // Check balance
        let availableBalance = 0;
        if (asset === 'ETH') availableBalance = balance.eth;
        else if (asset === 'L-BTC') availableBalance = balance.lbtc;
        else if (asset === 'USDT') availableBalance = balance.usdt;

        if (amountNum > availableBalance) {
            alert(`Insufficient ${asset} balance`);
            return;
        }

        setSending(true);
        try {
            const hash = await sendPayment(profile.address, amountNum, asset);
            setTxHash(hash);

            // Reset form
            setAmount('');

            // Show success message
            setTimeout(() => {
                alert(`Payment sent successfully! Transaction: ${hash.slice(0, 10)}...`);
            }, 100);
        } catch (error: any) {
            console.error('Payment error:', error);
            alert(`Failed to send payment: ${error.message || 'Unknown error'}`);
        } finally {
            setSending(false);
        }
    };

    const handleClose = () => {
        setTxHash(null);
        setAmount('');
        onClose();
    };

    const getExplorerLink = (hash: string) => {
        if (walletType === 'metamask') {
            return `https://etherscan.io/tx/${hash}`; // defaulting to mainnet for now
        }
        return `https://blockstream.info/liquid/tx/${hash}`;
    };

    return (
        <Modal isOpen={isOpen} onClose={handleClose} title={`Send to ${profile.name}`}>
            <div className="space-y-4">
                {/* Asset Selection */}
                <div>
                    <label className="block text-sm font-medium mb-2">Select Asset</label>
                    <div className="grid grid-cols-2 gap-2">
                        {walletType === 'metamask' ? (
                            <button
                                onClick={() => setAsset('ETH')}
                                className={`px-4 py-3 rounded-lg border transition-all ${asset === 'ETH'
                                    ? 'bg-blue-600 text-white border-blue-600'
                                    : 'bg-white text-slate-700 border-slate-200 hover:border-blue-300'
                                    }`}
                            >
                                <div className="font-medium">ETH</div>
                                <div className="text-xs mt-1 opacity-75">
                                    Balance: {balance.eth.toFixed(4)}
                                </div>
                            </button>
                        ) : (
                            <>
                                <button
                                    onClick={() => setAsset('L-BTC')}
                                    className={`px-4 py-3 rounded-lg border transition-all ${asset === 'L-BTC'
                                        ? 'bg-blue-600 text-white border-blue-600'
                                        : 'bg-white text-slate-700 border-slate-200 hover:border-blue-300'
                                        }`}
                                >
                                    <div className="font-medium">L-BTC</div>
                                    <div className="text-xs mt-1 opacity-75">
                                        Balance: {balance.lbtc.toFixed(8)}
                                    </div>
                                </button>
                                <button
                                    onClick={() => setAsset('USDT')}
                                    className={`px-4 py-3 rounded-lg border transition-all ${asset === 'USDT'
                                        ? 'bg-blue-600 text-white border-blue-600'
                                        : 'bg-white text-slate-700 border-slate-200 hover:border-blue-300'
                                        }`}
                                >
                                    <div className="font-medium">USDT</div>
                                    <div className="text-xs mt-1 opacity-75">
                                        Balance: {balance.usdt.toFixed(2)}
                                    </div>
                                </button>
                            </>
                        )}
                    </div>
                </div>

                {/* Amount Input */}
                <div>
                    <label className="block text-sm font-medium mb-1">Amount</label>
                    <input
                        type="number"
                        value={amount}
                        onChange={(e) => setAmount(e.target.value)}
                        placeholder="0.00"
                        step="0.00000001"
                        className="w-full px-3 py-2 border border-slate-200 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    />
                </div>

                {/* Recipient Info */}
                <div className="bg-slate-50 p-4 rounded-lg border border-slate-200">
                    <p className="text-xs text-slate-500 mb-1">Sending to:</p>
                    <p className="text-sm font-mono text-slate-700 break-all">{profile.address}</p>
                    <p className="text-xs text-slate-500 mt-2">
                        ⚡ This payment will be automatically split to {profile.beneficiaries.length} beneficiaries
                    </p>
                </div>

                {/* Send Button */}
                <Button
                    onClick={handleSend}
                    disabled={!isConnected || !amount || sending}
                    icon={Send}
                    className="w-full"
                >
                    {sending ? 'Sending...' : `Send ${amount || '0'} ${asset}`}
                </Button>

                {/* Transaction Hash */}
                {txHash && (
                    <div className="bg-green-50 border border-green-200 p-4 rounded-lg">
                        <p className="text-sm text-green-700 font-medium mb-2">✓ Transaction Sent!</p>
                        <p className="text-xs font-mono text-green-600 break-all">{txHash}</p>
                        <a
                            href={getExplorerLink(txHash)}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="text-xs text-blue-600 hover:underline mt-2 inline-block"
                        >
                            View on Explorer →
                        </a>
                    </div>
                )}
            </div>
        </Modal>
    );
};
