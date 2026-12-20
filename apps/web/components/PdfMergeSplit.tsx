'use client';
import { useState } from 'react';
import { loadPdfLibs } from '../lib/pdf';
import { makeZip } from '../lib/zip';
import { fmtBytes } from '../lib/format';
import type { Locale } from '../lib/tools';

const isPdf = (f: File) => f.type === 'application/pdf' || /\.pdf$/i.test(f.name);
function saveBlob(blob: Blob, name: string) {
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url; a.download = name; a.click();
  setTimeout(() => URL.revokeObjectURL(url), 2000);
}

export function parseRanges(input: string, n: number): number[][] {
  const parts = input.split(',').map((p) => p.trim()).filter(Boolean);
  if (!parts.length) throw new Error('Type the pages, for example 1-3, 5, 8-10.');
  return parts.map((p) => {
    const m = /^(\d+)(?:\s*-\s*(\d+))?$/.exec(p);
    if (!m) throw new Error(`"${p}" is not a valid page range.`);
    const a = parseInt(m[1], 10), b = m[2] ? parseInt(m[2], 10) : a;
    if (a < 1 || b < a || b > n) throw new Error(`Pages must be between 1 and ${n}.`);
    return Array.from({ length: b - a + 1 }, (_, i) => a - 1 + i);
  });
}

function DropBox({ multiple, label, hint, onFiles }: { multiple: boolean; label: string; hint: string; onFiles: (f: File[]) => void }) {
  const [hover, setHover] = useState(false);
  return (
    <label
      className="dz" data-hover={hover}
      onDragOver={(e) => { e.preventDefault(); setHover(true); }}
      onDragLeave={() => setHover(false)}
      onDrop={(e) => { e.preventDefault(); setHover(false); onFiles(Array.from(e.dataTransfer.files).filter(isPdf)); }}
    >
      <span className="dz-ico" aria-hidden="true">⇪</span>
      <span className="btn btn-lg">{label}</span>
      <span className="muted">{hint}</span>
      <input type="file" accept="application/pdf" multiple={multiple} className="sr-only" onChange={(e) => { onFiles(Array.from(e.target.files ?? []).filter(isPdf)); e.target.value = ''; }} />
    </label>
  );
}

export function MergePdf({ locale }: { locale: Locale; sub?: string }) {
  const s = (en: string, ur: string) => (locale === 'ur' ? ur : en);
  const [files, setFiles] = useState<File[]>([]);
  const [busy, setBusy] = useState(false);
  const [out, setOut] = useState<{ blob: Blob; pages: number } | null>(null);
  const [err, setErr] = useState('');

  const move = (i: number, d: number) => setFiles((fs) => {
    const j = i + d;
    if (j < 0 || j >= fs.length) return fs;
    const c = [...fs];
    [c[i], c[j]] = [c[j], c[i]];
    return c;
  });

  async function run() {
    setBusy(true); setErr(''); setOut(null);
    try {
      const { PDFLib } = await loadPdfLibs();
      const doc = await PDFLib.PDFDocument.create();
      let pages = 0;
      for (const f of files) {
        const src = await PDFLib.PDFDocument.load(await f.arrayBuffer(), { ignoreEncryption: true });
        const cp = await doc.copyPages(src, src.getPageIndices());
        cp.forEach((p: unknown) => { doc.addPage(p); pages++; });
      }
      const bytes: Uint8Array = await doc.save();
      setOut({ blob: new Blob([bytes as unknown as BlobPart], { type: 'application/pdf' }), pages });
    } catch (e) { setErr(e instanceof Error ? e.message : 'Could not merge these PDFs.'); }
    finally { setBusy(false); }
  }

  return (
    <div>
      {!files.length ? (
        <DropBox multiple label={s('Select PDF files', 'PDF فائلیں چنیں')} hint={s('Choose two or more PDFs', 'دو یا زیادہ PDF چنیں')} onFiles={(f) => { setFiles(f); setOut(null); }} />
      ) : (
        <>
          <div className="batch-list">
            {files.map((f, i) => (
              <div key={f.name + i} className="batch-row">
                <span className="mono muted">{i + 1}</span>
                <span className="file-name">{f.name}</span>
                <span className="grow" />
                <span className="mono muted">{fmtBytes(f.size)}</span>
                <button type="button" className="chip" style={{ height: '2rem', minWidth: '2rem', padding: 0 }} onClick={() => move(i, -1)} disabled={i === 0} aria-label="Up">↑</button>
                <button type="button" className="chip" style={{ height: '2rem', minWidth: '2rem', padding: 0 }} onClick={() => move(i, 1)} disabled={i === files.length - 1} aria-label="Down">↓</button>
                <button type="button" className="chip" style={{ height: '2rem', minWidth: '2rem', padding: 0 }} onClick={() => setFiles(files.filter((_, k) => k !== i))} aria-label="Remove">✕</button>
              </div>
            ))}
          </div>
          <div className="row">
            <label className="btn btn-ghost" style={{ minHeight: 44, cursor: 'pointer' }}>
              ＋ {s('Add more', 'مزید شامل کریں')}
              <input type="file" accept="application/pdf" multiple className="sr-only" onChange={(e) => { setFiles([...files, ...Array.from(e.target.files ?? []).filter(isPdf)]); e.target.value = ''; setOut(null); }} />
            </label>
            <button type="button" className="btn btn-ghost" style={{ minHeight: 44 }} onClick={() => { setFiles([]); setOut(null); }}>{s('Clear', 'صاف کریں')}</button>
            <span className="grow" />
            <button type="button" className="btn btn-lg" onClick={run} disabled={busy || files.length < 2}>{busy ? s('Working…', 'کام جاری ہے…') : s('Merge PDF', 'PDF جوڑیں')}</button>
          </div>
          {files.length < 2 && <p className="note">{s('Add at least two PDF files.', 'کم از کم دو PDF فائلیں شامل کریں۔')}</p>}
        </>
      )}
      {out && (
        <div className="result" style={{ marginTop: '1.2rem' }}>
          <p className="mono">{out.pages} {s('pages', 'صفحات')} · {fmtBytes(out.blob.size)}</p>
          <button type="button" className="btn btn-lg shine" onClick={() => saveBlob(out.blob, 'kibi-merged.pdf')}>⬇ {s('Download merged PDF', 'جڑی ہوئی PDF ڈاؤن لوڈ')}</button>
        </div>
      )}
      {err && <p className="err" role="alert">{err}</p>}
    </div>
  );
}

export function SplitPdf({ locale }: { locale: Locale; sub?: string }) {
  const s = (en: string, ur: string) => (locale === 'ur' ? ur : en);
  const [file, setFile] = useState<File | null>(null);
  const [count, setCount] = useState(0);
  const [mode, setMode] = useState<'extract' | 'ranges' | 'each'>('extract');
  const [range, setRange] = useState('1');
  const [busy, setBusy] = useState(false);
  const [out, setOut] = useState<{ blob: Blob; name: string; parts: number } | null>(null);
  const [err, setErr] = useState('');

  async function pick(f: File[]) {
    if (!f[0]) return;
    setErr(''); setOut(null); setFile(f[0]); setCount(0);
    try {
      const { PDFLib } = await loadPdfLibs();
      const d = await PDFLib.PDFDocument.load(await f[0].arrayBuffer(), { ignoreEncryption: true });
      setCount(d.getPageCount());
      setRange(`1-${d.getPageCount()}`);
    } catch { setErr(s('Could not open this PDF.', 'یہ PDF نہیں کھل سکی۔')); setFile(null); }
  }

  async function run() {
    if (!file) return;
    setBusy(true); setErr(''); setOut(null);
    try {
      const { PDFLib } = await loadPdfLibs();
      const src = await PDFLib.PDFDocument.load(await file.arrayBuffer(), { ignoreEncryption: true });
      const groups: number[][] = mode === 'each'
        ? Array.from({ length: count }, (_, i) => [i])
        : parseRanges(range, count);
      const base = file.name.replace(/\.[^.]+$/, '') || 'document';
      const make = async (idx: number[]) => {
        const d = await PDFLib.PDFDocument.create();
        const cp = await d.copyPages(src, idx);
        cp.forEach((p: unknown) => d.addPage(p));
        const bytes: Uint8Array = await d.save();
        return new Blob([bytes as unknown as BlobPart], { type: 'application/pdf' });
      };
      if (mode === 'extract') {
        const all = Array.from(new Set(groups.flat()));
        setOut({ blob: await make(all), name: `${base}-pages.pdf`, parts: 1 });
      } else {
        const entries = [];
        for (let i = 0; i < groups.length; i++) {
          const g = groups[i];
          const label = g.length === 1 ? `${g[0] + 1}` : `${g[0] + 1}-${g[g.length - 1] + 1}`;
          entries.push({ name: `${base}-${label}.pdf`, blob: await make(g) });
        }
        if (entries.length === 1) setOut({ blob: entries[0].blob, name: entries[0].name, parts: 1 });
        else setOut({ blob: await makeZip(entries), name: `${base}-split.zip`, parts: entries.length });
      }
    } catch (e) { setErr(e instanceof Error ? e.message : 'Could not split this PDF.'); }
    finally { setBusy(false); }
  }

  return (
    <div>
      {!file ? (
        <DropBox multiple={false} label={s('Select PDF', 'PDF چنیں')} hint={s('or drop a PDF here', 'یا PDF یہاں ڈالیں')} onFiles={pick} />
      ) : (
        <>
          <div className="file-row" style={{ marginBottom: '1rem' }}>
            <span className="pdf-badge">PDF</span>
            <div><p className="file-name">{file.name}</p><p className="muted mono" style={{ margin: 0 }}>{count ? `${count} ${s('pages', 'صفحات')} · ` : ''}{fmtBytes(file.size)}</p></div>
            <button type="button" className="btn btn-ghost" style={{ minHeight: 40, padding: '0 1rem' }} onClick={() => { setFile(null); setOut(null); }}>{s('Change', 'تبدیل کریں')}</button>
          </div>
          <div className="opt">
            <div className="chips">
              <button type="button" className="chip" data-active={mode === 'extract'} onClick={() => setMode('extract')}>{s('One PDF with these pages', 'ان صفحات کی ایک PDF')}</button>
              <button type="button" className="chip" data-active={mode === 'ranges'} onClick={() => setMode('ranges')}>{s('Separate PDF for each range', 'ہر رینج کی الگ PDF')}</button>
              <button type="button" className="chip" data-active={mode === 'each'} onClick={() => setMode('each')}>{s('Every page separate', 'ہر صفحہ الگ')}</button>
            </div>
          </div>
          {mode !== 'each' && (
            <div className="opt">
              <p className="opt-title">{s('Pages (example: 1-3, 5, 8-10)', 'صفحات (مثال: 1-3, 5, 8-10)')}</p>
              <input className="input" style={{ width: '100%' }} dir="ltr" value={range} onChange={(e) => setRange(e.target.value)} />
            </div>
          )}
          <div className="row">
            <span className="grow" />
            <button type="button" className="btn btn-lg" onClick={run} disabled={busy || !count}>{busy ? s('Working…', 'کام جاری ہے…') : s('Split PDF', 'PDF الگ کریں')}</button>
          </div>
        </>
      )}
      {out && (
        <div className="result" style={{ marginTop: '1.2rem' }}>
          <p className="mono">{out.parts} {s('file(s)', 'فائل')} · {fmtBytes(out.blob.size)}</p>
          <button type="button" className="btn btn-lg shine" onClick={() => saveBlob(out.blob, out.name)}>⬇ {s('Download', 'ڈاؤن لوڈ')}</button>
        </div>
      )}
      {err && <p className="err" role="alert">{err}</p>}
    </div>
  );
}