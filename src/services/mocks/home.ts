import type { HomeFeed } from '../api/modules/home/types';
import type { AppNotification } from '../api/modules/profile/types';
import type { PricingCatalog } from '../api/modules/pricing/types';
import type { ReportSummary } from '../api/modules/reports/types';
import { mockDb } from './auth';
import { daysAgo, paged, route } from './core';

/** Shared list — modules push new reports here when the user creates them. */
export const reportsDb: ReportSummary[] = [
  {
    id: 'rep_v1',
    module: 'vastu',
    title: 'My home — Jaipur',
    subtitle: 'Ground floor · House',
    status: 'ready',
    score: 74,
    targetId: 'ana_demo',
    createdAt: daysAgo(1),
  },
  {
    id: 'rep_p1',
    module: 'prashna',
    title: 'Will I get the new job offer?',
    subtitle: 'Job & career',
    status: 'ready',
    score: null,
    targetId: 'prq_demo',
    createdAt: daysAgo(3, 18),
  },
  {
    id: 'rep_a1',
    module: 'astrology',
    title: 'Janam Kundali — Aarav',
    subtitle: 'Mesha lagna · Revati nakshatra',
    status: 'ready',
    score: null,
    targetId: 'bp_self',
    createdAt: daysAgo(6),
  },
  {
    id: 'rep_h1',
    module: 'hastRekha',
    title: 'Palm reading — right hand',
    subtitle: 'Earth hand',
    status: 'ready',
    score: null,
    targetId: 'palm_demo',
    createdAt: daysAgo(9),
  },
  {
    id: 'rep_s1',
    module: 'samudrik',
    title: 'Face reading',
    subtitle: 'Oval face',
    status: 'ready',
    score: null,
    targetId: 'sam_demo',
    createdAt: daysAgo(12),
  },
];

const notifications: AppNotification[] = [
  {
    id: 'n1',
    kind: 'report_ready',
    title: 'Your Vastu report is ready',
    body: 'My home — Jaipur scored 74. One major defect found with simple remedies.',
    read: false,
    createdAt: daysAgo(1),
  },
  {
    id: 'n2',
    kind: 'offer',
    title: 'Plus: 1 home report free every year',
    body: 'Get every module with Plus for ₹199/month.',
    read: false,
    createdAt: daysAgo(2),
  },
  {
    id: 'n3',
    kind: 'reminder',
    title: 'Ekadashi today',
    body: 'An auspicious day for prayer and new beginnings at home.',
    read: true,
    createdAt: daysAgo(4),
  },
];

const catalog: PricingCatalog = {
  plans: [
    {
      id: 'plus_monthly',
      name: 'Plus Monthly',
      priceInr: 199,
      period: 'month',
      badge: null,
      features: [
        '1 home Vastu report a year, 20% off the rest',
        'Unlimited Prashna (fair use 30 a month)',
        'Full face & palm readings',
        'All kundali reports',
        'No ads',
      ],
    },
    {
      id: 'plus_yearly',
      name: 'Plus Yearly',
      priceInr: 1499,
      period: 'year',
      badge: 'Save 37%',
      features: [
        'Everything in Plus Monthly',
        'Pay once a year',
        'Priority report processing',
      ],
    },
  ],
  reportPrices: [
    { module: 'vastu', label: 'Flat report', priceInr: 499 },
    { module: 'vastu', label: 'House / villa report', priceInr: 999 },
    { module: 'vastu', label: 'Office / shop report', priceInr: 1499 },
    { module: 'prashna', label: 'One question', priceInr: 99 },
    { module: 'samudrik', label: 'Face report', priceInr: 249 },
    { module: 'hastRekha', label: 'Full palm report', priceInr: 299 },
    { module: 'astrology', label: 'Life report', priceInr: 499 },
  ],
  freeTier: [
    { module: 'vastu', text: 'Knowledge pages and a score preview for one plan' },
    { module: 'prashna', text: '1 question a month' },
    { module: 'samudrik', text: 'Face shape and 3 traits' },
    { module: 'hastRekha', text: 'Hand type and a summary of 3 lines' },
    { module: 'astrology', text: 'Kundali charts, panchang and current dasha' },
  ],
};

export const homeRoutes = [
  route('GET', '/home', (): HomeFeed => ({
    greetingName: (mockDb.user.name || 'Aarav Sharma').split(' ')[0],
    dailyTip: {
      title: 'Keep the north-east light',
      body: 'The Ishanya corner is best kept open, clean and free of heavy storage.',
    },
    recentReports: reportsDb.slice(0, 3),
    unreadNotifications: notifications.filter(n => !n.read).length,
  })),
  route('GET', '/reports', ({ query }) =>
    paged(query.module ? reportsDb.filter(r => r.module === query.module) : reportsDb, query),
  ),
  route('GET', '/notifications', () => notifications),
  route('GET', '/billing/catalog', () => catalog),
];
