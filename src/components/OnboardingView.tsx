import React, { useMemo, useState } from 'react';
import {
  AlertTriangle,
  ArrowLeft,
  ArrowRight,
  Calendar,
  Check,
  HeartHandshake,
  ShieldCheck,
  User,
} from 'lucide-react';
import { motion } from 'motion/react';
import type {
  Language,
  MedicalProfile,
  MonthlyFrequency,
  Regularity,
  TypicalFlow,
  UserProfile,
} from '../types';
import { TRANSLATIONS } from '../i18n/translations';
import { addDays, getTodayKey } from '../utils/cycleEngine';

interface OnboardingViewProps {
  language: Language;
  onChangeLanguage: (lang: Language) => void;
  onComplete: (profile: UserProfile, lastPeriodStart: string) => void;
}

const CYCLE_PRESETS = [21, 28, 30, 35];

function calculateAgeFromDob(dob: string): number | undefined {
  if (!dob) return undefined;
  const parts = dob.split('-').map(Number);
  if (parts.length !== 3 || !parts[0]) return undefined;
  const today = new Date();
  let age = today.getFullYear() - parts[0];
  const mDiff = today.getMonth() + 1 - (parts[1] || 1);
  if (mDiff < 0 || (mDiff === 0 && today.getDate() < (parts[2] || 1))) {
    age -= 1;
  }
  return age >= 8 && age <= 90 ? age : undefined;
}

export const OnboardingView: React.FC<OnboardingViewProps> = ({
  language,
  onChangeLanguage,
  onComplete,
}) => {
  const t = TRANSLATIONS[language];
  const isRTL = language === 'ar';
  const today = getTodayKey();

  const [step, setStep] = useState<1 | 2 | 3>(1);

  // Step 1: Personal Profile
  const [name, setName] = useState('');
  const [dateOfBirth, setDateOfBirth] = useState('');
  const [manualAge, setManualAge] = useState('');
  const [heightCm, setHeightCm] = useState('');
  const [weightKg, setWeightKg] = useState('');

  // Step 2: Menstrual Cycle Info
  const [lastPeriodDate, setLastPeriodDate] = useState(() => addDays(today, -23));
  const [cycleLength, setCycleLength] = useState(28);
  const [periodLength, setPeriodLength] = useState(5);
  const [regularity, setRegularity] = useState<Regularity>('regular');
  const [comesEveryMonth, setComesEveryMonth] = useState<MonthlyFrequency>('yes');
  const [typicalFlow, setTypicalFlow] = useState<TypicalFlow>('medium');
  const [firstEverPeriodDate, setFirstEverPeriodDate] = useState('');

  // Step 3: Optional Medical Info
  const [hormonalContraception, setHormonalContraception] = useState(false);
  const [takingMedication, setTakingMedication] = useState(false);
  const [medicationNotes, setMedicationNotes] = useState('');
  const [pcosDiagnosed, setPcosDiagnosed] = useState(false);
  const [gynecologicalConditions, setGynecologicalConditions] = useState('');
  const [pregnancyHistory, setPregnancyHistory] =
    useState<MedicalProfile['pregnancyOrChildbirthHistory']>('prefer_not_to_say');

  const computedAge = useMemo(
    () => calculateAgeFromDob(dateOfBirth),
    [dateOfBirth]
  );

  const finishSetup = (includeMedical: boolean) => {
    const safeLastPeriod = lastPeriodDate && lastPeriodDate <= today ? lastPeriodDate : today;
    const parsedAge =
      computedAge ?? (manualAge ? Math.min(90, Math.max(8, Number(manualAge))) : undefined);
    const parsedHeight = heightCm ? Math.min(230, Math.max(100, Number(heightCm))) : undefined;
    const parsedWeight = weightKg ? Math.min(250, Math.max(25, Number(weightKg))) : undefined;

    onComplete(
      {
        name: name.trim(),
        dateOfBirth: dateOfBirth || undefined,
        age: parsedAge,
        heightCm: parsedHeight,
        weightKg: parsedWeight,
        defaultCycleLength: Math.min(45, Math.max(20, cycleLength)),
        defaultPeriodLength: Math.min(10, Math.max(2, periodLength)),
        regularity,
        comesEveryMonth,
        typicalFlow,
        firstEverPeriodDate: firstEverPeriodDate || undefined,
        medical: includeMedical
          ? {
              hormonalContraception,
              takingMedication,
              medicationNotes: medicationNotes.trim(),
              pcosDiagnosed,
              gynecologicalConditions: gynecologicalConditions.trim(),
              pregnancyOrChildbirthHistory: pregnancyHistory,
            }
          : {
              hormonalContraception: false,
              takingMedication: false,
              medicationNotes: '',
              pcosDiagnosed: false,
              gynecologicalConditions: '',
              pregnancyOrChildbirthHistory: 'prefer_not_to_say',
            },
        onboardingComplete: true,
        createdAt: new Date().toISOString(),
        cyclePaused: false,
      },
      safeLastPeriod
    );
  };

  const languages: Array<{ code: Language; label: string }> = [
    { code: 'ar', label: 'العربية' },
    { code: 'fr', label: 'Français' },
    { code: 'en', label: 'English' },
  ];

  return (
    <div className="min-h-screen bg-[#FDF9FB] px-4 py-8 sm:px-6 lg:py-12">
      <div className="mx-auto max-w-4xl">
        <div className="mb-8 flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <img
              src="/icon.svg"
              alt="MyCycle"
              className="h-10 w-10 rounded-2xl border border-[#ECE2EE]"
            />
            <span className="font-display text-xl font-bold text-[#2A1F2D]">
              {t.appName}
            </span>
          </div>

          <div
            className="flex items-center gap-1 rounded-xl border border-[#ECE2EE] bg-white p-1"
            role="group"
            aria-label={t.onboarding.chooseLanguage}
          >
            {languages.map((lang) => (
              <button
                key={lang.code}
                type="button"
                onClick={() => onChangeLanguage(lang.code)}
                className={`min-h-[38px] rounded-lg px-3.5 py-1.5 text-xs font-semibold transition whitespace-nowrap shrink-0 ${
                  language === lang.code
                    ? 'bg-[#B83B6D] text-white'
                    : 'text-[#64546B] hover:bg-[#FAF4FA] hover:text-[#2A1F2D]'
                }`}
              >
                {lang.label}
              </button>
            ))}
          </div>
        </div>

        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.25 }}
          className="grid gap-8 lg:grid-cols-12 lg:items-start"
        >
          {/* Left Welcome & Privacy Panel */}
          <div className="space-y-5 lg:col-span-5">
            <div className="rounded-3xl border border-[#ECE2EE] bg-gradient-to-br from-[#FDF2F8] via-[#FAF5FF] to-white p-6 sm:p-8">
              <p className="text-xs font-semibold text-[#7E57C2]">
                {t.onboarding.stepLabel(step, 3)}
              </p>
              <h1 className="mt-2 font-display text-2xl font-bold leading-tight text-[#2A1F2D] sm:text-3xl">
                {t.onboarding.welcomeTitle}
              </h1>
              <p className="mt-3 text-sm leading-relaxed text-[#57475E]">
                {t.onboarding.welcomeSubtitle}
              </p>

              {/* Progress Steps */}
              <div className="mt-6 grid grid-cols-3 gap-2">
                {[1, 2, 3].map((idx) => (
                  <button
                    key={idx}
                    type="button"
                    onClick={() => setStep(idx as 1 | 2 | 3)}
                    className={`h-2 rounded-full transition ${
                      idx <= step ? 'bg-[#B83B6D]' : 'bg-[#EAE0EE]'
                    }`}
                    aria-label={t.onboarding.stepLabel(idx, 3)}
                  />
                ))}
              </div>

              <div className="mt-6 space-y-4 border-t border-[#ECE2EE] pt-5">
                <div className="flex items-start gap-3">
                  <ShieldCheck className="mt-0.5 h-5 w-5 shrink-0 text-[#7E57C2]" />
                  <p className="text-xs leading-relaxed text-[#57475E]">
                    {t.onboarding.privacyNote}
                  </p>
                </div>
                <div className="flex items-start gap-3">
                  <AlertTriangle className="mt-0.5 h-5 w-5 shrink-0 text-[#B83B6D]" />
                  <p className="text-xs leading-relaxed text-[#64546B]">
                    {t.onboarding.disclaimerSummary}
                  </p>
                </div>
              </div>
            </div>
          </div>

          {/* Right Form Card */}
          <div className="rounded-3xl border border-[#ECE2EE] bg-white p-6 sm:p-8 lg:col-span-7">
            {step === 1 && (
              <div className="space-y-5">
                <div className="flex items-center gap-2.5 border-b border-[#F2EAF4] pb-3">
                  <User className="h-5 w-5 text-[#B83B6D]" />
                  <h2 className="text-base font-bold text-[#2A1F2D]">
                    {t.onboarding.step1Title}
                  </h2>
                </div>

                <div>
                  <label
                    htmlFor="onboarding-name"
                    className="flex items-center justify-between text-sm font-semibold text-[#2A1F2D]"
                  >
                    <span>{t.onboarding.nameLabel}</span>
                    <span className="text-xs font-normal text-[#7B6B82]">
                      {t.common.optional}
                    </span>
                  </label>
                  <input
                    id="onboarding-name"
                    type="text"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder={t.onboarding.namePlaceholder}
                    className="mt-2 min-h-[46px] w-full rounded-xl border border-[#E5D8E8] bg-[#FDFBFC] px-4 text-sm text-[#2A1F2D] placeholder:text-[#9A8BA0] focus:border-[#B83B6D] focus:bg-white focus:outline-none"
                  />
                </div>

                <div className="grid gap-4 sm:grid-cols-2">
                  <div>
                    <label
                      htmlFor="onboarding-dob"
                      className="flex items-center justify-between text-sm font-semibold text-[#2A1F2D]"
                    >
                      <span>{t.onboarding.dobLabel}</span>
                      {computedAge !== undefined && (
                        <span className="text-xs font-semibold text-[#7E57C2] tabular-nums">
                          {computedAge} {t.onboarding.yearsUnit}
                        </span>
                      )}
                    </label>
                    <input
                      id="onboarding-dob"
                      type="date"
                      max={today}
                      value={dateOfBirth}
                      onChange={(e) => setDateOfBirth(e.target.value)}
                      className="mt-2 min-h-[46px] w-full rounded-xl border border-[#E5D8E8] bg-[#FDFBFC] px-4 text-sm text-[#2A1F2D] tabular-nums focus:border-[#B83B6D] focus:bg-white focus:outline-none"
                    />
                  </div>

                  <div>
                    <label
                      htmlFor="onboarding-age"
                      className="flex items-center justify-between text-sm font-semibold text-[#2A1F2D]"
                    >
                      <span>{t.onboarding.ageLabel}</span>
                      <span className="text-xs font-normal text-[#7B6B82]">
                        {t.common.optional}
                      </span>
                    </label>
                    <input
                      id="onboarding-age"
                      type="number"
                      min={10}
                      max={85}
                      value={computedAge !== undefined ? String(computedAge) : manualAge}
                      disabled={computedAge !== undefined}
                      onChange={(e) => setManualAge(e.target.value)}
                      placeholder="26"
                      className="mt-2 min-h-[46px] w-full rounded-xl border border-[#E5D8E8] bg-[#FDFBFC] px-4 text-sm text-[#2A1F2D] tabular-nums disabled:opacity-65"
                    />
                  </div>
                </div>

                <div className="grid gap-4 sm:grid-cols-2">
                  <div>
                    <label
                      htmlFor="onboarding-height"
                      className="flex items-center justify-between text-sm font-semibold text-[#2A1F2D]"
                    >
                      <span>{t.onboarding.heightLabel}</span>
                      <span className="text-xs font-normal text-[#7B6B82]">
                        {t.common.optional}
                      </span>
                    </label>
                    <input
                      id="onboarding-height"
                      type="number"
                      min={100}
                      max={220}
                      value={heightCm}
                      onChange={(e) => setHeightCm(e.target.value)}
                      placeholder="165"
                      className="mt-2 min-h-[46px] w-full rounded-xl border border-[#E5D8E8] bg-[#FDFBFC] px-4 text-sm text-[#2A1F2D] tabular-nums"
                    />
                  </div>

                  <div>
                    <label
                      htmlFor="onboarding-weight"
                      className="flex items-center justify-between text-sm font-semibold text-[#2A1F2D]"
                    >
                      <span>{t.onboarding.weightLabel}</span>
                      <span className="text-xs font-normal text-[#7B6B82]">
                        {t.common.optional}
                      </span>
                    </label>
                    <input
                      id="onboarding-weight"
                      type="number"
                      min={30}
                      max={220}
                      value={weightKg}
                      onChange={(e) => setWeightKg(e.target.value)}
                      placeholder="60"
                      className="mt-2 min-h-[46px] w-full rounded-xl border border-[#E5D8E8] bg-[#FDFBFC] px-4 text-sm text-[#2A1F2D] tabular-nums"
                    />
                  </div>
                </div>

                <div className="flex justify-end pt-2">
                  <button
                    type="button"
                    onClick={() => setStep(2)}
                    className="inline-flex min-h-[46px] items-center gap-2 rounded-2xl bg-[#B83B6D] px-6 py-2.5 text-sm font-semibold text-white transition hover:bg-[#9E2F5C]"
                  >
                    <span>{t.common.next}</span>
                    {isRTL ? <ArrowLeft className="h-4 w-4" /> : <ArrowRight className="h-4 w-4" />}
                  </button>
                </div>
              </div>
            )}

            {step === 2 && (
              <div className="space-y-5">
                <div className="flex items-center gap-2.5 border-b border-[#F2EAF4] pb-3">
                  <Calendar className="h-5 w-5 text-[#B83B6D]" />
                  <h2 className="text-base font-bold text-[#2A1F2D]">
                    {t.onboarding.step2Title}
                  </h2>
                </div>

                <div>
                  <label
                    htmlFor="onboarding-last-period"
                    className="block text-sm font-semibold text-[#2A1F2D]"
                  >
                    {t.onboarding.lastPeriodLabel}
                  </label>
                  <input
                    id="onboarding-last-period"
                    type="date"
                    max={today}
                    required
                    value={lastPeriodDate}
                    onChange={(e) => setLastPeriodDate(e.target.value)}
                    className="mt-2 min-h-[46px] w-full rounded-xl border border-[#E5D8E8] bg-[#FDFBFC] px-4 text-sm text-[#2A1F2D] tabular-nums focus:border-[#B83B6D] focus:bg-white focus:outline-none"
                  />
                </div>

                <div className="grid gap-4 sm:grid-cols-2">
                  <div className="rounded-2xl border border-[#EFE6F2] bg-[#FAF7FC] p-4">
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-sm font-semibold text-[#2A1F2D]">
                        {t.onboarding.cycleLengthLabel}
                      </span>
                      <span className="text-base font-bold text-[#B83B6D] tabular-nums">
                        {cycleLength} {t.common.days}
                      </span>
                    </div>
                    <div className="mt-2.5 flex flex-wrap gap-1.5">
                      {CYCLE_PRESETS.map((preset) => (
                        <button
                          key={preset}
                          type="button"
                          onClick={() => setCycleLength(preset)}
                          className={`rounded-lg border px-2.5 py-1 text-xs font-semibold tabular-nums ${
                            cycleLength === preset
                              ? 'border-[#B83B6D] bg-[#B83B6D] text-white'
                              : 'border-[#E5D8E8] bg-white text-[#57475E]'
                          }`}
                        >
                          {preset}
                        </button>
                      ))}
                    </div>
                    <input
                      type="range"
                      min={21}
                      max={42}
                      value={cycleLength}
                      onChange={(e) => setCycleLength(Number(e.target.value))}
                      className="mt-3 h-2 w-full cursor-pointer accent-[#B83B6D]"
                      aria-label={t.onboarding.cycleLengthLabel}
                    />
                  </div>

                  <div className="rounded-2xl border border-[#EFE6F2] bg-[#FAF7FC] p-4">
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-sm font-semibold text-[#2A1F2D]">
                        {t.onboarding.periodDurationLabel}
                      </span>
                      <span className="text-base font-bold text-[#7E57C2] tabular-nums">
                        {periodLength} {t.common.days}
                      </span>
                    </div>
                    <input
                      type="range"
                      min={2}
                      max={10}
                      value={periodLength}
                      onChange={(e) => setPeriodLength(Number(e.target.value))}
                      className="mt-4 h-2 w-full cursor-pointer accent-[#7E57C2]"
                      aria-label={t.onboarding.periodDurationLabel}
                    />
                    <p className="mt-2 text-xs text-[#64546B]">
                      {t.onboarding.periodDurationHint}
                    </p>
                  </div>
                </div>

                <div>
                  <span className="block text-sm font-semibold text-[#2A1F2D]">
                    {t.onboarding.regularityLabel}
                  </span>
                  <div className="mt-2 grid gap-3 sm:grid-cols-2">
                    {(['regular', 'irregular'] as Regularity[]).map((option) => {
                      const active = regularity === option;
                      return (
                        <button
                          key={option}
                          type="button"
                          onClick={() => setRegularity(option)}
                          className={`flex min-h-[60px] items-start justify-between gap-3 rounded-2xl border p-3.5 text-start transition ${
                            active
                              ? 'border-[#B83B6D] bg-[#FDF2F8]'
                              : 'border-[#ECE2EE] bg-white hover:bg-[#FAF6FB]'
                          }`}
                        >
                          <div>
                            <p className="text-sm font-semibold text-[#2A1F2D]">
                              {option === 'regular'
                                ? t.onboarding.regular
                                : t.onboarding.irregular}
                            </p>
                            <p className="mt-0.5 text-xs text-[#64546B]">
                              {option === 'regular'
                                ? t.onboarding.regularDesc
                                : t.onboarding.irregularDesc}
                            </p>
                          </div>
                          <span
                            className={`mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full border ${
                              active
                                ? 'border-[#B83B6D] bg-[#B83B6D] text-white'
                                : 'border-[#D8C7DD] bg-white'
                            }`}
                          >
                            {active && <Check className="h-3.5 w-3.5" />}
                          </span>
                        </button>
                      );
                    })}
                  </div>
                </div>

                <div className="grid gap-4 sm:grid-cols-2">
                  <div>
                    <span className="block text-xs font-semibold text-[#57475E]">
                      {t.onboarding.comesEveryMonthLabel}
                    </span>
                    <div className="mt-2 flex flex-wrap gap-2">
                      {(['yes', 'mostly', 'no'] as MonthlyFrequency[]).map((freq) => (
                        <button
                          key={freq}
                          type="button"
                          onClick={() => setComesEveryMonth(freq)}
                          className={`min-h-[38px] rounded-xl border px-3 py-1.5 text-xs font-semibold transition ${
                            comesEveryMonth === freq
                              ? 'border-[#7E57C2] bg-[#F3EEFC] text-[#5B21B6]'
                              : 'border-[#ECE2EE] bg-white text-[#57475E]'
                          }`}
                        >
                          {t.monthlyFrequency[freq]}
                        </button>
                      ))}
                    </div>
                  </div>

                  <div>
                    <span className="block text-xs font-semibold text-[#57475E]">
                      {t.onboarding.typicalFlowLabel}
                    </span>
                    <div className="mt-2 grid grid-cols-3 gap-2">
                      {(['light', 'medium', 'heavy'] as TypicalFlow[]).map((fl) => (
                        <button
                          key={fl}
                          type="button"
                          onClick={() => setTypicalFlow(fl)}
                          className={`min-h-[38px] rounded-xl border px-2 py-1.5 text-xs font-semibold transition ${
                            typicalFlow === fl
                              ? 'border-[#E11D48] bg-[#FFF1F2] text-[#BE123C]'
                              : 'border-[#ECE2EE] bg-white text-[#57475E]'
                          }`}
                        >
                          {t.typicalFlows[fl]}
                        </button>
                      ))}
                    </div>
                  </div>
                </div>

                <div>
                  <label
                    htmlFor="onboarding-first-ever"
                    className="flex items-center justify-between text-xs font-semibold text-[#57475E]"
                  >
                    <span>{t.onboarding.firstEverPeriodLabel}</span>
                    <span className="font-normal text-[#7B6B82]">
                      {t.common.optional}
                    </span>
                  </label>
                  <input
                    id="onboarding-first-ever"
                    type="date"
                    max={today}
                    value={firstEverPeriodDate}
                    onChange={(e) => setFirstEverPeriodDate(e.target.value)}
                    className="mt-1.5 min-h-[44px] w-full rounded-xl border border-[#E5D8E8] bg-[#FDFBFC] px-4 text-sm tabular-nums"
                  />
                </div>

                <div className="flex items-center justify-between gap-3 pt-2">
                  <button
                    type="button"
                    onClick={() => setStep(1)}
                    className="inline-flex min-h-[46px] items-center gap-2 rounded-2xl border border-[#E5D8E8] bg-white px-5 py-2.5 text-sm font-semibold text-[#4E3A56]"
                  >
                    {isRTL ? <ArrowRight className="h-4 w-4" /> : <ArrowLeft className="h-4 w-4" />}
                    <span>{t.common.back}</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setStep(3)}
                    className="inline-flex min-h-[46px] items-center gap-2 rounded-2xl bg-[#B83B6D] px-6 py-2.5 text-sm font-semibold text-white transition hover:bg-[#9E2F5C]"
                  >
                    <span>{t.common.next}</span>
                    {isRTL ? <ArrowLeft className="h-4 w-4" /> : <ArrowRight className="h-4 w-4" />}
                  </button>
                </div>
              </div>
            )}

            {step === 3 && (
              <div className="space-y-4">
                <div className="flex items-center gap-2.5 border-b border-[#F2EAF4] pb-3">
                  <HeartHandshake className="h-5 w-5 text-[#7E57C2]" />
                  <div>
                    <h2 className="text-base font-bold text-[#2A1F2D]">
                      {t.onboarding.step3Title}
                    </h2>
                    <p className="text-xs text-[#64546B]">{t.medical.sectionDesc}</p>
                  </div>
                </div>

                {/* Hormonal Contraception */}
                <div className="flex items-center justify-between gap-3 rounded-2xl border border-[#EFE6F2] bg-[#FDFBFC] px-4 py-3">
                  <span className="text-xs font-semibold text-[#2A1F2D]">
                    {t.medical.hormonalContraception}
                  </span>
                  <div className="flex gap-1.5 shrink-0">
                    {[true, false].map((val) => (
                      <button
                        key={String(val)}
                        type="button"
                        onClick={() => setHormonalContraception(val)}
                        className={`min-h-[34px] rounded-lg border px-3 text-xs font-semibold ${
                          hormonalContraception === val
                            ? 'border-[#B83B6D] bg-[#B83B6D] text-white'
                            : 'border-[#E5D8E8] bg-white text-[#57475E]'
                        }`}
                      >
                        {val ? t.common.yes : t.common.no}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Taking Medication */}
                <div className="space-y-2.5 rounded-2xl border border-[#EFE6F2] bg-[#FDFBFC] px-4 py-3">
                  <div className="flex items-center justify-between gap-3">
                    <span className="text-xs font-semibold text-[#2A1F2D]">
                      {t.medical.takingMedication}
                    </span>
                    <div className="flex gap-1.5 shrink-0">
                      {[true, false].map((val) => (
                        <button
                          key={String(val)}
                          type="button"
                          onClick={() => setTakingMedication(val)}
                          className={`min-h-[34px] rounded-lg border px-3 text-xs font-semibold ${
                            takingMedication === val
                              ? 'border-[#B83B6D] bg-[#B83B6D] text-white'
                              : 'border-[#E5D8E8] bg-white text-[#57475E]'
                          }`}
                        >
                          {val ? t.common.yes : t.common.no}
                        </button>
                      ))}
                    </div>
                  </div>
                  {takingMedication && (
                    <input
                      type="text"
                      value={medicationNotes}
                      onChange={(e) => setMedicationNotes(e.target.value)}
                      placeholder={t.medical.medicationPlaceholder}
                      className="min-h-[40px] w-full rounded-xl border border-[#E5D8E8] bg-white px-3 text-xs"
                    />
                  )}
                </div>

                {/* PCOS */}
                <div className="flex items-center justify-between gap-3 rounded-2xl border border-[#EFE6F2] bg-[#FDFBFC] px-4 py-3">
                  <span className="text-xs font-semibold text-[#2A1F2D]">
                    {t.medical.pcosDiagnosed}
                  </span>
                  <div className="flex gap-1.5 shrink-0">
                    {[true, false].map((val) => (
                      <button
                        key={String(val)}
                        type="button"
                        onClick={() => setPcosDiagnosed(val)}
                        className={`min-h-[34px] rounded-lg border px-3 text-xs font-semibold ${
                          pcosDiagnosed === val
                            ? 'border-[#7E57C2] bg-[#7E57C2] text-white'
                            : 'border-[#E5D8E8] bg-white text-[#57475E]'
                        }`}
                      >
                        {val ? t.common.yes : t.common.no}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Gynecological Conditions */}
                <div>
                  <label className="block text-xs font-semibold text-[#57475E]">
                    {t.medical.gynecologicalConditions}
                  </label>
                  <input
                    type="text"
                    value={gynecologicalConditions}
                    onChange={(e) => setGynecologicalConditions(e.target.value)}
                    placeholder={t.medical.gynecologicalPlaceholder}
                    className="mt-1.5 min-h-[42px] w-full rounded-xl border border-[#E5D8E8] bg-[#FDFBFC] px-3.5 text-xs"
                  />
                </div>

                {/* Pregnancy / Childbirth History */}
                <div>
                  <span className="block text-xs font-semibold text-[#57475E]">
                    {t.medical.pregnancyHistory}
                  </span>
                  <div className="mt-2 flex flex-wrap gap-2">
                    {(
                      [
                        { id: 'yes', label: t.common.yes },
                        { id: 'no', label: t.common.no },
                        { id: 'prefer_not_to_say', label: t.common.preferNotToSay },
                      ] as const
                    ).map((opt) => (
                      <button
                        key={opt.id}
                        type="button"
                        onClick={() => setPregnancyHistory(opt.id)}
                        className={`min-h-[38px] rounded-xl border px-3.5 py-1.5 text-xs font-semibold transition ${
                          pregnancyHistory === opt.id
                            ? 'border-[#7E57C2] bg-[#F3EEFC] text-[#5B21B6]'
                            : 'border-[#ECE2EE] bg-white text-[#57475E]'
                        }`}
                      >
                        {opt.label}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="rounded-2xl border border-[#F3D5E4] bg-[#FDF5F9] p-3.5 text-xs leading-relaxed text-[#57475E]">
                  {t.settings.disclaimerBody}
                </div>

                <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
                  <button
                    type="button"
                    onClick={() => setStep(2)}
                    className="inline-flex min-h-[46px] items-center gap-2 rounded-2xl border border-[#E5D8E8] bg-white px-4 py-2.5 text-sm font-semibold text-[#4E3A56]"
                  >
                    {isRTL ? <ArrowRight className="h-4 w-4" /> : <ArrowLeft className="h-4 w-4" />}
                    <span>{t.common.back}</span>
                  </button>

                  <div className="flex flex-wrap gap-2">
                    <button
                      type="button"
                      onClick={() => finishSetup(false)}
                      className="min-h-[46px] rounded-2xl border border-[#E5D8E8] bg-white px-4 py-2.5 text-xs font-semibold text-[#57475E]"
                    >
                      {t.onboarding.skipAndStart}
                    </button>
                    <button
                      type="button"
                      onClick={() => finishSetup(true)}
                      className="min-h-[46px] rounded-2xl bg-[#B83B6D] px-6 py-2.5 text-sm font-semibold text-white transition hover:bg-[#9E2F5C]"
                    >
                      {t.onboarding.startTracking}
                    </button>
                  </div>
                </div>
              </div>
            )}
          </div>
        </motion.div>
      </div>
    </div>
  );
};
