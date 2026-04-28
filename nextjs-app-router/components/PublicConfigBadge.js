'use client';

// NEXT_PUBLIC_* vars are baked into the bundle at `npm run build`.
// They are available here at runtime because they were present when keyden run npm run build executed.
export default function PublicConfigBadge() {
  return (
    <ul>
      <li>NEXT_PUBLIC_APP_NAME: {process.env.NEXT_PUBLIC_APP_NAME || '(not set)'}</li>
      <li>NEXT_PUBLIC_API_BASE: {process.env.NEXT_PUBLIC_API_BASE || '(not set)'}</li>
    </ul>
  );
}
