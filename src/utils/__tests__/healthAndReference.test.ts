import { canSeeServerStatus, serverStatus } from '../health';
import { padasOn, zoneName, zoneRange } from '../vastuReference';

describe('serverStatus', () => {
  const details = { database: { status: 'up' as const } };
  it('reads online, partly down and unreachable', () => {
    expect(
      serverStatus({
        data: { status: 'ok', details },
        isError: false,
        isFetching: false,
      }),
    ).toEqual({ label: 'Online', tone: 'success' });
    expect(
      serverStatus({
        data: { status: 'error', details: { database: { status: 'down' } } },
        isError: false,
        isFetching: false,
      }).label,
    ).toBe('database down');
    expect(serverStatus({ isError: true, isFetching: false }).tone).toBe(
      'danger',
    );
    expect(serverStatus({ isError: false, isFetching: true }).label).toBe(
      'Checking…',
    );
  });
  it('is admin only', () => {
    expect([canSeeServerStatus('expert'), canSeeServerStatus('admin')]).toEqual(
      [false, true],
    );
  });
});

describe('vastu reference', () => {
  it('names zones', () => {
    expect(zoneName('NNE')).toBe('North-north-east');
    expect(zoneRange({ startDeg: 348.75, endDeg: 11.25 })).toBe(
      '348.75° – 11.25°',
    );
  });
  it('orders padas on a wall', () => {
    const p = (index: number) => ({
      code: `E${index}`,
      side: 'E' as const,
      index,
      deity: 'x',
    });
    expect(
      padasOn([p(2), { ...p(1), side: 'N' }, p(1)], 'E').map(x => x.code),
    ).toEqual(['E1', 'E2']);
  });
});
