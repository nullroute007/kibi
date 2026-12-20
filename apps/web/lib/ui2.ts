import type { Locale } from './tools';

export const UI2 = {
  en: {
    options: 'Options', quality: 'Quality', qStd: 'Standard', qHigh: 'High', qMax: 'Maximum',
    ratio: 'Shape (ratio)', orSize: 'Or crop to an exact size', longEdge: 'Longest side', sharpen: 'Sharpen',
    rot90: 'Rotate right', rot180: 'Rotate 180°', rot270: 'Rotate left', flip: 'Flip', gray: 'Black & white',
    limit: 'Limit file size (optional)', format: 'Format', custom: 'Custom size',
  },
  ur: {
    options: 'آپشنز', quality: 'کوالٹی', qStd: 'عام', qHigh: 'اچھی', qMax: 'بہترین',
    ratio: 'شکل (تناسب)', orSize: 'یا ٹھیک سائز میں کراپ کریں', longEdge: 'سب سے لمبی طرف', sharpen: 'شارپ',
    rot90: 'دائیں گھمائیں', rot180: '180° گھمائیں', rot270: 'بائیں گھمائیں', flip: 'الٹائیں', gray: 'بلیک اینڈ وائٹ',
    limit: 'فائل سائز کی حد (اختیاری)', format: 'فارمیٹ', custom: 'اپنا سائز',
  },
} as const;

export const ACT: Record<Locale, Record<string, string>> = {
  en: {
    compress: 'Compress now', resize: 'Resize now', crop: 'Crop now', convert: 'Convert now', edit: 'Apply',
    bg: 'Change background', enhance: 'Upscale now', passport: 'Make photo', imgpdf: 'Create PDF',
  },
  ur: {
    compress: 'ابھی کمپریس کریں', resize: 'سائز بدلیں', crop: 'کراپ کریں', convert: 'کنورٹ کریں', edit: 'لاگو کریں',
    bg: 'بیک گراؤنڈ بدلیں', enhance: 'بڑا کریں', passport: 'فوٹو بنائیں', imgpdf: 'PDF بنائیں',
  },
};