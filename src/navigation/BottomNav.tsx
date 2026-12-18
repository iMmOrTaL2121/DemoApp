import { Home, User } from 'lucide-react';

export type AppTab = 'home' | 'profile';

interface BottomNavProps {
  activeTab: AppTab;
  onSelectTab: (tab: AppTab) => void;
}

export function BottomNav({ activeTab, onSelectTab }: BottomNavProps) {
  return (
    <nav className="bottom-nav" aria-label="Primary navigation">
      <div className="bottom-nav-inner">
        <button
          type="button"
          className={`nav-tab ${activeTab === 'home' ? 'active' : ''}`}
          onClick={() => onSelectTab('home')}
          aria-current={activeTab === 'home' ? 'page' : undefined}
        >
          {activeTab === 'home' && <span className="nav-tab-indicator" aria-hidden="true" />}
          <Home size={20} strokeWidth={activeTab === 'home' ? 2.4 : 2} />
          <span>Home</span>
        </button>

        <button
          type="button"
          className={`nav-tab ${activeTab === 'profile' ? 'active' : ''}`}
          onClick={() => onSelectTab('profile')}
          aria-current={activeTab === 'profile' ? 'page' : undefined}
        >
          {activeTab === 'profile' && <span className="nav-tab-indicator" aria-hidden="true" />}
          <User size={20} strokeWidth={activeTab === 'profile' ? 2.4 : 2} />
          <span>Profile</span>
        </button>
      </div>
    </nav>
  );
}
