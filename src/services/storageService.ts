import { Preferences } from '@capacitor/preferences';

export const storageService = {
  async getItem(key: string): Promise<string | null> {
    try {
      const { value } = await Preferences.get({ key });
      return value;
    } catch {
      return window.localStorage.getItem(key);
    }
  },

  async setItem(key: string, value: string): Promise<void> {
    try {
      await Preferences.set({ key, value });
    } catch {
      window.localStorage.setItem(key, value);
    }
  },

  async removeItem(key: string): Promise<void> {
    try {
      await Preferences.remove({ key });
    } catch {
      window.localStorage.removeItem(key);
    }
  },
};
