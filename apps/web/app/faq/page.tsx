import type { Metadata } from 'next';
import { StaticPage } from '../../components/StaticPage';
import { JsonLd } from '../../components/JsonLd';
import { COMMON_FAQ, HOME, faqSchema, type Faq } from '../../lib/site';

export const metadata: Metadata = {
  title: 'Frequently Asked Questions',
  description: 'Answers about KIBI: exact KB sizes, privacy, Pakistan form photos, PDF tools and more.',
  alternates: { canonical: '/faq' },
};

const MORE: Faq[] = [
  { q: 'What does "exact KB" mean?', a: 'No tool can hit an arbitrary byte count by chance. KIBI makes the file at or just below your target, within a small tolerance you can change in Advanced settings.' },
  { q: 'Why can I not reach my target size?', a: 'Some images and PDFs cannot get that small without heavy quality loss. KIBI then shows the smallest result it could make.' },
  { q: 'Do the PDF tools keep text selectable?', a: 'The compress tool rebuilds pages as images, so text becomes non-selectable. The Edit PDF tool keeps the original pages and adds your changes.' },
  { q: 'Which browsers work best?', a: 'Recent versions of Chrome, Edge, Firefox and Safari.' },
];

export default function Faq() {
  const all = [...HOME.faq, ...COMMON_FAQ, ...MORE];
  return (
    <StaticPage title="Frequently Asked Questions">
      <JsonLd data={faqSchema(all)} />
      {all.map((f) => (
        <section key={f.q}>
          <h2>{f.q}</h2>
          <p>{f.a}</p>
        </section>
      ))}
    </StaticPage>
  );
}
