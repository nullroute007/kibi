import { EXTRA_INFO, EXTRA_MEGA } from './extra';

export type Tool =
  | 'compress' | 'resize' | 'passport' | 'crop' | 'convert' | 'edit' | 'bg' | 'enhance' | 'pdf'
  | 'batch' | 'sign' | 'merge' | 'split' | 'ocr' | 'qr' | 'video';
export interface Mode { tool: Tool; sub?: string }
export type Locale = 'en' | 'ur';

export interface Bi { en: string; ur: string }
const b = (en: string, ur: string): Bi => ({ en, ur });

export interface MegaItem { label: Bi; icon: string; mode: Mode }
export interface MegaGroup { title: Bi; items: MegaItem[] }

const BASE: MegaGroup[] = [
  {
    title: b('Optimize', 'بہتر بنائیں'),
    items: [
      { label: b('Compress image', 'تصویر کمپریس'), icon: '↯', mode: { tool: 'compress' } },
      { label: b('Batch compress (ZIP)', 'کئی تصاویر (ZIP)'), icon: '▦', mode: { tool: 'batch' } },
      { label: b('Upscale to 4K', '4K تک بڑا کریں'), icon: '▲', mode: { tool: 'enhance', sub: '3840' } },
      { label: b('Upscale to 8K', '8K تک بڑا کریں'), icon: '▲', mode: { tool: 'enhance', sub: '7680' } },
      { label: b('Change background', 'بیک گراؤنڈ بدلیں'), icon: '◐', mode: { tool: 'bg', sub: 'white' } },
      { label: b('Remove background', 'بیک گراؤنڈ ہٹائیں'), icon: '◌', mode: { tool: 'bg', sub: 'remove' } },
    ],
  },
  {
    title: b('Modify', 'تبدیلی'),
    items: [
      { label: b('Resize image', 'سائز بدلیں'), icon: '⤡', mode: { tool: 'resize' } },
      { label: b('Crop square', 'چوکور کراپ'), icon: '⌗', mode: { tool: 'crop', sub: '1:1' } },
      { label: b('Crop 16:9', '16:9 کراپ'), icon: '⌗', mode: { tool: 'crop', sub: '16:9' } },
      { label: b('Rotate', 'گھمائیں'), icon: '↻', mode: { tool: 'edit', sub: 'rotate' } },
      { label: b('Flip', 'الٹائیں'), icon: '⇋', mode: { tool: 'edit', sub: 'flip' } },
      { label: b('Black & white', 'بلیک اینڈ وائٹ'), icon: '◑', mode: { tool: 'edit', sub: 'gray' } },
    ],
  },
  {
    title: b('Create', 'بنائیں'),
    items: [
      { label: b('Passport / CNIC photo', 'پاسپورٹ / شناختی کارڈ فوٹو'), icon: 'ID', mode: { tool: 'passport' } },
      { label: b('Pakistan forms (PPSC · FPSC · NTS · NADRA)', 'پاکستانی فارم'), icon: 'PK', mode: { tool: 'passport', sub: 'pk' } },
      { label: b('Images to PDF', 'تصاویر سے PDF'), icon: 'PDF', mode: { tool: 'pdf', sub: 'images' } },
    ],
  },
  {
    title: b('Convert', 'کنورٹ'),
    items: [
      { label: b('ICNS / ICO to JPG', 'ICNS / ICO سے JPG'), icon: '⇄', mode: { tool: 'convert', sub: 'icns' } },
      { label: b('To JPG', 'JPG میں'), icon: '⇄', mode: { tool: 'convert', sub: 'jpeg' } },
      { label: b('To PNG', 'PNG میں'), icon: '⇄', mode: { tool: 'convert', sub: 'png' } },
      { label: b('To WebP', 'WebP میں'), icon: '⇄', mode: { tool: 'convert', sub: 'webp' } },
    ],
  },
  {
    title: b('PDF', 'PDF'),
    items: [
      { label: b('Edit PDF', 'PDF ایڈٹ'), icon: '✎', mode: { tool: 'pdf', sub: 'edit' } },
      { label: b('Compress PDF', 'PDF کمپریس'), icon: '↯', mode: { tool: 'pdf', sub: 'compress' } },
    ],
  },
];

function mergeGroups(base: MegaGroup[], extra: MegaGroup[]): MegaGroup[] {
  const out = base.map((g) => ({ ...g, items: [...g.items] }));
  for (const g of extra) {
    const t = out.find((x) => x.title.en === g.title.en);
    if (t) t.items.push(...g.items); else out.push(g);
  }
  return out;
}
export const MEGA: MegaGroup[] = mergeGroups(BASE, EXTRA_MEGA);

export const HDR: Record<Locale, Record<string, string>> = {
  en: { compress: 'Compress IMAGE', resize: 'Resize IMAGE', crop: 'Crop IMAGE', passport: 'Passport PHOTO', pdfedit: 'Edit PDF', more: 'More tools' },
  ur: { compress: 'تصویر کمپریس', resize: 'سائز بدلیں', crop: 'کراپ', passport: 'پاسپورٹ فوٹو', pdfedit: 'PDF ایڈٹ', more: 'مزید ٹولز' },
};

interface Info { title: string; desc: string }
const INFO: Record<string, Record<Locale, Info>> = {
  compress: {
    en: { title: 'Compress Image', desc: 'Make your image smaller. Type the exact size you need, like 100 KB.' },
    ur: { title: 'تصویر کمپریس کریں', desc: 'تصویر چھوٹی کریں۔ بالکل وہی سائز لکھیں جو چاہیے، جیسے 100 KB۔' },
  },
  batch: {
    en: { title: 'Batch Compress (ZIP)', desc: 'Compress up to 20 images at once and download them in one ZIP file.' },
    ur: { title: 'کئی تصاویر ایک ساتھ (ZIP)', desc: '20 تک تصاویر ایک ساتھ کمپریس کریں اور ایک ZIP میں ڈاؤن لوڈ کریں۔' },
  },
  resize: {
    en: { title: 'Resize Image', desc: 'Pick a size like 1200×630 or 1080×1080, or type your own.' },
    ur: { title: 'تصویر کا سائز بدلیں', desc: '1200×630 یا 1080×1080 جیسا سائز چنیں، یا اپنا لکھیں۔' },
  },
  passport: {
    en: { title: 'Passport / CNIC Photo', desc: 'Make a passport-size photo with the right size and background.' },
    ur: { title: 'پاسپورٹ / شناختی کارڈ فوٹو', desc: 'درست سائز اور بیک گراؤنڈ کے ساتھ پاسپورٹ فوٹو بنائیں۔' },
  },
  'passport:pk': {
    en: { title: 'Pakistan Form Photo', desc: 'One-click sizes for PPSC, FPSC, NTS and NADRA. Starter values: confirm on the official portal.' },
    ur: { title: 'پاکستانی فارم فوٹو', desc: 'PPSC، FPSC، NTS اور NADRA کے لیے ایک کلک سائز۔ ابتدائی اقدار ہیں، سرکاری پورٹل پر تصدیق کریں۔' },
  },
  crop: {
    en: { title: 'Crop Image', desc: 'Cut your photo to a square, 4:3 or 16:9 frame.' },
    ur: { title: 'تصویر کراپ کریں', desc: 'تصویر کو چوکور، 4:3 یا 16:9 فریم میں کاٹیں۔' },
  },
  convert: {
    en: { title: 'Convert Image', desc: 'Change the format to JPG, PNG or WebP.' },
    ur: { title: 'تصویر کنورٹ کریں', desc: 'فارمیٹ JPG، PNG یا WebP میں بدلیں۔' },
  },
  'convert:icns': {
    en: { title: 'ICNS / ICO to JPG', desc: 'Turn a Mac or Windows icon file into a normal JPG.' },
    ur: { title: 'ICNS / ICO سے JPG', desc: 'میک یا ونڈوز آئیکن فائل کو عام JPG بنائیں۔' },
  },
  edit: {
    en: { title: 'Edit Image', desc: 'Rotate, flip or make your photo black and white.' },
    ur: { title: 'تصویر ایڈٹ کریں', desc: 'تصویر گھمائیں، الٹائیں یا بلیک اینڈ وائٹ کریں۔' },
  },
  bg: {
    en: { title: 'Background', desc: 'Change the background colour or remove it completely.' },
    ur: { title: 'بیک گراؤنڈ', desc: 'بیک گراؤنڈ کا رنگ بدلیں یا مکمل ہٹا دیں۔' },
  },
  enhance: {
    en: { title: 'Upscale to HD / 4K / 8K', desc: 'Make your image bigger and sharper.' },
    ur: { title: 'HD / 4K / 8K اپ اسکیل', desc: 'تصویر کو بڑا اور زیادہ شارپ کریں۔' },
  },
  pdf: {
    en: { title: 'PDF Tools', desc: 'Edit text, compress, or turn images into a PDF.' },
    ur: { title: 'PDF ٹولز', desc: 'متن ایڈٹ کریں، کمپریس کریں یا تصاویر سے PDF بنائیں۔' },
  },
  'pdf:edit': {
    en: { title: 'Edit PDF', desc: 'Click any text to change it. Add text, images and signatures.' },
    ur: { title: 'PDF ایڈٹ کریں', desc: 'کسی بھی متن پر کلک کر کے بدلیں۔ متن، تصویر اور دستخط شامل کریں۔' },
  },
  'pdf:compress': {
    en: { title: 'Compress PDF', desc: 'Make your PDF smaller. Type the size you need.' },
    ur: { title: 'PDF کمپریس کریں', desc: 'PDF چھوٹی کریں۔ جو سائز چاہیے لکھیں۔' },
  },
  'pdf:images': {
    en: { title: 'Images to PDF', desc: 'Put many images into one PDF under the size you need.' },
    ur: { title: 'تصاویر سے PDF', desc: 'کئی تصاویر کو ایک PDF میں ڈالیں، مطلوبہ سائز کے اندر۔' },
  },
};
const ALL_INFO: Record<string, Record<Locale, Info>> = { ...INFO, ...EXTRA_INFO };

export function infoFor(m: Mode, l: Locale): Info {
  const key = m.sub && ALL_INFO[`${m.tool}:${m.sub}`] ? `${m.tool}:${m.sub}` : m.tool;
  return (ALL_INFO[key] ?? ALL_INFO.compress)[l];
}

export const UI = {
  en: {
    select: 'Select file', orDrop: 'or drop it here',
    social: 'Social', screen: 'Screen', square: 'Square', web: 'Web', scale: 'Scale',
    fill: 'Fill (crop)', fit: 'Fit (whole photo)', pickSize: 'Pick a size first.', custom: 'Custom size',
  },
  ur: {
    select: 'فائل منتخب کریں', orDrop: 'یا یہاں ڈالیں',
    social: 'سوشل', screen: 'اسکرین', square: 'چوکور', web: 'ویب', scale: 'فیصد',
    fill: 'بھریں (کراپ)', fit: 'پوری تصویر', pickSize: 'پہلے سائز چنیں۔', custom: 'اپنا سائز',
  },
} as const;