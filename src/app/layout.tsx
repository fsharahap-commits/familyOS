import type { Metadata, Viewport } from 'next';
import '@fontsource-variable/plus-jakarta-sans';
import { FamilyProvider } from '@/lib/family';
import './globals.css';

export const metadata: Metadata = {
  title: 'Family OS',
  description: 'Asisten rumah tangga untuk seluruh keluarga — budget, reminder, kalender, dan tantangan bersama.',
  manifest: '/manifest.webmanifest',
  appleWebApp: { capable: true, title: 'Family OS', statusBarStyle: 'default' },
  icons: { icon: '/icons/icon-192.png', apple: '/icons/apple-touch-icon.png' }
};

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  viewportFit: 'cover',
  themeColor: [{ media: '(prefers-color-scheme: light)', color: '#F6F5F1' }, { media: '(prefers-color-scheme: dark)', color: '#0D1311' }]
};

// Pasang tema sebelum render agar tidak berkedip
const themeScript = `try{var t=localStorage.getItem('fos-theme')||'auto';var d=t==='dark'||(t==='auto'&&matchMedia('(prefers-color-scheme: dark)').matches);document.documentElement.dataset.theme=d?'dark':'light'}catch(e){}`;

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="id" suppressHydrationWarning>
      <head><script dangerouslySetInnerHTML={{ __html: themeScript }} /></head>
      <body>
        <FamilyProvider>{children}</FamilyProvider>
      </body>
    </html>
  );
}
