import Link from 'next/link';
import { ALL_PAGES, COMMON_FAQ, type SeoPage } from '../lib/site';

export function SeoContent({ page }: { page: SeoPage }) {
  const faq = [...page.faq, ...COMMON_FAQ];
  return (
    <section className="seo" aria-label="About this tool">
      <h2>{page.slug ? `About ${page.h1}` : 'Free image and PDF tools that respect your privacy'}</h2>
      <p>{page.intro}</p>

      <h3>How it works</h3>
      <ol>
        <li>Select your file or drop it into the box above.</li>
        <li>Choose the options for this tool, such as the size you need.</li>
        <li>Press the button and download the result. Nothing is uploaded.</li>
      </ol>

      <h3>Why people use KIBI</h3>
      <ul>
        <li><strong>Exact sizes:</strong> get under 20, 50, 100 or 200 KB for forms and portals.</li>
        <li><strong>Private:</strong> your files are processed in your browser, not on our server.</li>
        <li><strong>Free:</strong> no account, no watermark, no waiting queue.</li>
        <li><strong>Made for Pakistan and the world:</strong> presets for passport, CNIC, PPSC, FPSC, NTS and NADRA forms, with Urdu support.</li>
      </ul>

      <h3>Frequently asked questions</h3>
      {faq.map((f) => (
        <details key={f.q}>
          <summary>{f.q}</summary>
          <p>{f.a}</p>
        </details>
      ))}

      <h3>More free tools</h3>
      <div className="seo-links">
        {ALL_PAGES.filter((x) => x.slug !== page.slug).map((x) => (
          <Link key={x.slug} href={`/${x.slug}`} prefetch={false}>{x.h1}</Link>
        ))}
      </div>
    </section>
  );
}