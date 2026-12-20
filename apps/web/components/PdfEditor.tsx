'use client';
/* eslint-disable @typescript-eslint/no-explicit-any */
import { useEffect, useRef, useState } from 'react';
import { loadPdfLibs } from '../lib/pdf';
import { fmtBytes } from '../lib/format';
import type { Locale } from '../lib/tools';

type ToolId = 'edit' | 'text' | 'image' | 'highlight' | 'whiteout' | 'draw';
interface PageItem { id: number; src: number; no: number; rot: number; base: number; w: number; h: number }
interface Item {
  id: number; page: number; kind: 'text' | 'rect' | 'path' | 'img'; x: number; y: number; w?: number; h?: number;
  text?: string; size?: number; bold?: boolean; color: string; mode?: 'highlight' | 'whiteout';
  pts?: number[][]; sw?: number; img?: string; ratio?: number;
}
interface TextBit { id: number; x: number; w: number; ty: number; ry: number; rh: number; size: number; str: string }
interface Prev { url: string; w: number; h: number }

const SCALE = 1.5;
const LATIN = /^[\x20-\x7E\u00A0-\u00FF\n]*$/;
const clamp = (v: number) => Math.min(1, Math.max(0, v));
const hexRgb = (h: string): [number, number, number] => {
  const n = parseInt(h.replace('#', ''), 16);
  return [((n >> 16) & 255) / 255, ((n >> 8) & 255) / 255, (n & 255) / 255];
};

const L = {
  en: {
    s1: '1. Click any text on the page', s2: '2. Type to change it', s3: '3. Press Download',
    edit: 'Edit text', text: 'Add text', image: 'Add image', more: 'More', highlight: 'Highlight', whiteout: 'White box', draw: 'Draw', addPdf: 'Add another PDF',
    undo: 'Undo', redo: 'Redo', save: 'Download PDF', size: 'Size', bold: 'Bold', colour: 'Colour', width: 'Width', del: 'Delete',
    page: 'Page', of: 'of', loading: 'Loading pageâ€¦', working: 'Workingâ€¦', pickImg: 'Choose image',
    rotLock: 'Rotated pages cannot be edited. Rotate it back first.', saved: 'Saved', empty: 'No pages left.',
    limit: 'Browser mode supports up to 60 pages.', latin: 'Text supports English letters only.',
    hintText: 'Click where you want the text, then type.', hintImg: 'Choose an image, then click on the page to place it.',
    hintHl: 'Drag over text to highlight it.', hintWo: 'Drag to cover something with white.', hintDraw: 'Draw with mouse or finger.',
    blank: 'No text found on this page (it may be a scan). Use "Add text" instead.',
  },
  ur: {
    s1: '1. ØµÙØ­Û’ Ù¾Ø± Ú©Ø³ÛŒ Ø¨Ú¾ÛŒ Ù…ØªÙ† Ù¾Ø± Ú©Ù„Ú© Ú©Ø±ÛŒÚº', s2: '2. Ù„Ú©Ú¾ Ú©Ø± Ø¨Ø¯Ù„ÛŒÚº', s3: '3. ÚˆØ§Ø¤Ù† Ù„ÙˆÚˆ Ø¯Ø¨Ø§Ø¦ÛŒÚº',
    edit: 'Ù…ØªÙ† Ø§ÛŒÚˆÙ¹', text: 'Ù…ØªÙ† Ø´Ø§Ù…Ù„ Ú©Ø±ÛŒÚº', image: 'ØªØµÙˆÛŒØ± Ø´Ø§Ù…Ù„ Ú©Ø±ÛŒÚº', more: 'Ù…Ø²ÛŒØ¯', highlight: 'ÛØ§Ø¦ÛŒ Ù„Ø§Ø¦Ù¹', whiteout: 'Ø³ÙÛŒØ¯ ÚˆØ¨Û', draw: 'Ù‚Ù„Ù…', addPdf: 'Ø§ÛŒÚ© Ø§ÙˆØ± PDF Ø´Ø§Ù…Ù„ Ú©Ø±ÛŒÚº',
    undo: 'ÙˆØ§Ù¾Ø³', redo: 'Ø¯ÙˆØ¨Ø§Ø±Û', save: 'PDF ÚˆØ§Ø¤Ù† Ù„ÙˆÚˆ', size: 'Ø³Ø§Ø¦Ø²', bold: 'Ù…ÙˆÙ¹Ø§', colour: 'Ø±Ù†Ú¯', width: 'Ú†ÙˆÚ‘Ø§Ø¦ÛŒ', del: 'Ø­Ø°Ù',
    page: 'ØµÙØ­Û', of: 'Ø§Ø²', loading: 'ØµÙØ­Û Ù„ÙˆÚˆ ÛÙˆ Ø±ÛØ§ ÛÛ’â€¦', working: 'Ú©Ø§Ù… Ø¬Ø§Ø±ÛŒ ÛÛ’â€¦', pickImg: 'ØªØµÙˆÛŒØ± Ù…Ù†ØªØ®Ø¨ Ú©Ø±ÛŒÚº',
    rotLock: 'Ú¯Ú¾Ù…Ø§Ø¦Û’ ÛÙˆØ¦Û’ ØµÙØ­Û’ Ù¾Ø± Ø§ÛŒÚˆÙ¹ Ù…Ù…Ú©Ù† Ù†ÛÛŒÚºÛ” Ù¾ÛÙ„Û’ ÙˆØ§Ù¾Ø³ Ú¯Ú¾Ù…Ø§Ø¦ÛŒÚºÛ”', saved: 'Ù…Ø­ÙÙˆØ¸ ÛÙˆ Ú¯Ø¦ÛŒ', empty: 'Ú©ÙˆØ¦ÛŒ ØµÙØ­Û Ø¨Ø§Ù‚ÛŒ Ù†ÛÛŒÚºÛ”',
    limit: 'Ø¨Ø±Ø§Ø¤Ø²Ø± Ù…ÙˆÚˆ Ù…ÛŒÚº Ø²ÛŒØ§Ø¯Û Ø³Û’ Ø²ÛŒØ§Ø¯Û 60 ØµÙØ­Ø§ØªÛ”', latin: 'Ù…ØªÙ† Ù…ÛŒÚº ØµØ±Ù Ø§Ù†Ú¯Ø±ÛŒØ²ÛŒ Ø­Ø±ÙˆÙ Ú†Ù„ Ø³Ú©ØªÛ’ ÛÛŒÚºÛ”',
    hintText: 'Ø¬ÛØ§Úº Ù…ØªÙ† Ú†Ø§ÛÛŒÛ’ ÙˆÛØ§Úº Ú©Ù„Ú© Ú©Ø±ÛŒÚºØŒ Ù¾Ú¾Ø± Ù„Ú©Ú¾ÛŒÚºÛ”', hintImg: 'ØªØµÙˆÛŒØ± Ù…Ù†ØªØ®Ø¨ Ú©Ø±ÛŒÚºØŒ Ù¾Ú¾Ø± ØµÙØ­Û’ Ù¾Ø± Ú©Ù„Ú© Ú©Ø± Ú©Û’ Ø±Ú©Ú¾ÛŒÚºÛ”',
    hintHl: 'ÛØ§Ø¦ÛŒ Ù„Ø§Ø¦Ù¹ Ú©Ø±Ù†Û’ Ú©Û’ Ù„ÛŒÛ’ Ù…ØªÙ† Ù¾Ø± ÚˆØ±ÛŒÚ¯ Ú©Ø±ÛŒÚºÛ”', hintWo: 'Ø³ÙÛŒØ¯ Ø±Ù†Ú¯ Ø³Û’ ÚˆÚ¾Ø§Ù†Ù¾Ù†Û’ Ú©Û’ Ù„ÛŒÛ’ ÚˆØ±ÛŒÚ¯ Ú©Ø±ÛŒÚºÛ”', hintDraw: 'Ù…Ø§Ø¤Ø³ ÛŒØ§ Ø§Ù†Ú¯Ù„ÛŒ Ø³Û’ ÚˆØ±Ø§ Ú©Ø±ÛŒÚºÛ”',
    blank: 'Ø§Ø³ ØµÙØ­Û’ Ù¾Ø± Ù…ØªÙ† Ù†ÛÛŒÚº Ù…Ù„Ø§ (Ø´Ø§ÛŒØ¯ Ø§Ø³Ú©ÛŒÙ† ÛÛ’)Û” "Ù…ØªÙ† Ø´Ø§Ù…Ù„ Ú©Ø±ÛŒÚº" Ø§Ø³ØªØ¹Ù…Ø§Ù„ Ú©Ø±ÛŒÚºÛ”',
  },
} as const;

async function renderTo(docs: any[], p: { src: number; no: number; base: number; rot: number }, scale: number, q: number) {
  const page = await docs[p.src].getPage(p.no);
  const vp = page.getViewport({ scale, rotation: (p.base + p.rot) % 360 });
  const c = document.createElement('canvas');
  c.width = Math.round(vp.width); c.height = Math.round(vp.height);
  const x = c.getContext('2d')!;
  x.fillStyle = '#fff'; x.fillRect(0, 0, c.width, c.height);
  await page.render({ canvasContext: x, viewport: vp }).promise;
  return { url: c.toDataURL('image/jpeg', q), w: vp.width, h: vp.height };
}

function TextBox(props: {
  item: Item; pw: number; editable: boolean; selected: boolean;
  onSelect: () => void; onDrag: (e: React.PointerEvent) => void; onDone: (t: string) => void;
}) {
  const { item, pw, editable, selected, onSelect, onDrag, onDone } = props;
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const el = ref.current;
    if (el && document.activeElement !== el && el.innerText !== (item.text || '')) el.innerText = item.text || '';
  }, [item.text]);
  return (
    <div
      className="we-item" data-sel={selected}
      style={{ left: `${item.x * 100}%`, top: `${item.y * 100}%`, pointerEvents: editable ? 'auto' : 'none' }}
      onPointerDown={(e) => e.stopPropagation()}
    >
      {selected && <span className="we-handle" onPointerDown={onDrag} title="Move">âœ¥</span>}
      <div
        ref={ref} data-wid={item.id} className="we-text"
        contentEditable={editable} suppressContentEditableWarning spellCheck={false}
        style={{ fontSize: `${((item.size || 14) / pw) * 100}cqw`, color: item.color, fontWeight: item.bold ? 700 : 400 }}
        onFocus={onSelect}
        onBlur={(e) => onDone(e.currentTarget.innerText.replace(/\n+$/, ''))}
        onPaste={(e) => { e.preventDefault(); document.execCommand('insertText', false, e.clipboardData.getData('text/plain')); }}
      />
    </div>
  );
}

export function PdfEditor({ files, locale }: { files: File[]; locale: Locale }) {
  const T = L[locale];
  const [pages, setPages] = useState<PageItem[]>([]);
  const [items, setItems] = useState<Item[]>([]);
  const [sel, setSel] = useState<number | null>(null);
  const [tool, setTool] = useState<ToolId>('edit');
  const [more, setMore] = useState(false);
  const [fs, setFs] = useState(14);
  const [fb, setFb] = useState(false);
  const [fc, setFc] = useState('#000000');
  const [hl, setHl] = useState('#FFE066');
  const [dc, setDc] = useState('#000000');
  const [dw, setDw] = useState(2);
  const [pend, setPend] = useState<{ url: string; ratio: number } | null>(null);
  const [prev, setPrev] = useState<Record<number, Prev>>({});
  const [bitsMap, setBitsMap] = useState<Record<number, TextBit[]>>({});
  const [used, setUsed] = useState<Set<string>>(new Set());
  const [focusId, setFocusId] = useState<number | null>(null);
  const [busy, setBusy] = useState(true);
  const [msg, setMsg] = useState('');
  const [err, setErr] = useState('');
  const [, setHv] = useState(0);

  const srcs = useRef<File[]>([]);
  const docs = useRef<any[]>([]);
  const counter = useRef(1);
  const pagesRef = useRef<PageItem[]>([]);
  const prevRef = useRef<Record<number, Prev>>({});
  const loading = useRef<Set<number>>(new Set());
  const obs = useRef<IntersectionObserver | null>(null);
  const init = useRef(false);
  const itemsRef = useRef<Item[]>([]);
  const hist = useRef<Item[][]>([[]]);
  const hpos = useRef(0);
  const drawing = useRef<number | null>(null);
  const rdrag = useRef<{ id: number; x0: number; y0: number } | null>(null);
  pagesRef.current = pages;

  const selItem = items.find((i) => i.id === sel) ?? null;

  function apply(n: Item[]) { itemsRef.current = n; setItems(n); }
  function commit(n?: Item[]) {
    if (n) apply(n);
    if (JSON.stringify(hist.current[hpos.current]) !== JSON.stringify(itemsRef.current)) {
      const h = hist.current.slice(0, hpos.current + 1);
      h.push(itemsRef.current);
      if (h.length > 60) h.shift();
      hist.current = h; hpos.current = h.length - 1;
    }
    setHv((v) => v + 1);
  }
  function undo() { if (hpos.current > 0) { hpos.current--; apply(hist.current[hpos.current]); setSel(null); setHv((v) => v + 1); } }
  function redo() { if (hpos.current < hist.current.length - 1) { hpos.current++; apply(hist.current[hpos.current]); setSel(null); setHv((v) => v + 1); } }
  function patchSel(p: Partial<Item>) { if (sel !== null) commit(itemsRef.current.map((i) => (i.id === sel ? { ...i, ...p } : i))); }
  function removeSel() { if (sel !== null) { commit(itemsRef.current.filter((i) => i.id !== sel)); setSel(null); } }

  async function ensure(id: number) {
    const p = pagesRef.current.find((x) => x.id === id);
    if (!p || loading.current.has(id) || prevRef.current[id]) return;
    loading.current.add(id);
    try {
      const r = await renderTo(docs.current, p, SCALE, 0.92);
      prevRef.current = { ...prevRef.current, [id]: { url: r.url, w: r.w, h: r.h } };
      setPrev(prevRef.current);
      if ((p.base + p.rot) % 360 === 0) {
        const { pdfjs } = await loadPdfLibs();
        const page = await docs.current[p.src].getPage(p.no);
        const vp = page.getViewport({ scale: 1, rotation: 0 });
        const tc = await page.getTextContent();
        const out: TextBit[] = [];
        let k = 0;
        for (const it of tc.items as any[]) {
          if (!it.str || !it.str.trim()) continue;
          const tx = pdfjs.Util.transform(vp.transform, it.transform);
          const hPt = Math.hypot(tx[2], tx[3]);
          out.push({
            id: k++, x: tx[4] / vp.width, w: it.width / vp.width,
            ty: (tx[5] - hPt * 0.92) / vp.height, ry: (tx[5] - hPt * 0.85) / vp.height, rh: (hPt * 1.05) / vp.height,
            size: hPt, str: it.str,
          });
        }
        setBitsMap((s) => ({ ...s, [id]: out }));
      }
    } catch { /* ignore */ } finally { loading.current.delete(id); }
  }

  const observe = (el: HTMLDivElement | null) => {
    if (!el) return;
    if (!obs.current) {
      obs.current = new IntersectionObserver((es) => {
        for (const e of es) if (e.isIntersecting) ensure(Number((e.target as HTMLElement).dataset.pid));
      }, { rootMargin: '700px' });
    }
    obs.current.observe(el);
  };
  useEffect(() => () => obs.current?.disconnect(), []);

  async function addFiles(list: File[]) {
    setBusy(true); setErr('');
    try {
      const { pdfjs } = await loadPdfLibs();
      const add: PageItem[] = [];
      for (const f of list) {
        const doc = await pdfjs.getDocument({ data: new Uint8Array(await f.arrayBuffer()) }).promise;
        const si = docs.current.length;
        docs.current.push(doc); srcs.current.push(f);
        for (let n = 1; n <= doc.numPages; n++) {
          if (pagesRef.current.length + add.length >= 60) throw new Error(T.limit);
          const pg = await doc.getPage(n);
          const vp = pg.getViewport({ scale: 1, rotation: 0 });
          add.push({ id: counter.current++, src: si, no: n, rot: 0, base: pg.rotate || 0, w: vp.width, h: vp.height });
        }
      }
      setPages((p) => [...p, ...add]);
    } catch (e) {
      setErr(e instanceof Error ? e.message : 'Could not open this PDF.');
    } finally { setBusy(false); }
  }

  useEffect(() => {
    if (init.current) return;
    init.current = true;
    addFiles(files);
  }, []);

  useEffect(() => {
    if (focusId === null) return;
    const el = document.querySelector(`[data-wid="${focusId}"]`) as HTMLElement | null;
    if (el) {
      el.focus();
      const r = document.createRange();
      r.selectNodeContents(el); r.collapse(false);
      const s = window.getSelection();
      s?.removeAllRanges(); s?.addRange(r);
    }
    setFocusId(null);
  }, [focusId, items]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const el = e.target as HTMLElement;
      if (el.isContentEditable || el.tagName === 'INPUT' || el.tagName === 'SELECT') return;
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'z') { e.preventDefault(); undo(); }
      else if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'y') { e.preventDefault(); redo(); }
      else if ((e.key === 'Delete' || e.key === 'Backspace') && sel !== null) { e.preventDefault(); removeSel(); }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  });

  const pos = (el: HTMLElement, e: { clientX: number; clientY: number }) => {
    const r = el.getBoundingClientRect();
    return { x: clamp((e.clientX - r.left) / r.width), y: clamp((e.clientY - r.top) / r.height) };
  };

  function stageDown(e: React.PointerEvent<HTMLDivElement>, p: PageItem) {
    const locked = (p.base + p.rot) % 360 !== 0;
    if (tool !== 'edit' && locked) { setErr(T.rotLock); return; }
    setErr('');
    const pt = pos(e.currentTarget, e);
    if (tool === 'text') {
      const it: Item = { id: counter.current++, page: p.id, kind: 'text', x: pt.x, y: pt.y, text: '', size: fs, bold: fb, color: fc };
      apply([...itemsRef.current, it]); setSel(it.id); setFocusId(it.id); setTool('edit');
    } else if (tool === 'highlight' || tool === 'whiteout') {
      const it: Item = { id: counter.current++, page: p.id, kind: 'rect', x: pt.x, y: pt.y, w: 0, h: 0, color: tool === 'highlight' ? hl : '#ffffff', mode: tool };
      apply([...itemsRef.current, it]);
      rdrag.current = { id: it.id, x0: pt.x, y0: pt.y };
      e.currentTarget.setPointerCapture(e.pointerId);
    } else if (tool === 'draw') {
      const it: Item = { id: counter.current++, page: p.id, kind: 'path', x: 0, y: 0, pts: [[pt.x, pt.y]], color: dc, sw: dw };
      apply([...itemsRef.current, it]);
      drawing.current = it.id;
      e.currentTarget.setPointerCapture(e.pointerId);
    } else if (tool === 'image') {
      if (!pend) { setErr(T.hintImg); return; }
      const it: Item = { id: counter.current++, page: p.id, kind: 'img', x: pt.x, y: pt.y, w: 0.25, img: pend.url, ratio: pend.ratio, color: '' };
      commit([...itemsRef.current, it]); setSel(it.id); setTool('edit');
    } else setSel(null);
  }
  function stageMove(e: React.PointerEvent<HTMLDivElement>) {
    if (rdrag.current) {
      const pt = pos(e.currentTarget, e); const { id, x0, y0 } = rdrag.current;
      apply(itemsRef.current.map((i) => (i.id === id ? { ...i, x: Math.min(x0, pt.x), y: Math.min(y0, pt.y), w: Math.abs(pt.x - x0), h: Math.abs(pt.y - y0) } : i)));
    } else if (drawing.current !== null) {
      const pt = pos(e.currentTarget, e); const id = drawing.current;
      apply(itemsRef.current.map((i) => {
        if (i.id !== id || !i.pts) return i;
        const last = i.pts[i.pts.length - 1];
        if (Math.hypot(pt.x - last[0], pt.y - last[1]) < 0.002) return i;
        return { ...i, pts: [...i.pts, [pt.x, pt.y]] };
      }));
    }
  }
  function stageUp() {
    if (rdrag.current) {
      const id = rdrag.current.id; rdrag.current = null;
      const it = itemsRef.current.find((i) => i.id === id);
      if (!it || (it.w || 0) < 0.005 || (it.h || 0) < 0.003) apply(itemsRef.current.filter((i) => i.id !== id));
      else commit();
    } else if (drawing.current !== null) { drawing.current = null; commit(); }
  }

  function startDrag(e: React.PointerEvent, id: number, how: 'move' | 'resize') {
    e.stopPropagation(); e.preventDefault();
    const stage = (e.currentTarget as HTMLElement).closest('.we-stage') as HTMLElement | null;
    const it = itemsRef.current.find((i) => i.id === id);
    if (!stage || !it) return;
    const rect = stage.getBoundingClientRect();
    const sx = e.clientX, sy = e.clientY, ox = it.x, oy = it.y, ow = it.w || 0, oh = it.h || 0;
    const mv = (ev: PointerEvent) => {
      const dx = (ev.clientX - sx) / rect.width, dy = (ev.clientY - sy) / rect.height;
      apply(itemsRef.current.map((i) => {
        if (i.id !== id) return i;
        if (how === 'move') return { ...i, x: clamp(ox + dx), y: clamp(oy + dy) };
        if (i.kind === 'rect') return { ...i, w: Math.max(0.01, ow + dx), h: Math.max(0.01, oh + dy) };
        if (i.kind === 'img') return { ...i, w: Math.max(0.03, ow + dx) };
        return i;
      }));
    };
    const up = () => { window.removeEventListener('pointermove', mv); window.removeEventListener('pointerup', up); commit(); };
    window.addEventListener('pointermove', mv); window.addEventListener('pointerup', up);
  }

  function finishText(id: number, t: string) {
    const it = itemsRef.current.find((i) => i.id === id);
    if (!it) return;
    if (t.trim() === '') { commit(itemsRef.current.filter((i) => i.id !== id)); setSel((s) => (s === id ? null : s)); }
    else if (t !== it.text) commit(itemsRef.current.map((i) => (i.id === id ? { ...i, text: t } : i)));
  }

  function editBit(p: PageItem, b: TextBit) {
    const rect: Item = { id: counter.current++, page: p.id, kind: 'rect', x: b.x - 0.003, y: b.ry - 0.002, w: b.w + 0.006, h: b.rh + 0.004, color: '#ffffff', mode: 'whiteout' };
    const tx: Item = { id: counter.current++, page: p.id, kind: 'text', x: b.x, y: b.ty, text: b.str, size: Math.round(b.size * 10) / 10, bold: false, color: '#000000' };
    commit([...itemsRef.current, rect, tx]);
    setUsed((s) => new Set(s).add(`${p.id}:${b.id}`));
    setSel(tx.id); setFocusId(tx.id);
  }

  async function pickImg(f?: File) {
    if (!f) return;
    try {
      const bm = await createImageBitmap(f);
      const k = Math.min(1, 900 / bm.width);
      const c = document.createElement('canvas');
      c.width = Math.round(bm.width * k); c.height = Math.round(bm.height * k);
      c.getContext('2d')!.drawImage(bm, 0, 0, c.width, c.height);
      setPend({ url: c.toDataURL('image/png'), ratio: c.height / c.width });
      setTool('image'); setErr('');
    } catch { setErr('Could not read this image.'); }
  }

  function rotate(p: PageItem) {
    const np = (p.rot + 90) % 360;
    pagesRef.current = pagesRef.current.map((x) => (x.id === p.id ? { ...x, rot: np } : x));
    setPages(pagesRef.current);
    const n = { ...prevRef.current };
    delete n[p.id];
    prevRef.current = n; setPrev(n);
    setBitsMap((s) => { const m = { ...s }; delete m[p.id]; return m; });
    setTimeout(() => ensure(p.id), 0);
  }
  function movePage(i: number, d: number) {
    setPages((ps) => {
      const j = i + d;
      if (j < 0 || j >= ps.length) return ps;
      const c = [...ps];
      [c[i], c[j]] = [c[j], c[i]];
      return c;
    });
  }
  function delPage(p: PageItem) {
    setPages((ps) => ps.filter((x) => x.id !== p.id));
    commit(itemsRef.current.filter((i) => i.page !== p.id));
  }

  async function save() {
    setBusy(true); setErr(''); setMsg('');
    try {
      if (!pages.length) throw new Error(T.empty);
      if (itemsRef.current.some((i) => i.kind === 'text' && !LATIN.test(i.text || ''))) throw new Error(T.latin);
      const { PDFLib } = await loadPdfLibs();
      const out = await PDFLib.PDFDocument.create();
      const font = await out.embedFont(PDFLib.StandardFonts.Helvetica);
      const fontB = await out.embedFont(PDFLib.StandardFonts.HelveticaBold);
      const srcDocs: any[] = [];
      for (let i = 0; i < srcs.current.length; i++) {
        srcDocs[i] = await PDFLib.PDFDocument.load(await srcs.current[i].arrayBuffer(), { ignoreEncryption: true });
      }
      for (const p of pages) {
        const [cp] = await out.copyPages(srcDocs[p.src], [p.no - 1]);
        if (p.rot) cp.setRotation(PDFLib.degrees((cp.getRotation().angle + p.rot) % 360));
        const pg = out.addPage(cp);
        const { width: W, height: H } = pg.getSize();
        for (const m of itemsRef.current.filter((k) => k.page === p.id)) {
          const c = hexRgb(m.color || '#000000');
          const col = PDFLib.rgb(c[0], c[1], c[2]);
          if (m.kind === 'rect') {
            pg.drawRectangle({ x: m.x * W, y: H - (m.y + (m.h || 0)) * H, width: (m.w || 0) * W, height: (m.h || 0) * H, color: col, opacity: m.mode === 'highlight' ? 0.35 : 1 });
          } else if (m.kind === 'path' && m.pts) {
            for (let i = 1; i < m.pts.length; i++) {
              pg.drawLine({
                start: { x: m.pts[i - 1][0] * W, y: H - m.pts[i - 1][1] * H },
                end: { x: m.pts[i][0] * W, y: H - m.pts[i][1] * H },
                thickness: m.sw || 2, color: col, lineCap: PDFLib.LineCapStyle.Round,
              });
            }
          } else if (m.kind === 'text') {
            const size = m.size || 14;
            (m.text || '').split('\n').forEach((line, li) => {
              pg.drawText(line, { x: m.x * W, y: H - m.y * H - size * 0.92 - li * size * 1.15, size, font: m.bold ? fontB : font, color: col });
            });
          } else if (m.kind === 'img' && m.img) {
            const bytes = Uint8Array.from(atob(m.img.split(',')[1]), (ch) => ch.charCodeAt(0));
            const im = await out.embedPng(bytes);
            const w = (m.w || 0.25) * W, h = w * (m.ratio || 1);
            pg.drawImage(im, { x: m.x * W, y: H - m.y * H - h, width: w, height: h });
          }
        }
      }
      const bytes: Uint8Array = await out.save();
      const blob = new Blob([bytes as unknown as BlobPart], { type: 'application/pdf' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url; a.download = 'kibi-edited.pdf'; a.click();
      setTimeout(() => URL.revokeObjectURL(url), 2000);
      setMsg(`${T.saved}: ${fmtBytes(blob.size)}`);
    } catch (e) {
      setErr(e instanceof Error ? e.message : 'Could not save the PDF.');
    } finally { setBusy(false); }
  }

  const showText = tool === 'text' || selItem?.kind === 'text';
  const sizeVal = selItem?.kind === 'text' ? selItem.size || 14 : fs;
  const boldVal = selItem?.kind === 'text' ? !!selItem.bold : fb;
  const colVal = selItem?.kind === 'text' ? selItem.color : fc;
  const setSize = (v: number) => {
    const n = Math.max(6, Math.min(96, v));
    if (selItem?.kind === 'text') patchSel({ size: n }); else setFs(n);
  };
  const hint = { edit: '', text: T.hintText, image: T.hintImg, highlight: T.hintHl, whiteout: T.hintWo, draw: T.hintDraw }[tool];
  const showCtx = showText || tool === 'image' || tool === 'highlight' || tool === 'draw' || !!selItem || !!hint;
  const canUndo = hpos.current > 0;
  const canRedo = hpos.current < hist.current.length - 1;

  return (
    <div className="we">
      <div className="we-steps">
        <span>{T.s1}</span><span>{T.s2}</span><span>{T.s3}</span>
      </div>

      <div className="we-ribbon">
        <button type="button" className="we-big" data-active={tool === 'edit'} onClick={() => { setTool('edit'); setErr(''); }}><b>Aa</b>{T.edit}</button>
        <button type="button" className="we-big" data-active={tool === 'text'} onClick={() => { setTool('text'); setErr(''); }}><b>T</b>{T.text}</button>
        <label className="we-big" data-active={tool === 'image'} style={{ cursor: 'pointer' }}>
          <b>â–£</b>{T.image}
          <input type="file" accept="image/*" className="sr-only" onChange={(e) => { pickImg(e.target.files?.[0]); e.target.value = ''; }} />
        </label>
        <button type="button" className="we-small" onClick={() => setMore(!more)} aria-expanded={more}>{T.more} {more ? 'â–´' : 'â–¾'}</button>
        <span className="grow" />
        <button type="button" className="we-small" onClick={undo} disabled={!canUndo} title={T.undo}>â†¶</button>
        <button type="button" className="we-small" onClick={redo} disabled={!canRedo} title={T.redo}>â†·</button>
        <button type="button" className="btn" style={{ minHeight: 46 }} onClick={save} disabled={busy || !pages.length}>{busy ? T.working : `â¬‡ ${T.save}`}</button>
      </div>

      {more && (
        <div className="we-more">
          <button type="button" className="chip" data-active={tool === 'highlight'} onClick={() => setTool('highlight')}>â–® {T.highlight}</button>
          <button type="button" className="chip" data-active={tool === 'whiteout'} onClick={() => setTool('whiteout')}>â–­ {T.whiteout}</button>
          <button type="button" className="chip" data-active={tool === 'draw'} onClick={() => setTool('draw')}>âœŽ {T.draw}</button>
          <label className="chip" style={{ display: 'inline-flex', alignItems: 'center', cursor: 'pointer' }}>
            ï¼‹ {T.addPdf}
            <input type="file" accept="application/pdf" multiple className="sr-only" onChange={(e) => { addFiles(Array.from(e.target.files ?? [])); e.target.value = ''; }} />
          </label>
        </div>
      )}

      {showCtx && (
        <div className="we-ctx">
          {showText && (
            <>
              <span className="we-step">
                <button type="button" onClick={() => setSize(sizeVal - 1)} aria-label="Smaller">Aâˆ’</button>
                <span className="mono">{sizeVal}</span>
                <button type="button" onClick={() => setSize(sizeVal + 1)} aria-label="Bigger">A+</button>
              </span>
              <button type="button" className="chip" data-active={boldVal} onClick={() => { if (selItem?.kind === 'text') patchSel({ bold: !boldVal }); else setFb(!fb); }}><b>B</b></button>
              <label>{T.colour} <input type="color" value={colVal} onChange={(e) => { if (selItem?.kind === 'text') patchSel({ color: e.target.value }); else setFc(e.target.value); }} /></label>
            </>
          )}
          {tool === 'highlight' && ['#FFE066', '#FFB3C7', '#A9D4FF', '#FFC999'].map((c) => (
            <button key={c} type="button" className="chip" data-active={hl === c} onClick={() => setHl(c)}><span className="swatch" style={{ background: c }} /></button>
          ))}
          {tool === 'draw' && (
            <>
              <label>{T.colour} <input type="color" value={dc} onChange={(e) => setDc(e.target.value)} /></label>
              <label>{T.width} <select className="select" style={{ height: '2.3rem' }} value={dw} onChange={(e) => setDw(Number(e.target.value))}><option value={1}>1</option><option value={2}>2</option><option value={4}>4</option><option value={8}>8</option></select></label>
            </>
          )}
          {selItem && <button type="button" className="chip" onClick={removeSel}>ðŸ—‘ {T.del}</button>}
          {hint && <span className="muted" style={{ fontSize: '0.85rem' }}>{hint}</span>}
        </div>
      )}

      {err && <p className="err" role="alert" style={{ margin: 0 }}>{err}</p>}
      {msg && <p className="note" style={{ color: 'var(--text)', margin: 0 }}>{msg}</p>}
      {busy && !pages.length && <p className="muted">{T.loading}</p>}

      <div className="we-pages">
        {pages.map((p, i) => {
          const pv = prev[p.id];
          const locked = (p.base + p.rot) % 360 !== 0;
          const swap = (p.base + p.rot) % 180 !== 0;
          const bits = bitsMap[p.id];
          const pi = items.filter((m) => m.page === p.id);
          const edit = tool === 'edit';
          const textActive = tool === 'edit' || tool === 'text';
          return (
            <div key={p.id} className="we-page" data-pid={p.id} ref={observe}>
              <div className="we-phead">
                <span>{T.page} {i + 1} {T.of} {pages.length}</span>
                <span className="we-pops">
                  <button type="button" aria-label="Move up" onClick={() => movePage(i, -1)} disabled={i === 0}>â†‘</button>
                  <button type="button" aria-label="Move down" onClick={() => movePage(i, 1)} disabled={i === pages.length - 1}>â†“</button>
                  <button type="button" aria-label="Rotate" onClick={() => rotate(p)} disabled={items.some((m) => m.page === p.id)}>âŸ³</button>
                  <button type="button" aria-label="Delete page" onClick={() => delPage(p)}>âœ•</button>
                </span>
              </div>

              {pv ? (
                <div
                  className="we-stage" data-tool={tool} style={{ aspectRatio: `${pv.w} / ${pv.h}` }}
                  onPointerDown={(e) => stageDown(e, p)} onPointerMove={stageMove} onPointerUp={stageUp} onPointerCancel={stageUp}
                >
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img className="we-bg" src={pv.url} alt="" draggable={false} />

                  <svg className="we-svg" viewBox={`0 0 ${p.w} ${p.h}`} preserveAspectRatio="none">
                    {pi.filter((m) => m.kind === 'path' && m.pts).map((m) => (
                      <polyline key={m.id} fill="none" stroke={m.color} strokeWidth={m.sw || 2} strokeLinecap="round" strokeLinejoin="round"
                        points={m.pts!.map((q) => `${q[0] * p.w},${q[1] * p.h}`).join(' ')} />
                    ))}
                  </svg>

                  {edit && !locked && bits && bits.filter((b) => !used.has(`${p.id}:${b.id}`)).map((b) => (
                    <div key={b.id} className="we-tx" title={b.str}
                      style={{ left: `${b.x * 100}%`, top: `${b.ry * 100}%`, width: `${b.w * 100}%`, height: `${b.rh * 100}%` }}
                      onPointerDown={(e) => { e.stopPropagation(); e.preventDefault(); editBit(p, b); }} />
                  ))}

                  {pi.filter((m) => m.kind === 'rect').map((m) => (
                    <div key={m.id} className="we-item" data-sel={sel === m.id}
                      style={{
                        left: `${m.x * 100}%`, top: `${m.y * 100}%`, width: `${(m.w || 0) * 100}%`, height: `${(m.h || 0) * 100}%`,
                        background: m.color, opacity: m.mode === 'highlight' ? 0.45 : 1, mixBlendMode: m.mode === 'highlight' ? 'multiply' : 'normal',
                        pointerEvents: edit ? 'auto' : 'none',
                      }}
                      onPointerDown={edit ? (e) => { setSel(m.id); startDrag(e, m.id, 'move'); } : undefined}>
                      {sel === m.id && edit && <span className="we-resize" onPointerDown={(e) => startDrag(e, m.id, 'resize')} />}
                    </div>
                  ))}

                  {pi.filter((m) => m.kind === 'img').map((m) => (
                    <div key={m.id} className="we-item" data-sel={sel === m.id}
                      style={{ left: `${m.x * 100}%`, top: `${m.y * 100}%`, width: `${(m.w || 0.25) * 100}%`, pointerEvents: edit ? 'auto' : 'none' }}
                      onPointerDown={edit ? (e) => { setSel(m.id); startDrag(e, m.id, 'move'); } : undefined}>
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img src={m.img} alt="" draggable={false} />
                      {sel === m.id && edit && <span className="we-resize" onPointerDown={(e) => startDrag(e, m.id, 'resize')} />}
                    </div>
                  ))}

                  {pi.filter((m) => m.kind === 'text').map((m) => (
                    <TextBox key={m.id} item={m} pw={p.w} editable={textActive} selected={sel === m.id}
                      onSelect={() => setSel(m.id)} onDrag={(e) => startDrag(e, m.id, 'move')} onDone={(t) => finishText(m.id, t)} />
                  ))}

                  {edit && bits && bits.length === 0 && !locked && <div className="we-blank">{T.blank}</div>}
                </div>
              ) : (
                <div className="we-stage we-loading" style={{ aspectRatio: swap ? `${p.h} / ${p.w}` : `${p.w} / ${p.h}` }}>{T.loading}</div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
