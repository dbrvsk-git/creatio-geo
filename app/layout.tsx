import type { Metadata, Viewport } from 'next';
import { Inter_Tight } from 'next/font/google';
import { Analytics } from '@vercel/analytics/next';
import './globals.css';

const font = Inter_Tight({
  variable: '--font-main',
  subsets: ['latin', 'latin-ext'],
  weight: ['500', '700', '800'],
});

const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || 'https://creatio-geo.vercel.app';

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: 'CREATIO | GEO agentura: ať vás AI doporučuje',
  description:
    'GEO (Generative Engine Optimization) pro české firmy. Zjistíme, co o vás ví ChatGPT, Perplexity a Gemini, a postaráme se, aby vás začaly zmiňovat a citovat.',
  openGraph: {
    title: 'CREATIO | GEO agentura',
    description: 'Ať vás AI doporučuje. GEO pro české firmy, bez žargonu.',
    locale: 'cs_CZ',
    type: 'website',
  },
};

export const viewport: Viewport = { themeColor: '#0b0b0b' };

export default function RootLayout({ children }: LayoutProps<'/'>) {
  return (
    <html lang="cs" className={font.variable}>
      <body>
        {children}
        <Analytics />
      </body>
    </html>
  );
}
