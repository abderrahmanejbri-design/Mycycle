import type {
  CalendarDayKind,
  CyclePhase,
  CycleRecord,
  CycleStatistics,
  DayLog,
  MoodId,
  PredictedCycle,
  PredictionSummary,
  SymptomId,
  UserProfile,
} from '../types';

/**
 * Pure local YYYY-MM-DD date utilities (never shifts across timezones).
 */
export function toDateKey(date: Date): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function getTodayKey(): string {
  return toDateKey(new Date());
}

export function parseDateKey(key: string): Date {
  const [y, m, d] = key.split('-').map(Number);
  return new Date(y, (m || 1) - 1, d || 1, 12, 0, 0, 0);
}

export function addDays(key: string, days: number): string {
  const dt = parseDateKey(key);
  dt.setDate(dt.getDate() + days);
  return toDateKey(dt);
}

export function diffDays(fromKey: string, toKey: string): number {
  const a = parseDateKey(fromKey);
  const b = parseDateKey(toKey);
  const msPerDay = 24 * 60 * 60 * 1000;
  return Math.round((b.getTime() - a.getTime()) / msPerDay);
}

export function formatReadableDate(key: string, language: 'en' | 'fr' | 'ar', includeYear = false): string {
  const locale = language === 'ar' ? 'ar-EG' : language === 'fr' ? 'fr-FR' : 'en-US';
  const date = parseDateKey(key);
  return new Intl.DateTimeFormat(locale, {
    month: 'short',
    day: 'numeric',
    ...(includeYear ? { year: 'numeric' } : {}),
  }).format(date);
}

export function formatMonthYear(year: number, monthIndex: number, language: 'en' | 'fr' | 'ar'): string {
  const locale = language === 'ar' ? 'ar-EG' : language === 'fr' ? 'fr-FR' : 'en-US';
  const date = new Date(year, monthIndex, 1, 12, 0, 0);
  return new Intl.DateTimeFormat(locale, {
    month: 'long',
    year: 'numeric',
  }).format(date);
}

export function getLocalizedWeekdays(language: 'en' | 'fr' | 'ar'): string[] {
  const locale = language === 'ar' ? 'ar-EG' : language === 'fr' ? 'fr-FR' : 'en-US';
  // Monday-first week for clean international & French/English/Arabic calendar alignment
  // Jan 5, 2026 is a Monday
  const days: string[] = [];
  for (let i = 0; i < 7; i++) {
    const dt = new Date(2026, 0, 5 + i, 12, 0, 0);
    days.push(new Intl.DateTimeFormat(locale, { weekday: 'short' }).format(dt));
  }
  return days;
}

/**
 * Group recorded period DayLogs into chronological CycleRecords.
 * Adjacent days (or 1-day gap spotting pause) belong to the same period episode;
 * a gap >= 4 days starts a new menstrual cycle.
 */
export function deriveCyclesFromLogs(logs: Record<string, DayLog>): CycleRecord[] {
  const periodDates = Object.values(logs)
    .filter((l) => l.isPeriod)
    .map((l) => l.date)
    .sort();

  if (periodDates.length === 0) return [];

  const episodes: Array<{ startDate: string; endDate: string }> = [];
  let currentStart = periodDates[0];
  let currentEnd = periodDates[0];

  for (let i = 1; i < periodDates.length; i++) {
    const nextDate = periodDates[i];
    const gap = diffDays(currentEnd, nextDate);
    if (gap <= 3) {
      currentEnd = nextDate;
    } else {
      episodes.push({ startDate: currentStart, endDate: currentEnd });
      currentStart = nextDate;
      currentEnd = nextDate;
    }
  }
  episodes.push({ startDate: currentStart, endDate: currentEnd });

  return episodes.map((ep, idx) => {
    const nextEp = episodes[idx + 1];
    const cycleLength = nextEp ? diffDays(ep.startDate, nextEp.startDate) : null;
    const periodLength = diffDays(ep.startDate, ep.endDate) + 1;
    return {
      id: `cycle-${ep.startDate}`,
      startDate: ep.startDate,
      endDate: ep.endDate,
      periodLength,
      cycleLength,
    };
  });
}

/**
 * Smart cycle prediction engine:
 * Learns adaptive cycle length & period duration from recorded history (weighted toward recent cycles),
 * while falling back smoothly to user profile defaults.
 */
export function computePredictions(
  profile: UserProfile,
  logs: Record<string, DayLog>,
  todayKey: string = getTodayKey()
): PredictionSummary {
  const cycles = deriveCyclesFromLogs(logs);
  const isPaused = Boolean(profile.cyclePaused);

  if (cycles.length === 0 || isPaused) {
    const latestCycle = cycles[cycles.length - 1];
    return {
      hasData: cycles.length > 0,
      isPaused,
      lastPeriodStart: latestCycle?.startDate ?? null,
      lastPeriodEnd: latestCycle?.endDate ?? null,
      effectiveCycleLength: profile.defaultCycleLength,
      effectivePeriodLength: profile.defaultPeriodLength,
      variabilityDays: profile.regularity === 'irregular' ? 4 : 1,
      nextPeriodStart: null,
      nextPeriodEnd: null,
      daysRemaining: null,
      currentCycleDay: null,
      ovulationDate: null,
      daysUntilOvulation: null,
      fertileStart: null,
      fertileEnd: null,
      isCurrentlyInPeriod: Boolean(logs[todayKey]?.isPeriod),
      isCurrentlyFertile: false,
      currentPhase: 'follicular',
      nextThreeCycles: [],
    };
  }

  // Filter plausible cycle lengths (18 to 60 days) to avoid outliers skewing averages
  const validCycleLengths = cycles
    .map((c) => c.cycleLength)
    .filter((len): len is number => len !== null && len >= 18 && len <= 60);

  let effectiveCycleLength = profile.defaultCycleLength;
  if (validCycleLengths.length > 0) {
    let weightedSum = 0;
    let totalWeight = 0;
    validCycleLengths.forEach((len, idx) => {
      const weight = idx + 1;
      weightedSum += len * weight;
      totalWeight += weight;
    });
    const observedAvg = weightedSum / totalWeight;
    effectiveCycleLength =
      validCycleLengths.length === 1
        ? Math.round(observedAvg * 0.7 + profile.defaultCycleLength * 0.3)
        : Math.round(observedAvg);
  }

  const validPeriodLengths = cycles
    .map((c) => c.periodLength)
    .filter((len) => len >= 1 && len <= 12);

  let effectivePeriodLength = profile.defaultPeriodLength;
  if (validPeriodLengths.length > 0) {
    const avgPeriod =
      validPeriodLengths.reduce((acc, v) => acc + v, 0) / validPeriodLengths.length;
    effectivePeriodLength =
      validPeriodLengths.length === 1
        ? Math.round(avgPeriod * 0.6 + profile.defaultPeriodLength * 0.4)
        : Math.round(avgPeriod);
  }

  let variabilityDays = profile.regularity === 'irregular' ? 4 : 1;
  if (validCycleLengths.length >= 2) {
    const minLen = Math.min(...validCycleLengths);
    const maxLen = Math.max(...validCycleLengths);
    variabilityDays = Math.max(1, Math.min(7, Math.ceil((maxLen - minLen) / 2)));
  }

  const latestCycle = cycles[cycles.length - 1];
  const lastPeriodStart = latestCycle.startDate;
  const lastPeriodEnd = latestCycle.endDate;

  const nextPeriodStart = addDays(lastPeriodStart, effectiveCycleLength);
  const nextPeriodEnd = addDays(nextPeriodStart, effectivePeriodLength - 1);
  const daysRemaining = diffDays(todayKey, nextPeriodStart);
  const currentCycleDay = Math.max(1, diffDays(lastPeriodStart, todayKey) + 1);

  const lutealOffset = Math.min(14, Math.max(10, Math.floor(effectiveCycleLength / 2)));
  const ovulationDate = addDays(nextPeriodStart, -lutealOffset);
  const daysUntilOvulation = diffDays(todayKey, ovulationDate);
  const fertileStart = addDays(ovulationDate, -5);
  const fertileEnd = addDays(ovulationDate, 1);

  const isCurrentlyInPeriod =
    Boolean(logs[todayKey]?.isPeriod) ||
    (todayKey >= lastPeriodStart &&
      todayKey <= addDays(lastPeriodStart, effectivePeriodLength - 1) &&
      latestCycle.periodLength >= 1 &&
      todayKey <= lastPeriodEnd);

  const isCurrentlyFertile = todayKey >= fertileStart && todayKey <= fertileEnd;

  let currentPhase: CyclePhase = 'follicular';
  if (isCurrentlyInPeriod) {
    currentPhase = 'menstrual';
  } else if (todayKey >= addDays(ovulationDate, -1) && todayKey <= addDays(ovulationDate, 1)) {
    currentPhase = 'ovulation';
  } else if (todayKey > addDays(ovulationDate, 1)) {
    currentPhase = 'luteal';
  } else {
    currentPhase = 'follicular';
  }

  const nextThreeCycles: PredictedCycle[] = [];
  let baseStart = nextPeriodStart;
  if (diffDays(nextPeriodStart, todayKey) > effectiveCycleLength) {
    const cyclesMissed = Math.floor(diffDays(nextPeriodStart, todayKey) / effectiveCycleLength);
    baseStart = addDays(nextPeriodStart, cyclesMissed * effectiveCycleLength);
  }

  for (let i = 0; i < 3; i++) {
    const start = addDays(baseStart, i * effectiveCycleLength);
    const end = addDays(start, effectivePeriodLength - 1);
    const ovu = addDays(start, -lutealOffset);
    const fStart = addDays(ovu, -5);
    const fEnd = addDays(ovu, 1);
    nextThreeCycles.push({
      cycleNumber: i + 1,
      startDate: start,
      endDate: end,
      ovulationDate: ovu,
      fertileStart: fStart,
      fertileEnd: fEnd,
    });
  }

  return {
    hasData: true,
    isPaused: false,
    lastPeriodStart,
    lastPeriodEnd,
    effectiveCycleLength,
    effectivePeriodLength,
    variabilityDays,
    nextPeriodStart,
    nextPeriodEnd,
    daysRemaining,
    currentCycleDay,
    ovulationDate,
    daysUntilOvulation,
    fertileStart,
    fertileEnd,
    isCurrentlyInPeriod,
    isCurrentlyFertile,
    currentPhase,
    nextThreeCycles,
  };
}

/**
 * Determine calendar day classification (Red period, Pink fertile, Purple ovulation, White normal).
 */
export function getCalendarDayKind(
  dateKey: string,
  logs: Record<string, DayLog>,
  prediction: PredictionSummary
): CalendarDayKind {
  if (logs[dateKey]?.isPeriod) {
    return 'recorded_period';
  }

  if (!prediction.hasData || prediction.isPaused) {
    return 'normal';
  }

  if (prediction.ovulationDate === dateKey) {
    return 'ovulation';
  }

  for (const cyc of prediction.nextThreeCycles) {
    if (dateKey >= cyc.startDate && dateKey <= cyc.endDate) {
      return 'predicted_period';
    }
    if (dateKey === cyc.ovulationDate) {
      return 'ovulation';
    }
  }

  if (
    prediction.fertileStart &&
    prediction.fertileEnd &&
    dateKey >= prediction.fertileStart &&
    dateKey <= prediction.fertileEnd
  ) {
    return 'fertile';
  }

  for (const cyc of prediction.nextThreeCycles) {
    if (dateKey >= cyc.fertileStart && dateKey <= cyc.fertileEnd) {
      return 'fertile';
    }
  }

  return 'normal';
}

export function computeStatistics(
  profile: UserProfile,
  logs: Record<string, DayLog>,
  prediction: PredictionSummary
): CycleStatistics {
  const cycles = deriveCyclesFromLogs(logs);
  const validCycleLengths = cycles
    .map((c) => c.cycleLength)
    .filter((len): len is number => len !== null && len >= 18 && len <= 60);

  const symptomCounts: Partial<Record<SymptomId, number>> = {};
  const moodCounts: Partial<Record<MoodId, number>> = {};
  let totalLoggedDays = 0;
  let waterSum = 0;
  let waterCount = 0;
  let sleepSum = 0;
  let sleepCount = 0;

  Object.values(logs).forEach((log) => {
    if (
      log.isPeriod ||
      log.symptoms.length > 0 ||
      log.mood ||
      log.note.trim() ||
      log.waterGlasses ||
      log.sleepHours ||
      log.temperatureC ||
      log.pillTaken
    ) {
      totalLoggedDays += 1;
    }
    if (typeof log.waterGlasses === 'number' && log.waterGlasses > 0) {
      waterSum += log.waterGlasses;
      waterCount += 1;
    }
    if (typeof log.sleepHours === 'number' && log.sleepHours > 0) {
      sleepSum += log.sleepHours;
      sleepCount += 1;
    }
    log.symptoms.forEach((s) => {
      symptomCounts[s] = (symptomCounts[s] || 0) + 1;
    });
    if (log.mood) {
      moodCounts[log.mood] = (moodCounts[log.mood] || 0) + 1;
    }
  });

  const topSymptoms = (Object.entries(symptomCounts) as Array<[SymptomId, number]>)
    .sort((a, b) => b[1] - a[1])
    .slice(0, 5)
    .map(([id, count]) => ({ id, count }));

  const topMoods = (Object.entries(moodCounts) as Array<[MoodId, number]>)
    .sort((a, b) => b[1] - a[1])
    .slice(0, 4)
    .map(([id, count]) => ({ id, count }));

  return {
    totalCyclesLogged: cycles.length,
    averageCycleLength: prediction.hasData
      ? prediction.effectiveCycleLength
      : profile.defaultCycleLength,
    averagePeriodLength: prediction.hasData
      ? prediction.effectivePeriodLength
      : profile.defaultPeriodLength,
    shortestCycle: validCycleLengths.length > 0 ? Math.min(...validCycleLengths) : null,
    longestCycle: validCycleLengths.length > 0 ? Math.max(...validCycleLengths) : null,
    totalLoggedDays,
    averageWaterGlasses: waterCount > 0 ? Math.round((waterSum / waterCount) * 10) / 10 : null,
    averageSleepHours: sleepCount > 0 ? Math.round((sleepSum / sleepCount) * 10) / 10 : null,
    topSymptoms,
    topMoods,
    completedCycles: [...cycles].reverse(),
  };
}
