import type { MegaGroup } from './tools';
import type { SeoPage } from './site';

const b = (en: string, ur: string) => ({ en, ur });

export const EXTRA_MEGA: MegaGroup[] = [
  { title: b('Create', 'بنائیں'), items: [
    { label: b('Signature maker', 'دستخط بنائیں'), icon: '✍', mode: { tool: 'sign' } },
    { label: b('QR code generator', 'QR کوڈ بنائیں'), icon: 'QR', mode: { tool: 'qr' } },
  ] },
  { title: b('Convert', 'کنورٹ'), items: [
    { label: b('Image to text (OCR)', 'تصویر سے متن'), icon: 'Aa', mode: { tool: 'ocr' } },
  ] },
  { title: b('PDF', 'PDF'), items: [
    { label: b('Merge PDF', 'PDF جوڑیں'), icon: '⊕', mode: { tool: 'merge' } },
    { label: b('Split PDF', 'PDF الگ کریں'), icon: '✂', mode: { tool: 'split' } },
  ] },
  { title: b('Video', 'ویڈیو'), items: [
    { label: b('Compress video', 'ویڈیو کمپریس'), icon: '▶', mode: { tool: 'video', sub: 'compress' } },
    { label: b('Video to HD / 4K', 'ویڈیو HD / 4K'), icon: '▲', mode: { tool: 'video', sub: 'upscale' } },
  ] },
];

export const EXTRA_INFO: Record<string, Record<'en' | 'ur', { title: string; desc: string }>> = {
  sign: {
    en: { title: 'Signature Maker', desc: 'Photo of your signature on paper to a clean transparent or white signature. Or draw it.' },
    ur: { title: 'دستخط بنائیں', desc: 'کاغذ پر دستخط کی تصویر سے صاف شفاف یا سفید دستخط بنائیں۔ یا خود ڈرا کریں۔' },
  },
  merge: {
    en: { title: 'Merge PDF', desc: 'Join two or more PDF files into one. Reorder them before you merge.' },
    ur: { title: 'PDF جوڑیں', desc: 'دو یا زیادہ PDF فائلوں کو ایک بنائیں۔ جوڑنے سے پہلے ترتیب بدلیں۔' },
  },
  split: {
    en: { title: 'Split PDF', desc: 'Take some pages out of a PDF, or split it into separate files.' },
    ur: { title: 'PDF الگ کریں', desc: 'PDF سے کچھ صفحات نکالیں، یا اسے الگ الگ فائلوں میں توڑیں۔' },
  },
  ocr: {
    en: { title: 'Image to Text (OCR)', desc: 'Copy English and Urdu text from a photo or scanned page.' },
    ur: { title: 'تصویر سے متن (OCR)', desc: 'تصویر یا اسکین صفحے سے انگریزی اور اردو متن کاپی کریں۔' },
  },
  qr: {
    en: { title: 'QR Code Generator', desc: 'Make a QR code for a link, a WhatsApp number or Wi-Fi, and download it as PNG.' },
    ur: { title: 'QR کوڈ جنریٹر', desc: 'لنک، واٹس ایپ نمبر یا وائی فائی کا QR کوڈ بنا کر PNG میں ڈاؤن لوڈ کریں۔' },
  },
  video: {
    en: { title: 'Video Tools', desc: 'Make a video smaller, or convert it to HD, 2K or 4K size.' },
    ur: { title: 'ویڈیو ٹولز', desc: 'ویڈیو چھوٹی کریں، یا HD، 2K یا 4K سائز میں بدلیں۔' },
  },
  'video:compress': {
    en: { title: 'Compress Video', desc: 'Make a video smaller by lowering size and bitrate. Runs in your browser.' },
    ur: { title: 'ویڈیو کمپریس کریں', desc: 'سائز اور بٹ ریٹ کم کر کے ویڈیو چھوٹی کریں۔ آپ کے براؤزر میں چلتا ہے۔' },
  },
  'video:upscale': {
    en: { title: 'Video to HD / 4K', desc: 'Convert a video to 1080p, 1440p or 2160p (4K) frame size.' },
    ur: { title: 'ویڈیو HD / 4K', desc: 'ویڈیو کو 1080p، 1440p یا 2160p (4K) فریم سائز میں بدلیں۔' },
  },
};

const mk = (slug: string, title: string, h1: string, description: string, intro: string, mode: SeoPage['mode'], faq: SeoPage['faq'], keywords: string[]): SeoPage =>
  ({ slug, title, h1, description, intro, mode, faq, keywords });

export const EXTRA_PAGES: SeoPage[] = [
  mk('merge-pdf', 'Merge PDF Online – Combine PDF Files', 'Merge PDF Online',
    'Join several PDF files into one in your browser. Reorder files first. Free and private. PDF jorain.',
    'Drop two or more PDFs, put them in the order you want and press Merge. Your files never leave your device.',
    { tool: 'merge' }, [{ q: 'Is there a limit on files?', a: 'There is no fixed limit, but very large files can be slow because everything runs in your browser.' }],
    ['merge pdf', 'combine pdf', 'join pdf files', 'pdf jorna', 'merge pdf online free']),
  mk('split-pdf', 'Split PDF Online – Extract Pages', 'Split PDF Online',
    'Extract pages from a PDF or split it into separate files. Free and private. PDF ke pages alag karein.',
    'Type the pages you want, like 1-3, 5, 8-10. Get one PDF with those pages, or a ZIP with a separate PDF for each range or page.',
    { tool: 'split' }, [{ q: 'How do I write the page numbers?', a: 'Use commas for separate pages and a dash for ranges, for example 1-3, 5, 8-10.' }],
    ['split pdf', 'extract pdf pages', 'pdf torna', 'separate pdf pages']),
  mk('image-to-text-ocr', 'Image to Text (OCR) – English & Urdu', 'Image to Text (OCR)',
    'Copy text from images and scanned pages in English and Urdu. Free OCR that runs in your browser.',
    'Drop a photo or scan, choose the language and get editable text you can copy or download.',
    { tool: 'ocr' }, [{ q: 'How accurate is Urdu OCR?', a: 'English works well on clear scans. Urdu (Nastaliq) is harder for OCR, so use a sharp, straight, well-lit image and check the result.' }],
    ['image to text', 'ocr online', 'photo to text', 'urdu ocr', 'scan to text']),
  mk('urdu-ocr', 'Urdu OCR – Image to Urdu Text', 'Urdu OCR',
    'Extract Urdu text from images and scanned pages. Free, browser-based Urdu OCR.',
    'Choose Urdu or English and Urdu, drop your image and copy the text. For best results use a sharp, straight scan.',
    { tool: 'ocr', sub: 'urd' }, [{ q: 'Why are some words wrong?', a: 'Urdu handwriting and decorative Nastaliq fonts are difficult for OCR. Clean printed text works best.' }],
    ['urdu ocr', 'urdu image to text', 'urdu text from image', 'تصویر سے اردو متن']),
  mk('qr-code-generator', 'QR Code Generator – Link, Text, WhatsApp, Wi-Fi', 'QR Code Generator',
    'Create a QR code for any link or text and download it as PNG or SVG. Free, no signup.',
    'Type your link or text, choose the size and download. The QR code is made in your browser.',
    { tool: 'qr' }, [{ q: 'Do QR codes expire?', a: 'No. A QR code made here simply stores the text you typed, so it never expires.' }],
    ['qr code generator', 'create qr code', 'qr code free', 'link to qr code']),
  mk('whatsapp-qr-code-generator', 'WhatsApp QR Code Generator', 'WhatsApp QR Code Generator',
    'Make a QR code that opens a WhatsApp chat with your number and an optional message.',
    'Enter your number with country code (for example 923001234567) and an optional message, then download the QR code.',
    { tool: 'qr', sub: 'whatsapp' }, [{ q: 'How do I write the phone number?', a: 'Use digits only with the country code and no plus sign, for example 923001234567.' }],
    ['whatsapp qr code', 'whatsapp qr generator', 'wa.me qr code']),
  mk('wifi-qr-code-generator', 'Wi-Fi QR Code Generator', 'Wi-Fi QR Code Generator',
    'Create a QR code so guests can join your Wi-Fi by scanning. Free and private.',
    'Enter the network name and password, choose the security type and download. The password stays in your browser.',
    { tool: 'qr', sub: 'wifi' }, [{ q: 'Is my Wi-Fi password sent anywhere?', a: 'No. The QR code is generated on your device.' }],
    ['wifi qr code', 'wifi password qr', 'qr code for wifi']),
  mk('signature-maker', 'Signature Maker – Photo to Transparent Signature', 'Signature Maker',
    'Turn a photo of your signature into a clean transparent PNG or white-background JPG. Or draw it. Free and private.',
    'Sign on white paper, take a photo, and KIBI removes the paper so only the ink remains. Choose black or blue ink and a size for forms.',
    { tool: 'sign' }, [{ q: 'What photo works best?', a: 'Use a dark pen on plain white paper in even light, and keep the camera straight above the page.' }],
    ['signature maker', 'signature background remover', 'transparent signature', 'signature for online form']),
  mk('compress-video', 'Compress Video Online – Reduce Video Size', 'Compress Video Online',
    'Make a video smaller by lowering size and bitrate, right in your browser. Free and private.',
    'Choose a smaller size or type a target size in MB. KIBI re-encodes the video in your browser. It runs in real time, so keep the tab open.',
    { tool: 'video', sub: 'compress' }, [{ q: 'Why does it take as long as the video?', a: 'Browser video encoding runs in real time. A 2-minute video takes about 2 minutes.' }],
    ['compress video', 'reduce video size', 'video compressor online', 'video ka size kam karein']),
  mk('video-to-4k', 'Video to HD, 2K or 4K Converter', 'Video to HD / 4K',
    'Convert a video to 1080p, 1440p or 4K frame size in your browser. Free and private.',
    'KIBI scales your video to a larger frame size and records it at a high bitrate. It makes the picture bigger, but it cannot add real detail like AI.',
    { tool: 'video', sub: 'upscale' }, [{ q: 'Is this real 4K quality?', a: 'It gives you a 4K-sized video. Detail that was not in the original cannot be created, so a low-quality source still looks soft.' }],
    ['video to 4k', 'upscale video', 'video to hd', 'convert video to 1080p']),
];