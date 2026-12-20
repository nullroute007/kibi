import Link from 'next/link';
import { StaticPage } from '../components/StaticPage';

export default function NotFound() {
  return (
    <StaticPage title="Page not found">
      <p>We could not find that page. Try one of the tools instead.</p>
      <p><Link href="/">Go to KIBI home</Link></p>
    </StaticPage>
  );
}
