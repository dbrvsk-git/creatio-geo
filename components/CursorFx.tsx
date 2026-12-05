'use client';
import { useRef } from 'react';
import { gsap, useGSAP, FINE_POINTER } from '@/lib/gsap';

/**
 * Spotlight kolem kurzoru (jen myš, ne dotyk, ne reduced-motion):
 * jemná červená záře za obsahem, která s malým zpožděním sleduje kurzor.
 */
export function CursorFx() {
  const layer = useRef<HTMLDivElement>(null);

  useGSAP(() => {
    const mm = gsap.matchMedia();
    mm.add(FINE_POINTER, () => {
      const root = layer.current!;
      const spot = root.querySelector<HTMLElement>('.cfx-spot')!;
      gsap.set(spot, { xPercent: -50, yPercent: -50, x: -999, y: -999 });
      gsap.set(root, { autoAlpha: 1 });

      const spotX = gsap.quickTo(spot, 'x', { duration: 0.6, ease: 'power3' });
      const spotY = gsap.quickTo(spot, 'y', { duration: 0.6, ease: 'power3' });
      const onMove = (e: PointerEvent) => {
        spotX(e.clientX);
        spotY(e.clientY);
      };

      window.addEventListener('pointermove', onMove, { passive: true });
      return () => window.removeEventListener('pointermove', onMove);
    });
    return () => mm.revert();
  });

  return (
    <div ref={layer} className="cfx" aria-hidden="true">
      <div className="cfx-spot" />
    </div>
  );
}
