export interface BgOpts {
  color: string | null; // null = transparent
  tolerance: number;    // 10 to 120 (plain method)
  method?: 'auto' | 'person' | 'plain';
  studio?: boolean;     // soft studio gradient instead of a flat colour
}

function hexToRgb(h: string): [number, number, number] {
  const s = h.replace('#', '');
  const n = parseInt(s.length === 3 ? s.split('').map((c) => c + c).join('') : s, 16);
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
}
const mkc = (w: number, h: number) => {
  const c = document.createElement('canvas');
  c.width = Math.max(1, Math.round(w)); c.height = Math.max(1, Math.round(h));
  return c;
};

/* ---------- filters ---------- */
function boxFilter(src: Float32Array, w: number, h: number, r: number): Float32Array {
  const tmp = new Float32Array(w * h), out = new Float32Array(w * h);
  const pre = new Float32Array(Math.max(w, h) + 1);
  for (let y = 0; y < h; y++) {
    const o = y * w;
    pre[0] = 0;
    for (let x = 0; x < w; x++) pre[x + 1] = pre[x] + src[o + x];
    for (let x = 0; x < w; x++) {
      const lo = x - r < 0 ? 0 : x - r, hi = x + r >= w ? w - 1 : x + r;
      tmp[o + x] = (pre[hi + 1] - pre[lo]) / (hi - lo + 1);
    }
  }
  for (let x = 0; x < w; x++) {
    pre[0] = 0;
    for (let y = 0; y < h; y++) pre[y + 1] = pre[y] + tmp[y * w + x];
    for (let y = 0; y < h; y++) {
      const lo = y - r < 0 ? 0 : y - r, hi = y + r >= h ? h - 1 : y + r;
      out[y * w + x] = (pre[hi + 1] - pre[lo]) / (hi - lo + 1);
    }
  }
  return out;
}

/** Edge-aware refinement: the rough mask snaps to the real edges of the photo (hair, shoulders). */
function guided(I: Float32Array, p: Float32Array, w: number, h: number, r: number, eps: number): Float32Array {
  const n = w * h;
  const mI = boxFilter(I, w, h, r), mp = boxFilter(p, w, h, r);
  const Ip = new Float32Array(n), II = new Float32Array(n);
  for (let i = 0; i < n; i++) { Ip[i] = I[i] * p[i]; II[i] = I[i] * I[i]; }
  const mIp = boxFilter(Ip, w, h, r), mII = boxFilter(II, w, h, r);
  const a = new Float32Array(n), b = new Float32Array(n);
  for (let i = 0; i < n; i++) {
    const v = mII[i] - mI[i] * mI[i];
    const c = mIp[i] - mI[i] * mp[i];
    a[i] = c / (v + eps);
    b[i] = mp[i] - a[i] * mI[i];
  }
  const ma = boxFilter(a, w, h, r), mb = boxFilter(b, w, h, r);
  const q = new Float32Array(n);
  for (let i = 0; i < n; i++) { const v = ma[i] * I[i] + mb[i]; q[i] = v < 0 ? 0 : v > 1 ? 1 : v; }
  return q;
}

/** Removes stray blobs: keeps the main subject(s) only. */
function keepLargest(a: Float32Array, w: number, h: number) {
  const n = w * h;
  const lab = new Int32Array(n);
  const stack = new Int32Array(n);
  const sizes: number[] = [0];
  let id = 0;
  for (let s = 0; s < n; s++) {
    if (a[s] <= 0.5 || lab[s]) continue;
    id++;
    let sp = 0, size = 0;
    stack[sp++] = s; lab[s] = id;
    while (sp) {
      const p = stack[--sp]; size++;
      const x = p % w;
      if (x > 0 && a[p - 1] > 0.5 && !lab[p - 1]) { lab[p - 1] = id; stack[sp++] = p - 1; }
      if (x < w - 1 && a[p + 1] > 0.5 && !lab[p + 1]) { lab[p + 1] = id; stack[sp++] = p + 1; }
      if (p >= w && a[p - w] > 0.5 && !lab[p - w]) { lab[p - w] = id; stack[sp++] = p - w; }
      if (p < n - w && a[p + w] > 0.5 && !lab[p + w]) { lab[p + w] = id; stack[sp++] = p + w; }
    }
    sizes.push(size);
  }
  let best = 0;
  for (const v of sizes) if (v > best) best = v;
  for (let i = 0; i < n; i++) if (lab[i] && sizes[lab[i]] < best * 0.25) a[i] = 0;
}

function blur3(a: Float32Array, w: number, h: number): Float32Array {
  return boxFilter(a, w, h, 1);
}

/* ---------- plain / gradient backgrounds ---------- */
function borderRef(d: Uint8ClampedArray, w: number, h: number): [number, number, number] {
  const rs: number[] = [], gs: number[] = [], bs: number[] = [];
  const sb = Math.max(1, Math.floor((w + h) / 400));
  const sample = (x: number, y: number) => { const i = (y * w + x) * 4; rs.push(d[i]); gs.push(d[i + 1]); bs.push(d[i + 2]); };
  for (let x = 0; x < w; x += sb) { sample(x, 0); sample(x, h - 1); }
  for (let y = 0; y < h; y += sb) { sample(0, y); sample(w - 1, y); }
  const med = (a: number[]) => { a.sort((p, q) => p - q); return a[a.length >> 1]; };
  return [med(rs), med(gs), med(bs)];
}

function plainAlpha(d: Uint8ClampedArray, w: number, h: number, tol: number): Float32Array {
  const ref = borderRef(d, w, h);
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

async function segment(c: HTMLCanvasElement): Promise<Float32Array | null> {
  try {
    const seg = await withTimeout(loadSeg(), 30000);
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const mask: any = await withTimeout(new Promise((res, rej) => {
      seg.onResults((r: { segmentationMask: unknown }) => res(r.segmentationMask));
      seg.send({ image: c }).catch(rej);
    }), 30000);
    const mc = mkc(c.width, c.height);
    const mx = mc.getContext('2d')!;
    mx.drawImage(mask, 0, 0, mc.width, mc.height);
    const d = mx.getImageData(0, 0, mc.width, mc.height).data;
    let minA = 255, maxA = 0;
    for (let i = 3; i < d.length; i += 4 * 97) { if (d[i] < minA) minA = d[i]; if (d[i] > maxA) maxA = d[i]; }
    const useAlpha = minA < 250 && maxA > 5;
    const n = c.width * c.height;
    const a = new Float32Array(n);
    for (let i = 0; i < n; i++) a[i] = (useAlpha ? d[i * 4 + 3] : d[i * 4]) / 255;
    return a;
  } catch {
    segP = null;
    return null;
  }
}

/** Rough person mask -> clean, edge-accurate alpha. */
async function matte(c: HTMLCanvasElement): Promise<Float32Array | null> {
  const W = c.width, H = c.height;
  const k = Math.min(1, 1400 / Math.max(W, H));
  const w = Math.max(1, Math.round(W * k)), h = Math.max(1, Math.round(H * k));
  let sc = c;
  if (k < 1) {
    sc = mkc(w, h);
    const x = sc.getContext('2d')!;
    x.imageSmoothingQuality = 'high';
    x.drawImage(c, 0, 0, w, h);
  }
  const p = await segment(sc);
  if (!p) return null;
  keepLargest(p, w, h);
  const d = sc.getContext('2d')!.getImageData(0, 0, w, h).data;
  const I = new Float32Array(w * h);
  for (let i = 0; i < w * h; i++) I[i] = (0.299 * d[i * 4] + 0.587 * d[i * 4 + 1] + 0.114 * d[i * 4 + 2]) / 255;
  const r = Math.max(3, Math.round(Math.max(w, h) / 140));
  const q = guided(I, p, w, h, r, 0.0025);
  for (let i = 0; i < q.length; i++) {
    const t = Math.min(1, Math.max(0, (q[i] - 0.3) / 0.4));
    q[i] = t * t * (3 - 2 * t);
  }
  if (k === 1) return q;
  const sm = mkc(w, h);
  const sx = sm.getContext('2d')!;
  const id = sx.createImageData(w, h);
  for (let i = 0; i < q.length; i++) {
    const v = Math.round(q[i] * 255);
    id.data[i * 4] = v; id.data[i * 4 + 1] = v; id.data[i * 4 + 2] = v; id.data[i * 4 + 3] = 255;
  }
  sx.putImageData(id, 0, 0);
  const big = mkc(W, H);
  const bx = big.getContext('2d')!;
  bx.imageSmoothingQuality = 'high';
  bx.drawImage(sm, 0, 0, W, H);
  const bd = bx.getImageData(0, 0, W, H).data;
  const out = new Float32Array(W * H);
  for (let i = 0; i < out.length; i++) out[i] = bd[i * 4] / 255;
  return out;
}

/* ---------- final composite ---------- */
function composite(w: number, h: number, img: ImageData, alpha: Float32Array, ref: [number, number, number], color: string | null, studio: boolean) {
  const d = img.data;
  const col = color ? hexToRgb(color) : null;
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      const p = y * w + x, i = p * 4, al = alpha[p];
      if (al > 0.02 && al < 0.98) {
        // remove the old background colour that leaked into the edge pixels
        const aa = al < 0.2 ? 0.2 : al;
        for (let k = 0; k < 3; k++) {
          const v = (d[i + k] - (1 - aa) * ref[k]) / aa;
          d[i + k] = v < 0 ? 0 : v > 255 ? 255 : v;
        }
      }
      if (col) {
        let f = 1;
        if (studio) {
          const dx = (x / w - 0.5) * 2, dy = (y / h - 0.45) * 2;
          const t = Math.min(1, Math.hypot(dx, dy) / 1.4);
          f = 1 - 0.14 * t * t;
        }
        d[i] = d[i] * al + col[0] * f * (1 - al);
        d[i + 1] = d[i + 1] * al + col[1] * f * (1 - al);
        d[i + 2] = d[i + 2] * al + col[2] * f * (1 - al);
        d[i + 3] = 255;
      } else d[i + 3] = Math.round(al * 255);
    }
  }
}

export async function replaceBackgroundSmart(c: HTMLCanvasElement, o: BgOpts): Promise<void> {
  if (c.width * c.height > 24e6) throw new Error('Image is too large for the background tool (max about 24 MP).');
  const method = o.method ?? 'auto';
  let a: Float32Array | null = null;
  if (method !== 'plain') {
    a = await matte(c);
    if (!a && method === 'person') throw new Error('The person-detection model could not load. Check your internet or use "Plain background".');
  }
  const ctx = c.getContext('2d')!;
  const img = ctx.getImageData(0, 0, c.width, c.height);
  if (!a) a = plainAlpha(img.data, c.width, c.height, o.tolerance);
  composite(c.width, c.height, img, a, borderRef(img.data, c.width, c.height), o.color, !!o.studio);
  ctx.putImageData(img, 0, 0);
}