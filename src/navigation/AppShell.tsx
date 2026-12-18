import { useCallback, useState } from 'react';
import { App } from '@capacitor/app';
import { ConfirmDialog } from '../components/common/ConfirmDialog';
import { MovieDetailModal } from '../components/movies/MovieDetailModal';
import { useAuth } from '../context/AuthContext';
import { useSettings } from '../context/ThemeContext';
import { useAndroidBackButton } from '../hooks/useAndroidBackButton';
import { HomePage } from '../pages/HomePage';
import { ProfilePage } from '../pages/ProfilePage';
import type { Movie } from '../types/movie';
import { BottomNav } from './BottomNav';
import type { AppTab } from './BottomNav';

export function AppShell() {
  const { signOut } = useAuth();
  const { settings } = useSettings();
  const [activeTab, setActiveTab] = useState<AppTab>('home');
  const [selectedMovie, setSelectedMovie] = useState<Movie | null>(null);
  const [isLogoutConfirmOpen, setIsLogoutConfirmOpen] = useState(false);
  const [isSigningOut, setIsSigningOut] = useState(false);

  const handleConfirmLogout = useCallback(async () => {
    setIsSigningOut(true);
    try {
      await signOut();
      setIsLogoutConfirmOpen(false);
      setSelectedMovie(null);
      setActiveTab('home');
    } finally {
      setIsSigningOut(false);
    }
  }, [signOut]);

  const handleAndroidBack = useCallback(() => {
    if (isLogoutConfirmOpen) {
      if (!isSigningOut) {
        setIsLogoutConfirmOpen(false);
      }
      return;
    }

    if (selectedMovie) {
      setSelectedMovie(null);
      return;
    }

    if (activeTab !== 'home') {
      setActiveTab('home');
      return;
    }

    void App.exitApp();
  }, [activeTab, isLogoutConfirmOpen, isSigningOut, selectedMovie]);

  useAndroidBackButton(handleAndroidBack);

  return (
    <div className="app-shell">
      <main className="app-content">
        {activeTab === 'home' ? (
          <HomePage onSelectMovie={setSelectedMovie} />
        ) : (
          <ProfilePage onRequestLogout={() => setIsLogoutConfirmOpen(true)} />
        )}
      </main>

      <BottomNav activeTab={activeTab} onSelectTab={setActiveTab} />

      <MovieDetailModal
        movie={selectedMovie}
        highQualityPosters={settings.highQualityPosters}
        onClose={() => setSelectedMovie(null)}
      />

      <ConfirmDialog
        isOpen={isLogoutConfirmOpen}
        title="Log out?"
        message="Are you sure you want to end your current session?"
        confirmLabel="Log Out"
        cancelLabel="Stay Signed In"
        isDanger
        isBusy={isSigningOut}
        onConfirm={() => void handleConfirmLogout()}
        onCancel={() => setIsLogoutConfirmOpen(false)}
      />
    </div>
  );
}
