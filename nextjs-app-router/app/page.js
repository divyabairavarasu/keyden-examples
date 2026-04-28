import PublicConfigBadge from '../components/PublicConfigBadge';

// Server Component — reads server-only env vars directly
export default function Page() {
  const dbConfigured = !!process.env.DATABASE_URL;
  const openaiConfigured = !!process.env.OPENAI_API_KEY;

  return (
    <main style={{ fontFamily: 'monospace', padding: '2rem' }}>
      <h1>Keyden + Next.js Example</h1>

      <h2>Server-side secrets (never sent to browser)</h2>
      <ul>
        <li>DATABASE_URL: {dbConfigured ? '✅ set' : '❌ not set'}</li>
        <li>OPENAI_API_KEY: {openaiConfigured ? '✅ set' : '❌ not set'}</li>
      </ul>

      <h2>Public config (baked in at build time)</h2>
      <PublicConfigBadge />

      <p style={{ marginTop: '2rem', color: '#666', fontSize: '0.875rem' }}>
        Run with: <code>keyden run npm run dev</code>
      </p>
    </main>
  );
}
