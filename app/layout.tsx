import type { Metadata, Viewport } from 'next';
import '@fontsource/inter-tight/400.css';
import '@fontsource/inter-tight/600.css';
import '@fontsource/inter-tight/800.css';
import '@fontsource/inter-tight/900.css';
import '@fontsource/source-serif-4/400.css';
import '@fontsource/source-serif-4/400-italic.css';
import '@fontsource/ibm-plex-mono/500.css';
import './globals.css';

export const metadata: Metadata = {
  title: 'The Xx Factor | Last Crumb',
  description: 'Discover your Last Crumb match.',
  openGraph: { title: 'The Xx Factor', description: 'Discover your Last Crumb match.' },
};

export const viewport: Viewport = { width: 'device-width', initialScale: 1, themeColor: '#0a0a0a', viewportFit: 'cover' };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
