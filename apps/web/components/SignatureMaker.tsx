'use client';
import { useEffect, useRef, useState } from 'react';
import { extractFromPhoto, finish, trimCanvas, type Ink } from '../lib/signature';
import { fitCanvas } from '../lib/engine';
import { fmtBytes } from '../lib/format';
import type { Locale } from '../lib/tools';

function saveBlob(blob: Blob, name: string) {
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url; a.download = name; a.click();
  setTimeout(() => URL.revokeObjectURL(url), 2000);
}

export function SignatureMaker({ locale }: { locale: Locale; sub?: string }) {
  const s = (en: string, ur: string) => (locale === 'ur' ? ur : en);
  const [tab, setTab] = useState<'photo' | 'draw'>('photo');
  const [file, setFile] = useState<File | null>(null);
  const [strength, setStrength] = useState(0.5);
  const [ink, setInk] = useState<Ink>('black');
  const [transparent, setTransparent] = useState(true);
  const [maxW, setMaxW] = useState(0);
  const [kb, setKb] = useState('');
  const [out, setOut] = useState<HTMLCanvasElement | null>(null);
  const [preview, setPreview] = useState('');
  const [err, setErr] = useState('');
  const [note, setNote] = useState('');
  const [hover, setHover] = useState(false);
  const [bv, setBv] = useState(0);
  const [pv, setPv] = useState(0);
  const bmp = useRef<ImageBitmap | null>(null);
  const pad = useRef<HTMLCanvasElement>(null);
  const drawing = useRef(false);

  useEffect(() => {
    if (!file) { bmp.current = null; setOut(null); setPreview(''); return; }
    createImageBitmap(file).then((b) => { bmp.current = b; setBv((v) => v + 1); }).catch(() => setErr(s('Could not read this image.', 'تصویر نہیں کھل سکی۔')));
  }, [file]);

  useEffect(() => {
    const id = setTimeout(() => {
      try {
        let base: HTMLCanvasElement | null = null;
        if (tab === 'photo') {
          if (!bmp.current) return;
          base = extractFromPhoto(bmp.current, strength, ink);
          if (!base) { setErr(s('No signature found. Use a darker pen, better light, or raise Strength.', 'دستخط نہیں ملا۔ گہرا قلم، بہتر روشنی استعمال کریں یا شدت بڑھائیں۔')); setOut(null); setPreview(''); return; }
        } else if (pad.current) {
          base = trimCanvas(pad.current);
          if (!base) { setOut(null); setPreview(''); return; }
        }
        if (!base) return;
        const f = finish(base, transparent, maxW);
        setErr('');
        setOut(f);
        setPreview(f.toDataURL('image/png'));
      } catch (e) { setErr(e instanceof Error ? e.message : 'Error'); }
    }, 150);
    return () => clearTimeout(id);
  }, [tab, bv, pv, strength, ink, transparent, maxW]);

  const pt = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const c = pad.current!;
    const r = c.getBoundingClientRect();
    return { x: ((e.clientX - r.left) * c.width) / r.width, y: ((e.clientY - r.top) * c.height) / r.height };
  };
  function down(e: React.PointerEvent<HTMLCanvasElement>) {
    const c = pad.current!;
    c.setPointerCapture(e.pointerId);
    const x = c.getContext('2d')!;
    x.strokeStyle = ink === 'blue' ? '#1830a0' : '#0c0c10';
    x.lineWidth = 3.4; x.lineCap = 'round'; x.lineJoin = 'round';
    const p = pt(e);
    x.beginPath(); x.moveTo(p.x, p.y); x.lineTo(p.x + 0.1, p.y + 0.1); x.stroke();
    drawing.current = true;
  }
  function move(e: React.PointerEvent<HTMLCanvasElement>) {
    if (!drawing.current) return;
    const x = pad.current!.getContext('2d')!;
    const p = pt(e);
    x.lineTo(p.x, p.y); x.stroke();
  }
  function up() { if (drawing.current) { drawing.current = false; setPv((v) => v + 1); } }
  function clearPad() {
    const c = pad.current;
    if (c) c.getContext('2d')!.clearRect(0, 0, c.width, c.height);
    setPv((v) => v + 1);
  }

  async function download() {
    if (!out) return;
    setNote('');
    try {
      const target = kb ? Number(kb) * 1024 : 0;
      const fmt = transparent ? 'png' : 'jpeg';
      const r = await fitCanvas(out, { sx: 0, sy: 0, sw: out.width, sh: out.height }, out.width, out.height, { targetBytes: target, fmt, mode: 'under', tolerance: 0.05, minEdge: 60 });
      saveBlob(r.blob, `signature.${fmt === 'png' ? 'png' : 'jpg'}`);
      setNote(`${r.w}×${r.h} px · ${fmtBytes(r.blob.size)}${r.reached ? '' : ' · ' + s('above your size limit', 'سائز کی حد سے زیادہ')}`);
    } catch (e) { setErr(e instanceof Error ? e.message : 'Error'); }
  }

  return (
    <div>
      <div className="chips tabs" style={{ marginBottom: '1rem' }}>
        <button type="button" className="chip" data-active={tab === 'photo'} onClick={() => setTab('photo')}>{s('From a photo', 'تصویر سے')}</button>
        <button type="button" className="chip" data-active={tab === 'draw'} onClick={() => setTab('draw')}>{s('Draw it', 'خود ڈرا کریں')}</button>
      </div>

      {tab === 'photo' && !file && (
        <label
          className="dz" data-hover={hover}
          onDragOver={(e) => { e.preventDefault(); setHover(true); }}
          onDragLeave={() => setHover(false)}
          onDrop={(e) => { e.preventDefault(); setHover(false); const f = e.dataTransfer.files[0]; if (f?.type.startsWith('image/')) setFile(f); }}
        >
          <span className="dz-ico" aria-hidden="true">✍</span>
          <span className="btn btn-lg">{s('Select signature photo', 'دستخط کی تصویر چنیں')}</span>
          <span className="muted">{s('Dark pen on white paper, even light', 'سفید کاغذ پر گہرا قلم، یکساں روشنی')}</span>
          <input type="file" accept="image/*" className="sr-only" onChange={(e) => { const f = e.target.files?.[0]; if (f) setFile(f); e.target.value = ''; }} />
        </label>
      )}
      {tab === 'photo' && file && (
        <div className="file-row" style={{ marginBottom: '0.8rem' }}>
          <div><p className="file-name">{file.name}</p></div>
          <button type="button" className="btn btn-ghost" style={{ minHeight: 40, padding: '0 1rem' }} onClick={() => setFile(null)}>{s('Change', 'تبدیل کریں')}</button>
        </div>
      )}
      {tab === 'draw' && (
        <div style={{ marginBottom: '0.8rem' }}>
          <canvas ref={pad} width={700} height={240} className="sig-pad" onPointerDown={down} onPointerMove={move} onPointerUp={up} onPointerCancel={up} />
          <div className="row"><button type="button" className="btn btn-ghost" style={{ minHeight: 38 }} onClick={clearPad}>{s('Clear', 'صاف کریں')}</button><span className="muted">{s('Draw with mouse or finger', 'ماؤس یا انگلی سے ڈرا کریں')}</span></div>
        </div>
      )}

      <div className="opt">
        <p className="opt-title">{s('Ink colour', 'سیاہی کا رنگ')}</p>
        <div className="chips">
          {([['black', s('Black', 'کالا')], ['blue', s('Blue', 'نیلا')], ['keep', s('Original', 'اصل')]] as const).map(([k, label]) => {
            if (tab === 'draw' && k === 'keep') return null;
            return <button key={k} type="button" className="chip" data-active={ink === k} onClick={() => setInk(k)}>{label}</button>;
          })}
        </div>
      </div>
      {tab === 'photo' && (
        <div className="opt">
          <label className="muted" style={{ display: 'grid', gap: '0.3rem', fontSize: '0.8rem' }}>{s('Strength (raise if the signature looks faint)', 'شدت (دستخط ہلکا ہو تو بڑھائیں)')}
            <input type="range" min={0.1} max={0.95} step={0.05} value={strength} onChange={(e) => setStrength(Number(e.target.value))} />
          </label>
        </div>
      )}
      <div className="opt">
        <p className="opt-title">{s('Background', 'بیک گراؤنڈ')}</p>
        <div className="chips">
          <button type="button" className="chip" data-active={transparent} onClick={() => setTransparent(true)}>{s('Transparent PNG', 'شفاف PNG')}</button>
          <button type="button" className="chip" data-active={!transparent} onClick={() => setTransparent(false)}>{s('White JPG', 'سفید JPG')}</button>
        </div>
      </div>
      <div className="opt">
        <p className="opt-title">{s('Width', 'چوڑائی')}</p>
        <div className="chips">
          {[0, 140, 200, 300, 500].map((w) => <button key={w} type="button" className="chip" data-active={maxW === w} onClick={() => setMaxW(w)}>{w ? `${w}px` : s('Original', 'اصل')}</button>)}
          <span className="row" style={{ gap: '0.4rem', marginTop: 0 }}>
            <input className="input w-dim" dir="ltr" inputMode="numeric" placeholder={s('Limit KB', 'KB حد')} value={kb} onChange={(e) => setKb(e.target.value.replace(/\D/g, ''))} />
            <span className="muted">KB</span>
          </span>
        </div>
      </div>

      {preview && (
        <div className="result" style={{ marginTop: '1rem' }}>
          <div className="checker"><img src={preview} alt="" /></div>
          <button type="button" className="btn btn-lg shine" onClick={download}>⬇ {s('Download signature', 'دستخط ڈاؤن لوڈ کریں')}</button>
          {note && <p className="note" style={{ margin: 0 }}>{note}</p>}
        </div>
      )}
      {err && <p className="err" role="alert">{err}</p>}
    </div>
  );
}