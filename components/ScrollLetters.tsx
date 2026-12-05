'use client';
import { useEffect, useRef } from 'react';

/** Obří písmena g e o, která se při scrollu rozjíždějí a skládají (parallax). */
export function ScrollLetters() {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const el = ref.current;
    if (!el || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const letters = Array.from(el.children) as HTMLElement[];
    let frame = 0;
    const update = () => {
      frame = 0;
      const rect = el.getBoundingClientRect();
      // 0 = blok vstupuje zespodu, 1 = odchází nahoru
      const p = Math.min(1, Math.max(0, 1 - rect.bottom / (window.innerHeight + rect.height)));
      const spread = (0.5 - p) * 2; // 1 .. -1
      letters.forEach((l, i) => {
        const dir = i - 1; // -1, 0, 1
        l.style.transform = `translate(${dir * spread * 12}vw, ${i === 1 ? spread * -6 : spread * 4}vw)`;
      });
    };
    const onScroll = () => {
      if (!frame) frame = requestAnimationFrame(update);
    };
    update();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => {
      window.removeEventListener('scroll', onScroll);
      cancelAnimationFrame(frame);
    };
  }, []);
  return (
    <div className="letters wrap" ref={ref} aria-hidden="true">
      <span>g</span>
      <span>e</span>
      <span>o</span>
    </div>
  );
}
