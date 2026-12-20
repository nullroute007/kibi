import type { Metadata } from 'next';
import { StaticPage } from '../../components/StaticPage';
import { CONTACT_EMAIL, UPDATED } from '../../lib/site';

export const metadata: Metadata = {
  title: 'Terms of Use',
  description: 'The rules for using KIBI. Results and presets are provided as is; always check the official requirements.',
  alternates: { canonical: '/terms' },
};

export default function Terms() {
  return (
    <StaticPage title="Terms of Use" updated={UPDATED}>
      <p>By using KIBI you agree to these terms. If you do not agree, please do not use the site.</p>

      <h2>1. The service</h2>
      <p>KIBI offers free browser-based tools for images, PDFs and related tasks. Features may change or stop at any time.</p>

      <h2>2. Your files and your rights</h2>
      <p>You are responsible for the files you process. Only use files you own or have permission to use. Do not use KIBI to break the law, to forge or alter identity documents, or to mislead any authority.</p>

      <h2>3. No guarantee</h2>
      <p>KIBI is provided &ldquo;as is&rdquo;. Output quality, file sizes and results can vary. Presets (including passport, visa, PPSC, FPSC, NTS and NADRA sizes) are starter values and may be out of date. Always confirm the official requirements before you submit anything. We do not guarantee that a portal will accept a file.</p>

      <h2>4. Back up your originals</h2>
      <p>Keep your original files. Tools may lose quality, remove metadata or fail on unusual files.</p>

      <h2>5. Limitation of liability</h2>
      <p>To the extent allowed by law, the owner of KIBI is not liable for any loss or damage arising from the use of, or inability to use, the service, including rejected applications.</p>

      <h2>6. Third-party services</h2>
      <p>KIBI loads libraries and fonts from third parties. Their availability is outside our control.</p>

      <h2>7. Changes</h2>
      <p>We may update these terms. Continued use means you accept the new version.</p>

      <h2>8. Contact</h2>
      <p>Email <a href={`mailto:${CONTACT_EMAIL}`}>{CONTACT_EMAIL}</a>.</p>
      <p className="muted">This page is a general template and not legal advice. Have it reviewed if you rely on it commercially.</p>
    </StaticPage>
  );
}
