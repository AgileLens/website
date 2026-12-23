import type { Metadata } from 'next';
import Navigation from '@/components/Navigation';
import Footer from '@/components/Footer';
import SiteFrame from '@/components/SiteFrame';
import { siteOrigin } from '@/lib/project-content';
import './globals.css';

export const metadata: Metadata = {
  metadataBase: new URL(siteOrigin),
  alternates: { canonical: './' },
  title: 'Agile Lens | Immersive Design',
  description: 'Crafting immersive experiences for real and virtual worlds and the spectacles within.',
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <head>
        <link
          href="https://api.fontshare.com/v2/css?f[]=satoshi@400,500,700,900&display=swap"
          rel="stylesheet"
        />
        <link
          href="https://fonts.googleapis.com/css2?family=Manrope:wght@300;400;500;600;700;800&display=swap"
          rel="stylesheet"
        />
      </head>
      <body className="min-h-screen flex flex-col">
        <SiteFrame navigation={<Navigation />} footer={<Footer />}>{children}</SiteFrame>
      </body>
    </html>
  );
}
