import type { Language, NotificationSettings, PredictionSummary } from '../types';
import { TRANSLATIONS } from '../i18n/translations';
import { getTodayKey } from './cycleEngine';
import { playPeriodAlarmChime } from './alarmSound';

export function getNotificationPermission(): NotificationPermission | 'unsupported' {
  if (typeof window === 'undefined' || !('Notification' in window)) {
    return 'unsupported';
  }
  return Notification.permission;
}

export async function requestNotificationPermission(): Promise<NotificationPermission | 'unsupported'> {
  if (typeof window === 'undefined' || !('Notification' in window)) {
    return 'unsupported';
  }
  try {
    return await Notification.requestPermission();
  } catch {
    return Notification.permission;
  }
}

export async function dispatchLocalNotification(title: string, body: string, tag: string): Promise<boolean> {
  if (typeof window === 'undefined' || !('Notification' in window)) {
    return false;
  }
  if (Notification.permission !== 'granted') {
    return false;
  }

  try {
    if ('serviceWorker' in navigator) {
      const reg = await navigator.serviceWorker.getRegistration();
      if (reg) {
        await reg.showNotification(title, {
          body,
          icon: '/pwa-192x192.png',
          badge: '/pwa-192x192.png',
          tag,
        });
        return true;
      }
    }
    new Notification(title, {
      body,
      icon: '/pwa-192x192.png',
      tag,
    });
    return true;
  } catch {
    return false;
  }
}

/**
 * Evaluates due cycle reminders, the period approaching alarm, and the daily pill/vitamin reminder,
 * respecting Discreet Mode and Cycle Pause Mode.
 */
export async function evaluateDueReminders(
  prediction: PredictionSummary,
  settings: NotificationSettings,
  language: Language
): Promise<Record<string, string> | null> {
  const now = new Date();
  const todayKey = getTodayKey();
  const currentMinutes = now.getHours() * 60 + now.getMinutes();

  const copy = TRANSLATIONS[language].notificationsText;
  const updatedKeys = { ...settings.lastTriggeredKeys };
  let triggeredAny = false;
  const permGranted = getNotificationPermission() === 'granted';

  // 1. Cycle Reminders & Period Approaching Alarm (skipped when cycle is paused)
  if (!prediction.isPaused && prediction.hasData) {
    const [targetHour, targetMinute] = settings.reminderTime.split(':').map(Number);
    const targetMinutes = (targetHour || 9) * 60 + (targetMinute || 0);

    if (currentMinutes >= targetMinutes) {
      // Period Approaching Alarm
      if (
        settings.periodAlarmEnabled &&
        prediction.daysRemaining !== null &&
        prediction.daysRemaining >= 0 &&
        prediction.daysRemaining <= settings.periodAlarmDaysBefore
      ) {
        const alarmKey = `${todayKey}_alarm`;
        if (!updatedKeys[alarmKey]) {
          if (settings.periodAlarmSound) {
            playPeriodAlarmChime();
          }
          const alarmBody = settings.discreetMode
            ? copy.discreetCycleBody
            : prediction.daysRemaining === 0
              ? copy.alarmToday
              : copy.alarmApproaching(prediction.daysRemaining);

          if (permGranted && settings.enabled) {
            await dispatchLocalNotification(copy.title, alarmBody, alarmKey);
          }
          updatedKeys[alarmKey] = todayKey;
          triggeredAny = true;
        }
      }

      // Standard Milestone Notifications
      if (settings.enabled && permGranted) {
        const candidates: Array<{ enabled: boolean; match: boolean; key: string; body: string }> = [
          {
            enabled: settings.daysBefore7,
            match: prediction.daysRemaining === 7,
            key: `${todayKey}_7d`,
            body: settings.discreetMode ? copy.discreetCycleBody : copy.before7,
          },
          {
            enabled: settings.daysBefore3,
            match: prediction.daysRemaining === 3,
            key: `${todayKey}_3d`,
            body: settings.discreetMode ? copy.discreetCycleBody : copy.before3,
          },
          {
            enabled: settings.daysBefore1,
            match: prediction.daysRemaining === 1,
            key: `${todayKey}_1d`,
            body: settings.discreetMode ? copy.discreetCycleBody : copy.before1,
          },
          {
            enabled: settings.onStartDay,
            match: prediction.daysRemaining === 0,
            key: `${todayKey}_0d`,
            body: settings.discreetMode ? copy.discreetCycleBody : copy.startDay,
          },
          {
            enabled: settings.onOvulationDay,
            match: prediction.daysUntilOvulation === 0,
            key: `${todayKey}_ovu`,
            body: settings.discreetMode ? copy.discreetCycleBody : copy.ovulation,
          },
          {
            enabled: settings.onFertileStart,
            match: prediction.fertileStart === todayKey,
            key: `${todayKey}_fertile`,
            body: settings.discreetMode ? copy.discreetCycleBody : copy.fertile,
          },
        ];

        for (const item of candidates) {
          if (item.enabled && item.match && !updatedKeys[item.key]) {
            const ok = await dispatchLocalNotification(copy.title, item.body, item.key);
            if (ok) {
              updatedKeys[item.key] = todayKey;
              triggeredAny = true;
            }
          }
        }
      }
    }
  }

  // 2. Daily Pill / Vitamin / Iron Reminder (works even when cycle is paused!)
  if (settings.enabled && permGranted && settings.pillReminderEnabled) {
    const [pHour, pMin] = settings.pillReminderTime.split(':').map(Number);
    const pillTargetMinutes = (pHour || 20) * 60 + (pMin || 0);
    const pillKey = `${todayKey}_pill`;

    if (currentMinutes >= pillTargetMinutes && !updatedKeys[pillKey]) {
      const pillBody = settings.discreetMode
        ? copy.discreetPillBody
        : copy.pillBody(settings.pillName);
      const ok = await dispatchLocalNotification(copy.title, pillBody, pillKey);
      if (ok) {
        updatedKeys[pillKey] = todayKey;
        triggeredAny = true;
      }
    }
  }

  // 3. Daily Reminder to Record Symptoms
  if (settings.enabled && permGranted && settings.symptomReminderEnabled) {
    const [rHour, rMin] = settings.reminderTime.split(':').map(Number);
    const remMinutes = (rHour || 9) * 60 + (rMin || 0) + 120; // 2 hours after morning check or evening check
    const symKey = `${todayKey}_symptom`;
    if (currentMinutes >= Math.min(22 * 60, remMinutes) && !updatedKeys[symKey]) {
      const symBody = settings.discreetMode
        ? copy.discreetCycleBody
        : copy.symptomReminderBody;
      const ok = await dispatchLocalNotification(copy.title, symBody, symKey);
      if (ok) {
        updatedKeys[symKey] = todayKey;
        triggeredAny = true;
      }
    }
  }

  return triggeredAny ? updatedKeys : null;
}
