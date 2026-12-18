import { useEffect, useRef } from 'react';
import { App } from '@capacitor/app';
import { Capacitor } from '@capacitor/core';

/**
 * Registers the Android hardware back-button handler when running natively.
 * Uses a ref so the latest handler runs without re-subscribing on state changes.
 */
export function useAndroidBackButton(onBackPressed: () => void): void {
  const handlerRef = useRef(onBackPressed);
  handlerRef.current = onBackPressed;

  useEffect(() => {
    if (!Capacitor.isNativePlatform()) {
      return;
    }

    const listenerPromise = App.addListener('backButton', () => {
      handlerRef.current();
    });

    return () => {
      listenerPromise.then((handle) => handle.remove()).catch(() => {});
    };
  }, []);
}
