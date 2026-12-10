/** Every route name in one place — never type a route as a raw string. */
export const ROUTES = {
  // Root
  SPLASH: 'Splash',
  AUTH: 'Auth',
  MAIN: 'Main',

  // Auth stack
  ONBOARDING: 'Onboarding',
  LOGIN: 'Login',
  OTP: 'Otp',

  // Bottom tabs
  TABS: 'Tabs',
  HOME: 'Home',
  EXPLORE: 'Explore',
  REPORTS: 'Reports',
  PROFILE: 'Profile',

  // Shared
  PRICING: 'Pricing',
  EDIT_PROFILE: 'EditProfile',
  NOTIFICATIONS: 'Notifications',

  // Vastu
  VASTU_HOME: 'VastuHome',
  VASTU_KNOWLEDGE: 'VastuKnowledge',
  VASTU_CREATE_PROJECT: 'VastuCreateProject',
  VASTU_PROJECT: 'VastuProject',
  VASTU_ADD_PLAN: 'VastuAddPlan',
  VASTU_PLOT_SIZE: 'VastuPlotSize',
  VASTU_PLAN_REVIEW: 'VastuPlanReview',
  VASTU_PLOT_QUESTIONS: 'VastuPlotQuestions',
  VASTU_PLAN_EDITOR: 'VastuPlanEditor',
  VASTU_ANALYSIS: 'VastuAnalysis',
  VASTU_MUHURAT: 'VastuMuhurat',
  VASTU_TRACE_PHOTO: 'VastuTracePhoto',
  VASTU_REFERENCE: 'VastuReference',

  // Rule library (expert / admin)
  RULES: 'Rules',
  RULE_DETAIL: 'RuleDetail',
  RULE_EDIT: 'RuleEdit',

  // Prashna
  PRASHNA_HOME: 'PrashnaHome',
  PRASHNA_ASK: 'PrashnaAsk',
  PRASHNA_ANSWER: 'PrashnaAnswer',
  PRASHNA_DREAMS: 'PrashnaDreams',

  // Samudrik
  SAMUDRIK_HOME: 'SamudrikHome',
  SAMUDRIK_SCAN: 'SamudrikScan',
  SAMUDRIK_REPORT: 'SamudrikReport',

  // Hast Rekha
  PALM_HOME: 'PalmHome',
  PALM_SCAN: 'PalmScan',
  PALM_REPORT: 'PalmReport',

  // Astrology
  KUNDALI_FORM: 'KundaliForm',
  KUNDALI: 'Kundali',
  KP_CHART: 'KpChart',
  KP_RECTIFY: 'KpRectify',
  KP_HORARY: 'KpHorary',
  VARSHPHAL: 'Varshphal',
  ASTRO_CHAT: 'AstroChat',
  KUNDLI_MILAN: 'KundliMilan',
} as const;

export type RouteName = (typeof ROUTES)[keyof typeof ROUTES];
