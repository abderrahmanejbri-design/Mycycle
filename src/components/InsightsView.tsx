import React, { useMemo, useState } from 'react';
import { BookOpen, Download, Edit3, FileText, Printer, Trash2, X } from 'lucide-react';
import type {
  CycleRecord,
  CycleStatistics,
  DayLog,
  Language,
  UserProfile,
} from '../types';
import { TRANSLATIONS } from '../i18n/translations';
import { formatReadableDate, getTodayKey } from '../utils/cycleEngine';

interface InsightsViewProps {
  language: Language;
  profile: UserProfile;
  stats: CycleStatistics;
  logs: Record<string, DayLog>;
  onUpdateCycleDates: (oldCycle: CycleRecord, newStart: string, newEnd: string) => void;
  onDeleteCycle: (cycle: CycleRecord) => void;
  onJumpToDateInCalendar: (dateKey: string) => void;
}

export const InsightsView: React.FC<InsightsViewProps> = ({
  language,
  profile,
  stats,
  logs,
  onUpdateCycleDates,
  onDeleteCycle,
  onJumpToDateInCalendar,
}) => {
  const t = TRANSLATIONS[language];
  const todayKey = getTodayKey();

  const [editingCycle, setEditingCycle] = useState<CycleRecord | null>(null);
  const [editStart, setEditStart] = useState('');
  const [editEnd, setEditEnd] = useState('');
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);
  const [showDoctorReport, setShowDoctorReport] = useState(false);

  const cycleChartData = useMemo(() => {
    return stats.completedCycles
      .filter((c) => c.cycleLength !== null && c.cycleLength >= 18 && c.cycleLength <= 60)
      .slice(0, 6)
      .reverse();
  }, [stats.completedCycles]);

  const diaryEntries = useMemo(() => {
    return Object.values(logs)
      .filter((l) => l.note.trim().length > 0)
      .sort((a, b) => b.date.localeCompare(a.date));
  }, [logs]);

  const openEditModal = (cycle: CycleRecord) => {
    setEditingCycle(cycle);
    setEditStart(cycle.startDate);
    setEditEnd(cycle.endDate);
  };

  const handleSaveEdit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingCycle || !editStart || !editEnd) return;
    const safeEnd = editEnd >= editStart ? editEnd : editStart;
    onUpdateCycleDates(editingCycle, editStart, safeEnd);
    setEditingCycle(null);
  };

  const handleDownloadHtmlReport = () => {
    const dir = language === 'ar' ? 'rtl' : 'ltr';
    const lastSix = stats.completedCycles.slice(0, 6);
    const rowsHtml = lastSix
      .map(
        (c) => `
        <tr>
          <td>${formatReadableDate(c.startDate, language, true)}</td>
          <td>${formatReadableDate(c.endDate, language, true)}</td>
          <td>${c.periodLength} ${t.insights.stats.daysUnit}</td>
          <td>${c.cycleLength ? `${c.cycleLength} ${t.insights.stats.daysUnit}` : t.insights.currentCycleLabel}</td>
        </tr>`
      )
      .join('');

    const symptomsHtml =
      stats.topSymptoms.length > 0
        ? stats.topSymptoms.map((s) => `${t.symptoms[s.id]} (${s.count})`).join(' · ')
        : '--';

    const html = `<!doctype html>
<html lang="${language}" dir="${dir}">
<head>
<meta charset="utf-8" />
<title>${t.insights.doctorReportTitle}</title>
<style>
  body { font-family: system-ui, -apple-system, sans-serif; color: #2A1F2D; max-width: 760px; margin: 32px auto; padding: 0 20px; line-height: 1.5; }
  h1 { font-size: 22px; margin-bottom: 4px; }
  .sub { color: #64546B; font-size: 13px; margin-bottom: 24px; }
  .grid { display: grid; grid-template-columns: repeat(4, 1fr); gap: 12px; margin-bottom: 24px; }
  .box { border: 1px solid #E5D8E8; border-radius: 12px; padding: 12px; }
  .box small { color: #64546B; font-size: 11px; display: block; }
  .box strong { font-size: 18px; }
  table { width: 100%; border-collapse: collapse; margin-top: 8px; margin-bottom: 24px; }
  th, td { border-bottom: 1px solid #ECE2EE; text-align: start; padding: 10px 8px; font-size: 13px; }
  .disclaimer { font-size: 11px; color: #64546B; border-top: 1px solid #ECE2EE; padding-top: 12px; margin-top: 24px; }
</style>
</head>
<body>
  <h1>${t.insights.doctorReportTitle}</h1>
  <div class="sub">${t.insights.doctorReportSubtitle} · ${t.insights.generatedOn}: ${formatReadableDate(todayKey, language, true)}</div>
  <p><strong>${t.insights.patientLabel}:</strong> ${profile.name || '--'} &nbsp;·&nbsp; <strong>${t.insights.regularityLabel}:</strong> ${profile.regularity === 'regular' ? t.onboarding.regular : t.onboarding.irregular}</p>
  <div class="grid">
    <div class="box"><small>${t.insights.stats.avgCycle}</small><strong>${stats.averageCycleLength} ${t.insights.stats.daysUnit}</strong></div>
    <div class="box"><small>${t.insights.stats.avgPeriod}</small><strong>${stats.averagePeriodLength} ${t.insights.stats.daysUnit}</strong></div>
    <div class="box"><small>${t.insights.stats.cyclesLogged}</small><strong>${stats.totalCyclesLogged}</strong></div>
    <div class="box"><small>${t.insights.stats.shortestLongest}</small><strong>${stats.shortestCycle && stats.longestCycle ? `${stats.shortestCycle}–${stats.longestCycle}` : '--'}</strong></div>
  </div>
  <h3>${t.insights.lastSixCyclesTitle}</h3>
  <table>
    <thead><tr><th>${t.insights.startDate}</th><th>${t.insights.endDate}</th><th>${t.insights.stats.avgPeriod}</th><th>${t.insights.stats.avgCycle}</th></tr></thead>
    <tbody>${rowsHtml}</tbody>
  </table>
  <p><strong>${t.insights.topSymptomsTitle}:</strong> ${symptomsHtml}</p>
  <div class="disclaimer">${t.settings.disclaimerBody}</div>
</body>
</html>`;

    const blob = new Blob([html], { type: 'text/html;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `mycycle-medical-summary-${todayKey}.html`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-start justify-between gap-4 no-print">
        <div>
          <h1 className="font-display text-2xl font-bold text-[#2A1F2D] sm:text-3xl">
            {t.insights.title}
          </h1>
          <p className="mt-1 text-sm text-[#64546B]">{t.insights.subtitle}</p>
        </div>

        <button
          type="button"
          onClick={() => setShowDoctorReport(true)}
          className="inline-flex min-h-[44px] items-center gap-2 rounded-2xl bg-[#7E57C2] px-4 py-2.5 text-xs font-semibold text-white transition hover:bg-[#6B46B2] whitespace-nowrap shrink-0"
        >
          <FileText className="h-4 w-4 shrink-0" />
          <span>{t.insights.doctorReportBtn}</span>
        </button>
      </div>

      {/* Top Statistics Cards */}
      <div className="grid grid-cols-2 gap-3.5 sm:grid-cols-3 lg:grid-cols-6 sm:gap-4 no-print">
        <div className="rounded-2xl border border-[#ECE2EE] bg-white p-4">
          <p className="text-xs font-medium text-[#64546B]">
            {t.insights.stats.avgCycle}
          </p>
          <p className="mt-2 text-xl font-bold text-[#B83B6D] tabular-nums">
            {stats.averageCycleLength}{' '}
            <span className="text-xs font-medium text-[#64546B]">
              {t.insights.stats.daysUnit}
            </span>
          </p>
        </div>

        <div className="rounded-2xl border border-[#ECE2EE] bg-white p-4">
          <p className="text-xs font-medium text-[#64546B]">
            {t.insights.stats.avgPeriod}
          </p>
          <p className="mt-2 text-xl font-bold text-[#7E57C2] tabular-nums">
            {stats.averagePeriodLength}{' '}
            <span className="text-xs font-medium text-[#64546B]">
              {t.insights.stats.daysUnit}
            </span>
          </p>
        </div>

        <div className="rounded-2xl border border-[#ECE2EE] bg-white p-4">
          <p className="text-xs font-medium text-[#64546B]">
            {t.insights.stats.cyclesLogged}
          </p>
          <p className="mt-2 text-xl font-bold text-[#2A1F2D] tabular-nums">
            {stats.totalCyclesLogged}
          </p>
        </div>

        <div className="rounded-2xl border border-[#ECE2EE] bg-white p-4">
          <p className="text-xs font-medium text-[#64546B]">
            {t.insights.stats.shortestLongest}
          </p>
          <p className="mt-2 text-xl font-bold text-[#2A1F2D] tabular-nums">
            {stats.shortestCycle !== null && stats.longestCycle !== null
              ? `${stats.shortestCycle}–${stats.longestCycle}`
              : '--'}
          </p>
        </div>

        <div className="rounded-2xl border border-[#ECE2EE] bg-white p-4">
          <p className="text-xs font-medium text-[#64546B]">
            {t.insights.stats.avgWater}
          </p>
          <p className="mt-2 text-xl font-bold text-[#2A1F2D] tabular-nums">
            {stats.averageWaterGlasses !== null
              ? `${stats.averageWaterGlasses} ${t.calendar.glassesUnit}`
              : '--'}
          </p>
        </div>

        <div className="rounded-2xl border border-[#ECE2EE] bg-white p-4">
          <p className="text-xs font-medium text-[#64546B]">
            {t.insights.stats.avgSleep}
          </p>
          <p className="mt-2 text-xl font-bold text-[#2A1F2D] tabular-nums">
            {stats.averageSleepHours !== null
              ? `${stats.averageSleepHours} ${t.calendar.hoursUnit}`
              : '--'}
          </p>
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-12 no-print">
        {/* Cycle Length Trend Chart */}
        <section className="rounded-3xl border border-[#ECE2EE] bg-white p-5 sm:p-6 lg:col-span-6">
          <h2 className="text-sm font-semibold text-[#2A1F2D]">
            {t.insights.cycleTrendTitle}
          </h2>
          {cycleChartData.length === 0 ? (
            <p className="mt-4 text-sm text-[#64546B]">{t.insights.cycleTrendEmpty}</p>
          ) : (
            <div className="mt-5 space-y-3">
              {cycleChartData.map((cyc) => {
                const len = cyc.cycleLength || 28;
                const widthPct = Math.min(100, Math.max(20, (len / 45) * 100));
                return (
                  <div key={cyc.id} className="space-y-1">
                    <div className="flex items-center justify-between text-xs text-[#57475E]">
                      <span className="tabular-nums">
                        {formatReadableDate(cyc.startDate, language, true)}
                      </span>
                      <span className="font-semibold text-[#2A1F2D] tabular-nums">
                        {len} {t.insights.stats.daysUnit}
                      </span>
                    </div>
                    <div className="h-3 w-full overflow-hidden rounded-full bg-[#F5EFF8]">
                      <div
                        className="h-full rounded-full bg-gradient-to-r from-[#D9467A] to-[#8B5CF6]"
                        style={{ width: `${widthPct}%` }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </section>

        {/* Top Symptoms & Moods */}
        <section className="rounded-3xl border border-[#ECE2EE] bg-white p-5 sm:p-6 lg:col-span-6">
          <div className="grid gap-6 sm:grid-cols-2">
            <div>
              <h2 className="text-sm font-semibold text-[#2A1F2D]">
                {t.insights.topSymptomsTitle}
              </h2>
              {stats.topSymptoms.length === 0 ? (
                <p className="mt-3 text-xs text-[#64546B]">
                  {t.insights.noWellnessData}
                </p>
              ) : (
                <ul className="mt-3 space-y-2.5">
                  {stats.topSymptoms.map((item) => (
                    <li
                      key={item.id}
                      className="flex items-center justify-between text-sm text-[#2A1F2D]"
                    >
                      <span>{t.symptoms[item.id]}</span>
                      <span className="font-semibold text-[#B83B6D] tabular-nums">
                        {item.count}
                      </span>
                    </li>
                  ))}
                </ul>
              )}
            </div>

            <div>
              <h2 className="text-sm font-semibold text-[#2A1F2D]">
                {t.insights.topMoodsTitle}
              </h2>
              {stats.topMoods.length === 0 ? (
                <p className="mt-3 text-xs text-[#64546B]">
                  {t.insights.noWellnessData}
                </p>
              ) : (
                <ul className="mt-3 space-y-2.5">
                  {stats.topMoods.map((item) => (
                    <li
                      key={item.id}
                      className="flex items-center justify-between text-sm text-[#2A1F2D]"
                    >
                      <span>{t.moods[item.id]}</span>
                      <span className="font-semibold text-[#7E57C2] tabular-nums">
                        {item.count}
                      </span>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          </div>
        </section>
      </div>

      <div className="grid gap-6 lg:grid-cols-12 no-print">
        {/* Editable Cycle History */}
        <section className="rounded-3xl border border-[#ECE2EE] bg-white p-5 sm:p-6 lg:col-span-7">
          <h2 className="text-sm font-semibold text-[#2A1F2D]">
            {t.insights.historyTitle}
          </h2>
          {stats.completedCycles.length === 0 ? (
            <p className="mt-4 text-sm text-[#64546B]">{t.insights.historyEmpty}</p>
          ) : (
            <div className="mt-4 divide-y divide-[#F2EAF4]">
              {stats.completedCycles.map((cyc) => (
                <div
                  key={cyc.id}
                  className="flex flex-wrap items-center justify-between gap-3 py-3.5 first:pt-0 last:pb-0"
                >
                  <div>
                    <button
                      type="button"
                      onClick={() => onJumpToDateInCalendar(cyc.startDate)}
                      className="text-start text-sm font-semibold text-[#2A1F2D] hover:text-[#B83B6D] tabular-nums"
                    >
                      {formatReadableDate(cyc.startDate, language, true)} —{' '}
                      {formatReadableDate(cyc.endDate, language, true)}
                    </button>
                    <div className="mt-1 flex items-center gap-2 text-xs text-[#64546B] tabular-nums">
                      <span>{t.insights.periodLengthBadge(cyc.periodLength)}</span>
                      <span aria-hidden="true">·</span>
                      <span>
                        {cyc.cycleLength !== null
                          ? t.insights.cycleLengthBadge(cyc.cycleLength)
                          : t.insights.currentCycleLabel}
                      </span>
                    </div>
                  </div>

                  <div className="flex items-center gap-1.5">
                    {confirmDeleteId === cyc.id ? (
                      <>
                        <button
                          type="button"
                          onClick={() => {
                            onDeleteCycle(cyc);
                            setConfirmDeleteId(null);
                          }}
                          className="min-h-[38px] rounded-xl bg-[#E11D48] px-3 py-1.5 text-xs font-semibold text-white whitespace-nowrap"
                        >
                          {t.common.confirm}
                        </button>
                        <button
                          type="button"
                          onClick={() => setConfirmDeleteId(null)}
                          className="min-h-[38px] rounded-xl border border-[#ECE2EE] px-3 py-1.5 text-xs font-semibold text-[#57475E] whitespace-nowrap"
                        >
                          {t.common.cancel}
                        </button>
                      </>
                    ) : (
                      <>
                        <button
                          type="button"
                          onClick={() => openEditModal(cyc)}
                          className="flex h-10 w-10 items-center justify-center rounded-xl text-[#57475E] transition hover:bg-[#FAF6FB] hover:text-[#2A1F2D]"
                          aria-label={t.common.edit}
                        >
                          <Edit3 className="h-4 w-4" />
                        </button>
                        <button
                          type="button"
                          onClick={() => setConfirmDeleteId(cyc.id)}
                          className="flex h-10 w-10 items-center justify-center rounded-xl text-[#7A6882] transition hover:bg-[#FFF1F2] hover:text-[#E11D48]"
                          aria-label={t.common.delete}
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>

        {/* Diary & Notes Archive */}
        <section className="rounded-3xl border border-[#ECE2EE] bg-white p-5 sm:p-6 lg:col-span-5">
          <div className="flex items-center gap-2">
            <BookOpen className="h-4 w-4 text-[#7E57C2]" />
            <h2 className="text-sm font-semibold text-[#2A1F2D]">
              {t.insights.diaryTitle}
            </h2>
          </div>
          {diaryEntries.length === 0 ? (
            <p className="mt-4 text-sm text-[#64546B]">{t.insights.diaryEmpty}</p>
          ) : (
            <div className="mt-4 space-y-3">
              {diaryEntries.slice(0, 8).map((entry) => (
                <button
                  key={entry.date}
                  type="button"
                  onClick={() => onJumpToDateInCalendar(entry.date)}
                  className="block w-full rounded-2xl border border-[#F1E8F4] bg-[#FDFBFC] p-3.5 text-start transition hover:border-[#DECBE3]"
                >
                  <div className="flex items-center justify-between gap-2 text-xs text-[#7E57C2]">
                    <span className="font-semibold tabular-nums">
                      {formatReadableDate(entry.date, language, true)}
                    </span>
                    {entry.mood && <span>{t.moods[entry.mood]}</span>}
                  </div>
                  <p className="mt-1.5 line-clamp-2 text-sm text-[#2A1F2D]">
                    {entry.note}
                  </p>
                </button>
              ))}
            </div>
          )}
        </section>
      </div>

      {/* Edit Cycle Modal */}
      {editingCycle && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#2A1F2D]/40 p-4 backdrop-blur-sm no-print">
          <form
            onSubmit={handleSaveEdit}
            className="w-full max-w-md rounded-3xl border border-[#ECE2EE] bg-white p-6 shadow-xl"
          >
            <div className="flex items-center justify-between gap-4">
              <h3 className="text-base font-bold text-[#2A1F2D]">
                {t.insights.editCycleTitle}
              </h3>
              <button
                type="button"
                onClick={() => setEditingCycle(null)}
                className="flex h-10 w-10 items-center justify-center rounded-full text-[#64546B] hover:bg-[#FAF6FB]"
                aria-label={t.common.close}
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="mt-4 space-y-4">
              <div>
                <label className="block text-xs font-semibold text-[#57475E]">
                  {t.insights.startDate}
                </label>
                <input
                  type="date"
                  required
                  max={todayKey}
                  value={editStart}
                  onChange={(e) => setEditStart(e.target.value)}
                  className="mt-1.5 min-h-[44px] w-full rounded-xl border border-[#E5D8E8] bg-[#FDFBFC] px-3.5 text-sm tabular-nums"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-[#57475E]">
                  {t.insights.endDate}
                </label>
                <input
                  type="date"
                  required
                  min={editStart}
                  max={todayKey}
                  value={editEnd}
                  onChange={(e) => setEditEnd(e.target.value)}
                  className="mt-1.5 min-h-[44px] w-full rounded-xl border border-[#E5D8E8] bg-[#FDFBFC] px-3.5 text-sm tabular-nums"
                />
              </div>
            </div>

            <div className="mt-6 flex items-center justify-end gap-3">
              <button
                type="button"
                onClick={() => setEditingCycle(null)}
                className="min-h-[44px] rounded-xl border border-[#ECE2EE] px-4 py-2 text-sm font-semibold text-[#57475E]"
              >
                {t.common.cancel}
              </button>
              <button
                type="submit"
                className="min-h-[44px] rounded-xl bg-[#B83B6D] px-5 py-2 text-sm font-semibold text-white hover:bg-[#9E2F5C]"
              >
                {t.common.save}
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Printable Doctor Medical Summary Modal */}
      {showDoctorReport && (
        <div className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-[#2A1F2D]/45 p-4 backdrop-blur-sm print-only-sheet">
          <div className="w-full max-w-2xl rounded-3xl border border-[#ECE2EE] bg-white p-6 shadow-xl sm:p-8 print-only-sheet">
            <div className="flex items-start justify-between gap-4 border-b border-[#F1E8F4] pb-4">
              <div>
                <h2 className="font-display text-xl font-bold text-[#2A1F2D]">
                  {t.insights.doctorReportTitle}
                </h2>
                <p className="mt-1 text-xs text-[#64546B]">
                  {t.insights.doctorReportSubtitle} · {t.insights.generatedOn}:{' '}
                  {formatReadableDate(todayKey, language, true)}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setShowDoctorReport(false)}
                className="flex h-10 w-10 items-center justify-center rounded-full text-[#64546B] hover:bg-[#FAF6FB] no-print"
                aria-label={t.common.close}
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="mt-4 flex flex-wrap gap-4 text-xs text-[#4E3A56]">
              <span>
                <strong>{t.insights.patientLabel}:</strong> {profile.name || '--'}
              </span>
              <span aria-hidden="true">·</span>
              <span>
                <strong>{t.insights.regularityLabel}:</strong>{' '}
                {profile.regularity === 'regular'
                  ? t.onboarding.regular
                  : t.onboarding.irregular}
              </span>
            </div>

            <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-4">
              <div className="rounded-2xl border border-[#ECE2EE] p-3">
                <p className="text-[11px] text-[#64546B]">{t.insights.stats.avgCycle}</p>
                <p className="mt-1 text-base font-bold text-[#2A1F2D] tabular-nums">
                  {stats.averageCycleLength} {t.insights.stats.daysUnit}
                </p>
              </div>
              <div className="rounded-2xl border border-[#ECE2EE] p-3">
                <p className="text-[11px] text-[#64546B]">{t.insights.stats.avgPeriod}</p>
                <p className="mt-1 text-base font-bold text-[#2A1F2D] tabular-nums">
                  {stats.averagePeriodLength} {t.insights.stats.daysUnit}
                </p>
              </div>
              <div className="rounded-2xl border border-[#ECE2EE] p-3">
                <p className="text-[11px] text-[#64546B]">{t.insights.stats.cyclesLogged}</p>
                <p className="mt-1 text-base font-bold text-[#2A1F2D] tabular-nums">
                  {stats.totalCyclesLogged}
                </p>
              </div>
              <div className="rounded-2xl border border-[#ECE2EE] p-3">
                <p className="text-[11px] text-[#64546B]">{t.insights.stats.shortestLongest}</p>
                <p className="mt-1 text-base font-bold text-[#2A1F2D] tabular-nums">
                  {stats.shortestCycle && stats.longestCycle
                    ? `${stats.shortestCycle}–${stats.longestCycle}`
                    : '--'}
                </p>
              </div>
            </div>

            <div className="mt-5">
              <h3 className="text-xs font-bold text-[#2A1F2D]">
                {t.insights.lastSixCyclesTitle}
              </h3>
              <div className="mt-2 overflow-x-auto">
                <table className="w-full text-start text-xs">
                  <thead>
                    <tr className="border-b border-[#ECE2EE] text-[#64546B]">
                      <th className="py-2 text-start font-semibold">{t.insights.startDate}</th>
                      <th className="py-2 text-start font-semibold">{t.insights.endDate}</th>
                      <th className="py-2 text-start font-semibold">{t.insights.stats.avgPeriod}</th>
                      <th className="py-2 text-start font-semibold">{t.insights.stats.avgCycle}</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#F4ECF6] tabular-nums">
                    {stats.completedCycles.slice(0, 6).map((c) => (
                      <tr key={c.id}>
                        <td className="py-2">{formatReadableDate(c.startDate, language, true)}</td>
                        <td className="py-2">{formatReadableDate(c.endDate, language, true)}</td>
                        <td className="py-2">
                          {c.periodLength} {t.insights.stats.daysUnit}
                        </td>
                        <td className="py-2">
                          {c.cycleLength
                            ? `${c.cycleLength} ${t.insights.stats.daysUnit}`
                            : t.insights.currentCycleLabel}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>

            {stats.topSymptoms.length > 0 && (
              <p className="mt-4 text-xs text-[#4E3A56]">
                <strong>{t.insights.topSymptomsTitle}:</strong>{' '}
                {stats.topSymptoms.map((s) => `${t.symptoms[s.id]} (${s.count})`).join(' · ')}
              </p>
            )}

            {profile.medical &&
              (profile.medical.hormonalContraception ||
                profile.medical.pcosDiagnosed ||
                profile.medical.takingMedication ||
                profile.medical.gynecologicalConditions) && (
                <div className="mt-4 rounded-2xl border border-[#EFE6F2] bg-[#FAF7FC] p-3 text-xs text-[#4E3A56]">
                  <p className="font-bold text-[#2A1F2D]">
                    {t.insights.medicalSummaryLabel}
                  </p>
                  <p className="mt-1">
                    {[
                      profile.medical.hormonalContraception
                        ? `${t.medical.hormonalContraception}: ${t.common.yes}`
                        : null,
                      profile.medical.pcosDiagnosed
                        ? `${t.medical.pcosDiagnosed}: ${t.common.yes}`
                        : null,
                      profile.medical.takingMedication
                        ? `${t.medical.takingMedication}: ${profile.medical.medicationNotes || t.common.yes}`
                        : null,
                      profile.medical.gynecologicalConditions || null,
                    ]
                      .filter(Boolean)
                      .join(' · ')}
                  </p>
                </div>
              )}

            <p className="mt-5 border-t border-[#F1E8F4] pt-3 text-[11px] leading-relaxed text-[#64546B]">
              {t.settings.disclaimerBody}
            </p>

            <div className="mt-5 flex flex-wrap items-center justify-end gap-3 no-print">
              <button
                type="button"
                onClick={handleDownloadHtmlReport}
                className="inline-flex min-h-[42px] items-center gap-2 rounded-xl border border-[#E5D8E8] bg-[#FAF7FC] px-4 py-2 text-xs font-semibold text-[#4E3A56]"
              >
                <Download className="h-4 w-4" />
                <span>{t.insights.downloadReportHtml}</span>
              </button>
              <button
                type="button"
                onClick={() => window.print()}
                className="inline-flex min-h-[42px] items-center gap-2 rounded-xl bg-[#B83B6D] px-4 py-2 text-xs font-semibold text-white hover:bg-[#9E2F5C]"
              >
                <Printer className="h-4 w-4" />
                <span>{t.common.print}</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
