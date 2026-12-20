export interface SizeItem { label: string; w: number; h: number }
export interface SizeGroup { id: 'social' | 'screen' | 'square' | 'web'; items: SizeItem[] }

export const SIZE_GROUPS: SizeGroup[] = [
  {
    id: 'social',
    items: [
      { label: 'Instagram post', w: 1080, h: 1080 },
      { label: 'Instagram portrait', w: 1080, h: 1350 },
      { label: 'Story / Reel', w: 1080, h: 1920 },
      { label: 'Facebook post', w: 1200, h: 630 },
      { label: 'Facebook cover', w: 820, h: 312 },
      { label: 'X post', w: 1600, h: 900 },
      { label: 'X header', w: 1500, h: 500 },
      { label: 'LinkedIn banner', w: 1584, h: 396 },
      { label: 'YouTube thumbnail', w: 1280, h: 720 },
      { label: 'Pinterest pin', w: 1000, h: 1500 },
      { label: 'WhatsApp DP', w: 500, h: 500 },
    ],
  },
  {
    id: 'screen',
    items: [
      { label: 'HD', w: 1280, h: 720 },
      { label: 'Full HD', w: 1920, h: 1080 },
      { label: '2K', w: 2560, h: 1440 },
      { label: '4K', w: 3840, h: 2160 },
      { label: '8K', w: 7680, h: 4320 },
      { label: '1200 × 800', w: 1200, h: 800 },
      { label: '1200 × 900', w: 1200, h: 900 },
    ],
  },
  {
    id: 'square',
    items: [
      { label: '1200', w: 1200, h: 1200 },
      { label: '1000', w: 1000, h: 1000 },
      { label: '800', w: 800, h: 800 },
      { label: '500', w: 500, h: 500 },
      { label: '300', w: 300, h: 300 },
      { label: '200', w: 200, h: 200 },
    ],
  },
  {
    id: 'web',
    items: [
      { label: 'Open Graph', w: 1200, h: 630 },
      { label: 'App icon', w: 1024, h: 1024 },
      { label: 'Favicon', w: 512, h: 512 },
      { label: 'Favicon small', w: 192, h: 192 },
    ],
  },
];

export const SCALES = [25, 50, 75, 150, 200];

/** Puts the whole photo inside a w x h white canvas (no cropping). */
export async function containFile(file: File, w: number, h: number): Promise<File> {
  if (w * h > 80e6) throw new Error('That size is too large for this device.');
  const bmp = await createImageBitmap(file);
  const c = document.createElement('canvas');
  c.width = w; c.height = h;
  const x = c.getContext('2d')!;
  x.fillStyle = '#ffffff';
  x.fillRect(0, 0, w, h);
  x.imageSmoothingQuality = 'high';
  const k = Math.min(w / bmp.width, h / bmp.height);
  const dw = bmp.width * k, dh = bmp.height * k;
  x.drawImage(bmp, (w - dw) / 2, (h - dh) / 2, dw, dh);
  const blob = await new Promise<Blob>((res, rej) => c.toBlob((bb) => (bb ? res(bb) : rej(new Error('Encoding failed'))), 'image/png'));
  return new File([blob], 'resized.png', { type: 'image/png' });
}