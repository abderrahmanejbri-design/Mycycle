import React, { useMemo, useState } from 'react';
import {
  BellRing,
  CalendarDays,
  CheckCircle2,
  Droplets,
  HeartPulse,
  PauseCircle,
  Pill,
  PlayCircle,
  Sparkles,
  Volume2,
} from 'lucide-react';
import type {
  CycleStatistics,
  DayLog,
  Language,
  NotificationSettings,
  PauseReason,
  PredictionSummary,
  Regularity,
} from '../types';
import { TRANSLATIONS } from '../i18n/translations';
import {
  formatMonthYear,
  formatReadableDate,
  getCalendarDayKind,
  getLocalizedWeekdays,
  getTodayKey,
  toDateKey,
} from '../utils/cycleEngine';
import { playPeriodAlarmChime } from '../utils/alarmSound';
import { CycleCountdownRing } from './CycleCountdownRing';

interface HomeViewProps {
  language: Language;
  userName: string;
  regularity: Regularity;
  pauseReason: PauseReason;
  prediction: PredictionSummary;
  stats: CycleStatistics;
  logs: Record<string, DayLog>;
  notifications: NotificationSettings;
  todayLog?: DayLog;
  onLogPeriodToday: () => void;
  onEndPeriodToday: () => void;
  onToggleTodayPill: () => void;
  onResumeCycle: () => void;
  onOpenCalendar: (dateKey?: string) => void;
  onOpenTodayLog: () => void;
}

export const HomeView: React.FC<HomeViewProps> = ({
  language,
  userName,
  regularity,
  pauseReason,
  prediction,
  stats,
  logs,
  notifications,
  todayLog,
  onLogPeriodToday,
  onEndPeriodToday,
  onToggleTodayPill,
  onResumeCycle,
  onOpenCalendar,
  onOpenTodayLog,
}) => {
  const t = TRANSLATIONS[language];
  const todayKey = getTodayKey();
  const [alarmDismissed, setAlarmDismissed] = useState(false);

  const greeting = userName ? t.home.greetingNamed(userName) : t.home.greetingDefault;

  let countdownHeadline = t.home.noDataPrompt;
  if (prediction.hasData && prediction.daysRemaining !== null) {
    if (prediction.daysRemaining > 0) {
      countdownHeadline = t.home.nextPeriodIn(prediction.daysRemaining);
    } else if (prediction.daysRemaining === 0) {
      countdownHeadline = t.home.nextPeriodToday;
    } else {
      countdownHeadline = t.home.periodLateBy(Math.abs(prediction.daysRemaining));
    }
  }

  const cycleDaySublabel =
    prediction.hasData && prediction.currentCycleDay
      ? t.home.cycleDayLabel(prediction.currentCycleDay, prediction.effectiveCycleLength)
      : t.common.today;

  const showPeriodAlarmBanner =
    !alarmDismissed &&
    !prediction.isPaused &&
    !prediction.isCurrentlyInPeriod &&
    notifications.periodAlarmEnabled &&
    prediction.daysRemaining !== null &&
    prediction.daysRemaining >= 0 &&
    prediction.daysRemaining <= notifications.periodAlarmDaysBefore;

  const pillTaken = Boolean(todayLog?.pillTaken);
  const pillDisplayName = notifications.pillName.trim() || t.home.pillDefaultName;

  // Compact current-month mini calendar cells
  const nowDate = new Date();
  const curYear = nowDate.getFullYear();
  const curMonth = nowDate.getMonth();
  const weekdays = useMemo(() => getLocalizedWeekdays(language), [language]);
  const miniCells = useMemo(() => {
    const first = new Date(curYear, curMonth, 1, 12, 0, 0);
    const total = new Date(curYear, curMonth + 1, 0, 12, 0, 0).getDate();
    const offset = (first.getDay() + 6) % 7;
    const arr: Array<{ dateKey: string | null; day: number | null }> = [];
    for (let i = 0; i < offset; i++) arr.push({ dateKey: null, day: null });
    for (let d = 1; d <= total; d++) {
      arr.push({
        dateKey: toDateKey(new Date(curYear, curMonth, d, 12, 0, 0)),
        day: d,
      });
    }
    return arr;
  }, [curYear, curMonth]);

  // Recent symptom entries
  const recentSymptomLogs = useMemo(() => {
    return Object.values(logs)
      .filter((l) => l.symptoms.length > 0)
      .sort((a, b) => b.date.localeCompare(a.date))
      .slice(0, 4);
  }, [logs]);

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-1">
        <h1 className="font-display text-2xl font-bold text-[#2A1F2D] sm:text-3xl">
          {greeting}
        </h1>
        <div className="flex flex-wrap items-center gap-2 text-xs text-[#64546B]">
          <span>{formatReadableDate(todayKey, language, true)}</span>
          {!prediction.isPaused && (
            <>
              <span aria-hidden="true">·</span>
              <span className="font-medium text-[#7E57C2]">
                {t.home.phases[prediction.currentPhase]}
              </span>
            </>
          )}
          {regularity === 'irregular' && prediction.hasData && !prediction.isPaused && (
            <>
              <span aria-hidden="true">·</span>
              <span>{t.home.variabilityNote(prediction.variabilityDays)}</span>
            </>
          )}
        </div>
      </div>

      {/* Period Approaching Alarm Banner */}
      {showPeriodAlarmBanner && prediction.daysRemaining !== null && (
        <div
          role="alert"
          className="flex flex-wrap items-center justify-between gap-4 rounded-3xl border border-[#F9A8D4] bg-gradient-to-r from-[#FFF1F2] via-[#FDF2F8] to-[#F5F3FF] px-5 py-4"
        >
          <div className="flex items-start gap-3">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl bg-[#E11D48] text-white">
              <BellRing className="h-5 w-5" />
            </div>
            <div>
              <p className="text-xs font-bold text-[#9D174D]">
                {notifications.discreetMode
                  ? t.notificationsText.discreetCycleBody
                  : t.home.alarmBannerTitle}
              </p>
              <p className="mt-0.5 text-sm font-semibold text-[#2A1F2D]">
                {notifications.discreetMode
                  ? t.notificationsText.discreetCycleBody
                  : prediction.daysRemaining === 0
                    ? t.home.alarmBannerToday
                    : t.home.alarmBannerApproaching(prediction.daysRemaining)}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            {notifications.periodAlarmSound && (
              <button
                type="button"
                onClick={() => playPeriodAlarmChime()}
                className="flex h-10 w-10 items-center justify-center rounded-xl border border-[#F3D5E4] bg-white text-[#B83B6D] transition hover:bg-[#FDF2F8]"
                aria-label="Play chime"
              >
                <Volume2 className="h-4 w-4" />
              </button>
            )}
            <button
              type="button"
              onClick={() => setAlarmDismissed(true)}
              className="min-h-[40px] rounded-xl border border-[#E5D8E8] bg-white px-3.5 py-1.5 text-xs font-semibold text-[#57475E] transition hover:bg-[#FAF6FB]"
            >
              {t.home.alarmSilenceToday}
            </button>
          </div>
        </div>
      )}

      {/* Cycle Paused / Pregnancy State OR Main Countdown Dashboard */}
      {prediction.isPaused ? (
        <div className="grid gap-6 lg:grid-cols-12">
          <section className="rounded-3xl border border-[#E5D8E8] bg-gradient-to-br from-[#F5F3FF] via-white to-[#FDF2F8] p-6 sm:p-8 lg:col-span-7">
            <div className="flex items-start gap-4">
              <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-[#EDE9FE] text-[#7E57C2]">
                <PauseCircle className="h-6 w-6" />
              </div>
              <div>
                <h2 className="font-display text-xl font-bold text-[#2A1F2D]">
                  {t.home.pausedTitle}
                </h2>
                <p className="mt-2 text-sm leading-relaxed text-[#57475E]">
                  {t.home.pausedBody(t.pauseReasons[pauseReason])}
                </p>
                <div className="mt-6 flex flex-wrap gap-3">
                  <button
                    type="button"
                    onClick={onResumeCycle}
                    className="inline-flex min-h-[44px] items-center gap-2 rounded-2xl bg-[#7E57C2] px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-[#6B46B2]"
                  >
                    <PlayCircle className="h-4 w-4 shrink-0" />
                    <span>{t.home.resumeCycleBtn}</span>
                  </button>
                  <button
                    type="button"
                    onClick={onOpenTodayLog}
                    className="inline-flex min-h-[44px] items-center gap-2 rounded-2xl border border-[#DFD0E4] bg-white px-5 py-2.5 text-sm font-semibold text-[#4E3A56] transition hover:bg-[#FAF6FB]"
                  >
                    <HeartPulse className="h-4 w-4 shrink-0 text-[#B83B6D]" />
                    <span>{t.home.logTodayMoodSymptoms}</span>
                  </button>
                </div>
              </div>
            </div>
          </section>

          <section className="rounded-3xl border border-[#ECE2EE] bg-white p-6 lg:col-span-5">
            <div className="flex items-center justify-between gap-3">
              <div className="flex items-center gap-2.5">
                <Pill className="h-5 w-5 text-[#B83B6D]" />
                <div>
                  <p className="text-xs text-[#64546B]">{t.home.pillCardTitle}</p>
                  <p className="text-sm font-bold text-[#2A1F2D]">{pillDisplayName}</p>
                </div>
              </div>
              <button
                type="button"
                onClick={onToggleTodayPill}
                className={`inline-flex min-h-[42px] items-center gap-1.5 rounded-xl px-4 py-2 text-xs font-semibold transition whitespace-nowrap ${
                  pillTaken
                    ? 'bg-[#7E57C2] text-white'
                    : 'border border-[#E5D8E8] bg-[#FAF7FC] text-[#4E3A56] hover:bg-[#F3EAF7]'
                }`}
              >
                <CheckCircle2 className="h-4 w-4 shrink-0" />
                <span>{pillTaken ? t.home.pillTakenToday : t.home.pillMarkTaken}</span>
              </button>
            </div>
          </section>
        </div>
      ) : (
        <>
          <div className="grid gap-6 lg:grid-cols-12 lg:items-stretch">
            {/* Dominant Hero Countdown Card */}
            <section className="flex flex-col justify-between rounded-3xl border border-[#ECE2EE] bg-gradient-to-br from-[#FDF2F8] via-white to-[#F6F1FC] p-6 sm:p-8 lg:col-span-5">
              <div className="flex items-center justify-between gap-3">
                <span className="text-xs font-semibold text-[#8A5A8C]">
                  {prediction.isCurrentlyInPeriod && prediction.currentCycleDay
                    ? t.home.currentlyInPeriod(prediction.currentCycleDay)
                    : t.home.phases[prediction.currentPhase]}
                </span>
                <span className="text-xs text-[#64546B]">
                  {regularity === 'regular' ? t.onboarding.regular : t.onboarding.irregular}
                </span>
              </div>

              <div className="my-6">
                <CycleCountdownRing
                  currentCycleDay={prediction.currentCycleDay}
                  effectiveCycleLength={prediction.effectiveCycleLength}
                  daysRemaining={prediction.daysRemaining}
                  isCurrentlyInPeriod={prediction.isCurrentlyInPeriod}
                  currentPhase={prediction.currentPhase}
                  headlineText={countdownHeadline}
                  cycleDaySublabel={cycleDaySublabel}
                />
              </div>

              <div className="space-y-3">
                <p className="text-center text-xs leading-relaxed text-[#57475E]">
                  {t.home.phaseDescriptions[prediction.currentPhase]}
                </p>
                <div className="grid gap-2.5 sm:grid-cols-2">
                  {prediction.isCurrentlyInPeriod ? (
                    <button
                      type="button"
                      onClick={onEndPeriodToday}
                      className="inline-flex min-h-[46px] items-center justify-center gap-2 rounded-2xl bg-[#7E57C2] px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-[#6B46B2] active:scale-[0.98] whitespace-nowrap"
                    >
                      <Droplets className="h-4 w-4 shrink-0" />
                      <span>{t.home.endPeriodToday}</span>
                    </button>
                  ) : (
                    <button
                      type="button"
                      onClick={onLogPeriodToday}
                      className="inline-flex min-h-[46px] items-center justify-center gap-2 rounded-2xl bg-[#B83B6D] px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-[#9E2F5C] active:scale-[0.98] whitespace-nowrap"
                    >
                      <Droplets className="h-4 w-4 shrink-0" />
                      <span>{t.home.logPeriodToday}</span>
                    </button>
                  )}

                  <button
                    type="button"
                    onClick={onOpenTodayLog}
                    className="inline-flex min-h-[46px] items-center justify-center gap-2 rounded-2xl border border-[#DFD0E4] bg-white px-4 py-2.5 text-sm font-semibold text-[#4E3A56] transition hover:bg-[#FAF6FB] active:scale-[0.98] whitespace-nowrap"
                  >
                    <HeartPulse className="h-4 w-4 shrink-0 text-[#B83B6D]" />
                    <span>{t.home.logTodayMoodSymptoms}</span>
                  </button>
                </div>
                <p className="text-center text-[11px] text-[#7A6882]">
                  {t.home.estimateNotice}
                </p>
              </div>
            </section>

            {/* Key Prediction Metrics, Daily Pill Check-in & Next 3 Cycles */}
            <div className="flex flex-col gap-5 lg:col-span-7">
              <div className="grid grid-cols-2 gap-3.5 sm:gap-4">
                <div className="rounded-2xl border border-[#ECE2EE] bg-white p-4 sm:p-5">
                  <p className="text-xs font-medium text-[#64546B]">
                    {t.home.expectedStart}
                  </p>
                  <p className="mt-2 text-lg font-bold text-[#2A1F2D] tabular-nums sm:text-xl">
                    {prediction.nextPeriodStart
                      ? formatReadableDate(prediction.nextPeriodStart, language)
                      : '--'}
                  </p>
                </div>

                <div className="rounded-2xl border border-[#ECE2EE] bg-white p-4 sm:p-5">
                  <p className="text-xs font-medium text-[#64546B]">
                    {t.home.expectedEnd}
                  </p>
                  <p className="mt-2 text-lg font-bold text-[#2A1F2D] tabular-nums sm:text-xl">
                    {prediction.nextPeriodEnd
                      ? formatReadableDate(prediction.nextPeriodEnd, language)
                      : '--'}
                  </p>
                </div>

                <div className="rounded-2xl border border-[#ECE2EE] bg-white p-4 sm:p-5">
                  <p className="text-xs font-medium text-[#64546B]">
                    {t.home.currentCycleDay}
                  </p>
                  <p className="mt-2 text-lg font-bold text-[#B83B6D] tabular-nums sm:text-xl">
                    {prediction.currentCycleDay
                      ? `${t.common.day} ${prediction.currentCycleDay}`
                      : '--'}
                  </p>
                </div>

                <div className="rounded-2xl border border-[#ECE2EE] bg-white p-4 sm:p-5">
                  <p className="text-xs font-medium text-[#64546B]">
                    {t.home.estimatedOvulation}
                  </p>
                  <p className="mt-2 text-lg font-bold text-[#7E57C2] tabular-nums sm:text-xl">
                    {prediction.ovulationDate
                      ? formatReadableDate(prediction.ovulationDate, language)
                      : '--'}
                  </p>
                </div>
              </div>

              {/* Daily Pill / Supplement Quick Check-in */}
              <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[#ECE2EE] bg-white px-5 py-3.5">
                <div className="flex items-center gap-3">
                  <Pill className="h-5 w-5 shrink-0 text-[#7E57C2]" />
                  <div>
                    <p className="text-xs text-[#64546B]">{t.home.pillCardTitle}</p>
                    <p className="text-sm font-semibold text-[#2A1F2D]">{pillDisplayName}</p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={onToggleTodayPill}
                  className={`inline-flex min-h-[40px] items-center gap-1.5 rounded-xl px-4 py-1.5 text-xs font-semibold transition whitespace-nowrap ${
                    pillTaken
                      ? 'bg-[#7E57C2] text-white'
                      : 'border border-[#DFD0E4] bg-[#FAF7FC] text-[#4E3A56] hover:bg-[#F3EAF7]'
                  }`}
                >
                  <CheckCircle2 className="h-4 w-4 shrink-0" />
                  <span>{pillTaken ? t.home.pillTakenToday : t.home.pillMarkTaken}</span>
                </button>
              </div>

              {/* Fertile Window Banner */}
              {prediction.fertileStart && prediction.fertileEnd && (
                <div className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-[#F3D5E4] bg-[#FDF5F9] px-5 py-4">
                  <div className="flex items-center gap-3">
                    <Sparkles className="h-5 w-5 shrink-0 text-[#C84B78]" />
                    <div>
                      <p className="text-xs font-medium text-[#7B5268]">
                        {t.home.fertileWindow}
                      </p>
                      <p className="text-sm font-semibold text-[#2A1F2D] tabular-nums">
                        {formatReadableDate(prediction.fertileStart, language)} —{' '}
                        {formatReadableDate(prediction.fertileEnd, language)}
                      </p>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => onOpenCalendar()}
                    className="inline-flex min-h-[40px] items-center gap-1.5 text-xs font-semibold text-[#B83B6D] hover:underline whitespace-nowrap shrink-0"
                  >
                    <CalendarDays className="h-4 w-4 shrink-0" />
                    <span>{t.home.openCalendar}</span>
                  </button>
                </div>
              )}

              {/* Next 3 Cycles Prediction List */}
              <section className="flex-1 rounded-3xl border border-[#ECE2EE] bg-white p-5 sm:p-6">
                <h2 className="text-sm font-semibold text-[#2A1F2D]">
                  {t.home.upcomingCyclesTitle}
                </h2>
                {prediction.nextThreeCycles.length === 0 ? (
                  <p className="mt-4 text-sm text-[#64546B]">{t.home.noDataPrompt}</p>
                ) : (
                  <div className="mt-4 divide-y divide-[#F2EAF4]">
                    {prediction.nextThreeCycles.map((cyc) => (
                      <div
                        key={cyc.cycleNumber}
                        className="flex flex-wrap items-center justify-between gap-3 py-3 first:pt-0 last:pb-0"
                      >
                        <div>
                          <p className="text-xs font-medium text-[#7E57C2]">
                            {t.home.cycleNumber(cyc.cycleNumber)}
                          </p>
                          <p className="mt-0.5 text-sm font-semibold text-[#2A1F2D] tabular-nums">
                            {formatReadableDate(cyc.startDate, language, true)} —{' '}
                            {formatReadableDate(cyc.endDate, language)}
                          </p>
                        </div>
                        <div className="text-end">
                          <p className="text-xs text-[#64546B]">{t.home.ovulationLabel}</p>
                          <p className="mt-0.5 text-sm font-medium text-[#57475E] tabular-nums">
                            {formatReadableDate(cyc.ovulationDate, language)}
                          </p>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </section>
            </div>
          </div>

          {/* Dashboard Secondary Row: Mini Monthly Calendar + Symptom History + Previous Cycle Stats */}
          <div className="grid gap-6 lg:grid-cols-12">
            {/* Mini Monthly Calendar */}
            <section className="rounded-3xl border border-[#ECE2EE] bg-white p-5 sm:p-6 lg:col-span-5">
              <div className="flex items-center justify-between gap-2">
                <h2 className="text-sm font-semibold text-[#2A1F2D]">
                  {t.home.miniCalendarTitle} · {formatMonthYear(curYear, curMonth, language)}
                </h2>
                <button
                  type="button"
                  onClick={() => onOpenCalendar()}
                  className="text-xs font-semibold text-[#B83B6D] hover:underline whitespace-nowrap"
                >
                  {t.home.openCalendar}
                </button>
              </div>
              <div className="mt-4 grid grid-cols-7 gap-1 text-center">
                {weekdays.map((w) => (
                  <span key={w} className="text-[10px] font-semibold text-[#7A6882]">
                    {w}
                  </span>
                ))}
              </div>
              <div className="mt-1.5 grid grid-cols-7 gap-1">
                {miniCells.map((cell, idx) => {
                  if (!cell.dateKey || !cell.day) {
                    return <div key={`m-empty-${idx}`} className="aspect-square" />;
                  }
                  const kind = getCalendarDayKind(cell.dateKey, logs, prediction);
                  const isToday = cell.dateKey === todayKey;
                  let cls = 'bg-white text-[#2A1F2D] border-[#F1E8F4]';
                  if (kind === 'recorded_period') {
                    cls = 'bg-[#E11D48] text-white border-[#E11D48]';
                  } else if (kind === 'predicted_period') {
                    cls = 'bg-[#FFF1F2] text-[#BE123C] border-dashed border-[#FB7185]';
                  } else if (kind === 'ovulation') {
                    cls = 'bg-[#8B5CF6] text-white border-[#8B5CF6]';
                  } else if (kind === 'fertile') {
                    cls = 'bg-[#FCE7F3] text-[#9D174D] border-[#F9A8D4]';
                  }
                  return (
                    <button
                      key={cell.dateKey}
                      type="button"
                      onClick={() => onOpenCalendar(cell.dateKey!)}
                      className={`flex aspect-square items-center justify-center rounded-xl border text-xs font-semibold tabular-nums transition hover:opacity-85 ${cls} ${
                        isToday ? 'ring-2 ring-[#2A1F2D]' : ''
                      }`}
                    >
                      {cell.day}
                    </button>
                  );
                })}
              </div>
            </section>

            {/* Recent Symptom History */}
            <section className="rounded-3xl border border-[#ECE2EE] bg-white p-5 sm:p-6 lg:col-span-4">
              <div className="flex items-center justify-between gap-2">
                <h2 className="text-sm font-semibold text-[#2A1F2D]">
                  {t.home.recentSymptomsTitle}
                </h2>
                <button
                  type="button"
                  onClick={onOpenTodayLog}
                  className="text-xs font-semibold text-[#7E57C2] hover:underline whitespace-nowrap"
                >
                  {t.home.logTodayMoodSymptoms}
                </button>
              </div>
              {recentSymptomLogs.length === 0 ? (
                <p className="mt-4 text-xs leading-relaxed text-[#64546B]">
                  {t.home.recentSymptomsEmpty}
                </p>
              ) : (
                <div className="mt-4 divide-y divide-[#F2EAF4]">
                  {recentSymptomLogs.map((entry) => (
                    <button
                      key={entry.date}
                      type="button"
                      onClick={() => onOpenCalendar(entry.date)}
                      className="block w-full py-2.5 text-start first:pt-0 last:pb-0"
                    >
                      <p className="text-xs font-semibold text-[#7E57C2] tabular-nums">
                        {formatReadableDate(entry.date, language, true)}
                      </p>
                      <p className="mt-1 text-xs text-[#2A1F2D]">
                        {entry.symptoms
                          .map((s) => {
                            const inten = entry.symptomIntensities?.[s];
                            return inten
                              ? `${t.symptoms[s]} (${t.intensities[inten]})`
                              : t.symptoms[s];
                          })
                          .join(' · ')}
                      </p>
                    </button>
                  ))}
                </div>
              )}
            </section>

            {/* Previous Cycle Statistics */}
            <section className="rounded-3xl border border-[#ECE2EE] bg-white p-5 sm:p-6 lg:col-span-3">
              <h2 className="text-sm font-semibold text-[#2A1F2D]">
                {t.home.previousStatsTitle}
              </h2>
              <dl className="mt-4 space-y-3 text-xs">
                <div className="flex items-center justify-between">
                  <dt className="text-[#64546B]">{t.insights.stats.avgCycle}</dt>
                  <dd className="font-bold text-[#B83B6D] tabular-nums">
                    {stats.averageCycleLength} {t.insights.stats.daysUnit}
                  </dd>
                </div>
                <div className="flex items-center justify-between">
                  <dt className="text-[#64546B]">{t.insights.stats.avgPeriod}</dt>
                  <dd className="font-bold text-[#7E57C2] tabular-nums">
                    {stats.averagePeriodLength} {t.insights.stats.daysUnit}
                  </dd>
                </div>
                <div className="flex items-center justify-between">
                  <dt className="text-[#64546B]">{t.insights.stats.cyclesLogged}</dt>
                  <dd className="font-bold text-[#2A1F2D] tabular-nums">
                    {stats.totalCyclesLogged}
                  </dd>
                </div>
                <div className="flex items-center justify-between">
                  <dt className="text-[#64546B]">{t.insights.stats.shortestLongest}</dt>
                  <dd className="font-bold text-[#2A1F2D] tabular-nums">
                    {stats.shortestCycle && stats.longestCycle
                      ? `${stats.shortestCycle}–${stats.longestCycle}`
                      : '--'}
                  </dd>
                </div>
              </dl>
            </section>
          </div>
        </>
      )}
    </div>
  );
};
