import type { Metadata } from 'next';
import Link from 'next/link';
import { StaticPage } from '../../components/StaticPage';

export const metadata: Metadata = {
  title: 'About KIBI',
  description: 'KIBI helps you get images and PDFs to the exact size a form asks for, privately in your browser.',
  alternates: { canonical: '/about' },
};

export default function About() {
  return (
    <StaticPage title="About KIBI">
      <p>KIBI is named after the kibibyte (KiB), the unit file sizes are really measured in. It exists for one simple problem: a portal says &ldquo;photo under 100 KB&rdquo; and rejects your file.</p>
      <p>Type the size you need and KIBI finds the best quality that fits. Everything runs in your browser, so passports, CNICs and certificates stay on your device.</p>
      <h2>What you can do</h2>
      <ul>
        <li>Compress images and PDFs to an exact size.</li>
        <li>Resize and crop photos for social media and forms.</li>
        <li>Make passport and Pakistan form photos, and change backgrounds.</li>
        <li>Edit PDFs, convert formats and upscale to 4K or 8K.</li>
      </ul>
      <p>Built by <strong>null developer</strong>. Questions or ideas? See the <Link href="/contact">contact page</Link>.</p>
    </StaticPage>
  );
}
