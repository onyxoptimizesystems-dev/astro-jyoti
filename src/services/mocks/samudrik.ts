import type { SamudrikReport } from '../api/modules/samudrik/types';
import { daysAgo, MockHttpError, newId, route } from './core';
import { reportsDb } from './home';

const demo = (id: string, createdAt: string): SamudrikReport => ({
  id,
  status: 'ready',
  createdAt,
  faceShape: 'Oval',
  summary:
    'A balanced oval face with a broad forehead suggests a thoughtful, diplomatic nature with good planning ability.',
  locked: false,
  readings: [
    { feature: 'Forehead', observation: 'Broad and high', reading: 'Strong intellect and long-term thinking.', confidence: 'high' },
    { feature: 'Eyes', observation: 'Wide-set, almond shaped', reading: 'Open-minded and patient with others.', confidence: 'high' },
    { feature: 'Eyebrows', observation: 'Thick, gently arched', reading: 'Determined, with a warm temperament.', confidence: 'medium' },
    { feature: 'Nose', observation: 'Straight, medium length', reading: 'Practical decisions and steady finances.', confidence: 'medium' },
    { feature: 'Lips', observation: 'Full lower lip', reading: 'Expressive and generous in relationships.', confidence: 'medium' },
    { feature: 'Chin', observation: 'Rounded, slightly prominent', reading: 'Persistence in later life.', confidence: 'low' },
  ],
});

const reports: SamudrikReport[] = [demo('sam_demo', daysAgo(12))];

export const samudrikRoutes = [
  route('GET', '/samudrik/reports', () => reports),
  route('GET', '/samudrik/reports/:id', ({ params }) => {
    const r = reports.find(x => x.id === params.id);
    if (!r) throw new MockHttpError(404, 'Report not found', 'NOT_FOUND');
    return r;
  }),
  route('POST', '/samudrik/scans', () => {
    const r = demo(newId('sam'), new Date().toISOString());
    reports.unshift(r);
    reportsDb.unshift({ id: newId('rep'), module: 'samudrik', title: 'Face reading', subtitle: 'Oval face', status: 'ready', score: null, targetId: r.id, createdAt: r.createdAt });
    return r;
  }),
];
