import type { Metadata, Viewport } from 'next';
import { Figtree } from 'next/font/google';
import { Providers } from './providers';
import './globals.css';

const figtree = Figtree({
  subsets: ['latin', 'latin-ext'],
  weight: ['400', '500', '600', '700', '800'],
  variable: '--font-figtree',
});

export const metadata: Metadata = {
  title: 'Zavoddan — zavod paneli',
  robots: { index: false, follow: false },
};

export const viewport: Viewport = {
  themeColor: '#F1F2EE',
};

export default function RootLayout({ children }: LayoutProps<'/'>) {
  return (
    <html lang="uz" className={figtree.variable}>
      <body className="bg-body flex min-h-dvh flex-col">
        <Providers>{children}</Providers>
      </body>
    </html>
  );
}
