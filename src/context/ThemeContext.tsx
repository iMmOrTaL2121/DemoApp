import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import type { ReactNode } from 'react';
import { Capacitor } from '@capacitor/core';
import { App } from '@capacitor/app';
import { StatusBar, Style } from '@capacitor/status-bar';
import { DEFAULT_SETTINGS, settingsService } from '../services/settingsService';
import type { AppSettings, ThemePreference } from '../types/user';
import type { MovieFeedType } from '../types/movie';

interface SettingsContextValue {
  settings: AppSettings;
  resolvedTheme: 'light' | 'dark';
  isReady: boolean;
  setTheme: (theme: ThemePreference) => void;
  setDefaultFeed: (feed: MovieFeedType) => void;
  setHighQualityPosters: (enabled: boolean) => void;
}

const SettingsContext = createContext<SettingsContextValue | null>(null);

function getSystemTheme(): 'light' | 'dark' {
  if (typeof window !== 'undefined' && window.matchMedia) {
    return window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
  }
  return 'light';
}

export function SettingsProvider({ children }: { children: ReactNode }) {
  const [settings, setSettings] = useState<AppSettings>(DEFAULT_SETTINGS);
  const [systemTheme, setSystemTheme] = useState<'light' | 'dark'>(getSystemTheme);
  const [isReady, setIsReady] = useState(false);

  useEffect(() => {
    let active = true;
    settingsService.load().then((loaded) => {
      if (active) {
        setSettings(loaded);
        setIsReady(true);
      }
    });
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    if (!window.matchMedia) {
      return;
    }
    const media = window.matchMedia('(prefers-color-scheme: dark)');
    const onChange = (event: MediaQueryListEvent) => {
      setSystemTheme(event.matches ? 'dark' : 'light');
    };
    media.addEventListener('change', onChange);
    return () => media.removeEventListener('change', onChange);
  }, []);

  const resolvedTheme: 'light' | 'dark' =
    settings.theme === 'system' ? systemTheme : settings.theme;

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', resolvedTheme);
    const metaTheme = document.querySelector('meta[name="theme-color"]');
    if (metaTheme) {
      metaTheme.setAttribute('content', resolvedTheme === 'dark' ? '#0b1120' : '#f5f7fb');
    }

    const applyNativeBars = () => {
      if (!Capacitor.isNativePlatform()) {
        return;
      }
      StatusBar.setOverlaysWebView({ overlay: true }).catch(() => {});
      StatusBar.setStyle({
        style: resolvedTheme === 'dark' ? Style.Dark : Style.Light,
      }).catch(() => {});
    };

    applyNativeBars();

    if (!Capacitor.isNativePlatform()) {
      return;
    }

    const listenerPromise = App.addListener('appStateChange', ({ isActive }) => {
      if (isActive) {
        setSystemTheme(getSystemTheme());
        applyNativeBars();
      }
    });

    return () => {
      listenerPromise.then((handle) => handle.remove()).catch(() => {});
    };
  }, [resolvedTheme]);

  const updateSettings = useCallback((updater: (prev: AppSettings) => AppSettings) => {
    setSettings((prev) => {
      const next = updater(prev);
      void settingsService.save(next);
      return next;
    });
  }, []);

  const setTheme = useCallback(
    (theme: ThemePreference) => updateSettings((prev) => ({ ...prev, theme })),
    [updateSettings],
  );

  const setDefaultFeed = useCallback(
    (defaultFeed: MovieFeedType) => updateSettings((prev) => ({ ...prev, defaultFeed })),
    [updateSettings],
  );

  const setHighQualityPosters = useCallback(
    (highQualityPosters: boolean) =>
      updateSettings((prev) => ({ ...prev, highQualityPosters })),
    [updateSettings],
  );

  const value = useMemo<SettingsContextValue>(
    () => ({
      settings,
      resolvedTheme,
      isReady,
      setTheme,
      setDefaultFeed,
      setHighQualityPosters,
    }),
    [settings, resolvedTheme, isReady, setTheme, setDefaultFeed, setHighQualityPosters],
  );

  return <SettingsContext.Provider value={value}>{children}</SettingsContext.Provider>;
}

export function useSettings(): SettingsContextValue {
  const ctx = useContext(SettingsContext);
  if (!ctx) {
    throw new Error('useSettings must be used inside SettingsProvider');
  }
  return ctx;
}
