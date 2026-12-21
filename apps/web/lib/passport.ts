import { mkCanvas } from './engine';
import { replaceBackgroundSmart } from './background';

export interface PassDoc { id: string; label: string; wpx: number; hpx: number; maxKB: number }

// 300 dpi pixel sizes. Starter values: confirm each against the official requirements.
export const DOCS: PassDoc[] = [
  { id: 'pk', label: 'Pakistan passport (35×45 mm)', wpx: 413, hpx: 531, maxKB: 200 },
  { id: 'cnic', label: 'CNIC / NADRA (starter)', wpx: 300, hpx: 400, maxKB: 100 },
  { id: 'ppsc', label: 'PPSC form photo (starter values)', wpx: 413, hpx: 531, maxKB: 100 },
  { id: 'fpsc', label: 'FPSC form photo (starter values)', wpx: 413, hpx: 531, maxKB: 100 },
  { id: 'nts', label: 'NTS form photo (starter values)', wpx: 413, hpx: 531, maxKB: 100 },
  { id: 'nadra', label: 'NADRA photo (starter values)', wpx: 413, hpx: 531, maxKB: 100 },
  { id: 'uk', label: 'UK passport (35×45 mm)', wpx: 413, hpx: 531, maxKB: 200 },
  { id: 'schengen', label: 'Schengen visa (35×45 mm)', wpx: 413, hpx: 531, maxKB: 200 },
  { id: 'us', label: 'US visa / passport (2×2 in)', wpx: 600, hpx: 600, maxKB: 240 },
  { id: 'india', label: 'India passport (2×2 in)', wpx: 600, hpx: 600, maxKB: 200 },
  { id: 'canada', label: 'Canada passport (50×70 mm)', wpx: 591, hpx: 827, maxKB: 250 },
  { id: 'china', label: 'China visa (33×48 mm)', wpx: 390, hpx: 567, maxKB: 200 },
  { id: 'au', label: 'Australia passport (35×45 mm)', wpx: 413, hpx: 531, maxKB: 200 },
];

export const BG_COLORS = { white: '#FFFFFF', blue: '#3A6FC4', grey: '#E4E4E4' } as const;

export interface StudioState {
  zoom: number; ox: number; oy: number;
  bg: 'keep' | 'white' | 'blue' | 'grey' | 'custom';
  color?: string;
  tol: number;
}

export interface Layout { wf: number; hf: number }
export function layout(iw: number, ih: number, aspect: number, zoom: number): Layout {
  if (iw / ih > aspect) return { hf: zoom, wf: (iw / ih / aspect) * zoom };
  return { wf: zoom, hf: (aspect / (iw / ih)) * zoom };
}
export function clampOff(ox: number, oy: number, l: Layout) {
  const mx = Math.max(0, (l.wf - 1) / 2);
  const my = Math.max(0, (l.hf - 1) / 2);
  return { ox: Math.min(mx, Math.max(-mx, ox)), oy: Math.min(my, Math.max(-my, oy)) };
}

export async function renderPassport(bmp: ImageBitmap, doc: PassDoc, st: StudioState): Promise<HTMLCanvasElement> {
  const W = doc.wpx, H = doc.hpx;
  const c = mkCanvas(W, H);
  const ctx = c.getContext('2d')!;
  ctx.fillStyle = '#ffffff';
  ctx.fillRect(0, 0, W, H);
  ctx.imageSmoothingQuality = 'high';
  const l = layout(bmp.width, bmp.height, W / H, st.zoom);
  const { ox, oy } = clampOff(st.ox, st.oy, l);
  const w = l.wf * W, h = l.hf * H;
  ctx.drawImage(bmp, W / 2 + ox * W - w / 2, H / 2 + oy * H - h / 2, w, h);
  if (st.bg !== 'keep') await replaceBackgroundSmart(c, { color: st.bg === 'custom' ? (st.color || '#FFFFFF') : BG_COLORS[st.bg], tolerance: st.tol, method: 'auto' });
  return c;
}

export async function makeSheet(photo: Blob, doc: PassDoc): Promise<Blob> {
  const bmp = await createImageBitmap(photo);
  const W = doc.wpx, H = doc.hpx, gap = 24;
  const options = [[1800, 1200], [1200, 1800]].map(([sw, sh]) => {
    const cols = Math.floor((sw - gap) / (W + gap));
    const rows = Math.floor((sh - gap) / (H + gap));
    return { sw, sh, cols, rows, n: cols * rows };
  }).sort((a, b) => b.n - a.n);
  const best = options[0];
  if (best.n < 1) throw new Error('This photo is larger than a 4×6 inch sheet.');
  const c = mkCanvas(best.sw, best.sh);
  const ctx = c.getContext('2d')!;
  ctx.fillStyle = '#ffffff';
  ctx.fillRect(0, 0, c.width, c.height);
  const totalW = best.cols * W + (best.cols - 1) * gap;
  const totalH = best.rows * H + (best.rows - 1) * gap;
  const x0 = (best.sw - totalW) / 2, y0 = (best.sh - totalH) / 2;
  ctx.strokeStyle = '#cccccc';
  ctx.lineWidth = 1;
  for (let r = 0; r < best.rows; r++) {
    for (let k = 0; k < best.cols; k++) {
      const x = x0 + k * (W + gap), y = y0 + r * (H + gap);
      ctx.drawImage(bmp, x, y, W, H);
      ctx.strokeRect(x - 0.5, y - 0.5, W + 1, H + 1);
    }
  }
  return new Promise<Blob>((res, rej) => c.toBlob((bb) => (bb ? res(bb) : rej(new Error('Encoding failed'))), 'image/jpeg', 0.95));
}