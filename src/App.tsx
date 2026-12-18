import { LoadingState } from './components/common/LoadingState';
import { AuthProvider, useAuth } from './context/AuthContext';
import { SettingsProvider, useSettings } from './context/ThemeContext';
import { AppShell } from './navigation/AppShell';
import { SignInPage } from './pages/SignInPage';

function RootNavigator() {
  const { user, isLoading: isAuthLoading } = useAuth();
  const { isReady: isSettingsReady } = useSettings();

  if (isAuthLoading || !isSettingsReady) {
    return (
      <main className="auth-screen">
        <div style={{ width: '100%', maxWidth: '360px' }}>
          <LoadingState variant="centered" message="Restoring session..." />
        </div>
      </main>
    );
  }

  return user ? <AppShell /> : <SignInPage />;
}

export function App() {
  return (
    <SettingsProvider>
      <AuthProvider>
        <RootNavigator />
      </AuthProvider>
    </SettingsProvider>
  );
}

export default App;
