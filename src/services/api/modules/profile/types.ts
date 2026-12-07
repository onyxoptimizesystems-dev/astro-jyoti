export interface UpdateProfileRequest {
  name?: string;
  email?: string | null;
  language?: 'en' | 'hi';
}

export type NotificationKind = 'report_ready' | 'offer' | 'reminder' | 'system';

export interface AppNotification {
  id: string;
  kind: NotificationKind;
  title: string;
  body: string;
  read: boolean;
  createdAt: string;
}
