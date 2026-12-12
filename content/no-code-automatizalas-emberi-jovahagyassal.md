---
title: "No-code automatizálás emberi jóváhagyással: mi a jobb?"
description: "Mi a jobb a no-code automatizálás helyett, ha minden lépést ember hagy jóvá? Jóváhagyó eszközök, AI-ügynök, saját app vagy munkasor."
lang: hu
slug: no-code-automatizalas-emberi-jovahagyassal
date: 2026-12-12T19:00:00+01:00
updated: 2026-12-12T19:00:00+01:00
tags: [no-code automatizálás, emberi jóváhagyás, human in the loop, jóváhagyási folyamat, ai automatizálás, zapier alternatíva]
service: /hu/ai-tanacsadas-fejlesztes
service_label: AI tanácsadás, automatizálás és fejlesztés cégeknek
cover: /assets/images/og/writing/no-code-automation-human-approval.jpg
cover_alt: "Kis sötétzöld papírkockák sora fut el négy hajtogatott papírkapu alatt halvány levendula háttér előtt, a harmadik kapu olívzöld, ami a no-code automatizálás lépésenkénti emberi jóváhagyását jelképezi."
pair: [en/no-code-automation-human-approval, de/no-code-automatisierung-mit-freigabe]
---
Ha minden lépést egy embernek kell jóváhagynia, a no-code automatizálás eszközei, például a Zapier és a Make, ritkán jelentenek jó alapot. Arra készültek, hogy a folyamat felügyelet nélkül fusson végig, és minden jóváhagyás egy újabb megállás ebben a futásban. Négy megoldás illik jobban: egy platform, amelyben a jóváhagyás az alapfunkció, egy AI-ügynök, amelynek kockázatos lépései emberi ellenőrzésre várnak, egy kis saját alkalmazás, amelyben a jóváhagyó képernyő maga a termék, vagy egy munkasor, ahol az ember dönt, a szoftver pedig csak a gépelést veszi le a válláról.

## Röviden

- **Egy-két jóváhagyás egy amúgy automatikus folyamatban:** maradj a no-code eszköznél, és használd a saját jóváhagyó lépését.
- **Rögzített jóváhagyási lánc egy Microsoft 365-öt használó cégnél:** a Power Automate jóváhagyásai, amelyekre Outlookból vagy Teamsből lehet válaszolni.
- **Az AI javasol, az ember dönt:** olyan AI-ügynök, amely a kiválasztott műveletek előtt megáll, és ellenőrzésre vár (n8n, LangGraph).
- **Naponta sok jóváhagyás, a jóváhagyók javítanak is, és vissza kell tudni keresni, ki mit döntött:** egy kis saját alkalmazás a jóváhagyó képernyő köré építve.
- **A döntés maga a munka nagy része:** ne automatizáld a folyamatot, adj a kollégának egy munkasort és lépésenként egy gombot.

## Miért nehézkes a no-code automatizálás, ha minden lépést jóvá kell hagyni?

A no-code automatizálás egy indítóeseményre és egy önállóan lefutó műveletláncra épül. A jóváhagyás ezt a láncot megállítja, és emberre vár, akár napokig. Az eszközök ma már kezelik ezt, de korlátokkal:

- **A Zapiernek** van egy Human in the Loop alkalmazása, amely addig megállítja a Zapet, amíg a Zapier-fiókod egy másik tagja jóvá nem hagyja, vagy ki nem egészíti az adatot. Ez prémium alkalmazás, és a jóváhagyó a Zapierben nyitja meg a kérést ([Zapier súgó](https://help.zapier.com/hc/en-us/articles/38733184458765)).
- **A Make** saját Human in the Loop alkalmazása az Enterprise csomaghoz tartozik, és zárt bétában, meghívott ügyfeleknek érhető el ([Make](https://apps.make.com/human-in-the-loop-enterprise)). Mindenki más külső jóváhagyó alkalmazást köt be, vagy két szcenárióra bontja a folyamatot: az egyik kiküldi a kérést, a másik a válasz után folytatja.

Egy jóváhagyásnál ez működik. Ha minden lépésnél kell, a folyamatból megállások sora lesz, és pont az hiányzik, ami a legfontosabb: mit lát a jóváhagyó, hogyan javít ki egy tervezetet ahelyett, hogy csak elfogadná vagy elutasítaná, és hol marad nyoma annak, ki mit döntött.

## Melyik megoldás melyik helyzetre való?

: A no-code automatizálás alternatívái, ha minden lépést ember hagy jóvá
| Megoldás | Mikor illik | Mire figyelj |
|---|---|---|
| Jóváhagyó lépés a mostani eszközben | egy-két jóváhagyás, egyszerű igen vagy nem | a jóváhagyónak fiók kell, és a tervezetet nehézkes javítani |
| Jóváhagyásra épülő platform (Power Automate) | rögzített lánc, a cég már Microsoft 365-öt használ | igen vagy nem döntésekre készült, AI-tervezetek javítására kevésbé |
| AI-ügynök ellenőrzéssel a kiválasztott műveleteken (n8n, LangGraph) | az AI javasol műveletet, például e-mail küldését vagy egy rekord módosítását | valakinek el kell döntenie, melyik művelet kér ellenőrzést, és a jóváhagyónak itt is kell a háttér |
| Kis saját alkalmazás | napi sok jóváhagyás, javítás, szabályozott adat, visszakereshetőség | fejlesztés és felelős kell hozzá, és csak egy bizonyos mennyiség felett éri meg |
| Munkasor automatizálás nélkül | az emberi mérlegelés a munka nagy része | a döntés ideje nem csökken, csak a gépelésé |

**Jóváhagyásra épülő platform.** A Power Automate-ben a jóváhagyás beépített művelet: a folyamat elindít egy jóváhagyást, megvárja a választ, a jóváhagyók pedig Outlookból, Teams-kártyáról vagy a Power Automate műveletközpontjából válaszolnak ([Microsoft Learn](https://learn.microsoft.com/en-us/power-automate/get-started-approvals)). Egy beszerzési igényhez vagy dokumentum jóváhagyásához sokszor ennyi elég.

**AI-ügynök ellenőrzéssel.** Ha a lépések nem rögzítettek, és egy AI-modell dönti el, mi következik, az ellenőrzés a műveletekre kerüljön, ne a teljes folyamatra. Az n8n-ben egy AI-ügynök kiválasztott eszközei elé emberi ellenőrző lépést lehet tenni, így a folyamat megáll, és Slacken, e-mailben vagy chaten rákérdez, mielőtt az eszköz lefut ([n8n dokumentáció](https://docs.n8n.io/advanced-ai/human-in-the-loop-tools/)). Kódban a LangGraph ugyanezt egy megszakítással (interrupt) oldja meg, amely elmenti az állapotot, és vár, amíg egy ember folytatja ([LangChain dokumentáció](https://docs.langchain.com/oss/python/langgraph/interrupts)).

**Kis saját alkalmazás.** Ha a jóváhagyók naponta tucatnyi tételt néznek át, javítják a szöveget, és később meg kell tudni mutatni, ki mit hagyott jóvá és mi alapján, akkor a jóváhagyó képernyő maga a termék. Ilyenkor egy kis webes alkalmazás saját képernyővel, saját naplóval és mögötte az AI-jal kevesebbe kerül, mint egy felügyelet nélküli futásra tervezett eszközzel küzdeni.

**Munkasor.** Néha az az őszinte válasz, hogy a döntés maga a munka. Egy jegykezelő vagy feladatkezelő eszköz státuszokkal, és egy gomb, amely minden lépést előkészít, a kolléga kezében hagyja a döntést, és közben a másolgatás nagy részét megspórolja.

## Mit lásson a jóváhagyó a képernyőn?

Bármelyik eszközt választod, a jóváhagyás csak akkor ér valamit, ha a kolléga másodpercek alatt és magabiztosan dönt. Az általam épített termékekben az a képernyő működik, amely megmutatja:

1. **A bemenetet:** az e-mailt, dokumentumot vagy kérést, amelyből a lépés kiindul.
2. **A javasolt eredményt:** a választervezetet, a kitöltött rekordot, a végrehajtandó műveletet.
3. **Az indoklást:** a forrásszöveget vagy szabályt, amelyből a javaslat született.
4. **Mi történik jóváhagyás után:** mi megy ki, mi változik vagy mi könyvelődik, és kinek.
5. **Három választást, nem kettőt:** jóváhagyás, javítás utáni jóváhagyás, elutasítás indoklással.
6. **Naplót:** ki döntött, mikor, és mit változtatott.

Ha a mostani eszközöd a 3., 4., 5. és 6. pontot nem tudja megmutatni, a jóváhagyás csak formaság. A mögötte álló mintákról itt írtam: [Human in the loop: hét minta szabályozott AI-termékhez](/hu/irasok/human-in-the-loop-emberi-felugyelet).

## Mikor éri meg saját megoldás a no-code eszköz helyett?

Akkor érdemes fejlesztésben gondolkodni, ha legalább kettő igaz az alábbiakból:

- naponta több tucat jóváhagyás van, így a döntésenkénti másodpercek összeadódnak
- a jóváhagyók rendszeresen javítják a tartalmat, nem csak elfogadják
- később bizonyítani kell egy auditornak vagy hatóságnak, ki mit hagyott jóvá
- az adat nem hagyhatja el a saját rendszereidet, vagy nem mehet át egy külső automatizáló szolgáltatáson
- az AI-rendszer az EU AI Act szerint magas kockázatú, és a 14. cikk előírja, hogy emberek felügyelhessék, megérthessék a kimenetét és felülbírálhassák ([AI Act Service Desk](https://ai-act-service-desk.ec.europa.eu/en/ai-act/article-14))

Ez egy termékcsapat olvasata, nem jogi tanács. Ha egyik sem igaz, maradj a no-code eszköznél, és tedd bele a jóváhagyó lépést.

## Hol jövök én a képbe?

Barna Norbert vagyok, termékvezető, egyéni vállalkozóként emberi jóváhagyással működő AI-funkciókat tervezek és építek. A fenti táblázatból a saját alkalmazás és az AI-ügynök sorába illek: egy folyamat, ahol a jóváhagyó képernyő, a javítás és a napló dönti el, hogy a csapat megbízik-e az automatizálásban. Egy-két jóváhagyáshoz egy Zapierben vagy Power Automate-ben futó folyamatban nincs rám szükség, elég az eszköz saját lépése. A módszer az [AI tanácsadás és fejlesztés](/hu/ai-tanacsadas-fejlesztes) oldalon van, a folyamatodat pedig a [kapcsolat](/hu/kapcsolat) oldalon írhatod le.

## Források

- [Use Human in the Loop to pause Zap workflows pending human review](https://help.zapier.com/hc/en-us/articles/38733184458765), Zapier súgó, megtekintve: 2026. december 12.
- [Human in the Loop alkalmazás](https://apps.make.com/human-in-the-loop-enterprise), Make, megtekintve: 2026. december 12.
- [Get started with approvals](https://learn.microsoft.com/en-us/power-automate/get-started-approvals), Microsoft Learn, megtekintve: 2026. december 12.
- [Human-in-the-loop for AI tool calls](https://docs.n8n.io/advanced-ai/human-in-the-loop-tools/), n8n dokumentáció, megtekintve: 2026. december 12.
- [Interrupts](https://docs.langchain.com/oss/python/langgraph/interrupts), LangGraph dokumentáció, megtekintve: 2026. december 12.
- [AI Act Service Desk: 14. cikk, emberi felügyelet](https://ai-act-service-desk.ec.europa.eu/en/ai-act/article-14), megtekintve: 2026. december 12.

## Gyakori kérdések

### Meg tudja oldani a Zapier vagy a Make, hogy minden lépést jóvá kelljen hagyni?

Technikailag igen, a Zapier Human in the Loop alkalmazásával vagy a Make-ben két szcenárióra bontva. A gyakorlatban egy olyan folyamat, ahol minden lépésnél jóváhagyás van, megállások sorává válik, a jóváhagyó kevés hátteret kap, és nem tudja javítani a tervezetet. Egy-két jóváhagyás felett nézd meg a fenti alternatívákat.

### Mi a legjobb Zapier-alternatíva, ha minden műveletet valakinek jóvá kell hagynia?

Rögzített jóváhagyási lánchoz Microsoft-környezetben a Power Automate jóváhagyásai. Ha az AI javasol műveleteket, egy AI-ügynök, amely a kockázatos eszközök előtt ellenőrzést kér, például az n8n-ben. Sok jóváhagyáshoz, javított tervezetekhez és visszakereshetőséghez egy kis saját alkalmazás.

### Elég egy emberi jóváhagyó lépés az EU AI Acthez?

Önmagában nem. Magas kockázatú rendszereknél a 14. cikk azt kéri, hogy az ember megértse a kimenetet, észrevegye, ha hibás, és felülbírálhassa, vagyis a jóváhagyónak háttér és valódi választás kell, nem csak egy jóváhagyó gomb. A legtöbb belső automatizálás nem magas kockázatú, de a saját esetedet érdemes megnézni.

### Mennyi idő megépíteni egy saját jóváhagyó alkalmazást egy folyamatra?

Egy folyamatra, meglévő adatforrással, egy csapat által használható első változat jellemzően hetek, nem hónapok kérdése. Az idő a jóváhagyó képernyőre és a naplóra megy el, nem az AI-hívásra.
