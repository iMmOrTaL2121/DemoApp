import type { MovieFeedType } from './movie';

export type ThemePreference = 'system' | 'light' | 'dark';

export interface UserProfile {
  id: string;
  name: string;
  email: string;
  avatarUrl: string;
  authMode: 'demo' | 'production';
}

export interface AppSettings {
  theme: ThemePreference;
  defaultFeed: MovieFeedType;
  highQualityPosters: boolean;
}
