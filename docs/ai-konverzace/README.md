# Konverzace s AI z vývoje

Celý projekt vznikl v jedné dlouhé konverzaci s **Claude Code** (desktopová aplikace, model Claude Opus) od 2. do 6. 12. 2026. Claude Code neumí sdílet konverzaci odkazem, proto je tady exportovaná jako JSON.

**Soubor:** [`claude-code-vyvoj.json`](claude-code-vyvoj.json)

## Co v exportu je

- `zpravy`: zprávy v pořadí, jak šly za sebou, každá s časem (`cas`) a rolí (`role`):
  - `uzivatel`: moje zadání a připomínky,
  - `claude`: odpovědi a vysvětlení,
  - `claude_nastroj`: co Claude spustil nebo upravil (příkaz, úprava souboru, prohlížeč),
  - `vysledek_nastroje`: zkrácený výstup nástroje,
  - `shrnuti_kontextu`: automatické shrnutí, když se konverzace přestala vejít do kontextu modelu.

## Co jsem upravil

- Klíče, tokeny, připojení k databázi a ID Telegram skupiny jsou nahrazené `[REDACTED_...]`.
- Výstupy nástrojů a dlouhé vstupy jsou zkrácené, snímky obrazovky vynechané.
- Vynechané je interní uvažování modelu a systémové připomínky aplikace.

Nejrychleji se v tom dá orientovat přes zprávy s rolí `uzivatel`: je jich 35 a ukazují, jak se zadání vyvíjelo.
