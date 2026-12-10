import {
  Compass,
  Hand,
  LucideIcon,
  MessageCircleQuestion,
  ScanFace,
  Sparkles,
} from 'lucide-react-native';
import { ROUTES } from '@/navigation/routes';
import { ModuleKey } from './theme';

export interface AppModule {
  key: ModuleKey;
  title: string;
  titleHi: string;
  tagline: string;
  icon: LucideIcon;
  route:
    | typeof ROUTES.VASTU_HOME
    | typeof ROUTES.PRASHNA_HOME
    | typeof ROUTES.SAMUDRIK_HOME
    | typeof ROUTES.PALM_HOME
    | typeof ROUTES.KUNDALI_FORM;
}

/** The five modules from the build plan — the single source for cards, tabs and headers. */
export const APP_MODULES: readonly AppModule[] = [
  {
    key: 'vastu',
    title: 'Vastu Shastra',
    titleHi: 'वास्तु शास्त्र',
    tagline: 'Analyse your home plan',
    icon: Compass,
    route: ROUTES.VASTU_HOME,
  },
  {
    key: 'astrology',
    title: 'Janam Kundali',
    titleHi: 'जन्म कुंडली',
    tagline: 'Charts, dasha & predictions',
    icon: Sparkles,
    route: ROUTES.KUNDALI_FORM,
  },
  {
    key: 'prashna',
    title: 'Prashna',
    titleHi: 'प्रश्न शास्त्र',
    tagline: 'Ask one question, get an answer',
    icon: MessageCircleQuestion,
    route: ROUTES.PRASHNA_HOME,
  },
  {
    key: 'hastRekha',
    title: 'Hast Rekha',
    titleHi: 'हस्त रेखा',
    tagline: 'Read the lines of your palm',
    icon: Hand,
    route: ROUTES.PALM_HOME,
  },
  {
    key: 'samudrik',
    title: 'Samudrik',
    titleHi: 'सामुद्रिक शास्त्र',
    tagline: 'Face & body reading',
    icon: ScanFace,
    route: ROUTES.SAMUDRIK_HOME,
  },
];

export const getModule = (key: ModuleKey): AppModule =>
  APP_MODULES.find(m => m.key === key) ?? APP_MODULES[0];

export const DISCLAIMER =
  'For guidance and spiritual purposes only. Readings are traditional interpretations, not ' +
  'scientific, medical, legal or financial advice.';

export const DISCLAIMER_HI =
  'केवल मार्गदर्शन और आध्यात्मिक उद्देश्य के लिए। ये पारंपरिक व्याख्याएँ हैं, ' +
  'वैज्ञानिक, चिकित्सा, कानूनी या वित्तीय सलाह नहीं।';
