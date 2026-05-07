import { useState } from 'react';
import { ErrorBoundary } from './components/ErrorBoundary';
import { LoadingDots } from './components/molecules/LoadingDots';
import { Button } from './components/atoms/Button';
import { LoginPage } from './pages/LoginPage';
import { GeneratePage } from './pages/GeneratePage';
import { HistoryPage } from './pages/HistoryPage';
import { useAuth } from './hooks/useAuth';

type View = 'generate' | 'history';

export function App(): JSX.Element {
  const auth = useAuth();
  const [view, setView] = useState<View>('generate');
  const [historyKey, setHistoryKey] = useState(0);

  if (auth.loading && !auth.user) {
    return (
      <main className="cap-app">
        <LoadingDots />
      </main>
    );
  }

  if (!auth.user) {
    return (
      <ErrorBoundary>
        <LoginPage loading={auth.loading} error={auth.error} onLogin={(e, p) => void auth.login(e, p)} />
      </ErrorBoundary>
    );
  }

  return (
    <ErrorBoundary>
      <main className="cap-app">
        <h2 className="cap-sr-only">Client Acquisition Tool — proposal, DM, follow-up, audit pitch generator and history</h2>
        <header className="cap-header cap-header--row">
          <div>
            <h1>Client Acquisition Tool</h1>
            <p>Signed in as {auth.user.email}</p>
          </div>
          <Button variant="ghost" onClick={() => void auth.logout()}>
            Sign out
          </Button>
        </header>
        <nav className="cap-tabs" role="tablist" aria-label="Views">
          <button
            type="button"
            role="tab"
            aria-selected={view === 'generate'}
            className={`cap-tab ${view === 'generate' ? 'cap-tab--active' : ''}`.trim()}
            onClick={() => setView('generate')}
          >
            Generate
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={view === 'history'}
            className={`cap-tab ${view === 'history' ? 'cap-tab--active' : ''}`.trim()}
            onClick={() => {
              setView('history');
              setHistoryKey((k) => k + 1);
            }}
          >
            History
          </button>
        </nav>
        {view === 'generate' ? (
          <GeneratePage onGenerated={() => setHistoryKey((k) => k + 1)} />
        ) : (
          <HistoryPage key={historyKey} />
        )}
      </main>
    </ErrorBoundary>
  );
}
