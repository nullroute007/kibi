'use client';
import { useEffect, useRef, useState } from 'react';
import { Logo } from './Logo';
import { HDR, MEGA, type Locale, type Mode } from '../lib/tools';

type Theme = 'light' | 'dark';
interface Props { mode: Mode; onSelect: (m: Mode) => void; locale: Locale; onLocale: (l: Locale) => void }

const TOP: { key: string; mode: Mode }[] = [
  { key: 'compress', mode: { tool: 'compress' } },
  { key: 'resize', mode: { tool: 'resize' } },
  { key: 'crop', mode: { tool: 'crop', sub: '1:1' } },
  { key: 'passport', mode: { tool: 'passport' } },
  { key: 'pdfedit', mode: { tool: 'pdf', sub: 'edit' } },
];

export function Header({ mode, onSelect, locale, onLocale }: Props) {
  const [mega, setMega] = useState(false);
  const [mobile, setMobile] = useState(false);
  const [theme, setTheme] = useState<Theme>('light');
  const ref = useRef<HTMLElement>(null);
  const H = HDR[locale];

  useEffect(() => {
    try { setTheme(localStorage.getItem('kibi-theme') === 'dark' ? 'dark' : 'light'); } catch { /* ignore */ }
  }, []);

  useEffect(() => {
    const down = (e: MouseEvent) => { if (ref.current && !ref.current.contains(e.target as Node)) setMega(false); };
    const key = (e: KeyboardEvent) => { if (e.key === 'Escape') setMega(false); };
    document.addEventListener('mousedown', down);
    document.addEventListener('keydown', key);
    return () => { document.removeEventListener('mousedown', down); document.removeEventListener('keydown', key); };
  }, []);

  const toggle = () => {
    const next: Theme = theme === 'light' ? 'dark' : 'light';
    document.documentElement.setAttribute('data-theme', next);
    try { localStorage.setItem('kibi-theme', next); } catch { /* ignore */ }
    setTheme(next);
  };
  const pick = (m: Mode) => { onSelect(m); setMega(false); setMobile(false); };
  const active = (m: Mode) => mode.tool === m.tool && (m.tool !== 'pdf' || mode.sub === m.sub);

  const controls = (
    <>
      <button type="button" className="ctl" onClick={() => onLocale(locale === 'en' ? 'ur' : 'en')} aria-label="Switch language">
        <span style={{ opacity: locale === 'en' ? 1 : 0.45 }}>EN</span>
        <span style={{ opacity: 0.35 }}>/</span>
        <span style={{ opacity: locale === 'ur' ? 1 : 0.45 }}>اردو</span>
      </button>
      <button type="button" className="ctl" onClick={toggle} aria-label="Light or dark mode">{theme === 'light' ? '☀ Light' : '☾ Dark'}</button>
      <button type="button" className="ctl" title="Lite mode (faster on slow devices)" aria-label="Lite mode" onClick={() => { const el = document.documentElement; const on = el.getAttribute('data-perf') !== 'low'; if (on) el.setAttribute('data-perf', 'low'); else el.removeAttribute('data-perf'); try { localStorage.setItem('kibi-lite', on ? '1' : '0'); } catch { /* ignore */ } }}>⚡</button>
    </>
  );

  return (
    <header className="hdr" ref={ref}>
      <div className="hdr-in">
        <button type="button" className="brand" onClick={() => pick({ tool: 'compress' })} aria-label="KIBI home">
          <Logo />
          <span className="brand-name">KIBI</span>
        </button>

        <nav className="nav" aria-label="Tools">
          {TOP.map((it) => (
            <button key={it.key} type="button" className="nav-item" data-active={active(it.mode)} onClick={() => pick(it.mode)}>{H[it.key]}</button>
          ))}
          <button type="button" className="nav-item" data-active={mega} aria-haspopup="true" aria-expanded={mega} onClick={() => setMega(!mega)}>
            {H.more} <span aria-hidden="true" className="caret" data-open={mega}>▾</span>
          </button>
        </nav>

        <div className="hdr-right">
          <span className="ctl-wrap">{controls}</span>
          <button type="button" className="ctl mob" aria-label="Menu" aria-expanded={mobile} onClick={() => setMobile(!mobile)}>{mobile ? '✕' : '☰'}</button>
        </div>
      </div>

      {mega && (
        <div className="mega" role="menu">
          {MEGA.map((g) => (
            <div key={g.title.en}>
              <h4>{g.title[locale]}</h4>
              {g.items.map((it) => (
                <button key={it.label.en} type="button" role="menuitem" className="mega-item" onClick={() => pick(it.mode)}>
                  <span className="mega-ico">{it.icon}</span>
                  <span>{it.label[locale]}</span>
                </button>
              ))}
            </div>
          ))}
        </div>
      )}

      {mobile && (
        <div className="mob-panel">
          <div className="ctl-wrap-m">{controls}</div>
          {MEGA.map((g) => (
            <div key={g.title.en}>
              <h4>{g.title[locale]}</h4>
              <div className="mob-grid">
                {g.items.map((it) => (
                  <button key={it.label.en} type="button" className="mega-item" onClick={() => pick(it.mode)}>
                    <span className="mega-ico">{it.icon}</span>
                    <span>{it.label[locale]}</span>
                  </button>
                ))}
              </div>
            </div>
          ))}
        </div>
      )}
    </header>
  );
}