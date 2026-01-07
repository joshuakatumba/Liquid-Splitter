import React from 'react';

interface QRCodeMockProps {
    value: string;
}

export const QRCodeMock: React.FC<QRCodeMockProps> = ({ value }) => (
    <div className="w-48 h-48 bg-white p-2 mx-auto border-2 border-slate-900 rounded-lg flex flex-wrap content-center justify-center">
        {/* Simulating a QR code pattern with CSS grid */}
        <div className="grid grid-cols-6 gap-1 w-full h-full">
            {Array.from({ length: 36 }).map((_, i) => (
                <div
                    key={i}
                    className={`rounded-sm ${
                        // Randomly generating "filled" spots to look like a QR code
                        [0, 1, 4, 5, 6, 11, 12, 15, 18, 21, 24, 25, 28, 29, 30, 35, 8, 14, 22, 19].includes(i)
                            ? 'bg-slate-900'
                            : 'bg-transparent'
                        }`}
                />
            ))}
            <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
                <div className="bg-white p-1 rounded">
                    <div className="w-8 h-8 bg-blue-600 rounded flex items-center justify-center text-white font-bold text-xs">LQ</div>
                </div>
            </div>
        </div>
    </div>
);
