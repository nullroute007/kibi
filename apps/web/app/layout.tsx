import type { Metadata } from 'next';

const LIVE_URL = 'https://kibipdfcompresser.vercel.app';

export const metadata: Metadata = {
  metadataBase: new URL(LIVE_URL),
  title: {
    default: 'KIBI â€“ Compress Image & PDF to Exact KB (20KB, 50KB, 100KB, 200KB)',
    template: '%s | KIBI',
  },
  description:
    'Compress images and PDFs to exact KB size, make Passport/CNIC & PPSC/FPSC/NADRA photos, batch compress to ZIP, and edit PDFs privately in your browser.',
  openGraph: {
    title: 'KIBI â€“ Compress Image & PDF to Exact KB',
    description:
      'Exact KB image & PDF compressor, PPSC/FPSC/NADRA photo presets, Batch ZIP, and private browser-side tools.',
    url: LIVE_URL,
    siteName: 'KIBI',
    images: [
      {
        url: `${LIVE_URL}/og-preview.png`,
        width: 1200,
        height: 630,
        alt: 'KIBI â€” Exact KB Image & PDF Studio',
      },
    ],
    locale: 'en_US',
    type: 'website',
  },
  twitter: {
    card: 'summary_large_image',
    title: 'KIBI â€“ Compress Image & PDF to Exact KB',
    description:
      'Compress images & PDFs to exact KB, make Passport/CNIC & PPSC/FPSC photos privately in your browser.',
    images: [`${LIVE_URL}/og-preview.png`],
  },
};
