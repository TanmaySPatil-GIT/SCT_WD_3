import React, { useState } from 'react';
import { Sparkles, Mail, Lock, UserCheck, AlertTriangle, ArrowRight, Shield, User } from 'lucide-react';

export default function AuthScreen({
  authError,
  onSignInWithEmail,
  onSignUpWithEmail,
  onSignInWithGoogle,
  onSignInAsGuest,
  onClearError,
}) {
  const [mode, setMode] = useState('signin'); // 'signin' | 'signup'
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [name, setName] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [localValidationError, setLocalValidationError] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLocalValidationError('');

    if (mode === 'signup') {
      if (password.length < 6) {
        setLocalValidationError('Password must be at least 6 characters long.');
        return;
      }
      if (password !== confirmPassword) {
        setLocalValidationError('Passwords do not match.');
        return;
      }
    }

    setIsSubmitting(true);
    let success = false;

    if (mode === 'signin') {
      success = await onSignInWithEmail(email, password);
    } else {
      success = await onSignUpWithEmail(email, password, confirmPassword, name);
    }

    setIsSubmitting(false);
  };

  const handleGoogleClick = async () => {
    setLocalValidationError('');
    setIsSubmitting(true);
    await onSignInWithGoogle();
    setIsSubmitting(false);
  };

  const handleGuestClick = async () => {
    setLocalValidationError('');
    setIsSubmitting(true);
    await onSignInAsGuest();
    setIsSubmitting(false);
  };

  const displayedError = localValidationError || authError;

  return (
    <div className="w-full max-w-md mx-auto animate-pop-in z-10 relative">
      <div className="glass-panel rounded-3xl p-6 sm:p-8 border border-slate-700/50 shadow-2xl relative overflow-hidden">
        {/* Top Decorative Header Accent */}
        <div className="absolute top-0 left-0 right-0 h-1 bg-gradient-to-r from-[#00E5FF] via-[#FFB84D] to-[#FF5D5D]" />

        {/* Branding & Title */}
        <div className="text-center mb-6">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full glass-panel text-xs font-mono text-[#FFB84D] border border-amber-500/30 mb-3">
            <Sparkles className="w-3.5 h-3.5" />
            <span>WELCOME TO DUEL ARENA</span>
          </div>
          <h1 className="font-display font-extrabold text-3xl sm:text-4xl text-slate-100 tracking-wider">
            {mode === 'signin' ? 'SIGN IN' : 'CREATE ACCOUNT'}
          </h1>
          <p className="text-slate-400 text-xs sm:text-sm mt-1 font-body">
            {mode === 'signin'
              ? 'Enter your credentials to access your player profile'
              : 'Join the arena and track your online stats'}
          </p>
        </div>

        {/* Auth Error Banner / Card */}
        {displayedError && (
          <div className="mb-5 p-3.5 rounded-2xl bg-rose-500/10 border border-rose-500/30 text-rose-300 flex items-start gap-3 text-xs animate-shake">
            <AlertTriangle className="w-5 h-5 text-rose-400 shrink-0 mt-0.5" />
            <div className="flex-1">
              <p className="font-mono font-bold text-rose-200">AUTHENTICATION ERROR</p>
              <p className="mt-0.5 text-slate-300">{displayedError}</p>
            </div>
            <button
              type="button"
              onClick={() => {
                setLocalValidationError('');
                if (onClearError) onClearError();
              }}
              className="text-slate-400 hover:text-slate-200 text-base leading-none"
            >
              &times;
            </button>
          </div>
        )}

        {/* Sign In / Sign Up Mode Switcher Tabs */}
        <div className="flex rounded-2xl bg-slate-900/60 p-1 mb-6 border border-slate-800">
          <button
            type="button"
            onClick={() => {
              setMode('signin');
              setLocalValidationError('');
              if (onClearError) onClearError();
            }}
            className={`flex-1 py-2 text-xs font-mono font-bold rounded-xl transition-all ${
              mode === 'signin'
                ? 'bg-[#00E5FF]/10 text-[#00E5FF] border border-[#00E5FF]/40 shadow-lg'
                : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            SIGN IN
          </button>
          <button
            type="button"
            onClick={() => {
              setMode('signup');
              setLocalValidationError('');
              if (onClearError) onClearError();
            }}
            className={`flex-1 py-2 text-xs font-mono font-bold rounded-xl transition-all ${
              mode === 'signup'
                ? 'bg-[#FF5D5D]/10 text-[#FF5D5D] border border-[#FF5D5D]/40 shadow-lg'
                : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            SIGN UP
          </button>
        </div>

        {/* Email + Password Form */}
        <form onSubmit={handleSubmit} className="space-y-4">
          {mode === 'signup' && (
            <div>
              <label className="block text-xs font-mono font-semibold text-slate-300 mb-1.5">
                DISPLAY NAME (OPTIONAL)
              </label>
              <div className="relative">
                <User className="w-4 h-4 text-slate-500 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="e.g. CyberKnight"
                  className="w-full bg-slate-900/80 border border-slate-800 focus:border-[#00E5FF] text-slate-100 placeholder-slate-600 rounded-xl pl-10 pr-4 py-2.5 text-sm font-body outline-none transition-colors"
                />
              </div>
            </div>
          )}

          <div>
            <label className="block text-xs font-mono font-semibold text-slate-300 mb-1.5">
              EMAIL ADDRESS
            </label>
            <div className="relative">
              <Mail className="w-4 h-4 text-slate-500 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="name@example.com"
                className="w-full bg-slate-900/80 border border-slate-800 focus:border-[#00E5FF] text-slate-100 placeholder-slate-600 rounded-xl pl-10 pr-4 py-2.5 text-sm font-body outline-none transition-colors"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-mono font-semibold text-slate-300 mb-1.5">
              PASSWORD
            </label>
            <div className="relative">
              <Lock className="w-4 h-4 text-slate-500 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="password"
                required
                minLength={6}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                className="w-full bg-slate-900/80 border border-slate-800 focus:border-[#00E5FF] text-slate-100 placeholder-slate-600 rounded-xl pl-10 pr-4 py-2.5 text-sm font-body outline-none transition-colors"
              />
            </div>
          </div>

          {mode === 'signup' && (
            <div>
              <label className="block text-xs font-mono font-semibold text-slate-300 mb-1.5">
                CONFIRM PASSWORD
              </label>
              <div className="relative">
                <Lock className="w-4 h-4 text-slate-500 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="password"
                  required
                  minLength={6}
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  placeholder="••••••••"
                  className="w-full bg-slate-900/80 border border-slate-800 focus:border-[#FF5D5D] text-slate-100 placeholder-slate-600 rounded-xl pl-10 pr-4 py-2.5 text-sm font-body outline-none transition-colors"
                />
              </div>
            </div>
          )}

          {/* Submit Button */}
          <button
            type="submit"
            disabled={isSubmitting}
            className={`w-full py-3 px-4 rounded-xl font-mono font-bold text-sm tracking-wider flex items-center justify-center gap-2 transition-all ${
              mode === 'signin'
                ? 'bg-gradient-to-r from-[#00E5FF] to-cyan-600 text-slate-950 hover:brightness-110 shadow-lg shadow-cyan-500/20'
                : 'bg-gradient-to-r from-[#FF5D5D] to-rose-600 text-white hover:brightness-110 shadow-lg shadow-rose-500/20'
            } disabled:opacity-50`}
          >
            {isSubmitting ? (
              <span>PROCESSING...</span>
            ) : mode === 'signin' ? (
              <>
                <span>SIGN IN</span>
                <ArrowRight className="w-4 h-4" />
              </>
            ) : (
              <>
                <span>CREATE ACCOUNT</span>
                <UserCheck className="w-4 h-4" />
              </>
            )}
          </button>
        </form>

        {/* Divider */}
        <div className="relative my-6 text-center">
          <div className="absolute inset-0 flex items-center">
            <div className="w-full border-t border-slate-800" />
          </div>
          <span className="relative bg-[#12161F] px-3 font-mono text-[10px] text-slate-500 tracking-widest">
            OR CONTINUE WITH
          </span>
        </div>

        {/* Social & Guest Buttons */}
        <div className="space-y-3">
          {/* Google Sign-In Button */}
          <button
            type="button"
            disabled={isSubmitting}
            onClick={handleGoogleClick}
            className="w-full py-2.5 px-4 rounded-xl glass-button text-slate-200 hover:text-white font-mono text-xs font-semibold flex items-center justify-center gap-3 border border-slate-700/60"
          >
            <svg className="w-4 h-4" viewBox="0 0 24 24">
              <path
                fill="#EA4335"
                d="M12 5c1.6 0 3 .6 4.1 1.6l3.1-3.1C17.3 1.7 14.8 1 12 1 7.5 1 3.7 3.6 1.9 7.3l3.7 2.9C6.5 7.4 9 5 12 5z"
              />
              <path
                fill="#4285F4"
                d="M23.5 12.3c0-.8-.1-1.6-.2-2.3H12v4.5h6.5c-.3 1.5-1.1 2.8-2.4 3.7l3.7 2.9c2.2-2 3.7-5 3.7-8.8z"
              />
              <path
                fill="#FBBC05"
                d="M5.6 14.8c-.2-.7-.4-1.5-.4-2.30 1.5.2 2.3.4 3l-3.7-2.9C1 14.4 1 17 2.8 19.3l3.7-2.9c-.6-.5-1.1-1.2-1.4-2.1z"
              />
              <path
                fill="#34A853"
                d="M12 23c3.2 0 6-1.1 8-3l-3.7-2.9c-1.1.7-2.5 1.2-4.3 1.2-3 0-5.5-2.4-6.4-5.2L1.9 16C3.7 19.7 7.5 23 12 23z"
              />
            </svg>
            <span>Continue with Google</span>
          </button>

          {/* Guest Login Option */}
          <button
            type="button"
            disabled={isSubmitting}
            onClick={handleGuestClick}
            className="w-full py-2.5 px-4 rounded-xl glass-button text-slate-400 hover:text-slate-200 font-mono text-xs flex items-center justify-center gap-2 border border-slate-800"
          >
            <Shield className="w-3.5 h-3.5 text-slate-500" />
            <span>Continue as Guest (Anonymous)</span>
          </button>
        </div>

        {/* Toggle Footer Link */}
        <div className="mt-6 text-center">
          <button
            type="button"
            onClick={() => {
              setMode(mode === 'signin' ? 'signup' : 'signin');
              setLocalValidationError('');
              if (onClearError) onClearError();
            }}
            className="text-xs font-mono text-slate-400 hover:text-[#00E5FF] transition-colors underline underline-offset-4"
          >
            {mode === 'signin'
              ? "Don't have an account? Sign Up"
              : 'Already have an account? Sign In'}
          </button>
        </div>
      </div>
    </div>
  );
}
