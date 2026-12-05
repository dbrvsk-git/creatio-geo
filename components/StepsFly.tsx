'use client';
import { useRef } from 'react';
import { gsap, useGSAP, MOTION_OK } from '@/lib/gsap';

type Step = { title: string; text: string };

/** Kroky "jak na to": při scrollu přilétají střídavě zleva a zprava (GSAP ScrollTrigger, scrub). */
export function StepsFly({ steps }: { steps: Step[] }) {
  const root = useRef<HTMLDivElement>(null);

  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add(MOTION_OK, () => {
        gsap.utils.toArray<HTMLElement>('.step').forEach((el, i) => {
          gsap.fromTo(
            el,
            { xPercent: i % 2 ? 60 : -60, opacity: 0 },
            {
              xPercent: 0,
              opacity: 1,
              ease: 'power2.out',
              scrollTrigger: { trigger: el, start: 'top 95%', end: 'top 55%', scrub: 0.6 },
            },
          );
        });
      });
      return () => mm.revert();
    },
    { scope: root },
  );

  return (
    <div className="steps" ref={root}>
      {steps.map((s, i) => (
        <div key={s.title} className="step">
          <span className="mega step-num">{i + 1}</span>
          <div>
            <h3>{s.title}</h3>
            <p>{s.text}</p>
          </div>
        </div>
      ))}
    </div>
  );
}
