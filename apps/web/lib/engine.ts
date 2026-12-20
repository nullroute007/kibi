import { replaceBackgroundSmart, type BgOpts } from './background';

export type Fmt = 'auto' | 'jpeg' | 'png' | 'webp';
export type F = 'jpeg' | 'png' | 'webp';

export interface ImgOpts {
  targetBytes: number; // 0 = no size limit
  format: Fmt;
  mode: 'under' | 'closest';
  tolerance: number;
  width?: number;
  height?: number;
  aspect?: number;
  rotate?: 0 | 90 | 180 | 270;
  flip?: boolean;
  gray?: boolean;
  lockDims?: boolean;
  minEdge?: number;
  bg?: BgOpts;
  longEdge?: number;
  sharpen?: boolean;
  quality?: number;
  onAttempt?: (size: number, n: number) => void;
  signal?: AbortSignal;
}

export interface ImgResult {
  blob: Blob; ext: string; w: number; h: number; q: number; attempts: number;
  reached: boolean; reencoded: boolean; note?: string;
}

export const MIME: Record<F, string> = { jpeg: 'image/jpeg', png: 'image/png', webp: 'image/webp' };
export const EXT: Record<F, string> = { jpeg: 'jpg', png: 'png', webp: 'webp' };

export function mkCanvas(w: number, h: number) {
  const c = document.createElement('canvas');
  c.width = Math.max(1, Math.round(w));
  c.height = Math.max(1, Math.round(h));
  return c;
}
function toBlob(c: HTMLCanvasElement, type: string, q?: number) {
  return new Promise<Blob>((res, rej) => c.toBlob((b) => (b ? res(b) : rej(new Error('Encoding failed'))), type, q));
}

export interface Rect { sx: number; sy: number; sw: number; sh: number }
export interface FitOpts {
  targetBytes: number; fmt: F; mode: 'under' | 'closest'; tolerance: number;
  lockDims?: boolean; minEdge?: number; quality?: number;
  onAttempt?: (size: number, n: number) => void; signal?: AbortSignal;
}
export interface FitResult { blob: Blob; w: number; h: number; q: number; attempts: number; reached: boolean; note?: string }
interface Cand { blob: Blob; w: number; h: number; q: number }

export async function fitCanvas(src: HTMLCanvasElement, r: Rect, ow: number, oh: number, o: FitOpts): Promise<FitResult> {
  const T = o.targetBytes;
  const fmt = o.fmt;
  let attempts = 0;
  const st = { best: null as Cand | null, smallest: null as Cand | null, closest: null as Cand | null };

  const enc = async (q: number, s: number): Promise<Cand> => {
    if (o.signal?.aborted) throw new DOMException('Cancelled', 'AbortError');
    const B = mkCanvas(ow * s, oh * s);
    const b = B.getContext('2d')!;
    b.imageSmoothingQuality = 'high';
    b.drawImage(src, r.sx, r.sy, r.sw, r.sh, 0, 0, B.width, B.height);
    const blob = await toBlob(B, MIME[fmt], q);
    if (blob.type !== MIME[fmt]) throw new Error(`This browser cannot encode ${fmt.toUpperCase()}. Choose JPG.`);
    attempts++;
    o.onAttempt?.(blob.size, attempts);
    await new Promise((r) => setTimeout(r, 0));
    const c: Cand = { blob, w: B.width, h: B.height, q };
    if (!st.smallest || blob.size < st.smallest.blob.size) st.smallest = c;
    if (T > 0) {
      if (!st.closest || Math.abs(blob.size - T) < Math.abs(st.closest.blob.size - T)) st.closest = c;
      if (blob.size <= T && (!st.best || blob.size > st.best.blob.size)) st.best = c;
    }
    return c;
  };
  const wrap = (c: Cand, reached: boolean, note?: string): FitResult => ({ blob: c.blob, w: c.w, h: c.h, q: c.q, attempts, reached, note });

  if (T <= 0) return wrap(await enc(o.quality ?? 0.92, 1), true);

  const minScale = Math.min(1, (o.minEdge ?? 320) / Math.min(ow, oh));
  let scale = 1;
  let done = false;

  if (fmt === 'png') {
    for (let i = 0; i < 8; i++) {
      const c = await enc(1, scale);
      if (c.blob.size <= T || o.lockDims) break;
      const next = Math.max(minScale, scale * Math.max(0.5, Math.sqrt(T / c.blob.size) * 0.95));
      if (next >= scale - 0.001) break;
      scale = next;
    }
  } else {
    for (let pass = 0; pass < 4 && !done; pass++) {
      let lo = 0.35, hi = 0.95;
      for (let i = 0; i < 9; i++) {
        const q = (lo + hi) / 2;
        const c = await enc(q, scale);
        if (c.blob.size <= T) {
          if (c.blob.size >= T * (1 - o.tolerance)) { done = true; break; }
          lo = q;
        } else hi = q;
        if (hi - lo < 0.01) break;
      }
      if (done || st.best || o.lockDims) break;
      const probe = await enc(0.35, scale);
      if (probe.blob.size <= T) break;
      const next = Math.max(minScale, scale * Math.max(0.5, Math.sqrt(T / probe.blob.size) * 0.95));
      if (next >= scale - 0.001) break;
      scale = next;
    }
  }

  const pick = o.mode === 'closest' ? st.closest : st.best ?? st.smallest;
  const chosen = pick ?? st.smallest!;
  const limit = o.mode === 'closest' ? T * (1 + o.tolerance) : T;
  const reached = chosen.blob.size <= limit;
  const note = scale < 0.999 && reached ? `Reduced to ${chosen.w} px wide to meet the target` : undefined;
  return wrap(chosen, reached, note);
}

function upscale(src: HTMLCanvasElement, r: Rect, ow: number, oh: number, sharpen: boolean): HTMLCanvasElement {
  if (ow * oh > 80e6) throw new Error('The output is too large for this device. Try a smaller size.');
  let cur = mkCanvas(r.sw, r.sh);
  {
    const x = cur.getContext('2d')!;
    x.imageSmoothingQuality = 'high';
    x.drawImage(src, r.sx, r.sy, r.sw, r.sh, 0, 0, cur.width, cur.height);
  }
  while (cur.width * 1.6 < ow) {
    const next = mkCanvas(cur.width * 1.6, cur.height * 1.6);
    const x = next.getContext('2d')!;
    x.imageSmoothingQuality = 'high';
    x.drawImage(cur, 0, 0, next.width, next.height);
    cur = next;
  }
  const out = mkCanvas(ow, oh);
  {
    const x = out.getContext('2d')!;
    x.imageSmoothingQuality = 'high';
    x.drawImage(cur, 0, 0, out.width, out.height);
  }
  if (sharpen && ow * oh <= 24e6) {
    const ctx = out.getContext('2d')!;
    const id = ctx.getImageData(0, 0, ow, oh);
    const s = id.data;
    const o2 = new Uint8ClampedArray(s);
    const a = 0.35;
    const w = out.width;
    for (let y = 1; y < out.height - 1; y++) {
      for (let x = 1; x < w - 1; x++) {
        const i = (y * w + x) * 4;
        for (let c = 0; c < 3; c++) {
          o2[i + c] = s[i + c] * (1 + 4 * a) - a * (s[i - 4 + c] + s[i + 4 + c] + s[i - 4 * w + c] + s[i + 4 * w + c]);
        }
      }
    }
    id.data.set(o2);
    ctx.putImageData(id, 0, 0);
  }
  return out;
}

export async function processImage(file: File, o: ImgOpts): Promise<ImgResult> {
  const T = o.targetBytes;
  let fmt: F = o.format === 'auto' ? 'jpeg' : o.format;
  if (o.bg && o.bg.color === null) fmt = 'png';
  const hasOps = !!(o.width || o.height || o.aspect || o.rotate || o.flip || o.gray || o.bg || o.longEdge || (o.format !== 'auto' && MIME[fmt] !== file.type));

  if (T > 0 && file.size <= T && !hasOps && o.mode === 'under') {
    const e = (file.name.split('.').pop() || 'jpg').toLowerCase();
    return { blob: file, ext: e, w: 0, h: 0, q: 1, attempts: 0, reached: true, reencoded: false, note: 'Already under target' };
  }

  const bmp = await createImageBitmap(file);
  const rot = o.rotate ?? 0;
  const swap = rot === 90 || rot === 270;
  let A = mkCanvas(swap ? bmp.height : bmp.width, swap ? bmp.width : bmp.height);
  const a = A.getContext('2d')!;
  if (fmt !== 'png') { a.fillStyle = '#ffffff'; a.fillRect(0, 0, A.width, A.height); }
  a.translate(A.width / 2, A.height / 2);
  a.rotate((rot * Math.PI) / 180);
  if (o.flip) a.scale(-1, 1);
  a.drawImage(bmp, -bmp.width / 2, -bmp.height / 2);
  a.setTransform(1, 0, 0, 1, 0, 0);

  if (o.bg) await replaceBackgroundSmart(A, o.bg);

  if (o.gray) {
    const img = a.getImageData(0, 0, A.width, A.height);
    const d = img.data;
    for (let i = 0; i < d.length; i += 4) {
      const g = 0.299 * d[i] + 0.587 * d[i + 1] + 0.114 * d[i + 2];
      d[i] = d[i + 1] = d[i + 2] = g;
    }
    a.putImageData(img, 0, 0);
  }

  const aspect = o.aspect ?? (o.width && o.height ? o.width / o.height : undefined);
  let sx = 0, sy = 0, sw = A.width, sh = A.height;
  if (aspect) {
    if (sw / sh > aspect) { const nw = sh * aspect; sx = (sw - nw) / 2; sw = nw; }
    else { const nh = sw / aspect; sy = (sh - nh) / 2; sh = nh; }
  }
  let ow = sw, oh = sh;
  if (o.longEdge) { const k = o.longEdge / Math.max(sw, sh); ow = sw * k; oh = sh * k; }
  else if (o.width && o.height) { ow = o.width; oh = o.height; }
  else if (o.width) { ow = o.width; oh = (sh * o.width) / sw; }
  else if (o.height) { oh = o.height; ow = (sw * o.height) / sh; }
  ow = Math.round(ow); oh = Math.round(oh);

  if (o.longEdge) {
    A = upscale(A, { sx, sy, sw, sh }, ow, oh, !!o.sharpen);
    sx = 0; sy = 0; sw = ow; sh = oh;
  }

  const fr = await fitCanvas(A, { sx, sy, sw, sh }, ow, oh, {
    targetBytes: T, fmt, mode: o.mode, tolerance: o.tolerance, lockDims: o.lockDims,
    minEdge: o.minEdge, quality: o.quality, onAttempt: o.onAttempt, signal: o.signal,
  });
  return { blob: fr.blob, ext: EXT[fmt], w: fr.w, h: fr.h, q: fr.q, attempts: fr.attempts, reached: fr.reached, reencoded: true, note: fr.note };
}