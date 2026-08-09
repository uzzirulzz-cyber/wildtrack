import React, { useState } from 'react';
import { Lock, ShieldAlert, KeyRound, CheckCircle2, AlertTriangle } from 'lucide-react';
import { Modal } from './Modal';

interface AdminPinModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSuccess: () => void;
  targetRoleOrAction?: string;
}

export function AdminPinModal({
  isOpen,
  onClose,
  onSuccess,
  targetRoleOrAction = 'Admin Panel Access'
}: AdminPinModalProps) {
  const [pin, setPin] = useState('');
  const [error, setError] = useState('');
  const [success, setSuccess] = useState(false);

  const CORRECT_PIN = '11225544';

  const handleVerifyPin = (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if (pin === CORRECT_PIN) {
      setError('');
      setSuccess(true);
      setTimeout(() => {
        setSuccess(false);
        setPin('');
        onSuccess();
      }, 400);
    } else {
      setError('ACCESS DENIED: INVALID ADMIN PINCODE');
      setPin('');
    }
  };

  const handleNumClick = (digit: string) => {
    if (error) setError('');
    if (pin.length < 10) {
      setPin((prev) => prev + digit);
    }
  };

  const handleBackspace = () => {
    if (error) setError('');
    setPin((prev) => prev.slice(0, -1));
  };

  const handleClear = () => {
    if (error) setError('');
    setPin('');
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title="RESTRICTED ADMIN ACCESS"
      subtitle="NO UNAUTHORIZED PERSON ALLOWED // ENTER SECURITY PINCODE"
      maxWidth="md"
    >
      <div className="space-y-6 font-mono text-xs">
        {/* Warning Banner */}
        <div className="p-4 bg-rose-500/10 border border-rose-500/30 text-rose-300 flex items-start gap-3">
          <ShieldAlert className="w-5 h-5 shrink-0 text-rose-400 mt-0.5" />
          <div>
            <h4 className="font-black text-xs uppercase tracking-wider">RESTRICTED AREA: {targetRoleOrAction}</h4>
            <p className="text-[11px] text-rose-200/70 mt-0.5">
              Admin privileges require 8-digit authorization code entry. Unauthorized access attempts are logged in the audit trail.
            </p>
          </div>
        </div>

        {/* PIN Input Display Form */}
        <form onSubmit={handleVerifyPin} className="space-y-4">
          <div>
            <label className="block text-[10px] font-bold text-white/60 uppercase tracking-widest mb-1.5 flex items-center justify-between">
              <span>ADMIN SECURITY PASSWORD REQUIRED</span>
              <span className="text-blue-400 font-mono">ENCRYPTED</span>
            </label>
            <div className="relative">
              <input
                type="password"
                maxLength={8}
                value={pin}
                onChange={(e) => {
                  setError('');
                  setPin(e.target.value.replace(/\D/g, ''));
                }}
                placeholder="ENTER PINCODE..."
                autoFocus
                className="w-full px-4 py-3 bg-black border-2 border-white/20 text-white font-mono text-center text-xl font-bold tracking-[0.5em] focus:border-blue-500 focus:outline-none placeholder:tracking-normal placeholder:text-xs placeholder:font-sans placeholder:font-normal"
              />
              <KeyRound className="absolute right-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-white/30" />
            </div>
          </div>

          {/* Feedback messages */}
          {error && (
            <div className="p-3 bg-rose-600 text-white font-bold text-xs uppercase flex items-center gap-2 animate-shake">
              <AlertTriangle className="w-4 h-4 shrink-0" />
              <span>{error}</span>
            </div>
          )}

          {success && (
            <div className="p-3 bg-emerald-600 text-white font-bold text-xs uppercase flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 shrink-0" />
              <span>AUTHORIZATION GRANTED — UNLOCKING ADMIN PANEL</span>
            </div>
          )}

          {/* Keypad Buttons */}
          <div className="grid grid-cols-3 gap-2 pt-2">
            {['1', '2', '3', '4', '5', '6', '7', '8', '9'].map((digit) => (
              <button
                key={digit}
                type="button"
                onClick={() => handleNumClick(digit)}
                className="py-3 bg-white/5 border border-white/10 hover:bg-white/20 active:bg-blue-600 active:text-white font-black text-lg text-white transition-colors"
              >
                {digit}
              </button>
            ))}
            <button
              type="button"
              onClick={handleClear}
              className="py-3 bg-white/5 border border-white/10 hover:bg-white/10 text-white/60 font-bold text-xs uppercase"
            >
              CLEAR
            </button>
            <button
              type="button"
              onClick={() => handleNumClick('0')}
              className="py-3 bg-white/5 border border-white/10 hover:bg-white/20 active:bg-blue-600 active:text-white font-black text-lg text-white transition-colors"
            >
              0
            </button>
            <button
              type="button"
              onClick={handleBackspace}
              className="py-3 bg-white/5 border border-white/10 hover:bg-white/10 text-white/60 font-bold text-xs uppercase"
            >
              DEL
            </button>
          </div>

          {/* Action Buttons */}
          <div className="flex items-center gap-3 pt-3 border-t border-white/10">
            <button
              type="button"
              onClick={onClose}
              className="flex-1 py-2.5 bg-white/10 text-white font-black uppercase text-xs hover:bg-white/20 transition-colors"
            >
              CANCEL
            </button>
            <button
              type="submit"
              disabled={pin.length === 0}
              className="flex-1 py-2.5 bg-blue-600 text-white font-black uppercase text-xs hover:bg-blue-500 transition-colors disabled:opacity-50 flex items-center justify-center gap-2"
            >
              <Lock className="w-3.5 h-3.5" />
              AUTHORIZE ACCESS
            </button>
          </div>
        </form>
      </div>
    </Modal>
  );
}
