import { Component, StrictMode, type ErrorInfo, type ReactNode } from 'react';
import { createRoot } from 'react-dom/client';
import '@dama/shared/styles/tokens.css';
import '@dama/shared/styles/base.css';
import { App } from './App';

class ErrorBoundary extends Component<
  { children: ReactNode },
  { error: Error | null }
> {
  state: { error: Error | null } = { error: null };

  static getDerivedStateFromError(error: Error) {
    return { error };
  }

  componentDidCatch(error: Error, info: ErrorInfo) {
    console.error('[담아 렌더 오류]', error, info);
  }

  render() {
    if (this.state.error) {
      return (
        <main style={{ padding: 32, maxWidth: 640, margin: '40px auto', fontFamily: 'sans-serif' }}>
          <h2 style={{ color: '#DC2626', marginBottom: 12 }}>화면을 불러오는 중 오류가 생겼어요</h2>
          <pre
            style={{
              background: '#FEF2F2',
              color: '#991B1B',
              padding: 16,
              borderRadius: 12,
              overflow: 'auto',
              fontSize: 13,
            }}
          >
            {this.state.error.message}
          </pre>
          <button
            type="button"
            onClick={() => window.location.reload()}
            style={{
              marginTop: 16,
              padding: '10px 16px',
              borderRadius: 10,
              border: 0,
              background: '#2563EB',
              color: '#fff',
              fontWeight: 700,
              cursor: 'pointer',
            }}
          >
            새로고침
          </button>
        </main>
      );
    }
    return this.props.children;
  }
}

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <ErrorBoundary>
      <App />
    </ErrorBoundary>
  </StrictMode>,
);
