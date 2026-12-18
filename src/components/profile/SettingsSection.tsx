import { Film, Image, Info, Moon, Smartphone } from 'lucide-react';
import type { MovieFeedType } from '../../types/movie';
import type { ThemePreference } from '../../types/user';
import { useSettings } from '../../context/ThemeContext';

interface SettingsSectionProps {
  appVersion: string;
  platformName: string;
}

const THEME_OPTIONS: { value: ThemePreference; label: string }[] = [
  { value: 'system', label: 'System' },
  { value: 'light', label: 'Light' },
  { value: 'dark', label: 'Dark' },
];

const FEED_OPTIONS: { value: MovieFeedType; label: string }[] = [
  { value: 'trending', label: 'Trending' },
  { value: 'popular', label: 'Popular' },
];

export function SettingsSection({ appVersion, platformName }: SettingsSectionProps) {
  const { settings, setTheme, setDefaultFeed, setHighQualityPosters } = useSettings();

  return (
    <>
      <div className="settings-group">
        <h3 className="settings-group-title">Preferences</h3>
        <div className="settings-card">
          <div className="setting-row">
            <div className="setting-row-left">
              <div className="setting-icon">
                <Moon size={18} />
              </div>
              <div>
                <div className="setting-label">Theme</div>
                <div className="setting-desc">Appearance across the app</div>
              </div>
            </div>
            <div className="theme-pills" role="group" aria-label="Theme preference">
              {THEME_OPTIONS.map((option) => (
                <button
                  key={option.value}
                  type="button"
                  className={`theme-pill-btn ${settings.theme === option.value ? 'active' : ''}`}
                  onClick={() => setTheme(option.value)}
                  aria-pressed={settings.theme === option.value}
                >
                  {option.label}
                </button>
              ))}
            </div>
          </div>

          <div className="setting-row">
            <div className="setting-row-left">
              <div className="setting-icon">
                <Film size={18} />
              </div>
              <div>
                <div className="setting-label">Default Feed</div>
                <div className="setting-desc">Initial movie list on Home</div>
              </div>
            </div>
            <div className="theme-pills" role="group" aria-label="Default home feed">
              {FEED_OPTIONS.map((option) => (
                <button
                  key={option.value}
                  type="button"
                  className={`theme-pill-btn ${
                    settings.defaultFeed === option.value ? 'active' : ''
                  }`}
                  onClick={() => setDefaultFeed(option.value)}
                  aria-pressed={settings.defaultFeed === option.value}
                >
                  {option.label}
                </button>
              ))}
            </div>
          </div>

          <div className="setting-row">
            <div className="setting-row-left">
              <div className="setting-icon">
                <Image size={18} />
              </div>
              <div>
                <div className="setting-label">HD Posters</div>
                <div className="setting-desc">Higher-resolution movie artwork</div>
              </div>
            </div>
            <button
              type="button"
              role="switch"
              aria-checked={settings.highQualityPosters}
              aria-label="Toggle high quality posters"
              className={`toggle-switch ${settings.highQualityPosters ? 'on' : ''}`}
              onClick={() => setHighQualityPosters(!settings.highQualityPosters)}
            >
              <span className="toggle-knob" />
            </button>
          </div>
        </div>
      </div>

      <div className="settings-group">
        <h3 className="settings-group-title">App Information</h3>
        <div className="settings-card">
          <div className="setting-row">
            <div className="setting-row-left">
              <div className="setting-icon">
                <Info size={18} />
              </div>
              <div>
                <div className="setting-label">CinePulse</div>
                <div className="setting-desc">Movie discovery mobile app</div>
              </div>
            </div>
            <span className="setting-value">v{appVersion}</span>
          </div>

          <div className="setting-row">
            <div className="setting-row-left">
              <div className="setting-icon">
                <Smartphone size={18} />
              </div>
              <div>
                <div className="setting-label">Runtime Platform</div>
                <div className="setting-desc">Capacitor environment</div>
              </div>
            </div>
            <span className="setting-value">{platformName}</span>
          </div>
        </div>
      </div>
    </>
  );
}
