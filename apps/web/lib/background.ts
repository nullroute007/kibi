export interface BgOpts {
  color: string | null; // null = transparent
  tolerance: number;    // 10 to 120
  method?: 'auto' | 'person' | 'plain';
}

function hexToRgb(h: string): [number, number, number] {
  const s = h.replace('#', '');
  const n = parseInt(s.length === 3 ? s.split('').map((c) => c + c).join('') : s, 16);
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
}

function blur3(a: Float32Array, w: number, h: number): Float32Array {
  const o = new Float32Array(w * h);
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      let s = 0;
      for (let dy = -1; dy <= 1; dy++) {
        const yy = Math.min(h - 1, Math.max(0, y + dy));
        for (let dx = -1; dx <= 1; dx++) {
          const xx = Math.min(w - 1, Math.max(0, x + dx));
          s += a[yy * w + xx];
        }
      }
      o[y * w + x] = s / 9;
    }
  }
  return o;
}

/** Plain / gradient backgrounds: region growing from the border (handles shadows and gradients). */
function plainAlpha(d: Uint8ClampedArray, w: number, h: number, tol: number): Float32Array {
  const rs: number[] = [], gs: number[] = [], bs: number[] = [];
  const sb = Math.max(1, Math.floor((w + h) / 400));
  const sample = (x: number, y: number) => { const i = (y * w + x) * 4; rs.push(d[i]); gs.push(d[i + 1]); bs.push(d[i + 2]); };
  for (let x = 0; x < w; x += sb) { sample(x, 0); sample(x, h - 1); }
  for (let y = 0; y < h; y += sb) { sample(0, y); sample(w - 1, y); }
  const med = (a: number[]) => { a.sort((p, q) => p - q); return a[a.length >> 1]; };
  const ref = [med(rs), med(gs), med(bs)];
  const maxD2 = (tol * 2.4) ** 2;
  const stepD2 = Math.max(6, tol * 0.4) ** 2;
  const mask = new Uint8Array(w * h);
  const stack = new Int32Array(w * h);
  let sp = 0;
  const dRef = (p: number) => { const i = p * 4; const a = d[i] - ref[0], b = d[i + 1] - ref[1], c = d[i + 2] - ref[2]; return a * a + b * b + c * c; };
  const dPix = (p: number, q: number) => { const i = p * 4, j = q * 4; const a = d[i] - d[j], b = d[i + 1] - d[j + 1], c = d[i + 2] - d[j + 2]; return a * a + b * b + c * c; };
  const seed = (p: number) => { if (!mask[p] && dRef(p) <= maxD2) { mask[p] = 1; stack[sp++] = p; } };
  for (let x = 0; x < w; x++) { seed(x); seed((h - 1) * w + x); }
  for (let y = 0; y < h; y++) { seed(y * w); seed(y * w + w - 1); }
  const grow = (p: number, q: number) => { if (!mask[q] && dRef(q) <= maxD2 && dPix(p, q) <= stepD2) { mask[q] = 1; stack[sp++] = q; } };
  while (sp) {
    const p = stack[--sp];
    const x = p % w;
    if (x > 0) grow(p, p - 1);
    if (x < w - 1) grow(p, p + 1);
    if (p >= w) grow(p, p - w);
    if (p < w * (h - 1)) grow(p, p + w);
  }
  const a0 = new Float32Array(w * h);
  for (let p = 0; p < w * h; p++) a0[p] = mask[p] ? 0 : 1;
  const a1 = new Float32Array(w * h);
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      const p = y * w + x;
      const edge = a0[p] === 1 && ((x > 0 && a0[p - 1] === 0) || (x < w - 1 && a0[p + 1] === 0) || (y > 0 && a0[p - w] === 0) || (y < h - 1 && a0[p + w] === 0));
      a1[p] = edge ? 0 : a0[p];
    }
  }
  return blur3(a1, w, h);
}

/* ---------- person segmentation (MediaPipe, runs in the browser) ---------- */
const MP = 'https://cdn.jsdelivr.net/npm/@mediapipe/selfie_segmentation@0.1.1675465747';
let segP: Promise<any> | null = null; // eslint-disable-line @typescript-eslint/no-explicit-any

function withTimeout<T>(p: Promise<T>, ms: number): Promise<T> {
  return new Promise((res, rej) => {
    const id = setTimeout(() => rej(new Error('timeout')), ms);
    p.then((v) => { clearTimeout(id); res(v); }, (e) => { clearTimeout(id); rej(e); });
  });
}

function loadSeg() {
  if (!segP) {
    segP = new Promise((res, rej) => {
      const s = document.createElement('script');
      s.src = `${MP}/selfie_segmentation.js`;
      s.crossOrigin = 'anonymous';
      s.onload = () => {
        try {
          // eslint-disable-next-line @typescript-eslint/no-explicit-any
          const SS = (window as any).SelfieSegmentation;
          const seg = new SS({ locateFile: (f: string) => `${MP}/${f}` });
          seg.setOptions({ modelSelection: 0 });
          res(seg);
        } catch (e) { rej(e); }
      };
      s.onerror = () => rej(new Error('load failed'));
      document.head.appendChild(s);
    });
  }
  return segP;
}

async function personAlpha(c: HTMLCanvasElement): Promise<Float32Array | null> {
  try {
    const seg = await withTimeout(loadSeg(), 30000);
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const mask: any = await withTimeout(new Promise((res, rej) => {
      seg.onResults((r: { segmentationMask: unknown }) => res(r.segmentationMask));
      seg.send({ image: c }).catch(rej);
    }), 30000);
    const mc = document.createElement('canvas');
    mc.width = c.width; mc.height = c.height;
    const mx = mc.getContext('2d')!;
    mx.drawImage(mask, 0, 0, mc.width, mc.height);
    const d = mx.getImageData(0, 0, mc.width, mc.height).data;
    let minA = 255, maxA = 0;
    for (let i = 3; i < d.length; i += 4 * 97) { if (d[i] < minA) minA = d[i]; if (d[i] > maxA) maxA = d[i]; }
    const useAlpha = minA < 250 && maxA > 5;
    const n = c.width * c.height;
    const a = new Float32Array(n);
    for (let i = 0; i < n; i++) {
      const p = (useAlpha ? d[i * 4 + 3] : d[i * 4]) / 255;
      const t = Math.min(1, Math.max(0, (p - 0.35) / 0.3));
      a[i] = t * t * (3 - 2 * t);
    }
    return blur3(a, c.width, c.height);
  } catch {
    segP = null;
    return null;
  }
}

function composite(c: HTMLCanvasElement, alpha: Float32Array, color: string | null) {
  const w = c.width, h = c.height;
  const ctx = c.getContext('2d')!;
  const img = ctx.getImageData(0, 0, w, h);
  const d = img.data;
  const col = color ? hexToRgb(color) : null;
  for (let p = 0; p < w * h; p++) {
    const al = alpha[p];
    const i = p * 4;
    if (col) {
      d[i] = d[i] * al + col[0] * (1 - al);
      d[i + 1] = d[i + 1] * al + col[1] * (1 - al);
      d[i + 2] = d[i + 2] * al + col[2] * (1 - al);
      d[i + 3] = 255;
    } else d[i + 3] = Math.round(al * 255);
  }
  ctx.putImageData(img, 0, 0);
}

export async function replaceBackgroundSmart(c: HTMLCanvasElement, o: BgOpts): Promise<void> {
  if (c.width * c.height > 24e6) throw new Error('Image is too large for the background tool (max about 24 MP).');
  const method = o.method ?? 'auto';
  let a: Float32Array | null = null;
  if (method !== 'plain') {
    a = await personAlpha(c);
    if (!a && method === 'person') throw new Error('The person-detection model could not load. Check your internet or use "Plain background".');
  }
  if (!a) {
    const d = c.getContext('2d')!.getImageData(0, 0, c.width, c.height).data;
    a = plainAlpha(d, c.width, c.height, o.tolerance);
  }
  composite(c, a, o.color);
}
