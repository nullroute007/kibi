import type { Locale } from './tools';

export const NAV: Record<Locale, Record<string, string>> = {
  en: { compress: 'Compress Image', resize: 'Resize Pixel', passport: 'Passport / CNIC Photo', crop: 'Crop', convert: 'Convert', edit: 'Edit', bg: 'Background', enhance: 'Enhance', pdf: 'PDF Tools' },
  ur: { compress: 'ØªØµÙˆÛŒØ± Ú©Ù…Ù¾Ø±ÛŒØ³', resize: 'Ù¾Ú©Ø³Ù„ Ø³Ø§Ø¦Ø²', passport: 'Ù¾Ø§Ø³Ù¾ÙˆØ±Ù¹ / Ø´Ù†Ø§Ø®ØªÛŒ Ú©Ø§Ø±Úˆ ÙÙˆÙ¹Ùˆ', crop: 'Ú©Ø±Ø§Ù¾', convert: 'Ú©Ù†ÙˆØ±Ù¹', edit: 'Ø§ÛŒÚˆÙ¹', bg: 'Ø¨ÛŒÚ© Ú¯Ø±Ø§Ø¤Ù†Úˆ', enhance: 'HD Ø¨ÛØªØ±', pdf: 'PDF Ù¹ÙˆÙ„Ø²' },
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
    target: 'Target size', compress: 'Compress Now', working: 'Workingâ€¦', cancel: 'Cancel', download: 'Download File', again: 'Start over', change: 'Change',
    width: 'Width px', height: 'Height px', advanced: 'Advanced', format: 'Format', mUnder: 'Under target', mClosest: 'Closest to target', lock: 'Lock pixel size', tol: 'Tolerance',
    presets: 'Presets', unverified: 'Starter values. Confirm on the official portal before submitting.',
    missed: 'The target is not reachable without heavy quality loss. This is the smallest result.',
    badFile: 'Please choose a supported file.', badKB: 'Enter a target between 5 KB and 50 MB.',
    original: 'Original', result: 'Kibi', compare: 'Compare', removed: 'Removed: EXIF, GPS and camera data.',
    scanNote: 'Scan mode: page text is no longer selectable.', attempt: 'Attempt',
    ready: 'Ready', analyzing: 'Analyzingâ€¦', saved: 'Saved', floor: 'Quality floor reached', failed: 'Something went wrong', images: 'images',
    doc: 'Document', zoom: 'Zoom', guideHint: 'Drag the photo and align the head between the two lines.',
    bgLabel: 'Background', bgKeep: 'Original', bgWhite: 'White', bgBlue: 'Blue', bgGrey: 'Grey', bgRemove: 'Remove', bgCustom: 'Custom',
    bgTol: 'Background tolerance', bgNote: 'Works best on plain, evenly lit backgrounds.',
    sheet: 'Download 4Ã—6 print sheet',
    enhanceNote: 'Smooth upscale with sharpening. It does not invent new detail like AI.',
    pages: 'Pages', addPdf: 'Add another PDF', addText: 'Add text', addSig: 'Add signature image', clickPlace: 'Click on the page to place it.',
    textPh: 'Type text', save: 'Save PDF', rotate: 'Rotate', remove: 'Remove', fontSize: 'Size', colour: 'Colour',
    loadingPages: 'Loading pagesâ€¦', latinNote: 'Text supports English letters only.', noMarkRot: 'Text and images cannot be added to a rotated page.',
    saved2: 'Saved', sigWidth: 'Width', marksHere: 'Added to this page', pickImage: 'Choose image', none: 'None',
  },
  ur: {
    tagline: 'Ø¨Ø§Ù„Ú©Ù„ ÙˆÛÛŒ Ø³Ø§Ø¦Ø² Ø¬Ùˆ Ø¢Ù¾ Ú©Ùˆ Ú†Ø§ÛÛŒÛ’Û”',
    privacy: 'ÙØ§Ø¦Ù„ Ø¢Ù¾ Ú©Û’ Ø¢Ù„Û’ Ù¾Ø± ÛÛŒ Ù¾Ø±ÙˆØ³ÛŒØ³ ÛÙˆØªÛŒ ÛÛ’Û” Ú©Ú†Ú¾ Ø§Ù¾ Ù„ÙˆÚˆ Ù†ÛÛŒÚº ÛÙˆØªØ§Û”',
    s1: 'ÙØ§Ø¦Ù„ Ù…Ù†ØªØ®Ø¨ Ú©Ø±ÛŒÚº', s2: 'Ø³Ø§Ø¦Ø² Ù…Ù‚Ø±Ø± Ú©Ø±ÛŒÚº', s3: 'ÚˆØ§Ø¤Ù† Ù„ÙˆÚˆ',
    dropTitle: 'ØªØµÙˆÛŒØ± ÛŒØ§ PDF ÛŒÛØ§Úº ÚˆØ§Ù„ÛŒÚº', dropRelease: 'Ú©Ù…Ù¾Ø±ÛŒØ³ Ú©Ø±Ù†Û’ Ú©Û’ Ù„ÛŒÛ’ Ú†Ú¾ÙˆÚ‘ Ø¯ÛŒÚº', dropSub: 'ÛŒØ§ Ú©Ù„Ú© Ú©Ø±ÛŒÚºØŒ ÛŒØ§ Ctrl+V Ø³Û’ Ù¾ÛŒØ³Ù¹ Ú©Ø±ÛŒÚº',
    target: 'ÛØ¯ÙÛŒ Ø³Ø§Ø¦Ø²', compress: 'Ø§Ø¨Ú¾ÛŒ Ú©Ù…Ù¾Ø±ÛŒØ³ Ú©Ø±ÛŒÚº', working: 'Ú©Ø§Ù… Ø¬Ø§Ø±ÛŒ ÛÛ’â€¦', cancel: 'Ù…Ù†Ø³ÙˆØ®', download: 'ÙØ§Ø¦Ù„ ÚˆØ§Ø¤Ù† Ù„ÙˆÚˆ Ú©Ø±ÛŒÚº', again: 'Ù†Ø¦ÛŒ ÙØ§Ø¦Ù„', change: 'ØªØ¨Ø¯ÛŒÙ„ Ú©Ø±ÛŒÚº',
    width: 'Ú†ÙˆÚ‘Ø§Ø¦ÛŒ px', height: 'Ø§ÙˆÙ†Ú†Ø§Ø¦ÛŒ px', advanced: 'Ù…Ø²ÛŒØ¯ Ø³ÛŒÙ¹Ù†Ú¯Ø²', format: 'ÙØ§Ø±Ù…ÛŒÙ¹', mUnder: 'ÛØ¯Ù Ø³Û’ Ú©Ù…', mClosest: 'ÛØ¯Ù Ú©Û’ Ù‚Ø±ÛŒØ¨ ØªØ±ÛŒÙ†', lock: 'Ù¾Ú©Ø³Ù„ Ø³Ø§Ø¦Ø² Ù…Ù‚ÙÙ„', tol: 'Ø±ÙˆØ§Ø¯Ø§Ø±ÛŒ',
    presets: 'Ù¾Ø±ÛŒ Ø³ÛŒÙ¹Ø³', unverified: 'Ø§Ø¨ØªØ¯Ø§Ø¦ÛŒ Ø§Ù‚Ø¯Ø§Ø± ÛÛŒÚºÛ” Ø¬Ù…Ø¹ Ú©Ø±Ø§Ù†Û’ Ø³Û’ Ù¾ÛÙ„Û’ Ø³Ø±Ú©Ø§Ø±ÛŒ Ù¾ÙˆØ±Ù¹Ù„ Ù¾Ø± ØªØµØ¯ÛŒÙ‚ Ú©Ø±ÛŒÚºÛ”',
    missed: 'Ù…Ø¹ÛŒØ§Ø± Ú©Ùˆ Ø¨ÛØª Ú¯Ø±Ø§Ø¦Û’ Ø¨ØºÛŒØ± ÛØ¯Ù ØªÚ© Ù¾ÛÙ†Ú†Ù†Ø§ Ù…Ù…Ú©Ù† Ù†ÛÛŒÚºÛ” ÛŒÛ Ø³Ø¨ Ø³Û’ Ú†Ú¾ÙˆÙ¹Ø§ Ù†ØªÛŒØ¬Û ÛÛ’Û”',
    badFile: 'Ø¨Ø±Ø§Û Ú©Ø±Ù… Ø¯Ø±Ø³Øª ÙØ§Ø¦Ù„ Ù…Ù†ØªØ®Ø¨ Ú©Ø±ÛŒÚºÛ”', badKB: '5 KB Ø³Û’ 50 MB Ú©Û’ Ø¯Ø±Ù…ÛŒØ§Ù† ÛØ¯Ù Ù„Ú©Ú¾ÛŒÚºÛ”',
    original: 'Ø§ØµÙ„', result: 'Ú©ÛŒØ¨ÛŒ', compare: 'Ù…ÙˆØ§Ø²Ù†Û', removed: 'ÛÙ¹Ø§ÛŒØ§ Ú¯ÛŒØ§: EXIFØŒ GPS Ø§ÙˆØ± Ú©ÛŒÙ…Ø±Ø§ ÚˆÛŒÙ¹Ø§Û”',
    scanNote: 'Ø§Ø³Ú©ÛŒÙ† Ù…ÙˆÚˆ: ØµÙØ­Ø§Øª Ú©Ø§ Ù…ØªÙ† Ø§Ø¨ Ù…Ù†ØªØ®Ø¨ Ù†ÛÛŒÚº ÛÙˆ Ø³Ú©Û’ Ú¯Ø§Û”', attempt: 'Ú©ÙˆØ´Ø´',
    ready: 'ØªÛŒØ§Ø±', analyzing: 'Ø¬Ø§Ù†Ú† Ø¬Ø§Ø±ÛŒ ÛÛ’â€¦', saved: 'Ø¨Ú†Øª', floor: 'Ù…Ø¹ÛŒØ§Ø± Ú©ÛŒ Ø­Ø¯ Ø¢ Ú¯Ø¦ÛŒ', failed: 'Ú©Ú†Ú¾ ØºÙ„Ø· ÛÙˆ Ú¯ÛŒØ§', images: 'ØªØµØ§ÙˆÛŒØ±',
    doc: 'Ø¯Ø³ØªØ§ÙˆÛŒØ²', zoom: 'Ø²ÙˆÙ…', guideHint: 'ØªØµÙˆÛŒØ± Ú©Ùˆ Ú¯Ú¾Ø³ÛŒÙ¹ÛŒÚº Ø§ÙˆØ± Ø³Ø± Ú©Ùˆ Ø¯ÙˆÙ†ÙˆÚº Ù„Ø§Ø¦Ù†ÙˆÚº Ú©Û’ Ø¯Ø±Ù…ÛŒØ§Ù† Ø±Ú©Ú¾ÛŒÚºÛ”',
    bgLabel: 'Ø¨ÛŒÚ© Ú¯Ø±Ø§Ø¤Ù†Úˆ', bgKeep: 'Ø§ØµÙ„', bgWhite: 'Ø³ÙÛŒØ¯', bgBlue: 'Ù†ÛŒÙ„Ø§', bgGrey: 'Ø³Ø±Ù…Ø¦ÛŒ', bgRemove: 'ÛÙ¹Ø§Ø¦ÛŒÚº', bgCustom: 'Ø§Ù¾Ù†Ø§ Ø±Ù†Ú¯',
    bgTol: 'Ø¨ÛŒÚ© Ú¯Ø±Ø§Ø¤Ù†Úˆ Ø±ÙˆØ§Ø¯Ø§Ø±ÛŒ', bgNote: 'Ø³Ø§Ø¯Û Ø§ÙˆØ± ÛŒÚ©Ø³Ø§Úº Ø±ÙˆØ´Ù†ÛŒ ÙˆØ§Ù„Û’ Ø¨ÛŒÚ© Ú¯Ø±Ø§Ø¤Ù†Úˆ Ù¾Ø± Ø¨ÛØªØ±ÛŒÙ† Ú©Ø§Ù… Ú©Ø±ØªØ§ ÛÛ’Û”',
    sheet: '4Ã—6 Ù¾Ø±Ù†Ù¹ Ø´ÛŒÙ¹ ÚˆØ§Ø¤Ù† Ù„ÙˆÚˆ Ú©Ø±ÛŒÚº',
    enhanceNote: 'ÛÙ…ÙˆØ§Ø± Ø§Ù¾ Ø§Ø³Ú©ÛŒÙ„ Ø§ÙˆØ± Ø´Ø§Ø±Ù¾Ù†Ù†Ú¯Û” ÛŒÛ AI Ú©ÛŒ Ø·Ø±Ø­ Ù†Ø¦ÛŒ ØªÙØµÛŒÙ„ Ù†ÛÛŒÚº Ø¨Ù†Ø§ØªØ§Û”',
    pages: 'ØµÙØ­Ø§Øª', addPdf: 'Ø§ÛŒÚ© Ø§ÙˆØ± PDF Ø´Ø§Ù…Ù„ Ú©Ø±ÛŒÚº', addText: 'Ù…ØªÙ† Ø´Ø§Ù…Ù„ Ú©Ø±ÛŒÚº', addSig: 'Ø¯Ø³ØªØ®Ø· Ú©ÛŒ ØªØµÙˆÛŒØ± Ø´Ø§Ù…Ù„ Ú©Ø±ÛŒÚº', clickPlace: 'Ø±Ú©Ú¾Ù†Û’ Ú©Û’ Ù„ÛŒÛ’ ØµÙØ­Û’ Ù¾Ø± Ú©Ù„Ú© Ú©Ø±ÛŒÚºÛ”',
    textPh: 'Ù…ØªÙ† Ù„Ú©Ú¾ÛŒÚº', save: 'PDF Ù…Ø­ÙÙˆØ¸ Ú©Ø±ÛŒÚº', rotate: 'Ú¯Ú¾Ù…Ø§Ø¦ÛŒÚº', remove: 'ÛÙ¹Ø§Ø¦ÛŒÚº', fontSize: 'Ø³Ø§Ø¦Ø²', colour: 'Ø±Ù†Ú¯',
    loadingPages: 'ØµÙØ­Ø§Øª Ù„ÙˆÚˆ ÛÙˆ Ø±ÛÛ’ ÛÛŒÚºâ€¦', latinNote: 'Ù…ØªÙ† Ù…ÛŒÚº ØµØ±Ù Ø§Ù†Ú¯Ø±ÛŒØ²ÛŒ Ø­Ø±ÙˆÙ Ú†Ù„ Ø³Ú©ØªÛ’ ÛÛŒÚºÛ”', noMarkRot: 'Ú¯Ú¾Ù…Ø§Ø¦Û’ ÛÙˆØ¦Û’ ØµÙØ­Û’ Ù¾Ø± Ù…ØªÙ† ÛŒØ§ ØªØµÙˆÛŒØ± Ø´Ø§Ù…Ù„ Ù†ÛÛŒÚº ÛÙˆ Ø³Ú©ØªÛŒÛ”',
    saved2: 'Ù…Ø­ÙÙˆØ¸ ÛÙˆ Ú¯Ø¦ÛŒ', sigWidth: 'Ú†ÙˆÚ‘Ø§Ø¦ÛŒ', marksHere: 'Ø§Ø³ ØµÙØ­Û’ Ù¾Ø± Ø´Ø§Ù…Ù„ Ú©ÛŒÛ’ Ú¯Ø¦Û’', pickImage: 'ØªØµÙˆÛŒØ± Ù…Ù†ØªØ®Ø¨ Ú©Ø±ÛŒÚº', none: 'Ú©ÙˆØ¦ÛŒ Ù†ÛÛŒÚº',
  },
};
