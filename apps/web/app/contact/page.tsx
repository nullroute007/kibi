import type { Metadata } from 'next';
import { StaticPage } from '../../components/StaticPage';
import { CONTACT_EMAIL } from '../../lib/site';

export const metadata: Metadata = {
  title: 'Contact',
  description: 'Contact KIBI to report a wrong preset, a bug or an idea.',
  alternates: { canonical: '/contact' },
};

export default function Contact() {
  return (
    <StaticPage title="Contact">
      <p>Found a bug, a wrong preset size, or have an idea for a new tool? Email us:</p>
      <p><a href={`mailto:$nullrout00@gmail.com`}>nullrout00@gmail.com</a></p>
      <p>When you report a problem, please tell us the tool you used, your browser, and what you expected to happen. Do not send private documents.</p>
    </StaticPage>
  );
}
