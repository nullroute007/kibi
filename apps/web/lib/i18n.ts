import type { Locale } from './tools';

export const NAV: Record<Locale, Record<string, string>> = {
  en: { compress: 'Compress Image', resize: 'Resize Pixel', passport: 'Passport / CNIC Photo', crop: 'Crop', convert: 'Convert', edit: 'Edit', bg: 'Background', enhance: 'Enhance', pdf: 'PDF Tools' },
  ur: { compress: 'تصویر کمپریس', resize: 'پکسل سائز', passport: 'پاسپورٹ / شناختی کارڈ فوٹو', crop: 'کراپ', convert: 'کنورٹ', edit: 'ایڈٹ', bg: 'بیک گراؤنڈ', enhance: 'HD بہتر', pdf: 'PDF ٹولز' },
};

export interface Dict {
  tagline: string; privacy: string; s1: string; s2: string; s3: string;
  dropTitle: string; dropRelease: string; dropSub: string;
  target: string; compress: string; working: string; cancel: string; download: string; again: string; change: string;
  width: string; height: string; advanced: string; format: string; mUnder: string; mClosest: string; lock: string; tol: string;
  presets: string; unverified: string; missed: string; badFile: string; badKB: string;
  original: string; result: string; compare: string; removed: string; scanNote: string; attempt: string;
  ready: string; analyzing: string; saved: string; floor: string; failed: string; images: string;
  doc: string; zoom: string; guideHint: string; bgLabel: string; bgKeep: string; bgWhite: string; bgBlue: string; bgGrey: string;
  bgRemove: string; bgCustom: string; bgTol: string; bgNote: string; sheet: string; enhanceNote: string;
  pages: string; addPdf: string; addText: string; addSig: string; clickPlace: string; textPh: string; save: string;
  rotate: string; remove: string; fontSize: string; colour: string; loadingPages: string; latinNote: string; noMarkRot: string;
  saved2: string; sigWidth: string; marksHere: string; pickImage: string; none: string;
}

export const T: Record<Locale, Dict> = {
  en: {
    tagline: 'Exactly the size you need.',
    privacy: 'Processed on your device. Nothing is uploaded.',
    s1: 'Choose a file', s2: 'Set the size', s3: 'Download',
    dropTitle: 'Drop Image or PDF here', dropRelease: 'Release to compress', dropSub: 'or click to browse, or paste with Ctrl+V',
    target: 'Target size', compress: 'Compress Now', working: 'Working…', cancel: 'Cancel', download: 'Download File', again: 'Start over', change: 'Change',
    width: 'Width px', height: 'Height px', advanced: 'Advanced', format: 'Format', mUnder: 'Under target', mClosest: 'Closest to target', lock: 'Lock pixel size', tol: 'Tolerance',
    presets: 'Presets', unverified: 'Starter values. Confirm on the official portal before submitting.',
    missed: 'The target is not reachable without heavy quality loss. This is the smallest result.',
    badFile: 'Please choose a supported file.', badKB: 'Enter a target between 5 KB and 50 MB.',
    original: 'Original', result: 'Kibi', compare: 'Compare', removed: 'Removed: EXIF, GPS and camera data.',
    scanNote: 'Scan mode: page text is no longer selectable.', attempt: 'Attempt',
    ready: 'Ready', analyzing: 'Analyzing…', saved: 'Saved', floor: 'Quality floor reached', failed: 'Something went wrong', images: 'images',
    doc: 'Document', zoom: 'Zoom', guideHint: 'Drag the photo and align the head between the two lines.',
    bgLabel: 'Background', bgKeep: 'Original', bgWhite: 'White', bgBlue: 'Blue', bgGrey: 'Grey', bgRemove: 'Remove', bgCustom: 'Custom',
    bgTol: 'Background tolerance', bgNote: 'Works best on plain, evenly lit backgrounds.',
    sheet: 'Download 4×6 print sheet',
    enhanceNote: 'Smooth upscale with sharpening. It does not invent new detail like AI.',
    pages: 'Pages', addPdf: 'Add another PDF', addText: 'Add text', addSig: 'Add signature image', clickPlace: 'Click on the page to place it.',
    textPh: 'Type text', save: 'Save PDF', rotate: 'Rotate', remove: 'Remove', fontSize: 'Size', colour: 'Colour',
    loadingPages: 'Loading pages…', latinNote: 'Text supports English letters only.', noMarkRot: 'Text and images cannot be added to a rotated page.',
    saved2: 'Saved', sigWidth: 'Width', marksHere: 'Added to this page', pickImage: 'Choose image', none: 'None',
  },
  ur: {
    tagline: 'بالکل وہی سائز جو آپ کو چاہیے۔',
    privacy: 'فائل آپ کے آلے پر ہی پروسیس ہوتی ہے۔ کچھ اپ لوڈ نہیں ہوتا۔',
    s1: 'فائل منتخب کریں', s2: 'سائز مقرر کریں', s3: 'ڈاؤن لوڈ',
    dropTitle: 'تصویر یا PDF یہاں ڈالیں', dropRelease: 'کمپریس کرنے کے لیے چھوڑ دیں', dropSub: 'یا کلک کریں، یا Ctrl+V سے پیسٹ کریں',
    target: 'ہدفی سائز', compress: 'ابھی کمپریس کریں', working: 'کام جاری ہے…', cancel: 'منسوخ', download: 'فائل ڈاؤن لوڈ کریں', again: 'نئی فائل', change: 'تبدیل کریں',
    width: 'چوڑائی px', height: 'اونچائی px', advanced: 'مزید سیٹنگز', format: 'فارمیٹ', mUnder: 'ہدف سے کم', mClosest: 'ہدف کے قریب ترین', lock: 'پکسل سائز مقفل', tol: 'رواداری',
    presets: 'پری سیٹس', unverified: 'ابتدائی اقدار ہیں۔ جمع کرانے سے پہلے سرکاری پورٹل پر تصدیق کریں۔',
    missed: 'معیار کو بہت گرائے بغیر ہدف تک پہنچنا ممکن نہیں۔ یہ سب سے چھوٹا نتیجہ ہے۔',
    badFile: 'براہ کرم درست فائل منتخب کریں۔', badKB: '5 KB سے 50 MB کے درمیان ہدف لکھیں۔',
    original: 'اصل', result: 'کیبی', compare: 'موازنہ', removed: 'ہٹایا گیا: EXIF، GPS اور کیمرا ڈیٹا۔',
    scanNote: 'اسکین موڈ: صفحات کا متن اب منتخب نہیں ہو سکے گا۔', attempt: 'کوشش',
    ready: 'تیار', analyzing: 'جانچ جاری ہے…', saved: 'بچت', floor: 'معیار کی حد آ گئی', failed: 'کچھ غلط ہو گیا', images: 'تصاویر',
    doc: 'دستاویز', zoom: 'زوم', guideHint: 'تصویر کو گھسیٹیں اور سر کو دونوں لائنوں کے درمیان رکھیں۔',
    bgLabel: 'بیک گراؤنڈ', bgKeep: 'اصل', bgWhite: 'سفید', bgBlue: 'نیلا', bgGrey: 'سرمئی', bgRemove: 'ہٹائیں', bgCustom: 'اپنا رنگ',
    bgTol: 'بیک گراؤنڈ رواداری', bgNote: 'سادہ اور یکساں روشنی والے بیک گراؤنڈ پر بہترین کام کرتا ہے۔',
    sheet: '4×6 پرنٹ شیٹ ڈاؤن لوڈ کریں',
    enhanceNote: 'ہموار اپ اسکیل اور شارپننگ۔ یہ AI کی طرح نئی تفصیل نہیں بناتا۔',
    pages: 'صفحات', addPdf: 'ایک اور PDF شامل کریں', addText: 'متن شامل کریں', addSig: 'دستخط کی تصویر شامل کریں', clickPlace: 'رکھنے کے لیے صفحے پر کلک کریں۔',
    textPh: 'متن لکھیں', save: 'PDF محفوظ کریں', rotate: 'گھمائیں', remove: 'ہٹائیں', fontSize: 'سائز', colour: 'رنگ',
    loadingPages: 'صفحات لوڈ ہو رہے ہیں…', latinNote: 'متن میں صرف انگریزی حروف چل سکتے ہیں۔', noMarkRot: 'گھمائے ہوئے صفحے پر متن یا تصویر شامل نہیں ہو سکتی۔',
    saved2: 'محفوظ ہو گئی', sigWidth: 'چوڑائی', marksHere: 'اس صفحے پر شامل کیے گئے', pickImage: 'تصویر منتخب کریں', none: 'کوئی نہیں',
  },
};