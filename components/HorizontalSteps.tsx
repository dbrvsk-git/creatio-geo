'use client';
import { useRef } from 'react';
import { gsap, useGSAP, MOTION_OK } from '@/lib/gsap';

type Step = { title: string; text: string };

/** Sekce "jak na to": kroky jako panely, které při scrollu dolů jedou do strany (pin + scrub). */
export function HorizontalSteps({ steps }: { steps: Step[] }) {
  const root = useRef<HTMLElement>(null);
  const track = useRef<HTMLDivElement>(null);

  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add(MOTION_OK, () => {
        const t = track.current!;
        const distance = () => t.scrollWidth - window.innerWidth;
        const tween = gsap.to(t, {
          x: () => -distance(),
          ease: 'none',
          scrollTrigger: {
            trigger: root.current,
            start: 'top top',
            end: () => '+=' + distance(),
            pin: true,
            scrub: 0.6,
            invalidateOnRefresh: true,
          },
        });
        // čísla v panelech se při průjezdu lehce posouvají (parallax uvnitř horizontálního scrollu)
        gsap.utils.toArray<HTMLElement>('.hs-num').forEach((n) => {
          gsap.fromTo(
            n,
            { xPercent: 40 },
            {
              xPercent: -20,
              ease: 'none',
              scrollTrigger: { trigger: n, containerAnimation: tween, start: 'left right', end: 'right left', scrub: true },
            },
          );
        });
        // průběh
        gsap.fromTo(
          '.hs-progress i',
          { scaleX: 0 },
          { scaleX: 1, ease: 'none', scrollTrigger: { trigger: root.current, start: 'top top', end: () => '+=' + distance(), scrub: true } },
        );
      });
      return () => mm.revert();
    },
    { scope: root },
  );

  return (
    <section ref={root} className="hs" id="jak" aria-label="Jak na to">
      <div className="hs-head wrap">
        <h2 className="mega h-l">
          <span className="red">jak</span> na to
        </h2>
        <div className="hs-progress" aria-hidden="true">
          <i />
        </div>
      </div>
      <div className="hs-track" ref={track}>
        {steps.map((s, i) => (
          <article className="hs-panel" key={s.title}>
            <span className="mega hs-num">{i + 1}</span>
            <div className="hs-body">
              <h3>{s.title}</h3>
              <p>{s.text}</p>
            </div>
          </article>
        ))}
        <article className="hs-panel hs-end">
          <p className="mega">a pak zase od jedničky.</p>
          <a className="btn" href="#kontakt">
            <span>chci začít</span>
            <span aria-hidden="true">→</span>
          </a>
        </article>
      </div>
    </section>
  );
}
