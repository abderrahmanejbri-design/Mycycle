import type { AppState, DayLog } from '../types';
import { deriveCyclesFromLogs } from './cycleEngine';

const STORAGE_KEY = 'mycycle_dorti_state_v1';

export const DEFAULT_APP_STATE: AppState = {
  language: 'en',
  profile: {
    name: '',
    defaultCycleLength: 28,
    defaultPeriodLength: 5,
    regularity: 'regular',
    comesEveryMonth: 'yes',
    typicalFlow: 'medium',
    medical: {
      hormonalContraception: false,
      takingMedication: false,
      medicationNotes: '',
      pcosDiagnosed: false,
      gynecologicalConditions: '',
      pregnancyOrChildbirthHistory: 'prefer_not_to_say',
    },
    onboardingComplete: false,
    createdAt: new Date().toISOString(),
    cyclePaused: false,
    pauseReason: 'pregnancy',
    pauseStartDate: undefined,
  },
  logs: {},
  notifications: {
    enabled: false,
    reminderTime: '09:00',
    discreetMode: false,
    daysBefore7: true,
    daysBefore3: true,
    daysBefore1: true,
    onStartDay: true,
    onOvulationDay: true,
    onFertileStart: true,
    symptomReminderEnabled: true,
    periodAlarmEnabled: true,
    periodAlarmDaysBefore: 3,
    periodAlarmSound: true,
    pillReminderEnabled: false,
    pillReminderTime: '20:00',
    pillName: '',
    lastTriggeredKeys: {},
  },
  security: {
    pinEnabled: false,
    pinHash: null,
    pinSalt: null,
    biometricEnabled: false,
    biometricCredentialId: null,
  },
};

export function loadAppState(): AppState {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return DEFAULT_APP_STATE;
    const parsed = JSON.parse(raw) as Partial<AppState>;
    return {
      language: parsed.language ?? DEFAULT_APP_STATE.language,
      profile: {
        ...DEFAULT_APP_STATE.profile,
        ...(parsed.profile ?? {}),
      },
      logs: parsed.logs ?? {},
      notifications: {
        ...DEFAULT_APP_STATE.notifications,
        ...(parsed.notifications ?? {}),
        lastTriggeredKeys: parsed.notifications?.lastTriggeredKeys ?? {},
      },
      security: {
        ...DEFAULT_APP_STATE.security,
        ...(parsed.security ?? {}),
      },
    };
  } catch {
    return DEFAULT_APP_STATE;
  }
}

export function saveAppState(state: AppState): void {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {
    // Storage quota exceeded or restricted mode
  }
}

export function wipeAllAppData(): AppState {
  try {
    localStorage.removeItem(STORAGE_KEY);
  } catch {
    // Ignore storage error
  }
  return {
    ...DEFAULT_APP_STATE,
    profile: {
      ...DEFAULT_APP_STATE.profile,
      createdAt: new Date().toISOString(),
    },
  };
}

export async function hashPin(pin: string, salt: string): Promise<string> {
  const encoder = new TextEncoder();
  const data = encoder.encode(`${salt}:${pin}`);
  const digest = await crypto.subtle.digest('SHA-256', data);
  return Array.from(new Uint8Array(digest))
    .map((b) => b.toString(16).padStart(2, '0'))
    .join('');
}

export function generateSalt(): string {
  const bytes = new Uint8Array(16);
  crypto.getRandomValues(bytes);
  return Array.from(bytes)
    .map((b) => b.toString(16).padStart(2, '0'))
    .join('');
}

export async function isBiometricSupported(): Promise<boolean> {
  try {
    if (
      typeof window === 'undefined' ||
      !window.PublicKeyCredential ||
      typeof window.PublicKeyCredential.isUserVerifyingPlatformAuthenticatorAvailable !== 'function'
    ) {
      return false;
    }
    return await window.PublicKeyCredential.isUserVerifyingPlatformAuthenticatorAvailable();
  } catch {
    return false;
  }
}

export async function registerBiometricCredential(displayName: string): Promise<string | null> {
  try {
    const challenge = new Uint8Array(32);
    crypto.getRandomValues(challenge);
    const userId = new Uint8Array(16);
    crypto.getRandomValues(userId);

    const credential = (await navigator.credentials.create({
      publicKey: {
        challenge,
        rp: {
          name: 'MyCycle',
        },
        user: {
          id: userId,
          name: displayName || 'mycycle-user',
          displayName: displayName || 'MyCycle User',
        },
        pubKeyCredParams: [
          { type: 'public-key', alg: -7 },
          { type: 'public-key', alg: -257 },
        ],
        authenticatorSelection: {
          authenticatorAttachment: 'platform',
          userVerification: 'required',
        },
        timeout: 60000,
      },
    })) as PublicKeyCredential | null;

    if (!credential) return null;
    const rawId = new Uint8Array(credential.rawId);
    return btoa(String.fromCharCode(...rawId));
  } catch {
    return null;
  }
}

export async function verifyBiometricCredential(credentialIdBase64: string): Promise<boolean> {
  try {
    const challenge = new Uint8Array(32);
    crypto.getRandomValues(challenge);
    const binary = atob(credentialIdBase64);
    const rawId = new Uint8Array(binary.length);
    for (let i = 0; i < binary.length; i++) {
      rawId[i] = binary.charCodeAt(i);
    }

    const assertion = await navigator.credentials.get({
      publicKey: {
        challenge,
        allowCredentials: [
          {
            id: rawId,
            type: 'public-key',
          },
        ],
        userVerification: 'required',
        timeout: 60000,
      },
    });
    return Boolean(assertion);
  } catch {
    return false;
  }
}

export function exportHistoryAsJson(state: AppState): void {
  const cycles = deriveCyclesFromLogs(state.logs);
  const payload = {
    app: 'MyCycle',
    version: 2,
    exportedAt: new Date().toISOString(),
    profile: state.profile,
    notifications: state.notifications,
    cycles,
    dailyLogs: Object.values(state.logs).sort((a, b) => a.date.localeCompare(b.date)),
  };
  const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
  triggerDownload(blob, `mycycle-backup-${new Date().toISOString().slice(0, 10)}.json`);
}

export function parseBackupImportJson(
  rawText: string,
  currentState: AppState
): { ok: true; nextState: AppState } | { ok: false } {
  try {
    const parsed = JSON.parse(rawText) as {
      profile?: Partial<AppState['profile']>;
      dailyLogs?: DayLog[];
      logs?: Record<string, DayLog>;
      notifications?: Partial<AppState['notifications']>;
    };

    if (!parsed || typeof parsed !== 'object') {
      return { ok: false };
    }

    const importedLogs: Record<string, DayLog> = {};
    const list = Array.isArray(parsed.dailyLogs)
      ? parsed.dailyLogs
      : parsed.logs && typeof parsed.logs === 'object'
        ? Object.values(parsed.logs)
        : null;

    if (!list) return { ok: false };

    for (const item of list) {
      if (item && typeof item.date === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(item.date)) {
        importedLogs[item.date] = {
          date: item.date,
          isPeriod: Boolean(item.isPeriod),
          flow: item.flow,
          symptoms: Array.isArray(item.symptoms) ? item.symptoms : [],
          symptomIntensities:
            item.symptomIntensities && typeof item.symptomIntensities === 'object'
              ? item.symptomIntensities
              : undefined,
          otherSymptomNote:
            typeof item.otherSymptomNote === 'string' ? item.otherSymptomNote : undefined,
          mood: item.mood,
          note: typeof item.note === 'string' ? item.note : '',
          waterGlasses: typeof item.waterGlasses === 'number' ? item.waterGlasses : undefined,
          sleepHours: typeof item.sleepHours === 'number' ? item.sleepHours : undefined,
          temperatureC: typeof item.temperatureC === 'number' ? item.temperatureC : undefined,
          painLevel: typeof item.painLevel === 'number' ? item.painLevel : undefined,
          pillTaken: typeof item.pillTaken === 'boolean' ? item.pillTaken : undefined,
        };
      }
    }

    return {
      ok: true,
      nextState: {
        ...currentState,
        profile: {
          ...currentState.profile,
          ...(parsed.profile ?? {}),
          onboardingComplete: true,
        },
        logs: importedLogs,
        notifications: {
          ...currentState.notifications,
          ...(parsed.notifications ?? {}),
        },
      },
    };
  } catch {
    return { ok: false };
  }
}

export function exportHistoryAsCsv(logs: Record<string, DayLog>): void {
  const header = [
    'Date',
    'Period',
    'Flow',
    'Symptoms',
    'Mood',
    'Water (glasses)',
    'Sleep (hours)',
    'BBT (C)',
    'Pain (0-5)',
    'Pill Taken',
    'Note',
  ];
  const rows = Object.values(logs)
    .sort((a, b) => a.date.localeCompare(b.date))
    .map((log) => [
      log.date,
      log.isPeriod ? 'Yes' : 'No',
      log.flow || '',
      log.symptoms.join('; '),
      log.mood || '',
      log.waterGlasses ?? '',
      log.sleepHours ?? '',
      log.temperatureC ?? '',
      log.painLevel ?? '',
      log.pillTaken ? 'Yes' : 'No',
      `"${(log.note || '').replace(/"/g, '""')}"`,
    ]);

  const csv = [header.join(','), ...rows.map((r) => r.join(','))].join('\n');
  const blob = new Blob(['\uFEFF' + csv], { type: 'text/csv;charset=utf-8;' });
  triggerDownload(blob, `mycycle-logs-${new Date().toISOString().slice(0, 10)}.csv`);
}

function triggerDownload(blob: Blob, filename: string): void {
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}
