import type { PalmReport } from '../api/modules/hastRekha/types';
import { daysAgo, MockHttpError, newId, route } from './core';
import { reportsDb } from './home';

const demo = (id: string, createdAt: string): PalmReport => ({
  id,
  status: 'ready',
  createdAt,
  hand: 'right',
  handType: 'Earth hand (square palm, short fingers)',
  summary: 'Practical and dependable, with a clear brain line and a long, unbroken life line.',
  locked: false,
  lines: [
    { name: 'life', title: 'Life Line', observation: 'Long, deep, wide arc around Venus', reading: 'Good vitality and steady energy through life.', strength: 0.9 },
    { name: 'head', title: 'Brain Line', observation: 'Clear, slightly sloping towards Luna', reading: 'Practical thinking balanced with imagination.', strength: 0.8 },
    { name: 'heart', title: 'Heart Line', observation: 'Ends between Jupiter and Saturn mounts', reading: 'Caring, balanced in emotional matters.', strength: 0.7 },
    { name: 'fate', title: 'Fate Line', observation: 'Starts mid-palm, rises to Saturn', reading: 'Career becomes stable after the late twenties.', strength: 0.55 },
    { name: 'sun', title: 'Sun Line', observation: 'Short, faint', reading: 'Recognition comes later through steady work.', strength: 0.3 },
  ],
  mounts: [
    { name: 'Guru', planet: 'Jupiter', prominence: 'prominent', reading: 'Natural leadership and respect from others.' },
    { name: 'Shukra', planet: 'Venus', prominence: 'normal', reading: 'Warmth and love of family.' },
    { name: 'Shani', planet: 'Saturn', prominence: 'flat', reading: 'Prefers company over solitude.' },
  ],
});

const reports: PalmReport[] = [demo('palm_demo', daysAgo(9))];

export const palmRoutes = [
  route('GET', '/palm/reports', () => reports),
  route('GET', '/palm/reports/:id', ({ params }) => {
    const r = reports.find(x => x.id === params.id);
    if (!r) throw new MockHttpError(404, 'Report not found', 'NOT_FOUND');
    return r;
  }),
  route('POST', '/palm/scans', () => {
    const r = demo(newId('palm'), new Date().toISOString());
    reports.unshift(r);
    reportsDb.unshift({ id: newId('rep'), module: 'hastRekha', title: 'Palm reading — right hand', subtitle: 'Earth hand', status: 'ready', score: null, targetId: r.id, createdAt: r.createdAt });
    return r;
  }),
];
