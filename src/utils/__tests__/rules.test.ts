import {
  canReviewRules,
  draftToRequest,
  EMPTY_RULE_DRAFT,
  parseJsonObject,
} from '../rules';

describe('rules', () => {
  it('builds a request from a valid draft', () => {
    const res = draftToRequest({
      ...EMPTY_RULE_DRAFT,
      code: 'vastu-kitchen-009',
      resultEn: ' Good ',
      page: '12',
      remedyCodes: 'REM-1, ,REM-2',
    });
    expect('request' in res && res.request).toMatchObject({
      code: 'VASTU-KITCHEN-009',
      severity: 3,
      resultEn: 'Good',
      remedyCodes: ['REM-1', 'REM-2'],
      source: { book: 'Saral Vastu Shastra', page: 12 },
    });
  });
  it('reports field errors like the backend DTO', () => {
    const res = draftToRequest({
      ...EMPTY_RULE_DRAFT,
      code: 'KITCHEN',
      condition: '[1]',
      book: '',
      page: '0',
    });
    expect('errors' in res && Object.keys(res.errors).sort()).toEqual([
      'book',
      'code',
      'condition',
      'page',
      'resultEn',
    ]);
  });
  it('parses only JSON objects', () => {
    expect(parseJsonObject('{"a":1}')).toEqual({ value: { a: 1 } });
    expect('error' in parseJsonObject('{a:1}')).toBe(true);
    expect('error' in parseJsonObject('null')).toBe(true);
  });
  it('lets only experts and admins review', () => {
    expect([
      canReviewRules('user'),
      canReviewRules('expert'),
      canReviewRules('admin'),
    ]).toEqual([false, true, true]);
  });
});
