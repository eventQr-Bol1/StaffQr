import React, { Component, StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import './index.css';
import App from './App.jsx';

function showFatalError(title, detail) {
  const root = document.getElementById('root') || document.body;
  root.innerHTML = `<pre style="color:#fff;background:#111;padding:16px;margin:0;white-space:pre-wrap;font-family:monospace">${title}\n\n${detail}</pre>`;
}

window.addEventListener('error', (e) => {
  showFatalError('WINDOW ERROR', `${e.message || e}\n${e.filename || ''}:${e.lineno || ''}:${e.colno || ''}`);
});

window.addEventListener('unhandledrejection', (e) => {
  const reason = e.reason;
  showFatalError('UNHANDLED PROMISE', reason?.stack || reason?.message || String(reason));
});

class ErrorBoundary extends Component {
  constructor(props) {
    super(props);
    this.state = { error: null, info: null };
  }
  static getDerivedStateFromError(error) {
    return { error };
  }
  componentDidCatch(error, info) {
    this.setState({ error, info });
  }
  render() {
    if (this.state.error) {
      return (
        <pre style={{ color: '#fff', background: '#111', padding: 16, margin: 0, whiteSpace: 'pre-wrap', fontFamily: 'monospace' }}>
          {`REACT ERROR: ${this.state.error.message || this.state.error}\n\n${this.state.error.stack || ''}\n\n${this.state.info?.componentStack || ''}`}
        </pre>
      );
    }
    return this.props.children;
  }
}

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <ErrorBoundary>
      <App />
    </ErrorBoundary>
  </StrictMode>,
);
