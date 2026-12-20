'use client';
/* eslint-disable @typescript-eslint/no-explicit-any */
import { useState } from 'react';
import { loadScript } from '../lib/loader';
import type { Locale } from '../lib/tools';

const TESS = 'https://cdn.jsdelivr.net/npm/tesseract.js@5.1.1/dist/tesseract.min.js';
type Lang = 'eng' | 'urd' | 'eng+urd';

async function prepare(file: File): Promise<HTMLCanvasElement> {
  const bmp = await createImageBitmap(file);
  const k = bmp.width < 1400 ? Math.min(2.5, 1400 / bmp.width) : bmp.width > 3200 ? 3200 / bmp.width : 1;
  const c = document.createElement('canvas');
  c.width = Math.round(bmp.width * k); c.height = Math.round(bmp.height * k);
  const x = c.getContext('2d')!;
  x.fillStyle = '#fff'; x.fillRect(0, 0, c.width, c.height);
  x.imageSmoothingQuality = 'high';
  x.drawImage(bmp, 0, 0, c.width, c.height);
  return c;
}

export function OcrTool({ locale, sub }: { locale: Locale; sub?: string }) {
  const s = (en: string, ur: string) => (locale === 'ur' ? ur : en);
  const [file, setFile] = useState<File | null>(null);
  const [lang, setLang] = useState<Lang>(sub === 'urd' ? 'urd' : 'eng');
  const [busy, setBusy] = useState(false);
  const [prog, setProg] = useState(0);
  const [status, setStatus] = useState('');
  const [text, setText] = useState('');
  const [err, setErr] = useState('');
  const [copied, setCopied] = useState(false);
  const [hover, setHover] = useState(false);

  function take(list: File[]) {
    const f = list.find((x) => x.type.startsWith('image/'));
    if (!f) { setErr(s('Please choose an image.', 'براہ کرم تصویر منتخب کریں۔')); return; }
    setFile(f); setText(''); setErr('');
  }

  async function run() {
    if (!file) return;
    setBusy(true); setErr(''); setText(''); setProg(0); setStatus(s('Starting…', 'شروع ہو رہا ہے…'));
    try {
      await loadScript(TESS);
      const T = (window as any).Tesseract;
      const canvas = await prepare(file);
      const r = await T.recognize(canvas, lang, {
        logger: (m: { progress?: number; status?: string }) => {
          if (typeof m.progress === 'number') setProg(m.progress);
          if (m.status) setStatus(m.status);
        },
      });
      setText(String(r.data.text || '').trim());
      if (!r.data.text?.trim()) setErr(s('No text was found. Try a sharper, straighter image.', 'کوئی متن نہیں ملا۔ زیادہ صاف اور سیدھی تصویر آزمائیں۔'));
    } catch (e) { setErr(e instanceof Error ? e.message : 'OCR failed.'); }
    finally { setBusy(false); }
  }

  async function copy() {
    try { await navigator.clipboard.writeText(text); setCopied(true); setTimeout(() => setCopied(false), 1500); } catch { /* ignore */ }
  }
  function download() {
    const url = URL.createObjectURL(new Blob([text], { type: 'text/plain;charset=utf-8' }));
    const a = document.createElement('a');
    a.href = url; a.download = 'kibi-text.txt'; a.click();
    setTimeout(() => URL.revokeObjectURL(url), 2000);
  }

  return (
    <div>
      {!file ? (
        <label
          className="dz" data-hover={hover}
          onDragOver={(e) => { e.preventDefault(); setHover(true); }}
          onDragLeave={() => setHover(false)}
          onDrop={(e) => { e.preventDefault(); setHover(false); take(Array.from(e.dataTransfer.files)); }}
        >
          <span className="dz-ico" aria-hidden="true">Aa</span>
          <span className="btn btn-lg">{s('Select image', 'تصویر چنیں')}</span>
          <span className="muted">{s('Photo or scanned page', 'تصویر یا اسکین صفحہ')}</span>
          <input type="file" accept="image/*" className="sr-only" onChange={(e) => { take(Array.from(e.target.files ?? [])); e.target.value = ''; }} />
        </label>
      ) : (
        <>
          <div className="file-row" style={{ marginBottom: '1rem' }}>
            <div><p className="file-name">{file.name}</p></div>
            <button type="button" className="btn btn-ghost" style={{ minHeight: 40, padding: '0 1rem' }} onClick={() => { setFile(null); setText(''); }}>{s('Change', 'تبدیل کریں')}</button>
          </div>
          <div className="opt">
            <p className="opt-title">{s('Language', 'زبان')}</p>
            <div className="chips">
              <button type="button" className="chip" data-active={lang === 'eng'} onClick={() => setLang('eng')}>English</button>
              <button type="button" className="chip" data-active={lang === 'urd'} onClick={() => setLang('urd')}>اردو</button>
              <button type="button" className="chip" data-active={lang === 'eng+urd'} onClick={() => setLang('eng+urd')}>{s('Both', 'دونوں')}</button>
            </div>
            <p className="note">{s('The first time, language data (a few MB) is downloaded. Your image is not uploaded.', 'پہلی بار زبان کا ڈیٹا (چند MB) ڈاؤن لوڈ ہوتا ہے۔ آپ کی تصویر اپ لوڈ نہیں ہوتی۔')}</p>
          </div>
          <div className="row">
            <span className="grow" />
            <button type="button" className="btn btn-lg" onClick={run} disabled={busy}>{busy ? s('Reading…', 'پڑھ رہا ہے…') : s('Extract text', 'متن نکالیں')}</button>
          </div>
          {busy && (
            <div style={{ marginTop: '1rem' }}>
              <div className="bar"><i style={{ width: `${Math.round(prog * 100)}%` }} /></div>
              <p className="note">{status} · {Math.round(prog * 100)}%</p>
            </div>
          )}
        </>
      )}
      {text && (
        <div style={{ marginTop: '1.2rem' }}>
          <textarea className="input ocr-text" value={text} onChange={(e) => setText(e.target.value)} dir={/[\u0600-\u06FF]/.test(text) ? 'rtl' : 'ltr'} aria-label="Extracted text" />
          <div className="row">
            <button type="button" className="btn" onClick={copy}>{copied ? s('Copied ✓', 'کاپی ہو گیا ✓') : s('Copy text', 'متن کاپی کریں')}</button>
            <button type="button" className="btn btn-ghost" onClick={download}>{s('Download .txt', '.txt ڈاؤن لوڈ')}</button>
          </div>
          {lang !== 'eng' && <p className="note">{s('Urdu OCR can make mistakes. Please check the text.', 'اردو OCR میں غلطیاں ہو سکتی ہیں۔ متن چیک کریں۔')}</p>}
        </div>
      )}
      {err && <p className="err" role="alert">{err}</p>}
    </div>
  );
}