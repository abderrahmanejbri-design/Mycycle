import React, { useState } from 'react';
import { Download, Share, X } from 'lucide-react';
import type { TranslationDict } from '../i18n/translations';
import { usePWAInstall } from '../hooks/usePWAInstall';

interface PWAInstallButtonProps {
  t: TranslationDict;
  variant?: 'header' | 'card';
}

export const PWAInstallButton: React.FC<PWAInstallButtonProps> = ({ t, variant = 'header' }) => {
  const { isInstallable, isInstalled, isIOS, install } = usePWAInstall();
  const [showIosGuide, setShowIosGuide] = useState(false);

  if (isInstalled) {
    if (variant === 'card') {
      return (
        <p className="text-sm font-medium text-[#6B4E71]">
          {t.settings.alreadyInstalled}
        </p>
      );
    }
    return null;
  }

  if (isInstallable) {
    return (
      <button
        type="button"
        onClick={install}
        className={
          variant === 'card'
            ? 'inline-flex min-h-[44px] items-center justify-center gap-2 rounded-xl bg-[#B83B6D] px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-[#9E2F5C] active:scale-[0.98] whitespace-nowrap shrink-0'
            : 'inline-flex min-h-[40px] items-center gap-1.5 rounded-xl bg-[#FCE7F3] px-3 py-1.5 text-xs font-semibold text-[#9D174D] transition hover:bg-[#FBCFE8] whitespace-nowrap shrink-0'
        }
      >
        <Download className="h-4 w-4 shrink-0" />
        <span>{t.common.installApp}</span>
      </button>
    );
  }

  if (isIOS) {
    return (
      <>
        <button
          type="button"
          onClick={() => setShowIosGuide(true)}
          className={
            variant === 'card'
              ? 'inline-flex min-h-[44px] items-center justify-center gap-2 rounded-xl border border-[#DECBE3] bg-white px-5 py-2.5 text-sm font-semibold text-[#5C3D63] transition hover:bg-[#FAF5FC] whitespace-nowrap shrink-0'
              : 'inline-flex min-h-[40px] items-center gap-1.5 rounded-xl border border-[#DECBE3] bg-white px-3 py-1.5 text-xs font-semibold text-[#5C3D63] transition hover:bg-[#FAF5FC] whitespace-nowrap shrink-0'
          }
        >
          <Share className="h-3.5 w-3.5 shrink-0" />
          <span>{t.common.installApp}</span>
        </button>

        {showIosGuide && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#2A1F2D]/50 p-4 backdrop-blur-sm">
            <div className="w-full max-w-sm rounded-3xl border border-[#ECE2EE] bg-white p-6 shadow-xl">
              <div className="flex items-start justify-between gap-4">
                <h3 className="text-base font-semibold text-[#2A1F2D]">
                  {t.common.installIosTitle}
                </h3>
                <button
                  type="button"
                  onClick={() => setShowIosGuide(false)}
                  className="flex h-10 w-10 items-center justify-center rounded-full text-[#64546B] hover:bg-[#F7F2FA]"
                  aria-label={t.common.close}
                >
                  <X className="h-5 w-5" />
                </button>
              </div>
              <ol className="mt-4 space-y-2.5 text-sm text-[#57475E]">
                <li>1. {t.common.installIosStep1}</li>
                <li>2. {t.common.installIosStep2}</li>
              </ol>
              <button
                type="button"
                onClick={() => setShowIosGuide(false)}
                className="mt-6 min-h-[44px] w-full rounded-xl bg-[#B83B6D] px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-[#9E2F5C]"
              >
                {t.common.close}
              </button>
            </div>
          </div>
        )}
      </>
    );
  }

  return null;
};
