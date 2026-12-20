import type { Metadata, Viewport } from 'next';
import Link from 'next/link';
import { Fraunces, Inter, Geist_Mono, Noto_Nastaliq_Urdu } from 'next/font/google';
import { Intro } from '../components/Intro';
import { CookieBanner } from '../components/CookieBanner';
import { SITE_URL } from '../lib/site';
import './globals.css';

const fraunces = Fraunces({ subsets: ['latin'], weight: ['500'], variable: '--font-display', display: 'swap' });
const inter = Inter({ subsets: ['latin'], weight: ['400', '500', '600'], variable: '--font-ui', display: 'swap' });
const geistMono = Geist_Mono({ subsets: ['latin'], weight: ['400', '500'], variable: '--font-mono', display: 'swap' });
const urdu = Noto_Nastaliq_Urdu({ subsets: ['arabic'], weight: ['400', '500'], variable: '--font-urdu', display: 'swap', preload: false });

const DESC =
  'Compress images and PDFs to an exact size like 20, 50, 100 or 200 KB. Resize photos, make passport and Pakistan form photos (PPSC, FPSC, NTS, NADRA), edit PDF. Free, private, no upload.';

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: 'KIBI – Compress Image & PDF to Exact KB (20KB, 50KB, 100KB, 200KB) | Free & Private',
    template: '%s | KIBI',
  },
  description: DESC,
  applicationName: 'KIBI',
  keywords: [
    'compress image to 100kb', 'compress pdf to 200kb', 'image compressor', 'pdf compressor', 'resize image online',
    'passport photo maker', 'ppsc photo size', 'fpsc photo size', 'nts photo size', 'nadra photo size',
    'photo ka size kam karein', 'edit pdf online', 'upscale image 4k',
  ],
  authors: [{ name: 'null developer' }],
  creator: 'null developer',
  alternates: { canonical: '/' },
  openGraph: {
    type: 'website', url: SITE_URL, siteName: 'KIBI', locale: 'en_US',
    title: 'KIBI – Exactly the size you need', description: DESC,
    images: [{ url: '/opengraph-image', width: 1200, height: 630, alt: 'KIBI' }],
  },
  twitter: { card: 'summary_large_image', title: 'KIBI – Exactly the size you need', description: DESC, images: ['/opengraph-image'] },
  robots: { index: true, follow: true, googleBot: { index: true, follow: true, 'max-image-preview': 'large', 'max-snippet': -1, 'max-video-preview': -1 } },
  category: 'technology',
  verification: process.env.NEXT_PUBLIC_GSC_VERIFICATION ? { google: process.env.NEXT_PUBLIC_GSC_VERIFICATION } : undefined,
};

export const viewport: Viewport = { themeColor: '#FFFFFF', width: 'device-width', initialScale: 1 };

const INIT = `(function(){var d=document.documentElement;try{var p=localStorage.getItem('kibi-theme');d.setAttribute('data-theme',p==='dark'?'dark':'light')}catch(e){d.setAttribute('data-theme','light')}try{var hc=navigator.hardwareConcurrency||8,dm=navigator.deviceMemory||8,l=localStorage.getItem('kibi-lite'),q=location.search.indexOf('lite=1')>-1;if(q||l==='1'||(l===null&&(hc<=4||dm<=4)))d.setAttribute('data-perf','low')}catch(e){}try{if(sessionStorage.getItem('kibi-intro'))d.setAttribute('data-intro-seen','1')}catch(e){}})();`;

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" suppressHydrationWarning data-theme="light" className={`${fraunces.variable} ${inter.variable} ${geistMono.variable} ${urdu.variable}`}>
      <head>
        <script dangerouslySetInnerHTML={{ __html: INIT }} />
      </head>
      <body>
        <div className="mesh" aria-hidden="true" />
        {children}
        <footer className="footer">
          <nav className="foot-links" aria-label="Footer">
            <Link href="/about">About</Link>
            <Link href="/faq">FAQ</Link>
            <Link href="/privacy">Privacy</Link>
            <Link href="/terms">Terms</Link>
            <Link href="/contact">Contact</Link>
          </nav>
          null developer
        </footer>
        <Intro />
        <CookieBanner />
      </body>
    </html>
  );
}