import { Workspace } from '../components/Workspace';
import { SeoContent } from '../components/SeoContent';
import { JsonLd } from '../components/JsonLd';
import { HOME, COMMON_FAQ, appSchema, faqSchema } from '../lib/site';

export default function HomePage() {
  return (
    <>
      <JsonLd data={appSchema(HOME)} />
      <JsonLd data={faqSchema([...HOME.faq, ...COMMON_FAQ])} />
      <Workspace>
        <SeoContent page={HOME} />
      </Workspace>
    </>
  );
}
