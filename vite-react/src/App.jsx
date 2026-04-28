export default function App() {
  // VITE_* vars are exposed to the browser bundle via import.meta.env
  const appTitle = import.meta.env.VITE_APP_TITLE || '(not set)';
  const apiBase = import.meta.env.VITE_API_BASE || '(not set)';

  return (
    <main style={{ fontFamily: 'monospace', padding: '2rem' }}>
      <h1>Keyden + Vite Example</h1>

      <h2>Client-side vars (VITE_* prefix — in browser bundle)</h2>
      <ul>
        <li>VITE_APP_TITLE: {appTitle}</li>
        <li>VITE_API_BASE: {apiBase}</li>
      </ul>

      <h2>Server-side var (no prefix — NOT in browser bundle)</h2>
      <p>
        API_KEY is server-side only. It is present in <code>process.env</code> during
        the Vite dev server / build process, but NOT accessible here in the browser.
        See <code>vite.config.js</code> for how it is used server-side.
      </p>

      <p style={{ marginTop: '2rem', color: '#666', fontSize: '0.875rem' }}>
        Run with: <code>keyden run npm run dev</code>
      </p>
    </main>
  );
}
