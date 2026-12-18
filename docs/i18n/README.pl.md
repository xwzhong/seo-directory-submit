# [SEO Directory Submit](https://github.com/xwzhong/seo-directory-submit)

<p align="center">
  <a href="../../README.md">🇺🇸&nbsp;English</a> | <a href="../../README.zh-CN.md">🇨🇳&nbsp;简体中文</a> | <a href="README.zh-Hant.md">🇭🇰&nbsp;繁體中文</a> | <a href="README.ja.md">🇯🇵&nbsp;日本語</a> | <a href="README.es.md">🇪🇸&nbsp;Español</a> | <a href="README.de.md">🇩🇪&nbsp;Deutsch</a><br>
  <a href="README.fr.md">🇫🇷&nbsp;Français</a> | <a href="README.pt.md">🇧🇷&nbsp;Português</a> | <a href="README.ru.md">🇷🇺&nbsp;Русский</a> | <a href="README.it.md">🇮🇹&nbsp;Italiano</a> | <a href="README.nl.md">🇳🇱&nbsp;Nederlands</a> | <strong>🇵🇱&nbsp;Polski</strong>
</p>

<p align="center">
  <a href="../../skills/seo-directory-submit/references/directories.md"><img src="https://img.shields.io/badge/directories-62-087F71" alt="Katalogi"></a>
  <a href="../../CHANGELOG.md"><img src="https://img.shields.io/badge/v1.0.0-preview-4C6380" alt="Wersja"></a>
  <a href="https://github.com/xwzhong/seo-directory-submit/actions/workflows/ci.yml"><img src="https://github.com/xwzhong/seo-directory-submit/actions/workflows/ci.yml/badge.svg" alt="Testy"></a>
  <a href="../../LICENSE"><img src="https://img.shields.io/badge/license-MIT-475569" alt="Licencja"></a>
</p>

**Jednym poleceniem zgłoś stronę do bezpłatnych katalogów i sprawdź, które wpisy zostały opublikowane.**

Podaj domenę w Codex, Claude Code lub Cursor. Agent wybierze odpowiednie pozycje spośród [62 katalogów](../../skills/seo-directory-submit/references/directories.md), wypełni formularze na podstawie publicznej strony głównej i zwróci linki do opublikowanych wpisów.

Nie potrzebujesz kont w katalogach, adresu e-mail ani kluczy API. Możesz wznowić pracę bez prowadzenia własnego arkusza.

## Szybki start

Zainstaluj umiejętność za pomocą [Skills CLI](https://github.com/vercel-labs/skills). Potrzebujesz Node.js w wersji 22.20 lub nowszej oraz npm.

```sh
npx skills add xwzhong/seo-directory-submit -g
```

Zastąp `example.com` domeną, którą masz prawo promować, i wydaj agentowi polecenie.

```text
Zgłoś example.com do bezpłatnych katalogów stron.
```

**Wolisz najpierw sprawdzić możliwości?** Poproś „Pokaż katalogi pasujące do example.com bez wysyłania zgłoszeń”. Agent odczyta stronę główną i wyświetli propozycje.

[Codex, Claude Code i Cursor](../../docs/guide.md#installation) · [ZIP dla WorkBuddy](../../docs/guide.md#workbuddy) · [Inni agenci (przewodnik po angielsku)](../../docs/guide.md#agent-support)

> **Wersja wstępna** · Instalacja w aplikacjach i rzeczywiste zgłoszenia wymagają jeszcze weryfikacji. Agent potrzebuje dostępu do terminala i sieci, a formularze internetowe także do przeglądarki.

## Jak wygląda wynik?

**Przykładowy raport** · `example.com` · 8 wybranych katalogów · Dane poglądowe

| Wynik | Liczba | Szczegóły |
|---|---:|---|
| Potwierdzone zgłoszenia | **5** | 2 wpisy opublikowano, 3 czekają na ocenę. |
| Brak potwierdzonego zgłoszenia | **3** | 1 wpis już istniał, 1 katalog wymagał logowania, a w 1 przypadku upłynął limit czasu bez potwierdzenia. |
| Zweryfikowane wpisy | **3** | 2 opublikowane po zgłoszeniu i 1 wcześniejszy. |

Otwórz publiczne linki w raporcie, aby sprawdzić wpisy. Potwierdzenie odbioru oznacza przyjęcie zgłoszenia. Do opublikowanych wpisów liczą się tylko publiczne strony. Gdy wynik wysyłki jest niepewny, agent zapisuje próbę i nie ponawia jej automatycznie.

## Inne przydatne polecenia

| Cel | Polecenie |
|---|---|
| Jeden katalog na początek | Zgłoś example.com tylko do TechTools Launchpad. |
| Wznowienie pracy | Kontynuuj zgłaszanie example.com do pozostałych pasujących katalogów. |
| Sprawdzenie postępów | Pokaż zapisany raport dla example.com. |
| Weryfikacja publikacji | Które katalogi zawierają już example.com? Pokaż linki. |
| Codzienna kontrola | Codziennie sprawdzaj oczekujące zgłoszenia dla example.com. |
| Wstrzymanie kontroli | Wstrzymaj codzienne sprawdzanie example.com. |
| Udostępnianie | Wyeksportuj raport dla example.com do pliku CSV. |

Codzienna kontrola jest opcjonalna. O **10 rano czasu lokalnego** agent sprawdza oczekujące lub niepewne zgłoszenia, których termin kontroli nadszedł. Nie wysyła ich ponownie. [Harmonogram i polecenia (po angielsku)](../../docs/guide.md#daily-checks)

## Gdzie może pojawić się moja strona?

Agent uwzględnia język, temat i funkcje strony. Kliknij nazwę katalogu, aby poznać zasady zgłaszania i weryfikacji.

| Rodzaj strony | Przykładowe katalogi |
|---|---|
| Bezpłatne narzędzie internetowe | [PromoteIndex](../../skills/seo-directory-submit/references/directories.md#promoteindex), [The Free Tools Directory](../../skills/seo-directory-submit/references/directories.md#the-free-tools-directory), [Gratistack](../../skills/seo-directory-submit/references/directories.md#gratistack) |
| Produkt AI | [CHAAAM](../../skills/seo-directory-submit/references/directories.md#chaaam), [RecoPilotAI](../../skills/seo-directory-submit/references/directories.md#recopilotai), [AI Tools Free Today](../../skills/seo-directory-submit/references/directories.md#ai-tools-free-today) |
| Publiczny serwer MCP | [MCPALL](../../skills/seo-directory-submit/references/directories.md#mcpall), [MCPVault](../../skills/seo-directory-submit/references/directories.md#mcpvault), [mcp.tc](../../skills/seo-directory-submit/references/directories.md#mcptc) |
| Strona w języku chińskim | [中文导航](../../skills/seo-directory-submit/references/directories.md#中文导航), [35 导航](../../skills/seo-directory-submit/references/directories.md#35-导航), [星云导航](../../skills/seo-directory-submit/references/directories.md#星云导航) |
| Projekty stron | [Navbar Gallery](../../skills/seo-directory-submit/references/directories.md#navbar-gallery), [Footer](../../skills/seo-directory-submit/references/directories.md#footer), [HOVERSTAT.ES](../../skills/seo-directory-submit/references/directories.md#hoverstates) |

[Zobacz wszystkie 62 katalogów](../../skills/seo-directory-submit/references/directories.md) · [Kryteria wyboru (po angielsku)](../../docs/guide.md#directory-selection)

Na liście są **4 interfejsy API**, **18 formularzy obsługiwanych przez Playwright** oraz **40 formularzy obsługiwanych przez przeglądarkę agenta**. Dostępność zależy od strony, bieżących zasad i narzędzi agenta.

## Prywatność i ograniczenia

- **Tylko bezpłatne opcje.** Agent pomija katalogi wymagające opłaty, rejestracji, danych kontaktowych, linku zwrotnego lub weryfikacji przez człowieka. Używaj wyłącznie materiałów, które masz prawo udostępniać.
- **Lokalna historia.** Potwierdzenia i dowody publikacji są zapisywane w `~/.seo-directory-submit/`. Zapytania mogą ujawnić domenę. Zgłoszenia trafiają bezpośrednio do wybranych katalogów.
- **Wznowienie na tym samym urządzeniu.** Agent porównuje historię z publicznymi wpisami, aby uniknąć duplikatów. Zachowaj historię przy zmianie urządzenia. [Śledzenie postępów (po angielsku)](../../docs/guide.md#tracking)
- **Wpis w katalogu, indeksacja i pozycja w wyszukiwarce to odrębne wyniki.** Publikacja ani poprawa pozycji nie są gwarantowane. Przestrzegaj [zasad Google dotyczących spamu](https://developers.google.com/search/docs/essentials/spam-policies).

## Współtworzenie

[Zaproponuj bezpłatny katalog](https://github.com/xwzhong/seo-directory-submit/issues/new?template=directory.md) · [Zgłoś problem](https://github.com/xwzhong/seo-directory-submit/issues/new?template=bug.md) · [Poradnik dla współtwórców](../../CONTRIBUTING.md) · [Bezpieczeństwo](../../SECURITY.md)

## Licencja

[MIT](../../LICENSE)

## Wspierający

[sitesontop.com](https://sitesontop.com)
