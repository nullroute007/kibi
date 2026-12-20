'use client';
import { useEffect, useState } from 'react';
import Link from 'next/link';

export function CookieBanner() {
  const [show, setShow] = useState(false);

  useEffect(() => {
    let saved: string | null = null;
    try { saved = localStorage.getItem('kibi-consent'); } catch { /* ignore */ }
    if (saved) return;
    const el = document.documentElement;
    const noIntro = el.hasAttribute('data-intro-seen') || el.getAttribute('data-perf') === 'low' || window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    let t: ReturnType<typeof setTimeout> | undefined;
    const open = () => { if (t) clearTimeout(t); t = setTimeout(() => setShow(true), 700); };
    if (noIntro) { open(); return () => { if (t) clearTimeout(t); }; }
    window.addEventListener('kibi-intro-done', open, { once: true });
    t = setTimeout(() => setShow(true), 6500); // fallback if the intro event never fires
    return () => { window.removeEventListener('kibi-intro-done', open); if (t) clearTimeout(t); };
  }, []);

  const choose = (v: 'all' | 'essential') => {
    try { localStorage.setItem('kibi-consent', v); } catch { /* ignore */ }
    window.dispatchEvent(new CustomEvent('kibi-consent', { detail: v }));
    setShow(false);
  };

  if (!show) return null;
  return (
    <div className="cookie" role="dialog" aria-label="Cookie notice">
      <p>
        <strong>🍪 Cookies &amp; privacy.</strong> KIBI uses only essential browser storage (your theme choice) and sets no tracking cookies.
        Your files never leave your device. <Link href="/privacy" prefetch={false}>Read more</Link>
      </p>
      <p dir="rtl" lang="ur">ہم صرف ضروری اسٹوریج استعمال کرتے ہیں۔ آپ کی فائلیں آپ کے آلے سے باہر نہیں جاتیں۔</p>
      <div className="row">
        <button type="button" className="btn" style={{ minHeight: 42 }} onClick={() => choose('all')}>Accept</button>
        <button type="button" className="btn btn-ghost" style={{ minHeight: 42 }} onClick={() => choose('essential')}>Essential only</button>
      </div>
    </div>
  );
}