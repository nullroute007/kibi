'use client';
import { useRef, useState } from 'react';
import { BG_COLORS, clampOff, layout, type PassDoc, type StudioState } from '../lib/passport';
import type { Dict } from '../lib/i18n';

const PALETTE = ['#FFFFFF', '#F5F0E6', '#E4E4E4', '#BFD9F2', '#3A6FC4', '#0A192F', '#C62828', '#000000'];

interface Props {
  url: string | null;
  docs: PassDoc[];
  doc: PassDoc;
  onDoc: (id: string) => void;
  st: StudioState;
  onSt: (s: StudioState) => void;
  t: Dict;
}

export function PassportStudio({ url, docs, doc, onDoc, st, onSt, t }: Props) {
  const [dims, setDims] = useState<{ w: number; h: number } | null>(null);
  const frame = useRef<HTMLDivElement>(null);
  const drag = useRef<{ x: number; y: number } | null>(null);
  const aspect = doc.wpx / doc.hpx;
  const l = dims ? layout(dims.w, dims.h, aspect, st.zoom) : null;
  const off = l ? clampOff(st.ox, st.oy, l) : { ox: 0, oy: 0 };
  const cur = st.bg === 'keep' ? '' : st.bg === 'custom' ? (st.color || '#FFFFFF') : BG_COLORS[st.bg];

  const setZoom = (z: number) => {
    if (!dims) return onSt({ ...st, zoom: z });
    const c = clampOff(st.ox, st.oy, layout(dims.w, dims.h, aspect, z));
    onSt({ ...st, zoom: z, ox: c.ox, oy: c.oy });
  };

  const move = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!drag.current || !l || !frame.current) return;
    const r = frame.current.getBoundingClientRect();
    const dx = (e.clientX - drag.current.x) / r.width;
    const dy = (e.clientY - drag.current.y) / r.height;
    drag.current = { x: e.clientX, y: e.clientY };
    const c = clampOff(off.ox + dx, off.oy + dy, l);
    onSt({ ...st, ox: c.ox, oy: c.oy });
  };

  return (
    <div className="ps">
      <div
        ref={frame}
        className="ps-frame"
        style={{ aspectRatio: `${doc.wpx} / ${doc.hpx}` }}
        onPointerDown={(e) => { e.currentTarget.setPointerCapture(e.pointerId); drag.current = { x: e.clientX, y: e.clientY }; }}
        onPointerMove={move}
        onPointerUp={() => { drag.current = null; }}
        onPointerCancel={() => { drag.current = null; }}
      >
        {url && l && (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={url} alt="" draggable={false}
            style={{
              width: `${l.wf * 100}%`, height: `${l.hf * 100}%`,
              left: `${(0.5 + off.ox - l.wf / 2) * 100}%`, top: `${(0.5 + off.oy - l.hf / 2) * 100}%`,
            }}
          />
        )}
        {url && !l && (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={url} alt="" draggable={false} style={{ opacity: 0 }} onLoad={(e) => setDims({ w: e.currentTarget.naturalWidth, h: e.currentTarget.naturalHeight })} />
        )}
        {url && l && (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={url} alt="" style={{ display: 'none' }} onLoad={(e) => setDims({ w: e.currentTarget.naturalWidth, h: e.currentTarget.naturalHeight })} />
        )}
        <div className="ps-guides" aria-hidden="true">
          <span className="ps-oval" />
          <span className="ps-line" style={{ top: '10%' }} />
          <span className="ps-line" style={{ top: '88%' }} />
          <span className="ps-vert" />
        </div>
      </div>

      <div className="ps-side">
        <label>{t.doc}
          <select className="select" value={doc.id} onChange={(e) => onDoc(e.target.value)}>
            {docs.map((d) => <option key={d.id} value={d.id}>{d.label}</option>)}
          </select>
        </label>
        <label>{t.zoom}
          <input type="range" min={1} max={3} step={0.01} value={st.zoom} onChange={(e) => setZoom(Number(e.target.value))} />
        </label>
        <div>
          <span className="muted">{t.bgLabel}</span>
          <div className="chips" style={{ marginTop: '0.4rem' }}>
            <button type="button" className="chip" data-active={st.bg === 'keep'} onClick={() => onSt({ ...st, bg: 'keep' })}>{t.bgKeep}</button>
            {PALETTE.map((c) => (
              <button key={c} type="button" className="chip" aria-label={c} data-active={cur.toLowerCase() === c.toLowerCase()}
                onClick={() => onSt({ ...st, bg: 'custom', color: c })}>
                <span className="swatch" style={{ background: c }} />
              </button>
            ))}
            <input type="color" aria-label="Custom colour" value={cur || '#ffffff'} onChange={(e) => onSt({ ...st, bg: 'custom', color: e.target.value })} />
          </div>
        </div>
        {st.bg !== 'keep' && (
          <label>{t.bgTol}
            <input type="range" min={10} max={120} step={1} value={st.tol} onChange={(e) => onSt({ ...st, tol: Number(e.target.value) })} />
          </label>
        )}
        <p className="note" style={{ margin: 0 }}>{t.guideHint} {t.bgNote}</p>
        <p className="note warn" style={{ margin: 0 }}>{t.unverified}</p>
      </div>
    </div>
  );
}