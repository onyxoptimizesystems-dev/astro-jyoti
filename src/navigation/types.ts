import { NavigatorScreenParams } from '@react-navigation/native';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import type { MuhuratActivity } from '@/services/api/modules/vastu/types';
import { ROUTES } from './routes';

export type AuthStackParamList = {
  [ROUTES.ONBOARDING]: undefined;
  [ROUTES.LOGIN]: undefined;
  [ROUTES.OTP]: { phone: string; requestId: string };
};

export type TabParamList = {
  [ROUTES.HOME]: undefined;
  [ROUTES.EXPLORE]: undefined;
  [ROUTES.REPORTS]: undefined;
  [ROUTES.PROFILE]: undefined;
};

export type MainStackParamList = {
  [ROUTES.TABS]: NavigatorScreenParams<TabParamList> | undefined;
  [ROUTES.PRICING]: { highlight?: string } | undefined;
  [ROUTES.EDIT_PROFILE]: undefined;
  [ROUTES.NOTIFICATIONS]: undefined;

  [ROUTES.VASTU_HOME]: undefined;
  [ROUTES.VASTU_KNOWLEDGE]: { articleId: string; title: string };
  [ROUTES.VASTU_CREATE_PROJECT]: undefined;
  [ROUTES.VASTU_PROJECT]: { projectId: string };
  [ROUTES.VASTU_ADD_PLAN]: { projectId: string };
  [ROUTES.VASTU_PLOT_SIZE]: { projectId: string };
  [ROUTES.VASTU_PLAN_REVIEW]: { planId: string };
  [ROUTES.VASTU_PLOT_QUESTIONS]: {
    planId: string;
    section: 'shape' | 'land' | 'building';
  };
  [ROUTES.VASTU_PLAN_EDITOR]: { planId: string };
  [ROUTES.VASTU_ANALYSIS]: { analysisId: string };
  [ROUTES.VASTU_MUHURAT]: { activity?: MuhuratActivity } | undefined;
  [ROUTES.VASTU_TRACE_PHOTO]: { planId: string };
  [ROUTES.VASTU_REFERENCE]: undefined;

  [ROUTES.RULES]: undefined;
  [ROUTES.RULE_DETAIL]: { ruleId: string };
  [ROUTES.RULE_EDIT]: { ruleId?: string } | undefined;

  [ROUTES.PRASHNA_HOME]: undefined;
  [ROUTES.PRASHNA_ASK]: { categoryId: string };
  [ROUTES.PRASHNA_ANSWER]: { questionId: string };
  [ROUTES.PRASHNA_DREAMS]: undefined;

  [ROUTES.SAMUDRIK_HOME]: undefined;
  [ROUTES.SAMUDRIK_SCAN]: undefined;
  [ROUTES.SAMUDRIK_REPORT]: { reportId: string };

  [ROUTES.PALM_HOME]: undefined;
  [ROUTES.PALM_SCAN]: undefined;
  [ROUTES.PALM_REPORT]: { reportId: string };

  /** With a profile id: edit that profile (prefilled); without: add a new one. */
  [ROUTES.KUNDALI_FORM]: { profileId?: string } | undefined;
  [ROUTES.KUNDALI]: { profileId: string };
  [ROUTES.KP_CHART]: { profileId: string };
  [ROUTES.KP_RECTIFY]: { profileId: string };
  [ROUTES.KP_HORARY]: undefined;
  [ROUTES.VARSHPHAL]: { profileId: string };
  [ROUTES.ASTRO_CHAT]: { profileId: string; name: string };
  [ROUTES.KUNDLI_MILAN]: undefined;
};

export type RootStackParamList = {
  [ROUTES.SPLASH]: undefined;
  [ROUTES.AUTH]: NavigatorScreenParams<AuthStackParamList>;
  [ROUTES.MAIN]: NavigatorScreenParams<MainStackParamList>;
};

export type AuthScreenProps<T extends keyof AuthStackParamList> =
  NativeStackScreenProps<AuthStackParamList, T>;
export type MainScreenProps<T extends keyof MainStackParamList> =
  NativeStackScreenProps<MainStackParamList, T>;

declare global {
  namespace ReactNavigation {
    // Lets useNavigation() know every route in the main stack.
    interface RootParamList extends MainStackParamList {}
  }
}
