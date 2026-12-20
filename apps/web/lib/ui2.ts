import type { Locale } from './tools';

export const UI2 = {
  en: {
    options: 'Options', quality: 'Quality', qStd: 'Standard', qHigh: 'High', qMax: 'Maximum',
    ratio: 'Shape (ratio)', orSize: 'Or crop to an exact size', longEdge: 'Longest side', sharpen: 'Sharpen',
    rot90: 'Rotate right', rot180: 'Rotate 180Â°', rot270: 'Rotate left', flip: 'Flip', gray: 'Black & white',
    limit: 'Limit file size (optional)', format: 'Format', custom: 'Custom size',
  },
  ur: {
    options: 'Ø¢Ù¾Ø´Ù†Ø²', quality: 'Ú©ÙˆØ§Ù„Ù¹ÛŒ', qStd: 'Ø¹Ø§Ù…', qHigh: 'Ø§Ú†Ú¾ÛŒ', qMax: 'Ø¨ÛØªØ±ÛŒÙ†',
    ratio: 'Ø´Ú©Ù„ (ØªÙ†Ø§Ø³Ø¨)', orSize: 'ÛŒØ§ Ù¹Ú¾ÛŒÚ© Ø³Ø§Ø¦Ø² Ù…ÛŒÚº Ú©Ø±Ø§Ù¾ Ú©Ø±ÛŒÚº', longEdge: 'Ø³Ø¨ Ø³Û’ Ù„Ù…Ø¨ÛŒ Ø·Ø±Ù', sharpen: 'Ø´Ø§Ø±Ù¾',
    rot90: 'Ø¯Ø§Ø¦ÛŒÚº Ú¯Ú¾Ù…Ø§Ø¦ÛŒÚº', rot180: '180Â° Ú¯Ú¾Ù…Ø§Ø¦ÛŒÚº', rot270: 'Ø¨Ø§Ø¦ÛŒÚº Ú¯Ú¾Ù…Ø§Ø¦ÛŒÚº', flip: 'Ø§Ù„Ù¹Ø§Ø¦ÛŒÚº', gray: 'Ø¨Ù„ÛŒÚ© Ø§ÛŒÙ†Úˆ ÙˆØ§Ø¦Ù¹',
    limit: 'ÙØ§Ø¦Ù„ Ø³Ø§Ø¦Ø² Ú©ÛŒ Ø­Ø¯ (Ø§Ø®ØªÛŒØ§Ø±ÛŒ)', format: 'ÙØ§Ø±Ù…ÛŒÙ¹', custom: 'Ø§Ù¾Ù†Ø§ Ø³Ø§Ø¦Ø²',
  },
} as const;

export const ACT: Record<Locale, Record<string, string>> = {
  en: {
    compress: 'Compress now', resize: 'Resize now', crop: 'Crop now', convert: 'Convert now', edit: 'Apply',
    bg: 'Change background', enhance: 'Upscale now', passport: 'Make photo', imgpdf: 'Create PDF',
  },
  ur: {
    compress: 'Ø§Ø¨Ú¾ÛŒ Ú©Ù…Ù¾Ø±ÛŒØ³ Ú©Ø±ÛŒÚº', resize: 'Ø³Ø§Ø¦Ø² Ø¨Ø¯Ù„ÛŒÚº', crop: 'Ú©Ø±Ø§Ù¾ Ú©Ø±ÛŒÚº', convert: 'Ú©Ù†ÙˆØ±Ù¹ Ú©Ø±ÛŒÚº', edit: 'Ù„Ø§Ú¯Ùˆ Ú©Ø±ÛŒÚº',
    bg: 'Ø¨ÛŒÚ© Ú¯Ø±Ø§Ø¤Ù†Úˆ Ø¨Ø¯Ù„ÛŒÚº', enhance: 'Ø¨Ú‘Ø§ Ú©Ø±ÛŒÚº', passport: 'ÙÙˆÙ¹Ùˆ Ø¨Ù†Ø§Ø¦ÛŒÚº', imgpdf: 'PDF Ø¨Ù†Ø§Ø¦ÛŒÚº',
  },
};
