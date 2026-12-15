import type { CSSProperties, FormEvent } from 'react';

type PasswordRecoveryProps = {
  pageStyle: CSSProperties;
  newPassword: string;
  setNewPassword: (value: string) => void;
  confirmNewPassword: string;
  setConfirmNewPassword: (value: string) => void;
  authLoading: boolean;
  authMessage: string;
  onUpdatePassword: () => void;
};

export default function PasswordRecovery({
  pageStyle,
  newPassword,
  setNewPassword,
  confirmNewPassword,
  setConfirmNewPassword,
  authLoading,
  authMessage,
  onUpdatePassword,
}: PasswordRecoveryProps) {
  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    onUpdatePassword();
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
        <h2>Reset Password</h2>

        <form onSubmit={handleSubmit}>
          <input
            type="password"
            value={newPassword}
            onChange={(event) => setNewPassword(event.target.value)}
            placeholder="New password"
            minLength={8}
            required
          />

          <input
            type="password"
            value={confirmNewPassword}
            onChange={(event) =>
              setConfirmNewPassword(event.target.value)
            }
            placeholder="Confirm new password"
            minLength={8}
            required
          />

          <button type="submit" disabled={authLoading}>
            {authLoading ? 'Please wait...' : 'Update Password'}
          </button>
        </form>

        {authMessage && <p>{authMessage}</p>}
      </section>
    </main>
  );
}

