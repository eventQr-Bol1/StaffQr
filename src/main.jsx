window.addEventListener('error', (e) => {
  document.body.innerHTML = `<pre style="color:#fff;background:#111;padding:16px;white-space:pre-wrap">ERROR: ${e.message}\n${e.filename || ''}:${e.lineno || ''}</pre>`;
});
window.addEventListener('unhandledrejection', (e) => {
  const msg = e.reason?.message || e.reason || 'Promise rejected';
  document.body.innerHTML = `<pre style="color:#fff;background:#111;padding:16px;white-space:pre-wrap">PROMISE: ${msg}</pre>`;
});

import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import './index.css';
import App from './App.jsx';

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <App />
  </StrictMode>,
);
