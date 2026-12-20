/* eslint-disable @typescript-eslint/no-explicit-any */
export interface PdfOpts {
  tolerance: number;
  onAttempt?: (size: number, n: number) => void;
  signal?: AbortSignal;
}
export interface PdfResult { blob: Blob; reached: boolean; pages: number; attempts: number }

const CDN = {
  pdfjs: 'https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.min.js',
  worker: 'https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.worker.min.js',
  lib: 'https://cdnjs.cloudflare.com/ajax/libs/pdf-lib/1.17.1/pdf-lib.min.js',
};
const loaded: Record<string, Promise<void>> = {};
function load(src: string): Promise<void> {
  if (!loaded[src]) {
    loaded[src] = new Promise<void>((res, rej) => {
      const s = document.createElement('script');
      s.src = src; s.async = true;
      s.onload = () => res();
      s.onerror = () => { delete loaded[src]; rej(new Error('Could not load the PDF tools. Check your internet connection.')); };
      document.head.appendChild(s);
    });
  }
  return loaded[src];
}
export async function loadPdfLibs() {
  await Promise.all([load(CDN.pdfjs), load(CDN.lib)]);
  const w = window as any;
  w.pdfjsLib.GlobalWorkerOptions.workerSrc = CDN.worker;
  return { pdfjs: w.pdfjsLib, PDFLib: w.PDFLib };
}

interface Src { w: number; h: number; render: (s: number) => Promise<HTMLCanvasElement> }
function cv(w: number, h: number) {
  const c = document.createElement('canvas');
  c.width = Math.max(1, Math.round(w)); c.height = Math.max(1, Math.round(h));
  return c;
}
function abortCheck(sig?: AbortSignal) { if (sig?.aborted) throw new DOMException('Cancelled', 'AbortError'); }

async function pdfSources(file: File, pdfjs: any): Promise<Src[]> {
  const data = new Uint8Array(await file.arrayBuffer());
  const doc = await pdfjs.getDocument({ data }).promise;
  if (doc.numPages > 40) throw new Error('This PDF has more than 40 pages. Browser mode supports up to 40.');
  const out: Src[] = [];
  for (let i = 1; i <= doc.numPages; i++) {
    const page = await doc.getPage(i);
    const vp = page.getViewport({ scale: 1 });
    out.push({
      w: vp.width, h: vp.height,
      render: async (s: number) => {
        const v = page.getViewport({ scale: s });
        const c = cv(v.width, v.height);
        const x = c.getContext('2d')!;
        x.fillStyle = '#fff'; x.fillRect(0, 0, c.width, c.height);
        await page.render({ canvasContext: x, viewport: v }).promise;
        return c;
      },
    });
  }
  return out;
}

async function imgSources(files: File[]): Promise<Src[]> {
  const out: Src[] = [];
  for (const f of files) {
    const b = await createImageBitmap(f);
    let w = b.width * 0.75, h = b.height * 0.75;
    if (w > 595) { h = (h * 595) / w; w = 595; }
    out.push({
      w, h,
      render: async (s: number) => {
        const c = cv(b.width * s, b.height * s);
        const x = c.getContext('2d')!;
        x.fillStyle = '#fff'; x.fillRect(0, 0, c.width, c.height);
        x.drawImage(b, 0, 0, c.width, c.height);
        return c;
      },
    });
  }
  return out;
}

async function solve(PDFLib: any, srcs: Src[], scales: number[], T: number, o: PdfOpts): Promise<PdfResult> {
  let attempts = 0;
  let smallest: Blob | null = null;
  const assemble = async (canvases: HTMLCanvasElement[], q: number) => {
    const pdf = await PDFLib.PDFDocument.create();
    for (let i = 0; i < canvases.length; i++) {
      const jb: Blob = await new Promise((res, rej) =>
        canvases[i].toBlob((b) => (b ? res(b) : rej(new Error('Encoding failed'))), 'image/jpeg', q));
      const img = await pdf.embedJpg(new Uint8Array(await jb.arrayBuffer()));
      const pg = pdf.addPage([srcs[i].w, srcs[i].h]);
      pg.drawImage(img, { x: 0, y: 0, width: srcs[i].w, height: srcs[i].h });
    }
    const bytes: Uint8Array = await pdf.save({ useObjectStreams: true });
    return new Blob([bytes as unknown as BlobPart], { type: 'application/pdf' });
  };
  for (const s of scales) {
    abortCheck(o.signal);
    const canvases: HTMLCanvasElement[] = [];
    for (const sr of srcs) canvases.push(await sr.render(s));
    let lo = 0.35, hi = 0.92;
    let best: Blob | null = null;
    for (let i = 0; i < 6; i++) {
      abortCheck(o.signal);
      const q = (lo + hi) / 2;
      const b = await assemble(canvases, q);
      attempts++;
      o.onAttempt?.(b.size, attempts);
      if (!smallest || b.size < smallest.size) smallest = b;
      if (b.size <= T) {
        if (!best || b.size > best.size) best = b;
        if (b.size >= T * (1 - o.tolerance)) return { blob: b, reached: true, pages: srcs.length, attempts };
        lo = q;
      } else hi = q;
    }
    if (best) return { blob: best, reached: true, pages: srcs.length, attempts };
  }
  return { blob: smallest as Blob, reached: false, pages: srcs.length, attempts };
}

export async function compressPdf(file: File, T: number, o: PdfOpts): Promise<PdfResult> {
  const { pdfjs, PDFLib } = await loadPdfLibs();
  const srcs = await pdfSources(file, pdfjs);
  return solve(PDFLib, srcs, [1.6, 1.25, 1, 0.8, 0.65, 0.5, 0.4], T, o);
}

export async function imagesToPdf(files: File[], T: number, o: PdfOpts): Promise<PdfResult> {
  const { PDFLib } = await loadPdfLibs();
  const srcs = await imgSources(files);
  return solve(PDFLib, srcs, [1, 0.8, 0.65, 0.5, 0.4, 0.3], T, o);
}
