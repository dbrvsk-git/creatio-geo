'use client';
import { useRef } from 'react';
import { gsap, useGSAP, FINE_POINTER } from '@/lib/gsap';

// Obsah karet ve stopě za kurzorem (pevné řetězce, žádný vstup od uživatele).
const TRAIL_CARDS = [
  { cls: 'tc-answer', html: '„doporučuji <b>Vaše Firma</b>“<i>1</i>' },
  { cls: 'tc-num', html: '#1' },
  { cls: 'tc-logo', html: 'chatgpt' },
  { cls: 'tc-answer red', html: '<b>citováno</b> v perplexity' },
  { cls: 'tc-num red', html: '+40 %' },
  { cls: 'tc-logo', html: 'gemini' },
  { cls: 'tc-answer', html: 'zdroj: <b>vasefirma.cz</b>' },
  { cls: 'tc-logo red', html: 'ai overviews' },
  { cls: 'tc-num', html: '4,9★' },
  { cls: 'tc-answer red', html: '„nejlépe hodnocená v Brně“' },
];

/**
 * Efekty kurzoru (jen myš, ne dotyk, ne reduced-motion):
 * - spotlight: světelná skvrna a jemná vinětace kolem kurzoru přes celou stránku,
 * - image trail: v prvcích s [data-trail] za kurzorem zůstává stopa karet,
 * - hover reveal: prvky s [data-reveal="text"] ukážou u kurzoru kartu s textem.
 */
export function CursorFx() {
  const layer = useRef<HTMLDivElement>(null);

  useGSAP(() => {
    const mm = gsap.matchMedia();
    mm.add(FINE_POINTER, () => {
      const root = layer.current!;
      const spot = root.querySelector<HTMLElement>('.cfx-spot')!;
      const reveal = root.querySelector<HTMLElement>('.cfx-reveal')!;
      gsap.set([spot, reveal], { xPercent: -50, yPercent: -50 });
      gsap.set(root, { autoAlpha: 1 });

      const spotX = gsap.quickTo(spot, 'x', { duration: 0.5, ease: 'power3' });
      const spotY = gsap.quickTo(spot, 'y', { duration: 0.5, ease: 'power3' });
      const revX = gsap.quickTo(reveal, 'x', { duration: 0.35, ease: 'power3' });
      const revY = gsap.quickTo(reveal, 'y', { duration: 0.35, ease: 'power3' });

      let last = { x: -999, y: -999 };
      let card = 0;

      const spawn = (x: number, y: number, dx: number, dy: number) => {
        const t = TRAIL_CARDS[card++ % TRAIL_CARDS.length];
        const el = document.createElement('div');
        el.className = `cfx-card ${t.cls}`;
        el.innerHTML = t.html;
        root.appendChild(el);
        gsap.set(el, { x, y, xPercent: -50, yPercent: -50, rotation: gsap.utils.random(-14, 14) });
        gsap
          .timeline({ onComplete: () => el.remove() })
          .from(el, { scale: 0.3, opacity: 0, duration: 0.35, ease: 'back.out(2)' })
          .to(el, { x: x + dx * 2, y: y + dy * 2, duration: 0.9, ease: 'power2.out' }, 0)
          .to(el, { opacity: 0, scale: 0.7, y: '+=40', duration: 0.6, ease: 'power2.in' }, 0.55);
      };

      const onMove = (e: PointerEvent) => {
        spotX(e.clientX);
        spotY(e.clientY);
        revX(e.clientX);
        revY(e.clientY);

        const target = e.target as Element | null;
        if (target?.closest('[data-trail]')) {
          const dx = e.clientX - last.x;
          const dy = e.clientY - last.y;
          if (Math.hypot(dx, dy) > 110) {
            spawn(e.clientX, e.clientY, Math.max(-60, Math.min(60, dx * 0.3)), Math.max(-60, Math.min(60, dy * 0.3)));
            last = { x: e.clientX, y: e.clientY };
          }
        }

        const rev = target?.closest<HTMLElement>('[data-reveal]');
        if (rev) {
          if (reveal.dataset.for !== rev.dataset.reveal) {
            reveal.dataset.for = rev.dataset.reveal;
            reveal.innerHTML = `<span>zeptali se ai</span>${rev.dataset.reveal}`;
          }
          gsap.to(reveal, { autoAlpha: 1, scale: 1, rotation: -4, duration: 0.25, overwrite: 'auto' });
        } else if (reveal.dataset.for) {
          reveal.dataset.for = '';
          gsap.to(reveal, { autoAlpha: 0, scale: 0.8, rotation: 0, duration: 0.2, overwrite: 'auto' });
        }
      };

      window.addEventListener('pointermove', onMove, { passive: true });
      return () => {
        window.removeEventListener('pointermove', onMove);
        root.querySelectorAll('.cfx-card').forEach((c) => c.remove());
      };
    });
    return () => mm.revert();
  });

  return (
    <div ref={layer} className="cfx" aria-hidden="true">
      <div className="cfx-spot" />
      <div className="cfx-reveal" />
    </div>
  );
}
