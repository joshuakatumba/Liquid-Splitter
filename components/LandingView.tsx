import React, { useState } from 'react';
import { ShieldCheck, Mail, Lock, ArrowRight, Loader2 } from 'lucide-react';
import { signInWithGoogle, signInWithEmail, signUpWithEmail } from '../lib/supabaseService';

interface LandingViewProps {
    onConnect?: () => void; // Kept for compatibility, though we handle logic internally mostly
}

export const LandingView: React.FC<LandingViewProps> = ({ onConnect }) => {
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [isSignUp, setIsSignUp] = useState(false);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const [message, setMessage] = useState<string | null>(null);

    const handleGoogleSignIn = async () => {
        setLoading(true);
        setError(null);
        try {
            await signInWithGoogle();
            if (onConnect) onConnect();
        } catch (err: any) {
            setError(err.message || 'Failed to sign in with Google');
        } finally {
            setLoading(false);
        }
    };

    const handleEmailAuth = async (e: React.FormEvent) => {
        e.preventDefault();
        setLoading(true);
        setError(null);
        setMessage(null);

        try {
            if (isSignUp) {
                const { user } = await signUpWithEmail(email, password);
                if (user && user.identities && user.identities.length === 0) {
                    setError("This email is already registered.");
                } else {
                    setMessage("Please check your email to confirm your account.");
                }
            } else {
                await signInWithEmail(email, password);
                if (onConnect) onConnect();
            }
        } catch (err: any) {
            setError(err.message || 'Authentication failed');
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="flex flex-col items-center justify-center py-20 px-4 text-center">
            <div className="w-24 h-24 mb-6 relative">
                <img
                    src="/logo.png"
                    alt="Liquid Splitter Logo"
                    className="w-full h-full object-contain"
                />
            </div>
            <h1 className="text-4xl font-extrabold text-slate-900 dark:text-white mb-4 tracking-tight">
                Automated Payment Splitting
            </h1>
            <p className="text-lg text-slate-500 dark:text-slate-300 max-w-xl mb-8">
                Effortlessly distribute incoming liquid payments to partners, staff, and vendors.
                Smart contracts ensure trustless, instant execution.
            </p>

            <div className="w-full max-w-md bg-white dark:bg-slate-800 p-8 rounded-2xl shadow-xl border border-slate-100 dark:border-slate-700">
                {/* Auth Tabs */}
                <div className="flex mb-6 bg-slate-100 dark:bg-slate-900 p-1 rounded-lg">
                    <button
                        onClick={() => { setIsSignUp(false); setError(null); setMessage(null); }}
                        className={`flex-1 py-2 text-sm font-medium rounded-md transition-all ${!isSignUp ? 'bg-white dark:bg-slate-800 text-slate-900 dark:text-white shadow-sm' : 'text-slate-500 hover:text-slate-700'}`}
                    >
                        Sign In
                    </button>
                    <button
                        onClick={() => { setIsSignUp(true); setError(null); setMessage(null); }}
                        className={`flex-1 py-2 text-sm font-medium rounded-md transition-all ${isSignUp ? 'bg-white dark:bg-slate-800 text-slate-900 dark:text-white shadow-sm' : 'text-slate-500 hover:text-slate-700'}`}
                    >
                        Sign Up
                    </button>
                </div>

                {error && (
                    <div className="mb-4 p-3 bg-red-50 text-red-600 text-sm rounded-lg flex items-center text-left">
                        <ShieldCheck className="w-4 h-4 mr-2 flex-shrink-0" />
                        {error}
                    </div>
                )}

                {message && (
                    <div className="mb-4 p-3 bg-green-50 text-green-600 text-sm rounded-lg flex items-center text-left">
                        <ShieldCheck className="w-4 h-4 mr-2 flex-shrink-0" />
                        {message}
                    </div>
                )}

                <form onSubmit={handleEmailAuth} className="space-y-4 text-left">
                    <div>
                        <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">Email Address</label>
                        <div className="relative">
                            <Mail className="absolute left-3 top-2.5 h-5 w-5 text-slate-400" />
                            <input
                                type="email"
                                required
                                value={email}
                                onChange={(e) => setEmail(e.target.value)}
                                className="w-full pl-10 pr-4 py-2 bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none transition-all"
                                placeholder="name@example.com"
                            />
                        </div>
                    </div>
                    <div>
                        <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">Password</label>
                        <div className="relative">
                            <Lock className="absolute left-3 top-2.5 h-5 w-5 text-slate-400" />
                            <input
                                type="password"
                                required
                                value={password}
                                onChange={(e) => setPassword(e.target.value)}
                                className="w-full pl-10 pr-4 py-2 bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none transition-all"
                                placeholder="••••••••"
                                minLength={6}
                            />
                        </div>
                    </div>

                    <button
                        type="submit"
                        disabled={loading}
                        className="w-full flex items-center justify-center bg-blue-600 hover:bg-blue-700 text-white py-2.5 rounded-lg font-medium transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                    >
                        {loading ? <Loader2 className="animate-spin w-5 h-5" /> : (
                            <>
                                {isSignUp ? 'Create Account' : 'Sign In'}
                                <ArrowRight className="ml-2 w-4 h-4" />
                            </>
                        )}
                    </button>
                </form>

                <div className="my-6 flex items-center">
                    <div className="flex-1 border-t border-slate-200 dark:border-slate-700"></div>
                    <span className="px-4 text-xs text-slate-400 font-medium">OR</span>
                    <div className="flex-1 border-t border-slate-200 dark:border-slate-700"></div>
                </div>

                {/* Google Sign-In Button */}
                <button
                    onClick={handleGoogleSignIn}
                    disabled={loading}
                    className="w-full flex items-center justify-center gap-3 bg-white dark:bg-slate-800 text-slate-700 dark:text-white px-6 py-2.5 rounded-lg font-medium shadow-sm hover:shadow active:scale-[0.98] transition-all duration-200 border border-slate-200 dark:border-slate-700 hover:border-slate-300"
                >
                    <svg className="w-5 h-5" viewBox="0 0 24 24">
                        <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" />
                        <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" />
                        <path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" />
                        <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" />
                    </svg>
                    <span>Continue with Google</span>
                </button>
            </div>


            <div className="grid grid-cols-1 md:grid-cols-3 gap-8 mt-16 max-w-4xl w-full">
                {[
                    { title: "Define Rules", desc: "Set exact percentages for each beneficiary." },
                    { title: "Deploy Contract", desc: "Launch a unique smart contract for each split profile." },
                    { title: "Get Paid", desc: "Share one link. Funds are auto-split instantly." }
                ].map((feat, i) => (
                    <div key={i} className="bg-slate-50 dark:bg-white/10 dark:backdrop-blur-sm p-6 rounded-xl border border-slate-100 dark:border-white/10">
                        <h3 className="font-bold text-slate-800 dark:text-white mb-2">{feat.title}</h3>
                        <p className="text-sm text-slate-500 dark:text-slate-300">{feat.desc}</p>
                    </div>
                ))}
            </div>
        </div>
    );
};
