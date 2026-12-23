import type { Metadata, Viewport } from 'next';
import Navigation from '@/components/Navigation';
import Footer from '@/components/Footer';
import SiteFrame from '@/components/SiteFrame';
import JsonLd from '@/components/JsonLd';
import { organization } from '@/lib/structured-data';
import { siteOrigin } from '@/lib/project-content';
import { Manrope } from 'next/font/google';
import './globals.css';

// Served from this site, so it adds no render-blocking request.
const manrope = Manrope({ subsets: ['latin'], display: 'swap', variable: '--font-manrope' });

const satoshi = 'https://api.fontshare.com/v2/css?f[]=satoshi@400,500,700,900&display=swap';

export const metadata: Metadata = {
  metadataBase: new URL(siteOrigin),
  alternates: { canonical: './' },
  title: 'Agile Lens | Immersive Design',
  description: 'Crafting immersive experiences for real and virtual worlds and the spectacles within.',
  // Titles and descriptions are filled in from each page's own.
  openGraph: { siteName: 'Agile Lens', type: 'website', locale: 'en_US', images: [{ url: '/og.jpg', width: 1200, height: 630 }] },
  twitter: { card: 'summary_large_image' },
};

export const viewport: Viewport = { themeColor: '#101011' };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={manrope.variable}>
      <head>
        <link rel="preconnect" href="https://api.fontshare.com" />
        <link rel="preconnect" href="https://cdn.fontshare.com" crossOrigin="anonymous" />
        {/* Scroll-reveal content must not stay hidden without JavaScript. */}
        <noscript>
          <style>{'.reveal,.reveal-left,.reveal-right,.reveal-scale,.reveal-stagger{opacity:1!important;transform:none!important}'}</style>
        </noscript>
        {/* A script-added stylesheet does not block the first paint. */}
        <script dangerouslySetInnerHTML={{ __html: `var l=document.createElement('link');l.rel='stylesheet';l.href='${satoshi}';document.head.appendChild(l)` }} />
        <noscript>
          <link rel="stylesheet" href={satoshi} />
        </noscript>
      </head>
      <body className="min-h-screen flex flex-col">
        <JsonLd data={organization} />
        <SiteFrame navigation={<Navigation />} footer={<Footer />}>{children}</SiteFrame>
      </body>
    </html>
  );
}
