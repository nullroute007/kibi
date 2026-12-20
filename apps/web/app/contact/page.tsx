import type { Metadata } from 'next';
import { StaticPage } from '../../components/StaticPage';

export const metadata: Metadata = {
  title: 'Contact',
  description: 'Contact KIBI to report a wrong preset, a bug or an idea.',
  alternates: { canonical: '/contact' },
};

export default function Contact() {
  return (
    <StaticPage title="Contact">
      <p>Found a bug, a wrong preset size, or have an idea for a new tool? Email us directly on Gmail:</p>
      <p>
        <a
          href="https://google.comnullrout00@gmail.com&su=KIBI%20Feedback%20or%20Bug%20Report"
          target="_blank"
          rel="noopener noreferrer"
          style={{ fontWeight: 600, textDecoration: 'underline' }}
        >
          nullrout00@gmail.com
        </a>
      </p>
      <p>When you report a problem, please tell us the tool you used, your browser, and what you expected to happen. Do not send private documents.</p>
    </StaticPage>
  );
}