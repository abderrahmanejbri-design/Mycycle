export type Language = 'en' | 'fr' | 'ar';

export type Regularity = 'regular' | 'irregular';

export type MonthlyFrequency = 'yes' | 'mostly' | 'no';

export type FlowLevel = 'spotting' | 'light' | 'medium' | 'heavy';

export type TypicalFlow = 'light' | 'medium' | 'heavy';

export type PauseReason = 'pregnancy' | 'breastfeeding' | 'medical' | 'other';

export type SymptomIntensity = 'mild' | 'moderate' | 'severe';

export type SymptomId =
  | 'cramps'
  | 'backache'
  | 'headache'
  | 'tender_breasts'
  | 'bloating'
  | 'fatigue'
  | 'mood_swings'
  | 'acne'
  | 'nausea'
  | 'cravings'
  | 'other';

export type MoodId =
  | 'happy'
  | 'calm'
  | 'sensitive'
  | 'anxious'
  | 'irritable'
  | 'energetic'
  | 'sad';

export type CyclePhase = 'menstrual' | 'follicular' | 'ovulation' | 'luteal';

export interface MedicalProfile {
  hormonalContraception?: boolean;
  takingMedication?: boolean;
  medicationNotes?: string;
  pcosDiagnosed?: boolean;
  gynecologicalConditions?: string;
  pregnancyOrChildbirthHistory?: 'yes' | 'no' | 'prefer_not_to_say';
}

export interface UserProfile {
  name: string;
  dateOfBirth?: string; // YYYY-MM-DD
  age?: number;
  heightCm?: number;
  weightKg?: number;
  defaultCycleLength: number; // e.g., 21, 28, 30, 35
  defaultPeriodLength: number; // e.g., 5
  regularity: Regularity;
  comesEveryMonth?: MonthlyFrequency;
  typicalFlow?: TypicalFlow;
  firstEverPeriodDate?: string; // YYYY-MM-DD (optional menarche)
  medical?: MedicalProfile;
  onboardingComplete: boolean;
  createdAt: string;
  cyclePaused?: boolean;
  pauseReason?: PauseReason;
  pauseStartDate?: string;
}

export interface DayLog {
  date: string; // YYYY-MM-DD
  isPeriod: boolean;
  flow?: FlowLevel;
  symptoms: SymptomId[];
  symptomIntensities?: Partial<Record<SymptomId, SymptomIntensity>>;
  otherSymptomNote?: string;
  mood?: MoodId;
  note: string;
  waterGlasses?: number;
  sleepHours?: number;
  temperatureC?: number;
  painLevel?: number; // 0-5
  pillTaken?: boolean;
}

export interface CycleRecord {
  id: string;
  startDate: string; // YYYY-MM-DD
  endDate: string; // YYYY-MM-DD
  periodLength: number; // days
  cycleLength: number | null; // days until next cycle start, null for most recent open cycle
}

export interface PredictedCycle {
  cycleNumber: number;
  startDate: string;
  endDate: string;
  ovulationDate: string;
  fertileStart: string;
  fertileEnd: string;
}

export interface PredictionSummary {
  hasData: boolean;
  isPaused: boolean;
  lastPeriodStart: string | null;
  lastPeriodEnd: string | null;
  effectiveCycleLength: number;
  effectivePeriodLength: number;
  variabilityDays: number;
  nextPeriodStart: string | null;
  nextPeriodEnd: string | null;
  daysRemaining: number | null; // positive = days left, 0 = today, negative = days late
  currentCycleDay: number | null;
  ovulationDate: string | null;
  daysUntilOvulation: number | null;
  fertileStart: string | null;
  fertileEnd: string | null;
  isCurrentlyInPeriod: boolean;
  isCurrentlyFertile: boolean;
  currentPhase: CyclePhase;
  nextThreeCycles: PredictedCycle[];
}

export interface NotificationSettings {
  enabled: boolean;
  reminderTime: string; // HH:MM (24h)
  discreetMode: boolean;
  daysBefore7: boolean;
  daysBefore3: boolean;
  daysBefore1: boolean;
  onStartDay: boolean;
  onOvulationDay: boolean;
  onFertileStart: boolean;
  symptomReminderEnabled: boolean;
  periodAlarmEnabled: boolean;
  periodAlarmDaysBefore: number;
  periodAlarmSound: boolean;
  pillReminderEnabled: boolean;
  pillReminderTime: string; // HH:MM (24h)
  pillName: string;
  lastTriggeredKeys: Record<string, string>;
}

export interface SecuritySettings {
  pinEnabled: boolean;
  pinHash: string | null;
  pinSalt: string | null;
  biometricEnabled: boolean;
  biometricCredentialId: string | null;
}

export interface AppState {
  language: Language;
  profile: UserProfile;
  logs: Record<string, DayLog>;
  notifications: NotificationSettings;
  security: SecuritySettings;
}

export type CalendarDayKind =
  | 'recorded_period'
  | 'predicted_period'
  | 'ovulation'
  | 'fertile'
  | 'normal';

export interface CycleStatistics {
  totalCyclesLogged: number;
  averageCycleLength: number;
  averagePeriodLength: number;
  shortestCycle: number | null;
  longestCycle: number | null;
  totalLoggedDays: number;
  averageWaterGlasses: number | null;
  averageSleepHours: number | null;
  topSymptoms: Array<{ id: SymptomId; count: number }>;
  topMoods: Array<{ id: MoodId; count: number }>;
  completedCycles: CycleRecord[];
}
