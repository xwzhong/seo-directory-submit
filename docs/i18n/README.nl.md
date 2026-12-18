# [SEO Directory Submit](https://github.com/xwzhong/seo-directory-submit)

<p align="center">
  <a href="../../README.md">🇺🇸&nbsp;English</a> | <a href="../../README.zh-CN.md">🇨🇳&nbsp;简体中文</a> | <a href="README.zh-Hant.md">🇭🇰&nbsp;繁體中文</a> | <a href="README.ja.md">🇯🇵&nbsp;日本語</a> | <a href="README.es.md">🇪🇸&nbsp;Español</a> | <a href="README.de.md">🇩🇪&nbsp;Deutsch</a><br>
  <a href="README.fr.md">🇫🇷&nbsp;Français</a> | <a href="README.pt.md">🇧🇷&nbsp;Português</a> | <a href="README.ru.md">🇷🇺&nbsp;Русский</a> | <a href="README.it.md">🇮🇹&nbsp;Italiano</a> | <strong>🇳🇱&nbsp;Nederlands</strong> | <a href="README.pl.md">🇵🇱&nbsp;Polski</a>
</p>

<p align="center">
  <a href="../../skills/seo-directory-submit/references/directories.md"><img src="https://img.shields.io/badge/directories-62-087F71" alt="Webgidsen"></a>
  <a href="../../CHANGELOG.md"><img src="https://img.shields.io/badge/v1.0.0-preview-4C6380" alt="Versie"></a>
  <a href="https://github.com/xwzhong/seo-directory-submit/actions/workflows/ci.yml"><img src="https://github.com/xwzhong/seo-directory-submit/actions/workflows/ci.yml/badge.svg" alt="Tests"></a>
  <a href="../../LICENSE"><img src="https://img.shields.io/badge/license-MIT-475569" alt="Licentie"></a>
</p>

**Meld je site met één opdracht aan bij gratis webgidsen en bekijk welke vermeldingen online staan.**

Geef Codex, Claude Code of Cursor je domeinnaam. De agent kiest geschikte webgidsen uit [62 opties](../../skills/seo-directory-submit/references/directories.md), vult formulieren in met informatie van je openbare homepage en geeft je links om de vermeldingen te controleren.

Je hebt geen accounts bij webgidsen, e-mailadres of API-sleutels nodig. Je kunt later verdergaan zonder zelf een spreadsheet bij te houden.

## Snel aan de slag

Installeer de skill met de [Skills CLI](https://github.com/vercel-labs/skills). Je hebt Node.js 22.20 of hoger en npm nodig.

```sh
npx skills add xwzhong/seo-directory-submit -g
```

Vervang `example.com` door een domein dat je mag promoten en geef de agent de volgende opdracht.

```text
Meld example.com aan bij gratis webgidsen.
```

**Liever eerst de opties bekijken?** Vraag “Welke webgidsen passen bij example.com? Geef alleen een voorvertoning.” De agent leest je homepage zonder aanmeldingen te versturen.

[Codex, Claude Code en Cursor](../../docs/guide.md#installation) · [ZIP voor WorkBuddy](../../docs/guide.md#workbuddy) · [Andere agents (Engelse handleiding)](../../docs/guide.md#agent-support)

> **Voorlopige versie** · De installatie in de clients en echte aanmeldingen moeten nog worden getest. De agent heeft toegang tot de terminal en het netwerk nodig. Voor webformulieren is ook een browser nodig.

## Wat krijg je terug?

**Voorbeeldrapport** · `example.com` · 8 geselecteerde webgidsen · Fictieve gegevens

| Resultaat | Aantal | Toelichting |
|---|---:|---|
| Aanmeldingen verstuurd | **5** | 2 vermeldingen staan online en 3 worden beoordeeld. |
| Geen bevestigde aanmelding | **3** | 1 vermelding bestond al, 1 webgids vereiste een login en bij 1 aanvraag verliep de wachttijd zonder bevestiging. |
| Bevestigde vermeldingen | **3** | 2 gepubliceerd na aanmelding en 1 bestaande vermelding. |

Open de links in het rapport om zelf te controleren. Een ontvangstbevestiging bevestigt de aanmelding. Alleen een openbare vermelding telt als gepubliceerd. Bij twijfel over de verzending bewaart de agent de poging zonder deze automatisch te herhalen.

## Wat kun je nog meer vragen?

| Doel | Opdracht |
|---|---|
| Klein beginnen | Meld example.com alleen aan bij TechTools Launchpad. |
| Doorgaan | Meld example.com ook aan bij de overige geschikte webgidsen. |
| Voortgang bekijken | Toon het opgeslagen rapport voor example.com. |
| Vermeldingen controleren | Welke webgidsen vermelden example.com al? Laat de links zien. |
| Dagelijks controleren | Controleer de openstaande aanmeldingen voor example.com elke dag. |
| Pauzeren | Pauzeer de dagelijkse controle voor example.com. |
| Delen | Exporteer het rapport van example.com als CSV. |

De dagelijkse controle staat standaard uit. Na inschakeling controleert de agent om **10 uur lokale tijd** openstaande en onzekere aanvragen die aan de beurt zijn. Er worden geen nieuwe aanmeldingen verstuurd. [Planning en opdrachten (Engels)](../../docs/guide.md#daily-checks)

## Waar kan mijn site worden vermeld?

De agent selecteert op taal, onderwerp en functies. Klik op de naam van een webgids voor de aanmeldingsregels en controlemethode.

| Type website | Mogelijke webgidsen |
|---|---|
| Gratis webtool | [PromoteIndex](../../skills/seo-directory-submit/references/directories.md#promoteindex), [The Free Tools Directory](../../skills/seo-directory-submit/references/directories.md#the-free-tools-directory), [Gratistack](../../skills/seo-directory-submit/references/directories.md#gratistack) |
| AI-product | [CHAAAM](../../skills/seo-directory-submit/references/directories.md#chaaam), [RecoPilotAI](../../skills/seo-directory-submit/references/directories.md#recopilotai), [AI Tools Free Today](../../skills/seo-directory-submit/references/directories.md#ai-tools-free-today) |
| Openbare MCP-server | [MCPALL](../../skills/seo-directory-submit/references/directories.md#mcpall), [MCPVault](../../skills/seo-directory-submit/references/directories.md#mcpvault), [mcp.tc](../../skills/seo-directory-submit/references/directories.md#mcptc) |
| Chineestalige website | [中文导航](../../skills/seo-directory-submit/references/directories.md#中文导航), [35 导航](../../skills/seo-directory-submit/references/directories.md#35-导航), [星云导航](../../skills/seo-directory-submit/references/directories.md#星云导航) |
| Webdesign | [Navbar Gallery](../../skills/seo-directory-submit/references/directories.md#navbar-gallery), [Footer](../../skills/seo-directory-submit/references/directories.md#footer), [HOVERSTAT.ES](../../skills/seo-directory-submit/references/directories.md#hoverstates) |

[Bekijk alle 62 webgidsen](../../skills/seo-directory-submit/references/directories.md) · [Selectiecriteria (Engels)](../../docs/guide.md#directory-selection)

De catalogus bevat **4 API’s**, **18 formulieren voor Playwright** en **40 formulieren voor de browser van de agent**. De mogelijkheden hangen af van je website, de actuele regels en de hulpmiddelen van je agent.

## Privacy en beperkingen

- **Alleen gratis opties.** De agent slaat webgidsen over die betaling, registratie, contactgegevens, een teruglink of menselijke verificatie eisen. Gebruik alleen materiaal dat je mag delen.
- **Lokale geschiedenis.** Ontvangstbewijzen en bewijzen van publicatie staan in `~/.seo-directory-submit/`. Bij controles kan de webgids je domeinnaam zien. Elke aanmelding gaat rechtstreeks naar de gekozen webgids.
- **Verder op hetzelfde apparaat.** De agent vergelijkt opgeslagen pogingen met openbare vermeldingen om dubbele aanmeldingen te voorkomen. Bewaar de geschiedenis als je van apparaat wisselt. [Voortgang bijhouden (Engels)](../../docs/guide.md#tracking)
- **Vermelding, indexering en zoekpositie zijn afzonderlijke resultaten.** Publicatie of een hogere positie is niet gegarandeerd. Houd je aan het [spambeleid van Google](https://developers.google.com/search/docs/essentials/spam-policies).

## Bijdragen

[Gratis webgids voorstellen](https://github.com/xwzhong/seo-directory-submit/issues/new?template=directory.md) · [Probleem melden](https://github.com/xwzhong/seo-directory-submit/issues/new?template=bug.md) · [Handleiding voor bijdragers](../../CONTRIBUTING.md) · [Beveiliging](../../SECURITY.md)

## Licentie

[MIT](../../LICENSE)

## Ondersteuners

[sitesontop.com](https://sitesontop.com)
