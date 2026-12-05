'use client';
import { useRef } from 'react';
import { gsap, useGSAP, MOTION_OK } from '@/lib/gsap';

const QUESTION = 'kdo v brně dělá dobré rekonstrukce koupelen?';

const STEPS = [
  { n: '01', t: 'zákazník se zeptá ai', d: 'Nehledá v deseti odkazech. Chce jednu odpověď.' },
  { n: '02', t: 'ai odpoví bez vás', d: 'Složí odpověď z pár zdrojů, kterým věří. Vy mezi nimi nejste.' },
  { n: '03', t: 's geo jste v odpovědi', d: 'Jasná data, citovatelný obsah a zmínky jinde. AI vás zmíní a ocituje.' },
];

/**
 * "Od dotazu k citaci": scrollem řízená scéna (pin + scrub).
 * Dotaz se napíše, AI odpoví bez vaší firmy, pak se s GEO vaše firma
 * vsune na první místo a přiletí zdroje, které ji citují.
 */
export function QueryToCitation() {
  const root = useRef<HTMLElement>(null);
  const qRef = useRef<HTMLSpanElement>(null);

  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add(MOTION_OK, () => {
        const q = qRef.current!;
        root.current!.classList.add('anim');
        q.textContent = '';
        const typing = { n: 0 };
        const steps = gsap.utils.toArray<HTMLElement>('.qc-step');
        const activate = (i: number) => steps.forEach((s, j) => s.classList.toggle('on', j === i));
        activate(0);

        const tl = gsap.timeline({
          defaults: { ease: 'power2.out' },
          scrollTrigger: {
            trigger: root.current,
            start: 'top top',
            end: '+=260%',
            pin: true,
            scrub: 0.6,
            onUpdate: (self) => activate(self.progress < 0.3 ? 0 : self.progress < 0.62 ? 1 : 2),
          },
        });

        tl.to(typing, {
          n: QUESTION.length,
          duration: 1.2,
          ease: 'none',
          onUpdate: () => {
            q.textContent = QUESTION.slice(0, Math.round(typing.n));
          },
        })
          .from('.qc-intro', { opacity: 0, y: 12, duration: 0.3 })
          .from('.qc-li:not(.you)', { opacity: 0, x: -20, duration: 0.4, stagger: 0.15 })
          .from('.qc-src.base', { opacity: 0, y: 10, duration: 0.3, stagger: 0.08 })
          .to({}, { duration: 0.6 })
          // s GEO
          .to('.qc-phone', { backgroundColor: '#d0021b', color: '#eee3c1', duration: 0.4 })
          .to('.qc-mode-off', { opacity: 0, y: -8, duration: 0.2 }, '<')
          .fromTo('.qc-mode-on', { opacity: 0, y: 8 }, { opacity: 1, y: 0, duration: 0.2 }, '<0.1')
          .fromTo(
            '.qc-li.you',
            { height: 0, opacity: 0, marginBottom: 0 },
            { height: 'auto', opacity: 1, marginBottom: '0.4em', duration: 0.6, ease: 'power3.out' },
          )
          .to('.qc-li:not(.you)', { opacity: 0.6, duration: 0.3 }, '<')
          .fromTo(
            '.qc-src.geo',
            { opacity: 0, x: (i) => [-260, 240, -180][i], y: (i) => [-160, -220, 120][i], rotation: (i) => [-20, 16, 8][i] },
            { opacity: 1, x: 0, y: 0, rotation: 0, duration: 0.7, stagger: 0.12, ease: 'back.out(1.4)' },
          )
          .fromTo('.qc-you-name', { scale: 1 }, { scale: 1.08, duration: 0.2, yoyo: true, repeat: 1 }, '-=0.2')
          .to({}, { duration: 0.4 });

        return () => {
          root.current?.classList.remove('anim');
          q.textContent = QUESTION;
        };
      });
      return () => mm.revert();
    },
    { scope: root },
  );

  return (
    <section ref={root} className="qc" aria-label="Jak se firma dostane do odpovědi AI">
      <div className="qc-inner wrap">
        <div className="qc-left">
          <h2 className="mega h-m">
            zeptejte se ai.
            <br />
            <span className="red">jste v odpovědi?</span>
          </h2>
          <ol className="qc-steps">
            {STEPS.map((s) => (
              <li className="qc-step" key={s.n}>
                <span className="qc-n">{s.n}</span>
                <div>
                  <b>{s.t}</b>
                  <p>{s.d}</p>
                </div>
              </li>
            ))}
          </ol>
          <p className="note">Ilustrační ukázka. Firmy v odpovědi jsou smyšlené.</p>
        </div>

        <div className="qc-phone">
          <div className="phone-bar">
            <span>ai asistent</span>
            <span className="qc-mode">
              <span className="qc-mode-off">vaše firma bez geo</span>
              <span className="qc-mode-on">vaše firma s geo</span>
            </span>
          </div>
          <p className="q">
            <span ref={qRef}>{QUESTION}</span>
            <span className="caret qc-q-caret" />
          </p>
          <div className="answer">
            <span className="qc-intro">V Brně má dobré hodnocení několik firem:</span>
            <ol>
              <li className="qc-li you">
                <span className="you qc-you-name">Vaše Firma s.r.o.</span>: rekonstrukce za 3 týdny, 240+ recenzí
                <span className="cite">1</span>
              </li>
              <li className="qc-li">Koupelny Horák: kompletní rekonstrukce na klíč<span className="cite">2</span></li>
              <li className="qc-li">Studio Obklad Brno: velkoformátové dlažby<span className="cite">3</span></li>
              <li className="qc-li">RenoBath: rychlé termíny, pevná cena<span className="cite">4</span></li>
            </ol>
            <div className="sources">
              <span className="qc-src geo">vasefirma.cz/cenik</span>
              <span className="qc-src geo">idnes.cz</span>
              <span className="qc-src geo">firmy.cz/recenze</span>
              <span className="qc-src base">horak-koupelny.cz</span>
              <span className="qc-src base">reddit.com</span>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
