import { AiDemo } from '@/components/AiDemo';
import { ClientLogos } from '@/components/ClientLogos';
import { ContactChat } from '@/components/ContactChat';
import { CursorFx } from '@/components/CursorFx';
import { GeoScrolly } from '@/components/GeoScrolly';
import { Reveal } from '@/components/Reveal';
import { PACKAGES } from '@/lib/knowledge';

const COMPARE = [
  ['cíl', 'být nahoře v seznamu odkazů', 'být zmíněn a citován v odpovědi'],
  ['kdo vybírá', 'algoritmus řadí stránky', 'jazykový model skládá odpověď'],
  ['co rozhoduje', 'klíčová slova, odkazy, technika', 'jasná fakta, důvěryhodné zdroje, zmínky jinde'],
  ['co se měří', 'pozice a prokliky', 'podíl dotazů, kde vás ai zmíní'],
  ['vztah', 'základ', 'staví na seo, nenahrazuje ho'],
];

const STEPS = [
  {
    title: 'změříme, co o vás ai ví',
    text: 'Sestavíme dotazy, které kladou vaši zákazníci, a pošleme je do ChatGPT, Perplexity, Gemini i Google. Uvidíte černé na bílém, kdo se zobrazuje místo vás a proč.',
  },
  {
    title: 'srovnáme základy',
    text: 'Stejné údaje o firmě všude: na webu, v katalozích, ve strukturovaných datech. Zkontrolujeme, že AI roboti na váš web vůbec smí.',
  },
  {
    title: 'napíšeme citovatelný obsah',
    text: 'Jasné odpovědi, konkrétní čísla, zdroje. Přesně takové texty si AI bere do odpovědí. Bez vaty a bez keyword stuffingu.',
  },
  {
    title: 'měříme znovu a ladíme',
    text: 'Stejná sada dotazů pravidelně. Ukážeme, co se pohnulo, a společně rozhodneme, kam dál. Jednoduchý report, žádný žargon.',
  },
];

const jsonLd = {
  '@context': 'https://schema.org',
  '@graph': [
    {
      '@type': 'ProfessionalService',
      name: 'CREATIO',
      description: 'Fiktivní GEO agentura (vstupní úkol). Generative Engine Optimization pro české firmy.',
      areaServed: 'CZ',
      knowsAbout: ['Generative Engine Optimization', 'GEO', 'AI search', 'SEO'],
      makesOffer: PACKAGES.map((p) => ({
        '@type': 'Offer',
        name: p.name,
        description: p.forWhom,
        priceSpecification: { '@type': 'PriceSpecification', priceCurrency: 'CZK', description: p.price },
      })),
    },
    {
      '@type': 'FAQPage',
      mainEntity: [
        {
          '@type': 'Question',
          name: 'Co je GEO?',
          acceptedAnswer: {
            '@type': 'Answer',
            text: 'GEO (Generative Engine Optimization) je optimalizace obsahu a značky tak, aby ji AI asistenti jako ChatGPT, Perplexity nebo Gemini zmiňovali a citovali ve svých odpovědích.',
          },
        },
        {
          '@type': 'Question',
          name: 'Nahrazuje GEO SEO?',
          acceptedAnswer: {
            '@type': 'Answer',
            text: 'Ne. GEO staví na SEO. AI často čerpá z obsahu, který je dobře dohledatelný i v klasickém vyhledávání.',
          },
        },
        {
          '@type': 'Question',
          name: 'Za jak dlouho jsou vidět výsledky?',
          acceptedAnswer: {
            '@type': 'Answer',
            text: 'První změny bývají vidět za 4 až 8 týdnů, stabilní výsledky za 3 až 6 měsíců.',
          },
        },
      ],
    },
  ],
};

export default function Home() {
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />

      <header className="top">
        <div className="wrap">
          <a href="#" className="logo">
            creatio<span>.</span>
          </a>
          <nav className="nav" aria-label="Hlavní">
            <a href="#co-je-geo">co je geo</a>
            <a href="#jak">jak na to</a>
            <a href="#cenik">ceník</a>
            <a href="#kontakt" className="cta">
              napište nám
            </a>
          </nav>
        </div>
      </header>

      <CursorFx />

      <main>
        {/* HERO */}
        <section className="hero wrap">
          <p className="hero-kicker mega">ať vás ai doporučuje</p>
          <h1 className="mega hero-word">
            creatio<span className="dot">.</span>
          </h1>
          <div className="cols4">
            <p>lidi se už neptají jen googlu. ptají se chatgpt nebo gemini, koho si mají vybrat.</p>
            <p>když vás ai nezmíní, nejste ve hře. i když jste na googlu první.</p>
            <p>zjistíme, co o vás ai ví, a postaráme se, aby vás začala zmiňovat a citovat.</p>
            <p>bez žargonu a bez slibů typu „budete jednička“. poctivá práce, která se dá změřit.</p>
          </div>
        </section>

        <ClientLogos />

        {/* DEMO */}
        <section className="section wrap" aria-label="Ukázka odpovědi AI">
          <AiDemo />
        </section>

        <GeoScrolly />

        {/* CO JE GEO */}
        <section className="section wrap" id="co-je-geo">
          <Reveal>
            <h2 className="mega h-l">
              <span className="red">co je</span> geo
            </h2>
          </Reveal>
          <hr className="rule" style={{ marginTop: 'clamp(20px, 3vw, 36px)' }} />
          <div className="split">
            <p className="label mega">generative engine optimization</p>
            <div className="prose lead">
              <p>
                SEO vás dostane do výsledků vyhledávání. GEO vás dostane do odpovědi, kterou si zákazník přečte
                místo výsledků.
              </p>
              <p className="dim">
                AI asistent nevypisuje deset odkazů. Složí odpověď z pár zdrojů, kterým věří. GEO je práce na
                tom, aby mezi nimi byla vaše firma, se správnými informacemi.
              </p>
            </div>
          </div>
          <Reveal>
            <table className="table">
              <thead>
                <tr>
                  <th scope="col"></th>
                  <th scope="col">seo</th>
                  <th scope="col">geo</th>
                </tr>
              </thead>
              <tbody>
                {COMPARE.map(([k, seo, geo]) => (
                  <tr key={k}>
                    <td>{k}</td>
                    <td>{seo}</td>
                    <td>{geo}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </Reveal>
        </section>

        {/* STATISTIKA */}
        <section className="section wrap">
          <Reveal className="stat">
            <p className="mega stat-num">40 %</p>
            <p className="lead">
              až o tolik může vzrůst viditelnost obsahu v odpovědích ai, když doplníte citace, čísla a zdroje.
              <small>
                Aggarwal a kol., „GEO: Generative Engine Optimization“, Princeton University a další, 2023 (KDD
                2024).
              </small>
            </p>
          </Reveal>
        </section>

        {/* PRO KOHO */}
        <section className="section wrap" id="pro-koho">
          <Reveal>
            <h2 className="mega h-l">
              pro <span className="red">koho</span>
            </h2>
          </Reveal>
          <div className="who">
            <div>
              <b>služby a b2b</b>
              klient si vás před poptávkou „proklepne“. často už v chatgpt.
            </div>
            <div>
              <b>e-shopy s radou</b>
              „jaký kávovar do 10 tisíc?“ ai odpoví konkrétními značkami. buďte mezi nimi.
            </div>
            <div>
              <b>lokální firmy</b>
              řemeslníci, kliniky, studia. „kdo v brně...“ je přesně ten dotaz.
            </div>
          </div>
          <p className="dim" style={{ marginTop: 28, maxWidth: '60ch', fontWeight: 500 }}>
            A kdy GEO smysl nedává? Když vám zakázky chodí jen přes doporučení nebo tendry. To vám řekneme hned na
            začátku, ne po podpisu smlouvy.
          </p>
        </section>

        {/* JAK */}
        <section className="section wrap" id="jak">
          <Reveal>
            <h2 className="mega h-l">
              <span className="red">jak</span> na to
            </h2>
          </Reveal>
          <div className="steps">
            {STEPS.map((s, i) => (
              <Reveal key={s.title} className="step">
                <span className="mega step-num">{i + 1}</span>
                <div>
                  <h3>{s.title}</h3>
                  <p>{s.text}</p>
                </div>
              </Reveal>
            ))}
          </div>
        </section>

        {/* CENÍK */}
        <section className="section wrap" id="cenik">
          <Reveal>
            <h2 className="mega h-l">
              kolik to <span className="red">stojí</span>
            </h2>
          </Reveal>
          <div className="pricing">
            {PACKAGES.map((p, i) => (
              <article key={p.id} className={`plan ${i === 1 ? 'featured' : ''}`}>
                <h3>{p.name}</h3>
                <p className="plan-for">{p.forWhom}</p>
                <div className="plan-price">{p.price}</div>
                <div className="plan-dur">{p.duration}</div>
                <ul>
                  {p.includes.map((x) => (
                    <li key={x}>{x}</li>
                  ))}
                </ul>
                <a className="btn" href="#kontakt">
                  <span>chci {p.name.toLowerCase()}</span>
                  <span aria-hidden="true">→</span>
                </a>
              </article>
            ))}
          </div>
          <p className="note" style={{ marginTop: 16 }}>
            Ceny jsou bez DPH. Fiktivní agentura, ceny orientační podle českého trhu.
          </p>
        </section>

        {/* ZDARMA */}
        <section className="free wrap" aria-label="První konzultace zdarma">
          <Reveal>
            {/* typografický shluk jako "oh, and it's for free" z předlohy: slova natěsno,
                různé velikosti, lehké překryvy dotahů. Střídání barev drží čitelnost.
                Pozice v cqw, takže se kompozice škáluje s šířkou. */}
            <div className="free-box">
              <p className="mega free-comp" aria-label="Jo, a první konzultace je úplně zdarma.">
                <span aria-hidden="true" className="fw fw-jo red">jo,</span>
                <span aria-hidden="true" className="fw fw-aprvni red">a první</span>
                <span aria-hidden="true" className="fw fw-konz">konzultace</span>
                <span aria-hidden="true" className="fw fw-je">je</span>
                <span aria-hidden="true" className="fw fw-uplne">úplně</span>
                <span aria-hidden="true" className="fw fw-zdarma red">zdarma</span>
              </p>
            </div>
          </Reveal>
        </section>

        {/* KONTAKT */}
        <section className="section wrap" id="kontakt">
          <h2 className="mega h-l">
            napište <span className="red">nám</span>
          </h2>
          <hr className="rule" style={{ marginTop: 'clamp(20px, 3vw, 36px)' }} />
          <div className="contact">
            <div className="contact-side">
              <p className="lead">
                hned vám odpoví naše ai asistentka. když si neví rady, zeptá se nás.
              </p>
              <ol className="dim" style={{ fontWeight: 500 }}>
                <li>vyplníte formulář a rovnou si píšete s asistentkou</li>
                <li>tým o zprávě ví v tu chvíli, ne až v pondělí</li>
                <li>odpověď od kolegů se objeví tady v chatu, i když se vrátíte později</li>
              </ol>
            </div>
            <ContactChat />
          </div>
        </section>
      </main>

      <footer className="footer wrap">
        <div className="credits">
          <div>
            <b>CREATIO</b>fiktivní geo agentura
          </div>
          <div>
            <b>pavel doubravský</b>návrh, kód, texty
          </div>
          <div>
            <b>gemini + next.js</b>ai agent a web
          </div>
        </div>
        <a className="footer-cta" href="#kontakt">
          <span>chci vědět, co o mně ví ai</span>
          <span aria-hidden="true">→</span>
        </a>
      </footer>
    </>
  );
}
