import type { Metadata } from 'next';
import Link from 'next/link';
import { StaticPage } from '../../components/StaticPage';
import { CONTACT_EMAIL, UPDATED } from '../../lib/site';

export const metadata: Metadata = {
  title: 'Privacy Policy',
  description: 'KIBI processes your images and PDFs inside your browser. Read what stays on your device and which third-party resources are loaded.',
  alternates: { canonical: '/privacy' },
};

export default function Privacy() {
  return (
    <StaticPage title="Privacy Policy" updated={UPDATED}>
      <p><strong>Short version:</strong> KIBI processes your files inside your own browser. We do not upload, store or look at your images, PDFs or other files.</p>

      <h2>1. Your files</h2>
      <p>Compression, resizing, cropping, background changes, passport photos, PDF editing and the other tools run on your device. The files you choose and the results you create are not sent to our servers.</p>

      <h2>2. What is saved on your device</h2>
      <ul>
        <li><strong>Theme preference</strong> (light or dark) in your browser&apos;s local storage.</li>
        <li><strong>Intro animation flag</strong> in session storage, so the intro plays once per visit.</li><li><strong>Cookie notice choice</strong> in local storage, so we do not ask you again.</li>
      </ul>
      <p>We do not use tracking cookies. You can clear this data any time from your browser settings.</p>

      <h2>3. Third-party resources</h2>
      <p>To work, the site loads some resources from other providers. These providers may see your IP address and browser details, like any website you visit. Your files are not sent to them.</p>
      <ul>
        <li><strong>Fonts:</strong> KIBI uses the fonts already on your device. Only if you switch the site to Urdu, the Urdu font is loaded from Google Fonts.</li>
        <li><strong>cdnjs (Cloudflare)</strong> for the pdf.js, pdf-lib and QR code libraries when you use those tools.</li>
        <li><strong>jsDelivr</strong> for the person-detection model used by the Background tool and the OCR engine. The OCR tool also downloads language data from the Tesseract data host.</li>
      </ul>

      <h2>4. Hosting</h2>
      <p>The site is hosted on Vercel. Vercel may keep standard request logs (such as IP address, browser and pages requested) for security and operation.</p>

      <h2>5. Accounts, ads and analytics</h2>
      <p>KIBI has no accounts and shows no ads. We do not currently run analytics. If that changes, we will update this page first.</p>

      <h2>6. Children</h2>
      <p>KIBI is not directed to children under 13 and does not knowingly collect personal information.</p>

      <h2>7. Changes</h2>
      <p>We may update this policy. The date at the top shows the latest version.</p>

      <h2>8. Contact</h2>
      <p>Questions? Email <a href={`mailto:${CONTACT_EMAIL}`}>{CONTACT_EMAIL}</a> or see the <Link href="/contact">contact page</Link>.</p>
    </StaticPage>
  );
}