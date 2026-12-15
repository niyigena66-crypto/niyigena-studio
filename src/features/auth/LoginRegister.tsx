
import type { CSSProperties, FormEvent } from 'react';

type LoginRegisterProps = {
  pageStyle: CSSProperties;
  authMode: 'login' | 'register';
  authEmail: string;
  setAuthEmail: (value: string) => void;
  authPassword: string;
  setAuthPassword: (value: string) => void;
  authLoading: boolean;
  authMessage: string;
  onLogin: () => void;
  onRegister: () => void;
  onForgotPassword: () => void;
  onToggleAuthMode: () => void;
};

export default function LoginRegister({
  pageStyle,
  authMode,
  authEmail,
  setAuthEmail,
  authPassword,
  setAuthPassword,
  authLoading,
  authMessage,
  onLogin,
  onRegister,
  onForgotPassword,
  onToggleAuthMode,
}: LoginRegisterProps) {
  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    if (authMode === 'login') {
      onLogin();
    } else {
      onRegister();
    }
  };

  return (
    <main style={pageStyle}>
      <section
        style={{
          maxWidth: '420px',
          margin: '50px auto',
          padding: '24px',
          background: '#171e29',
          border: '1px solid #303b4b',
          borderRadius: '14px',
          color: '#ffffff',
        }}
      >
        <h1>NIYIGENA STUDIO</h1>

        <h2>
          {authMode === 'login' ? 'Sign In' : 'Create Account'}
        </h2>

        <form onSubmit={handleSubmit}>
          <input
            type="email"
            value={authEmail}
            onChange={(event) => setAuthEmail(event.target.value)}
            placeholder="Email"
            required
          />

          <input
            type="password"
            value={authPassword}
            onChange={(event) => setAuthPassword(event.target.value)}
            placeholder="Password"
            minLength={6}
            required
          />

          <button type="submit" disabled={authLoading}>
            {authLoading
              ? 'Please wait...'
              : authMode === 'login'
                ? 'Sign In'
                : 'Create Account'}
          </button>
        </form>

        {authMode === 'login' && (
          <button
            type="button"
            onClick={onForgotPassword}
            disabled={authLoading}
          >
            Forgot Password?
          </button>
        )}

        {authMessage && <p>{authMessage}</p>}

        <button
          type="button"
          onClick={onToggleAuthMode}
        >
          {authMode === 'login'
            ? 'Create an account'
            : 'Already have an account? Sign in'}
        </button>
      </section>
    </main>
  );
}
