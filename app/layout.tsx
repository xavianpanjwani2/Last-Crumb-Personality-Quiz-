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
  title: 'Which Crumb Are You? | Last Crumb',
  description: 'Every indulgence leaves a clue. Answer six quick questions to reveal your Last Crumb personality.',
  openGraph: { title: 'Which Crumb Are You?', description: 'Every indulgence leaves a clue.' },
};

export const viewport: Viewport = { width: 'device-width', initialScale: 1, themeColor: '#0a0a0a', viewportFit: 'cover' };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
