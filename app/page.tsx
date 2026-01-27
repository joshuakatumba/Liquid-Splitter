"use client";


import React, { useState, useEffect } from 'react';
import { useWallet } from '../lib/walletContext';
import {
  Wallet,
  Users,
  Plus,
  Copy,
  Share2,
  Check,
  Edit2,
  Trash2,
  QrCode,
  LogOut,
  Send
} from 'lucide-react';
import { Button } from '../components/Button';
import { Modal } from '../components/Modal';
import { QRCodeMock } from '../components/QRCodeMock';
import { LandingView } from '../components/LandingView';
import { CreateProfileForm } from '../components/CreateProfileForm';
import { WalletButton } from '../components/WalletButton';
import { SendPaymentModal } from '../components/SendPaymentModal';
import { Profile, Beneficiary } from '../components/types';
import { supabase } from '../lib/supabaseClient';
import {
  signInWithGoogle,
  signOut as supabaseSignOut,
  subscribeToProfiles,
  createProfile as createSupabaseProfile,
  deleteProfile as deleteSupabaseProfile
} from '../lib/supabaseService';
import type { User } from '@supabase/supabase-js';

import { deploySplitterContract } from '../lib/contractService';

export default function Home() {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);

  const { isConnected, walletType } = useWallet();
  const [profiles, setProfiles] = useState<Profile[]>([]);
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);
  const [activeQRProfile, setActiveQRProfile] = useState<Profile | null>(null);
  const [sendModalProfile, setSendModalProfile] = useState<Profile | null>(null);
  const [toast, setToast] = useState<string | null>(null);

  // Supabase Authentication effect
  useEffect(() => {
    // Get initial session
    supabase.auth.getSession().then(({ data: { session } }) => {
      setUser(session?.user ?? null);
      setLoading(false);
    });

    // Listen for changes
    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
      setUser(session?.user ?? null);
      setLoading(false);
    });

    return () => subscription.unsubscribe();
  }, []);

  // Firestore real-time listener effect
  useEffect(() => {
    if (!user) return;

    const unsubscribe = subscribeToProfiles(user.id, (updatedProfiles) => {
      setProfiles(updatedProfiles);
    });

    return () => unsubscribe();
  }, [user]);

  const handleSignIn = async () => {
    // Auth is handled by LandingView, this just shows feedback if needed
    // But usually onAuthStateChange handles the transition
    // We can just show a welcome toast if we want, or do nothing.
    // For now, let's just log or minimal toast.
    showToast("Welcome back!");
  };

  const handleSignOut = async () => {
    try {
      await supabaseSignOut();
      showToast("Signed out successfully!");
    } catch (error) {
      console.error("Error signing out:", error);
      showToast("Failed to sign out.");
    }
  };

  const handleCreateProfile = async (data: { name: string; beneficiaries: Beneficiary[] }) => {
    if (!user) {
      showToast("Please sign in first.");
      return;
    }

    if (!isConnected || !walletType) {
      showToast("Please connect your wallet first.");
      return;
    }

    // Set some loading state if possible, or just use toast
    showToast("Deploying contract... Please confirm transaction.", true);

    try {
      // 1. Deploy Smart Contract
      const deployResult = await deploySplitterContract(walletType, data.beneficiaries);

      // 2. Create Profile in Supabase
      const newProfile = {
        name: data.name,
        address: deployResult.address,
        beneficiaries: data.beneficiaries
      };

      await createSupabaseProfile(user.id, newProfile);

      setIsCreateModalOpen(false);
      showToast("Split contract deployed successfully!");
    } catch (error: any) {
      console.error("Error creating profile:", error);
      // Properly extract error message
      let errorMessage = "Failed to deploy contract.";
      if (error instanceof Error) {
        errorMessage = error.message;
      } else if (typeof error === 'string') {
        errorMessage = error;
      } else if (error?.message) {
        errorMessage = error.message;
      } else if (error?.reason) {
        // ethers.js errors often have a 'reason' property
        errorMessage = error.reason;
      }
      showToast(errorMessage);
    }
  };

  const handleDeleteProfile = async (id: string) => {
    if (!user) {
      showToast("Please sign in first.");
      return;
    }

    if (confirm("Are you sure you want to delete this profile?")) {
      try {
        await deleteSupabaseProfile(user.id, id);
        showToast("Profile deleted.");
      } catch (error) {
        console.error("Error deleting profile:", error);
        showToast("Failed to delete profile. Please try again.");
      }
    }
  };

  const showToast = (message: string, persist = false) => {
    setToast(message);
    if (!persist) {
      setTimeout(() => setToast(null), 3000);
    }
  };

  const copyToClipboard = (text: string) => {
    navigator.clipboard.writeText(text);
    showToast("Address copied to clipboard!");
  };

  // Loading state
  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-50">
        <div className="text-center">
          <div className="w-12 h-12 border-4 border-blue-600 border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
          <p className="text-slate-600 font-medium">Loading...</p>
        </div>
      </div>
    );
  }

  // Show landing page if not signed in
  if (!user) {
    return <LandingView onConnect={handleSignIn} />;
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
            <div className="w-8 h-8 relative mr-2">
              <img
                src="/logo.png"
                alt="Liquid Splitter Logo"
                className="w-full h-full object-contain rounded-lg"
              />
            </div>
            <span className="font-bold text-lg tracking-tight text-slate-800 hidden sm:block">Liquid Splitter</span>
          </div>

          <div className="flex items-center space-x-4">
            {/* User Profile */}
            <div className="flex items-center gap-3">
              {user.user_metadata?.avatar_url && (
                <img
                  src={user.user_metadata.avatar_url}
                  alt={user.user_metadata?.full_name || 'User'}
                  className="w-8 h-8 rounded-full border-2 border-slate-200"
                />
              )}
              <div className="hidden md:block text-left">
                <p className="text-sm font-medium text-slate-700">{user.user_metadata?.full_name || 'User'}</p>
                <p className="text-xs text-slate-500">{user.email}</p>
              </div>
            </div>

            {/* Network Indicator */}
            <div className="hidden md:flex items-center text-xs text-slate-500 bg-slate-100 px-3 py-1.5 rounded-full border border-slate-200">
              <span className="w-2 h-2 bg-green-500 rounded-full mr-2 animate-pulse"></span>
              Mainnet
            </div>

            {/* Wallet Connection */}
            <WalletButton />

            {/* Sign Out Button */}
            <button
              onClick={handleSignOut}
              className="flex items-center space-x-2 bg-slate-100 hover:bg-slate-200 text-slate-700 px-4 py-2 rounded-lg text-sm font-medium transition-colors"
            >
              <LogOut size={16} className="text-slate-500" />
              <span className="hidden sm:inline">Sign Out</span>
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
            <Button onClick={() => setIsCreateModalOpen(true)} className="bg-white/20 hover:bg-white/30 text-white backdrop-blur-md border border-white/20 shadow-lg transition-all">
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
                      <Button
                        variant="primary"
                        onClick={() => setSendModalProfile(profile)}
                        className="text-xs h-9"
                      >
                        <Send size={14} className="mr-2" /> Send Payment
                      </Button>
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

      {/* Send Payment Modal */}
      {sendModalProfile && (
        <SendPaymentModal
          isOpen={!!sendModalProfile}
          onClose={() => setSendModalProfile(null)}
          profile={sendModalProfile}
        />
      )}

    </div>
  );
}
