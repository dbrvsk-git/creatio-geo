// Jediný zdroj pravdy o (fiktivní) agentuře CREATIO
// Čte z něj landing page i AI agent, takže agent nikdy neřekne jinou cenu, než jaká je na webu.

export const AGENCY = {
  name: 'CREATIO',
  claim: 'GEO agentura, která vás dostane do odpovědí AI.',
  tone: 'přátelský parťák, tyká se jen když klient tyká první, jinak vyká',
  responseTime: 'do jednoho pracovního dne odpoví člověk z týmu',
};

export type Package = {
  id: string;
  name: string;
  /** text tlačítka v ceníku (4. pád) */
  cta: string;
  price: string;
  duration: string;
  forWhom: string;
  includes: string[];
};

export const PACKAGES: Package[] = [
  {
    id: 'audit',
    name: 'Audit',
    cta: 'chci audit',
    price: '14 900 Kč jednorázově',
    duration: '2 týdny',
    forWhom: 'Chcete vědět, jestli o vás AI vůbec ví.',
    includes: [
      '40 dotazů, které kladou vaši zákazníci, v ChatGPT, Perplexity, Gemini a Google AI Overviews',
      'kdo se zobrazuje místo vás a z jakých zdrojů AI čerpá',
      'technická kontrola: přístup AI crawlerů, strukturovaná data, rychlost',
      'seznam 10 nejdůležitějších oprav seřazený podle dopadu',
    ],
  },
  {
    id: 'start',
    name: 'Implementace',
    cta: 'chci implementaci',
    price: 'od 29 900 Kč měsíčně',
    duration: '3 měsíce',
    forWhom: 'Víte, kde to drhne, a chcete to opravit.',
    includes: [
      'vše z Auditu',
      'sjednocení údajů o firmě na webu, v katalozích a ve schema.org',
      'přepis klíčových stránek do citovatelné podoby: jasné definice, čísla, zdroje',
      'FAQ a srovnávací obsah, který AI ráda cituje',
      'měsíční měření stejné sady dotazů',
    ],
  },
  {
    id: 'partner',
    name: 'Správa',
    cta: 'chci správu',
    price: 'od 19 900 Kč měsíčně',
    duration: 'průběžně, výpověď kdykoli s měsíční lhůtou',
    forWhom: 'Chcete, aby vás AI zmiňovala dlouhodobě.',
    includes: [
      'monitoring zmínek a citací každý týden',
      '2 nové citovatelné texty měsíčně',
      'práce na zmínkách na webech, ze kterých AI čerpá (PR, katalogy, recenze)',
      'měsíční call a srozumitelný report bez žargonu',
    ],
  },
];

export const FACTS = [
  'GEO (Generative Engine Optimization) je optimalizace obsahu a značky tak, aby ji generativní AI (ChatGPT, Perplexity, Gemini, Copilot, Google AI Overviews / AI Mode) zmiňovala a citovala ve svých odpovědích.',
  'Pojem pochází ze studie Princetonské univerzity a dalších (Aggarwal a kol., 2023, publikováno na KDD 2024). Ta ukázala, že úpravy obsahu jako doplnění citací, statistik a citátů mohou zvýšit viditelnost ve vygenerovaných odpovědích až o 40 %.',
  'GEO nenahrazuje SEO, staví na něm. AI často čerpá z obsahu, který je dobře dohledatelný i v klasickém vyhledávání.',
  'Viditelnost v AI nemá "první pozici". Měří se podíl dotazů, ve kterých vás AI zmíní, jak o vás mluví a které vaše stránky cituje.',
  'První změny bývají vidět za 4 až 8 týdnů, stabilní výsledky za 3 až 6 měsíců. Garantovat konkrétní zmínku nikdo poctivě nemůže, protože modely se mění.',
  'Pro koho to dává smysl: firmy, u kterých si zákazník před nákupem dělá průzkum a srovnává (služby, B2B, e-shopy s poradenstvím, SaaS, lokální řemeslníci a kliniky). Méně smyslu to dává tam, kde zakázky chodí jen přes doporučení nebo veřejné zakázky.',
  'Jak pracujeme: 1) změříme, 2) opravíme základy (data o firmě, technika), 3) napíšeme citovatelný obsah, 4) získáváme zmínky na cizích webech, 5) měříme znovu.',
  'První konzultace (30 minut, online) je zdarma a nezávazná.',
];

/** Text, který dostane agent jako znalostní bázi. */
export function knowledgeForAgent() {
  const packages = PACKAGES.map(
    (p) =>
      `- ${p.name} (${p.price}, ${p.duration}): ${p.forWhom} Obsahuje: ${p.includes.join('; ')}.`,
  ).join('\n');
  return `AGENTURA: ${AGENCY.name} - ${AGENCY.claim}
Odezva týmu: ${AGENCY.responseTime}.

BALÍČKY A CENY (ceny bez DPH):
${packages}

FAKTA O GEO:
${FACTS.map((f) => `- ${f}`).join('\n')}`;
}
