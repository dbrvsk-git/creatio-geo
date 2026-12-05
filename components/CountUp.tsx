'use client';
import { useRef } from 'react';
import { gsap, useGSAP, ScrollTrigger, MOTION_OK } from '@/lib/gsap';

/**
 * Číslo, které se při prvním doscrollování načte od nuly (jen jednou).
 * Šířka je zafixovaná na šířku cílové hodnoty, aby se sousední sloupec neposouval.
 */
export function CountUp({ value, suffix = ' %', className }: { value: number; suffix?: string; className?: string }) {
  const num = useRef<HTMLSpanElement>(null);

  useGSAP(() => {
    const mm = gsap.matchMedia();
    mm.add(MOTION_OK, () => {
      const el = num.current!;
      el.style.width = `${el.getBoundingClientRect().width}px`;
      const o = { v: 0 };
      el.textContent = '0';
      const st = ScrollTrigger.create({
        trigger: el,
        start: 'top 85%',
        once: true,
        onEnter: () =>
          gsap.to(o, {
            v: value,
            duration: 1.6,
            ease: 'power2.out',
            onUpdate: () => {
              el.textContent = String(Math.round(o.v));
            },
          }),
      });
      return () => {
        st.kill();
        el.style.width = '';
        el.textContent = String(value);
      };
    });
    return () => mm.revert();
  });

  return (
    <p className={className}>
      <span ref={num} className="count-num">
        {value}
      </span>
      {suffix}
    </p>
  );
}
