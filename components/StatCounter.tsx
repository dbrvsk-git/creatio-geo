'use client';
import { useRef } from 'react';
import { gsap, useGSAP, MOTION_OK } from '@/lib/gsap';

/** Číslo, které se při scrollu načítá od nuly (scrub), plus pruh pod ním. */
export function StatCounter({ value, suffix = ' %' }: { value: number; suffix?: string }) {
  const root = useRef<HTMLDivElement>(null);
  const num = useRef<HTMLSpanElement>(null);

  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add(MOTION_OK, () => {
        const o = { v: 0 };
        const tl = gsap.timeline({
          scrollTrigger: { trigger: root.current, start: 'top 85%', end: 'top 35%', scrub: 0.5 },
        });
        tl.to(o, {
          v: value,
          ease: 'power1.out',
          onUpdate: () => {
            if (num.current) num.current.textContent = String(Math.round(o.v));
          },
        }).fromTo('.sc-bar i', { scaleX: 0 }, { scaleX: value / 100, ease: 'power1.out' }, 0);
      });
      return () => mm.revert();
    },
    { scope: root },
  );

  return (
    <div ref={root}>
      <p className="mega stat-num">
        <span ref={num}>{value}</span>
        {suffix}
      </p>
      <div className="sc-bar" aria-hidden="true">
        <i />
      </div>
    </div>
  );
}
