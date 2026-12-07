export type UserRole = 'user' | 'expert' | 'admin';
export type PlanTier = 'free' | 'plus';

export interface User {
  id: string;
  name: string;
  phone: string;
  email: string | null;
  language: 'en' | 'hi';
  role: UserRole;
  plan: PlanTier;
  createdAt: string;
}

export interface SendOtpRequest {
  /** E.164 without "+", e.g. 919876543210 */
  phone: string;
}

export interface SendOtpResponse {
  requestId: string;
  expiresInSeconds: number;
}

export interface VerifyOtpRequest {
  requestId: string;
  code: string;
}

export interface AuthSession {
  accessToken: string;
  user: User;
  /** True on first login — the app then asks for name and language. */
  isNewUser: boolean;
}

export interface RegisterRequest {
  name: string;
  language: 'en' | 'hi';
  email?: string;
}
