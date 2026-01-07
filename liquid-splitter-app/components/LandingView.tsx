import React from 'react';
import { Wallet, ShieldCheck } from 'lucide-react';
import { Button } from './Button';

interface LandingViewProps {
    onConnect: () => void;
}

export const LandingView: React.FC<LandingViewProps> = ({ onConnect }) => (
    <div className="flex flex-col items-center justify-center py-20 px-4 text-center">
        <div className="w-16 h-16 bg-blue-100 rounded-2xl flex items-center justify-center text-blue-600 mb-6">
            <ShieldCheck size={32} />
        </div>
        <h1 className="text-4xl font-extrabold text-slate-900 mb-4 tracking-tight">
            Automated Payment Splitting
        </h1>
        <p className="text-lg text-slate-500 max-w-xl mb-8">
            Effortlessly distribute incoming liquid payments to partners, staff, and vendors.
            Smart contracts ensure trustless, instant execution.
        </p>
        <Button onClick={onConnect} icon={Wallet} className="px-8 py-3 text-lg">
            Connect Wallet to Start
        </Button>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8 mt-16 max-w-4xl w-full">
            {[
                { title: "Define Rules", desc: "Set exact percentages for each beneficiary." },
                { title: "Deploy Contract", desc: "Launch a unique smart contract for each split profile." },
                { title: "Get Paid", desc: "Share one link. Funds are auto-split instantly." }
            ].map((feat, i) => (
                <div key={i} className="bg-slate-50 p-6 rounded-xl border border-slate-100">
                    <h3 className="font-bold text-slate-800 mb-2">{feat.title}</h3>
                    <p className="text-sm text-slate-500">{feat.desc}</p>
                </div>
            ))}
        </div>
    </div>
);
