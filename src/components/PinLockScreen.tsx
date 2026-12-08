import React, { useState } from 'react';
import { Delete, Fingerprint, Lock } from 'lucide-react';
import type { Language, SecuritySettings } from '../types';
import { TRANSLATIONS } from '../i18n/translations';
import { hashPin, verifyBiometricCredential } from '../utils/storage';

interface PinLockScreenProps {
  language: Language;
  security: SecuritySettings;
  onUnlock: () => void;
}

export const PinLockScreen: React.FC<PinLockScreenProps> = ({
  language,
  security,
  onUnlock,
}) => {
  const t = TRANSLATIONS[language];
  const [entered, setEntered] = useState('');
  const [error, setError] = useState(false);
  const [verifyingBio, setVerifyingBio] = useState(false);

  const handleDigit = async (digit: string) => {
    if (entered.length >= 4) return;
    const next = entered + digit;
    setEntered(next);
    setError(false);

    if (next.length === 4 && security.pinSalt && security.pinHash) {
      const candidate = await hashPin(next, security.pinSalt);
      if (candidate === security.pinHash) {
        onUnlock();
      } else {
        setError(true);
        window.setTimeout(() => setEntered(''), 450);
      }
    }
  };

  const handleBackspace = () => {
    setError(false);
    setEntered((prev) => prev.slice(0, -1));
  };

  const handleBiometricUnlock = async () => {
    if (!security.biometricCredentialId) return;
    setVerifyingBio(true);
    const ok = await verifyBiometricCredential(security.biometricCredentialId);
    setVerifyingBio(false);
    if (ok) {
      onUnlock();
    }
  };

  const digits = ['1', '2', '3', '4', '5', '6', '7', '8', '9'];

  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-[#FDF9FB] px-4 py-8">
      <div className="w-full max-w-sm rounded-3xl border border-[#ECE2EE] bg-white p-7 text-center shadow-sm">
        <div className="relative mx-auto h-14 w-14">
          <img
            src="/icon.svg"
            alt="MyCycle"
            className="h-14 w-14 rounded-2xl border border-[#ECE2EE]"
          />
          <span className="absolute -bottom-1 -right-1 flex h-6 w-6 items-center justify-center rounded-full border border-[#ECE2EE] bg-white text-[#B83B6D] shadow-xs">
            <Lock className="h-3 w-3" />
          </span>
        </div>
        <h1 className="mt-4 font-display text-xl font-bold text-[#2A1F2D]">
          {t.lockScreen.title}
        </h1>
        <p className="mt-1.5 text-xs text-[#64546B]">{t.lockScreen.subtitle}</p>

        {/* PIN Dots */}
        <div className="my-6 flex items-center justify-center gap-4" dir="ltr">
          {[0, 1, 2, 3].map((idx) => (
            <span
              key={idx}
              className={`h-4 w-4 rounded-full border transition ${
                idx < entered.length
                  ? 'border-[#B83B6D] bg-[#B83B6D]'
                  : 'border-[#D8C7DD] bg-[#FAF7FC]'
              }`}
            />
          ))}
        </div>

        {error && (
          <p className="mb-4 text-xs font-semibold text-[#E11D48]">
            {t.lockScreen.wrongPin}
          </p>
        )}

        {/* Numeric Keypad */}
        <div className="grid grid-cols-3 gap-3" dir="ltr">
          {digits.map((d) => (
            <button
              key={d}
              type="button"
              onClick={() => handleDigit(d)}
              className="flex h-14 items-center justify-center rounded-2xl border border-[#EFE6F2] bg-[#FDFBFC] text-lg font-bold text-[#2A1F2D] tabular-nums transition hover:bg-[#FDF2F8] active:scale-95"
            >
              {d}
            </button>
          ))}
          <div />
          <button
            type="button"
            onClick={() => handleDigit('0')}
            className="flex h-14 items-center justify-center rounded-2xl border border-[#EFE6F2] bg-[#FDFBFC] text-lg font-bold text-[#2A1F2D] tabular-nums transition hover:bg-[#FDF2F8] active:scale-95"
          >
            0
          </button>
          <button
            type="button"
            onClick={handleBackspace}
            className="flex h-14 items-center justify-center rounded-2xl border border-[#EFE6F2] bg-white text-[#57475E] transition hover:bg-[#FAF6FB] active:scale-95"
            aria-label="Backspace"
          >
            <Delete className="h-5 w-5" />
          </button>
        </div>

        {security.biometricEnabled && security.biometricCredentialId && (
          <button
            type="button"
            disabled={verifyingBio}
            onClick={handleBiometricUnlock}
            className="mt-5 inline-flex min-h-[44px] w-full items-center justify-center gap-2 rounded-2xl border border-[#DFD0E4] bg-[#FAF7FC] px-4 py-2.5 text-xs font-semibold text-[#5B21B6] transition hover:bg-[#F3EEFC]"
          >
            <Fingerprint className="h-4 w-4 shrink-0" />
            <span>
              {verifyingBio ? t.lockScreen.unlocking : t.lockScreen.useBiometric}
            </span>
          </button>
        )}
      </div>
    </div>
  );
};
