'use client';
import { useEffect, useState } from 'react';
import { Logo } from './Logo';

const done = () => { try { sessionStorage.setItem('kibi-intro', '1'); } catch { /* ignore */ } window.dispatchEvent(new Event('kibi-intro-done')); };

function Doc({ kind, from, to, n }: { kind: 'img' | 'pdf'; from: string; to: string; n: 1 | 2 }) {
  const frame = <rect x="1" y="1" width="158" height="198" rx="14" fill="currentColor" fillOpacity="0.05" stroke="currentColor" strokeOpacity="0.45" strokeWidth="1.5" />;
  const art = kind === 'img' ? (
    <svg viewBox="0 0 160 200" width="100%" height="100%">
      {frame}
      <circle cx="52" cy="62" r="14" fill="currentColor" fillOpacity="0.75" />
      <path d="M8 150L58 92L92 128L116 104L152 150Z" fill="currentColor" fillOpacity="0.45" />
      <rect x="14" y="164" width="60" height="6" rx="3" fill="currentColor" fillOpacity="0.3" />
      <text x="146" y="24" textAnchor="end" fontSize="12" fill="currentColor" fontFamily="monospace">JPG</text>
    </svg>
  ) : (
    <svg viewBox="0 0 160 200" width="100%" height="100%">
      {frame}
      {[52, 70, 88, 106, 124, 142].map((y, i) => (
        <rect key={y} x="18" y={y} width={i % 3 === 2 ? 70 : 124} height="7" rx="3.5" fill="currentColor" fillOpacity="0.32" />
      ))}
      <text x="146" y="30" textAnchor="end" fontSize="14" fontWeight="700" fill="currentColor" fontFamily="monospace">PDF</text>
    </svg>
  );
  return (
    <div className={`icard c${n}`}>
      <div className="icard-keep">{art}</div>
      <div className="icard-strip">{art}</div>
      <span className="icut" />
      <div className="icard-size"><span className="old">{from}</span><span className="new">{to}</span></div>
    </div>
  );
}

export function Intro() {
  const [phase, setPhase] = useState<'play' | 'out' | 'gone'>('play');

  useEffect(() => {
    let seen = false;
    try { seen = !!sessionStorage.getItem('kibi-intro'); } catch { /* ignore */ }
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (seen || reduce) { setPhase('gone'); return; }
    const a = setTimeout(() => setPhase('out'), 4300);
    const c = setTimeout(() => { done(); setPhase('gone'); }, 5000);
    return () => { clearTimeout(a); clearTimeout(c); };
  }, []);

  if (phase === 'gone') return null;
  const skip = () => { setPhase('out'); setTimeout(() => { done(); setPhase('gone'); }, 700); };

  return (
    <div className="intro" data-phase={phase} onClick={skip} aria-hidden="true">
      <div className="intro-title"><Logo size={44} /><span>KIBI</span></div>
      <div className="intro-center">
        <div className="intro-stage">
          <Doc kind="img" from="4.8 MB" to="195 KB" n={1} />
          <Doc kind="pdf" from="2.4 MB" to="180 KB" n={2} />
          <svg className="intro-scissors" viewBox="0 0 72 72">
            <g className="blade-a">
              <polygon points="24,36 70,33.5 70,36.5 24,39" fill="#0A192F" />
              <path d="M24 38L12 50" stroke="#0A192F" strokeWidth="3" strokeLinecap="round" />
              <circle cx="8" cy="54" r="7" fill="none" stroke="#0A192F" strokeWidth="3" />
            </g>
            <g className="blade-b">
              <polygon points="24,36 70,35.5 70,38.5 24,33" fill="#44546E" />
              <path d="M24 34L12 22" stroke="#0A192F" strokeWidth="3" strokeLinecap="round" />
              <circle cx="8" cy="18" r="7" fill="none" stroke="#0A192F" strokeWidth="3" />
            </g>
            <circle cx="26" cy="36" r="3" fill="#FFFFFF" stroke="#0A192F" strokeWidth="1.4" />
          </svg>
        </div>
      </div>
      <div className="intro-sub">Exactly the size you need</div>
    </div>
  );
}