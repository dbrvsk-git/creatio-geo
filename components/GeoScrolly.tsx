'use client';
import { useRef } from 'react';
import { gsap, useGSAP, MOTION_OK } from '@/lib/gsap';

const ROWS = [
  { letter: 'g', rest: 'enerative' },
  { letter: 'e', rest: 'ngine' },
  { letter: 'o', rest: 'ptimization' },
];

/**
 * Scrollytelling se slovem GEO (GSAP ScrollTrigger, pin + scrub):
 * 1) rozházená písmena g e o se složí, 2) rozbalí se do "generative engine optimization",
 * 3) slova zmizí a scroll proletí dírou v "o" do další sekce.
 */
export function GeoScrolly() {
  const root = useRef<HTMLElement>(null);

  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add(MOTION_OK, () => {
        const letters = gsap.utils.toArray<HTMLElement>('.gs-letter');
        const rests = gsap.utils.toArray<HTMLElement>('.gs-rest');
        const o = letters[2];
        // střed díry v "o" (svisle, poměr k výšce řádku); kolem něj se písmeno zvětšuje
        const HOLE = 0.66;
        gsap.set(o, { transformOrigin: `50% ${HOLE * 100}%` });

        const tl = gsap.timeline({
          defaults: { ease: 'power2.inOut' },
          scrollTrigger: {
            trigger: root.current,
            start: 'top top',
            end: '+=300%',
            pin: true,
            scrub: 0.8,
          },
        });

        // 1) složení
        tl.from(letters, {
          xPercent: (i) => [-140, 160, -60][i],
          yPercent: (i) => [-90, 60, 140][i],
          rotation: (i) => [-38, 24, 70][i],
          scale: 0.4,
          opacity: 0,
          duration: 1,
          stagger: 0.08,
        })
          // 2) rozbalení slov
          .fromTo(
            rests,
            // ořez přesahuje box nahoru, dolů i doprava, aby se neusekly dotahy (g) ani poslední písmeno
            { clipPath: 'inset(-0.4em 100% -0.5em 0%)', xPercent: -6 },
            { clipPath: 'inset(-0.4em -15% -0.5em 0%)', xPercent: 0, duration: 1, stagger: 0.25, ease: 'power3.out' },
            '+=0.2',
          )
          .from('.gs-caption', { opacity: 0, y: 30, duration: 0.5 }, '<0.5')
          .to({}, { duration: 0.6 }) // chvíli to nechat přečíst
          // 3) odchod: zbytek zmizí, "o" se zvětší a proletíme jeho dírou
          .to([rests, '.gs-caption'], { opacity: 0, duration: 0.4, stagger: 0.05 })
          .to(letters.slice(0, 2), { yPercent: -160, opacity: 0, duration: 0.6, stagger: 0.08 }, '<')
          .to(
            o,
            {
              // "o" dojede doprostřed obrazovky a zvětší se, proletíme jeho dírou
              x: () => {
                const r = o.getBoundingClientRect();
                return window.innerWidth / 2 - (r.left + r.width / 2);
              },
              y: () => {
                const r = o.getBoundingClientRect();
                return window.innerHeight / 2 - (r.top + r.height * HOLE);
              },
              scale: 70,
              duration: 1.6,
              ease: 'power3.in',
            },
            '<0.2',
          )
          // na konci se "o" rozplyne, aby nezůstalo viset nad další sekcí
          .to(o, { opacity: 0, duration: 0.5, ease: 'power1.in' }, '-=0.5');
      });
      return () => mm.revert();
    },
    { scope: root },
  );

  return (
    <section ref={root} className="gs" aria-label="GEO znamená Generative Engine Optimization">
      <div className="gs-stage">
        <div className="gs-rows">
          {ROWS.map((r) => (
            <div className="gs-row" key={r.letter}>
              <span className="gs-letter">{r.letter}</span>
              <span className="gs-rest">{r.rest}</span>
            </div>
          ))}
        </div>
        <p className="gs-caption">
          nová disciplína marketingu: <b>být odpovědí</b>, ne jen výsledkem.
        </p>
      </div>
    </section>
  );
}
