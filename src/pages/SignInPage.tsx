import { useState } from 'react';
import type { FormEvent } from 'react';
import { Film, LogIn } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

export function SignInPage() {
  const { signInDemo, isLoading } = useAuth();
  const [name, setName] = useState('Alex Morgan');
  const [email, setEmail] = useState('alex.morgan@cinepulse.demo');
  const [error, setError] = useState<string | null>(null);

  const handleCustomSubmit = async (event: FormEvent) => {
    event.preventDefault();
    const trimmedName = name.trim();
    const trimmedEmail = email.trim();

    if (!trimmedName) {
      setError('Please enter a display name.');
      return;
    }
    if (!trimmedEmail || !trimmedEmail.includes('@')) {
      setError('Please enter a valid email address.');
      return;
    }

    setError(null);
    await signInDemo({ name: trimmedName, email: trimmedEmail });
  };

  return (
    <main className="auth-screen">
      <section className="auth-card" aria-label="Sign in">
        <div className="auth-logo">
          <Film size={26} />
        </div>

        <h1 className="auth-title">Welcome to CinePulse</h1>
        <p className="auth-subtitle">
          Sign in with a demo profile to browse trending movies and customize your preferences.
        </p>

        <form onSubmit={handleCustomSubmit} noValidate>
          <div className="form-field">
            <label htmlFor="demo-name" className="form-label">
              Display Name
            </label>
            <input
              id="demo-name"
              type="text"
              className="form-input"
              value={name}
              onChange={(event) => setName(event.target.value)}
              placeholder="Your name"
              autoComplete="name"
            />
          </div>

          <div className="form-field">
            <label htmlFor="demo-email" className="form-label">
              Email Address
            </label>
            <input
              id="demo-email"
              type="email"
              className="form-input"
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              placeholder="you@example.com"
              autoComplete="email"
            />
          </div>

          {error && (
            <p className="form-error" role="alert">
              {error}
            </p>
          )}

          <button
            type="submit"
            className="btn btn-primary btn-full"
            disabled={isLoading}
          >
            <LogIn size={18} />
            {isLoading ? 'Signing in...' : 'Start Demo Session'}
          </button>
        </form>

        <div className="auth-divider">or</div>

        <button
          type="button"
          className="btn btn-secondary btn-full"
          disabled={isLoading}
          onClick={() => {
            setError(null);
            void signInDemo();
          }}
        >
          Continue as Default Demo User
        </button>
      </section>
    </main>
  );
}
