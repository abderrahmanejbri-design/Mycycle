import React, { useMemo, useState } from 'react';
import {
  Check,
  ChevronLeft,
  ChevronRight,
  Droplets,
  GlassWater,
  Minus,
  Moon,
  Pill,
  Plus,
  Sparkles,
  Thermometer,
  Trash2,
} from 'lucide-react';
import type {
  DayLog,
  FlowLevel,
  Language,
  MoodId,
  PredictionSummary,
  SymptomId,
  SymptomIntensity,
} from '../types';
import { TRANSLATIONS } from '../i18n/translations';
import {
  formatMonthYear,
  formatReadableDate,
  getCalendarDayKind,
  getLocalizedWeekdays,
  getTodayKey,
  parseDateKey,
  toDateKey,
} from '../utils/cycleEngine';

interface CalendarViewProps {
  language: Language;
  logs: Record<string, DayLog>;
  prediction: PredictionSummary;
  selectedDate: string;
  onSelectDate: (dateKey: string) => void;
  onSaveDayLog: (log: DayLog) => void;
  onQuickLogPeriod: (startDate: string) => void;
}

const SYMPTOM_IDS: SymptomId[] = [
  'cramps',
  'backache',
  'headache',
  'tender_breasts',
  'bloating',
  'fatigue',
  'mood_swings',
  'acne',
  'nausea',
  'cravings',
  'other',
];

const INTENSITY_LEVELS: SymptomIntensity[] = ['mild', 'moderate', 'severe'];

const MOOD_IDS: MoodId[] = [
  'happy',
  'calm',
  'sensitive',
  'anxious',
  'irritable',
  'energetic',
  'sad',
];

const FLOW_LEVELS: FlowLevel[] = ['spotting', 'light', 'medium', 'heavy'];

export const CalendarView: React.FC<CalendarViewProps> = ({
  language,
  logs,
  prediction,
  selectedDate,
  onSelectDate,
  onSaveDayLog,
  onQuickLogPeriod,
}) => {
  const t = TRANSLATIONS[language];
  const isRTL = language === 'ar';
  const todayKey = getTodayKey();

  const initialDate = parseDateKey(selectedDate || todayKey);
  const [viewYear, setViewYear] = useState(initialDate.getFullYear());
  const [viewMonth, setViewMonth] = useState(initialDate.getMonth());
  const [savedToast, setSavedToast] = useState(false);

  const weekdays = useMemo(() => getLocalizedWeekdays(language), [language]);

  const calendarCells = useMemo(() => {
    const firstOfMonth = new Date(viewYear, viewMonth, 1, 12, 0, 0);
    const daysInMonth = new Date(viewYear, viewMonth + 1, 0, 12, 0, 0).getDate();
    const startOffset = (firstOfMonth.getDay() + 6) % 7;

    const cells: Array<{ dateKey: string | null; dayNumber: number | null }> = [];
    for (let i = 0; i < startOffset; i++) {
      cells.push({ dateKey: null, dayNumber: null });
    }
    for (let day = 1; day <= daysInMonth; day++) {
      const dt = new Date(viewYear, viewMonth, day, 12, 0, 0);
      cells.push({ dateKey: toDateKey(dt), dayNumber: day });
    }
    return cells;
  }, [viewYear, viewMonth]);

  const currentLog: DayLog = logs[selectedDate] ?? {
    date: selectedDate,
    isPeriod: false,
    symptoms: [],
    note: '',
  };

  const selectedDayKind = getCalendarDayKind(selectedDate, logs, prediction);

  const navigateMonth = (delta: number) => {
    const next = new Date(viewYear, viewMonth + delta, 1, 12, 0, 0);
    setViewYear(next.getFullYear());
    setViewMonth(next.getMonth());
  };

  const jumpToToday = () => {
    const now = new Date();
    setViewYear(now.getFullYear());
    setViewMonth(now.getMonth());
    onSelectDate(todayKey);
  };

  const commitLog = (updated: DayLog) => {
    onSaveDayLog(updated);
    setSavedToast(true);
    window.setTimeout(() => setSavedToast(false), 1600);
  };

  const togglePeriodDay = () => {
    const nextIsPeriod = !currentLog.isPeriod;
    commitLog({
      ...currentLog,
      isPeriod: nextIsPeriod,
      flow: nextIsPeriod ? currentLog.flow || 'medium' : undefined,
    });
  };

  const setFlow = (flow: FlowLevel) => {
    commitLog({
      ...currentLog,
      isPeriod: true,
      flow,
    });
  };

  const toggleSymptom = (symptom: SymptomId) => {
    const exists = currentLog.symptoms.includes(symptom);
    const symptoms = exists
      ? currentLog.symptoms.filter((s) => s !== symptom)
      : [...currentLog.symptoms, symptom];
    const nextIntensities = { ...(currentLog.symptomIntensities ?? {}) };
    if (exists) {
      delete nextIntensities[symptom];
    } else if (!nextIntensities[symptom]) {
      nextIntensities[symptom] = 'moderate';
    }
    commitLog({
      ...currentLog,
      symptoms,
      symptomIntensities: nextIntensities,
      otherSymptomNote:
        symptom === 'other' && exists ? undefined : currentLog.otherSymptomNote,
    });
  };

  const setSymptomIntensity = (symptom: SymptomId, intensity: SymptomIntensity) => {
    commitLog({
      ...currentLog,
      symptomIntensities: {
        ...(currentLog.symptomIntensities ?? {}),
        [symptom]: intensity,
      },
    });
  };

  const toggleMood = (mood: MoodId) => {
    commitLog({
      ...currentLog,
      mood: currentLog.mood === mood ? undefined : mood,
    });
  };

  const adjustWater = (delta: number) => {
    const next = Math.max(0, Math.min(16, (currentLog.waterGlasses ?? 0) + delta));
    commitLog({ ...currentLog, waterGlasses: next === 0 ? undefined : next });
  };

  const adjustSleep = (delta: number) => {
    const base = currentLog.sleepHours ?? 7;
    const next = Math.max(0, Math.min(14, Math.round((base + delta) * 2) / 2));
    commitLog({ ...currentLog, sleepHours: next === 0 ? undefined : next });
  };

  const updateBbt = (val: string) => {
    const num = parseFloat(val);
    if (!val) {
      onSaveDayLog({ ...currentLog, temperatureC: undefined });
      return;
    }
    if (!Number.isNaN(num)) {
      onSaveDayLog({ ...currentLog, temperatureC: Math.min(42, Math.max(34, num)) });
    }
  };

  const setPain = (lvl: number) => {
    commitLog({
      ...currentLog,
      painLevel: currentLog.painLevel === lvl ? undefined : lvl,
    });
  };

  const togglePill = () => {
    commitLog({
      ...currentLog,
      pillTaken: !currentLog.pillTaken,
    });
  };

  const updateNote = (note: string) => {
    onSaveDayLog({ ...currentLog, note });
  };

  const clearSelectedDay = () => {
    onSaveDayLog({
      date: selectedDate,
      isPeriod: false,
      symptoms: [],
      mood: undefined,
      note: '',
    });
  };

  const selectedKindLabel =
    selectedDayKind === 'recorded_period'
      ? t.calendar.recordedTag
      : selectedDayKind === 'predicted_period'
        ? t.calendar.predictedTag
        : selectedDayKind === 'ovulation'
          ? t.calendar.ovulationTag
          : selectedDayKind === 'fertile'
            ? t.calendar.fertileTag
            : null;

  const hasAnyContent = Boolean(
    currentLog.isPeriod ||
      currentLog.symptoms.length > 0 ||
      currentLog.mood ||
      currentLog.note ||
      currentLog.waterGlasses ||
      currentLog.sleepHours ||
      currentLog.temperatureC ||
      currentLog.painLevel !== undefined ||
      currentLog.pillTaken
  );

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-2xl font-bold text-[#2A1F2D] sm:text-3xl">
          {t.calendar.title}
        </h1>
        <p className="mt-1 text-sm text-[#64546B]">{t.calendar.subtitle}</p>
      </div>

      <div className="grid gap-6 lg:grid-cols-12 lg:items-start">
        {/* Monthly Calendar Grid */}
        <section className="rounded-3xl border border-[#ECE2EE] bg-white p-4 sm:p-6 lg:col-span-7">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h2 className="text-lg font-bold text-[#2A1F2D]">
              {formatMonthYear(viewYear, viewMonth, language)}
            </h2>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={jumpToToday}
                className="min-h-[40px] rounded-xl border border-[#E5D8E8] bg-[#FAF7FC] px-3.5 py-1.5 text-xs font-semibold text-[#57475E] transition hover:bg-[#F3EAF7] whitespace-nowrap shrink-0"
              >
                {t.common.today}
              </button>
              <button
                type="button"
                onClick={() => navigateMonth(-1)}
                className="flex h-10 w-10 items-center justify-center rounded-xl border border-[#E5D8E8] bg-white text-[#4E3A56] transition hover:bg-[#FAF7FC]"
                aria-label="Previous month"
              >
                {isRTL ? <ChevronRight className="h-5 w-5" /> : <ChevronLeft className="h-5 w-5" />}
              </button>
              <button
                type="button"
                onClick={() => navigateMonth(1)}
                className="flex h-10 w-10 items-center justify-center rounded-xl border border-[#E5D8E8] bg-white text-[#4E3A56] transition hover:bg-[#FAF7FC]"
                aria-label="Next month"
              >
                {isRTL ? <ChevronLeft className="h-5 w-5" /> : <ChevronRight className="h-5 w-5" />}
              </button>
            </div>
          </div>

          {/* Weekday Headers */}
          <div className="mt-5 grid grid-cols-7 gap-1.5 text-center">
            {weekdays.map((wd) => (
              <div
                key={wd}
                className="py-1.5 text-xs font-semibold text-[#7A6882]"
              >
                {wd}
              </div>
            ))}
          </div>

          {/* Day Cells */}
          <div className="mt-1 grid grid-cols-7 gap-1.5 sm:gap-2">
            {calendarCells.map((cell, idx) => {
              if (!cell.dateKey || !cell.dayNumber) {
                return <div key={`empty-${idx}`} className="aspect-square" />;
              }

              const dateKey = cell.dateKey;
              const kind = getCalendarDayKind(dateKey, logs, prediction);
              const isSelected = dateKey === selectedDate;
              const isToday = dateKey === todayKey;
              const log = logs[dateKey];
              const hasExtraNotes = Boolean(
                log &&
                  (log.symptoms.length > 0 ||
                    log.mood ||
                    log.note.trim() ||
                    log.waterGlasses ||
                    log.sleepHours ||
                    log.temperatureC ||
                    log.pillTaken)
              );

              let cellStyle =
                'bg-white text-[#2A1F2D] border-[#ECE2EE] hover:bg-[#FAF6FB]';
              if (kind === 'recorded_period') {
                cellStyle =
                  'bg-[#E11D48] text-white border-[#E11D48] hover:bg-[#BE123C]';
              } else if (kind === 'predicted_period') {
                cellStyle =
                  'bg-[#FFF1F2] text-[#BE123C] border-dashed border-[#FB7185] hover:bg-[#FFE4E6]';
              } else if (kind === 'ovulation') {
                cellStyle =
                  'bg-[#8B5CF6] text-white border-[#8B5CF6] hover:bg-[#7C3AED]';
              } else if (kind === 'fertile') {
                cellStyle =
                  'bg-[#FCE7F3] text-[#9D174D] border-[#F9A8D4] hover:bg-[#FBCFE8]';
              }

              return (
                <button
                  key={dateKey}
                  type="button"
                  onClick={() => onSelectDate(dateKey)}
                  className={`relative flex aspect-square min-h-[44px] flex-col items-center justify-center rounded-2xl border text-sm font-semibold tabular-nums transition active:scale-[0.96] ${cellStyle} ${
                    isSelected ? 'ring-2 ring-[#2A1F2D] ring-offset-2' : ''
                  }`}
                >
                  <span>{cell.dayNumber}</span>

                  {isToday && (
                    <span
                      className={`mt-0.5 text-[9px] font-bold leading-none ${
                        kind === 'recorded_period' || kind === 'ovulation'
                          ? 'text-white/90'
                          : 'text-[#B83B6D]'
                      }`}
                    >
                      •
                    </span>
                  )}

                  {hasExtraNotes && !isToday && (
                    <span
                      className={`mt-0.5 h-1.5 w-1.5 rounded-full ${
                        kind === 'recorded_period' || kind === 'ovulation'
                          ? 'bg-white/85'
                          : 'bg-[#7E57C2]'
                      }`}
                      aria-hidden="true"
                    />
                  )}
                </button>
              );
            })}
          </div>

          {/* Color Legend */}
          <div className="mt-6 flex flex-wrap items-center gap-x-5 gap-y-2.5 border-t border-[#F1E8F4] pt-4 text-xs text-[#57475E]">
            <div className="flex items-center gap-2">
              <span className="h-3.5 w-3.5 rounded-md bg-[#E11D48]" aria-hidden="true" />
              <span>{t.calendar.legend.period}</span>
            </div>
            <div className="flex items-center gap-2">
              <span
                className="h-3.5 w-3.5 rounded-md border border-dashed border-[#FB7185] bg-[#FFF1F2]"
                aria-hidden="true"
              />
              <span>{t.calendar.legend.predictedPeriod}</span>
            </div>
            <div className="flex items-center gap-2">
              <span
                className="h-3.5 w-3.5 rounded-md border border-[#F9A8D4] bg-[#FCE7F3]"
                aria-hidden="true"
              />
              <span>{t.calendar.legend.fertile}</span>
            </div>
            <div className="flex items-center gap-2">
              <span className="h-3.5 w-3.5 rounded-md bg-[#8B5CF6]" aria-hidden="true" />
              <span>{t.calendar.legend.ovulation}</span>
            </div>
            <div className="flex items-center gap-2">
              <span
                className="h-3.5 w-3.5 rounded-md border border-[#DCD0E0] bg-white"
                aria-hidden="true"
              />
              <span>{t.calendar.legend.normal}</span>
            </div>
          </div>
        </section>

        {/* Selected Day Details & Daily Wellness Logger */}
        <section className="space-y-5 rounded-3xl border border-[#ECE2EE] bg-white p-5 sm:p-6 lg:col-span-5">
          <div className="flex items-start justify-between gap-3 border-b border-[#F2EAF4] pb-4">
            <div>
              <p className="text-xs font-medium text-[#7A6882]">
                {t.calendar.selectedDayTitle}
              </p>
              <h3 className="mt-0.5 text-lg font-bold text-[#2A1F2D] tabular-nums">
                {formatReadableDate(selectedDate, language, true)}
              </h3>
              {selectedKindLabel && (
                <p className="mt-1 flex items-center gap-1.5 text-xs font-medium text-[#B83B6D]">
                  <Sparkles className="h-3.5 w-3.5 shrink-0" />
                  <span>{selectedKindLabel}</span>
                </p>
              )}
            </div>

            <div className="flex items-center gap-2">
              {savedToast && (
                <span className="inline-flex items-center gap-1 text-xs font-semibold text-[#7E57C2]">
                  <Check className="h-3.5 w-3.5" />
                  {t.calendar.daySaved}
                </span>
              )}
              {hasAnyContent && (
                <button
                  type="button"
                  onClick={clearSelectedDay}
                  className="flex h-10 w-10 items-center justify-center rounded-xl text-[#7A6882] transition hover:bg-[#FFF1F2] hover:text-[#E11D48]"
                  aria-label={t.common.clear}
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              )}
            </div>
          </div>

          {/* Toggle Period Day + Quick Multi-Day Button */}
          <div className="space-y-2.5">
            <button
              type="button"
              onClick={togglePeriodDay}
              className={`flex min-h-[48px] w-full items-center justify-between rounded-2xl border px-4 py-3 text-sm font-semibold transition ${
                currentLog.isPeriod
                  ? 'border-[#E11D48] bg-[#E11D48] text-white'
                  : 'border-[#E5D8E8] bg-[#FDF9FB] text-[#2A1F2D] hover:bg-[#FDF2F8]'
              }`}
            >
              <span className="flex items-center gap-2.5">
                <Droplets className="h-4 w-4 shrink-0" />
                <span>{t.calendar.isPeriodDay}</span>
              </span>
              <span className="text-xs font-bold">
                {currentLog.isPeriod ? '✓' : '+'}
              </span>
            </button>

            {!currentLog.isPeriod && (
              <button
                type="button"
                onClick={() => onQuickLogPeriod(selectedDate)}
                className="min-h-[42px] w-full rounded-xl border border-[#F3D5E4] bg-[#FDF5F9] px-4 py-2 text-xs font-semibold text-[#9D174D] transition hover:bg-[#FCE7F3]"
              >
                {t.calendar.quickLogPeriod(prediction.effectivePeriodLength)}
              </button>
            )}
          </div>

          {/* Flow Intensity */}
          {currentLog.isPeriod && (
            <div>
              <p className="mb-2 text-xs font-semibold text-[#57475E]">
                {t.calendar.flowLabel}
              </p>
              <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
                {FLOW_LEVELS.map((lvl) => {
                  const active = currentLog.flow === lvl;
                  return (
                    <button
                      key={lvl}
                      type="button"
                      onClick={() => setFlow(lvl)}
                      className={`min-h-[40px] rounded-xl border px-2.5 py-1.5 text-xs font-semibold transition whitespace-nowrap ${
                        active
                          ? 'border-[#E11D48] bg-[#FFF1F2] text-[#BE123C]'
                          : 'border-[#ECE2EE] bg-white text-[#57475E] hover:bg-[#FAF6FB]'
                      }`}
                    >
                      {t.calendar.flows[lvl]}
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {/* Symptoms & Intensity */}
          <div className="space-y-3">
            <p className="text-xs font-semibold text-[#57475E]">
              {t.calendar.symptomsLabel}
            </p>
            <div className="flex flex-wrap gap-2">
              {SYMPTOM_IDS.map((id) => {
                const active = currentLog.symptoms.includes(id);
                return (
                  <button
                    key={id}
                    type="button"
                    onClick={() => toggleSymptom(id)}
                    className={`min-h-[38px] rounded-xl border px-3 py-1.5 text-xs font-medium transition whitespace-nowrap ${
                      active
                        ? 'border-[#B83B6D] bg-[#FDF2F8] font-semibold text-[#9D174D]'
                        : 'border-[#ECE2EE] bg-white text-[#57475E] hover:bg-[#FAF6FB]'
                    }`}
                  >
                    {t.symptoms[id]}
                  </button>
                );
              })}
            </div>

            {currentLog.symptoms.includes('other') && (
              <input
                type="text"
                value={currentLog.otherSymptomNote ?? ''}
                onChange={(e) =>
                  onSaveDayLog({ ...currentLog, otherSymptomNote: e.target.value })
                }
                placeholder={t.calendar.otherSymptomPlaceholder}
                className="min-h-[40px] w-full rounded-xl border border-[#E5D8E8] bg-[#FDFBFC] px-3 text-xs text-[#2A1F2D]"
              />
            )}

            {currentLog.symptoms.length > 0 && (
              <div className="space-y-2 rounded-2xl border border-[#F1E8F4] bg-[#FDFBFC] p-3">
                <p className="text-[11px] font-semibold text-[#64546B]">
                  {t.calendar.intensityLabel}
                </p>
                {currentLog.symptoms.map((sym) => {
                  const activeInt = currentLog.symptomIntensities?.[sym] ?? 'moderate';
                  return (
                    <div
                      key={sym}
                      className="flex flex-wrap items-center justify-between gap-2 text-xs"
                    >
                      <span className="font-medium text-[#2A1F2D]">
                        {t.symptoms[sym]}
                      </span>
                      <div className="flex items-center gap-1">
                        {INTENSITY_LEVELS.map((lvl) => (
                          <button
                            key={lvl}
                            type="button"
                            onClick={() => setSymptomIntensity(sym, lvl)}
                            className={`rounded-lg border px-2.5 py-1 text-[11px] font-semibold transition ${
                              activeInt === lvl
                                ? 'border-[#B83B6D] bg-[#B83B6D] text-white'
                                : 'border-[#E5D8E8] bg-white text-[#57475E]'
                            }`}
                          >
                            {t.intensities[lvl]}
                          </button>
                        ))}
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>

          {/* Mood */}
          <div>
            <p className="mb-2 text-xs font-semibold text-[#57475E]">
              {t.calendar.moodLabel}
            </p>
            <div className="flex flex-wrap gap-2">
              {MOOD_IDS.map((id) => {
                const active = currentLog.mood === id;
                return (
                  <button
                    key={id}
                    type="button"
                    onClick={() => toggleMood(id)}
                    className={`min-h-[38px] rounded-xl border px-3 py-1.5 text-xs font-medium transition whitespace-nowrap ${
                      active
                        ? 'border-[#7E57C2] bg-[#F3EEFC] font-semibold text-[#5B21B6]'
                        : 'border-[#ECE2EE] bg-white text-[#57475E] hover:bg-[#FAF6FB]'
                    }`}
                  >
                    {t.moods[id]}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Enriched Daily Wellness: Water, Sleep, BBT, Pain, Pill */}
          <div className="space-y-3 border-t border-[#F2EAF4] pt-4">
            <p className="text-xs font-semibold text-[#57475E]">
              {t.calendar.wellnessTitle}
            </p>

            <div className="grid gap-3 sm:grid-cols-2">
              {/* Hydration */}
              <div className="flex items-center justify-between rounded-2xl border border-[#EFE6F2] bg-[#FDFBFC] px-3 py-2">
                <div className="flex items-center gap-2 text-xs font-medium text-[#4E3A56]">
                  <GlassWater className="h-4 w-4 text-[#7E57C2]" />
                  <span>{t.calendar.waterLabel}</span>
                </div>
                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => adjustWater(-1)}
                    className="flex h-8 w-8 items-center justify-center rounded-lg border border-[#E5D8E8] bg-white text-[#4E3A56]"
                    aria-label="Decrease water"
                  >
                    <Minus className="h-3.5 w-3.5" />
                  </button>
                  <span className="min-w-[44px] text-center text-xs font-bold text-[#2A1F2D] tabular-nums">
                    {currentLog.waterGlasses ?? 0} {t.calendar.glassesUnit}
                  </span>
                  <button
                    type="button"
                    onClick={() => adjustWater(1)}
                    className="flex h-8 w-8 items-center justify-center rounded-lg border border-[#E5D8E8] bg-white text-[#4E3A56]"
                    aria-label="Increase water"
                  >
                    <Plus className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>

              {/* Sleep */}
              <div className="flex items-center justify-between rounded-2xl border border-[#EFE6F2] bg-[#FDFBFC] px-3 py-2">
                <div className="flex items-center gap-2 text-xs font-medium text-[#4E3A56]">
                  <Moon className="h-4 w-4 text-[#7E57C2]" />
                  <span>{t.calendar.sleepLabel}</span>
                </div>
                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => adjustSleep(-0.5)}
                    className="flex h-8 w-8 items-center justify-center rounded-lg border border-[#E5D8E8] bg-white text-[#4E3A56]"
                    aria-label="Decrease sleep"
                  >
                    <Minus className="h-3.5 w-3.5" />
                  </button>
                  <span className="min-w-[44px] text-center text-xs font-bold text-[#2A1F2D] tabular-nums">
                    {currentLog.sleepHours ?? 0} {t.calendar.hoursUnit}
                  </span>
                  <button
                    type="button"
                    onClick={() => adjustSleep(0.5)}
                    className="flex h-8 w-8 items-center justify-center rounded-lg border border-[#E5D8E8] bg-white text-[#4E3A56]"
                    aria-label="Increase sleep"
                  >
                    <Plus className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>
            </div>

            <div className="grid gap-3 sm:grid-cols-2">
              {/* Basal Temp */}
              <label className="flex items-center justify-between gap-2 rounded-2xl border border-[#EFE6F2] bg-[#FDFBFC] px-3 py-2 text-xs font-medium text-[#4E3A56]">
                <span className="flex items-center gap-1.5">
                  <Thermometer className="h-4 w-4 text-[#B83B6D]" />
                  <span>{t.calendar.bbtLabel}</span>
                </span>
                <input
                  type="number"
                  step="0.1"
                  min="35"
                  max="40"
                  placeholder="36.6"
                  value={currentLog.temperatureC ?? ''}
                  onChange={(e) => updateBbt(e.target.value)}
                  className="w-16 rounded-lg border border-[#E5D8E8] bg-white px-2 py-1 text-center text-xs font-semibold text-[#2A1F2D] tabular-nums"
                />
              </label>

              {/* Daily Pill Taken */}
              <button
                type="button"
                onClick={togglePill}
                className={`flex min-h-[42px] items-center justify-between rounded-2xl border px-3 py-2 text-xs font-semibold transition ${
                  currentLog.pillTaken
                    ? 'border-[#7E57C2] bg-[#F3EEFC] text-[#5B21B6]'
                    : 'border-[#EFE6F2] bg-[#FDFBFC] text-[#4E3A56]'
                }`}
              >
                <span className="flex items-center gap-1.5">
                  <Pill className="h-4 w-4" />
                  <span>{t.calendar.pillTakenLabel}</span>
                </span>
                <span>{currentLog.pillTaken ? '✓' : '+'}</span>
              </button>
            </div>

            {/* Pain Level 0-5 */}
            <div className="flex items-center justify-between gap-2">
              <span className="text-xs font-medium text-[#57475E]">
                {t.calendar.painLabel}
              </span>
              <div className="flex items-center gap-1.5">
                {[0, 1, 2, 3, 4, 5].map((lvl) => {
                  const active = currentLog.painLevel === lvl;
                  return (
                    <button
                      key={lvl}
                      type="button"
                      onClick={() => setPain(lvl)}
                      className={`flex h-8 w-8 items-center justify-center rounded-lg border text-xs font-bold tabular-nums transition ${
                        active
                          ? 'border-[#B83B6D] bg-[#B83B6D] text-white'
                          : 'border-[#E5D8E8] bg-white text-[#57475E]'
                      }`}
                    >
                      {lvl}
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

          {/* Personal Note / Diary */}
          <div>
            <label
              htmlFor="daily-diary-note"
              className="mb-2 block text-xs font-semibold text-[#57475E]"
            >
              {t.calendar.noteLabel}
            </label>
            <textarea
              id="daily-diary-note"
              rows={3}
              value={currentLog.note}
              onChange={(e) => updateNote(e.target.value)}
              placeholder={t.calendar.notePlaceholder}
              className="w-full rounded-2xl border border-[#E5D8E8] bg-[#FDFBFC] p-3.5 text-sm text-[#2A1F2D] placeholder:text-[#9A8BA0] focus:border-[#B83B6D] focus:bg-white focus:outline-none"
            />
          </div>
        </section>
      </div>
    </div>
  );
};
