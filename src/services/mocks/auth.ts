import type { User } from '../api/modules/auth/types';
import { daysAgo, MockHttpError, newId, route } from './core';

/** Demo account. Any 6-digit code works except 000000 (shows the error state). */
export const mockDb = {
  registered: false,
  user: {
    id: 'usr_demo',
    name: '',
    phone: '919800000000',
    email: null,
    language: 'en',
    // Admin, so the admin tools in Profile (rule library, server status) can be tried in demo mode.
    role: 'admin',
    plan: 'free',
    createdAt: daysAgo(30),
  } as User,
};

export const authRoutes = [
  route('POST', '/auth/otp/send', ({ body }) => {
    if (!/^91\d{10}$/.test(body?.phone ?? '')) throw new MockHttpError(400, 'Enter a valid 10-digit mobile number');
    mockDb.user.phone = body.phone;
    return { requestId: newId('otp'), expiresInSeconds: 300 };
  }),

  route('POST', '/auth/otp/verify', ({ body }) => {
    if (!/^\d{6}$/.test(body?.code ?? '')) throw new MockHttpError(400, 'Enter the 6-digit code');
    if (body.code === '000000') throw new MockHttpError(401, 'That code is incorrect. Try again.', 'UNAUTHORIZED');
    return { accessToken: `mock.${newId('jwt')}`, user: mockDb.user, isNewUser: !mockDb.registered };
  }),

  route('POST', '/auth/register', ({ body }) => {
    mockDb.user = { ...mockDb.user, name: body.name, language: body.language, email: body.email ?? null };
    mockDb.registered = true;
    return mockDb.user;
  }),

  route('GET', '/auth/me', () => ({ ...mockDb.user, name: mockDb.user.name || 'Aarav Sharma' })),

  route('POST', '/auth/logout', () => null),

  route('PATCH', '/users/me', ({ body }) => {
    mockDb.user = { ...mockDb.user, ...body };
    return mockDb.user;
  }),
];
