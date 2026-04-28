export const metadata = {
  title: process.env.NEXT_PUBLIC_APP_NAME || 'Keyden Next.js Example',
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
