import React, { useState } from 'react';
import { Plus, Trash2 } from 'lucide-react';
import { Button } from './Button';
import { Beneficiary } from './types';

interface CreateProfileFormProps {
    onCancel: () => void;
    onSubmit: (data: { name: string; beneficiaries: Beneficiary[] }) => void;
}

export const CreateProfileForm: React.FC<CreateProfileFormProps> = ({ onCancel, onSubmit }) => {
    const [name, setName] = useState('');
    const [beneficiaries, setBeneficiaries] = useState<Beneficiary[]>([
        { address: '', label: '', percent: 0 },
        { address: '', label: '', percent: 0 }
    ]);

    const addRow = () => {
        setBeneficiaries([...beneficiaries, { address: '', label: '', percent: 0 }]);
    };

    const removeRow = (index: number) => {
        setBeneficiaries(beneficiaries.filter((_, i) => i !== index));
    };

    const updateRow = (index: number, field: keyof Beneficiary, value: string | number) => {
        const newRows = [...beneficiaries];
        newRows[index] = { ...newRows[index], [field]: value };
        setBeneficiaries(newRows);
    };

    const totalPercent = beneficiaries.reduce((acc, curr) => acc + (Number(curr.percent) || 0), 0);
    const isValid = name && beneficiaries.every(b => b.address && b.percent) && totalPercent === 100;

    return (
        <div className="space-y-6">
            <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">Profile Name</label>
                <input
                    type="text"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="e.g. Summer Event Revenue"
                    className="w-full rounded-lg border-slate-200 focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-shadow px-3 py-2 border"
                />
            </div>

            <div>
                <div className="flex items-center justify-between mb-2">
                    <label className="block text-sm font-medium text-slate-700">Beneficiaries</label>
                    <span className={`text-xs font-bold ${totalPercent === 100 ? 'text-green-600' : 'text-orange-500'}`}>
                        Total: {totalPercent}%
                    </span>
                </div>

                <div className="space-y-3">
                    {beneficiaries.map((row, i) => (
                        <div key={i} className="flex gap-2 items-start animate-in slide-in-from-left-2 duration-200">
                            <div className="flex-grow space-y-2 md:space-y-0 md:flex md:gap-2">
                                <input
                                    placeholder="0x...Address"
                                    value={row.address}
                                    onChange={(e) => updateRow(i, 'address', e.target.value)}
                                    className="w-full md:w-1/2 text-sm rounded-lg border-slate-200 focus:ring-blue-500 px-3 py-2 border"
                                />
                                <input
                                    placeholder="Label (Optional)"
                                    value={row.label}
                                    onChange={(e) => updateRow(i, 'label', e.target.value)}
                                    className="w-full md:w-1/3 text-sm rounded-lg border-slate-200 focus:ring-blue-500 px-3 py-2 border"
                                />
                                <div className="relative w-full md:w-20">
                                    <input
                                        type="number"
                                        placeholder="%"
                                        value={row.percent || ''}
                                        onChange={(e) => updateRow(i, 'percent', e.target.value)}
                                        className="w-full text-sm rounded-lg border-slate-200 focus:ring-blue-500 pr-6 px-3 py-2 border"
                                    />
                                    <span className="absolute right-2 top-2 text-slate-400 text-xs font-bold">%</span>
                                </div>
                            </div>
                            {beneficiaries.length > 1 && (
                                <button
                                    onClick={() => removeRow(i)}
                                    className="p-2 text-slate-400 hover:text-red-500 hover:bg-red-50 rounded-lg transition-colors"
                                >
                                    <Trash2 size={16} />
                                </button>
                            )}
                        </div>
                    ))}
                </div>

                <button
                    onClick={addRow}
                    className="mt-3 text-sm text-blue-600 font-medium hover:text-blue-700 flex items-center"
                >
                    <Plus size={16} className="mr-1" /> Add Beneficiary
                </button>
            </div>

            <div className="pt-4 flex justify-end gap-3 border-t border-slate-100">
                <Button variant="secondary" onClick={onCancel}>Cancel</Button>
                <Button onClick={() => onSubmit({ name, beneficiaries })} disabled={!isValid}>
                    Deploy Contract
                </Button>
            </div>
        </div>
    );
};
