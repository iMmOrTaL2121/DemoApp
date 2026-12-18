import type { AppSettings } from '../types/user';
import { storageService } from './storageService';

const SETTINGS_STORAGE_KEY = 'cinepulse.app.settings';

export const DEFAULT_SETTINGS: AppSettings = {
  theme: 'system',
  defaultFeed: 'trending',
  highQualityPosters: true,
};

export const settingsService = {
  async load(): Promise<AppSettings> {
    const raw = await storageService.getItem(SETTINGS_STORAGE_KEY);
    if (!raw) {
      return DEFAULT_SETTINGS;
    }

    try {
      const parsed = JSON.parse(raw) as Partial<AppSettings>;
      return {
        theme:
          parsed.theme === 'light' || parsed.theme === 'dark' || parsed.theme === 'system'
            ? parsed.theme
            : DEFAULT_SETTINGS.theme,
        defaultFeed:
          parsed.defaultFeed === 'popular' || parsed.defaultFeed === 'trending'
            ? parsed.defaultFeed
            : DEFAULT_SETTINGS.defaultFeed,
        highQualityPosters:
          typeof parsed.highQualityPosters === 'boolean'
            ? parsed.highQualityPosters
            : DEFAULT_SETTINGS.highQualityPosters,
      };
    } catch {
      return DEFAULT_SETTINGS;
    }
  },

  async save(settings: AppSettings): Promise<void> {
    await storageService.setItem(SETTINGS_STORAGE_KEY, JSON.stringify(settings));
  },
};
