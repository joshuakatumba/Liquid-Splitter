import React, { useState, useEffect } from 'react';
import { 
  Wallet, 
  Plus, 
  Trash2, 
  Edit2, 
  QrCode, 
  Copy, 
  Share2, 
  X, 
  Check, 
  ExternalLink, 
  Users,
  ArrowRight,
  ShieldCheck,
  ChevronRight
} from 'lucide-react';

// --- Mock Data & Constants ---

const MOCK_WALLET_ADDRESS = "0x71C...9A23";

const INITIAL_PROFILES = [
  {
    id: 1,
    name: "Vendor & Platform Fee",
    address: "0x892...A1B2",
    beneficiaries: [
      { address: "0xABC...1234", label: "Vendor", percent: 80 },
      { address: "0xDEF...5678", label: "Platform", percent: 10 },
      { address: "0xGHI...9012", label: "Taxes", percent: 10 },
    ]
  },
  {
    id: 2,
    name: "Partnership Revenue",
    address: "0x456...CDEF",
    beneficiaries: [
      { address: "0xCDE...3456", label: "Partner A", percent: 50 },
      { address: "0xFGH...7890", label: "Partner B", percent: 50 },
    ]
  }
];

// --- Sub-Components ---

const Button = ({ children, onClick, variant = 'primary', className = '', disabled = false, icon: Icon }) => {
  const baseStyle = "px-4 py-2 rounded-lg font-medium transition-all duration-200 flex items-center justify-center disabled:opacity-50 disabled:cursor-not-allowed";
  const variants = {
    primary: "bg-blue-600 text-white hover:bg-blue-700 shadow-md shadow-blue-200",
    secondary: "bg-white text-slate-700 border border-slate-200 hover:bg-slate-50 hover:border-slate-300",
    danger: "bg-red-50 text-red-600 border border-red-100 hover:bg-red-100",
    ghost: "text-slate-500 hover:bg-slate-100 hover:text-slate-700"
  };

  return (
    <button onClick={onClick} disabled={disabled} className={`${baseStyle} ${variants[variant]} ${className}`}>
      {Icon && <Icon size={18} className="mr-2" />}
      {children}
    </button>
  );
};

const Modal = ({ isOpen, onClose, title, children }) => {
  if (!isOpen) return null;
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/50 backdrop-blur-sm animate-in fade-in duration-200">
      <div className="bg-white rounded-2xl shadow-xl w-full max-w-lg overflow-hidden animate-in zoom-in-95 duration-200">
        <div className="flex items-center justify-between px-6 py-4 border-b border-slate-100">
          <h3 className="text-lg font-bold text-slate-800">{title}</h3>
          <button onClick={onClose} className="text-slate-400 hover:text-slate-600 transition-colors">
            <X size={20} />
          </button>
        </div>
        <div className="p-6">
          {children}
        </div>
      </div>
    </div>
  );
};

const QRCodeMock = ({ value }) => (
  <div className="w-48 h-48 bg-white p-2 mx-auto border-2 border-slate-900 rounded-lg flex flex-wrap content-center justify-center">
    {/* Simulating a QR code pattern with CSS grid */}
    <div className="grid grid-cols-6 gap-1 w-full h-full">
      {Array.from({ length: 36 }).map((_, i) => (
        <div 
          key={i} 
          className={`rounded-sm ${
            // Randomly generating "filled" spots to look like a QR code
            [0,1,4,5,6,11,12,15,18,21,24,25,28,29,30,35, 8, 14, 22, 19].includes(i) 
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

// --- Main Views ---

const LandingView = ({ onConnect }) => (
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

const CreateProfileForm = ({ onCancel, onSubmit }) => {
  const [name, setName] = useState('');
  const [beneficiaries, setBeneficiaries] = useState([
    { address: '', label: '', percent: '' },
    { address: '', label: '', percent: '' }
  ]);

  const addRow = () => {
    setBeneficiaries([...beneficiaries, { address: '', label: '', percent: '' }]);
  };

  const removeRow = (index) => {
    setBeneficiaries(beneficiaries.filter((_, i) => i !== index));
  };

  const updateRow = (index, field, value) => {
    const newRows = [...beneficiaries];
    newRows[index][field] = value;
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
          className="w-full rounded-lg border-slate-200 focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-shadow"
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
                  className="w-full md:w-1/2 text-sm rounded-lg border-slate-200 focus:ring-blue-500"
                />
                <input 
                  placeholder="Label (Optional)" 
                  value={row.label}
                  onChange={(e) => updateRow(i, 'label', e.target.value)}
                  className="w-full md:w-1/3 text-sm rounded-lg border-slate-200 focus:ring-blue-500"
                />
                <div className="relative w-full md:w-20">
                  <input 
                    type="number" 
                    placeholder="%" 
                    value={row.percent}
                    onChange={(e) => updateRow(i, 'percent', e.target.value)}
                    className="w-full text-sm rounded-lg border-slate-200 focus:ring-blue-500 pr-6"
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

// --- Main Component ---

export default function LiquidPaymentSplitter() {
  const [walletAddress, setWalletAddress] = useState(null);
  const [profiles, setProfiles] = useState(INITIAL_PROFILES);
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);
  const [activeQRProfile, setActiveQRProfile] = useState(null);
  const [toast, setToast] = useState(null);

  const connectWallet = () => {
    // Simulating wallet connection delay
    setTimeout(() => {
      setWalletAddress(MOCK_WALLET_ADDRESS);
      showToast("Wallet connected successfully!");
    }, 500);
  };

  const handleCreateProfile = (data) => {
    const newProfile = {
      id: profiles.length + 1,
      name: data.name,
      address: `0x${Math.random().toString(16).slice(2, 10).toUpperCase()}...${Math.random().toString(16).slice(2, 6).toUpperCase()}`, // Mock contract address
      beneficiaries: data.beneficiaries
    };
    setProfiles([...profiles, newProfile]);
    setIsCreateModalOpen(false);
    showToast("Split contract deployed successfully!");
  };

  const handleDeleteProfile = (id) => {
    if (confirm("Are you sure you want to delete this profile?")) {
      setProfiles(profiles.filter(p => p.id !== id));
      showToast("Profile deleted.");
    }
  };

  const showToast = (message) => {
    setToast(message);
    setTimeout(() => setToast(null), 3000);
  };

  const copyToClipboard = (text) => {
    navigator.clipboard.writeText(text);
    showToast("Address copied to clipboard!");
  };

  if (!walletAddress) {
    return <LandingView onConnect={connectWallet} />;
  }

  return (
    <div className="min-h-screen bg-slate-50 font-sans text-slate-900 pb-20">
      
      {/* Toast Notification */}
      {toast && (
        <div className="fixed top-4 right-4 z-50 bg-slate-800 text-white px-4 py-3 rounded-lg shadow-lg flex items-center animate-in slide-in-from-top-2 fade-in duration-300">
          <Check size={16} className="text-green-400 mr-2" />
          <span className="text-sm font-medium">{toast}</span>
        </div>
      )}

      {/* Header */}
      <header className="bg-white border-b border-slate-200 sticky top-0 z-30">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between">
          <div className="flex items-center space-x-2">
            <div className="bg-blue-600 p-1.5 rounded-lg">
              <Users size={20} className="text-white" />
            </div>
            <span className="font-bold text-lg tracking-tight text-slate-800 hidden sm:block">Liquid Splitter</span>
          </div>
          
          <div className="flex items-center space-x-4">
             <div className="hidden md:flex items-center text-xs text-slate-500 bg-slate-100 px-3 py-1.5 rounded-full border border-slate-200">
                <span className="w-2 h-2 bg-green-500 rounded-full mr-2 animate-pulse"></span>
                Mainnet
             </div>
             <button 
               className="flex items-center space-x-2 bg-slate-100 hover:bg-slate-200 text-slate-700 px-4 py-2 rounded-lg text-sm font-medium transition-colors"
               onClick={() => { setWalletAddress(null); showToast("Wallet disconnected"); }}
             >
               <Wallet size={16} className="text-slate-500" />
               <span>{walletAddress}</span>
             </button>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-5xl mx-auto px-4 sm:px-6 py-8">
        
        {/* Intro Section */}
        <div className="bg-gradient-to-r from-blue-600 to-indigo-600 rounded-2xl p-8 text-white shadow-xl shadow-blue-200 mb-10 relative overflow-hidden">
          <div className="relative z-10">
            <h2 className="text-2xl font-bold mb-2">Create & Manage Your Payment Splits</h2>
            <p className="text-blue-100 max-w-2xl text-sm leading-relaxed mb-6">
              Use this tool to automatically distribute incoming Liquid payments to multiple recipients 
              (e.g., partners, staff, fees). All splits are executed instantly by the smart contract.
            </p>
            <Button onClick={() => setIsCreateModalOpen(true)} className="bg-white text-blue-600 hover:bg-blue-50 border-none shadow-none">
              <Plus size={18} className="mr-2" />
              Create New Split Profile
            </Button>
          </div>
          <div className="absolute right-0 bottom-0 opacity-10 pointer-events-none transform translate-y-1/3 translate-x-1/4">
             <QrCode size={300} />
          </div>
        </div>

        {/* Profiles List */}
        <div className="space-y-6">
          <div className="flex items-center justify-between">
            <h3 className="text-lg font-bold text-slate-800 flex items-center">
              Active Split Profiles
              <span className="ml-2 bg-slate-200 text-slate-600 text-xs px-2 py-0.5 rounded-full">{profiles.length}</span>
            </h3>
          </div>

          {profiles.length === 0 ? (
            <div className="text-center py-16 bg-white rounded-2xl border border-dashed border-slate-300">
              <div className="w-12 h-12 bg-slate-50 rounded-full flex items-center justify-center mx-auto mb-3 text-slate-400">
                <Users size={24} />
              </div>
              <h4 className="text-slate-900 font-medium">No profiles found</h4>
              <p className="text-slate-500 text-sm mt-1">Create your first split contract to get started.</p>
            </div>
          ) : (
            <div className="grid gap-6">
              {profiles.map(profile => (
                <div key={profile.id} className="bg-white rounded-xl border border-slate-200 shadow-sm hover:shadow-md transition-shadow duration-200 overflow-hidden">
                  {/* Card Header */}
                  <div className="px-6 py-4 border-b border-slate-50 bg-slate-50/50 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                    <div>
                      <h4 className="font-bold text-slate-800 text-lg">{profile.name}</h4>
                      <div className="flex items-center mt-1 space-x-2">
                        <span className="text-xs font-mono text-slate-500 bg-slate-100 px-2 py-0.5 rounded border border-slate-200 flex items-center">
                          {profile.address}
                          <button onClick={() => copyToClipboard(profile.address)} className="ml-2 hover:text-blue-600"><Copy size={10} /></button>
                        </span>
                        <span className="text-[10px] text-green-600 bg-green-50 px-2 py-0.5 rounded font-bold uppercase tracking-wide border border-green-100">Active</span>
                      </div>
                    </div>
                    <div className="flex items-center gap-2">
                      <Button variant="secondary" onClick={() => setActiveQRProfile(profile)} className="text-xs h-9">
                        <QrCode size={14} className="mr-2" /> View QR
                      </Button>
                      <button className="p-2 text-slate-400 hover:text-blue-600 hover:bg-slate-100 rounded-lg transition-colors">
                        <Edit2 size={18} />
                      </button>
                      <button onClick={() => handleDeleteProfile(profile.id)} className="p-2 text-slate-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors">
                        <Trash2 size={18} />
                      </button>
                    </div>
                  </div>

                  {/* Beneficiaries List */}
                  <div className="px-6 py-4">
                    <p className="text-xs font-semibold text-slate-400 uppercase tracking-wider mb-3">Beneficiaries & Splits</p>
                    <div className="space-y-3">
                      {profile.beneficiaries.map((b, i) => (
                        <div key={i} className="flex items-center justify-between text-sm group">
                          <div className="flex items-center min-w-0">
                            <div className="w-8 h-8 rounded-full bg-gradient-to-br from-slate-100 to-slate-200 flex items-center justify-center text-[10px] font-bold text-slate-500 mr-3 border border-white shadow-sm shrink-0">
                              {b.label ? b.label.charAt(0).toUpperCase() : '?'}
                            </div>
                            <div className="truncate">
                              <p className="font-medium text-slate-700 truncate">
                                {b.label || "Beneficiary"} 
                                <span className="ml-2 font-mono text-xs text-slate-400 font-normal">{b.address}</span>
                              </p>
                            </div>
                          </div>
                          <div className="flex items-center pl-4">
                            <div className="w-32 h-2 bg-slate-100 rounded-full overflow-hidden mr-3 hidden sm:block">
                              <div className="h-full bg-blue-500 rounded-full" style={{ width: `${b.percent}%` }}></div>
                            </div>
                            <span className="font-bold text-slate-800 tabular-nums">{b.percent}%</span>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </main>

      {/* Create Profile Modal */}
      <Modal 
        isOpen={isCreateModalOpen} 
        onClose={() => setIsCreateModalOpen(false)} 
        title="Create New Split Profile"
      >
        <CreateProfileForm 
          onCancel={() => setIsCreateModalOpen(false)} 
          onSubmit={handleCreateProfile} 
        />
      </Modal>

      {/* QR Code Modal */}
      <Modal 
        isOpen={!!activeQRProfile} 
        onClose={() => setActiveQRProfile(null)} 
        title="Payment QR Code"
      >
        {activeQRProfile && (
          <div className="text-center">
            <p className="text-sm text-slate-500 mb-6">
              Send payments to this address to automatically split funds according to the 
              <span className="font-bold text-slate-800"> "{activeQRProfile.name}"</span> profile.
            </p>
            
            <div className="mb-8 relative group cursor-pointer" onClick={() => copyToClipboard(activeQRProfile.address)}>
              <QRCodeMock value={activeQRProfile.address} />
              <div className="mt-4 inline-flex items-center justify-center px-3 py-1 bg-slate-100 rounded-full text-xs font-mono text-slate-600 group-hover:bg-slate-200 transition-colors">
                {activeQRProfile.address}
                <Copy size={12} className="ml-2 text-slate-400" />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <Button onClick={() => copyToClipboard(activeQRProfile.address)} variant="secondary" icon={Copy} className="w-full">
                Copy Address
              </Button>
              <Button onClick={() => showToast("Payment link copied!")} variant="primary" icon={Share2} className="w-full">
                Share Link
              </Button>
            </div>
          </div>
        )}
      </Modal>

    </div>
  );
}