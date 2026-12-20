import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { Workspace } from '../../components/Workspace';
import { SeoContent } from '../../components/SeoContent';
import { JsonLd } from '../../components/JsonLd';
import { ALL_PAGES, COMMON_FAQ, SITE_URL, appSchema, crumbSchema, faqSchema } from '../../lib/site';

export const dynamicParams = false;
export function generateStaticParams() {
  return ALL_PAGES.map((p) => ({ slug: p.slug }));
}

type Props = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const p = ALL_PAGES.find((x) => x.slug === slug);
  if (!p) return {};
  return {
    title: p.title,
    description: p.description,
    keywords: p.keywords,
    alternates: { canonical: `/${p.slug}` },
    openGraph: {
      title: p.title, description: p.description, url: `${SITE_URL}/${p.slug}`, type: 'website',
      images: [{ url: '/opengraph-image', width: 1200, height: 630 }],
    },
    twitter: { card: 'summary_large_image', title: p.title, description: p.description, images: ['/opengraph-image'] },
  };
}

export default async function ToolPage({ params }: Props) {
  const { slug } = await params;
  const p = ALL_PAGES.find((x) => x.slug === slug);
  if (!p) notFound();
  return (
    <>
      <JsonLd data={appSchema(p)} />
      <JsonLd data={crumbSchema(p)} />
      <JsonLd data={faqSchema([...p.faq, ...COMMON_FAQ])} />
      <Workspace initialMode={p.mode} initialKB={p.kb} heading={{ title: p.h1, desc: p.description }}>
        <SeoContent page={p} />
      </Workspace>
    </>
  );
}