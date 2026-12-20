import { mkCanvas } from './engine';

export type Ink = 'black' | 'blue' | 'keep';

/** Crops a canvas to the area that has visible (non-transparent) pixels. */
export function trimCanvas(c: HTMLCanvasElement): HTMLCanvasElement | null {
  const w = c.width, h = c.height;
  const d = c.getContext('2d')!.getImageData(0, 0, w, h).data;
  const col = new Uint32Array(w), row = new Uint32Array(h);
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      if (d[(y * w + x) * 4 + 3] > 40) { col[x]++; row[y]++; }
    }
  }
  const first = (a: Uint32Array) => { for (let i = 0; i < a.length; i++) if (a[i] >= 2) return i; return -1; };
  const last = (a: Uint32Array) => { for (let i = a.length - 1; i >= 0; i--) if (a[i] >= 2) return i; return -1; };
  const x0 = first(col), x1 = last(col), y0 = first(row), y1 = last(row);
  if (x0 < 0 || y0 < 0) return null;
  const pad = Math.round(Math.max(x1 - x0, y1 - y0) * 0.06) + 2;
  const sx = Math.max(0, x0 - pad), sy = Math.max(0, y0 - pad);
  const ex = Math.min(w, x1 + pad + 1), ey = Math.min(h, y1 + pad + 1);
  const o = mkCanvas(ex - sx, ey - sy);
  o.getContext('2d')!.drawImage(c, sx, sy, ex - sx, ey - sy, 0, 0, ex - sx, ey - sy);
  return o;
}

/** Takes a photo of a signature on paper and returns just the ink (transparent background). */
export function extractFromPhoto(bmp: ImageBitmap, strength: number, ink: Ink): HTMLCanvasElement | null {
  const k = Math.min(1, 1600 / bmp.width);
  const w = Math.max(1, Math.round(bmp.width * k)), h = Math.max(1, Math.round(bmp.height * k));
  const c = mkCanvas(w, h);
  const x = c.getContext('2d')!;
  x.drawImage(bmp, 0, 0, w, h);
  const src = x.getImageData(0, 0, w, h).data;

  // estimate the paper brightness (shrink then enlarge = local average)
  const s = Math.max(6, Math.round(Math.min(w, h) / 20));
  const sm = mkCanvas(w / s, h / s);
  const smx = sm.getContext('2d')!;
  smx.imageSmoothingQuality = 'high';
  smx.drawImage(c, 0, 0, sm.width, sm.height);
  const bg = mkCanvas(w, h);
  const bx = bg.getContext('2d')!;
  bx.imageSmoothingQuality = 'high';
  bx.drawImage(sm, 0, 0, w, h);
  const bd = bx.getImageData(0, 0, w, h).data;

  const out = x.createImageData(w, h);
  const od = out.data;
  const t0 = 0.3 - 0.25 * strength, t1 = t0 + 0.22;
  const col = ink === 'black' ? [12, 12, 16] : ink === 'blue' ? [24, 48, 160] : null;
  for (let p = 0; p < w * h; p++) {
    const i = p * 4;
    const lum = 0.299 * src[i] + 0.587 * src[i + 1] + 0.114 * src[i + 2];
    const bl = 0.299 * bd[i] + 0.587 * bd[i + 1] + 0.114 * bd[i + 2] + 1;
    let a = (1 - lum / bl - t0) / (t1 - t0);
    a = a < 0 ? 0 : a > 1 ? 1 : a;
    if (a > 0.02) {
      od[i + 3] = a * 255;
      if (col) { od[i] = col[0]; od[i + 1] = col[1]; od[i + 2] = col[2]; }
      else { od[i] = src[i] * 0.65; od[i + 1] = src[i + 1] * 0.65; od[i + 2] = src[i + 2] * 0.65; }
    }
  }
  const res = mkCanvas(w, h);
  res.getContext('2d')!.putImageData(out, 0, 0);
  return trimCanvas(res);
}

/** Final touches: optional resize and optional white background. */
export function finish(c: HTMLCanvasElement, transparent: boolean, maxW: number): HTMLCanvasElement {
  let cur = c;
  if (maxW && c.width > maxW) {
    const k = maxW / c.width;
    const r = mkCanvas(c.width * k, c.height * k);
    const rx = r.getContext('2d')!;
    rx.imageSmoothingQuality = 'high';
    rx.drawImage(c, 0, 0, r.width, r.height);
    cur = r;
  }
  if (!transparent) {
    const o = mkCanvas(cur.width, cur.height);
    const ox = o.getContext('2d')!;
    ox.fillStyle = '#ffffff';
    ox.fillRect(0, 0, o.width, o.height);
    ox.drawImage(cur, 0, 0);
    cur = o;
  }
  return cur;
}