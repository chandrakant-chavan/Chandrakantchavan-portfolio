import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Lock,
  Unlock,
  KeyRound,
  Eye,
  EyeOff,
  AlertCircle,
  ShieldCheck,
  ChevronRight,
  Sparkles
} from 'lucide-react';
import { verifyPassword } from '../utils/security';

export default function BiometricAuthModal({ onAuthenticated }) {
  const [passwordInput, setPasswordInput] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  const handlePasswordSubmit = async (e) => {
    e.preventDefault();
    setErrorMessage('');

    if (!passwordInput.trim()) {
      setErrorMessage('Please enter your master password.');
      return;
    }

    setIsLoading(true);
    try {
      const isValid = await verifyPassword(passwordInput);
      if (isValid) {
        onAuthenticated();
      } else {
        setErrorMessage('Incorrect master password. Access denied.');
        setPasswordInput('');
      }
    } catch {
      setErrorMessage('Authentication error. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#030712] text-slate-100 flex items-center justify-center p-4 sm:p-6 relative overflow-hidden font-sans selection:bg-amber-500/30 selection:text-amber-300">
      {/* Background Ambient Glows & Grid */}
      <div className="absolute inset-0 pointer-events-none overflow-hidden">
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] bg-gradient-to-tr from-amber-500/15 via-yellow-500/10 to-orange-500/5 rounded-full blur-[130px]" />
        <div
          className="absolute inset-0 opacity-[0.035]"
          style={{
            backgroundImage:
              'linear-gradient(rgba(245, 158, 11, 0.4) 1px, transparent 1px), linear-gradient(90deg, rgba(245, 158, 11, 0.4) 1px, transparent 1px)',
            backgroundSize: '48px 48px'
          }}
        />
      </div>

      {/* Main Glassmorphic Card Container */}
      <motion.div
        initial={{ opacity: 0, scale: 0.94, y: 20 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        transition={{ duration: 0.4, ease: [0.16, 1, 0.3, 1] }}
        className="w-full max-w-[440px] relative z-10"
      >
        {/* Subtle Gradient Border Shell */}
        <div className="p-0.5 rounded-[32px] bg-gradient-to-b from-amber-500/40 via-amber-500/10 to-white/5 shadow-[0_20px_70px_-10px_rgba(0,0,0,0.8),0_0_50px_rgba(245,158,11,0.12)]">
          <div className="rounded-[30px] bg-slate-950/90 backdrop-blur-3xl p-7 sm:p-10 flex flex-col">
            
            {/* Header Icon & Brand Badge */}
            <div className="flex flex-col items-center text-center mb-7">
              {/* Refined Glowing Lock Orb */}
              <div className="relative mb-5 group">
                <div className="absolute -inset-2 bg-gradient-to-r from-amber-500 to-yellow-500 rounded-2xl blur-lg opacity-40 group-hover:opacity-60 transition-opacity" />
                <div className="relative w-16 h-16 rounded-2xl bg-gradient-to-b from-slate-900 to-slate-950 border border-amber-500/40 p-0.5 flex items-center justify-center shadow-2xl">
                  <div className="w-full h-full rounded-[14px] bg-gradient-to-br from-amber-500/20 via-transparent to-amber-500/5 flex items-center justify-center">
                    <KeyRound className="w-7 h-7 text-amber-400 drop-shadow-[0_2px_10px_rgba(245,158,11,0.5)]" />
                  </div>
                </div>
                {/* Status Dot */}
                <span className="absolute -bottom-1 -right-1 flex h-3.5 w-3.5">
                  <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75" />
                  <span className="relative inline-flex rounded-full h-3.5 w-3.5 bg-emerald-500 border-2 border-slate-950" />
                </span>
              </div>

              {/* Tag Pill */}
              <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[10px] font-mono font-bold tracking-widest uppercase bg-amber-500/10 text-amber-400 border border-amber-500/25 mb-3 shadow-sm">
                <ShieldCheck size={12} className="text-amber-400" />
                <span>Executive Studio Access</span>
              </div>

              {/* Title & Description */}
              <h1 className="text-2xl sm:text-3xl font-black font-display text-white tracking-tight mb-2">
                Portfolio Control Studio
              </h1>
              <p className="text-xs sm:text-sm text-slate-400 leading-relaxed max-w-[320px]">
                Enter master password to access Chandrakant Chavan's live management suite.
              </p>
            </div>

            {/* Form */}
            <form onSubmit={handlePasswordSubmit} className="space-y-4">
              <div className="space-y-2">
                <div className="flex justify-between items-center text-xs">
                  <label className="font-semibold text-slate-300 font-sans tracking-wide">
                    Master Password
                  </label>
                  <span className="text-[10px] font-mono text-slate-500">256-Bit Encrypted</span>
                </div>

                {/* Sleek Input Container with Lock Icon & Inside Eye Toggle */}
                <div className="relative flex items-center rounded-2xl bg-slate-900/90 border border-slate-800 hover:border-slate-700 focus-within:border-amber-500/80 focus-within:ring-4 focus-within:ring-amber-500/15 focus-within:bg-slate-950 transition-all duration-300 shadow-inner group">
                  <div className="pl-4 pr-1 text-slate-500 group-focus-within:text-amber-400 transition-colors shrink-0">
                    <Lock size={17} />
                  </div>

                  <input
                    type={showPassword ? 'text' : 'password'}
                    value={passwordInput}
                    onChange={(e) => {
                      setPasswordInput(e.target.value);
                      setErrorMessage('');
                    }}
                    placeholder="Enter confidential password"
                    autoFocus
                    className="w-full bg-transparent text-white text-sm sm:text-base py-3.5 px-3 outline-none font-mono tracking-wider placeholder:text-slate-600 placeholder:font-sans placeholder:tracking-normal"
                  />

                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="pr-4 pl-2 text-slate-500 hover:text-amber-400 transition-colors cursor-pointer shrink-0"
                    aria-label={showPassword ? 'Hide password' : 'Show password'}
                  >
                    {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                  </button>
                </div>
              </div>

              {/* Error Alert */}
              <AnimatePresence>
                {errorMessage && (
                  <motion.div
                    initial={{ opacity: 0, y: -6 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -6 }}
                    className="flex items-center gap-2 p-3 bg-red-950/40 border border-red-800/60 rounded-xl text-xs text-red-300 font-medium leading-tight"
                  >
                    <AlertCircle size={15} className="text-red-400 shrink-0" />
                    <span>{errorMessage}</span>
                  </motion.div>
                )}
              </AnimatePresence>

              {/* Submit CTA Button */}
              <button
                type="submit"
                disabled={isLoading}
                className="w-full py-4 px-6 bg-gradient-to-r from-amber-500 via-amber-400 to-yellow-500 hover:from-amber-600 hover:via-amber-500 hover:to-yellow-600 text-slate-950 font-black font-display text-sm tracking-tight rounded-2xl shadow-[0_10px_30px_rgba(245,158,11,0.25)] hover:shadow-[0_14px_40px_rgba(245,158,11,0.4)] hover:scale-[1.01] active:scale-[0.98] transition-all duration-300 cursor-pointer flex items-center justify-center gap-2.5 disabled:opacity-50 mt-1"
              >
                <span>{isLoading ? 'Authenticating...' : 'Unlock Management Studio'}</span>
                <ChevronRight size={18} className="translate-x-0 group-hover:translate-x-1 transition-transform" />
              </button>
            </form>

            {/* Bottom Security Info */}
            <div className="mt-8 pt-5 border-t border-slate-900 flex items-center justify-between text-[11px] text-slate-500 font-mono">
              <span className="flex items-center gap-1.5 text-slate-400">
                <Sparkles size={12} className="text-amber-400" />
                <span>Zero-Trust Protocol</span>
              </span>
              <span>v2.0 Standalone</span>
            </div>

          </div>
        </div>
      </motion.div>
    </div>
  );
}
