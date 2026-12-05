// Pás s logy klientů. Firmy i loga jsou smyšlené (testovací reference), proto vlastní SVG značky.
import type { CSSProperties, ReactNode } from 'react';

type Client = { name: string; mark: ReactNode; style: CSSProperties };

const serif: CSSProperties = { fontFamily: 'Georgia, "Times New Roman", serif', fontWeight: 700, letterSpacing: '-0.02em' };
const mono: CSSProperties = { fontFamily: 'ui-monospace, "Courier New", monospace', fontWeight: 700, letterSpacing: '-0.04em' };
const grotesk: CSSProperties = { fontWeight: 800, letterSpacing: '-0.05em' };
const wide: CSSProperties = { fontWeight: 700, letterSpacing: '0.12em', textTransform: 'uppercase', fontSize: '0.85em' };

const CLIENTS: Client[] = [
  {
    name: 'Čajovna U Draka',
    style: serif,
    mark: (
      <svg viewBox="0 0 34 34" aria-hidden="true">
        <path d="M6 14h18v6a9 9 0 0 1-18 0z" fill="currentColor" />
        <path d="M24 16h3a3 3 0 0 1 0 6h-3" fill="none" stroke="currentColor" strokeWidth="2.5" />
        <path d="M11 4c-2 3 2 4 0 7M17 4c-2 3 2 4 0 7" fill="none" stroke="currentColor" strokeWidth="2" />
      </svg>
    ),
  },
  {
    name: 'lumen dental',
    style: grotesk,
    mark: (
      <svg viewBox="0 0 34 34" aria-hidden="true">
        <circle cx="17" cy="17" r="15" fill="none" stroke="currentColor" strokeWidth="3" />
        <circle cx="17" cy="17" r="6" fill="currentColor" />
      </svg>
    ),
  },
  {
    name: 'KVÁSEK',
    style: wide,
    mark: (
      <svg viewBox="0 0 34 34" aria-hidden="true">
        <ellipse cx="17" cy="20" rx="14" ry="10" fill="currentColor" />
        <path d="M9 18l4-4M15 18l4-4M21 18l4-4" stroke="var(--bg)" strokeWidth="2.5" />
      </svg>
    ),
  },
  {
    name: 'statika.plus',
    style: mono,
    mark: (
      <svg viewBox="0 0 34 34" aria-hidden="true">
        <path d="M3 30L17 4l14 26z" fill="none" stroke="currentColor" strokeWidth="3" strokeLinejoin="round" />
        <path d="M17 14v10M12 19h10" stroke="currentColor" strokeWidth="3" />
      </svg>
    ),
  },
  {
    name: 'Velo Servis Brno',
    style: { ...grotesk, fontStyle: 'italic' },
    mark: (
      <svg viewBox="0 0 34 34" aria-hidden="true">
        <circle cx="8" cy="22" r="6" fill="none" stroke="currentColor" strokeWidth="2.5" />
        <circle cx="26" cy="22" r="6" fill="none" stroke="currentColor" strokeWidth="2.5" />
        <path d="M8 22l6-11h8l4 11M14 11l4 11" fill="none" stroke="currentColor" strokeWidth="2.5" />
      </svg>
    ),
  },
  {
    name: 'Mlýn & syn',
    style: serif,
    mark: (
      <svg viewBox="0 0 34 34" aria-hidden="true">
        <path d="M17 17L17 2l7 7zM17 17l15 0-7 7zM17 17l0 15-7-7zM17 17H2l7-7z" fill="currentColor" />
      </svg>
    ),
  },
  {
    name: 'horizont outdoor',
    style: grotesk,
    mark: (
      <svg viewBox="0 0 34 34" aria-hidden="true">
        <path d="M2 28l10-16 6 9 4-5 10 12z" fill="currentColor" />
        <circle cx="25" cy="8" r="4" fill="currentColor" />
      </svg>
    ),
  },
  {
    name: 'NORDA',
    style: { ...wide, letterSpacing: '0.3em' },
    mark: (
      <svg viewBox="0 0 34 34" aria-hidden="true">
        <rect x="3" y="3" width="28" height="28" rx="4" fill="currentColor" />
        <path d="M11 24V10l12 14V10" fill="none" stroke="var(--bg)" strokeWidth="3" />
      </svg>
    ),
  },
  {
    name: 'kafe od Toníka',
    style: { ...serif, fontStyle: 'italic' },
    mark: (
      <svg viewBox="0 0 34 34" aria-hidden="true">
        <ellipse cx="17" cy="17" rx="10" ry="14" fill="currentColor" transform="rotate(30 17 17)" />
        <path d="M12 6c6 6-2 16 6 22" fill="none" stroke="var(--bg)" strokeWidth="2.5" />
      </svg>
    ),
  },
  {
    name: 'okna fiala',
    style: mono,
    mark: (
      <svg viewBox="0 0 34 34" aria-hidden="true">
        <rect x="3" y="3" width="28" height="28" fill="none" stroke="currentColor" strokeWidth="3" />
        <path d="M17 3v28M3 17h28" stroke="currentColor" strokeWidth="3" />
      </svg>
    ),
  },
];

export function ClientLogos() {
  return (
    <section className="clients" aria-labelledby="clients-title">
      <div className="wrap clients-label">
        <p id="clients-title" style={{ margin: 0 }}>
          <b>těmhle firmám už jsme pomohli</b>, aby o nich ai mluvila
        </p>
        <span className="dim small">a dalším 40+</span>
      </div>
      <div className="engines">
        <div className="engines-track">
          {[...CLIENTS, ...CLIENTS].map((c, i) => (
            <span key={i} className="client-logo" aria-hidden={i >= CLIENTS.length}>
              {c.mark}
              <span className="name" style={c.style}>
                {c.name}
              </span>
            </span>
          ))}
        </div>
      </div>
    </section>
  );
}
