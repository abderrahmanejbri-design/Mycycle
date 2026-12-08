import type {
  CyclePhase,
  FlowLevel,
  Language,
  MonthlyFrequency,
  MoodId,
  PauseReason,
  SymptomId,
  SymptomIntensity,
  TypicalFlow,
} from '../types';

export interface TranslationDict {
  appName: string;
  nav: {
    home: string;
    calendar: string;
    insights: string;
    settings: string;
  };
  common: {
    save: string;
    cancel: string;
    delete: string;
    edit: string;
    close: string;
    today: string;
    days: string;
    day: string;
    optional: string;
    confirm: string;
    clear: string;
    lockNow: string;
    installApp: string;
    installIosTitle: string;
    installIosStep1: string;
    installIosStep2: string;
    offlineBadge: string;
    print: string;
    next: string;
    back: string;
    yes: string;
    no: string;
    preferNotToSay: string;
  };
  onboarding: {
    welcomeTitle: string;
    welcomeSubtitle: string;
    chooseLanguage: string;
    stepLabel: (step: number, total: number) => string;
    step1Title: string;
    step2Title: string;
    step3Title: string;
    nameLabel: string;
    namePlaceholder: string;
    dobLabel: string;
    ageLabel: string;
    yearsUnit: string;
    heightLabel: string;
    cmUnit: string;
    weightLabel: string;
    kgUnit: string;
    lastPeriodLabel: string;
    cycleLengthLabel: string;
    cycleLengthHint: string;
    periodDurationLabel: string;
    periodDurationHint: string;
    regularityLabel: string;
    regular: string;
    irregular: string;
    regularDesc: string;
    irregularDesc: string;
    comesEveryMonthLabel: string;
    typicalFlowLabel: string;
    firstEverPeriodLabel: string;
    privacyNote: string;
    disclaimerSummary: string;
    startTracking: string;
    skipAndStart: string;
  };
  monthlyFrequency: Record<MonthlyFrequency, string>;
  typicalFlows: Record<TypicalFlow, string>;
  medical: {
    sectionTitle: string;
    sectionDesc: string;
    hormonalContraception: string;
    takingMedication: string;
    medicationPlaceholder: string;
    pcosDiagnosed: string;
    gynecologicalConditions: string;
    gynecologicalPlaceholder: string;
    pregnancyHistory: string;
    clearMedicalBtn: string;
    clearedToast: string;
  };
  home: {
    greetingNamed: (name: string) => string;
    greetingDefault: string;
    nextPeriodIn: (days: number) => string;
    nextPeriodToday: string;
    periodLateBy: (days: number) => string;
    currentlyInPeriod: (dayNum: number) => string;
    cycleDayLabel: (day: number, total: number) => string;
    expectedStart: string;
    expectedEnd: string;
    currentCycleDay: string;
    estimatedOvulation: string;
    fertileWindow: string;
    logPeriodToday: string;
    endPeriodToday: string;
    openCalendar: string;
    logTodayMoodSymptoms: string;
    upcomingCyclesTitle: string;
    cycleNumber: (n: number) => string;
    ovulationLabel: string;
    variabilityNote: (days: number) => string;
    noDataPrompt: string;
    estimateNotice: string;
    miniCalendarTitle: string;
    recentSymptomsTitle: string;
    recentSymptomsEmpty: string;
    previousStatsTitle: string;
    alarmBannerTitle: string;
    alarmBannerApproaching: (days: number) => string;
    alarmBannerToday: string;
    alarmSilenceToday: string;
    pillCardTitle: string;
    pillDefaultName: string;
    pillTakenToday: string;
    pillMarkTaken: string;
    pausedTitle: string;
    pausedBody: (reasonLabel: string) => string;
    resumeCycleBtn: string;
    phases: Record<CyclePhase, string>;
    phaseDescriptions: Record<CyclePhase, string>;
  };
  calendar: {
    title: string;
    subtitle: string;
    legend: {
      period: string;
      predictedPeriod: string;
      fertile: string;
      ovulation: string;
      normal: string;
    };
    selectedDayTitle: string;
    isPeriodDay: string;
    quickLogPeriod: (days: number) => string;
    flowLabel: string;
    flows: Record<FlowLevel, string>;
    symptomsLabel: string;
    intensityLabel: string;
    otherSymptomPlaceholder: string;
    moodLabel: string;
    wellnessTitle: string;
    waterLabel: string;
    glassesUnit: string;
    sleepLabel: string;
    hoursUnit: string;
    bbtLabel: string;
    painLabel: string;
    pillTakenLabel: string;
    noteLabel: string;
    notePlaceholder: string;
    daySaved: string;
    predictedTag: string;
    fertileTag: string;
    ovulationTag: string;
    recordedTag: string;
  };
  symptoms: Record<SymptomId, string>;
  intensities: Record<SymptomIntensity, string>;
  moods: Record<MoodId, string>;
  pauseReasons: Record<PauseReason, string>;
  insights: {
    title: string;
    subtitle: string;
    stats: {
      avgCycle: string;
      avgPeriod: string;
      cyclesLogged: string;
      shortestLongest: string;
      daysUnit: string;
      avgWater: string;
      avgSleep: string;
    };
    doctorReportBtn: string;
    doctorReportTitle: string;
    doctorReportSubtitle: string;
    downloadReportHtml: string;
    generatedOn: string;
    patientLabel: string;
    regularityLabel: string;
    medicalSummaryLabel: string;
    lastSixCyclesTitle: string;
    cycleTrendTitle: string;
    cycleTrendEmpty: string;
    topSymptomsTitle: string;
    topMoodsTitle: string;
    noWellnessData: string;
    historyTitle: string;
    historyEmpty: string;
    editCycleTitle: string;
    startDate: string;
    endDate: string;
    periodLengthBadge: (days: number) => string;
    cycleLengthBadge: (days: number) => string;
    currentCycleLabel: string;
    deleteCycleConfirm: string;
    diaryTitle: string;
    diaryEmpty: string;
  };
  settings: {
    title: string;
    languageSection: string;
    languageDesc: string;
    personalSection: string;
    profileSection: string;
    profileSaved: string;
    pauseSectionTitle: string;
    pauseSectionDesc: string;
    pauseToggleLabel: string;
    pauseReasonLabel: string;
    notificationsSection: string;
    notificationsDesc: string;
    enableNotifications: string;
    permissionDenied: string;
    permissionGranted: string;
    permissionPrompt: string;
    reminderTime: string;
    discreetModeLabel: string;
    discreetModeDesc: string;
    alarmSectionTitle: string;
    alarmSectionDesc: string;
    alarmEnableLabel: string;
    alarmDaysBeforeLabel: string;
    alarmSoundLabel: string;
    testAlarmBtn: string;
    testAlarmTriggered: string;
    pillSectionTitle: string;
    pillEnableLabel: string;
    pillTimeLabel: string;
    pillNameLabel: string;
    pillNamePlaceholder: string;
    testNotification: string;
    testSent: string;
    reminderTypes: {
      days7: string;
      days3: string;
      days1: string;
      startDay: string;
      ovulation: string;
      fertile: string;
      symptomLog: string;
    };
    securitySection: string;
    securityDesc: string;
    enablePin: string;
    changePin: string;
    disablePin: string;
    enterNewPin: string;
    confirmNewPin: string;
    pinMismatch: string;
    pinSaved: string;
    biometricLabel: string;
    biometricDesc: string;
    biometricUnavailable: string;
    dataSection: string;
    exportJson: string;
    exportCsv: string;
    importJson: string;
    importSuccess: string;
    importError: string;
    deleteAllData: string;
    deleteAllConfirmTitle: string;
    deleteAllConfirmBody: string;
    disclaimerTitle: string;
    disclaimerBody: string;
    offlinePrivacyTitle: string;
    offlinePrivacyBody: string;
    installSectionTitle: string;
    installSectionDesc: string;
    alreadyInstalled: string;
  };
  notificationsText: {
    title: string;
    before7: string;
    before3: string;
    before1: string;
    startDay: string;
    ovulation: string;
    fertile: string;
    symptomReminderBody: string;
    alarmApproaching: (days: number) => string;
    alarmToday: string;
    pillBody: (pillName: string) => string;
    discreetCycleBody: string;
    discreetPillBody: string;
    testBody: string;
  };
  lockScreen: {
    title: string;
    subtitle: string;
    wrongPin: string;
    useBiometric: string;
    unlocking: string;
  };
}

export const TRANSLATIONS: Record<Language, TranslationDict> = {
  en: {
    appName: 'MyCycle',
    nav: {
      home: 'Home',
      calendar: 'Calendar',
      insights: 'Insights',
      settings: 'Settings',
    },
    common: {
      save: 'Save',
      cancel: 'Cancel',
      delete: 'Delete',
      edit: 'Edit',
      close: 'Close',
      today: 'Today',
      days: 'days',
      day: 'Day',
      optional: 'Optional',
      confirm: 'Confirm',
      clear: 'Clear',
      lockNow: 'Lock',
      installApp: 'Install App',
      installIosTitle: 'Install MyCycle on iPhone / iPad',
      installIosStep1: 'Tap the Share button in your browser toolbar.',
      installIosStep2: 'Scroll down and choose Add to Home Screen.',
      offlineBadge: 'Offline Mode — Data stored locally',
      print: 'Print / Save PDF',
      next: 'Continue',
      back: 'Back',
      yes: 'Yes',
      no: 'No',
      preferNotToSay: 'Prefer not to say',
    },
    onboarding: {
      welcomeTitle: 'Welcome to MyCycle',
      welcomeSubtitle: 'A calm, private women’s health companion to understand your cycle, track symptoms, and view estimates offline.',
      chooseLanguage: 'Language',
      stepLabel: (step, total) => `Step ${step} of ${total}`,
      step1Title: '1. Personal Profile',
      step2Title: '2. Menstrual Cycle Information',
      step3Title: '3. Health & Medical Context',
      nameLabel: 'Full Name',
      namePlaceholder: 'e.g. Sarah Benali',
      dobLabel: 'Date of Birth',
      ageLabel: 'Age',
      yearsUnit: 'yrs',
      heightLabel: 'Height (cm)',
      cmUnit: 'cm',
      weightLabel: 'Weight (kg)',
      kgUnit: 'kg',
      lastPeriodLabel: 'First day of your last period',
      cycleLengthLabel: 'Average cycle length',
      cycleLengthHint: 'Select preset or slide (e.g. 21, 28, 30, 35 days)',
      periodDurationLabel: 'Average menstrual duration',
      periodDurationHint: 'Number of bleeding days (typically 3 to 7 days)',
      regularityLabel: 'Is your menstrual cycle regular or irregular?',
      regular: 'Regular',
      irregular: 'Irregular',
      regularDesc: 'Starts within a consistent 1–3 day window',
      irregularDesc: 'Varies noticeably from month to month',
      comesEveryMonthLabel: 'Does your period come every month?',
      typicalFlowLabel: 'Typical menstrual flow',
      firstEverPeriodLabel: 'Date of first-ever menstruation (menarche)',
      privacyNote: '100% Private & Local: All personal and medical details remain strictly on this device.',
      disclaimerSummary: 'This application is designed for menstrual cycle tracking and educational purposes only. Predictions are estimates and do not replace medical advice, diagnosis, or treatment.',
      startTracking: 'Complete Setup',
      skipAndStart: 'Skip Medical Step & Start',
    },
    monthlyFrequency: {
      yes: 'Yes, every month',
      mostly: 'Most months',
      no: 'Not every month',
    },
    typicalFlows: {
      light: 'Light',
      medium: 'Medium',
      heavy: 'Heavy',
    },
    medical: {
      sectionTitle: 'Medical Information (Optional & Private)',
      sectionDesc: 'Stored privately on your device only. Never shared publicly.',
      hormonalContraception: 'Do you use hormonal contraception?',
      takingMedication: 'Are you currently taking any medication?',
      medicationPlaceholder: 'Optional: list medication name or notes...',
      pcosDiagnosed: 'Have you been diagnosed with PCOS?',
      gynecologicalConditions: 'Known gynecological conditions',
      gynecologicalPlaceholder: 'Optional: endometriosis, fibroids, thyroid, etc.',
      pregnancyHistory: 'Have you experienced pregnancy or childbirth?',
      clearMedicalBtn: 'Clear Medical Information',
      clearedToast: 'Medical info cleared',
    },
    home: {
      greetingNamed: (name) => `Hello, ${name}`,
      greetingDefault: 'Welcome back',
      nextPeriodIn: (days) =>
        days === 1
          ? 'Your next period is estimated in 1 day.'
          : `Your next period is estimated in ${days} days.`,
      nextPeriodToday: 'Your next period is estimated to start today.',
      periodLateBy: (days) =>
        days === 1
          ? 'Your period is 1 day past the estimated date.'
          : `Your period is ${days} days past the estimated date.`,
      currentlyInPeriod: (dayNum) => `Period active · Day ${dayNum}`,
      cycleDayLabel: (day, total) => `Cycle Day ${day} of ${total}`,
      expectedStart: 'Estimated Start',
      expectedEnd: 'Estimated End',
      currentCycleDay: 'Current Cycle Day',
      estimatedOvulation: 'Estimated Ovulation',
      fertileWindow: 'Estimated Fertile Window',
      logPeriodToday: 'Log Period Today',
      endPeriodToday: 'Period Ended Today',
      openCalendar: 'Open Full Calendar',
      logTodayMoodSymptoms: 'Log Symptoms',
      upcomingCyclesTitle: 'Next 3 Estimated Cycles',
      cycleNumber: (n) => `Cycle ${n}`,
      ovulationLabel: 'Ovulation',
      variabilityNote: (days) => `Estimated window ±${days} days`,
      noDataPrompt: 'Record your last period on the calendar to view cycle estimates.',
      estimateNotice: 'Estimates only — not guaranteed dates or contraceptive advice.',
      miniCalendarTitle: 'Monthly Calendar',
      recentSymptomsTitle: 'Recent Symptom History',
      recentSymptomsEmpty: 'No symptoms recorded yet. Tap a day to log symptoms and intensity.',
      previousStatsTitle: 'Previous Cycle Statistics',
      alarmBannerTitle: 'Period Approaching Alarm',
      alarmBannerApproaching: (days) =>
        days === 1
          ? 'Heads up: your period is estimated tomorrow. Keep essentials ready.'
          : `Heads up: your period is approaching in ${days} days.`,
      alarmBannerToday: 'Period alarm: your cycle is estimated to begin today.',
      alarmSilenceToday: 'Dismiss',
      pillCardTitle: 'Daily Supplement / Pill',
      pillDefaultName: 'Daily Pill / Iron',
      pillTakenToday: 'Taken today',
      pillMarkTaken: 'Mark as taken',
      pausedTitle: 'Cycle Predictions Paused',
      pausedBody: (reasonLabel) =>
        `Estimates and cycle alarms are paused (${reasonLabel}). Your recorded history and daily wellness diary remain safely saved.`,
      resumeCycleBtn: 'Resume Cycle Tracking',
      phases: {
        menstrual: 'Menstrual Phase',
        follicular: 'Follicular Phase',
        ovulation: 'Ovulation Phase',
        luteal: 'Luteal Phase',
      },
      phaseDescriptions: {
        menstrual: 'Rest, stay hydrated, and track daily flow and comfort.',
        follicular: 'Energy typically rises as a new follicle matures.',
        ovulation: 'Estimated peak fertility window around ovulation.',
        luteal: 'Post-ovulation phase leading up to your next estimated cycle.',
      },
    },
    calendar: {
      title: 'Cycle Calendar',
      subtitle: 'Tap any date to record period days, symptoms with intensity, mood, wellness, or notes.',
      legend: {
        period: 'Period',
        predictedPeriod: 'Estimated Period',
        fertile: 'Fertile Window',
        ovulation: 'Ovulation Day',
        normal: 'Other Days',
      },
      selectedDayTitle: 'Day Entry',
      isPeriodDay: 'Menstrual Period Day',
      quickLogPeriod: (days) => `Mark ${days}-day period from here`,
      flowLabel: 'Flow Intensity',
      flows: {
        spotting: 'Spotting',
        light: 'Light',
        medium: 'Medium',
        heavy: 'Heavy',
      },
      symptomsLabel: 'Symptoms',
      intensityLabel: 'Symptom Intensity',
      otherSymptomPlaceholder: 'Describe other symptoms...',
      moodLabel: 'Mood',
      wellnessTitle: 'Daily Wellness & Metrics',
      waterLabel: 'Hydration',
      glassesUnit: 'glasses',
      sleepLabel: 'Sleep',
      hoursUnit: 'hrs',
      bbtLabel: 'Basal Temp (°C)',
      painLabel: 'Pain Level (0–5)',
      pillTakenLabel: 'Pill / Vitamin Taken',
      noteLabel: 'Personal Note / Diary',
      notePlaceholder: 'How are you feeling today? Write a private note...',
      daySaved: 'Entry saved locally',
      predictedTag: 'Estimated Period',
      fertileTag: 'Estimated Fertile Window',
      ovulationTag: 'Estimated Ovulation',
      recordedTag: 'Recorded Period',
    },
    symptoms: {
      cramps: 'Abdominal Cramps',
      backache: 'Lower Back Pain',
      headache: 'Headaches',
      tender_breasts: 'Breast Tenderness',
      bloating: 'Bloating',
      fatigue: 'Fatigue',
      mood_swings: 'Mood Swings',
      acne: 'Acne',
      nausea: 'Nausea',
      cravings: 'Cravings',
      other: 'Other Symptoms',
    },
    intensities: {
      mild: 'Mild',
      moderate: 'Moderate',
      severe: 'Severe',
    },
    moods: {
      happy: 'Happy',
      calm: 'Calm',
      sensitive: 'Sensitive',
      anxious: 'Anxious',
      irritable: 'Irritable',
      energetic: 'Energetic',
      sad: 'Low / Sad',
    },
    pauseReasons: {
      pregnancy: 'Pregnancy',
      breastfeeding: 'Breastfeeding',
      medical: 'Medical Break',
      other: 'Personal Break',
    },
    insights: {
      title: 'Cycle Insights & History',
      subtitle: 'Computed directly from your recorded period episodes.',
      stats: {
        avgCycle: 'Average Cycle',
        avgPeriod: 'Average Period',
        cyclesLogged: 'Cycles Recorded',
        shortestLongest: 'Cycle Range',
        daysUnit: 'days',
        avgWater: 'Avg Hydration',
        avgSleep: 'Avg Sleep',
      },
      doctorReportBtn: 'Medical Summary Report',
      doctorReportTitle: 'Cycle & Health Summary Report',
      doctorReportSubtitle: 'Prepared for healthcare consultation',
      downloadReportHtml: 'Download Report (.html)',
      generatedOn: 'Generated on',
      patientLabel: 'Name',
      regularityLabel: 'Regularity',
      medicalSummaryLabel: 'Medical Profile Notes',
      lastSixCyclesTitle: 'Recent Cycles Overview',
      cycleTrendTitle: 'Cycle Length Trend',
      cycleTrendEmpty: 'Log at least 2 menstrual cycles to visualize cycle length variations.',
      topSymptomsTitle: 'Symptom History & Frequency',
      topMoodsTitle: 'Common Moods',
      noWellnessData: 'Log symptoms or moods on the calendar to discover patterns.',
      historyTitle: 'Recorded Cycle History',
      historyEmpty: 'No period cycles logged yet.',
      editCycleTitle: 'Edit Cycle Dates',
      startDate: 'Start Date',
      endDate: 'End Date',
      periodLengthBadge: (days) => `${days} days flow`,
      cycleLengthBadge: (days) => `${days}-day cycle`,
      currentCycleLabel: 'Current cycle',
      deleteCycleConfirm: 'Delete this recorded cycle and its period days?',
      diaryTitle: 'Personal Notes & Diary',
      diaryEmpty: 'Your private daily notes will appear here.',
    },
    settings: {
      title: 'Settings & Privacy',
      languageSection: 'Language',
      languageDesc: 'Switch interface, calendar, and notifications between Arabic (RTL), French, and English.',
      personalSection: 'Personal Profile',
      profileSection: 'Menstrual Cycle Information',
      profileSaved: 'Profile saved',
      pauseSectionTitle: 'Pause / Pregnancy Mode',
      pauseSectionDesc: 'Temporarily pause cycle estimates and period alarms during pregnancy, breastfeeding, or breaks without losing history.',
      pauseToggleLabel: 'Pause cycle estimates',
      pauseReasonLabel: 'Reason',
      notificationsSection: 'Smart Notifications',
      notificationsDesc: 'Local reminders trigger on this device when scheduled dates match.',
      enableNotifications: 'Enable Local Notifications',
      permissionDenied: 'Notification permission is blocked in browser settings. Please allow notifications for this site.',
      permissionGranted: 'Notifications permitted on this device',
      permissionPrompt: 'Permission required to show device alerts',
      reminderTime: 'Preferred Reminder Time',
      discreetModeLabel: 'Discreet Notifications Mode',
      discreetModeDesc: 'Hide sensitive words on alerts and show neutral wellness reminders instead.',
      alarmSectionTitle: 'Period Approaching Alarm',
      alarmSectionDesc: 'Sound chime + alert warning you when your period is getting close.',
      alarmEnableLabel: 'Enable period approaching alarm',
      alarmDaysBeforeLabel: 'Warn me before start',
      alarmSoundLabel: 'Play gentle alarm chime',
      testAlarmBtn: 'Test Period Alarm',
      testAlarmTriggered: 'Period alarm triggered!',
      pillSectionTitle: 'Daily Pill / Vitamin Reminder',
      pillEnableLabel: 'Enable daily pill or supplement reminder',
      pillTimeLabel: 'Daily Reminder Time',
      pillNameLabel: 'Supplement / Pill Name',
      pillNamePlaceholder: 'e.g. Iron, Folic Acid, Pill',
      testNotification: 'Send Test Notification',
      testSent: 'Test notification triggered',
      reminderTypes: {
        days7: '7 days before estimated period',
        days3: '3 days before estimated period',
        days1: 'Period expected tomorrow (1 day before)',
        startDay: 'On estimated period start date',
        ovulation: 'Estimated ovulation day',
        fertile: 'Estimated fertile window start',
        symptomLog: 'Daily reminder to record symptoms',
      },
      securitySection: 'Privacy & Security',
      securityDesc: 'All health records remain strictly local on this device. Protect access with a 4-digit PIN or biometric unlock.',
      enablePin: 'Set 4-Digit PIN Lock',
      changePin: 'Change PIN',
      disablePin: 'Disable PIN Lock',
      enterNewPin: 'Enter 4-digit PIN',
      confirmNewPin: 'Confirm 4-digit PIN',
      pinMismatch: 'PINs must be 4 digits and match.',
      pinSaved: 'PIN protection enabled',
      biometricLabel: 'Fingerprint / Face Unlock',
      biometricDesc: 'Use your device biometric sensor to unlock MyCycle quickly.',
      biometricUnavailable: 'Biometric authenticator not available in this browser.',
      dataSection: 'Your Data & Backup',
      exportJson: 'Export Backup (JSON)',
      exportCsv: 'Export Logs (CSV)',
      importJson: 'Import / Restore Backup (JSON)',
      importSuccess: 'Backup restored successfully!',
      importError: 'Invalid backup file. Please choose a valid MyCycle JSON backup.',
      deleteAllData: 'Delete All Personal Data',
      deleteAllConfirmTitle: 'Delete all personal data?',
      deleteAllConfirmBody: 'This permanently erases all profile details, medical notes, recorded cycles, symptoms, and settings from this device.',
      disclaimerTitle: 'Important Medical Disclaimer',
      disclaimerBody: 'This application is designed for menstrual cycle tracking and educational purposes only. Predictions are estimates and do not replace medical advice, diagnosis, or treatment. Consult a qualified healthcare professional for medical concerns.',
      offlinePrivacyTitle: 'Offline & Local Privacy',
      offlinePrivacyBody: 'No public sharing or unauthenticated cloud sync. Your personal and medical records remain strictly on your device and can be edited or deleted at any time.',
      installSectionTitle: 'Install on Mobile Device',
      installSectionDesc: 'Install MyCycle as a standalone offline app directly on your Android or iOS home screen.',
      alreadyInstalled: 'Running as installed standalone app',
    },
    notificationsText: {
      title: 'MyCycle',
      before7: 'Reminder: Your period is expected in 7 days.',
      before3: 'Reminder: Your period is expected in 3 days.',
      before1: 'Reminder: Your period is expected tomorrow.',
      startDay: 'Reminder: Your period is expected to start today.',
      ovulation: 'Reminder: Today is your estimated ovulation day.',
      fertile: 'Reminder: Your estimated fertile window begins today.',
      symptomReminderBody: 'Reminder: Take a moment to record today’s symptoms and mood.',
      alarmApproaching: (days) =>
        days === 1
          ? 'Period Alarm: Your period is approaching tomorrow. Stay prepared!'
          : `Period Alarm: Your period is approaching in ${days} days.`,
      alarmToday: 'Period Alarm: Your period is expected to start today.',
      pillBody: (pillName) =>
        pillName.trim()
          ? `Daily reminder: Time to take ${pillName.trim()}.`
          : 'Daily reminder: Time for your daily pill or vitamin.',
      discreetCycleBody: 'MyCycle: Daily personal wellness check-in.',
      discreetPillBody: 'MyCycle: Time for your scheduled daily routine.',
      testBody: 'Reminder: Your period is expected in 3 days.',
    },
    lockScreen: {
      title: 'MyCycle Locked',
      subtitle: 'Enter your 4-digit PIN to view your private health data.',
      wrongPin: 'Incorrect PIN. Please try again.',
      useBiometric: 'Unlock with Fingerprint / Face',
      unlocking: 'Verifying...',
    },
  },
  fr: {
    appName: 'MyCycle',
    nav: {
      home: 'Accueil',
      calendar: 'Calendrier',
      insights: 'Statistiques',
      settings: 'Paramètres',
    },
    common: {
      save: 'Enregistrer',
      cancel: 'Annuler',
      delete: 'Supprimer',
      edit: 'Modifier',
      close: 'Fermer',
      today: "Aujourd'hui",
      days: 'jours',
      day: 'Jour',
      optional: 'Facultatif',
      confirm: 'Confirmer',
      clear: 'Effacer',
      lockNow: 'Verrouiller',
      installApp: "Installer l'application",
      installIosTitle: 'Installer MyCycle sur iPhone / iPad',
      installIosStep1: "Appuyez sur le bouton Partager dans la barre d'outils.",
      installIosStep2: "Faites défiler et choisissez Sur l'écran d'accueil.",
      offlineBadge: 'Mode hors ligne — Données locales',
      print: 'Imprimer / Enregistrer PDF',
      next: 'Continuer',
      back: 'Retour',
      yes: 'Oui',
      no: 'Non',
      preferNotToSay: 'Ne souhaite pas répondre',
    },
    onboarding: {
      welcomeTitle: 'Bienvenue sur MyCycle',
      welcomeSubtitle: 'Un compagnon de santé féminine serein et privé pour comprendre votre cycle, suivre vos symptômes et consulter vos estimations hors ligne.',
      chooseLanguage: 'Langue',
      stepLabel: (step, total) => `Étape ${step} sur ${total}`,
      step1Title: '1. Profil personnel',
      step2Title: '2. Informations sur le cycle',
      step3Title: '3. Informations médicales (facultatif)',
      nameLabel: 'Nom complet',
      namePlaceholder: 'ex. Sara Benali',
      dobLabel: 'Date de naissance',
      ageLabel: 'Âge',
      yearsUnit: 'ans',
      heightLabel: 'Taille (cm)',
      cmUnit: 'cm',
      weightLabel: 'Poids (kg)',
      kgUnit: 'kg',
      lastPeriodLabel: 'Premier jour de vos dernières règles',
      cycleLengthLabel: 'Durée moyenne du cycle',
      cycleLengthHint: 'Choisissez un modèle ou ajustez (21, 28, 30, 35 jours)',
      periodDurationLabel: 'Durée moyenne des règles',
      periodDurationHint: 'Nombre de jours de saignement (généralement 3 à 7 jours)',
      regularityLabel: 'Votre cycle est-il régulier ou irrégulier ?',
      regular: 'Régulier',
      irregular: 'Irrégulier',
      regularDesc: 'Débute dans une fenêtre stable de 1 à 3 jours',
      irregularDesc: "Varie sensiblement d'un mois à l'autre",
      comesEveryMonthLabel: 'Vos règles viennent-elles chaque mois ?',
      typicalFlowLabel: 'Flux menstruel habituel',
      firstEverPeriodLabel: 'Date des toutes premières règles',
      privacyNote: '100 % Privé et Local : Toutes vos informations personnelles et médicales restent exclusivement sur votre appareil.',
      disclaimerSummary: "Cette application est conçue uniquement pour le suivi du cycle menstruel et à des fins éducatives. Les prédictions sont des estimations et ne remplacent pas un avis médical.",
      startTracking: 'Terminer la configuration',
      skipAndStart: 'Passer et commencer',
    },
    monthlyFrequency: {
      yes: 'Oui, chaque mois',
      mostly: 'La plupart des mois',
      no: 'Pas chaque mois',
    },
    typicalFlows: {
      light: 'Léger',
      medium: 'Moyen',
      heavy: 'Abondant',
    },
    medical: {
      sectionTitle: 'Informations médicales (Facultatif & Privé)',
      sectionDesc: 'Conservées uniquement sur votre appareil. Jamais partagées publiquement.',
      hormonalContraception: 'Utilisez-vous une contraception hormonale ?',
      takingMedication: 'Prenez-vous actuellement un traitement médical ?',
      medicationPlaceholder: 'Facultatif : nom du médicament ou remarque...',
      pcosDiagnosed: 'Avez-vous reçu un diagnostic de SOPK (PCOS) ?',
      gynecologicalConditions: 'Antécédents ou troubles gynécologiques connus',
      gynecologicalPlaceholder: 'Facultatif : endométriose, fibromes, thyroïde, etc.',
      pregnancyHistory: 'Avez-vous déjà vécu une grossesse ou un accouchement ?',
      clearMedicalBtn: 'Effacer les informations médicales',
      clearedToast: 'Informations médicales effacées',
    },
    home: {
      greetingNamed: (name) => `Bonjour, ${name}`,
      greetingDefault: 'Ravie de vous revoir',
      nextPeriodIn: (days) =>
        days === 1
          ? 'Vos prochaines règles sont estimées dans 1 jour.'
          : `Vos prochaines règles sont estimées dans ${days} jours.`,
      nextPeriodToday: "Vos règles sont estimées pour aujourd'hui.",
      periodLateBy: (days) =>
        days === 1
          ? 'Vos règles ont 1 jour de retard par rapport aux estimations.'
          : `Vos règles ont ${days} jours de retard par rapport aux estimations.`,
      currentlyInPeriod: (dayNum) => `Règles en cours · Jour ${dayNum}`,
      cycleDayLabel: (day, total) => `Jour ${day} sur ${total}`,
      expectedStart: 'Début estimé',
      expectedEnd: 'Fin estimée',
      currentCycleDay: 'Jour actuel du cycle',
      estimatedOvulation: 'Ovulation estimée',
      fertileWindow: 'Fenêtre fertile estimée',
      logPeriodToday: "Noter mes règles aujourd'hui",
      endPeriodToday: "Fin des règles aujourd'hui",
      openCalendar: 'Ouvrir le calendrier',
      logTodayMoodSymptoms: 'Noter symptômes',
      upcomingCyclesTitle: '3 prochains cycles estimés',
      cycleNumber: (n) => `Cycle ${n}`,
      ovulationLabel: 'Ovulation',
      variabilityNote: (days) => `Fenêtre estimée ±${days} jours`,
      noDataPrompt: 'Enregistrez vos dernières règles sur le calendrier pour afficher les estimations.',
      estimateNotice: 'Estimations uniquement — ne constituent ni une garantie ni un moyen de contraception.',
      miniCalendarTitle: 'Calendrier du mois',
      recentSymptomsTitle: 'Historique récent des symptômes',
      recentSymptomsEmpty: 'Aucun symptôme enregistré. Touchez un jour pour noter vos symptômes et leur intensité.',
      previousStatsTitle: 'Statistiques des cycles précédents',
      alarmBannerTitle: 'Alarme règles proches',
      alarmBannerApproaching: (days) =>
        days === 1
          ? 'Attention : vos règles sont estimées demain. Préparez vos protections.'
          : `Attention : vos règles approchent dans ${days} jours.`,
      alarmBannerToday: "Alarme règles : vos règles sont estimées aujourd'hui.",
      alarmSilenceToday: 'Masquer',
      pillCardTitle: 'Pilule / Vitamines du jour',
      pillDefaultName: 'Pilule / Fer',
      pillTakenToday: "Pris aujourd'hui",
      pillMarkTaken: 'Marquer comme pris',
      pausedTitle: 'Suivi du cycle en pause',
      pausedBody: (reasonLabel) =>
        `Les estimations et alarmes sont en pause (${reasonLabel}). Votre historique et journal intime restent conservés.`,
      resumeCycleBtn: 'Reprendre le suivi du cycle',
      phases: {
        menstrual: 'Phase menstruelle',
        follicular: 'Phase folliculaire',
        ovulation: "Phase d'ovulation",
        luteal: 'Phase lutéale',
      },
      phaseDescriptions: {
        menstrual: 'Prenez soin de vous, hydratez-vous et notez votre flux.',
        follicular: "L'énergie remonte progressivement avant l'ovulation.",
        ovulation: "Période de fertilité estimée autour de l'ovulation.",
        luteal: 'Phase post-ovulatoire précédant vos prochaines règles estimées.',
      },
    },
    calendar: {
      title: 'Calendrier menstruel',
      subtitle: 'Touchez une date pour enregistrer vos règles, symptômes avec intensité, bien-être ou notes.',
      legend: {
        period: 'Règles',
        predictedPeriod: 'Règles estimées',
        fertile: 'Fenêtre fertile',
        ovulation: "Jour d'ovulation",
        normal: 'Autres jours',
      },
      selectedDayTitle: 'Détails du jour',
      isPeriodDay: 'Jour de règles',
      quickLogPeriod: (days) => `Marquer ${days} jours de règles à partir d'ici`,
      flowLabel: 'Intensité du flux',
      flows: {
        spotting: 'Léger spotting',
        light: 'Léger',
        medium: 'Moyen',
        heavy: 'Abondant',
      },
      symptomsLabel: 'Symptômes',
      intensityLabel: 'Intensité des symptômes',
      otherSymptomPlaceholder: 'Précisez les autres symptômes...',
      moodLabel: 'Humeur',
      wellnessTitle: 'Bien-être & Mesures du jour',
      waterLabel: 'Hydratation',
      glassesUnit: 'verres',
      sleepLabel: 'Sommeil',
      hoursUnit: 'h',
      bbtLabel: 'Temp. basale (°C)',
      painLabel: 'Douleur (0–5)',
      pillTakenLabel: 'Pilule / Vitamine prise',
      noteLabel: 'Notes personnelles / Journal',
      notePlaceholder: "Comment vous sentez-vous aujourd'hui ? Écrivez une note privée...",
      daySaved: 'Enregistré localement',
      predictedTag: 'Règles estimées',
      fertileTag: 'Fenêtre fertile estimée',
      ovulationTag: 'Ovulation estimée',
      recordedTag: 'Règles enregistrées',
    },
    symptoms: {
      cramps: 'Crampes abdominales',
      backache: 'Douleurs lombaires',
      headache: 'Maux de tête',
      tender_breasts: 'Sensibilité des seins',
      bloating: 'Ballonnements',
      fatigue: 'Fatigue',
      mood_swings: "Sautes d'humeur",
      acne: 'Acné',
      nausea: 'Nausées',
      cravings: 'Envies alimentaires',
      other: 'Autres symptômes',
    },
    intensities: {
      mild: 'Léger',
      moderate: 'Modéré',
      severe: 'Intense',
    },
    moods: {
      happy: 'Heureuse',
      calm: 'Calme',
      sensitive: 'Sensible',
      anxious: 'Anxieuse',
      irritable: 'Irritable',
      energetic: 'Énergique',
      sad: 'Triste',
    },
    pauseReasons: {
      pregnancy: 'Grossesse',
      breastfeeding: 'Allaitement',
      medical: 'Pause médicale',
      other: 'Pause personnelle',
    },
    insights: {
      title: 'Statistiques & Historique',
      subtitle: 'Calculés automatiquement à partir de vos cycles enregistrés.',
      stats: {
        avgCycle: 'Cycle moyen',
        avgPeriod: 'Durée des règles',
        cyclesLogged: 'Cycles enregistrés',
        shortestLongest: 'Variation du cycle',
        daysUnit: 'jours',
        avgWater: 'Eau moyenne',
        avgSleep: 'Sommeil moyen',
      },
      doctorReportBtn: 'Rapport médical (PDF)',
      doctorReportTitle: 'Rapport récapitulatif du cycle et de santé',
      doctorReportSubtitle: 'Fiche préparée pour consultation médicale',
      downloadReportHtml: 'Télécharger (.html)',
      generatedOn: 'Généré le',
      patientLabel: 'Patiente',
      regularityLabel: 'Régularité',
      medicalSummaryLabel: 'Notes médicales',
      lastSixCyclesTitle: '6 derniers cycles',
      cycleTrendTitle: 'Évolution de la durée des cycles',
      cycleTrendEmpty: 'Enregistrez au moins 2 cycles pour visualiser votre tendance.',
      topSymptomsTitle: 'Historique et fréquence des symptômes',
      topMoodsTitle: 'Humeurs fréquentes',
      noWellnessData: 'Notez vos symptômes et humeurs dans le calendrier pour voir vos tendances.',
      historyTitle: 'Historique des cycles',
      historyEmpty: 'Aucun cycle enregistré pour le moment.',
      editCycleTitle: 'Modifier les dates du cycle',
      startDate: 'Date de début',
      endDate: 'Date de fin',
      periodLengthBadge: (days) => `${days} j. de règles`,
      cycleLengthBadge: (days) => `Cycle de ${days} j.`,
      currentCycleLabel: 'Cycle en cours',
      deleteCycleConfirm: 'Supprimer ce cycle et ses jours de règles ?',
      diaryTitle: 'Journal & Notes personnelles',
      diaryEmpty: 'Vos notes privées quotidiennes apparaîtront ici.',
    },
    settings: {
      title: 'Paramètres & Confidentialité',
      languageSection: 'Langue',
      languageDesc: "Changez la langue de l'interface, du calendrier et des notifications à tout moment.",
      personalSection: 'Profil personnel',
      profileSection: 'Informations du cycle menstruel',
      profileSaved: 'Profil mis à jour',
      pauseSectionTitle: 'Mode Pause / Grossesse',
      pauseSectionDesc: "Suspendez temporairement les estimations et l'alarme en cas de grossesse ou d'allaitement sans perdre votre historique.",
      pauseToggleLabel: 'Mettre les estimations en pause',
      pauseReasonLabel: 'Motif',
      notificationsSection: 'Notifications intelligentes',
      notificationsDesc: "Les notifications locales s'affichent sur cet appareil aux dates prévues.",
      enableNotifications: 'Activer les notifications locales',
      permissionDenied: "L'autorisation de notification est bloquée par le navigateur.",
      permissionGranted: 'Notifications autorisées sur cet appareil',
      permissionPrompt: 'Autorisation requise pour afficher les rappels',
      reminderTime: 'Heure de rappel préférée',
      discreetModeLabel: 'Notifications discrètes (Mode Privé)',
      discreetModeDesc: 'Remplace les mots sensibles par un message neutre sur les notifications.',
      alarmSectionTitle: 'Alarme règles proches',
      alarmSectionDesc: 'Sonnerie douce et alerte visuelle pour vous prévenir avant le début de vos règles.',
      alarmEnableLabel: "Activer l'alarme règles proches",
      alarmDaysBeforeLabel: "M'alerter avant le début",
      alarmSoundLabel: 'Jouer une sonnerie douce',
      testAlarmBtn: "Tester l'alarme règles",
      testAlarmTriggered: 'Alarme déclenchée !',
      pillSectionTitle: 'Rappel quotidien (Pilule / Vitamines)',
      pillEnableLabel: 'Activer le rappel quotidien',
      pillTimeLabel: 'Heure du rappel quotidien',
      pillNameLabel: 'Nom du traitement / vitamine',
      pillNamePlaceholder: 'ex. Fer, Acide folique, Pilule',
      testNotification: 'Envoyer une notification test',
      testSent: 'Notification test envoyée',
      reminderTypes: {
        days7: '7 jours avant les règles estimées',
        days3: 'Règles prévues dans 3 jours',
        days1: 'Règles prévues demain',
        startDay: 'Le jour estimé du début des règles',
        ovulation: "Jour d'ovulation estimé",
        fertile: 'Début de la fenêtre fertile estimée',
        symptomLog: 'Rappel pour enregistrer vos symptômes',
      },
      securitySection: 'Confidentialité & Sécurité',
      securityDesc: 'Toutes vos données de santé restent strictement locales. Protégez votre journal par code PIN à 4 chiffres ou biométrie.',
      enablePin: 'Activer un code PIN (4 chiffres)',
      changePin: 'Modifier le code PIN',
      disablePin: 'Désactiver le code PIN',
      enterNewPin: 'Nouveau code PIN (4 chiffres)',
      confirmNewPin: 'Confirmer le code PIN',
      pinMismatch: 'Les codes PIN doivent contenir 4 chiffres identiques.',
      pinSaved: 'Code PIN activé',
      biometricLabel: 'Empreinte digitale / Face ID',
      biometricDesc: 'Déverrouillez rapidement MyCycle avec le capteur biométrique de votre appareil.',
      biometricUnavailable: "L'authentification biométrique n'est pas disponible sur ce navigateur.",
      dataSection: 'Sauvegarde & Exportation',
      exportJson: 'Exporter sauvegarde (JSON)',
      exportCsv: 'Exporter le journal (CSV)',
      importJson: 'Importer une sauvegarde (JSON)',
      importSuccess: 'Sauvegarde restaurée avec succès !',
      importError: 'Fichier invalide. Veuillez choisir une sauvegarde JSON MyCycle valide.',
      deleteAllData: 'Supprimer toutes mes données',
      deleteAllConfirmTitle: 'Tout supprimer définitivement ?',
      deleteAllConfirmBody: 'Cette action efface votre profil, vos données médicales, cycles, notes et préférences enregistrés sur cet appareil.',
      disclaimerTitle: 'Avertissement médical important',
      disclaimerBody: "Cette application est conçue uniquement pour le suivi du cycle menstruel et à des fins éducatives. Les prédictions sont des estimations et ne remplacent ni un avis médical, ni un diagnostic, ni un traitement. Consultez un professionnel de santé qualifié pour toute question médicale.",
      offlinePrivacyTitle: 'Confidentialité hors ligne',
      offlinePrivacyBody: 'Aucun partage public ni synchronisation sans authentification. Vos informations personnelles et médicales restent exclusivement sur votre appareil et peuvent être modifiées ou supprimées à tout moment.',
      installSectionTitle: 'Installer sur téléphone',
      installSectionDesc: "Installez MyCycle comme application autonome hors ligne sur votre écran d'accueil Android ou iOS.",
      alreadyInstalled: 'Application installée en mode autonome',
    },
    notificationsText: {
      title: 'MyCycle',
      before7: 'Rappel : Vos règles sont prévues dans 7 jours.',
      before3: 'Rappel : Vos règles sont prévues dans 3 jours.',
      before1: 'Rappel : Vos règles sont prévues demain.',
      startDay: "Rappel : Vos règles devraient commencer aujourd'hui.",
      ovulation: "Rappel : Aujourd'hui est votre jour d'ovulation estimé.",
      fertile: "Rappel : Votre fenêtre fertile estimée commence aujourd'hui.",
      symptomReminderBody: "Rappel : Prenez un instant pour noter vos symptômes et votre humeur d'aujourd'hui.",
      alarmApproaching: (days) =>
        days === 1
          ? 'Alarme règles : Vos règles arrivent demain. Préparez-vous !'
          : `Alarme règles : Vos règles approchent dans ${days} jours.`,
      alarmToday: "Alarme règles : Vos règles sont prévues aujourd'hui.",
      pillBody: (pillName) =>
        pillName.trim()
          ? `Rappel quotidien : Il est l'heure de prendre ${pillName.trim()}.`
          : "Rappel quotidien : Il est l'heure de votre prise quotidienne.",
      discreetCycleBody: 'MyCycle : Rappel bien-être personnel.',
      discreetPillBody: 'MyCycle : Rappel de votre routine quotidienne.',
      testBody: 'Rappel : Vos règles sont prévues dans 3 jours.',
    },
    lockScreen: {
      title: 'MyCycle verrouillé',
      subtitle: 'Saisissez votre code PIN à 4 chiffres pour accéder à vos données.',
      wrongPin: 'Code PIN incorrect. Veuillez réessayer.',
      useBiometric: 'Déverrouiller par empreinte / visage',
      unlocking: 'Vérification...',
    },
  },
  ar: {
    appName: 'MyCycle',
    nav: {
      home: 'الرئيسية',
      calendar: 'التقويم',
      insights: 'الإحصائيات',
      settings: 'الإعدادات',
    },
    common: {
      save: 'حفظ',
      cancel: 'إلغاء',
      delete: 'حذف',
      edit: 'تعديل',
      close: 'إغلاق',
      today: 'اليوم',
      days: 'أيام',
      day: 'اليوم',
      optional: 'اختياري',
      confirm: 'تأكيد',
      clear: 'مسح',
      lockNow: 'قفل',
      installApp: 'تثبيت التطبيق',
      installIosTitle: 'تثبيت MyCycle على الآيفون والآيباد',
      installIosStep1: 'اضغطي على زر المشاركة في شريط المتصفح.',
      installIosStep2: 'مرري للأسفل واختاري إضافة إلى الشاشة الرئيسية.',
      offlineBadge: 'وضع عدم الاتصال — البيانات محفوظة محلياً',
      print: 'طباعة / حفظ كملف PDF',
      next: 'التالي',
      back: 'السابق',
      yes: 'نعم',
      no: 'لا',
      preferNotToSay: 'أفضّل عدم الإجابة',
    },
    onboarding: {
      welcomeTitle: 'مرحباً بك في تطبيق MyCycle',
      welcomeSubtitle: 'رفيقك الهادئ والآمن لصحة المرأة، لمتابعة دورتك الشهرية وتسجيل الأعراض وتقدير المواعيد دون إنترنت.',
      chooseLanguage: 'اللغة',
      stepLabel: (step, total) => `الخطوة ${step} من ${total}`,
      step1Title: '١. الملف الشخصي',
      step2Title: '٢. معلومات الدورة الشهرية',
      step3Title: '٣. المعلومات الصحية (اختياري)',
      nameLabel: 'الاسم الكامل',
      namePlaceholder: 'مثال: سارة بنعلي',
      dobLabel: 'تاريخ الميلاد',
      ageLabel: 'العمر',
      yearsUnit: 'سنة',
      heightLabel: 'الطول (سم)',
      cmUnit: 'سم',
      weightLabel: 'الوزن (كغ)',
      kgUnit: 'كغ',
      lastPeriodLabel: 'أول يوم من آخر دورة شهرية',
      cycleLengthLabel: 'متوسط طول الدورة الشهرية',
      cycleLengthHint: 'اختاري من القيم الشائعة أو عدّلي (٢١، ٢٨، ٣٠، ٣٥ يوماً)',
      periodDurationLabel: 'متوسط مدة الحيض',
      periodDurationHint: 'عدد أيام النزيف (عادةً من ٣ إلى ٧ أيام)',
      regularityLabel: 'هل الدورة الشهرية منتظمة أم غير منتظمة؟',
      regular: 'منتظمة',
      irregular: 'غير منتظمة',
      regularDesc: 'تبدأ غالباً ضمن هامش ١ إلى ٣ أيام',
      irregularDesc: 'تتفاوت مدتها بشكل ملحوظ من شهر لآخر',
      comesEveryMonthLabel: 'هل تأتي الدورة كل شهر؟',
      typicalFlowLabel: 'غزارة التدفق المعتادة',
      firstEverPeriodLabel: 'تاريخ أول دورة شهرية في حياتك',
      privacyNote: 'خصوصية كاملة ١٠٠٪ دون إنترنت: تبقى جميع بياناتك الشخصية والصحية على جهازك فقط.',
      disclaimerSummary: 'صُمم هذا التطبيق لمتابعة الدورة الشهرية وللأغراض التوعوية فقط. التوقعات هي تقديرات ولا تغني عن الاستشارة الطبية.',
      startTracking: 'إنهاء الإعداد والبدء',
      skipAndStart: 'تخطي والبدء الآن',
    },
    monthlyFrequency: {
      yes: 'نعم، كل شهر',
      mostly: 'في معظم الأشهر',
      no: 'ليس كل شهر',
    },
    typicalFlows: {
      light: 'خفيف',
      medium: 'متوسط',
      heavy: 'غزير',
    },
    medical: {
      sectionTitle: 'المعلومات الصحية (اختيارية وخاصة)',
      sectionDesc: 'تُحفظ بسرية تامة على جهازك فقط ولا تتم مشاركتها أبداً.',
      hormonalContraception: 'هل تستخدمين وسائل منع حمل هرمونية؟',
      takingMedication: 'هل تتناولين أي أدوية حالياً؟',
      medicationPlaceholder: 'اختياري: اكتبي اسم الدواء أو ملاحظات...',
      pcosDiagnosed: 'هل تم تشخيصك بمتلازمة تكيس المبايض (PCOS)؟',
      gynecologicalConditions: 'هل لديك أي حالات صحية نسائية معروفة؟',
      gynecologicalPlaceholder: 'اختياري: بطانة الرحم المهاجرة، ألياف، غدة درقية...',
      pregnancyHistory: 'هل سبق لك تجربة الحمل أو الولادة؟',
      clearMedicalBtn: 'حذف المعلومات الصحية',
      clearedToast: 'تم مسح المعلومات الصحية',
    },
    home: {
      greetingNamed: (name) => `أهلاً بك، ${name}`,
      greetingDefault: 'أهلاً بك من جديد',
      nextPeriodIn: (days) =>
        days === 1
          ? 'من المتوقع أن تبدأ دورتك الشهرية غداً (بعد يوم واحد).'
          : `من المتوقع أن تبدأ دورتك الشهرية بعد ${days} أيام.`,
      nextPeriodToday: 'من المتوقع أن تبدأ دورتك الشهرية اليوم.',
      periodLateBy: (days) =>
        days === 1
          ? 'تأخرت دورتك يوماً واحداً عن الموعد التقديري.'
          : `تأخرت دورتك ${days} أيام عن الموعد التقديري.`,
      currentlyInPeriod: (dayNum) => `الدورة نشطة حالياً · اليوم ${dayNum}`,
      cycleDayLabel: (day, total) => `اليوم ${day} من ${total}`,
      expectedStart: 'تاريخ البدء التقديري',
      expectedEnd: 'تاريخ الانتهاء التقديري',
      currentCycleDay: 'اليوم الحالي من الدورة',
      estimatedOvulation: 'يوم الإباضة التقديري',
      fertileWindow: 'فترة الخصوبة التقديرية',
      logPeriodToday: 'تسجيل الدورة اليوم',
      endPeriodToday: 'انتهت الدورة اليوم',
      openCalendar: 'فتح التقويم الكامل',
      logTodayMoodSymptoms: 'تسجيل الأعراض',
      upcomingCyclesTitle: 'توقعات الدورات الثلاث القادمة',
      cycleNumber: (n) => `الدورة ${n}`,
      ovulationLabel: 'الإباضة',
      variabilityNote: (days) => `نطاق تقديري ±${days} أيام`,
      noDataPrompt: 'سجّلي موعد آخر دورة في التقويم لتفعيل التقديرات الذكية.',
      estimateNotice: 'التواريخ تقديرية فقط وليست مضمونة أو وسيلة لمنع الحمل.',
      miniCalendarTitle: 'التقويم الشهري',
      recentSymptomsTitle: 'سجل الأعراض الأخيرة',
      recentSymptomsEmpty: 'لا توجد أعراض مسجلة بعد. اضغطي على أي يوم لتسجيل الأعراض وشدتها.',
      previousStatsTitle: 'إحصائيات الدورات السابقة',
      alarmBannerTitle: 'منبّه اقتراب الدورة الشهرية',
      alarmBannerApproaching: (days) =>
        days === 1
          ? 'تنبيه: اقترب موعد دورتك الشهرية، من المتوقع أن تبدأ غداً. استعدي مسبقاً.'
          : `تنبيه: اقترب موعد دورتك الشهرية، باقي ${days} أيام فقط.`,
      alarmBannerToday: 'منبّه الدورة: من المتوقع أن تبدأ دورتك الشهرية اليوم.',
      alarmSilenceToday: 'إخفاء اليوم',
      pillCardTitle: 'المكمل / الحبوب اليومية',
      pillDefaultName: 'الفيتامينات / الحبوب اليومية',
      pillTakenToday: 'تم الأخذ اليوم',
      pillMarkTaken: 'تسجيل الأخذ اليوم',
      pausedTitle: 'توقعات الدورة متوقفة مؤقتاً',
      pausedBody: (reasonLabel) =>
        `التقديرات ومنبهات الدورة متوقفة مؤقتاً (${reasonLabel}). يبقى سجلك التاريخي ومذكراتك محفوظة بأمان.`,
      resumeCycleBtn: 'استئناف متابعة الدورة',
      phases: {
        menstrual: 'مرحلة الحيض',
        follicular: 'المرحلة الجريبية',
        ovulation: 'مرحلة الإباضة',
        luteal: 'مرحلة ما قبل الدورة',
      },
      phaseDescriptions: {
        menstrual: 'اهتمي براحتك وشرب السوائل وتابعي تدفق الدم.',
        follicular: 'تتحسن مستويات الطاقة تدريجياً قبل موعد الإباضة.',
        ovulation: 'أعلى فترة خصوبة تقديرية حول يوم الإباضة.',
        luteal: 'المرحلة التي تسبق بداية دورتك الشهرية التقديرية القادمة.',
      },
    },
    calendar: {
      title: 'تقويم الدورة الشهرية',
      subtitle: 'اضغطي على أي يوم لتسجيل أيام الدورة أو الأعراض مع شدتها أو الصحة اليومية.',
      legend: {
        period: 'أيام الدورة',
        predictedPeriod: 'دورة تقديرية',
        fertile: 'فترة الخصوبة',
        ovulation: 'يوم الإباضة',
        normal: 'أيام عادية',
      },
      selectedDayTitle: 'تفاصيل اليوم',
      isPeriodDay: 'يوم دورة شهرية',
      quickLogPeriod: (days) => `تسجيل دورة لمدة ${days} أيام من هذا التاريخ`,
      flowLabel: 'غزارة التدفق',
      flows: {
        spotting: 'نقاط خفيفة',
        light: 'خفيف',
        medium: 'متوسط',
        heavy: 'غزير',
      },
      symptomsLabel: 'الأعراض',
      intensityLabel: 'شدة الأعراض',
      otherSymptomPlaceholder: 'صِفي الأعراض الأخرى...',
      moodLabel: 'المزاج',
      wellnessTitle: 'الصحة اليومية والقياسات',
      waterLabel: 'شرب الماء',
      glassesUnit: 'أكواب',
      sleepLabel: 'النوم',
      hoursUnit: 'ساعات',
      bbtLabel: 'حرارة الجسم (°م)',
      painLabel: 'مستوى الألم (0–5)',
      pillTakenLabel: 'تم أخذ الحبوب / الفيتامين',
      noteLabel: 'ملاحظات شخصية / مذكرات',
      notePlaceholder: 'كيف تشعرين اليوم؟ اكتبي ملاحظة خاصة...',
      daySaved: 'تم الحفظ محلياً',
      predictedTag: 'دورة تقديرية',
      fertileTag: 'فترة خصوبة تقديرية',
      ovulationTag: 'إباضة تقديرية',
      recordedTag: 'دورة مسجلة',
    },
    symptoms: {
      cramps: 'تقلصات البطن',
      backache: 'ألم أسفل الظهر',
      headache: 'صداع',
      tender_breasts: 'ألم الثدي',
      bloating: 'انتفاخ',
      fatigue: 'تعب وإرهاق',
      mood_swings: 'تقلبات المزاج',
      acne: 'حب الشباب',
      nausea: 'غثيان',
      cravings: 'رغبة في الطعام',
      other: 'أعراض أخرى',
    },
    intensities: {
      mild: 'خفيف',
      moderate: 'متوسط',
      severe: 'شديد',
    },
    moods: {
      happy: 'سعيدة',
      calm: 'هادئة',
      sensitive: 'حساسة',
      anxious: 'قلقة',
      irritable: 'متوترة',
      energetic: 'نشيطة',
      sad: 'حزينة',
    },
    pauseReasons: {
      pregnancy: 'الحمل',
      breastfeeding: 'الرضاعة الطبيعية',
      medical: 'استراحة طبية',
      other: 'إيقاف مؤقت',
    },
    insights: {
      title: 'الإحصائيات والسجل',
      subtitle: 'نتائج محسوبة تلقائياً من سجل دوراتك المحفوظة.',
      stats: {
        avgCycle: 'متوسط طول الدورة',
        avgPeriod: 'متوسط مدة الحيض',
        cyclesLogged: 'الدورات المسجلة',
        shortestLongest: 'نطاق طول الدورة',
        daysUnit: 'أيام',
        avgWater: 'متوسط شرب الماء',
        avgSleep: 'متوسط النوم',
      },
      doctorReportBtn: 'تقرير طبي للطبيبة (PDF)',
      doctorReportTitle: 'ملخص الدورة الشهرية والحالة الصحية',
      doctorReportSubtitle: 'تقرير منسق للمراجعة مع طبيبة النساء',
      downloadReportHtml: 'تحميل التقرير (.html)',
      generatedOn: 'تاريخ التقرير',
      patientLabel: 'الاسم',
      regularityLabel: 'الانتظام',
      medicalSummaryLabel: 'الملاحظات الصحية',
      lastSixCyclesTitle: 'ملخص آخر 6 دورات',
      cycleTrendTitle: 'تغيرات طول الدورة الشهرية',
      cycleTrendEmpty: 'سجّلي دورتين على الأقل لعرض الرسم البياني لطول الدورة.',
      topSymptomsTitle: 'سجل الأعراض وتكرارها',
      topMoodsTitle: 'الحالات المزاجية الشائعة',
      noWellnessData: 'سجّلي الأعراض والمزاج في التقويم لاكتشاف الأنماط المتكررة.',
      historyTitle: 'سجل الدورات السابقة',
      historyEmpty: 'لا توجد دورات مسجلة بعد.',
      editCycleTitle: 'تعديل تواريخ الدورة',
      startDate: 'تاريخ البدء',
      endDate: 'تاريخ الانتهاء',
      periodLengthBadge: (days) => `${days} أيام حيض`,
      cycleLengthBadge: (days) => `دورة ${days} يوماً`,
      currentCycleLabel: 'الدورة الحالية',
      deleteCycleConfirm: 'هل تريدين حذف هذه الدورة وأيامها المسجلة؟',
      diaryTitle: 'المذكرات والملاحظات اليومية',
      diaryEmpty: 'ستظهر ملاحظاتك اليومية الخاصة هنا.',
    },
    settings: {
      title: 'الإعدادات والخصوصية',
      languageSection: 'اللغة',
      languageDesc: 'بدّلي لغة التطبيق والتقويم والإشعارات في أي وقت بين العربية والفرنسية والإنجليزية.',
      personalSection: 'الملف الشخصي',
      profileSection: 'معلومات الدورة الشهرية',
      profileSaved: 'تم تحديث البيانات',
      pauseSectionTitle: 'وضع الحمل / الإيقاف المؤقت',
      pauseSectionDesc: 'أوقفي التقديرات ومنبهات الدورة مؤقتاً خلال الحمل أو الرضاعة مع الحفاظ الكامل على سجلك السابق.',
      pauseToggleLabel: 'إيقاف توقعات الدورة مؤقتاً',
      pauseReasonLabel: 'السبب',
      notificationsSection: 'الإشعارات الذكية',
      notificationsDesc: 'تظهر التذكيرات المحلية على هذا الجهاز عند حلول المواعيد المجدولة.',
      enableNotifications: 'تفعيل الإشعارات المحلية',
      permissionDenied: 'تم حظر إذن الإشعارات في المتصفح. يرجى السماح بها من إعدادات المتصفح.',
      permissionGranted: 'الإشعارات مفعلة على هذا الجهاز',
      permissionPrompt: 'مطلوب إذن المتصفح لعرض الإشعارات',
      reminderTime: 'وقت التذكير المفضل',
      discreetModeLabel: 'وضع الإشعارات السرية (الوضع الخاص)',
      discreetModeDesc: 'إخفاء الكلمات الحساسة في الإشعارات واستبدالها برسائل عامة للعناية اليومية.',
      alarmSectionTitle: 'منبّه اقتراب الدورة الشهرية',
      alarmSectionDesc: 'نغمة تنبيه وإشعار خاص ينبهك عندما يقترب موعد دورتك الشهرية لتكوني مستعدة.',
      alarmEnableLabel: 'تفعيل منبّه اقتراب الدورة',
      alarmDaysBeforeLabel: 'التنبيه قبل الموعد بـ',
      alarmSoundLabel: 'تشغيل نغمة المنبّه الهادئة',
      testAlarmBtn: 'تجربة منبّه الدورة',
      testAlarmTriggered: 'تم تشغيل منبّه الدورة!',
      pillSectionTitle: 'تذكير يومي (الحبوب / الفيتامينات / الحديد)',
      pillEnableLabel: 'تفعيل التذكير اليومي',
      pillTimeLabel: 'وقت التذكير اليومي',
      pillNameLabel: 'اسم الدواء أو المكمل',
      pillNamePlaceholder: 'مثال: حديد، حمض الفوليك، حبوب',
      testNotification: 'إرسال إشعار تجريبي',
      testSent: 'تم إرسال الإشعار التجريبي',
      reminderTypes: {
        days7: 'قبل موعد الدورة بـ 7 أيام',
        days3: 'الدورة متوقعة بعد 3 أيام',
        days1: 'الدورة متوقعة غداً',
        startDay: 'في يوم بدء الدورة التقديري',
        ovulation: 'يوم الإباضة التقديري',
        fertile: 'بداية فترة الخصوبة التقديرية',
        symptomLog: 'تذكير يومي لتسجيل الأعراض',
      },
      securitySection: 'الخصوصية والأمان',
      securityDesc: 'تُحفظ جميع المعلومات الصحية محلياً وبسرية على جهازك فقط. احمي التطبيق برمز مرور من ٤ أرقام أو بالبصمة.',
      enablePin: 'تفعيل رمز مرور (4 أرقام)',
      changePin: 'تغيير رمز المرور',
      disablePin: 'إيقاف رمز المرور',
      enterNewPin: 'أدخلي رمز مرور من 4 أرقام',
      confirmNewPin: 'تأكيد رمز المرور',
      pinMismatch: 'يجب أن يتطابق الرمزان ويتكون كل منهما من 4 أرقام.',
      pinSaved: 'تم تفعيل رمز الحماية',
      biometricLabel: 'بصمة الإصبع / الوجه',
      biometricDesc: 'استخدمي مستشعر البصمة في جهازك لفتح تطبيق MyCycle بسرعة.',
      biometricUnavailable: 'ميزة البصمة غير متوفرة في هذا المتصفح حالياً.',
      dataSection: 'النسخ الاحتياطي والبيانات',
      exportJson: 'تصدير نسخة احتياطية (JSON)',
      exportCsv: 'تصدير السجل اليومي (CSV)',
      importJson: 'استعادة نسخة احتياطية (JSON)',
      importSuccess: 'تمت استعادة النسخة الاحتياطية بنجاح!',
      importError: 'ملف غير صالح. يرجى اختيار ملف نسخ احتياطي صحيح.',
      deleteAllData: 'حذف جميع البيانات الشخصية',
      deleteAllConfirmTitle: 'حذف جميع البيانات نهائياً؟',
      deleteAllConfirmBody: 'سيؤدي هذا إلى مسح ملفك الشخصي ومعلوماتك الصحية والدورات والملاحظات والإعدادات من هذا الجهاز نهائياً.',
      disclaimerTitle: 'إخلاء مسؤولية طبي مهم',
      disclaimerBody: 'صُمم هذا التطبيق لمتابعة الدورة الشهرية وللأغراض التوعوية فقط. جميع التوقعات هي تقديرات حسابية ولا تغني عن الاستشارة الطبية أو التشخيص أو العلاج. يُرجى استشارة طبيبة أو أخصائي رعاية صحية مؤهل لأي مخاوف طبية.',
      offlinePrivacyTitle: 'الخصوصية والأمان المحلي',
      offlinePrivacyBody: 'لا توجد أي مشاركة عامة أو مزامنة دون مصادقة. تبقى جميع معلوماتك الصحية والشخصية على جهازك فقط مع إمكانية تعديلها أو حذفها في أي وقت.',
      installSectionTitle: 'تثبيت التطبيق على الهاتف',
      installSectionDesc: 'ثبّتي تطبيق MyCycle كتطبيق مستقل يعمل دون إنترنت على شاشة هاتفك.',
      alreadyInstalled: 'التطبيق مثبت ويعمل بوضع مستقل',
    },
    notificationsText: {
      title: 'MyCycle',
      before7: 'تذكير: من المتوقع أن تبدأ دورتك الشهرية بعد 7 أيام.',
      before3: 'تذكير: من المتوقع أن تبدأ دورتك الشهرية بعد 3 أيام.',
      before1: 'تذكير: من المتوقع أن تبدأ دورتك الشهرية غداً.',
      startDay: 'تذكير: من المتوقع أن تبدأ دورتك الشهرية اليوم.',
      ovulation: 'تذكير: اليوم هو يوم الإباضة التقديري.',
      fertile: 'تذكير: تبدأ اليوم فترة الخصوبة التقديرية.',
      symptomReminderBody: 'تذكير: خذي لحظة لتسجيل أعراضك ومزاجك لهذا اليوم.',
      alarmApproaching: (days) =>
        days === 1
          ? 'منبّه الدورة: اقترب موعد دورتك الشهرية، تبدأ غداً بإذن الله!'
          : `منبّه الدورة: اقترب موعد دورتك الشهرية، متبقي ${days} أيام.`,
      alarmToday: 'منبّه الدورة: من المتوقع أن تبدأ دورتك الشهرية اليوم.',
      pillBody: (pillName) =>
        pillName.trim()
          ? `تذكير يومي: حان موعد أخذ ${pillName.trim()}.`
          : 'تذكير يومي: حان موعد الفيتامينات أو الحبوب اليومية.',
      discreetCycleBody: 'MyCycle: تذكير يومي للعناية الشخصية.',
      discreetPillBody: 'MyCycle: تذكير بموعدك اليومي المعتاد.',
      testBody: 'تذكير: من المتوقع أن تبدأ دورتك الشهرية بعد 3 أيام.',
    },
    lockScreen: {
      title: 'تطبيق MyCycle مقفل',
      subtitle: 'أدخلي رمز المرور المكوّن من ٤ أرقام لعرض بياناتك الخاصة.',
      wrongPin: 'رمز المرور غير صحيح، حاولي مرة أخرى.',
      useBiometric: 'فتح بالبصمة / الوجه',
      unlocking: 'جاري التحقق...',
    },
  },
};
