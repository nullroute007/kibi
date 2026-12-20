'use client';
/* eslint-disable @typescript-eslint/no-explicit-any */
import { useEffect, useMemo, useRef, useState } from 'react';
import { loadScript } from '../lib/loader';
import type { Locale } from '../lib/tools';

const QR_LIB = 'https://cdnjs.cloudflare.com/ajax/libs/qrcode-generator/1.4.4/qrcode.min.js';
type Kind = 'text' | 'whatsapp' | 'wifi';

export function QrMaker({ locale, sub }: { locale: Locale; sub?: string }) {
  const s = (en: string, ur: string) => (locale === 'ur' ? ur : en);
  const [kind, setKind] = useState<Kind>(sub === 'whatsapp' ? 'whatsapp' : sub === 'wifi' ? 'wifi' : 'text');
  const [text, setText] = useState('https://');
  const [phone, setPhone] = useState('');
  const [msg, setMsg] = useState('');
  const [ssid, setSsid] = useState('');
  const [pass, setPass] = useState('');
  const [sec, setSec] = useState<'WPA' | 'WEP' | 'nopass'>('WPA');
  const [hidden, setHidden] = useState(false);
  const [ec, setEc] = useState<'L' | 'M' | 'Q' | 'H'>('M');
  const [px, setPx] = useState(512);
  const [fg, setFg] = useState('#000000');
  const [err, setErr] = useState('');
  const cv = useRef<HTMLCanvasElement>(null);
  const modules = useRef<boolean[][]>([]);

  const content = useMemo(() => {
    if (kind === 'text') return text.trim() === 'https://' ? '' : text;
    if (kind === 'whatsapp') {
      const d = phone.replace(/\D/g, '');
      return d ? `https://wa.me/${d}${msg ? `?text=${encodeURIComponent(msg)}` : ''}` : '';
    }
    const esc = (v: string) => v.replace(/([\\;,:"])/g, '\\$1');
    return ssid ? `WIFI:T:${sec};S:${esc(ssid)};P:${sec === 'nopass' ? '' : esc(pass)};${hidden ? 'H:true;' : ''};` : '';
  }, [kind, text, phone, msg, ssid, pass, sec, hidden]);

  useEffect(() => {
    let dead = false;
    (async () => {
      const c = cv.current;
      if (!c) return;
      if (!content) { c.getContext('2d')!.clearRect(0, 0, c.width, c.height); modules.current = []; setErr(''); return; }
      try {
        await loadScript(QR_LIB);
        if (dead) return;
        const qr = (window as any).qrcode(0, ec);
        qr.addData(content);
        qr.make();
        const n: number = qr.getModuleCount();
        const m: boolean[][] = [];
        for (let r = 0; r < n; r++) { m[r] = []; for (let k = 0; k < n; k++) m[r][k] = qr.isDark(r, k); }
        modules.current = m;
        const cell = Math.max(2, Math.floor(px / (n + 8)));
        const size = cell * (n + 8);
        c.width = size; c.height = size;
        const x = c.getContext('2d')!;
        x.fillStyle = '#ffffff'; x.fillRect(0, 0, size, size);
        x.fillStyle = fg;
        for (let r = 0; r < n; r++) for (let k = 0; k < n; k++) if (m[r][k]) x.fillRect((k + 4) * cell, (r + 4) * cell, cell, cell);
        setErr('');
      } catch (e) {
        setErr(e instanceof Error && /library/i.test(e.message) ? e.message : s('This text is too long for a QR code.', 'یہ متن QR کے لیے بہت لمبا ہے۔'));
      }
    })();
    return () => { dead = true; };
  }, [content, ec, px, fg]);

  function savePng() {
    cv.current?.toBlob((b) => {
      if (!b) return;
      const url = URL.createObjectURL(b);
      const a = document.createElement('a');
      a.href = url; a.download = 'kibi-qr.png'; a.click();
      setTimeout(() => URL.revokeObjectURL(url), 2000);
    }, 'image/png');
  }
  function saveSvg() {
    const m = modules.current;
    if (!m.length) return;
    const n = m.length, t = n + 8;
    let d = '';
    for (let r = 0; r < n; r++) for (let k = 0; k < n; k++) if (m[r][k]) d += `M${k + 4} ${r + 4}h1v1h-1z`;
    const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${t} ${t}" shape-rendering="crispEdges"><rect width="${t}" height="${t}" fill="#fff"/><path d="${d}" fill="${fg}"/></svg>`;
    const url = URL.createObjectURL(new Blob([svg], { type: 'image/svg+xml' }));
    const a = document.createElement('a');
    a.href = url; a.download = 'kibi-qr.svg'; a.click();
    setTimeout(() => URL.revokeObjectURL(url), 2000);
  }

  return (
    <div>
      <div className="chips tabs" style={{ marginBottom: '1rem' }}>
        <button type="button" className="chip" data-active={kind === 'text'} onClick={() => setKind('text')}>{s('Link / Text', 'لنک / متن')}</button>
        <button type="button" className="chip" data-active={kind === 'whatsapp'} onClick={() => setKind('whatsapp')}>WhatsApp</button>
        <button type="button" className="chip" data-active={kind === 'wifi'} onClick={() => setKind('wifi')}>Wi-Fi</button>
      </div>

      {kind === 'text' && (
        <div className="opt"><input className="input" style={{ width: '100%' }} dir="ltr" value={text} onChange={(e) => setText(e.target.value)} placeholder="https://example.com" aria-label="Link or text" /></div>
      )}
      {kind === 'whatsapp' && (
        <div className="opt">
          <input className="input" style={{ width: '100%', marginBottom: '0.6rem' }} dir="ltr" inputMode="numeric" value={phone} onChange={(e) => setPhone(e.target.value)} placeholder="923001234567" aria-label="Phone number" />
          <input className="input" style={{ width: '100%' }} value={msg} onChange={(e) => setMsg(e.target.value)} placeholder={s('Message (optional)', 'پیغام (اختیاری)')} aria-label="Message" />
          <p className="note">{s('Country code first, digits only, no plus sign.', 'پہلے ملک کا کوڈ، صرف ہندسے، پلس کے بغیر۔')}</p>
        </div>
      )}
      {kind === 'wifi' && (
        <div className="opt">
          <input className="input" style={{ width: '100%', marginBottom: '0.6rem' }} value={ssid} onChange={(e) => setSsid(e.target.value)} placeholder={s('Network name (SSID)', 'نیٹ ورک کا نام')} aria-label="SSID" />
          <input className="input" style={{ width: '100%', marginBottom: '0.6rem' }} value={pass} onChange={(e) => setPass(e.target.value)} placeholder={s('Password', 'پاس ورڈ')} aria-label="Password" disabled={sec === 'nopass'} />
          <div className="chips">
            {(['WPA', 'WEP', 'nopass'] as const).map((k) => <button key={k} type="button" className="chip" data-active={sec === k} onClick={() => setSec(k)}>{k === 'nopass' ? s('No password', 'بغیر پاس ورڈ') : k}</button>)}
            <button type="button" className="chip" data-active={hidden} onClick={() => setHidden(!hidden)}>{s('Hidden network', 'چھپا ہوا نیٹ ورک')}</button>
          </div>
        </div>
      )}

      <div className="opt">
        <div className="chips">
          {[256, 512, 1024].map((n) => <button key={n} type="button" className="chip" data-active={px === n} onClick={() => setPx(n)}>{n}px</button>)}
          {(['L', 'M', 'Q', 'H'] as const).map((k) => <button key={k} type="button" className="chip" data-active={ec === k} onClick={() => setEc(k)}>{s('Error correction', 'غلطی درستگی')} {k}</button>)}
          <button type="button" className="chip" data-active={fg === '#000000'} onClick={() => setFg('#000000')}>{s('Black', 'کالا')}</button>
          <button type="button" className="chip" data-active={fg === '#0A192F'} onClick={() => setFg('#0A192F')}>{s('Navy', 'نیوی')}</button>
        </div>
      </div>

      <div className="result" style={{ marginTop: '0.5rem' }}>
        <canvas ref={cv} width={256} height={256} className="qr-canvas" data-empty={!content} />
        {!content && <p className="muted">{s('Type something above to see your QR code.', 'اوپر کچھ لکھیں، QR کوڈ یہاں نظر آئے گا۔')}</p>}
        {content && (
          <div className="row" style={{ justifyContent: 'center' }}>
            <button type="button" className="btn btn-lg shine" onClick={savePng}>⬇ PNG</button>
            <button type="button" className="btn btn-ghost" onClick={saveSvg}>⬇ SVG</button>
          </div>
        )}
      </div>
      {err && <p className="err" role="alert">{err}</p>}
    </div>
  );
}