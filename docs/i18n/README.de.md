# [SEO Directory Submit](https://github.com/xwzhong/seo-directory-submit)

<p align="center">
  <a href="../../README.md">🇺🇸&nbsp;English</a> | <a href="../../README.zh-CN.md">🇨🇳&nbsp;简体中文</a> | <a href="README.zh-Hant.md">🇭🇰&nbsp;繁體中文</a> | <a href="README.ja.md">🇯🇵&nbsp;日本語</a> | <a href="README.es.md">🇪🇸&nbsp;Español</a> | <strong>🇩🇪&nbsp;Deutsch</strong><br>
  <a href="README.fr.md">🇫🇷&nbsp;Français</a> | <a href="README.pt.md">🇧🇷&nbsp;Português</a> | <a href="README.ru.md">🇷🇺&nbsp;Русский</a> | <a href="README.it.md">🇮🇹&nbsp;Italiano</a> | <a href="README.nl.md">🇳🇱&nbsp;Nederlands</a> | <a href="README.pl.md">🇵🇱&nbsp;Polski</a>
</p>

<p align="center">
  <a href="../../skills/seo-directory-submit/references/directories.md"><img src="https://img.shields.io/badge/directories-61-087F71" alt="Verzeichnisse"></a>
  <a href="../../CHANGELOG.md"><img src="https://img.shields.io/badge/v1.0.0-preview-4C6380" alt="Version"></a>
  <a href="https://github.com/xwzhong/seo-directory-submit/actions/workflows/ci.yml"><img src="https://github.com/xwzhong/seo-directory-submit/actions/workflows/ci.yml/badge.svg" alt="Tests"></a>
  <a href="../../LICENSE"><img src="https://img.shields.io/badge/license-MIT-475569" alt="Lizenz"></a>
</p>

**Mit einer Anfrage deine Website bei kostenlosen Verzeichnissen anmelden und veröffentlichte Einträge prüfen.**

Gib Codex, Claude Code oder Cursor deine Domain. Dein Agent sucht aus [61 Verzeichnissen](../../skills/seo-directory-submit/references/directories.md) passende Angebote heraus, füllt die Formulare anhand deiner öffentlichen Startseite aus und liefert dir überprüfbare Links.

Du brauchst weder Konten bei den Verzeichnissen noch eine E-Mail-Adresse oder API-Schlüssel. Du kannst jederzeit weitermachen, ohne selbst eine Tabelle zu führen.

## Schnellstart

Installiere den Skill mit der [Skills CLI](https://github.com/vercel-labs/skills). Du brauchst Node.js ab 22.20 und npm.

```sh
npx skills add xwzhong/seo-directory-submit -g
```

Ersetze `example.com` durch eine Domain, für die du werben darfst. Bitte dann deinen Agenten um Folgendes.

```text
Melde example.com bei kostenlosen Webverzeichnissen an.
```

**Erst die Auswahl prüfen?** Frage „Welche Verzeichnisse passen zu example.com? Nur Vorschau, nichts einreichen.“ Der Agent liest die Startseite, ohne Anmeldungen abzuschicken.

[Codex, Claude Code und Cursor](../../docs/guide.md#installation) · [ZIP für WorkBuddy](../../docs/guide.md#workbuddy) · [Weitere Agenten (englische Anleitung)](../../docs/guide.md#agent-support)

> **Vorabversion** · Die Installation in den Clients und echte Einreichungen müssen noch geprüft werden. Der Agent benötigt Shell- und Netzwerkzugriff, für Webformulare zusätzlich einen Browser.

## So sieht das Ergebnis aus

**Beispielbericht** · `example.com` · 8 ausgewählte Verzeichnisse · Fiktive Daten

| Ergebnis | Anzahl | Details |
|---|---:|---|
| Eingereicht | **5** | 2 Einträge veröffentlicht, 3 noch in Prüfung. |
| Ohne bestätigte Einreichung | **3** | 1 Eintrag bereits vorhanden, 1 Anmeldung erforderlich, 1 Zeitüberschreitung mit unklarem Versandstatus. |
| Bestätigte Einträge | **3** | 2 nach der Einreichung veröffentlicht, 1 bereits zuvor vorhanden. |

Öffne die Links im Bericht zur Kontrolle. Eine Eingangsbestätigung belegt die Übermittlung. Erst ein öffentlicher Eintrag zählt als Veröffentlichung. Bei unklarer Zustellung wird der Versuch gespeichert und nicht automatisch wiederholt.

## Weitere Anfragen

| Ziel | Beispiel |
|---|---|
| Klein anfangen | Reiche example.com nur bei TechTools Launchpad ein. |
| Fortsetzen | Fahre mit den übrigen passenden Verzeichnissen für example.com fort. |
| Fortschritt ansehen | Zeige mir den gespeicherten Bericht für example.com. |
| Einträge prüfen | Welche Verzeichnisse führen example.com? Zeige mir die Links. |
| Täglich prüfen | Prüfe die offenen Einreichungen für example.com täglich. |
| Pausieren | Pausiere die tägliche Prüfung für example.com. |
| Exportieren | Exportiere den Bericht für example.com als CSV. |

Die tägliche Prüfung ist optional. Sie prüft um **10 Uhr Ortszeit** fällige Einreichungen mit offenem oder unklarem Status. Sie verschickt keine neuen Anmeldungen. [Zeitplan und CLI (Englisch)](../../docs/guide.md#daily-checks)

## Welche Verzeichnisse passen zu meiner Website?

Der Agent wählt nach Sprache, Thema und Funktionen aus. Klicke auf einen Namen, um die Regeln zur Anmeldung und Überprüfung zu lesen.

| Website | Mögliche Verzeichnisse |
|---|---|
| Kostenloses Webtool | [PromoteIndex](../../skills/seo-directory-submit/references/directories.md#promoteindex), [The Free Tools Directory](../../skills/seo-directory-submit/references/directories.md#the-free-tools-directory), [Gratistack](../../skills/seo-directory-submit/references/directories.md#gratistack) |
| KI-Produkt | [CHAAAM](../../skills/seo-directory-submit/references/directories.md#chaaam), [RecoPilotAI](../../skills/seo-directory-submit/references/directories.md#recopilotai), [AI Tools Free Today](../../skills/seo-directory-submit/references/directories.md#ai-tools-free-today) |
| Öffentlicher MCP-Server | [MCPALL](../../skills/seo-directory-submit/references/directories.md#mcpall), [MCPVault](../../skills/seo-directory-submit/references/directories.md#mcpvault), [mcp.tc](../../skills/seo-directory-submit/references/directories.md#mcptc) |
| Chinesischsprachige Website | [中文导航](../../skills/seo-directory-submit/references/directories.md#中文导航), [35 导航](../../skills/seo-directory-submit/references/directories.md#35-导航), [星云导航](../../skills/seo-directory-submit/references/directories.md#星云导航) |
| Webdesign | [Navbar Gallery](../../skills/seo-directory-submit/references/directories.md#navbar-gallery), [Footer](../../skills/seo-directory-submit/references/directories.md#footer), [HOVERSTAT.ES](../../skills/seo-directory-submit/references/directories.md#hoverstates) |

[Alle 61 Verzeichnisse](../../skills/seo-directory-submit/references/directories.md) · [Auswahlkriterien (Englisch)](../../docs/guide.md#directory-selection)

Der Katalog enthält **3 APIs**, **18 Playwright-Formulare** und **40 Formulare für den Browser des Agenten**. Die verfügbaren Optionen hängen von deiner Website, den aktuellen Regeln und den Werkzeugen deines Agenten ab.

## Datenschutz und Grenzen

- **Nur kostenlose Wege.** Verzeichnisse mit Zahlungspflicht, Registrierung, Kontaktpflicht, obligatorischem Rücklink oder manueller Verifizierung werden übersprungen. Verwende nur Material, das du teilen darfst.
- **Lokaler Verlauf.** Bestätigungen und Belege liegen in `~/.seo-directory-submit/`. Abfragen können deine Domain offenlegen. Jede Einreichung geht direkt an das ausgewählte Verzeichnis.
- **Auf demselben Gerät fortsetzen.** Der Agent prüft Verlauf und öffentliche Einträge, um Duplikate zu vermeiden. Bewahre den Verlauf beim Gerätewechsel auf. [Fortschrittsanzeige (Englisch)](../../docs/guide.md#tracking)
- **Verzeichniseintrag, Suchmaschinenindexierung und Ranking sind getrennte Ergebnisse.** Eine Aufnahme oder eine bessere Platzierung ist nicht garantiert. Beachte die [Spamrichtlinien von Google](https://developers.google.com/search/docs/essentials/spam-policies).

## Mitwirken

[Kostenloses Verzeichnis vorschlagen](https://github.com/xwzhong/seo-directory-submit/issues/new?template=directory.md) · [Problem melden](https://github.com/xwzhong/seo-directory-submit/issues/new?template=bug.md) · [Leitfaden für Mitwirkende](../../CONTRIBUTING.md) · [Sicherheit](../../SECURITY.md)

## Lizenz

[MIT](../../LICENSE)

## Unterstützer

[sitesontop.com](https://sitesontop.com)
