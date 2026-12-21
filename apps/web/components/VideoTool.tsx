'use client';
import { useEffect, useRef, useState } from 'react';
import { probeVideo, transcodeVideo, type VFormat, type VideoInfo } from '../lib/video';
import { fmtBytes } from '../lib/format';
import type { Locale } from '../lib/tools';

const RES = [0, 480, 720, 1080, 1440, 2160, 4320];
const RES_LABEL: Record<number, string> = { 0: 'Original', 480: '480p', 720: '720p HD', 1080: '1080p Full HD', 1440: '1440p 2K', 2160: '2160p 4K', 4320: '4320p 8K (experimental)' };
const BASE_BR: Record<number, number> = { 480: 1.2e6, 720: 2.8e6, 1080: 5.5e6, 1440: 10e6, 2160: 22e6, 4320: 45e6 };
const QUAL = [['Small', 0.6], ['Balanced', 1], ['High', 1.6]] as const;

function nearestBr(h: number) {
  const keys = Object.keys(BASE_BR).map(Number);
  const k = keys.reduce((a, b) => (Math.abs(b - h) < Math.abs(a - h) ? b : a));
  return BASE_BR[k];
}

interface Out { url: string; size: number; w: number; h: number; aw: number; ah: number; ext: string; codec: string }

export function VideoTool({ locale, sub }: { locale: Locale; sub?: string }) {
  const s = (en: string, ur: string) => (locale === 'ur' ? ur : en);
  const [file, setFile] = useState<File | null>(null);
  const [info, setInfo] = useState<VideoInfo | null>(null);
  const [res, setRes] = useState(sub === 'upscale' ? 2160 : 720);
  const [q, setQ] = useState(1);
  const [mb, setMb] = useState('');
  const [fmt, setFmt] = useState<VFormat>('auto');
  const [busy, setBusy] = useState(false);
  const [prog, setProg] = useState(0);
  const [out, setOut] = useState<Out | null>(null);
  const [err, setErr] = useState('');
  const [hover, setHover] = useState(false);
  const abort = useRef<AbortController | null>(null);

  useEffect(() => () => { if (out) URL.revokeObjectURL(out.url); }, [out]);

  async function take(list: File[]) {
    const f = list.find((x) => x.type.startsWith('video/'));
    if (!f) { setErr(s('Please choose a video file.', 'براہ کرم ویڈیو فائل چنیں۔')); return; }
    setErr(''); setOut(null); setFile(f); setInfo(null);
    try { setInfo(await probeVideo(f)); } catch (e) { setErr(e instanceof Error ? e.message : 'Error'); setFile(null); }
  }

  const heightOut = res || info?.h || 720;
  const bitrate = () => {
    if (mb && info) return Math.max(150000, (Number(mb) * 8 * 1048576) / info.duration - 128000);
    return nearestBr(heightOut) * q;
  };
  const est = info ? ((bitrate() + 128000) * info.duration) / 8 : 0;

  async function run() {
    if (!file || !info) return;
    if (document.hidden) { setErr(s('Keep this tab visible while converting.', 'تبدیلی کے دوران یہ ٹیب نظر آتا رہے۔')); return; }
    const ac = new AbortController();
    abort.current = ac;
    setBusy(true); setErr(''); setOut(null); setProg(0);
    try {
      const r = await transcodeVideo(file, { height: res, bitrate: bitrate(), fps: 30, format: fmt, onProgress: setProg, signal: ac.signal });
      setOut({ url: URL.createObjectURL(r.blob), size: r.blob.size, w: r.w, h: r.h, aw: r.actualW, ah: r.actualH, ext: r.ext, codec: r.codec });
    } catch (e) {
      if (!(e instanceof DOMException && e.name === 'AbortError')) setErr(e instanceof Error ? e.message : 'Video conversion failed.');
    } finally { setBusy(false); }
  }

  const smaller = out ? out.ah < out.h * 0.95 : false;

  return (
    <div>
      {!file ? (
        <label
          className="dz" data-hover={hover}
          onDragOver={(e) => { e.preventDefault(); setHover(true); }}
          onDragLeave={() => setHover(false)}
          onDrop={(e) => { e.preventDefault(); setHover(false); take(Array.from(e.dataTransfer.files)); }}
        >
          <span className="dz-ico" aria-hidden="true">▶</span>
          <span className="btn btn-lg">{s('Select video', 'ویڈیو چنیں')}</span>
          <span className="muted">{s('MP4, MOV, WebM… (what your browser can play)', 'MP4, MOV, WebM… (جو براؤزر چلا سکے)')}</span>
          <input type="file" accept="video/*" className="sr-only" onChange={(e) => { take(Array.from(e.target.files ?? [])); e.target.value = ''; }} />
        </label>
      ) : (
        <>
          <div className="file-row" style={{ marginBottom: '1rem' }}>
            <div>
              <p className="file-name">{file.name}</p>
              <p className="muted mono" style={{ margin: 0 }}>{fmtBytes(file.size)}{info ? ` · ${info.w}×${info.h} · ${Math.round(info.duration)}s` : ''}</p>
            </div>
            <button type="button" className="btn btn-ghost" style={{ minHeight: 40, padding: '0 1rem' }} onClick={() => { abort.current?.abort(); setFile(null); setOut(null); }}>{s('Change', 'تبدیل کریں')}</button>
          </div>

          <div className="opt">
            <p className="opt-title">{s('Frame size', 'فریم سائز')}</p>
            <div className="chips">
              {RES.map((r) => <button key={r} type="button" className="chip" data-active={res === r} onClick={() => setRes(r)}>{RES_LABEL[r]}</button>)}
            </div>
            {res >= 2160 && <p className="note">{s('For 4K choose WebM (best in Chrome or Edge). MP4 encoders in many browsers stop at 1080p.', '4K کے لیے WebM چنیں (Chrome یا Edge میں بہترین)۔ کئی براؤزرز کا MP4 انکوڈر 1080p پر رک جاتا ہے۔')}</p>}
            {res === 4320 && <p className="note" style={{ color: 'var(--warn)' }}>{s('8K video is experimental. Most computers cannot encode it and may show an error.', '8K ویڈیو تجرباتی ہے۔ زیادہ تر کمپیوٹر اسے انکوڈ نہیں کر سکتے، ایرر آ سکتا ہے۔')}</p>}
          </div>
          <div className="opt">
            <p className="opt-title">{s('Format', 'فارمیٹ')}</p>
            <div className="chips">
              <button type="button" className="chip" data-active={fmt === 'auto'} onClick={() => setFmt('auto')}>Auto</button>
              <button type="button" className="chip" data-active={fmt === 'webm'} onClick={() => setFmt('webm')}>{s('WebM (best for 4K)', 'WebM (4K کے لیے بہترین)')}</button>
              <button type="button" className="chip" data-active={fmt === 'mp4'} onClick={() => setFmt('mp4')}>{s('MP4 (more compatible)', 'MP4 (زیادہ مطابقت)')}</button>
            </div>
          </div>
          <div className="opt">
            <p className="opt-title">{s('Quality', 'کوالٹی')}</p>
            <div className="chips">
              {QUAL.map(([label, v]) => <button key={label} type="button" className="chip" data-active={!mb && q === v} onClick={() => { setQ(v); setMb(''); }}>{label}</button>)}
              <span className="row" style={{ gap: '0.4rem', marginTop: 0 }}>
                <input className="input w-dim" dir="ltr" inputMode="decimal" placeholder={s('Target MB', 'ہدف MB')} value={mb} onChange={(e) => setMb(e.target.value.replace(/[^\d.]/g, ''))} />
                <span className="muted">MB</span>
              </span>
            </div>
            {info && <p className="note">{s('Estimated size', 'اندازاً سائز')}: {fmtBytes(est)}</p>}
          </div>

          <p className="note" style={{ marginTop: 0 }}>{s('This runs in real time inside your browser, so it takes about as long as the video. Keep this tab open and visible. Making a video bigger cannot add real detail.', 'یہ آپ کے براؤزر میں اصل وقت میں چلتا ہے، یعنی ویڈیو جتنا وقت لگے گا۔ یہ ٹیب کھلا اور نظر آتا رہے۔ ویڈیو بڑی کرنے سے نئی تفصیل نہیں بنتی۔')}</p>

          <div className="row">
            <span className="grow" />
            {busy
              ? <button type="button" className="btn btn-ghost" onClick={() => abort.current?.abort()}>{s('Cancel', 'منسوخ')}</button>
              : <button type="button" className="btn btn-lg" onClick={run} disabled={!info}>{s('Convert video', 'ویڈیو بدلیں')}</button>}
          </div>
          {busy && (
            <div style={{ marginTop: '1rem' }}>
              <div className="bar"><i style={{ width: `${Math.round(prog * 100)}%` }} /></div>
              <p className="note">{Math.round(prog * 100)}%</p>
            </div>
          )}
        </>
      )}

      {out && file && (
        <div className="result" style={{ marginTop: '1.2rem' }}>
          <video className="video-prev" src={out.url} controls />
          <p className="mono">{fmtBytes(file.size)} → {fmtBytes(out.size)}</p>
          <p className="mono muted">{s('Requested', 'مطلوبہ')} {out.w}×{out.h} · {s('Actual', 'اصل')} {out.aw}×{out.ah} · {out.codec}</p>
          {smaller && <p className="note" style={{ color: 'var(--warn)' }}>{s('Your browser reduced the size. Try Format: WebM in Chrome or Edge, or a lower size.', 'آپ کے براؤزر نے سائز گھٹا دیا۔ Chrome یا Edge میں WebM آزمائیں، یا کم سائز چنیں۔')}</p>}
          <a className="btn btn-lg shine" href={out.url} download={`kibi-video-${out.ah}p.${out.ext}`}>⬇ {s('Download video', 'ویڈیو ڈاؤن لوڈ')}</a>
        </div>
      )}
      {err && <p className="err" role="alert">{err}</p>}
    </div>
  );
}