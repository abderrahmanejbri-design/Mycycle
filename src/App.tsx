import { useEffect, useMemo, useState } from 'react';
import {
  BarChart3,
  CalendarDays,
  Home,
  Lock,
  Settings,
  WifiOff,
} from 'lucide-react';
import { motion } from 'motion/react';
import type {
  AppState,
  CycleRecord,
  DayLog,
  Language,
  NotificationSettings,
  SecuritySettings,
  UserProfile,
} from './types';
import { TRANSLATIONS } from './i18n/translations';
import {
  addDays,
  computePredictions,
  computeStatistics,
  diffDays,
  getTodayKey,
} from './utils/cycleEngine';
import { evaluateDueReminders } from './utils/notifications';
import { loadAppState, saveAppState, wipeAllAppData } from './utils/storage';
import { OnboardingView } from './components/OnboardingView';
import { HomeView } from './components/HomeView';
import { CalendarView } from './components/CalendarView';
import { InsightsView } from './components/InsightsView';
import { SettingsView } from './components/SettingsView';
import { PinLockScreen } from './components/PinLockScreen';
import { PWAInstallButton } from './components/PWAInstallButton';

type ActiveTab = 'home' | 'calendar' | 'insights' | 'settings';

export default function App() {
  const [state, setState] = useState<AppState>(() => loadAppState());
  const [activeTab, setActiveTab] = useState<ActiveTab>('home');
  const [selectedDate, setSelectedDate] = useState<string>(() => getTodayKey());
  const [isUnlocked, setIsUnlocked] = useState<boolean>(
    () => !loadAppState().security.pinEnabled
  );
  const [isOnline, setIsOnline] = useState<boolean>(() =>
    typeof navigator !== 'undefined' ? navigator.onLine : true
  );

  const t = TRANSLATIONS[state.language];
  const todayKey = getTodayKey();

  // Persist every state change locally
  useEffect(() => {
    saveAppState(state);
  }, [state]);

  // Apply RTL/LTR & document language dynamically
  useEffect(() => {
    const dir = state.language === 'ar' ? 'rtl' : 'ltr';
    document.documentElement.dir = dir;
    document.documentElement.lang = state.language;
  }, [state.language]);

  // Track online/offline status for offline indicator
  useEffect(() => {
    const goOnline = () => setIsOnline(true);
    const goOffline = () => setIsOnline(false);
    window.addEventListener('online', goOnline);
    window.addEventListener('offline', goOffline);
    return () => {
      window.removeEventListener('online', goOnline);
      window.removeEventListener('offline', goOffline);
    };
  }, []);

  const prediction = useMemo(
    () => computePredictions(state.profile, state.logs, todayKey),
    [state.profile, state.logs, todayKey]
  );

  const stats = useMemo(
    () => computeStatistics(state.profile, state.logs, prediction),
    [state.profile, state.logs, prediction]
  );

  // Evaluate local reminders, period alarm, and pill reminder on load, visibility resume, and 60s interval
  useEffect(() => {
    if (!state.profile.onboardingComplete) return;
    if (
      !state.notifications.enabled &&
      !state.notifications.periodAlarmEnabled
    ) {
      return;
    }

    const runCheck = async () => {
      const updatedKeys = await evaluateDueReminders(
        prediction,
        state.notifications,
        state.language
      );
      if (updatedKeys) {
        setState((prev) => ({
          ...prev,
          notifications: {
            ...prev.notifications,
            lastTriggeredKeys: updatedKeys,
          },
        }));
      }
    };

    runCheck();
    const timer = window.setInterval(runCheck, 60_000);
    const onVisibility = () => {
      if (document.visibilityState === 'visible') {
        runCheck();
      }
    };
    document.addEventListener('visibilitychange', onVisibility);
    return () => {
      window.clearInterval(timer);
      document.removeEventListener('visibilitychange', onVisibility);
    };
  }, [prediction, state.notifications, state.language, state.profile.onboardingComplete]);

  const handleChangeLanguage = (language: Language) => {
    setState((prev) => ({ ...prev, language }));
  };

  const handleCompleteOnboarding = (profile: UserProfile, lastPeriodStart: string) => {
    const nextLogs: Record<string, DayLog> = { ...state.logs };
    for (let i = 0; i < profile.defaultPeriodLength; i++) {
      const dKey = addDays(lastPeriodStart, i);
      if (dKey <= todayKey) {
        nextLogs[dKey] = {
          date: dKey,
          isPeriod: true,
          flow: i === 0 || i === 1 ? 'medium' : 'light',
          symptoms: nextLogs[dKey]?.symptoms ?? [],
          mood: nextLogs[dKey]?.mood,
          note: nextLogs[dKey]?.note ?? '',
        };
      }
    }

    setState((prev) => ({
      ...prev,
      profile,
      logs: nextLogs,
    }));
    setIsUnlocked(true);
    setActiveTab('home');
  };

  const handleSaveDayLog = (dayLog: DayLog) => {
    setState((prev) => {
      const nextLogs = { ...prev.logs };
      const isEmpty =
        !dayLog.isPeriod &&
        dayLog.symptoms.length === 0 &&
        !dayLog.mood &&
        dayLog.note.trim() === '' &&
        !dayLog.waterGlasses &&
        !dayLog.sleepHours &&
        !dayLog.temperatureC &&
        dayLog.painLevel === undefined &&
        !dayLog.pillTaken;

      if (isEmpty) {
        delete nextLogs[dayLog.date];
      } else {
        nextLogs[dayLog.date] = dayLog;
      }

      return { ...prev, logs: nextLogs };
    });
  };

  const handleQuickLogPeriod = (startDate: string) => {
    const periodLen = prediction.effectivePeriodLength || state.profile.defaultPeriodLength;
    setState((prev) => {
      const nextLogs = { ...prev.logs };
      for (let i = 0; i < periodLen; i++) {
        const dKey = addDays(startDate, i);
        if (dKey <= todayKey || startDate > todayKey) {
          const existing = nextLogs[dKey];
          nextLogs[dKey] = {
            ...existing,
            date: dKey,
            isPeriod: true,
            flow: existing?.flow ?? (i <= 1 ? 'medium' : 'light'),
            symptoms: existing?.symptoms ?? [],
            note: existing?.note ?? '',
          };
        }
      }
      return { ...prev, logs: nextLogs };
    });
  };

  const handleEndPeriodToday = () => {
    setState((prev) => {
      const nextLogs = { ...prev.logs };
      Object.keys(nextLogs).forEach((k) => {
        if (k > todayKey && nextLogs[k].isPeriod) {
          nextLogs[k] = { ...nextLogs[k], isPeriod: false, flow: undefined };
        }
      });
      if (nextLogs[todayKey]?.isPeriod) {
        nextLogs[todayKey] = {
          ...nextLogs[todayKey],
          isPeriod: false,
          flow: undefined,
        };
      }
      return { ...prev, logs: nextLogs };
    });
  };

  const handleToggleTodayPill = () => {
    const existing = state.logs[todayKey] ?? {
      date: todayKey,
      isPeriod: false,
      symptoms: [],
      note: '',
    };
    handleSaveDayLog({
      ...existing,
      pillTaken: !existing.pillTaken,
    });
  };

  const handleResumeCycle = () => {
    setState((prev) => ({
      ...prev,
      profile: {
        ...prev.profile,
        cyclePaused: false,
        pauseStartDate: undefined,
      },
    }));
  };

  const handleUpdateCycleDates = (
    oldCycle: CycleRecord,
    newStart: string,
    newEnd: string
  ) => {
    setState((prev) => {
      const nextLogs = { ...prev.logs };

      const oldSpan = diffDays(oldCycle.startDate, oldCycle.endDate);
      for (let i = 0; i <= oldSpan; i++) {
        const key = addDays(oldCycle.startDate, i);
        if (nextLogs[key]) {
          const cleaned: DayLog = {
            ...nextLogs[key],
            isPeriod: false,
            flow: undefined,
          };
          if (
            cleaned.symptoms.length === 0 &&
            !cleaned.mood &&
            cleaned.note.trim() === '' &&
            !cleaned.waterGlasses &&
            !cleaned.sleepHours &&
            !cleaned.temperatureC &&
            cleaned.painLevel === undefined &&
            !cleaned.pillTaken
          ) {
            delete nextLogs[key];
          } else {
            nextLogs[key] = cleaned;
          }
        }
      }

      const newSpan = Math.max(0, Math.min(14, diffDays(newStart, newEnd)));
      for (let i = 0; i <= newSpan; i++) {
        const key = addDays(newStart, i);
        const existing = nextLogs[key];
        nextLogs[key] = {
          ...existing,
          date: key,
          isPeriod: true,
          flow: existing?.flow ?? 'medium',
          symptoms: existing?.symptoms ?? [],
          note: existing?.note ?? '',
        };
      }

      return { ...prev, logs: nextLogs };
    });
  };

  const handleDeleteCycle = (cycle: CycleRecord) => {
    setState((prev) => {
      const nextLogs = { ...prev.logs };
      const span = diffDays(cycle.startDate, cycle.endDate);
      for (let i = 0; i <= span; i++) {
        const key = addDays(cycle.startDate, i);
        if (nextLogs[key]) {
          const cleaned: DayLog = {
            ...nextLogs[key],
            isPeriod: false,
            flow: undefined,
          };
          if (
            cleaned.symptoms.length === 0 &&
            !cleaned.mood &&
            cleaned.note.trim() === '' &&
            !cleaned.waterGlasses &&
            !cleaned.sleepHours &&
            !cleaned.temperatureC &&
            cleaned.painLevel === undefined &&
            !cleaned.pillTaken
          ) {
            delete nextLogs[key];
          } else {
            nextLogs[key] = cleaned;
          }
        }
      }
      return { ...prev, logs: nextLogs };
    });
  };

  const handleUpdateProfile = (profile: UserProfile) => {
    setState((prev) => ({ ...prev, profile }));
  };

  const handleUpdateNotifications = (notifications: NotificationSettings) => {
    setState((prev) => ({ ...prev, notifications }));
  };

  const handleUpdateSecurity = (security: SecuritySettings) => {
    setState((prev) => ({ ...prev, security }));
  };

  const handleDeleteAllData = () => {
    const fresh = wipeAllAppData();
    setState({ ...fresh, language: state.language });
    setIsUnlocked(true);
    setActiveTab('home');
  };

  if (state.security.pinEnabled && !isUnlocked && state.profile.onboardingComplete) {
    return (
      <PinLockScreen
        language={state.language}
        security={state.security}
        onUnlock={() => setIsUnlocked(true)}
      />
    );
  }

  if (!state.profile.onboardingComplete) {
    return (
      <OnboardingView
        language={state.language}
        onChangeLanguage={handleChangeLanguage}
        onComplete={handleCompleteOnboarding}
      />
    );
  }

  const navItems: Array<{
    id: ActiveTab;
    label: string;
    icon: React.FC<{ className?: string }>;
  }> = [
    { id: 'home', label: t.nav.home, icon: Home },
    { id: 'calendar', label: t.nav.calendar, icon: CalendarDays },
    { id: 'insights', label: t.nav.insights, icon: BarChart3 },
    { id: 'settings', label: t.nav.settings, icon: Settings },
  ];

  return (
    <div className="min-h-screen bg-[#FDF9FB] pb-24 md:pb-12">
      {/* Top Bar Contract */}
      <header className="sticky top-0 z-30 border-b border-[#ECE2EE] bg-white/90 backdrop-blur-md no-print">
        <div className="mx-auto flex h-14 max-w-6xl items-center justify-between gap-8 px-4 sm:px-6">
          <button
            type="button"
            onClick={() => setActiveTab('home')}
            className="flex items-center gap-2.5 font-display text-lg font-bold tracking-tight text-[#2A1F2D] whitespace-nowrap shrink-0"
          >
            <img
              src="/icon.svg"
              alt="MyCycle"
              className="h-8 w-8 rounded-xl border border-[#ECE2EE]"
            />
            <span>{t.appName}</span>
          </button>

          <nav
            className="hidden items-center gap-6 md:flex"
            aria-label="Primary navigation"
          >
            {navItems.map((item) => {
              const active = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setActiveTab(item.id)}
                  className={`relative py-1.5 text-sm font-semibold transition whitespace-nowrap shrink-0 ${
                    active
                      ? 'text-[#B83B6D]'
                      : 'text-[#64546B] hover:text-[#2A1F2D]'
                  }`}
                >
                  {item.label}
                  {active && (
                    <span className="absolute inset-x-0 -bottom-[15px] h-0.5 bg-[#B83B6D]" />
                  )}
                </button>
              );
            })}
          </nav>

          <div className="flex items-center gap-2 shrink-0">
            <PWAInstallButton t={t} variant="header" />
            {state.security.pinEnabled && (
              <button
                type="button"
                onClick={() => setIsUnlocked(false)}
                className="inline-flex min-h-[38px] items-center gap-1.5 rounded-xl border border-[#E5D8E8] bg-[#FAF7FC] px-3 py-1.5 text-xs font-semibold text-[#4E3A56] transition hover:bg-[#F3EAF7] whitespace-nowrap shrink-0"
              >
                <Lock className="h-3.5 w-3.5 shrink-0" />
                <span>{t.common.lockNow}</span>
              </button>
            )}
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="mx-auto max-w-6xl px-4 pt-6 sm:px-6 sm:pt-8">
        {!isOnline && (
          <div className="mb-5 flex items-center gap-2 rounded-2xl border border-[#E9D5FF] bg-[#F5F3FF] px-4 py-2.5 text-xs font-medium text-[#5B21B6] no-print">
            <WifiOff className="h-4 w-4 shrink-0" />
            <span>{t.common.offlineBadge}</span>
          </div>
        )}

        <motion.div
          key={activeTab}
          initial={{ opacity: 0, y: 6 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.18, ease: [0.16, 1, 0.3, 1] }}
        >
          {activeTab === 'home' && (
            <HomeView
              language={state.language}
              userName={state.profile.name}
              regularity={state.profile.regularity}
              pauseReason={state.profile.pauseReason || 'pregnancy'}
              prediction={prediction}
              stats={stats}
              logs={state.logs}
              notifications={state.notifications}
              todayLog={state.logs[todayKey]}
              onLogPeriodToday={() => handleQuickLogPeriod(todayKey)}
              onEndPeriodToday={handleEndPeriodToday}
              onToggleTodayPill={handleToggleTodayPill}
              onResumeCycle={handleResumeCycle}
              onOpenCalendar={(dateKey) => {
                if (dateKey) setSelectedDate(dateKey);
                setActiveTab('calendar');
              }}
              onOpenTodayLog={() => {
                setSelectedDate(todayKey);
                setActiveTab('calendar');
              }}
            />
          )}

          {activeTab === 'calendar' && (
            <CalendarView
              language={state.language}
              logs={state.logs}
              prediction={prediction}
              selectedDate={selectedDate}
              onSelectDate={setSelectedDate}
              onSaveDayLog={handleSaveDayLog}
              onQuickLogPeriod={handleQuickLogPeriod}
            />
          )}

          {activeTab === 'insights' && (
            <InsightsView
              language={state.language}
              profile={state.profile}
              stats={stats}
              logs={state.logs}
              onUpdateCycleDates={handleUpdateCycleDates}
              onDeleteCycle={handleDeleteCycle}
              onJumpToDateInCalendar={(dateKey) => {
                setSelectedDate(dateKey);
                setActiveTab('calendar');
              }}
            />
          )}

          {activeTab === 'settings' && (
            <SettingsView
              state={state}
              onChangeLanguage={handleChangeLanguage}
              onUpdateProfile={handleUpdateProfile}
              onUpdateNotifications={handleUpdateNotifications}
              onUpdateSecurity={handleUpdateSecurity}
              onRestoreBackup={(nextState) => setState(nextState)}
              onDeleteAllData={handleDeleteAllData}
            />
          )}
        </motion.div>
      </main>

      {/* Mobile Bottom Thumb-Zone Navigation */}
      <nav
        className="fixed bottom-0 left-0 right-0 z-40 border-t border-[#ECE2EE] bg-white/95 backdrop-blur-md pb-safe md:hidden no-print"
        aria-label="Mobile navigation"
      >
        <div className="grid h-16 grid-cols-4 items-center">
          {navItems.map((item) => {
            const Icon = item.icon;
            const active = activeTab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setActiveTab(item.id)}
                className={`flex min-h-[44px] flex-col items-center justify-center gap-1 transition ${
                  active ? 'text-[#B83B6D]' : 'text-[#7A6882]'
                }`}
              >
                <Icon className="h-5 w-5 shrink-0" />
                <span className="text-[11px] font-semibold tracking-tight whitespace-nowrap">
                  {item.label}
                </span>
              </button>
            );
          })}
        </div>
      </nav>
    </div>
  );
}
