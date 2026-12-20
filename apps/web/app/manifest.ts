import type { MetadataRoute } from 'next';

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: 'KIBI â€“ Exact KB Image & PDF Tools',
    short_name: 'KIBI',
    description: 'Compress, resize and edit images and PDFs to the exact size you need. Private, in your browser.',
    start_url: '/',
    display: 'standalone',
    background_color: '#FFFFFF',
    theme_color: '#0A192F',
    categories: ['utilities', 'productivity', 'photo'],
    icons: [
      { src: '/icon-192.png', sizes: '192x192', type: 'image/png' },
      { src: '/icon-512.png', sizes: '512x512', type: 'image/png' },
      { src: '/icon.svg', sizes: 'any', type: 'image/svg+xml' },
    ],
  };
}
