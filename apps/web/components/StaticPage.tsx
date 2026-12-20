import Link from 'next/link';
import { Logo } from './Logo';

export function StaticPage({ title, updated, children }: { title: string; updated?: string; children: React.ReactNode }) {
  return (
    <>
      <header className="hdr">
        <div className="hdr-in">
          <Link href="/" className="brand" aria-label="KIBI home">
            <Logo />
            <span className="brand-name">KIBI</span>
          </Link>
          <nav className="simple-nav" aria-label="Pages">
            <Link href="/">Tools</Link>
            <Link href="/about">About</Link>
            <Link href="/faq">FAQ</Link>
            <Link href="/privacy">Privacy</Link>
            <Link href="/contact">Contact</Link>
          </nav>
        </div>
      </header>
      <main className="main">
        <article className="card prose">
          <h1>{title}</h1>
          {updated && <p className="muted">Last updated: {updated}</p>}
          {children}
        </article>
      </main>
    </>
  );
}
