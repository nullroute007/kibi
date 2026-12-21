'use client';
import { useEffect, useRef, useState } from 'react';
import { Header } from './Header';
import { Odometer } from './Odometer';
import { Compare } from './Compare';
import dynamic from 'next/dynamic';
const PdfEditor = dynamic(() => import('./PdfEditor').then((m) => m.PdfEditor), { ssr: false });
const PassportStudio = dynamic(() => import('./PassportStudio').then((m) => m.PassportStudio), { ssr: false });
import { processImage, fitCanvas, type Fmt, type ImgOpts } from '../lib/engine';
import { compressPdf, imagesToPdf } from '../lib/pdf';
import { iconToImageFile } from '../lib/icon';
import { SIZE_GROUPS, SCALES, containFile } from '../lib/sizes';
import { DOCS, BG_COLORS, makeSheet, renderPassport, type StudioState } from '../lib/passport';
import { T } from '../lib/i18n';
import { UI, infoFor, type Locale, type Mode } from '../lib/tools';
import { UI2, ACT } from '../lib/ui2';
import { fmtBytes } from '../lib/format';
import { PANELS } from './panels';

const QUICK = [20, 50, 100, 200, 500];
const OPTIONAL = ['resize', 'crop', 'convert', 'edit', 'bg', 'enhance'];
const RATIOS = ['1:1', '4:3', '3:4', '16:9', '9:16', '3:2', '2:3', '4:5', '5:4', '21:9'];
const ST0: StudioState = { zoom: 1, ox: 0, oy: 0, bg: 'white', tol: 40 };
type Phase = 'idle' | 'analyzing' | 'working' | 'done' | 'warning' | 'error';
type BgChoice = 'white' | 'blue' | 'remove' | 'custom';
type SizeTab = 'social' | 'screen' | 'square' | 'web' | 'scale';
type EditOp = 'rotate90' | 'rotate180' | 'rotate270' | 'flip' | 'gray';

interface Result {
  blob: Blob; name: string; before: number; after: number; reached: boolean;
  kind: 'image' | 'pdf'; w?: number; h?: number; q?: number; attempts: number; note?: string; reencoded: boolean; passport?: boolean;
}

const isPdfFile = (f: File) => f.type === 'application/pdf' || /\.pdf$/i.test(f.name);
const isIcon = (f: File) => /\.(icns|ico)$/i.test(f.name);
function saveBlob(blob: Blob, name: string) {
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url; a.download = name; a.click();
  setTimeout(() => URL.revokeObjectURL(url), 2000);
}

export function Workspace({ initialMode, initialKB, heading, children }: { initialMode?: Mode; initialKB?: number; heading?: { title: string; desc: string }; children?: React.ReactNode }) {
  const [locale, setLocale] = useState<Locale>('en');
  const [mode, setMode] = useState<Mode>(initialMode ?? { tool: 'compress' });
  const [files, setFiles] = useState<File[]>([]);
  const [val, setVal] = useState(String(initialKB ?? 200));
  const [unit, setUnit] = useState<'KB' | 'MB'>('KB');
  const [rw, setRw] = useState('');
  const [rh, setRh] = useState('');
  const [pct, setPct] = useState<number | null>(null);
  const [sizeTab, setSizeTab] = useState<SizeTab>('social');
  const [fitMode, setFitMode] = useState<'fill' | 'fit'>('fill');
  const [cropRatio, setCropRatio] = useState('1:1');
  const [editOp, setEditOp] = useState<EditOp>('rotate90');
  const [convFmt, setConvFmt] = useState<'jpeg' | 'png' | 'webp'>('jpeg');
  const [upEdge, setUpEdge] = useState('3840');
  const [sharpen, setSharpen] = useState(true);
  const [qual, setQual] = useState(0.92);
  const [docId, setDocId] = useState(DOCS[0].id);
  const [st, setSt] = useState<StudioState>(ST0);
  const [bgChoice, setBgChoice] = useState<BgChoice>('white');
  const [customColor, setCustomColor] = useState('#FFFFFF');
  const [bgTol, setBgTol] = useState(40);
  const [bgMethod, setBgMethod] = useState<'auto' | 'plain'>('auto');
  const [bgStudio, setBgStudio] = useState(false);
  const [fmtSel, setFmtSel] = useState<Fmt>('auto');
  const [tmode, setTmode] = useState<'under' | 'closest'>('under');
  const [lock, setLock] = useState(false);
  const [tol, setTol] = useState(3);
  const [phase, setPhase] = useState<Phase>('idle');
  const [live, setLive] = useState(0);
  const [attempt, setAttempt] = useState(0);
  const [res, setRes] = useState<Result | null>(null);
  const [err, setErr] = useState('');
  const [hover, setHover] = useState(false);
  const [shake, setShake] = useState(false);
  const [origUrl, setOrigUrl] = useState<string | null>(null);
  const [resUrl, setResUrl] = useState<string | null>(null);
  const abortRef = useRef<AbortController | null>(null);
  const t = T[locale];
  const u = UI[locale];
  const u2 = UI2[locale];
  const info = infoFor(mode, locale);
  const useH = !!heading && mode.tool === initialMode?.tool && mode.sub === initialMode?.sub;
  const file = files[0] ?? null;
  const doc = DOCS.find((d) => d.id === docId) ?? DOCS[0];

  const icnsMode = mode.tool === 'convert' && mode.sub === 'icns';
  const kind: 'imgpdf' | 'pdfedit' | 'pdf' | 'image' =
    mode.tool === 'pdf' && mode.sub === 'images' ? 'imgpdf'
    : mode.tool === 'pdf' && mode.sub === 'edit' ? 'pdfedit'
    : file && isPdfFile(file) ? 'pdf' : 'image';
  const multi = kind === 'imgpdf' || kind === 'pdfedit';
  const isPass = mode.tool === 'passport' && kind === 'image';
  const needsKB = mode.tool === 'compress' || mode.tool === 'passport' || mode.tool === 'pdf' || kind === 'pdf' || kind === 'imgpdf';
  const actKey = mode.tool === 'pdf' ? (mode.sub === 'images' ? 'imgpdf' : 'compress') : mode.tool;
  const actLabel = ACT[locale][actKey] ?? t.compress;
  const outPng = (mode.tool === 'convert' && convFmt === 'png') || (mode.tool === 'bg' && bgChoice === 'remove');
  const showQual = !needsKB && kind === 'image' && !outPng;
  const formatApplicable = ['resize', 'crop', 'enhance', 'edit'].includes(mode.tool);

  useEffect(() => {
    document.documentElement.lang = locale;
    document.documentElement.dir = locale === 'ur' ? 'rtl' : 'ltr';
    if (locale === 'ur' && !document.getElementById('urdu-font')) {
      const l = document.createElement('link');
      l.id = 'urdu-font'; l.rel = 'stylesheet';
      l.href = 'https://fonts.googleapis.com/css2?family=Noto+Nastaliq+Urdu:wght@400;500&display=swap';
      document.head.appendChild(l);
    }
  }, [locale]);

  useEffect(() => {
    if (!file || isPdfFile(file) || !file.type.startsWith('image/')) { setOrigUrl(null); return; }
    const url = URL.createObjectURL(file);
    setOrigUrl(url);
    return () => URL.revokeObjectURL(url);
  }, [file]);

  useEffect(() => {
    if (!res || res.kind !== 'image') { setResUrl(null); return; }
    const url = URL.createObjectURL(res.blob);
    setResUrl(url);
    return () => URL.revokeObjectURL(url);
  }, [res]);

  useEffect(() => {
    abortRef.current?.abort();
    setRes(null); setErr(''); setPhase('idle');
    setPct(null); setFitMode('fill'); setSizeTab('social'); setQual(0.92); setSharpen(true);
    setCropRatio(mode.tool === 'crop' && mode.sub ? mode.sub : '1:1');
    setEditOp(mode.sub === 'flip' ? 'flip' : mode.sub === 'gray' ? 'gray' : 'rotate90');
    setConvFmt(mode.sub === 'png' ? 'png' : mode.sub === 'webp' ? 'webp' : 'jpeg');
    setUpEdge(mode.tool === 'enhance' && mode.sub ? mode.sub : '3840');
    if (OPTIONAL.includes(mode.tool)) setVal('');
    else if (mode.tool === 'passport') {
      const d = (mode.sub === 'pk' ? DOCS.find((x) => x.id === 'ppsc') : undefined) ?? DOCS[0];
      setDocId(d.id); setVal(String(d.maxKB)); setUnit('KB'); setSt(ST0);
    } else setVal((v) => v || '200');
    if (mode.tool !== 'resize' && mode.tool !== 'crop') { setRw(''); setRh(''); }
    else { setRw(''); setRh(''); }
    if (mode.tool === 'bg') setBgChoice((mode.sub as BgChoice) || 'white');
    setFiles((fs) => {
      if (mode.tool === 'pdf' && mode.sub === 'images') return fs.filter((f) => f.type.startsWith('image/'));
      if (mode.tool === 'pdf' && mode.sub === 'edit') return fs.filter(isPdfFile);
      return fs.slice(0, 1);
    });
  }, [mode]);

  useEffect(() => {
    if (phase !== 'done') return;
    const id = setTimeout(() => setPhase('idle'), 2400);
    return () => clearTimeout(id);
  }, [phase]);

  function takeFiles(list: File[]) {
    if (!list.length) return;
    const ok = list.filter((f) =>
      kind === 'pdfedit' ? isPdfFile(f)
      : kind === 'imgpdf' ? f.type.startsWith('image/')
      : f.type.startsWith('image/') || isPdfFile(f) || (icnsMode && isIcon(f)));
    if (!ok.length) {
      setErr(t.badFile); setShake(true); setTimeout(() => setShake(false), 300);
      return;
    }
    setErr(''); setRes(null); setPhase('idle');
    setFiles(multi ? ok : ok.slice(0, 1));
  }
  const takeRef = useRef(takeFiles);
  takeRef.current = takeFiles;

  useEffect(() => {
    const onPaste = (e: ClipboardEvent) => {
      const el = e.target as HTMLElement;
      if (el?.isContentEditable || el?.tagName === 'INPUT') return;
      const fl = Array.from(e.clipboardData?.files ?? []);
      if (fl.length) takeRef.current(fl);
    };
    window.addEventListener('paste', onPaste);
    return () => window.removeEventListener('paste', onPaste);
  }, []);

  const num = Number(val);
  const targetBytes = val === '' ? 0 : num * (unit === 'MB' ? 1048576 : 1024);
  const optionalTarget = OPTIONAL.includes(mode.tool) && kind === 'image';
  const validTarget = val === ''
    ? optionalTarget
    : Number.isFinite(num) && targetBytes >= 5 * 1024 && targetBytes <= 50 * 1048576;

  async function run() {
    if (!file) return;
    if (!validTarget) { setErr(t.badKB); return; }
    if (mode.tool === 'resize' && kind === 'image' && !rw && !rh && !pct) { setErr(u.pickSize); return; }
    const ac = new AbortController();
    abortRef.current = ac;
    setErr(''); setRes(null); setPhase('analyzing'); setAttempt(0);
    const totalBefore = files.reduce((s, f) => s + f.size, 0);
    setLive(totalBefore);
    const onAttempt = (size: number, n: number) => { setLive(size); setAttempt(n); setPhase('working'); };
    const base = (file.name.replace(/\.[^.]+$/, '') || 'file').slice(0, 40);
    try {
      let out: Result;
      if (kind === 'imgpdf' || kind === 'pdf') {
        const r = kind === 'imgpdf'
          ? await imagesToPdf(files, targetBytes, { tolerance: tol / 100, onAttempt, signal: ac.signal })
          : await compressPdf(file, targetBytes, { tolerance: tol / 100, onAttempt, signal: ac.signal });
        out = {
          blob: r.blob, name: `kibi-${base}-${Math.round(r.blob.size / 1024)}kb.pdf`,
          before: totalBefore, after: r.blob.size, reached: r.reached, kind: 'pdf', attempts: r.attempts, reencoded: true,
        };
      } else if (isPass) {
        const bmp = await createImageBitmap(file);
        const c = await renderPassport(bmp, doc, st);
        const fr = await fitCanvas(c, { sx: 0, sy: 0, sw: c.width, sh: c.height }, c.width, c.height, {
          targetBytes, fmt: 'jpeg', mode: 'under', tolerance: tol / 100, lockDims: true, onAttempt, signal: ac.signal,
        });
        out = {
          blob: fr.blob, name: `kibi-passport-${doc.id}-${Math.round(fr.blob.size / 1024)}kb.jpg`,
          before: file.size, after: fr.blob.size, reached: fr.reached, kind: 'image',
          w: fr.w, h: fr.h, q: fr.q, attempts: fr.attempts, note: doc.label, reencoded: true, passport: true,
        };
      } else {
        const o: ImgOpts = { targetBytes, format: fmtSel, mode: tmode, tolerance: tol / 100, lockDims: lock, quality: qual, onAttempt, signal: ac.signal };
        let src = file;
        if (icnsMode) src = await iconToImageFile(file);
        const W = rw ? parseInt(rw, 10) : 0;
        const H = rh ? parseInt(rh, 10) : 0;
        if (mode.tool === 'resize') {
          if (pct) {
            const bm = await createImageBitmap(src);
            o.width = Math.max(1, Math.round((bm.width * pct) / 100));
            bm.close();
          } else if (W && H && fitMode === 'fit') {
            src = await containFile(src, W, H);
            o.format = fmtSel === 'auto' ? 'jpeg' : fmtSel;
          } else {
            if (W) o.width = W;
            if (H) o.height = H;
          }
        }
        if (mode.tool === 'crop') {
          if (W && H) { o.width = W; o.height = H; }
          else { const [a, b] = cropRatio.split(':').map(Number); o.aspect = a / b; }
        }
        if (mode.tool === 'convert') o.format = convFmt;
        if (mode.tool === 'edit') {
          if (editOp === 'rotate90') o.rotate = 90;
          if (editOp === 'rotate180') o.rotate = 180;
          if (editOp === 'rotate270') o.rotate = 270;
          if (editOp === 'flip') o.flip = true;
          if (editOp === 'gray') o.gray = true;
        }
        if (mode.tool === 'bg') {
          const color = bgChoice === 'remove' ? null : bgChoice === 'white' ? BG_COLORS.white : bgChoice === 'blue' ? BG_COLORS.blue : customColor;
          o.bg = { color, tolerance: bgTol, method: bgMethod, studio: bgStudio };
        }
        if (mode.tool === 'enhance') { o.longEdge = Number(upEdge); o.sharpen = sharpen; }
        const r = await processImage(src, o);
        out = {
          blob: r.blob, name: `kibi-${base}-${Math.round(r.blob.size / 1024)}kb.${r.ext}`,
          before: file.size, after: r.blob.size, reached: r.reached, kind: 'image',
          w: r.w, h: r.h, q: r.q, attempts: r.attempts, note: r.note, reencoded: r.reencoded,
        };
      }
      setRes(out); setLive(out.after);
      setPhase(out.reached ? 'done' : 'warning');
    } catch (e) {
      if (e instanceof DOMException && e.name === 'AbortError') { setPhase('idle'); return; }
      setErr(e instanceof Error ? e.message : t.failed);
      setPhase('error');
    }
  }

  async function sheet() {
    if (!res) return;
    try { saveBlob(await makeSheet(res.blob, doc), 'kibi-passport-sheet-4x6.jpg'); }
    catch (e) { setErr(e instanceof Error ? e.message : t.failed); }
  }

  function reset() {
    abortRef.current?.abort();
    setFiles([]); setRes(null); setErr(''); setPhase('idle');
  }

  const busy = phase === 'analyzing' || phase === 'working';
  const before = res ? res.before : files.reduce((s, f) => s + f.size, 0);
  const ratio = before ? Math.min(1, live / before) : 1;
  const showResult = busy || !!res;
  const islandText =
    phase === 'working' ? `${t.attempt} ${attempt} · ${fmtBytes(live)}`
    : phase === 'analyzing' ? t.analyzing
    : phase === 'done' && res ? `${t.saved} ${fmtBytes(res.before)} → ${fmtBytes(res.after)}`
    : phase === 'warning' ? t.floor
    : phase === 'error' ? t.failed
    : t.ready;
  const accept = kind === 'imgpdf' ? 'image/*' : kind === 'pdfedit' ? 'application/pdf' : icnsMode ? '.icns,.ico,image/*' : 'image/*,application/pdf';
  const ext = (file?.name.split('.').pop() || 'FILE').toUpperCase().slice(0, 4);

  // size picker used by Resize and Crop
  const sizePicker = (withScale: boolean) => {
    const tabs: SizeTab[] = withScale ? ['social', 'screen', 'square', 'web', 'scale'] : ['social', 'screen', 'square', 'web'];
    const tab: SizeTab = !withScale && sizeTab === 'scale' ? 'social' : sizeTab;
    const items = SIZE_GROUPS.find((g) => g.id === tab)?.items ?? [];
    return (
      <div className="sizes-box">
        <div className="chips tabs">
          {tabs.map((id) => (
            <button key={id} type="button" className="chip" data-active={tab === id} onClick={() => setSizeTab(id)}>{u[id]}</button>
          ))}
        </div>
        <div className="chips">
          {tab === 'scale'
            ? SCALES.map((p) => (
              <button key={p} type="button" className="chip" data-active={pct === p} onClick={() => { setPct(p); setRw(''); setRh(''); }}>{p}%</button>
            ))
            : items.map((it) => (
              <button key={it.label} type="button" className="chip" data-active={!pct && rw === String(it.w) && rh === String(it.h)}
                onClick={() => { setRw(String(it.w)); setRh(String(it.h)); setPct(null); }}>
                {it.label} <span className="mono muted" style={{ fontSize: '0.75rem' }}>{it.w}×{it.h}</span>
              </button>
            ))}
        </div>
        <div className="row" style={{ marginTop: '0.9rem' }}>
          <span className="muted">{u2.custom}</span>
          <input className="input w-dim" dir="ltr" inputMode="numeric" placeholder={t.width} aria-label={t.width} value={rw} onChange={(e) => { setRw(e.target.value.replace(/\D/g, '')); setPct(null); }} />
          <span aria-hidden="true">×</span>
          <input className="input w-dim" dir="ltr" inputMode="numeric" placeholder={t.height} aria-label={t.height} value={rh} onChange={(e) => { setRh(e.target.value.replace(/\D/g, '')); setPct(null); }} />
          {withScale && rw && rh && !pct && (
            <span className="chips">
              <button type="button" className="chip" data-active={fitMode === 'fill'} onClick={() => setFitMode('fill')}>{u.fill}</button>
              <button type="button" className="chip" data-active={fitMode === 'fit'} onClick={() => setFitMode('fit')}>{u.fit}</button>
            </span>
          )}
        </div>
      </div>
    );
  };

  const Panel = PANELS[mode.tool];
  if (Panel) {
    return (
      <>
        <Header mode={mode} onSelect={setMode} locale={locale} onLocale={setLocale} />
        <main className="main">
          <div className="hero" key={`${mode.tool}-${mode.sub ?? ''}-${locale}`}>
            <h1>{useH ? heading!.title : info.title}</h1>
            <p>{useH ? heading!.desc : info.desc}</p>
            <span className="badge">{t.privacy}</span>
          </div>
          <section className="card"><Panel locale={locale} sub={mode.sub} /></section>
        </main>
        {children}
      </>
    );
  }
  return (
    <>
      <Header mode={mode} onSelect={setMode} locale={locale} onLocale={setLocale} />
      {kind !== 'pdfedit' && (
        <div className="island" data-phase={phase} role="status" aria-live="polite">
          <span className="dot" /> <span>{islandText}</span>
        </div>
      )}

      <main className="main">
        <div className="hero" key={`${mode.tool}-${mode.sub ?? ''}-${locale}`}>
          <h1>{useH ? heading!.title : info.title}</h1>
          <p>{useH ? heading!.desc : info.desc}</p>
          <span className="badge">{t.privacy}</span>
        </div>

        {/* STEP 1 */}
        <section className="card">
          <h2 className="step-h"><span className="step-n">1</span>{t.s1}</h2>
          {!files.length ? (
            <label
              className="dz" data-hover={hover} data-shake={shake}
              onDragOver={(e) => { e.preventDefault(); setHover(true); }}
              onDragLeave={() => setHover(false)}
              onDrop={(e) => { e.preventDefault(); setHover(false); takeFiles(Array.from(e.dataTransfer.files)); }}
            >
              <span className="dz-ico" aria-hidden="true">⇪</span>
              <span className="btn btn-lg">{hover ? t.dropRelease : u.select}</span>
              <span className="muted">{u.orDrop} · {t.dropSub}</span>
              <input
                type="file" className="sr-only" multiple={multi} accept={accept}
                onChange={(e) => { takeFiles(Array.from(e.target.files ?? [])); e.target.value = ''; }}
              />
            </label>
          ) : (
            <div className="file-row">
              {origUrl && !multi ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img className="thumb" src={origUrl} alt="" decoding="async" />
              ) : (
                <span className="pdf-badge">{multi ? files.length : file && isPdfFile(file) ? 'PDF' : ext}</span>
              )}
              <div>
                <p className="file-name">{multi ? `${files.length} ${kind === 'imgpdf' ? t.images : 'PDF'}` : file!.name}</p>
                <p className="muted mono" style={{ margin: 0 }}>{fmtBytes(files.reduce((s, f) => s + f.size, 0))}</p>
              </div>
              <button type="button" className="btn btn-ghost" style={{ minHeight: 40, padding: '0 1rem' }} onClick={reset}>{t.change}</button>
            </div>
          )}
          {err && !files.length && <p className="err" role="alert">{err}</p>}
        </section>

        {/* PDF EDITOR replaces steps 2 and 3 */}
        {kind === 'pdfedit' && files.length > 0 && (
          <section className="card">
            <PdfEditor key={files.map((f) => f.name + f.size).join('|')} files={files} locale={locale} />
          </section>
        )}

        {/* STEP 2: options depend on the tool */}
        {kind !== 'pdfedit' && (
          <section className="card" data-off={!files.length}>
            <h2 className="step-h"><span className="step-n">2</span>{needsKB ? t.s2 : u2.options}</h2>

            {isPass && (
              <div className="opt">
                <PassportStudio
                  url={origUrl} docs={DOCS} doc={doc} st={st} onSt={setSt} t={t}
                  onDoc={(id) => {
                    const d = DOCS.find((x) => x.id === id) ?? DOCS[0];
                    setDocId(id); setVal(String(d.maxKB)); setUnit('KB'); setSt((s) => ({ ...s, ox: 0, oy: 0 }));
                  }}
                />
              </div>
            )}

            {mode.tool === 'resize' && kind === 'image' && <div className="opt">{sizePicker(true)}</div>}

            {mode.tool === 'crop' && kind === 'image' && (
              <>
                <div className="opt">
                  <p className="opt-title">{u2.ratio}</p>
                  <div className="chips">
                    {RATIOS.map((r) => (
                      <button key={r} type="button" className="chip" data-active={!rw && !rh && cropRatio === r}
                        onClick={() => { setCropRatio(r); setRw(''); setRh(''); }}>{r}</button>
                    ))}
                  </div>
                </div>
                <div className="opt">
                  <p className="opt-title">{u2.orSize}</p>
                  {sizePicker(false)}
                </div>
              </>
            )}

            {mode.tool === 'enhance' && kind === 'image' && (
              <div className="opt">
                <p className="opt-title">{u2.longEdge}</p>
                <div className="chips">
                  {([['1920', 'HD · 1920'], ['2560', '2K · 2560'], ['3840', '4K · 3840'], ['7680', '8K · 7680']] as const).map(([k, label]) => (
                    <button key={k} type="button" className="chip" data-active={upEdge === k} onClick={() => setUpEdge(k)}>{label}</button>
                  ))}
                  <button type="button" className="chip" data-active={sharpen} onClick={() => setSharpen(!sharpen)}>✦ {u2.sharpen}</button>
                </div>
                <p className="note">{t.enhanceNote}</p>
              </div>
            )}

            {mode.tool === 'edit' && kind === 'image' && (
              <div className="opt">
                <div className="chips">
                  {([['rotate90', u2.rot90], ['rotate180', u2.rot180], ['rotate270', u2.rot270], ['flip', u2.flip], ['gray', u2.gray]] as const).map(([k, label]) => (
                    <button key={k} type="button" className="chip" data-active={editOp === k} onClick={() => setEditOp(k)}>{label}</button>
                  ))}
                </div>
              </div>
            )}

            {mode.tool === 'convert' && kind === 'image' && (
              <div className="opt">
                <p className="opt-title">{u2.format}</p>
                <div className="chips">
                  {([['jpeg', 'JPG'], ['png', 'PNG'], ['webp', 'WebP']] as const).map(([k, label]) => (
                    <button key={k} type="button" className="chip" data-active={convFmt === k} onClick={() => setConvFmt(k)}>{label}</button>
                  ))}
                </div>
                {icnsMode && <p className="note">{locale === 'ur' ? 'شفاف حصے سفید ہو جائیں گے۔ سب سے بڑی تصویر استعمال ہوتی ہے۔' : 'Transparent areas become white. The largest image inside the icon is used.'}</p>}
              </div>
            )}

            {mode.tool === 'bg' && kind === 'image' && (
              <div className="opt">
                <div className="chips">
                  {([['white', t.bgWhite], ['blue', t.bgBlue], ['custom', t.bgCustom], ['remove', t.bgRemove]] as const).map(([k, label]) => (
                    <button key={k} type="button" className="chip" data-active={bgChoice === k} onClick={() => setBgChoice(k)}>{label}</button>
                  ))}
                  </div>
                <p className="opt-title" style={{ marginTop: '0.9rem' }}>{locale === 'ur' ? 'کوئی بھی رنگ' : 'Any colour'}</p>
                <div className="chips">
                  {['#FFFFFF', '#F5F0E6', '#E4E4E4', '#BFD9F2', '#3A6FC4', '#0A192F', '#C62828', '#F2C94C', '#000000'].map((c) => (
                    <button key={c} type="button" className="chip" aria-label={c} data-active={bgChoice === 'custom' && customColor.toLowerCase() === c.toLowerCase()} onClick={() => { setBgChoice('custom'); setCustomColor(c); }}><span className="swatch" style={{ background: c }} /></button>
                  ))}
                  <input type="color" aria-label={t.bgCustom} value={customColor} onChange={(e) => { setBgChoice('custom'); setCustomColor(e.target.value); }} />
                </div>
                <label className="muted" style={{ display: 'grid', gap: '0.3rem', marginTop: '0.8rem', fontSize: '0.8rem' }}>{t.bgTol}
                  <input type="range" min={10} max={120} value={bgTol} onChange={(e) => setBgTol(Number(e.target.value))} />
                </label>
                <div className="chips" style={{ marginTop: '0.8rem' }}>
                  <button type="button" className="chip" data-active={bgMethod === 'auto'} onClick={() => setBgMethod('auto')}>{locale === 'ur' ? 'اسمارٹ (لوگوں کے لیے)' : 'Smart (people)'}</button>
                  <button type="button" className="chip" data-active={bgMethod === 'plain'} onClick={() => setBgMethod('plain')}>{locale === 'ur' ? 'سادہ بیک گراؤنڈ' : 'Plain background'}</button>
                </div>
                <div className="chips" style={{ marginTop: '0.6rem' }}>
                  <button type="button" className="chip" data-active={!bgStudio} onClick={() => setBgStudio(false)}>{locale === 'ur' ? 'سادہ رنگ' : 'Pure colour'}</button>
                  <button type="button" className="chip" data-active={bgStudio} onClick={() => setBgStudio(true)}>{locale === 'ur' ? 'اسٹوڈیو گریڈینٹ' : 'Studio gradient'}</button>
                </div>
                <p className="note">{t.bgNote}</p>
              </div>
            )}

            {showQual && (
              <div className="opt">
                <p className="opt-title">{u2.quality}</p>
                <div className="chips">
                  {([[0.82, u2.qStd], [0.92, u2.qHigh], [0.98, u2.qMax]] as const).map(([q, label]) => (
                    <button key={q} type="button" className="chip" data-active={qual === q} onClick={() => setQual(q)}>
                      {label} <span className="mono muted" style={{ fontSize: '0.75rem' }}>{Math.round(q * 100)}%</span>
                    </button>
                  ))}
                </div>
              </div>
            )}

            {needsKB ? (
              <div className="row">
                <input
                  className="input w-target" dir="ltr" inputMode="decimal" placeholder={t.target}
                  aria-label={t.target} value={val}
                  onChange={(e) => setVal(e.target.value.replace(/[^\d.]/g, ''))}
                />
                <select className="select" aria-label="Unit" value={unit} onChange={(e) => setUnit(e.target.value as 'KB' | 'MB')}>
                  <option value="KB">KB</option><option value="MB">MB</option>
                </select>
                <div className="chips">
                  {QUICK.map((q) => (
                    <button key={q} type="button" className="chip" data-active={unit === 'KB' && val === String(q)} onClick={() => { setUnit('KB'); setVal(String(q)); }}>{q} KB</button>
                  ))}
                </div>
                <span className="grow" />
                {busy ? <button type="button" className="btn btn-ghost" onClick={() => abortRef.current?.abort()}>{t.cancel}</button> : null}
                <button type="button" className="btn" onClick={run} disabled={!files.length || busy}>
                  {busy ? t.working : actLabel}
                </button>
              </div>
            ) : (
              <div className="row">
                <span className="grow" />
                {busy ? <button type="button" className="btn btn-ghost" onClick={() => abortRef.current?.abort()}>{t.cancel}</button> : null}
                <button type="button" className="btn btn-lg" onClick={run} disabled={!files.length || busy}>
                  {busy ? t.working : actLabel}
                </button>
              </div>
            )}

            {!isPass && (
              <details className="adv">
                <summary>{t.advanced}</summary>
                <div className="adv-grid">
                  {!needsKB && (
                    <label>{u2.limit}
                      <span className="row" style={{ gap: '0.4rem', marginTop: 0 }}>
                        <input className="input w-target" dir="ltr" inputMode="decimal" placeholder="KB" value={val} onChange={(e) => setVal(e.target.value.replace(/[^\d.]/g, ''))} />
                        <select className="select" aria-label="Unit" value={unit} onChange={(e) => setUnit(e.target.value as 'KB' | 'MB')}>
                          <option value="KB">KB</option><option value="MB">MB</option>
                        </select>
                      </span>
                    </label>
                  )}
                  {kind === 'image' && (needsKB ? mode.tool !== 'convert' : formatApplicable) && (
                    <label>{t.format}
                      <select className="select" value={fmtSel} onChange={(e) => setFmtSel(e.target.value as Fmt)}>
                        <option value="auto">Auto (JPG)</option><option value="jpeg">JPG</option><option value="webp">WebP</option><option value="png">PNG</option>
                      </select>
                    </label>
                  )}
                  {kind === 'image' && needsKB && (
                    <label>{t.target}
                      <select className="select" value={tmode} onChange={(e) => setTmode(e.target.value as 'under' | 'closest')}>
                        <option value="under">{t.mUnder}</option><option value="closest">{t.mClosest}</option>
                      </select>
                    </label>
                  )}
                  {needsKB && (
                    <label>{t.tol}
                      <select className="select" value={tol} onChange={(e) => setTol(Number(e.target.value))}>
                        <option value={1}>1%</option><option value={3}>3%</option><option value={5}>5%</option>
                      </select>
                    </label>
                  )}
                  {kind === 'image' && needsKB && (
                    <label className="check"><input type="checkbox" checked={lock} onChange={(e) => setLock(e.target.checked)} /> {t.lock}</label>
                  )}
                </div>
              </details>
            )}
            {err && !!files.length && <p className="err" role="alert">{err}</p>}
          </section>
        )}

        {/* STEP 3 */}
        {kind !== 'pdfedit' && (
          <section className="card" data-off={!showResult}>
            <h2 className="step-h"><span className="step-n">3</span>{t.s3}</h2>
            {showResult ? (
              <div className="result">
                <div className="sizes" dir="ltr">
                  <span className="from mono">{fmtBytes(before)}</span>
                  <span className="arrow" aria-hidden="true">→</span>
                  <span
                    className="size-chip" data-done={!!res} data-state={res && !res.reached ? 'warn' : ''}
                    style={{ transform: `scale(${1.015 - 0.015 * ratio}, ${0.94 + 0.06 * ratio})` }}
                  >
                    <span className="big"><Odometer value={live / 1024} /></span>
                    <span className="unit">KB</span>
                  </span>
                </div>

                {busy && <p className="muted">{t.attempt} {attempt}</p>}

                {res && (
                  <>
                    <div className="meta">
                      {res.kind === 'image' && res.w ? (
                        <span className="mono">{res.w}×{res.h} px · {Math.round((res.q ?? 1) * 100)}% · {res.attempts} {t.attempt.toLowerCase()}</span>
                      ) : res.kind === 'pdf' ? (
                        <span className="mono">{res.attempts} {t.attempt.toLowerCase()}</span>
                      ) : null}
                      {res.note && <span>{res.note}</span>}
                      {res.kind === 'image' && res.reencoded && !res.passport && <span>{t.removed}</span>}
                      {res.kind === 'pdf' && <span>{t.scanNote}</span>}
                      {!res.reached && <span style={{ color: 'var(--warn)' }}>{t.missed}</span>}
                    </div>

                    {res.passport && resUrl && (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img className="pass-out" src={resUrl} alt="" />
                    )}

                    <button type="button" className="btn btn-lg shine" onClick={() => saveBlob(res.blob, res.name)}>⬇ {t.download}</button>
                    {res.passport && <button type="button" className="btn btn-ghost" onClick={sheet}>{t.sheet}</button>}
                    <button type="button" className="btn btn-ghost" style={{ minHeight: 40 }} onClick={reset}>{t.again}</button>

                    {res.kind === 'image' && !res.passport && origUrl && resUrl && res.reencoded && (
                      <Compare before={origUrl} after={resUrl} beforeLabel={`${t.original} ${fmtBytes(res.before)}`} afterLabel={`${t.result} ${fmtBytes(res.after)}`} />
                    )}
                  </>
                )}
              </div>
            ) : (
              <p className="muted" style={{ textAlign: 'center', margin: 0 }}>—</p>
            )}
          </section>
        )}
      </main>
      {children}
    </>
  );
}
