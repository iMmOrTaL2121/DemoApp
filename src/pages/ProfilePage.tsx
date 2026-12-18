import { useEffect, useState } from 'react';
import { App } from '@capacitor/app';
import { Capacitor } from '@capacitor/core';
import { LogOut } from 'lucide-react';
import { ProfileHeader } from '../components/profile/ProfileHeader';
import { SettingsSection } from '../components/profile/SettingsSection';
import { useAuth } from '../context/AuthContext';

interface ProfilePageProps {
  onRequestLogout: () => void;
}

export function ProfilePage({ onRequestLogout }: ProfilePageProps) {
  const { user } = useAuth();
  const [appVersion, setAppVersion] = useState('1.0.0');

  const rawPlatform = Capacitor.getPlatform();
  const platformName =
    rawPlatform === 'android' ? 'Android' : rawPlatform === 'ios' ? 'iOS' : 'Web Preview';

  useEffect(() => {
    if (!Capacitor.isNativePlatform()) {
      return;
    }

    App.getInfo()
      .then((info) => {
        if (info.version) {
          setAppVersion(info.version);
        }
      })
      .catch(() => {});
  }, []);

  if (!user) {
    return null;
  }

  return (
    <section aria-label="User profile and settings">
      <header className="page-header">
        <div>
          <h1 className="page-title">Profile</h1>
          <p className="page-subtitle">Account, preferences & app info</p>
        </div>
      </header>

      <ProfileHeader user={user} />

      <SettingsSection appVersion={appVersion} platformName={platformName} />

      <button
        type="button"
        className="btn btn-danger-soft btn-full"
        onClick={onRequestLogout}
      >
        <LogOut size={18} />
        Log Out
      </button>
    </section>
  );
}
