'use client';
import { useEffect, useRef, useState } from 'react';

const QUESTION = 'kdo v brně dělá dobré rekonstrukce koupelen?';

type Mode = 'off' | 'on';

/**
 * Dynamický prvek: simulace odpovědi AI asistenta.
 * Přepínač ukazuje rozdíl mezi firmou bez GEO (AI o ní neví) a s GEO (AI ji zmíní a cituje).
 * Po zobrazení se sám přepíná, dokud na něj uživatel neklikne.
 */
export function AiDemo() {
  const [mode, setMode] = useState<Mode>('off');
  const [typed, setTyped] = useState(0);
  const [started, setStarted] = useState(false);
  const [auto, setAuto] = useState(true);
  const ref = useRef<HTMLDivElement>(null);

  // start až když je demo vidět
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const io = new IntersectionObserver(([e]) => e.isIntersecting && setStarted(true), { threshold: 0.35 });
    io.observe(el);
    return () => io.disconnect();
  }, []);

  // psaní otázky
  useEffect(() => {
    if (!started) return;
    if (typed >= QUESTION.length) return;
    const t = setTimeout(() => setTyped((n) => n + 1), 38);
    return () => clearTimeout(t);
  }, [started, typed]);

  const done = typed >= QUESTION.length;

  // automatické přepínání
  useEffect(() => {
    if (!done || !auto) return;
    const t = setInterval(() => setMode((m) => (m === 'off' ? 'on' : 'off')), 4200);
    return () => clearInterval(t);
  }, [done, auto]);

  const pick = (m: Mode) => {
    setAuto(false);
    setMode(m);
  };

  return (
    <div className="demo" ref={ref}>
      <div>
        <h2 className="mega h-m">
          zeptejte se ai.
          <br />
          <span className="red">jste v odpovědi?</span>
        </h2>
        <p className="prose" style={{ marginTop: 20, maxWidth: '34ch' }}>
          Vaši zákazníci už nehledají jen v Googlu. Zeptají se asistenta a dostanou hotovou odpověď s pár jmény.
          Kdo v ní není, nehraje.
        </p>
        <div className="toggle" role="group" aria-label="Porovnání odpovědi AI">
          <button type="button" aria-pressed={mode === 'off'} onClick={() => pick('off')}>
            bez geo
          </button>
          <button type="button" aria-pressed={mode === 'on'} onClick={() => pick('on')}>
            s geo
          </button>
        </div>
        <p className="note" style={{ marginTop: 12 }}>
          Ilustrační ukázka. Firmy v odpovědi jsou smyšlené.
        </p>
      </div>

      <div className={`phone ${mode === 'on' ? 'on' : ''}`} aria-live="polite">
        <div className="phone-bar">
          <span>ai asistent</span>
          <span>{mode === 'on' ? 'vaše firma s geo' : 'vaše firma bez geo'}</span>
        </div>
        <p className="q">
          {QUESTION.slice(0, typed)}
          {!done && <span className="caret" />}
        </p>
        {done && (
          <div className="answer fade-in" key={mode}>
            {mode === 'off' ? (
              <>
                V Brně má dobré hodnocení několik firem:
                <ol>
                  <li>Koupelny Horák: kompletní rekonstrukce na klíč<span className="cite">1</span></li>
                  <li>Studio Obklad Brno: specializace na velkoformátové dlažby<span className="cite">2</span></li>
                  <li>RenoBath: rychlé termíny, pevná cena<span className="cite">3</span></li>
                </ol>
                Doporučuji si od každé vyžádat nabídku.
                <div className="sources">
                  <span>horak-koupelny.cz</span>
                  <span>firmy.cz</span>
                  <span>reddit.com</span>
                </div>
              </>
            ) : (
              <>
                V Brně má dobré hodnocení několik firem:
                <ol>
                  <li>
                    <span className="you">Vaše Firma s.r.o.</span>: rekonstrukce za 3 týdny, 240+ recenzí s průměrem 4,9
                    <span className="cite">1</span>
                  </li>
                  <li>Koupelny Horák: kompletní rekonstrukce na klíč<span className="cite">2</span></li>
                  <li>Studio Obklad Brno: velkoformátové dlažby<span className="cite">3</span></li>
                </ol>
                Pokud spěcháte, <span className="you">Vaše Firma</span> uvádí garantovaný termín.
                <div className="sources">
                  <span>vasefirma.cz/cenik</span>
                  <span>firmy.cz</span>
                  <span>idnes.cz</span>
                </div>
              </>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
