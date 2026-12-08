import React, { useEffect, useRef, useState } from 'react';
import {
  AlertTriangle,
  Bell,
  BellRing,
  Check,
  Download,
  EyeOff,
  Fingerprint,
  Globe,
  HeartHandshake,
  Lock,
  PauseCircle,
  Pill,
  ShieldAlert,
  Smartphone,
  Trash2,
  Upload,
  User,
} from 'lucide-react';
import type {
  AppState,
  Language,
  MedicalProfile,
  MonthlyFrequency,
  NotificationSettings,
  PauseReason,
  Regularity,
  SecuritySettings,
  TypicalFlow,
  UserProfile,
} from '../types';
import { TRANSLATIONS } from '../i18n/translations';
import {
  dispatchLocalNotification,
  getNotificationPermission,
  requestNotificationPermission,
} from '../utils/notifications';
import { playPeriodAlarmChime } from '../utils/alarmSound';
import { getTodayKey } from '../utils/cycleEngine';
import {
  exportHistoryAsCsv,
  exportHistoryAsJson,
  generateSalt,
  hashPin,
  isBiometricSupported,
  parseBackupImportJson,
  registerBiometricCredential,
} from '../utils/storage';
import { PWAInstallButton } from './PWAInstallButton';

interface SettingsViewProps {
  state: AppState;
  onChangeLanguage: (lang: Language) => void;
  onUpdateProfile: (profile: UserProfile) => void;
  onUpdateNotifications: (notifications: NotificationSettings) => void;
  onUpdateSecurity: (security: SecuritySettings) => void;
  onRestoreBackup: (nextState: AppState) => void;
  onDeleteAllData: () => void;
}

const PAUSE_REASONS: PauseReason[] = ['pregnancy', 'breastfeeding', 'medical', 'other'];
const ALARM_DAY_OPTIONS = [1, 2, 3, 5, 7];
const CYCLE_PRESETS = [21, 28, 30, 35];

export const SettingsView: React.FC<SettingsViewProps> = ({
  state,
  onChangeLanguage,
  onUpdateProfile,
  onUpdateNotifications,
  onUpdateSecurity,
  onRestoreBackup,
  onDeleteAllData,
}) => {
  const t = TRANSLATIONS[state.language];
  const todayKey = getTodayKey();
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  // Personal & Cycle Profile states
  const [name, setName] = useState(state.profile.name);
  const [dateOfBirth, setDateOfBirth] = useState(state.profile.dateOfBirth || '');
  const [age, setAge] = useState(state.profile.age ? String(state.profile.age) : '');
  const [heightCm, setHeightCm] = useState(
    state.profile.heightCm ? String(state.profile.heightCm) : ''
  );
  const [weightKg, setWeightKg] = useState(
    state.profile.weightKg ? String(state.profile.weightKg) : ''
  );

  const [cycleLen, setCycleLen] = useState(state.profile.defaultCycleLength);
  const [periodLen, setPeriodLen] = useState(state.profile.defaultPeriodLength);
  const [regularity, setRegularity] = useState<Regularity>(state.profile.regularity);
  const [comesEveryMonth, setComesEveryMonth] = useState<MonthlyFrequency>(
    state.profile.comesEveryMonth || 'yes'
  );
  const [typicalFlow, setTypicalFlow] = useState<TypicalFlow>(
    state.profile.typicalFlow || 'medium'
  );
  const [firstEverPeriodDate, setFirstEverPeriodDate] = useState(
    state.profile.firstEverPeriodDate || ''
  );
  const [profileSaved, setProfileSaved] = useState(false);

  // Medical Info states
  const [hormonalContraception, setHormonalContraception] = useState(
    Boolean(state.profile.medical?.hormonalContraception)
  );
  const [takingMedication, setTakingMedication] = useState(
    Boolean(state.profile.medical?.takingMedication)
  );
  const [medicationNotes, setMedicationNotes] = useState(
    state.profile.medical?.medicationNotes || ''
  );
  const [pcosDiagnosed, setPcosDiagnosed] = useState(
    Boolean(state.profile.medical?.pcosDiagnosed)
  );
  const [gynecologicalConditions, setGynecologicalConditions] = useState(
    state.profile.medical?.gynecologicalConditions || ''
  );
  const [pregnancyHistory, setPregnancyHistory] = useState<
    NonNullable<MedicalProfile['pregnancyOrChildbirthHistory']>
  >(state.profile.medical?.pregnancyOrChildbirthHistory || 'prefer_not_to_say');
  const [medicalClearedMsg, setMedicalClearedMsg] = useState(false);

  const [notifPerm, setNotifPerm] = useState<NotificationPermission | 'unsupported'>(() =>
    getNotificationPermission()
  );
  const [testSent, setTestSent] = useState(false);
  const [alarmTested, setAlarmTested] = useState(false);

  const [showPinForm, setShowPinForm] = useState(false);
  const [pin1, setPin1] = useState('');
  const [pin2, setPin2] = useState('');
  const [pinError, setPinError] = useState(false);
  const [pinSavedMsg, setPinSavedMsg] = useState(false);
  const [biometricAvailable, setBiometricAvailable] = useState(false);

  const [importStatus, setImportStatus] = useState<'idle' | 'success' | 'error'>('idle');
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);

  useEffect(() => {
    isBiometricSupported().then(setBiometricAvailable);
  }, []);

  const handleSaveProfile = (e: React.FormEvent) => {
    e.preventDefault();
    onUpdateProfile({
      ...state.profile,
      name: name.trim(),
      dateOfBirth: dateOfBirth || undefined,
      age: age ? Math.min(90, Math.max(8, Number(age))) : undefined,
      heightCm: heightCm ? Math.min(230, Math.max(100, Number(heightCm))) : undefined,
      weightKg: weightKg ? Math.min(250, Math.max(25, Number(weightKg))) : undefined,
      defaultCycleLength: cycleLen,
      defaultPeriodLength: periodLen,
      regularity,
      comesEveryMonth,
      typicalFlow,
      firstEverPeriodDate: firstEverPeriodDate || undefined,
      medical: {
        hormonalContraception,
        takingMedication,
        medicationNotes: medicationNotes.trim(),
        pcosDiagnosed,
        gynecologicalConditions: gynecologicalConditions.trim(),
        pregnancyOrChildbirthHistory: pregnancyHistory,
      },
    });
    setProfileSaved(true);
    window.setTimeout(() => setProfileSaved(false), 2000);
  };

  const handleClearMedicalInfo = () => {
    setHormonalContraception(false);
    setTakingMedication(false);
    setMedicationNotes('');
    setPcosDiagnosed(false);
    setGynecologicalConditions('');
    setPregnancyHistory('prefer_not_to_say');
    onUpdateProfile({
      ...state.profile,
      medical: {
        hormonalContraception: false,
        takingMedication: false,
        medicationNotes: '',
        pcosDiagnosed: false,
        gynecologicalConditions: '',
        pregnancyOrChildbirthHistory: 'prefer_not_to_say',
      },
    });
    setMedicalClearedMsg(true);
    window.setTimeout(() => setMedicalClearedMsg(false), 2500);
  };

  const handleTogglePause = () => {
    const nextPaused = !state.profile.cyclePaused;
    onUpdateProfile({
      ...state.profile,
      cyclePaused: nextPaused,
      pauseReason: state.profile.pauseReason || 'pregnancy',
      pauseStartDate: nextPaused ? todayKey : undefined,
    });
  };

  const handleToggleNotifications = async () => {
    if (!state.notifications.enabled) {
      const perm = await requestNotificationPermission();
      setNotifPerm(perm);
      onUpdateNotifications({
        ...state.notifications,
        enabled: perm === 'granted',
      });
    } else {
      onUpdateNotifications({
        ...state.notifications,
        enabled: false,
      });
    }
  };

  const handleSendTestNotification = async () => {
    let perm = getNotificationPermission();
    if (perm === 'default') {
      perm = await requestNotificationPermission();
      setNotifPerm(perm);
    }
    if (perm === 'granted') {
      const body = state.notifications.discreetMode
        ? t.notificationsText.discreetCycleBody
        : t.notificationsText.testBody;
      await dispatchLocalNotification(t.notificationsText.title, body, 'mycycle-test');
      setTestSent(true);
      window.setTimeout(() => setTestSent(false), 2500);
    }
  };

  const handleTestPeriodAlarm = async () => {
    if (state.notifications.periodAlarmSound) {
      playPeriodAlarmChime();
    }
    let perm = getNotificationPermission();
    if (perm === 'default') {
      perm = await requestNotificationPermission();
      setNotifPerm(perm);
    }
    if (perm === 'granted') {
      const body = state.notifications.discreetMode
        ? t.notificationsText.discreetCycleBody
        : t.notificationsText.alarmApproaching(state.notifications.periodAlarmDaysBefore);
      await dispatchLocalNotification(t.notificationsText.title, body, 'mycycle-alarm-test');
    }
    setAlarmTested(true);
    window.setTimeout(() => setAlarmTested(false), 2500);
  };

  const handleImportFile = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      const text = typeof reader.result === 'string' ? reader.result : '';
      const result = parseBackupImportJson(text, state);
      if (result.ok) {
        onRestoreBackup(result.nextState);
        const p = result.nextState.profile;
        setName(p.name);
        setDateOfBirth(p.dateOfBirth || '');
        setAge(p.age ? String(p.age) : '');
        setHeightCm(p.heightCm ? String(p.heightCm) : '');
        setWeightKg(p.weightKg ? String(p.weightKg) : '');
        setCycleLen(p.defaultCycleLength);
        setPeriodLen(p.defaultPeriodLength);
        setRegularity(p.regularity);
        setComesEveryMonth(p.comesEveryMonth || 'yes');
        setTypicalFlow(p.typicalFlow || 'medium');
        setFirstEverPeriodDate(p.firstEverPeriodDate || '');
        setImportStatus('success');
      } else {
        setImportStatus('error');
      }
      window.setTimeout(() => setImportStatus('idle'), 3500);
    };
    reader.readAsText(file);
    e.target.value = '';
  };

  const handleSavePin = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!/^\d{4}$/.test(pin1) || pin1 !== pin2) {
      setPinError(true);
      return;
    }
    setPinError(false);
    const salt = generateSalt();
    const pinHash = await hashPin(pin1, salt);
    onUpdateSecurity({
      ...state.security,
      pinEnabled: true,
      pinSalt: salt,
      pinHash,
    });
    setPin1('');
    setPin2('');
    setShowPinForm(false);
    setPinSavedMsg(true);
    window.setTimeout(() => setPinSavedMsg(false), 2500);
  };

  const handleDisablePin = () => {
    onUpdateSecurity({
      pinEnabled: false,
      pinHash: null,
      pinSalt: null,
      biometricEnabled: false,
      biometricCredentialId: null,
    });
  };

  const handleToggleBiometric = async () => {
    if (!state.security.biometricEnabled) {
      const credId = await registerBiometricCredential(state.profile.name || 'MyCycle');
      if (credId) {
        onUpdateSecurity({
          ...state.security,
          biometricEnabled: true,
          biometricCredentialId: credId,
        });
      }
    } else {
      onUpdateSecurity({
        ...state.security,
        biometricEnabled: false,
        biometricCredentialId: null,
      });
    }
  };

  const languages: Array<{ code: Language; label: string }> = [
    { code: 'ar', label: 'العربية (RTL)' },
    { code: 'fr', label: 'Français' },
    { code: 'en', label: 'English' },
  ];

  const reminderRows: Array<{
    key: keyof Pick<
      NotificationSettings,
      | 'daysBefore7'
      | 'daysBefore3'
      | 'daysBefore1'
      | 'onStartDay'
      | 'onOvulationDay'
      | 'onFertileStart'
      | 'symptomReminderEnabled'
    >;
    label: string;
  }> = [
    { key: 'daysBefore7', label: t.settings.reminderTypes.days7 },
    { key: 'daysBefore3', label: t.settings.reminderTypes.days3 },
    { key: 'daysBefore1', label: t.settings.reminderTypes.days1 },
    { key: 'onStartDay', label: t.settings.reminderTypes.startDay },
    { key: 'onOvulationDay', label: t.settings.reminderTypes.ovulation },
    { key: 'onFertileStart', label: t.settings.reminderTypes.fertile },
    { key: 'symptomReminderEnabled', label: t.settings.reminderTypes.symptomLog },
  ];

  return (
    <div className="space-y-6">
      <h1 className="font-display text-2xl font-bold text-[#2A1F2D] sm:text-3xl">
        {t.settings.title}
      </h1>

      <div className="grid gap-6 lg:grid-cols-12">
        <div className="space-y-6 lg:col-span-6">
          {/* Language Switcher */}
          <section className="rounded-3xl border border-[#ECE2EE] bg-white p-5 sm:p-6">
            <div className="flex items-center gap-2.5">
              <Globe className="h-5 w-5 text-[#B83B6D]" />
              <h2 className="text-base font-bold text-[#2A1F2D]">
                {t.settings.languageSection}
              </h2>
            </div>
            <p className="mt-1.5 text-xs leading-relaxed text-[#64546B]">
              {t.settings.languageDesc}
            </p>
            <div className="mt-4 grid grid-cols-3 gap-2.5">
              {languages.map((lang) => {
                const active = state.language === lang.code;
                return (
                  <button
                    key={lang.code}
                    type="button"
                    onClick={() => onChangeLanguage(lang.code)}
                    className={`min-h-[44px] rounded-xl border px-3 py-2 text-xs font-semibold transition whitespace-nowrap ${
                      active
                        ? 'border-[#B83B6D] bg-[#B83B6D] text-white'
                        : 'border-[#E5D8E8] bg-[#FDFBFC] text-[#4E3A56] hover:bg-[#FAF4FA]'
                    }`}
                  >
                    {lang.label}
                  </button>
                );
              })}
            </div>
          </section>

          {/* Personal, Menstrual Cycle & Medical Profile Form */}
          <form
            onSubmit={handleSaveProfile}
            className="space-y-5 rounded-3xl border border-[#ECE2EE] bg-white p-5 sm:p-6"
          >
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <User className="h-5 w-5 text-[#B83B6D]" />
                <h2 className="text-base font-bold text-[#2A1F2D]">
                  {t.settings.personalSection}
                </h2>
              </div>
              {profileSaved && (
                <span className="inline-flex items-center gap-1 text-xs font-semibold text-[#7E57C2]">
                  <Check className="h-3.5 w-3.5" />
                  {t.settings.profileSaved}
                </span>
              )}
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#57475E]">
                {t.onboarding.nameLabel}
              </label>
              <input
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder={t.onboarding.namePlaceholder}
                className="mt-1.5 min-h-[44px] w-full rounded-xl border border-[#E5D8E8] bg-[#FDFBFC] px-3.5 text-sm text-[#2A1F2D]"
              />
            </div>

            <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
              <div className="col-span-2">
                <label className="block text-xs font-semibold text-[#57475E]">
                  {t.onboarding.dobLabel}
                </label>
                <input
                  type="date"
                  max={todayKey}
                  value={dateOfBirth}
                  onChange={(e) => setDateOfBirth(e.target.value)}
                  className="mt-1 min-h-[42px] w-full rounded-xl border border-[#E5D8E8] bg-[#FDFBFC] px-3 text-xs tabular-nums"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-[#57475E]">
                  {t.onboarding.ageLabel}
                </label>
                <input
                  type="number"
                  min={10}
                  max={85}
                  value={age}
                  onChange={(e) => setAge(e.target.value)}
                  placeholder="26"
                  className="mt-1 min-h-[42px] w-full rounded-xl border border-[#E5D8E8] bg-[#FDFBFC] px-3 text-xs tabular-nums"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-[#57475E]">
                  {t.onboarding.heightLabel}
                </label>
                <input
                  type="number"
                  min={100}
                  max={220}
                  value={heightCm}
                  onChange={(e) => setHeightCm(e.target.value)}
                  placeholder="165"
                  className="mt-1 min-h-[42px] w-full rounded-xl border border-[#E5D8E8] bg-[#FDFBFC] px-3 text-xs tabular-nums"
                />
              </div>
            </div>

            <div className="grid gap-3 sm:grid-cols-2">
              <div>
                <label className="block text-xs font-semibold text-[#57475E]">
                  {t.onboarding.weightLabel}
                </label>
                <input
                  type="number"
                  min={30}
                  max={220}
                  value={weightKg}
                  onChange={(e) => setWeightKg(e.target.value)}
                  placeholder="60"
                  className="mt-1 min-h-[42px] w-full rounded-xl border border-[#E5D8E8] bg-[#FDFBFC] px-3 text-xs tabular-nums"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-[#57475E]">
                  {t.onboarding.firstEverPeriodLabel}
                </label>
                <input
                  type="date"
                  max={todayKey}
                  value={firstEverPeriodDate}
                  onChange={(e) => setFirstEverPeriodDate(e.target.value)}
                  className="mt-1 min-h-[42px] w-full rounded-xl border border-[#E5D8E8] bg-[#FDFBFC] px-3 text-xs tabular-nums"
                />
              </div>
            </div>

            <div className="border-t border-[#F2EAF4] pt-4 space-y-4">
              <h3 className="text-sm font-bold text-[#2A1F2D]">
                {t.settings.profileSection}
              </h3>

              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <div className="flex items-center justify-between text-xs font-semibold text-[#57475E]">
                    <span>{t.onboarding.cycleLengthLabel}</span>
                    <span className="text-[#B83B6D] tabular-nums">
                      {cycleLen} {t.common.days}
                    </span>
                  </div>
                  <div className="mt-2 flex flex-wrap gap-1.5">
                    {CYCLE_PRESETS.map((p) => (
                      <button
                        key={p}
                        type="button"
                        onClick={() => setCycleLen(p)}
                        className={`rounded-lg border px-2 py-0.5 text-[11px] font-semibold tabular-nums ${
                          cycleLen === p
                            ? 'border-[#B83B6D] bg-[#B83B6D] text-white'
                            : 'border-[#E5D8E8] bg-white text-[#57475E]'
                        }`}
                      >
                        {p}
                      </button>
                    ))}
                  </div>
                  <input
                    type="range"
                    min={21}
                    max={42}
                    value={cycleLen}
                    onChange={(e) => setCycleLen(Number(e.target.value))}
                    className="mt-2 w-full accent-[#B83B6D]"
                  />
                </div>

                <div>
                  <div className="flex items-center justify-between text-xs font-semibold text-[#57475E]">
                    <span>{t.onboarding.periodDurationLabel}</span>
                    <span className="text-[#7E57C2] tabular-nums">
                      {periodLen} {t.common.days}
                    </span>
                  </div>
                  <input
                    type="range"
                    min={2}
                    max={10}
                    value={periodLen}
                    onChange={(e) => setPeriodLen(Number(e.target.value))}
                    className="mt-4 w-full accent-[#7E57C2]"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-2.5">
                {(['regular', 'irregular'] as Regularity[]).map((opt) => (
                  <button
                    key={opt}
                    type="button"
                    onClick={() => setRegularity(opt)}
                    className={`min-h-[42px] rounded-xl border px-3 py-2 text-xs font-semibold transition ${
                      regularity === opt
                        ? 'border-[#B83B6D] bg-[#FDF2F8] text-[#9D174D]'
                        : 'border-[#ECE2EE] bg-white text-[#57475E]'
                    }`}
                  >
                    {opt === 'regular' ? t.onboarding.regular : t.onboarding.irregular}
                  </button>
                ))}
              </div>

              <div className="grid gap-3 sm:grid-cols-2">
                <div>
                  <p className="mb-1.5 text-xs font-semibold text-[#57475E]">
                    {t.onboarding.comesEveryMonthLabel}
                  </p>
                  <div className="flex flex-wrap gap-1.5">
                    {(['yes', 'mostly', 'no'] as MonthlyFrequency[]).map((f) => (
                      <button
                        key={f}
                        type="button"
                        onClick={() => setComesEveryMonth(f)}
                        className={`rounded-xl border px-2.5 py-1.5 text-xs font-semibold ${
                          comesEveryMonth === f
                            ? 'border-[#7E57C2] bg-[#F3EEFC] text-[#5B21B6]'
                            : 'border-[#ECE2EE] bg-white text-[#57475E]'
                        }`}
                      >
                        {t.monthlyFrequency[f]}
                      </button>
                    ))}
                  </div>
                </div>

                <div>
                  <p className="mb-1.5 text-xs font-semibold text-[#57475E]">
                    {t.onboarding.typicalFlowLabel}
                  </p>
                  <div className="grid grid-cols-3 gap-1.5">
                    {(['light', 'medium', 'heavy'] as TypicalFlow[]).map((fl) => (
                      <button
                        key={fl}
                        type="button"
                        onClick={() => setTypicalFlow(fl)}
                        className={`rounded-xl border px-2 py-1.5 text-xs font-semibold ${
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
            </div>

            {/* Medical Information Section */}
            <div className="space-y-3 border-t border-[#F2EAF4] pt-4">
              <div className="flex items-center justify-between gap-2">
                <span className="flex items-center gap-2 text-sm font-bold text-[#2A1F2D]">
                  <HeartHandshake className="h-4 w-4 text-[#7E57C2]" />
                  <span>{t.medical.sectionTitle}</span>
                </span>
                {medicalClearedMsg && (
                  <span className="text-xs font-semibold text-[#7E57C2]">
                    {t.medical.clearedToast}
                  </span>
                )}
              </div>

              <div className="flex items-center justify-between gap-3 rounded-xl border border-[#EFE6F2] bg-[#FDFBFC] px-3.5 py-2.5">
                <span className="text-xs font-medium text-[#2A1F2D]">
                  {t.medical.hormonalContraception}
                </span>
                <input
                  type="checkbox"
                  checked={hormonalContraception}
                  onChange={(e) => setHormonalContraception(e.target.checked)}
                  className="h-4 w-4 accent-[#B83B6D]"
                />
              </div>

              <div className="flex items-center justify-between gap-3 rounded-xl border border-[#EFE6F2] bg-[#FDFBFC] px-3.5 py-2.5">
                <span className="text-xs font-medium text-[#2A1F2D]">
                  {t.medical.pcosDiagnosed}
                </span>
                <input
                  type="checkbox"
                  checked={pcosDiagnosed}
                  onChange={(e) => setPcosDiagnosed(e.target.checked)}
                  className="h-4 w-4 accent-[#7E57C2]"
                />
              </div>

              <div className="space-y-2 rounded-xl border border-[#EFE6F2] bg-[#FDFBFC] px-3.5 py-2.5">
                <div className="flex items-center justify-between gap-3">
                  <span className="text-xs font-medium text-[#2A1F2D]">
                    {t.medical.takingMedication}
                  </span>
                  <input
                    type="checkbox"
                    checked={takingMedication}
                    onChange={(e) => setTakingMedication(e.target.checked)}
                    className="h-4 w-4 accent-[#B83B6D]"
                  />
                </div>
                {takingMedication && (
                  <input
                    type="text"
                    value={medicationNotes}
                    onChange={(e) => setMedicationNotes(e.target.value)}
                    placeholder={t.medical.medicationPlaceholder}
                    className="min-h-[38px] w-full rounded-lg border border-[#E5D8E8] bg-white px-3 text-xs"
                  />
                )}
              </div>

              <input
                type="text"
                value={gynecologicalConditions}
                onChange={(e) => setGynecologicalConditions(e.target.value)}
                placeholder={t.medical.gynecologicalPlaceholder}
                aria-label={t.medical.gynecologicalConditions}
                className="min-h-[40px] w-full rounded-xl border border-[#E5D8E8] bg-[#FDFBFC] px-3 text-xs"
              />

              <div>
                <p className="mb-1.5 text-xs font-medium text-[#57475E]">
                  {t.medical.pregnancyHistory}
                </p>
                <div className="flex flex-wrap gap-1.5">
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
                      className={`rounded-xl border px-3 py-1.5 text-xs font-semibold ${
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

              <button
                type="button"
                onClick={handleClearMedicalInfo}
                className="text-xs font-semibold text-[#B83B6D] hover:underline"
              >
                {t.medical.clearMedicalBtn}
              </button>
            </div>

            <button
              type="submit"
              className="min-h-[44px] w-full rounded-xl bg-[#B83B6D] px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-[#9E2F5C]"
            >
              {t.common.save}
            </button>
          </form>

          {/* Pause / Pregnancy Mode */}
          <section className="space-y-4 rounded-3xl border border-[#ECE2EE] bg-white p-5 sm:p-6">
            <div className="flex items-center justify-between gap-3">
              <div className="flex items-center gap-2.5">
                <PauseCircle className="h-5 w-5 text-[#7E57C2]" />
                <h2 className="text-base font-bold text-[#2A1F2D]">
                  {t.settings.pauseSectionTitle}
                </h2>
              </div>
              <button
                type="button"
                onClick={handleTogglePause}
                className={`min-h-[38px] rounded-xl px-3.5 py-1.5 text-xs font-semibold transition whitespace-nowrap ${
                  state.profile.cyclePaused
                    ? 'bg-[#7E57C2] text-white'
                    : 'border border-[#E5D8E8] bg-[#FAF7FC] text-[#57475E]'
                }`}
              >
                {state.profile.cyclePaused ? 'ON' : 'OFF'}
              </button>
            </div>
            <p className="text-xs leading-relaxed text-[#64546B]">
              {t.settings.pauseSectionDesc}
            </p>
            {state.profile.cyclePaused && (
              <div>
                <p className="mb-2 text-xs font-semibold text-[#57475E]">
                  {t.settings.pauseReasonLabel}
                </p>
                <div className="grid grid-cols-2 gap-2">
                  {PAUSE_REASONS.map((reason) => {
                    const active = (state.profile.pauseReason || 'pregnancy') === reason;
                    return (
                      <button
                        key={reason}
                        type="button"
                        onClick={() =>
                          onUpdateProfile({
                            ...state.profile,
                            pauseReason: reason,
                          })
                        }
                        className={`min-h-[40px] rounded-xl border px-3 py-1.5 text-xs font-semibold transition ${
                          active
                            ? 'border-[#7E57C2] bg-[#F3EEFC] text-[#5B21B6]'
                            : 'border-[#ECE2EE] bg-white text-[#57475E]'
                        }`}
                      >
                        {t.pauseReasons[reason]}
                      </button>
                    );
                  })}
                </div>
              </div>
            )}
          </section>

          {/* Install on Mobile PWA */}
          <section className="rounded-3xl border border-[#ECE2EE] bg-gradient-to-br from-[#FDF2F8] to-[#F6F1FC] p-5 sm:p-6">
            <div className="flex items-center gap-2.5">
              <Smartphone className="h-5 w-5 text-[#B83B6D]" />
              <h2 className="text-base font-bold text-[#2A1F2D]">
                {t.settings.installSectionTitle}
              </h2>
            </div>
            <p className="mt-1.5 text-xs leading-relaxed text-[#57475E]">
              {t.settings.installSectionDesc}
            </p>
            <div className="mt-4">
              <PWAInstallButton t={t} variant="card" />
            </div>
          </section>
        </div>

        <div className="space-y-6 lg:col-span-6">
          {/* Period Approaching Alarm */}
          <section className="space-y-4 rounded-3xl border border-[#F3D5E4] bg-gradient-to-br from-[#FFF5F8] to-white p-5 sm:p-6">
            <div className="flex items-center justify-between gap-3">
              <div className="flex items-center gap-2.5">
                <BellRing className="h-5 w-5 text-[#E11D48]" />
                <h2 className="text-base font-bold text-[#2A1F2D]">
                  {t.settings.alarmSectionTitle}
                </h2>
              </div>
              <button
                type="button"
                onClick={() =>
                  onUpdateNotifications({
                    ...state.notifications,
                    periodAlarmEnabled: !state.notifications.periodAlarmEnabled,
                  })
                }
                className={`min-h-[38px] rounded-xl px-3.5 py-1.5 text-xs font-semibold transition whitespace-nowrap ${
                  state.notifications.periodAlarmEnabled
                    ? 'bg-[#E11D48] text-white'
                    : 'border border-[#E5D8E8] bg-white text-[#57475E]'
                }`}
              >
                {state.notifications.periodAlarmEnabled ? 'ON' : 'OFF'}
              </button>
            </div>

            <p className="text-xs leading-relaxed text-[#57475E]">
              {t.settings.alarmSectionDesc}
            </p>

            <div>
              <p className="mb-2 text-xs font-semibold text-[#57475E]">
                {t.settings.alarmDaysBeforeLabel}
              </p>
              <div className="flex flex-wrap gap-2">
                {ALARM_DAY_OPTIONS.map((d) => {
                  const active = state.notifications.periodAlarmDaysBefore === d;
                  return (
                    <button
                      key={d}
                      type="button"
                      onClick={() =>
                        onUpdateNotifications({
                          ...state.notifications,
                          periodAlarmDaysBefore: d,
                        })
                      }
                      className={`min-h-[38px] rounded-xl border px-3.5 py-1.5 text-xs font-semibold tabular-nums transition ${
                        active
                          ? 'border-[#E11D48] bg-[#E11D48] text-white'
                          : 'border-[#E5D8E8] bg-white text-[#4E3A56]'
                      }`}
                    >
                      {d} {t.common.days}
                    </button>
                  );
                })}
              </div>
            </div>

            <label className="flex min-h-[42px] cursor-pointer items-center justify-between gap-3 text-sm text-[#2A1F2D]">
              <span>{t.settings.alarmSoundLabel}</span>
              <input
                type="checkbox"
                checked={state.notifications.periodAlarmSound}
                onChange={(e) =>
                  onUpdateNotifications({
                    ...state.notifications,
                    periodAlarmSound: e.target.checked,
                  })
                }
                className="h-5 w-5 rounded accent-[#E11D48]"
              />
            </label>

            <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
              <button
                type="button"
                onClick={handleTestPeriodAlarm}
                className="min-h-[42px] rounded-xl bg-[#E11D48] px-4 py-2 text-xs font-semibold text-white transition hover:bg-[#BE123C]"
              >
                {t.settings.testAlarmBtn}
              </button>
              {alarmTested && (
                <span className="text-xs font-semibold text-[#B83B6D]">
                  {t.settings.testAlarmTriggered}
                </span>
              )}
            </div>
          </section>

          {/* Smart Notifications + Discreet Mode + Daily Pill Reminder */}
          <section className="space-y-4 rounded-3xl border border-[#ECE2EE] bg-white p-5 sm:p-6">
            <div className="flex items-center justify-between gap-3">
              <div className="flex items-center gap-2.5">
                <Bell className="h-5 w-5 text-[#7E57C2]" />
                <h2 className="text-base font-bold text-[#2A1F2D]">
                  {t.settings.notificationsSection}
                </h2>
              </div>
              <button
                type="button"
                onClick={handleToggleNotifications}
                className={`min-h-[38px] rounded-xl px-3.5 py-1.5 text-xs font-semibold transition whitespace-nowrap ${
                  state.notifications.enabled
                    ? 'bg-[#7E57C2] text-white'
                    : 'border border-[#E5D8E8] bg-[#FAF7FC] text-[#57475E]'
                }`}
              >
                {state.notifications.enabled ? 'ON' : 'OFF'}
              </button>
            </div>

            <p className="text-xs leading-relaxed text-[#64546B]">
              {t.settings.notificationsDesc}
            </p>

            <p className="text-xs font-medium text-[#7B5268]">
              {notifPerm === 'denied'
                ? t.settings.permissionDenied
                : notifPerm === 'granted'
                  ? t.settings.permissionGranted
                  : t.settings.permissionPrompt}
            </p>

            {/* Discreet Mode */}
            <label className="flex cursor-pointer items-start justify-between gap-3 rounded-2xl border border-[#EFE6F2] bg-[#FAF7FC] p-3.5">
              <div className="flex items-start gap-2.5">
                <EyeOff className="mt-0.5 h-4 w-4 shrink-0 text-[#7E57C2]" />
                <div>
                  <p className="text-xs font-bold text-[#2A1F2D]">
                    {t.settings.discreetModeLabel}
                  </p>
                  <p className="mt-0.5 text-xs text-[#64546B]">
                    {t.settings.discreetModeDesc}
                  </p>
                </div>
              </div>
              <input
                type="checkbox"
                checked={state.notifications.discreetMode}
                onChange={(e) =>
                  onUpdateNotifications({
                    ...state.notifications,
                    discreetMode: e.target.checked,
                  })
                }
                className="mt-0.5 h-5 w-5 shrink-0 rounded accent-[#7E57C2]"
              />
            </label>

            <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[#F2EAF4] pt-4">
              <label
                htmlFor="reminder-time"
                className="text-xs font-semibold text-[#57475E]"
              >
                {t.settings.reminderTime}
              </label>
              <input
                id="reminder-time"
                type="time"
                value={state.notifications.reminderTime}
                onChange={(e) =>
                  onUpdateNotifications({
                    ...state.notifications,
                    reminderTime: e.target.value,
                  })
                }
                className="min-h-[40px] rounded-xl border border-[#E5D8E8] bg-[#FDFBFC] px-3 text-sm tabular-nums"
              />
            </div>

            <div className="divide-y divide-[#F4ECF6]">
              {reminderRows.map((row) => {
                const checked = state.notifications[row.key];
                return (
                  <label
                    key={row.key}
                    className="flex min-h-[44px] cursor-pointer items-center justify-between gap-3 py-2 text-sm text-[#2A1F2D]"
                  >
                    <span>{row.label}</span>
                    <input
                      type="checkbox"
                      checked={checked}
                      onChange={(e) =>
                        onUpdateNotifications({
                          ...state.notifications,
                          [row.key]: e.target.checked,
                        })
                      }
                      className="h-5 w-5 rounded accent-[#B83B6D]"
                    />
                  </label>
                );
              })}
            </div>

            {/* Daily Pill / Vitamin Reminder */}
            <div className="space-y-3 border-t border-[#F2EAF4] pt-4">
              <div className="flex items-center justify-between gap-2">
                <span className="flex items-center gap-2 text-sm font-bold text-[#2A1F2D]">
                  <Pill className="h-4 w-4 text-[#B83B6D]" />
                  <span>{t.settings.pillSectionTitle}</span>
                </span>
                <input
                  type="checkbox"
                  checked={state.notifications.pillReminderEnabled}
                  onChange={(e) =>
                    onUpdateNotifications({
                      ...state.notifications,
                      pillReminderEnabled: e.target.checked,
                    })
                  }
                  aria-label={t.settings.pillEnableLabel}
                  className="h-5 w-5 rounded accent-[#B83B6D]"
                />
              </div>

              {state.notifications.pillReminderEnabled && (
                <div className="grid gap-3 sm:grid-cols-2">
                  <div>
                    <label className="block text-xs font-medium text-[#57475E]">
                      {t.settings.pillNameLabel}
                    </label>
                    <input
                      type="text"
                      value={state.notifications.pillName}
                      onChange={(e) =>
                        onUpdateNotifications({
                          ...state.notifications,
                          pillName: e.target.value,
                        })
                      }
                      placeholder={t.settings.pillNamePlaceholder}
                      className="mt-1 min-h-[40px] w-full rounded-xl border border-[#E5D8E8] bg-[#FDFBFC] px-3 text-xs"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-[#57475E]">
                      {t.settings.pillTimeLabel}
                    </label>
                    <input
                      type="time"
                      value={state.notifications.pillReminderTime}
                      onChange={(e) =>
                        onUpdateNotifications({
                          ...state.notifications,
                          pillReminderTime: e.target.value,
                        })
                      }
                      className="mt-1 min-h-[40px] w-full rounded-xl border border-[#E5D8E8] bg-[#FDFBFC] px-3 text-xs tabular-nums"
                    />
                  </div>
                </div>
              )}
            </div>

            <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
              <button
                type="button"
                onClick={handleSendTestNotification}
                className="min-h-[42px] rounded-xl border border-[#DFD0E4] bg-[#FAF7FC] px-4 py-2 text-xs font-semibold text-[#4E3A56] transition hover:bg-[#F3EAF7]"
              >
                {t.settings.testNotification}
              </button>
              {testSent && (
                <span className="text-xs font-semibold text-[#7E57C2]">
                  {t.settings.testSent}
                </span>
              )}
            </div>
          </section>

          {/* PIN & Biometric Security */}
          <section className="space-y-4 rounded-3xl border border-[#ECE2EE] bg-white p-5 sm:p-6">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2.5">
                <Lock className="h-5 w-5 text-[#B83B6D]" />
                <h2 className="text-base font-bold text-[#2A1F2D]">
                  {t.settings.securitySection}
                </h2>
              </div>
              {pinSavedMsg && (
                <span className="text-xs font-semibold text-[#7E57C2]">
                  {t.settings.pinSaved}
                </span>
              )}
            </div>
            <p className="text-xs leading-relaxed text-[#64546B]">
              {t.settings.securityDesc}
            </p>

            <div className="flex flex-wrap gap-2.5">
              <button
                type="button"
                onClick={() => setShowPinForm((v) => !v)}
                className="min-h-[42px] rounded-xl bg-[#FDF2F8] px-4 py-2 text-xs font-semibold text-[#9D174D] transition hover:bg-[#FCE7F3]"
              >
                {state.security.pinEnabled
                  ? t.settings.changePin
                  : t.settings.enablePin}
              </button>
              {state.security.pinEnabled && (
                <button
                  type="button"
                  onClick={handleDisablePin}
                  className="min-h-[42px] rounded-xl border border-[#ECE2EE] px-4 py-2 text-xs font-semibold text-[#57475E] hover:bg-[#FAF6FB]"
                >
                  {t.settings.disablePin}
                </button>
              )}
            </div>

            {showPinForm && (
              <form
                onSubmit={handleSavePin}
                className="space-y-3 rounded-2xl border border-[#F1E8F4] bg-[#FDFBFC] p-4"
              >
                <div className="grid gap-3 sm:grid-cols-2">
                  <input
                    type="password"
                    inputMode="numeric"
                    maxLength={4}
                    pattern="\d{4}"
                    required
                    value={pin1}
                    onChange={(e) => setPin1(e.target.value.replace(/\D/g, '').slice(0, 4))}
                    placeholder={t.settings.enterNewPin}
                    className="min-h-[42px] rounded-xl border border-[#E5D8E8] bg-white px-3 text-sm tabular-nums"
                  />
                  <input
                    type="password"
                    inputMode="numeric"
                    maxLength={4}
                    pattern="\d{4}"
                    required
                    value={pin2}
                    onChange={(e) => setPin2(e.target.value.replace(/\D/g, '').slice(0, 4))}
                    placeholder={t.settings.confirmNewPin}
                    className="min-h-[42px] rounded-xl border border-[#E5D8E8] bg-white px-3 text-sm tabular-nums"
                  />
                </div>
                {pinError && (
                  <p className="text-xs font-medium text-[#E11D48]">
                    {t.settings.pinMismatch}
                  </p>
                )}
                <button
                  type="submit"
                  className="min-h-[42px] rounded-xl bg-[#B83B6D] px-4 py-2 text-xs font-semibold text-white"
                >
                  {t.common.save}
                </button>
              </form>
            )}

            {state.security.pinEnabled && (
              <div className="flex items-center justify-between gap-3 border-t border-[#F2EAF4] pt-3">
                <div className="flex items-start gap-2.5">
                  <Fingerprint className="mt-0.5 h-5 w-5 shrink-0 text-[#7E57C2]" />
                  <div>
                    <p className="text-xs font-semibold text-[#2A1F2D]">
                      {t.settings.biometricLabel}
                    </p>
                    <p className="text-xs text-[#64546B]">
                      {biometricAvailable
                        ? t.settings.biometricDesc
                        : t.settings.biometricUnavailable}
                    </p>
                  </div>
                </div>
                {biometricAvailable && (
                  <button
                    type="button"
                    onClick={handleToggleBiometric}
                    className={`min-h-[38px] rounded-xl px-3.5 py-1.5 text-xs font-semibold transition whitespace-nowrap ${
                      state.security.biometricEnabled
                        ? 'bg-[#7E57C2] text-white'
                        : 'border border-[#E5D8E8] bg-white text-[#57475E]'
                    }`}
                  >
                    {state.security.biometricEnabled ? 'ON' : 'OFF'}
                  </button>
                )}
              </div>
            )}
          </section>

          {/* Export, Import Restore & Delete Data */}
          <section className="space-y-4 rounded-3xl border border-[#ECE2EE] bg-white p-5 sm:p-6">
            <h2 className="text-base font-bold text-[#2A1F2D]">
              {t.settings.dataSection}
            </h2>
            <div className="flex flex-wrap gap-2.5">
              <button
                type="button"
                onClick={() => exportHistoryAsJson(state)}
                className="inline-flex min-h-[44px] items-center gap-2 rounded-xl border border-[#E5D8E8] bg-[#FAF7FC] px-4 py-2 text-xs font-semibold text-[#4E3A56] transition hover:bg-[#F3EAF7]"
              >
                <Download className="h-4 w-4 shrink-0" />
                <span>{t.settings.exportJson}</span>
              </button>
              <button
                type="button"
                onClick={() => exportHistoryAsCsv(state.logs)}
                className="inline-flex min-h-[44px] items-center gap-2 rounded-xl border border-[#E5D8E8] bg-[#FAF7FC] px-4 py-2 text-xs font-semibold text-[#4E3A56] transition hover:bg-[#F3EAF7]"
              >
                <Download className="h-4 w-4 shrink-0" />
                <span>{t.settings.exportCsv}</span>
              </button>
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                className="inline-flex min-h-[44px] items-center gap-2 rounded-xl border border-[#DECBE3] bg-[#FDF2F8] px-4 py-2 text-xs font-semibold text-[#9D174D] transition hover:bg-[#FCE7F3]"
              >
                <Upload className="h-4 w-4 shrink-0" />
                <span>{t.settings.importJson}</span>
              </button>
              <input
                ref={fileInputRef}
                type="file"
                accept=".json,application/json"
                onChange={handleImportFile}
                className="hidden"
              />
            </div>

            {importStatus === 'success' && (
              <p className="text-xs font-semibold text-[#7E57C2]">
                {t.settings.importSuccess}
              </p>
            )}
            {importStatus === 'error' && (
              <p className="text-xs font-semibold text-[#E11D48]">
                {t.settings.importError}
              </p>
            )}

            <div className="border-t border-[#F2EAF4] pt-4">
              <button
                type="button"
                onClick={() => setShowDeleteConfirm(true)}
                className="inline-flex min-h-[44px] items-center gap-2 rounded-xl border border-[#FECDD3] bg-[#FFF1F2] px-4 py-2 text-xs font-semibold text-[#BE123C] transition hover:bg-[#FFE4E6]"
              >
                <Trash2 className="h-4 w-4 shrink-0" />
                <span>{t.settings.deleteAllData}</span>
              </button>
            </div>
          </section>
        </div>
      </div>

      {/* Offline Privacy & Medical Disclaimer */}
      <div className="grid gap-6 md:grid-cols-2">
        <section className="rounded-3xl border border-[#ECE2EE] bg-[#FAF7FC] p-5 sm:p-6">
          <div className="flex items-center gap-2">
            <ShieldAlert className="h-5 w-5 text-[#7E57C2]" />
            <h2 className="text-sm font-bold text-[#2A1F2D]">
              {t.settings.offlinePrivacyTitle}
            </h2>
          </div>
          <p className="mt-2 text-xs leading-relaxed text-[#57475E]">
            {t.settings.offlinePrivacyBody}
          </p>
        </section>

        <section className="rounded-3xl border border-[#F3D5E4] bg-[#FDF5F9] p-5 sm:p-6">
          <div className="flex items-center gap-2">
            <AlertTriangle className="h-5 w-5 text-[#B83B6D]" />
            <h2 className="text-sm font-bold text-[#2A1F2D]">
              {t.settings.disclaimerTitle}
            </h2>
          </div>
          <p className="mt-2 text-xs leading-relaxed text-[#57475E]">
            {t.settings.disclaimerBody}
          </p>
        </section>
      </div>

      {/* Delete All Confirmation Modal */}
      {showDeleteConfirm && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#2A1F2D]/45 p-4 backdrop-blur-sm">
          <div className="w-full max-w-sm rounded-3xl border border-[#ECE2EE] bg-white p-6 shadow-xl">
            <h3 className="text-base font-bold text-[#2A1F2D]">
              {t.settings.deleteAllConfirmTitle}
            </h3>
            <p className="mt-2 text-sm leading-relaxed text-[#57475E]">
              {t.settings.deleteAllConfirmBody}
            </p>
            <div className="mt-6 flex items-center justify-end gap-3">
              <button
                type="button"
                onClick={() => setShowDeleteConfirm(false)}
                className="min-h-[44px] rounded-xl border border-[#ECE2EE] px-4 py-2 text-sm font-semibold text-[#57475E]"
              >
                {t.common.cancel}
              </button>
              <button
                type="button"
                onClick={() => {
                  setShowDeleteConfirm(false);
                  onDeleteAllData();
                }}
                className="min-h-[44px] rounded-xl bg-[#E11D48] px-4 py-2 text-sm font-semibold text-white hover:bg-[#BE123C]"
              >
                {t.common.delete}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
