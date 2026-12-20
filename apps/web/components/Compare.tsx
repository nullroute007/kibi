'use client';
import { useState } from 'react';

interface Props { before: string; after: string; beforeLabel: string; afterLabel: string }

export function Compare({ before, after, beforeLabel, afterLabel }: Props) {
  const [pos, setPos] = useState(50);
  return (
    <div className="cmp" dir="ltr">
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src={before} alt="" decoding="async" />
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src={after} alt="" decoding="async" style={{ clipPath: `inset(0 ${100 - pos}% 0 0)` }} />
      <span className="cmp-tag" style={{ left: 10, opacity: pos > 12 ? 1 : 0 }}>{afterLabel}</span>
      <span className="cmp-tag" style={{ right: 10, opacity: pos < 88 ? 1 : 0 }}>{beforeLabel}</span>
      <div className="cmp-line" style={{ left: `${pos}%` }} />
      <div className="cmp-knob" style={{ left: `${pos}%` }}>◂▸</div>
      <input
        className="cmp-range"
        type="range" min={0} max={100} step={1} value={pos}
        aria-label="Before and after comparison"
        onChange={(e) => setPos(Number(e.target.value))}
      />
    </div>
  );
}