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
    title: b('Optimize', 'Ø¨ÛØªØ± Ø¨Ù†Ø§Ø¦ÛŒÚº'),
    items: [
      { label: b('Compress image', 'ØªØµÙˆÛŒØ± Ú©Ù…Ù¾Ø±ÛŒØ³'), icon: 'â†¯', mode: { tool: 'compress' } },
      { label: b('Batch compress (ZIP)', 'Ú©Ø¦ÛŒ ØªØµØ§ÙˆÛŒØ± (ZIP)'), icon: 'â–¦', mode: { tool: 'batch' } },
      { label: b('Upscale to 4K', '4K ØªÚ© Ø¨Ú‘Ø§ Ú©Ø±ÛŒÚº'), icon: 'â–²', mode: { tool: 'enhance', sub: '3840' } },
      { label: b('Upscale to 8K', '8K ØªÚ© Ø¨Ú‘Ø§ Ú©Ø±ÛŒÚº'), icon: 'â–²', mode: { tool: 'enhance', sub: '7680' } },
      { label: b('Change background', 'Ø¨ÛŒÚ© Ú¯Ø±Ø§Ø¤Ù†Úˆ Ø¨Ø¯Ù„ÛŒÚº'), icon: 'â—', mode: { tool: 'bg', sub: 'white' } },
      { label: b('Remove background', 'Ø¨ÛŒÚ© Ú¯Ø±Ø§Ø¤Ù†Úˆ ÛÙ¹Ø§Ø¦ÛŒÚº'), icon: 'â—Œ', mode: { tool: 'bg', sub: 'remove' } },
    ],
  },
  {
    title: b('Modify', 'ØªØ¨Ø¯ÛŒÙ„ÛŒ'),
    items: [
      { label: b('Resize image', 'Ø³Ø§Ø¦Ø² Ø¨Ø¯Ù„ÛŒÚº'), icon: 'â¤¡', mode: { tool: 'resize' } },
      { label: b('Crop square', 'Ú†ÙˆÚ©ÙˆØ± Ú©Ø±Ø§Ù¾'), icon: 'âŒ—', mode: { tool: 'crop', sub: '1:1' } },
      { label: b('Crop 16:9', '16:9 Ú©Ø±Ø§Ù¾'), icon: 'âŒ—', mode: { tool: 'crop', sub: '16:9' } },
      { label: b('Rotate', 'Ú¯Ú¾Ù…Ø§Ø¦ÛŒÚº'), icon: 'â†»', mode: { tool: 'edit', sub: 'rotate' } },
      { label: b('Flip', 'Ø§Ù„Ù¹Ø§Ø¦ÛŒÚº'), icon: 'â‡‹', mode: { tool: 'edit', sub: 'flip' } },
      { label: b('Black & white', 'Ø¨Ù„ÛŒÚ© Ø§ÛŒÙ†Úˆ ÙˆØ§Ø¦Ù¹'), icon: 'â—‘', mode: { tool: 'edit', sub: 'gray' } },
    ],
  },
  {
    title: b('Create', 'Ø¨Ù†Ø§Ø¦ÛŒÚº'),
    items: [
      { label: b('Passport / CNIC photo', 'Ù¾Ø§Ø³Ù¾ÙˆØ±Ù¹ / Ø´Ù†Ø§Ø®ØªÛŒ Ú©Ø§Ø±Úˆ ÙÙˆÙ¹Ùˆ'), icon: 'ID', mode: { tool: 'passport' } },
      { label: b('Pakistan forms (PPSC Â· FPSC Â· NTS Â· NADRA)', 'Ù¾Ø§Ú©Ø³ØªØ§Ù†ÛŒ ÙØ§Ø±Ù…'), icon: 'PK', mode: { tool: 'passport', sub: 'pk' } },
      { label: b('Images to PDF', 'ØªØµØ§ÙˆÛŒØ± Ø³Û’ PDF'), icon: 'PDF', mode: { tool: 'pdf', sub: 'images' } },
    ],
  },
  {
    title: b('Convert', 'Ú©Ù†ÙˆØ±Ù¹'),
    items: [
      { label: b('ICNS / ICO to JPG', 'ICNS / ICO Ø³Û’ JPG'), icon: 'â‡„', mode: { tool: 'convert', sub: 'icns' } },
      { label: b('To JPG', 'JPG Ù…ÛŒÚº'), icon: 'â‡„', mode: { tool: 'convert', sub: 'jpeg' } },
      { label: b('To PNG', 'PNG Ù…ÛŒÚº'), icon: 'â‡„', mode: { tool: 'convert', sub: 'png' } },
      { label: b('To WebP', 'WebP Ù…ÛŒÚº'), icon: 'â‡„', mode: { tool: 'convert', sub: 'webp' } },
    ],
  },
  {
    title: b('PDF', 'PDF'),
    items: [
      { label: b('Edit PDF', 'PDF Ø§ÛŒÚˆÙ¹'), icon: 'âœŽ', mode: { tool: 'pdf', sub: 'edit' } },
      { label: b('Compress PDF', 'PDF Ú©Ù…Ù¾Ø±ÛŒØ³'), icon: 'â†¯', mode: { tool: 'pdf', sub: 'compress' } },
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
  ur: { compress: 'ØªØµÙˆÛŒØ± Ú©Ù…Ù¾Ø±ÛŒØ³', resize: 'Ø³Ø§Ø¦Ø² Ø¨Ø¯Ù„ÛŒÚº', crop: 'Ú©Ø±Ø§Ù¾', passport: 'Ù¾Ø§Ø³Ù¾ÙˆØ±Ù¹ ÙÙˆÙ¹Ùˆ', pdfedit: 'PDF Ø§ÛŒÚˆÙ¹', more: 'Ù…Ø²ÛŒØ¯ Ù¹ÙˆÙ„Ø²' },
};

interface Info { title: string; desc: string }
const INFO: Record<string, Record<Locale, Info>> = {
  compress: {
    en: { title: 'Compress Image', desc: 'Make your image smaller. Type the exact size you need, like 100 KB.' },
    ur: { title: 'ØªØµÙˆÛŒØ± Ú©Ù…Ù¾Ø±ÛŒØ³ Ú©Ø±ÛŒÚº', desc: 'ØªØµÙˆÛŒØ± Ú†Ú¾ÙˆÙ¹ÛŒ Ú©Ø±ÛŒÚºÛ” Ø¨Ø§Ù„Ú©Ù„ ÙˆÛÛŒ Ø³Ø§Ø¦Ø² Ù„Ú©Ú¾ÛŒÚº Ø¬Ùˆ Ú†Ø§ÛÛŒÛ’ØŒ Ø¬ÛŒØ³Û’ 100 KBÛ”' },
  },
  batch: {
    en: { title: 'Batch Compress (ZIP)', desc: 'Compress up to 20 images at once and download them in one ZIP file.' },
    ur: { title: 'Ú©Ø¦ÛŒ ØªØµØ§ÙˆÛŒØ± Ø§ÛŒÚ© Ø³Ø§ØªÚ¾ (ZIP)', desc: '20 ØªÚ© ØªØµØ§ÙˆÛŒØ± Ø§ÛŒÚ© Ø³Ø§ØªÚ¾ Ú©Ù…Ù¾Ø±ÛŒØ³ Ú©Ø±ÛŒÚº Ø§ÙˆØ± Ø§ÛŒÚ© ZIP Ù…ÛŒÚº ÚˆØ§Ø¤Ù† Ù„ÙˆÚˆ Ú©Ø±ÛŒÚºÛ”' },
  },
  resize: {
    en: { title: 'Resize Image', desc: 'Pick a size like 1200Ã—630 or 1080Ã—1080, or type your own.' },
    ur: { title: 'ØªØµÙˆÛŒØ± Ú©Ø§ Ø³Ø§Ø¦Ø² Ø¨Ø¯Ù„ÛŒÚº', desc: '1200Ã—630 ÛŒØ§ 1080Ã—1080 Ø¬ÛŒØ³Ø§ Ø³Ø§Ø¦Ø² Ú†Ù†ÛŒÚºØŒ ÛŒØ§ Ø§Ù¾Ù†Ø§ Ù„Ú©Ú¾ÛŒÚºÛ”' },
  },
  passport: {
    en: { title: 'Passport / CNIC Photo', desc: 'Make a passport-size photo with the right size and background.' },
    ur: { title: 'Ù¾Ø§Ø³Ù¾ÙˆØ±Ù¹ / Ø´Ù†Ø§Ø®ØªÛŒ Ú©Ø§Ø±Úˆ ÙÙˆÙ¹Ùˆ', desc: 'Ø¯Ø±Ø³Øª Ø³Ø§Ø¦Ø² Ø§ÙˆØ± Ø¨ÛŒÚ© Ú¯Ø±Ø§Ø¤Ù†Úˆ Ú©Û’ Ø³Ø§ØªÚ¾ Ù¾Ø§Ø³Ù¾ÙˆØ±Ù¹ ÙÙˆÙ¹Ùˆ Ø¨Ù†Ø§Ø¦ÛŒÚºÛ”' },
  },
  'passport:pk': {
    en: { title: 'Pakistan Form Photo', desc: 'One-click sizes for PPSC, FPSC, NTS and NADRA. Starter values: confirm on the official portal.' },
    ur: { title: 'Ù¾Ø§Ú©Ø³ØªØ§Ù†ÛŒ ÙØ§Ø±Ù… ÙÙˆÙ¹Ùˆ', desc: 'PPSCØŒ FPSCØŒ NTS Ø§ÙˆØ± NADRA Ú©Û’ Ù„ÛŒÛ’ Ø§ÛŒÚ© Ú©Ù„Ú© Ø³Ø§Ø¦Ø²Û” Ø§Ø¨ØªØ¯Ø§Ø¦ÛŒ Ø§Ù‚Ø¯Ø§Ø± ÛÛŒÚºØŒ Ø³Ø±Ú©Ø§Ø±ÛŒ Ù¾ÙˆØ±Ù¹Ù„ Ù¾Ø± ØªØµØ¯ÛŒÙ‚ Ú©Ø±ÛŒÚºÛ”' },
  },
  crop: {
    en: { title: 'Crop Image', desc: 'Cut your photo to a square, 4:3 or 16:9 frame.' },
    ur: { title: 'ØªØµÙˆÛŒØ± Ú©Ø±Ø§Ù¾ Ú©Ø±ÛŒÚº', desc: 'ØªØµÙˆÛŒØ± Ú©Ùˆ Ú†ÙˆÚ©ÙˆØ±ØŒ 4:3 ÛŒØ§ 16:9 ÙØ±ÛŒÙ… Ù…ÛŒÚº Ú©Ø§Ù¹ÛŒÚºÛ”' },
  },
  convert: {
    en: { title: 'Convert Image', desc: 'Change the format to JPG, PNG or WebP.' },
    ur: { title: 'ØªØµÙˆÛŒØ± Ú©Ù†ÙˆØ±Ù¹ Ú©Ø±ÛŒÚº', desc: 'ÙØ§Ø±Ù…ÛŒÙ¹ JPGØŒ PNG ÛŒØ§ WebP Ù…ÛŒÚº Ø¨Ø¯Ù„ÛŒÚºÛ”' },
  },
  'convert:icns': {
    en: { title: 'ICNS / ICO to JPG', desc: 'Turn a Mac or Windows icon file into a normal JPG.' },
    ur: { title: 'ICNS / ICO Ø³Û’ JPG', desc: 'Ù…ÛŒÚ© ÛŒØ§ ÙˆÙ†ÚˆÙˆØ² Ø¢Ø¦ÛŒÚ©Ù† ÙØ§Ø¦Ù„ Ú©Ùˆ Ø¹Ø§Ù… JPG Ø¨Ù†Ø§Ø¦ÛŒÚºÛ”' },
  },
  edit: {
    en: { title: 'Edit Image', desc: 'Rotate, flip or make your photo black and white.' },
    ur: { title: 'ØªØµÙˆÛŒØ± Ø§ÛŒÚˆÙ¹ Ú©Ø±ÛŒÚº', desc: 'ØªØµÙˆÛŒØ± Ú¯Ú¾Ù…Ø§Ø¦ÛŒÚºØŒ Ø§Ù„Ù¹Ø§Ø¦ÛŒÚº ÛŒØ§ Ø¨Ù„ÛŒÚ© Ø§ÛŒÙ†Úˆ ÙˆØ§Ø¦Ù¹ Ú©Ø±ÛŒÚºÛ”' },
  },
  bg: {
    en: { title: 'Background', desc: 'Change the background colour or remove it completely.' },
    ur: { title: 'Ø¨ÛŒÚ© Ú¯Ø±Ø§Ø¤Ù†Úˆ', desc: 'Ø¨ÛŒÚ© Ú¯Ø±Ø§Ø¤Ù†Úˆ Ú©Ø§ Ø±Ù†Ú¯ Ø¨Ø¯Ù„ÛŒÚº ÛŒØ§ Ù…Ú©Ù…Ù„ ÛÙ¹Ø§ Ø¯ÛŒÚºÛ”' },
  },
  enhance: {
    en: { title: 'Upscale to HD / 4K / 8K', desc: 'Make your image bigger and sharper.' },
    ur: { title: 'HD / 4K / 8K Ø§Ù¾ Ø§Ø³Ú©ÛŒÙ„', desc: 'ØªØµÙˆÛŒØ± Ú©Ùˆ Ø¨Ú‘Ø§ Ø§ÙˆØ± Ø²ÛŒØ§Ø¯Û Ø´Ø§Ø±Ù¾ Ú©Ø±ÛŒÚºÛ”' },
  },
  pdf: {
    en: { title: 'PDF Tools', desc: 'Edit text, compress, or turn images into a PDF.' },
    ur: { title: 'PDF Ù¹ÙˆÙ„Ø²', desc: 'Ù…ØªÙ† Ø§ÛŒÚˆÙ¹ Ú©Ø±ÛŒÚºØŒ Ú©Ù…Ù¾Ø±ÛŒØ³ Ú©Ø±ÛŒÚº ÛŒØ§ ØªØµØ§ÙˆÛŒØ± Ø³Û’ PDF Ø¨Ù†Ø§Ø¦ÛŒÚºÛ”' },
  },
  'pdf:edit': {
    en: { title: 'Edit PDF', desc: 'Click any text to change it. Add text, images and signatures.' },
    ur: { title: 'PDF Ø§ÛŒÚˆÙ¹ Ú©Ø±ÛŒÚº', desc: 'Ú©Ø³ÛŒ Ø¨Ú¾ÛŒ Ù…ØªÙ† Ù¾Ø± Ú©Ù„Ú© Ú©Ø± Ú©Û’ Ø¨Ø¯Ù„ÛŒÚºÛ” Ù…ØªÙ†ØŒ ØªØµÙˆÛŒØ± Ø§ÙˆØ± Ø¯Ø³ØªØ®Ø· Ø´Ø§Ù…Ù„ Ú©Ø±ÛŒÚºÛ”' },
  },
  'pdf:compress': {
    en: { title: 'Compress PDF', desc: 'Make your PDF smaller. Type the size you need.' },
    ur: { title: 'PDF Ú©Ù…Ù¾Ø±ÛŒØ³ Ú©Ø±ÛŒÚº', desc: 'PDF Ú†Ú¾ÙˆÙ¹ÛŒ Ú©Ø±ÛŒÚºÛ” Ø¬Ùˆ Ø³Ø§Ø¦Ø² Ú†Ø§ÛÛŒÛ’ Ù„Ú©Ú¾ÛŒÚºÛ”' },
  },
  'pdf:images': {
    en: { title: 'Images to PDF', desc: 'Put many images into one PDF under the size you need.' },
    ur: { title: 'ØªØµØ§ÙˆÛŒØ± Ø³Û’ PDF', desc: 'Ú©Ø¦ÛŒ ØªØµØ§ÙˆÛŒØ± Ú©Ùˆ Ø§ÛŒÚ© PDF Ù…ÛŒÚº ÚˆØ§Ù„ÛŒÚºØŒ Ù…Ø·Ù„ÙˆØ¨Û Ø³Ø§Ø¦Ø² Ú©Û’ Ø§Ù†Ø¯Ø±Û”' },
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
    select: 'ÙØ§Ø¦Ù„ Ù…Ù†ØªØ®Ø¨ Ú©Ø±ÛŒÚº', orDrop: 'ÛŒØ§ ÛŒÛØ§Úº ÚˆØ§Ù„ÛŒÚº',
    social: 'Ø³ÙˆØ´Ù„', screen: 'Ø§Ø³Ú©Ø±ÛŒÙ†', square: 'Ú†ÙˆÚ©ÙˆØ±', web: 'ÙˆÛŒØ¨', scale: 'ÙÛŒØµØ¯',
    fill: 'Ø¨Ú¾Ø±ÛŒÚº (Ú©Ø±Ø§Ù¾)', fit: 'Ù¾ÙˆØ±ÛŒ ØªØµÙˆÛŒØ±', pickSize: 'Ù¾ÛÙ„Û’ Ø³Ø§Ø¦Ø² Ú†Ù†ÛŒÚºÛ”', custom: 'Ø§Ù¾Ù†Ø§ Ø³Ø§Ø¦Ø²',
  },
} as const;
