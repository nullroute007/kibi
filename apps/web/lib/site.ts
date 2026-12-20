import type { Mode } from './tools';
import { EXTRA_PAGES } from './extra';

export const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL || 'https://kibipdfcompresser.vercel.app';
export const SITE_NAME = 'KIBI';
export const CONTACT_EMAIL = 'nullrout00@gmail.com'; // TODO: put your real email here
export const UPDATED = 'December 2026';

export interface Faq { q: string; a: string }
export interface SeoPage {
  slug: string; title: string; h1: string; description: string; intro: string;
  mode: Mode; keywords: string[]; faq: Faq[]; kb?: number;
}

export const COMMON_FAQ: Faq[] = [
  { q: 'Is KIBI free?', a: 'Yes. All tools are free to use, with no account and no watermark.' },
  { q: 'Are my files uploaded to a server?', a: 'No. Images and PDFs are processed inside your own browser, so they never leave your device. Some tools download a small library or model from a CDN the first time you use them.' },
  { q: 'Does KIBI work on mobile?', a: 'Yes. KIBI works in any modern browser on phones, tablets and computers.' },
];

const mk = (slug: string, title: string, h1: string, description: string, intro: string, mode: Mode, faq: Faq[], keywords: string[], kb?: number): SeoPage =>
  ({ slug, title, h1, description, intro, mode, faq, keywords, kb });

const KB_IMG = [20, 50, 100, 200, 500];
const KB_PDF = [100, 200, 500];

const PAGES: SeoPage[] = [
  mk('compress-image', 'Compress Image Online â€“ Exact KB Size', 'Compress Image Online',
    'Compress JPG, PNG and WebP to an exact size like 20, 50, 100 or 200 KB. Free, private, no upload. Photo ka size kam karein.',
    'Type the size you need and KIBI shrinks your photo to fit, keeping the best quality that stays under the limit. Everything happens in your browser, so your photos never leave your device.',
    { tool: 'compress' },
    [{ q: 'How do I compress an image to a specific KB?', a: 'Drop the image, type the target size (for example 100 KB) or tap a chip, then press Compress now. KIBI finds the highest quality that stays under your limit.' }],
    ['compress image', 'compress image online', 'reduce image size', 'image compressor', 'photo size kam karein', 'jpg compressor']),
  ...KB_IMG.map((n) => mk(`compress-image-to-${n}kb`, `Compress Image to ${n}KB Online`, `Compress Image to ${n} KB`,
    `Reduce any JPG, PNG or WebP photo to ${n} KB or less in seconds. Free, private and exact. Form photo ${n}kb ke liye.`,
    `Forms and portals often ask for a photo under ${n} KB. Drop your picture, keep ${n} KB selected and download a file that fits.`,
    { tool: 'compress' },
    [{ q: `Will my photo be exactly ${n} KB?`, a: `The result is at or just below ${n} KB (within 1â€“5% by default). If a size is impossible without heavy damage, KIBI says so and shows the smallest result.` }],
    [`compress image to ${n}kb`, `reduce photo to ${n}kb`, `${n}kb photo`, `image ${n}kb online`, `photo ${n} kb form`], n)),
  mk('compress-pdf', 'Compress PDF Online â€“ Exact KB Size', 'Compress PDF Online',
    'Shrink a PDF to the exact size a portal asks for, like 100, 200 or 500 KB. Free and private. PDF ka size kam karein.',
    'KIBI rebuilds your PDF page by page and searches for the best quality under your size limit. Your file stays in your browser.',
    { tool: 'pdf', sub: 'compress' },
    [{ q: 'Can I keep the text selectable?', a: 'This browser mode rebuilds pages as images (scan mode), so text becomes non-selectable. It is ideal for scanned forms and portal uploads.' }],
    ['compress pdf', 'compress pdf online', 'reduce pdf size', 'pdf compressor', 'pdf ka size kam karein']),
  ...KB_PDF.map((n) => mk(`compress-pdf-to-${n}kb`, `Compress PDF to ${n}KB Online`, `Compress PDF to ${n} KB`,
    `Make any PDF ${n} KB or smaller in your browser. Free, private, no signup.`,
    `Need a PDF under ${n} KB for a job portal or admission form? Drop it here, keep ${n} KB selected and download the result.`,
    { tool: 'pdf', sub: 'compress' },
    [{ q: `How do I reduce a PDF to ${n} KB?`, a: `Drop the PDF, set the target to ${n} KB and press Compress. KIBI lowers image quality and resolution step by step until it fits.` }],
    [`compress pdf to ${n}kb`, `pdf ${n}kb`, `reduce pdf to ${n} kb`, `pdf ${n}kb online free`], n)),
  mk('resize-image', 'Resize Image Online â€“ 1200Ã—630, 1080Ã—1080 and More', 'Resize Image Online',
    'Resize photos to Instagram, Facebook, YouTube, WhatsApp or any custom pixel size. Free and private.',
    'Pick a ready-made size such as 1080Ã—1080, 1200Ã—630 or 1280Ã—720, or type your own width and height. Choose Fill to crop or Fit to keep the whole photo.',
    { tool: 'resize' },
    [{ q: 'What is the difference between Fill and Fit?', a: 'Fill crops the photo so it covers the whole frame. Fit keeps the whole photo and adds white bars.' }],
    ['resize image', 'resize image online', 'resize photo', 'image resizer', '1200x630', '1080x1080 image size']),
  mk('crop-image', 'Crop Image Online â€“ Square, 4:3, 16:9', 'Crop Image Online',
    'Crop photos to square, 4:3, 3:4, 16:9 and more, or to an exact pixel size. Free and private.',
    'Choose a shape and KIBI crops from the centre. You can also crop to an exact size such as 1080Ã—1080.',
    { tool: 'crop', sub: '1:1' },
    [{ q: 'Can I crop to an exact size?', a: 'Yes. Pick a preset size or type width and height and KIBI crops and resizes in one step.' }],
    ['crop image', 'crop image online', 'crop photo', 'square crop']),
  mk('passport-photo-maker', 'Passport Photo Maker â€“ Size, Background and Print Sheet', 'Passport Photo Maker',
    'Make passport and visa photos with the right size, a clean background and a 4Ã—6 print sheet. Free and private.',
    'Drag the photo, align the head between the guide lines, choose the country and background, and download a photo under your KB limit.',
    { tool: 'passport' },
    [{ q: 'Are the sizes official?', a: 'The sizes are common starter values. Always confirm the requirements of your embassy or portal before submitting.' }],
    ['passport photo maker', 'passport size photo online', 'visa photo size', 'passport photo background white', 'passport photo kb']),
  mk('pakistan-form-photo-size', 'PPSC, FPSC, NTS & NADRA Photo Size Maker', 'PPSC, FPSC, NTS & NADRA Photo Maker',
    'One-click photo presets for PPSC, FPSC, NTS and NADRA forms. Starter values: confirm on the official portal.',
    'Students and job seekers often fight with photo size limits. Pick your portal, adjust the KB if the advertisement says otherwise, and download a photo that fits.',
    { tool: 'passport', sub: 'pk' },
    [{ q: 'Are these the official limits?', a: 'No. They are starter values. Each advertisement can change the rules, so check the instructions on the official portal and adjust the KB.' }],
    ['ppsc photo size', 'fpsc photo size', 'nts photo size', 'nadra photo size', 'cnic photo size kb', 'pakistan form photo']),
  mk('change-photo-background', 'Change Photo Background to White or Blue', 'Change Photo Background',
    'Turn a photo background white, blue or any colour in your browser. Good for ID and passport photos.',
    'KIBI finds the person in the photo and replaces the background. If the model cannot load, it falls back to a plain-background method.',
    { tool: 'bg', sub: 'white' },
    [{ q: 'Does it work on any photo?', a: 'It works best on photos of people. Check hair edges after processing and adjust the tolerance if you use Plain background.' }],
    ['change photo background', 'white background photo', 'blue background photo', 'passport photo background']),
  mk('remove-image-background', 'Remove Image Background â€“ Transparent PNG', 'Remove Image Background',
    'Remove the background from a photo and download a transparent PNG. Free and private.',
    'Choose Remove and KIBI creates a transparent PNG. Person photos give the best result.',
    { tool: 'bg', sub: 'remove' },
    [{ q: 'Is my photo uploaded?', a: 'No. The model runs in your browser. Only the model files are downloaded from a CDN.' }],
    ['remove background', 'remove image background', 'transparent png', 'background remover']),
  mk('upscale-image-to-4k', 'Upscale Image to HD, 2K, 4K or 8K', 'Upscale Image to 4K',
    'Make images bigger and sharper: HD, 2K, 4K or 8K long side. Free and private.',
    'KIBI enlarges your image with smooth resampling and optional sharpening. It does not invent new detail like AI.',
    { tool: 'enhance', sub: '3840' },
    [{ q: 'Is this AI upscaling?', a: 'No. It is high-quality resampling with sharpening, which makes images larger and crisper but cannot recover lost detail.' }],
    ['upscale image', 'image to 4k', 'increase image resolution', 'hd image converter']),
  mk('image-to-pdf', 'Images to PDF â€“ Combine Photos into One PDF', 'Images to PDF',
    'Combine JPG and PNG images into one PDF under the size you need. Free and private.',
    'Drop several images, set a size limit, and KIBI builds a single PDF page by page.',
    { tool: 'pdf', sub: 'images' },
    [{ q: 'Can I limit the PDF size?', a: 'Yes. Type a target such as 200 KB and KIBI lowers quality until the PDF fits.' }],
    ['image to pdf', 'jpg to pdf', 'photos to pdf', 'multiple images to one pdf']),
  mk('edit-pdf-online', 'Edit PDF Online â€“ Change Text, Add Images and Signature', 'Edit PDF Online',
    'Edit PDF text in your browser: click any text to change it, add text, images and signatures. Free and private.',
    'All pages are shown one below another. Click a line of text, type, and download. No signup and no upload.',
    { tool: 'pdf', sub: 'edit' },
    [{ q: 'Can I edit scanned PDFs?', a: 'Scanned pages are pictures, so there is no text to click. Use Add text to write on top of them.' }],
    ['edit pdf', 'edit pdf online', 'pdf editor', 'change text in pdf', 'sign pdf']),
  mk('icns-to-jpg', 'ICNS to JPG Converter â€“ Also ICO to JPG', 'ICNS to JPG Converter',
    'Convert Mac ICNS and Windows ICO icon files to JPG in your browser. Free and private.',
    'KIBI opens the icon file, takes the largest image inside and saves it as a normal JPG.',
    { tool: 'convert', sub: 'icns' },
    [{ q: 'Why is the background white?', a: 'JPG does not support transparency, so transparent areas become white. Choose PNG to keep transparency.' }],
    ['icns to jpg', 'ico to jpg', 'icns converter', 'mac icon to jpg']),
  mk('convert-image-to-jpg', 'Convert Image to JPG, PNG or WebP', 'Convert Image Format',
    'Convert images between JPG, PNG and WebP with adjustable quality. Free and private.',
    'Pick the new format and a quality level. Optionally limit the file size too.',
    { tool: 'convert', sub: 'jpeg' },
    [{ q: 'Which format is smallest?', a: 'WebP is usually smallest, JPG is the most compatible and PNG keeps transparency.' }],
    ['convert to jpg', 'png to jpg', 'webp to jpg', 'image converter']),
  mk('batch-image-compressor', 'Batch Image Compressor â€“ Many Images to ZIP', 'Batch Image Compressor',
    'Compress up to 20 images at once to the same KB size and download everything as one ZIP.',
    'Select many photos, choose a size like 100 KB, and KIBI compresses them one by one inside your browser, then packs them into a ZIP file.',
    { tool: 'batch' },
    [{ q: 'How many images can I compress at once?', a: 'Up to 20 images per batch. Run another batch if you have more.' }],
    ['batch image compressor', 'compress multiple images', 'bulk image compressor', 'compress images to zip']),
];

export const HOME: SeoPage = {
  slug: '', title: '', h1: 'KIBI',
  description: 'Compress images and PDFs to an exact size like 20, 50, 100 or 200 KB. Resize photos, make passport and Pakistan form photos, edit PDF. Free, private, no upload.',
  intro: 'KIBI is a free toolbox that shrinks images and PDFs to the exact size a form or portal asks for. It also resizes and crops photos, changes backgrounds, upscales to 4K or 8K, and edits PDFs, all inside your browser.',
  mode: { tool: 'compress' }, keywords: [],
  faq: [
    { q: 'How do I compress an image to 100 KB?', a: 'Drop your image, type 100 in the size box (or tap the 100 KB chip) and press Compress now.' },
    { q: 'Can KIBI make PPSC, FPSC, NTS or NADRA photos?', a: 'Yes, there are one-click starter presets. Rules change with every advertisement, so confirm the size on the official portal.' },
  ],
};

export const ALL_PAGES: SeoPage[] = [...PAGES, ...EXTRA_PAGES];

export const appSchema = (p: SeoPage) => ({
  '@context': 'https://schema.org', '@type': 'WebApplication',
  name: p.slug ? `KIBI â€“ ${p.h1}` : 'KIBI',
  url: `${SITE_URL}${p.slug ? '/' + p.slug : ''}`,
  description: p.description, applicationCategory: 'MultimediaApplication',
  operatingSystem: 'Any (web browser)', browserRequirements: 'Requires JavaScript',
  offers: { '@type': 'Offer', price: '0', priceCurrency: 'USD' }, inLanguage: ['en', 'ur'],
});
export const faqSchema = (f: Faq[]) => ({
  '@context': 'https://schema.org', '@type': 'FAQPage',
  mainEntity: f.map((x) => ({ '@type': 'Question', name: x.q, acceptedAnswer: { '@type': 'Answer', text: x.a } })),
});
export const crumbSchema = (p: SeoPage) => ({
  '@context': 'https://schema.org', '@type': 'BreadcrumbList',
  itemListElement: [
    { '@type': 'ListItem', position: 1, name: 'KIBI', item: SITE_URL },
    { '@type': 'ListItem', position: 2, name: p.h1, item: `${SITE_URL}/${p.slug}` },
  ],
});
