# CREATIO | GEO landing page s AI agentem

Vstupní úkol na pozici **Junior Web & AI Developer** (ON BOARD & Montei).

| | |
|---|---|
| **Web** | https://creatio-geo.vercel.app |
| **Repozitář** | https://github.com/dbrvsk-git/creatio-geo |
| **Notifikace** | Telegram skupina s botem @PavDoub_bot |
| **Konverzace s AI** | [`docs/ai-konverzace/`](docs/ai-konverzace/) |

---

## 1. Záměr a koncept

### Jak jsem uchopil GEO

**GEO (Generative Engine Optimization)** je optimalizace obsahu a značky tak, aby ji generativní AI (ChatGPT, Perplexity, Gemini, Copilot, Google AI Overviews / AI Mode) **zmiňovala a citovala ve svých odpovědích**. Pojem zavedla studie Princetonské univerzity a dalších (Aggarwal a kol., 2023, KDD 2024). Ta ukázala, že doplnění citací, statistik a citátů do textu může zvýšit viditelnost ve vygenerovaných odpovědích až o 40 %.

Než jsem začal psát texty, prošel jsem stránky agentur, které GEO už prodávají (Blck Alpaca, SEO.com, MakoLab, Similarweb, HigherVisibility a další). Opakuje se u nich:

- **audit jako vstupní produkt**: sada dotazů, které kladou zákazníci, se pošle do AI a měří se, kdo je zmíněn místo klienta,
- **entity a data**: konzistentní údaje o firmě na webu, v katalozích a ve schema.org,
- **citovatelný obsah**: jasné definice, čísla, zdroje, FAQ,
- **externí zmínky**: AI čerpá z cizích webů (PR, katalogy, recenze, Reddit),
- **měření**: viditelnost v AI nemá "první pozici", měří se podíl dotazů se zmínkou.

Z toho vznikly tři balíčky (Audit, Implementace, Správa) a čtyři kroky "jak na to". Převzal jsem i jednu poctivou myšlenku, kterou ostatní často vynechávají: **kdy GEO smysl nedává** (zakázky jen přes doporučení nebo tendry).

### Pro koho a jaký tón

- **Značka:** fiktivní agentura **CREATIO** s AI asistentkou **Beatou**, která odpovídá za formulářem.
- **Cílovka:** malé a střední české firmy, u kterých si zákazník před nákupem dělá průzkum (služby a B2B, e-shopy s poradenstvím, lokální firmy).
- **Tón:** přátelský, klient je parťák. Bez žargonu a bez slibů typu "budete v ChatGPT první".
- **Vizuál:** podle zadání vychází z [hourly-app.com](https://hourly-app.com/): černé pozadí, červená `#d0021b` a krémová `#eee3c1`, obří grotesk malými písmeny (Inter Tight), tenké linky a velká čísla kroků.

### Dynamické prvky

1. **Simulace odpovědi AI "bez GEO / s GEO".** Otázka se napíše sama, AI odpoví a přepínač ukáže rozdíl: bez GEO vaše firma v odpovědi chybí, s GEO je první a citovaná. Sama se přepíná, dokud na ni uživatel neklikne.
2. **Scrollytelling "GEO" v GSAP** (ScrollTrigger, připnutá sekce řízená scrollem). Rozházená písmena g e o se složí, rozbalí do "generative engine optimization" a pak scroll proletí dírou v písmenu "o" do další sekce.
3. **Spotlight u kurzoru** (jen myš): jemná červená záře za obsahem, která sleduje kurzor.
4. **Čítač 40 %**, který se při prvním doscrollování načte od nuly, a **kroky "jak na to"**, které při scrollu přilétají střídavě ze stran.
5. **Plovoucí tlačítko "zeptejte se beaty"**, které se ukáže po úvodu, vede rovnou do chatu a schová se, když je kontakt na obrazovce.
6. Běžící pás s logy klientů, postupné odkrývání sekcí a **kontaktní formulář, který se promění v chat** s AI agentem.

Všechny animace respektují `prefers-reduced-motion`.

### Nad rámec zadání

- **Klient si vybere, jak chce odpověď od týmu.** Původně šla odpověď jen do chatu, takže když se Beata ptala týmu, klient musel čekat u otevřeného webu. Proto mu chat nabídne tři možnosti: **tady v chatu, e-mailem, nebo zavolejte mi** (s polem pro telefon). Tým v Telegramu uvidí, jakou cestu klient zvolil, a odpoví e-mailem nebo zavolá. Podrobněji v kapitole 3.
- **Příkazy majitele v Telegramu:** odpověď na zprávu bota je pokyn pro Beatu, `!text` jde klientovi doslova, `/prevzit` vypne AI a konverzaci převezme člověk.
- **Záložní model:** když Gemini do 15 s neodpoví, odpoví záložní model, aby klient nezůstal bez reakce.
- **Ochrana proti zneužití:** limit požadavků na IP, honeypot a zneškodněné odkazy v notifikacích, aby tým neotevřel podvržený phishing.
- **Web sám dělá GEO:** schema.org, `llms.txt` a robots, které pouštějí AI boty (kapitola 3).

---

## 2. Technologie a proč

| Vrstva | Volba | Proč |
|---|---|---|
| Frontend | **Next.js 16** (App Router), React 19, TypeScript, čisté CSS | Web i API v jednom projektu a jednom nasazení. Bez Tailwindu, protože typografický styl potřeboval jemné ladění. |
| Animace | **GSAP 3** + ScrollTrigger, `@gsap/react` | Standard pro scrollem řízené animace (připnutí sekce, scrub). `gsap.matchMedia` vypne animace při `prefers-reduced-motion` a efekty kurzoru na dotykových zařízeních. Od verze 3.13 je GSAP včetně pluginů zdarma. |
| Hosting | **Vercel** | Nasazení z gitu, serverless funkce pro API, `after()` pro práci po odeslání odpovědi. |
| LLM | **Google Gemini** (`gemini-3.5-flash`, záložní `gemini-3.5-flash-lite`) přes **AI SDK 7** (`@ai-sdk/google`) | Gemini jsem zvolil kvůli štědré bezplatné kvótě a rychlosti. Flash je rychlý a levný, na zákaznický chat stačí. AI SDK dává typovaný strukturovaný výstup a model jde vyměnit jedním řádkem. |
| Persistence | **Neon Postgres** (Vercel Marketplace) | Viz níže. Serverless Postgres zdarma, HTTP driver funguje bez poolu připojení. |
| Notifikace majitele | **Telegram Bot API** (webhook) | Boti v Telegramu fungují ve skupinách nativně a odpověď majitele (reply) se dá spárovat s konverzací. WhatsApp Cloud API skupiny prakticky nepodporuje a Signal by potřeboval vlastní server se `signal-cli`. |
| Analytika | **Vercel Web Analytics** | Bez cookies, takže není potřeba cookie lišta. |
| Automatizační platforma | žádná (vlastní kód) | Make nebo n8n by šly, ale logika (stavy konverzace, příkazy majitele, párování odpovědí) je v kódu přehlednější, verzovaná a testovatelná. |

Nevycházel jsem z hotové šablony. Projekt je založený přes `create-next-app`, zbytek je napsaný pro tento úkol.

### Proč je potřeba databáze

Tady je podle mě jádro zadání. Persistence **nejde vyřešit** v paměti serveru ani jen v prohlížeči:

- **Serverless funkce nemají paměť.** Každý požadavek může běžet na jiné instanci, takže historie v proměnné by se ztratila.
- **Majitel odpovídá asynchronně.** Agent se zeptá v Telegramu a odpověď přijde za minutu nebo za hodinu, přes úplně jiný požadavek (webhook z Telegramu). Ten musí najít, ke které konverzaci patří, a co v ní už zaznělo.
- **Návštěvník se vrací.** Zavře stránku a otevře ji druhý den, odpověď od týmu tam musí být.
- **localStorage nestačí**, protože ho nevidí server ani majitel. V prohlížeči držím jen ID konverzace jako "klíč" k vláknu.

Proto Postgres se třemi tabulkami ([`db/schema.sql`](db/schema.sql)):

- `conversations`: kontakt, stav (`agent` / `waiting_owner` / `human`), shrnutí a teplota leadu,
- `messages`: celé vlákno včetně **interních** zpráv (pokyny majitele, dotazy agenta), které návštěvník nevidí,
- `telegram_links`: která zpráva bota v Telegramu patří ke které konverzaci (aby stačilo dát *Odpovědět*).

---

## 3. Architektura

```mermaid
sequenceDiagram
    participant V as Návštěvník (web)
    participant API as Next.js API (Vercel)
    participant DB as Neon Postgres
    participant AI as Gemini
    participant TG as Telegram skupina

    V->>API: POST /api/contact (formulář)
    API->>DB: založí konverzaci + zprávu
    API->>AI: historie + instrukce + znalostní báze
    AI-->>API: {reply, needsOwner, ownerQuestion, summary, leadTemperature}
    API->>DB: uloží odpověď, stav, shrnutí
    API-->>V: odpověď do chatu
    API--)TG: (after) notifikace / dotaz na majitele
    TG->>API: majitel dá Odpovědět → webhook /api/telegram
    API->>DB: pokyn majitele (interní)
    API->>AI: přeformuluj pro klienta
    API->>DB: nová zpráva agenta
    V->>API: GET /api/chat/:id (polling á 3-6 s)
    API-->>V: nové zprávy
```

### Průběh krok za krokem

1. **Formulář** (`/api/contact`) ověří vstup (zod, honeypot proti botům), založí konverzaci a zavolá agenta.
2. **Agent** ([`lib/agent.ts`](lib/agent.ts)) dostane instrukce, znalostní bázi a celé vlákno. Vrací **strukturovaný výstup** (ne volný text):
   - `reply`: text pro klienta,
   - `needsOwner` + `ownerQuestion`: když si neví rady (termín schůzky, sleva, reference, smlouva, nebo cokoli, co by si musel vymyslet),
   - `summary` a `leadTemperature` (horký / vlažný / studený): pro majitele.
3. **Odpověď jde hned klientovi.** Notifikace do Telegramu se odesílá až po odpovědi (`after()`), takže klient nečeká na Telegram.
4. **V Telegramu** dostane majitel buď informaci (klient napsal X, agent odpověděl Y), nebo **otázku**. Klient mezitím v chatu vidí stav "ověřuji u kolegů".
5. **Majitel odpoví na zprávu bota** (Odpovědět / reply). Webhook ([`lib/flow.ts`](lib/flow.ts)) podle `telegram_links` najde konverzaci:
   - obyčejný text je **pokyn**: agent ho vlastními slovy zapracuje a pošle klientovi,
   - `!text` jde klientovi **doslova** jako zpráva od týmu,
   - `/prevzit`: AI zmlkne, další zprávy klienta jdou do skupiny a majitel odpovídá sám,
   - `/agent` vrátí konverzaci AI, `/stav` pošle shrnutí, `/help` nápovědu.

   Když zpráva není reply, páruje se podle kódu vlákna (`#a1b2c3 text`), který je v hlavičce každé notifikace. **Bez reply a bez kódu bot zprávu nikomu nepošle**: ve skupině je víc lidí a v chatu může psát víc firem najednou, takže hádání by mohlo poslat pokyn špatnému klientovi. Když na tým nějaká konverzace čeká, bot jen připomene, jak odpovědět, aby se pokyn neztratil. (Původně šla taková zpráva k poslední čekající konverzaci, protože při testu v provozu Telegram odpověď nepřichytil jako reply. S více lidmi ve skupině to ale bylo riskantní.) Bot musí mít v BotFatheru vypnutý **privacy mode** (`/setprivacy` → Disable), jinak obyčejné zprávy ve skupině vůbec nedostane.
6. **Chat na webu** se každých 3 až 6 sekund doptává na nové zprávy (jen když je záložka vidět), takže odpověď po pokynu majitele se objeví sama.

### Jak řeším spolehlivost

- **Jeden zdroj pravdy o cenách:** [`lib/knowledge.ts`](lib/knowledge.ts) čte web i agent, takže agent nemůže říct jinou cenu, než jaká je na stránce.
- **Klient nemusí čekat u počítače:** když se Beata ptá týmu, objeví se v chatu volba "tady v chatu / e-mailem / zavolejte mi" (u telefonu pole pro číslo). Volba se uloží ke konverzaci (`reply_channel`, `phone`), v chatu ji hned potvrdí pevný text a tým dostane do Telegramu zprávu s e-mailem nebo klikatelným telefonem. Tým pak odpovídá ručně ze své schránky nebo zavolá. Když přesto odpoví i v Telegramu (reply), Beata to napíše do chatu, a potvrzení v Telegramu připomene zvolený kanál. Automatické odesílání e-mailů jsem vědomě nedělal: web nemá vlastní doménu a e-mail od člověka je pro klienta lepší než od robota.
- **Model neodpovídá:** hlavní model (`gemini-3.5-flash`) má limit 15 s. Když nestihne odpovědět nebo spadne, zkusí se záložní `gemini-3.5-flash-lite` (limit 20 s). Záloha je schválně z jiné řady: při jednom výpadku se zasekly `3.5-flash` i `3.6-flash` zároveň, `flash-lite` odpovídal do 1 s. Při testu se stalo, že se volání zaseklo a funkce čekala až do 300 s limitu Vercelu, klient ani majitel se nic nedozvěděli. Limit to teď zachytí.
- **Model selže i napodruhé:** klient dostane vlídnou záložní odpověď, konverzace se přepne na `waiting_owner` a majitel dostane upozornění. Když selže zpracování pokynu z Telegramu, majitel dostane výzvu poslat odpověď doslova přes `!text`.
- **Telegram webhook** je chráněný tajným tokenem (`X-Telegram-Bot-Api-Secret-Token`) a přijímá jen zprávy z nastavené skupiny.
- **Limity:** 2 000 znaků na zprávu, 30 zpráv návštěvníka na vlákno, honeypot ve formuláři.
- **Klient začne novou konverzaci:** když stará ještě čeká na tým, chat se nejdřív zeptá, jestli opravdu chce začít novou. Pak se stará konverzace uzavře (stav `closed`) a do Telegramu přijde zpráva s kontaktem na klienta. Když tým na uzavřenou konverzaci odpoví, Beata z odpovědi připraví text e-mailu (komu, předmět, text ke zkopírování) a tým ho pošle ze své schránky. Automaticky e-maily neposíláme, web nemá vlastní doménu.
- **Nejasný pokyn majitele:** když tým v Telegramu odpoví něco, co otázku nezodpoví (pozdrav, "ok"), Beata si odpověď nedomýšlí. Klientovi nic nepošle a do skupiny napíše, co přesně potřebuje vědět. Pokyn se do historie uloží, až když z něj vznikne odpověď. (Vzniklo při testu: na "ahoj" Beata klientovi napsala, že slevy nedáváme.)
- **Limit požadavků:** nové konverzace 15 za hodinu z jedné IP a 60 za hodinu celkem, zprávy v chatu 20 za 10 minut z jedné IP. Počítá se v tabulce `rate_hits` v Postgresu (IP jen jako zkrácený hash), bez další služby. Chrání kvótu Gemini a Telegram skupinu před zahlcením.
- **Podvržený kód:** chat vypisuje zprávy v Reactu jako text (žádné `innerHTML`), dotazy do DB jsou parametrizované, Beata nemá nástroje, jen píše text. Do Telegramu jde všechno přes `escapeHtml` (včetně uvozovek) a odkazy od klienta i z modelu se "zneškodní" (`hxxps://zly-web[.]example`), aby tým nemohl kliknout na podstrčený phishing. Web z formuláře je v `<code>`, náhledy odkazů jsou vypnuté.
- **Soukromí vlákna:** ID konverzace je náhodné UUID. Interní zprávy (pokyny, dotazy) API návštěvníkovi nikdy nevrací.

### Web sám dělá GEO

Agentura, která prodává GEO, by ho měla mít i na svém webu, proto:

- **schema.org JSON-LD**: `ProfessionalService` s nabídkou balíčků a `FAQPage`,
- [`/llms.txt`](public/llms.txt): stručné shrnutí pro jazykové modely,
- [`robots.txt`](app/robots.ts) **výslovně pouští** GPTBot, OAI-SearchBot, PerplexityBot, ClaudeBot a Google-Extended,
- texty psané citovatelně: definice, konkrétní čísla, zdroj u statistiky.

---

## 4. Práce s AI

| Nástroj | Na co |
|---|---|
| **Claude Code** (Claude Opus) v desktop aplikaci | Rešerše GEO a konkurence, návrh architektury, psaní kódu, CSS, texty, testování v prohlížeči, dokumentace. |
| **Gemini** (`gemini-3.5-flash`) | Mozek agenta v produkci. |

### Co jsem řešil sám

- **Dopředu jsem nechal AI položit doplňující otázky** a rozhodl: Telegram, odpovědi jen v chatu (bez e-mailu), když majitel neodpoví, agent čeká, Gemini, Vercel, veřejné repo.
- **Vizuální směr:** reference hourly-app.com, barvy `#d0021b` a `#eee3c1` na černé, velké písmo, přátelský tón "klient je parťák".
- **Kontrola výstupů:** procházel jsem vygenerovanou stránku a testoval agenta v reálném provozu.
- **Účty a klíče:** Telegram bot, skupina, Gemini klíč, Vercel. Ty AI nedostala do chatu, vkládal jsem je sám do `.env.local`.

### Rozhodnutí, která padla během vývoje

- **Strukturovaný výstup místo tool callingu.** Agent nevolá nástroj "zeptej se majitele", ale v jednom volání vrátí JSON s příznakem `needsOwner`. Je to jedno volání modelu místo dvou až tří, deterministické a snadno testovatelné.
- **Pokyn majitele agent přeformuluje**, takže majitel může napsat stručně ("čtvrtek ve 14 ok, sleva 10 %") a klient dostane hezkou odpověď. Pro případy, kdy chce psát sám, je `!text` a `/prevzit`.
- **Polling místo WebSocketů.** Pro kontaktní chat s pár zprávami je polling á 3 až 6 sekund jednodušší a spolehlivější na serverless.

---

## 5. Ukázky promptů

### Systémový prompt agenta

Celý je v [`lib/agent.ts`](lib/agent.ts) (`AGENT_INSTRUCTIONS`). Klíčové části:

```text
Jsi Beata, AI asistentka marketingové agentury CREATIO, která se specializuje na GEO.
Odpovídáš lidem, kteří vyplnili kontaktní formulář na webu, a pokračuješ s nimi v chatu.

TÓN
- Česky, přátelsky, lidsky. Klient je parťák, ne "vážený zákazník". Žádný korporátní žargon.
- Vykej, dokud ti klient netyká.
- Stručně: 2 až 5 vět.
- Jako pomlčku jen obyčejný spojovník "-", nikdy dlouhé pomlčky (em dash ani en dash).
- Vždy reaguj na to, co konkrétně napsal (obor, web, problém). Nikdy neposílej obecnou šablonu.
- Na konci polož maximálně jednu otázku, která posune rozhovor dál.

KDY SE ZEPTAT MAJITELE (needsOwner = true)
- konkrétní termín schůzky, sleva, individuální cena, smluvní podmínky,
- reference, případové studie nebo garance výsledků,
- něco, co ve znalostní bázi není a mohla by sis to vymyslet,
- stížnost, citlivá věc či něco mimo GEO.
→ reply: vlídně řekni, že to ověříš u kolegů a odpověď se objeví v chatu.
→ ownerQuestion: jasná otázka pro majitele.

GARANCE VÝSLEDKŮ
Na žádost o garanci (že vás AI začne doporučovat, že budete první, písemný slib výsledku) odpověz sama, neptej se majitele:
- vlídně a narovinu řekni, že výsledky v AI garantovat nejde. Odpovědi AI se mění a nikdo je nemá pod kontrolou, kdo garantuje, neříká pravdu.
- nabídni, co garantovat jde: jasný rozsah práce, pravidelné měření stejné sady dotazů a srozumitelný report, kde je vidět, co se pohnulo.
- můžeš nabídnout Audit jako první krok, který ukáže výchozí stav.

NIKDY
- Nevymýšlej fakta, klienty, čísla, termíny ani slevy.
- Neslibuj konkrétní výsledky.

POKYNY OD MAJITELE mají přednost. Zapracuj je přirozeně, vlastními slovy.

ZNALOSTNÍ BÁZE
(balíčky, ceny a fakta o GEO z lib/knowledge.ts)
```

Pod tím jsou kontext klienta (jméno, firma, web), dřívější dotazy agenta na majitele a pokyny majitele. Výstup vynucuje zod schéma `agentOutputSchema`.

### Klíčové prompty pro vývoj (Claude Code)

> Podívej se na zadání úkolu v .md. Navrhni postup, co bys udělal. Polož mi doplňující otázky, aby sis byl jistý, že vše plně chápeš. Nic nedomýšlej, pokud nevíš, zeptej se.

> 1) ano 2) ano 3) stačí chat 4) čekat 5) Gemini 6) stačí vercel, veřejné repo 7) vymysli značku, udělej si také průzkum, hledej podobné stránky, co na nich je a co můžeš využít 8) česky, textově nasaď přátelskou atmosféru, klient je náš parťák. zkus to udělat podle tohoto https://hourly-app.com/, drž se černého pozadí a jako další #d0021b a #eee3c1, velký font […] 10) počítej na konec práce s exportem konverzace do json 11) .md v repu

Celá konverzace je exportovaná v [`docs/ai-konverzace/`](docs/ai-konverzace/).

---

## 6. Odkazy na konverzace s AI

Claude Code neumí sdílet konverzaci odkazem jako chatgpt.com/share, proto je celá konverzace z vývoje exportovaná jako JSON do [`docs/ai-konverzace/`](docs/ai-konverzace/) (popis formátu je v tamním README) (a do sdílené složky, viz e-mail).

---

## 7. Časový rozpis

| Část | Čas |
|---|---|
| Rozbor zadání, doplňující otázky | 0:15 |
| Rešerše GEO, konkurence, reference hourly | 0:25 |
| Značka, koncept, texty | 0:20 |
| Landing page (layout, styl, animace, demo) | 1:30 |
| AI agent: DB, Gemini, chat, Telegram | 1:50 |
| Nasazení, webhook, testování v provozu | 0:30 |
| Dokumentace | 0:40 |
| **Celkem** | **cca 5:30** |

---

## 8. Co bych udělal jinak / další fáze

- **E-mailová kopie pro návštěvníka:** odkaz zpět do vlákna e-mailem (Resend), aby odpověď od týmu nepropásl, když nemá otevřený web.
- **Streamování odpovědi** (`streamText`), aby text naskakoval postupně místo ~5-10 s čekání.
- **Rezervace termínu:** napojit kalendář (Cal.com), aby agent nabídl volné sloty sám a dotaz na majitele odpadl.
- **Ochrana proti zneužití:** Vercel BotID na formulář. Limit požadavků na IP už je, BotID by navíc odlišil boty od lidí.
- **Evaluace agenta:** sada testovacích zpráv (cena, sleva, prompt injection, off-topic) a automatická kontrola, že `needsOwner` padá správně.
- **Mini admin:** přehled konverzací a leadů na webu, ne jen v Telegramu.
- **Reálný GEO audit jako lead magnet:** formulář s URL, který na pozadí položí pár dotazů AI s vyhledáváním a ukáže, jestli firmu zmíní.

---

## Lokální spuštění

```bash
npm install
vercel link && vercel env pull .env.local   # DATABASE_URL z Neonu
# doplň do .env.local:
#   GOOGLE_GENERATIVE_AI_API_KEY, GEMINI_MODEL (volitelné)
#   TELEGRAM_BOT_TOKEN, TELEGRAM_CHAT_ID, TELEGRAM_WEBHOOK_SECRET
npm run db:migrate          # vytvoří tabulky
npm run tg chats            # vypíše ID skupin, kam bot vidí
npm run dev
npm run tg webhook https://<nasazená-url>   # po nasazení
```

### Struktura

```
app/
  page.tsx                 landing page
  api/contact/route.ts     formulář → nová konverzace
  api/chat/[id]/route.ts   GET polling, POST další zpráva
  api/telegram/route.ts    webhook z Telegramu
components/                AiDemo, GeoScrolly, StepsFly, CountUp, CursorFx, ChatCta,
                           ContactChat, ClientLogos, Reveal
lib/
  agent.ts                 prompt + volání Gemini (strukturovaný výstup)
  flow.ts                  orchestrace návštěvník ↔ agent ↔ majitel
  db.ts                    Postgres dotazy
  telegram.ts              Telegram Bot API
  knowledge.ts             balíčky, ceny, fakta (sdílí web i agent)
db/schema.sql              schéma databáze
scripts/                   migrace, nastavení Telegramu
```
