'use client';
import { useRef, useState } from 'react';
import { processImage, type Fmt } from '../lib/engine';
import { makeZip } from '../lib/zip';
import { fmtBytes } from '../lib/format';
import type { Locale } from '../lib/tools';

interface Row { file: File; state: 'wait' | 'work' | 'done' | 'fail'; after?: number; note?: string }
const MAXF = 20;
const QUICK = [20, 50, 100, 200, 500];

export function BatchTool({ locale }: { locale: Locale; sub?: string }) {
  const s = (en: string, ur: string) => (locale === 'ur' ? ur : en);
  const [rows, setRows] = useState<Row[]>([]);
  const [kb, setKb] = useState('100');
  const [maxW, setMaxW] = useState(0);
  const [fmt, setFmt] = useState<Fmt>('auto');
  const [busy, setBusy] = useState(false);
  const [zip, setZip] = useState<Blob | null>(null);
  const [err, setErr] = useState('');
  const [hover, setHover] = useState(false);
  const abort = useRef<AbortController | null>(null);

  function take(list: File[]) {
    const imgs = list.filter((f) => f.type.startsWith('image/')).slice(0, MAXF);
    if (!imgs.length) { setErr(s('Please choose image files.', 'Ø¨Ø±Ø§Û Ú©Ø±Ù… ØªØµØ§ÙˆÛŒØ± Ù…Ù†ØªØ®Ø¨ Ú©Ø±ÛŒÚºÛ”')); return; }
    setErr(''); setZip(null);
    setRows(imgs.map((file) => ({ file, state: 'wait' as const })));
  }

  const upd = (i: number, p: Partial<Row>) => setRows((rs) => rs.map((r, k) => (k === i ? { ...r, ...p } : r)));

  async function run() {
    const target = Number(kb) * 1024;
    if (!(target >= 5 * 1024)) { setErr(s('Enter a size of at least 5 KB.', 'Ú©Ù… Ø§Ø² Ú©Ù… 5 KB Ù„Ú©Ú¾ÛŒÚºÛ”')); return; }
    const ac = new AbortController();
    abort.current = ac;
    setBusy(true); setZip(null); setErr('');
    setRows((rs) => rs.map((r) => ({ file: r.file, state: 'wait' as const })));
    const out: { name: string; blob: Blob }[] = [];
    const used = new Set<string>();
    for (let i = 0; i < rows.length; i++) {
      if (ac.signal.aborted) break;
      upd(i, { state: 'work' });
      try {
        const f = rows[i].file;
        const o = { targetBytes: target, format: fmt, mode: 'under' as const, tolerance: 0.03, signal: ac.signal } as Parameters<typeof processImage>[1];
        if (maxW) {
          const bm = await createImageBitmap(f);
          if (bm.width > maxW) o.width = maxW;
          bm.close();
        }
        const r = await processImage(f, o);
        const base = f.name.replace(/\.[^.]+$/, '') || 'image';
        let name = `${base}-${kb}kb.${r.ext}`;
        let n = 2;
        while (used.has(name)) name = `${base}-${kb}kb-${n++}.${r.ext}`;
        used.add(name);
        out.push({ name, blob: r.blob });
        upd(i, { state: 'done', after: r.blob.size, note: r.reached ? '' : s('above target', 'ÛØ¯Ù Ø³Û’ Ø²ÛŒØ§Ø¯Û') });
      } catch (e) {
        if (e instanceof DOMException && e.name === 'AbortError') break;
        upd(i, { state: 'fail', note: e instanceof Error ? e.message : 'error' });
      }
    }
    if (out.length) setZip(await makeZip(out));
    setBusy(false);
  }

  const done = rows.filter((r) => r.state === 'done').length;
  const pct = rows.length ? Math.round(((done + rows.filter((r) => r.state === 'fail').length) / rows.length) * 100) : 0;
  const before = rows.reduce((a, r) => a + r.file.size, 0);
  const after = rows.reduce((a, r) => a + (r.after ?? 0), 0);

  function saveZip() {
    if (!zip) return;
    const url = URL.createObjectURL(zip);
    const a = document.createElement('a');
    a.href = url; a.download = `kibi-images-${kb}kb.zip`; a.click();
    setTimeout(() => URL.revokeObjectURL(url), 2000);
  }

  return (
    <div>
      {!rows.length ? (
        <label
          className="dz" data-hover={hover}
          onDragOver={(e) => { e.preventDefault(); setHover(true); }}
          onDragLeave={() => setHover(false)}
          onDrop={(e) => { e.preventDefault(); setHover(false); take(Array.from(e.dataTransfer.files)); }}
        >
          <span className="dz-ico" aria-hidden="true">â–¦</span>
          <span className="btn btn-lg">{s('Select images', 'ØªØµØ§ÙˆÛŒØ± Ù…Ù†ØªØ®Ø¨ Ú©Ø±ÛŒÚº')}</span>
          <span className="muted">{s(`or drop up to ${MAXF} images here`, `ÛŒØ§ ${MAXF} ØªÚ© ØªØµØ§ÙˆÛŒØ± ÛŒÛØ§Úº ÚˆØ§Ù„ÛŒÚº`)}</span>
          <input type="file" multiple accept="image/*" className="sr-only" onChange={(e) => { take(Array.from(e.target.files ?? [])); e.target.value = ''; }} />
        </label>
      ) : (
        <>
          <div className="row">
            <input className="input w-target" dir="ltr" inputMode="decimal" value={kb} aria-label="KB" onChange={(e) => setKb(e.target.value.replace(/\D/g, ''))} />
            <span className="muted">KB</span>
            <div className="chips">
              {QUICK.map((q) => <button key={q} type="button" className="chip" data-active={kb === String(q)} onClick={() => setKb(String(q))}>{q} KB</button>)}
            </div>
          </div>
          <div className="row">
            <span className="muted">{s('Max width', 'Ø²ÛŒØ§Ø¯Û Ø³Û’ Ø²ÛŒØ§Ø¯Û Ú†ÙˆÚ‘Ø§Ø¦ÛŒ')}</span>
            <div className="chips">
              {[0, 1920, 1280, 1080, 800].map((w) => <button key={w} type="button" className="chip" data-active={maxW === w} onClick={() => setMaxW(w)}>{w ? `${w}px` : s('Original', 'Ø§ØµÙ„')}</button>)}
            </div>
            <select className="select" value={fmt} onChange={(e) => setFmt(e.target.value as Fmt)} aria-label="Format">
              <option value="auto">Auto (JPG)</option><option value="jpeg">JPG</option><option value="webp">WebP</option>
            </select>
          </div>

          <div className="batch-list">
            {rows.map((r, i) => (
              <div key={i} className="batch-row">
                <span className="file-name grow-0">{r.file.name}</span>
                <span className="grow" />
                <span className="mono muted">{fmtBytes(r.file.size)}{r.after ? ` â†’ ${fmtBytes(r.after)}` : ''}</span>
                <span aria-label={r.state}>{r.state === 'done' ? 'âœ“' : r.state === 'work' ? 'â€¦' : r.state === 'fail' ? 'âœ•' : 'Â·'}</span>
                {r.note && <span className="muted">{r.note}</span>}
              </div>
            ))}
          </div>

          {(busy || done > 0) && <div className="bar"><i style={{ width: `${pct}%` }} /></div>}
          {done > 0 && !busy && <p className="note">{done}/{rows.length} Â· {fmtBytes(before)} â†’ {fmtBytes(after)}</p>}
          {err && <p className="err" role="alert">{err}</p>}

          <div className="row" style={{ marginTop: '1rem' }}>
            <button type="button" className="btn btn-ghost" onClick={() => { abort.current?.abort(); setRows([]); setZip(null); setBusy(false); }}>{s('Clear', 'ØµØ§Ù Ú©Ø±ÛŒÚº')}</button>
            <span className="grow" />
            {busy
              ? <button type="button" className="btn btn-ghost" onClick={() => abort.current?.abort()}>{s('Cancel', 'Ù…Ù†Ø³ÙˆØ®')}</button>
              : <button type="button" className="btn" onClick={run}>{s('Compress all', 'Ø³Ø¨ Ú©Ù…Ù¾Ø±ÛŒØ³ Ú©Ø±ÛŒÚº')}</button>}
            {zip && !busy && <button type="button" className="btn btn-lg shine" onClick={saveZip}>â¬‡ {s('Download ZIP', 'ZIP ÚˆØ§Ø¤Ù† Ù„ÙˆÚˆ')}</button>}
          </div>
        </>
      )}
      {err && !rows.length && <p className="err" role="alert">{err}</p>}
    </div>
  );
}
