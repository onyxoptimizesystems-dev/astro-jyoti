import {
  formatBytes,
  planContentType,
  planFileProblem,
  safeFileName,
} from '../planFile';

const file = (
  name: string,
  type: string | null = null,
  size: number | null = 1000,
) => ({ uri: 'file:///x', name, type, size });

describe('planFile', () => {
  it('uses the reported type when the backend accepts it', () => {
    expect(planContentType('pdf', file('a.pdf', 'application/pdf'))).toBe(
      'application/pdf',
    );
  });
  it('falls back to the extension for DXF with no or odd type', () => {
    expect(planContentType('dxf', file('plan.DXF', null))).toBe(
      'application/dxf',
    );
    expect(planContentType('dxf', file('plan.dxf', 'com.autodesk.dxf'))).toBe(
      'application/dxf',
    );
  });
  it('refuses HEIC photos and wrong extensions', () => {
    expect(planFileProblem('image', file('IMG_1.heic', 'image/heic'))).toMatch(
      /isn't a IMAGE file/,
    );
    expect(planFileProblem('pdf', file('plan.dxf'))).toMatch(/\.pdf/);
    expect(planFileProblem('image', file('p.png', 'image/png'))).toBeNull();
  });
  it('refuses empty files', () => {
    expect(planFileProblem('pdf', file('a.pdf', 'application/pdf', 0))).toMatch(
      /empty/,
    );
  });
  it('strips path separators', () => {
    expect(safeFileName('a/b\\c.pdf')).toBe('a_b_c.pdf');
  });
  it('formats sizes', () => {
    expect(formatBytes(2048)).toBe('2 KB');
    expect(formatBytes(1572864)).toBe('1.5 MB');
    expect(formatBytes(null)).toBe('');
  });
});
