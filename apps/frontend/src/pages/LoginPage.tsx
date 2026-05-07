import { useState } from 'react';
import { Button } from '../components/atoms/Button';
import { TextInput } from '../components/atoms/TextInput';
import { ErrorBanner } from '../components/molecules/ErrorBanner';

export interface LoginPageProps {
  loading: boolean;
  error: string;
  onLogin(email: string, password: string): void;
}

export function LoginPage({ loading, error, onLogin }: LoginPageProps): JSX.Element {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');

  const submit = (e: React.FormEvent): void => {
    e.preventDefault();
    if (!email.trim() || !password) return;
    onLogin(email.trim(), password);
  };

  return (
    <main className="cap-app cap-login">
      <header className="cap-header">
        <h1>Sign in</h1>
        <p>Client Acquisition Tool</p>
      </header>
      <form className="cap-form" onSubmit={submit}>
        <TextInput
          label="Email"
          type="email"
          autoComplete="email"
          required
          value={email}
          onChange={(e) => setEmail(e.target.value)}
        />
        <TextInput
          label="Password"
          type="password"
          autoComplete="current-password"
          required
          value={password}
          onChange={(e) => setPassword(e.target.value)}
        />
        <ErrorBanner message={error} />
        <Button type="submit" disabled={loading || !email || !password}>
          {loading ? 'Signing in…' : 'Sign in'}
        </Button>
      </form>
    </main>
  );
}
