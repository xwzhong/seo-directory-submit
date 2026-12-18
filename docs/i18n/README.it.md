# [SEO Directory Submit](https://github.com/xwzhong/seo-directory-submit)

<p align="center">
  <a href="../../README.md">🇺🇸&nbsp;English</a> | <a href="../../README.zh-CN.md">🇨🇳&nbsp;简体中文</a> | <a href="README.zh-Hant.md">🇭🇰&nbsp;繁體中文</a> | <a href="README.ja.md">🇯🇵&nbsp;日本語</a> | <a href="README.es.md">🇪🇸&nbsp;Español</a> | <a href="README.de.md">🇩🇪&nbsp;Deutsch</a><br>
  <a href="README.fr.md">🇫🇷&nbsp;Français</a> | <a href="README.pt.md">🇧🇷&nbsp;Português</a> | <a href="README.ru.md">🇷🇺&nbsp;Русский</a> | <strong>🇮🇹&nbsp;Italiano</strong> | <a href="README.nl.md">🇳🇱&nbsp;Nederlands</a> | <a href="README.pl.md">🇵🇱&nbsp;Polski</a>
</p>

<p align="center">
  <a href="../../skills/seo-directory-submit/references/directories.md"><img src="https://img.shields.io/badge/directories-61-087F71" alt="Directory"></a>
  <a href="../../CHANGELOG.md"><img src="https://img.shields.io/badge/v1.0.0-preview-4C6380" alt="Versione"></a>
  <a href="https://github.com/xwzhong/seo-directory-submit/actions/workflows/ci.yml"><img src="https://github.com/xwzhong/seo-directory-submit/actions/workflows/ci.yml/badge.svg" alt="Test"></a>
  <a href="../../LICENSE"><img src="https://img.shields.io/badge/license-MIT-475569" alt="Licenza"></a>
</p>

**Proponi il tuo sito alle directory gratuite con una sola richiesta e verifica dove viene pubblicato.**

Indica il tuo dominio a Codex, Claude Code o Cursor. L’agente sceglie le opzioni più adatte tra [61 directory](../../skills/seo-directory-submit/references/directories.md), compila i moduli usando le informazioni della pagina iniziale pubblica e ti restituisce i link da verificare.

Non servono account sulle directory, indirizzi e-mail o chiavi API. Puoi riprendere il lavoro senza tenere un foglio di calcolo.

## Avvio rapido

Installa la skill con [Skills CLI](https://github.com/vercel-labs/skills) usando Node.js 22.20 o successivo e npm.

```sh
npx skills add xwzhong/seo-directory-submit -g
```

Sostituisci `example.com` con un dominio che hai il diritto di promuovere e chiedi all’agente di procedere.

```text
Proponi example.com alle directory web gratuite.
```

**Vuoi prima vedere le opzioni?** Chiedi «Mostrami le directory adatte a example.com senza inviare nulla». L’agente consulta la pagina iniziale senza inviare richieste.

[Codex, Claude Code e Cursor](../../docs/guide.md#installation) · [ZIP per WorkBuddy](../../docs/guide.md#workbuddy) · [Altri agenti (guida in inglese)](../../docs/guide.md#agent-support)

> **Versione di anteprima** · L’installazione nei client e gli invii reali sono ancora da verificare. L’agente deve poter eseguire comandi e accedere alla rete. Per i moduli web serve anche un browser.

## Cosa ricevi

**Esempio di rapporto** · `example.com` · 8 directory selezionate · Dati illustrativi

| Risultato | Numero | Dettagli |
|---|---:|---|
| Invii confermati | **5** | 2 schede pubblicate e 3 in fase di revisione. |
| Senza invio confermato | **3** | 1 scheda già presente, 1 accesso obbligatorio e 1 richiesta scaduta senza conferma. |
| Schede verificate | **3** | 2 pubblicate dopo l’invio e 1 preesistente. |

Apri i link pubblici nel rapporto per verificare le schede. La ricevuta conferma l’invio. Solo una scheda pubblica conferma la pubblicazione. Se l’esito è incerto, l’agente registra il tentativo senza ripetere l’invio automaticamente.

## Altre richieste utili

| Obiettivo | Richiesta |
|---|---|
| Iniziare con una directory | Proponi example.com solo a TechTools Launchpad. |
| Riprendere | Continua a proporre example.com alle altre directory adatte. |
| Vedere i progressi | Mostrami il rapporto salvato per example.com. |
| Verificare le pubblicazioni | Quali directory includono già example.com? Mostrami i link. |
| Controllare ogni giorno | Controlla ogni giorno le richieste in sospeso per example.com. |
| Sospendere | Sospendi i controlli giornalieri per example.com. |
| Condividere | Esporta il rapporto di example.com in CSV. |

Il controllo giornaliero è facoltativo. Alle **10 del mattino, ora locale**, l’agente verifica le richieste in sospeso o incerte per cui è previsto un controllo. Non ripete gli invii. [Pianificazione e comandi (in inglese)](../../docs/guide.md#daily-checks)

## Dove può apparire il mio sito?

L’agente considera lingua, argomento e funzionalità. Seleziona il nome di una directory per consultarne le regole di invio e verifica.

| Tipo di sito | Possibili directory |
|---|---|
| Strumento web gratuito | [PromoteIndex](../../skills/seo-directory-submit/references/directories.md#promoteindex), [The Free Tools Directory](../../skills/seo-directory-submit/references/directories.md#the-free-tools-directory), [Gratistack](../../skills/seo-directory-submit/references/directories.md#gratistack) |
| Prodotto di IA | [CHAAAM](../../skills/seo-directory-submit/references/directories.md#chaaam), [RecoPilotAI](../../skills/seo-directory-submit/references/directories.md#recopilotai), [AI Tools Free Today](../../skills/seo-directory-submit/references/directories.md#ai-tools-free-today) |
| Server MCP pubblico | [MCPALL](../../skills/seo-directory-submit/references/directories.md#mcpall), [MCPVault](../../skills/seo-directory-submit/references/directories.md#mcpvault), [mcp.tc](../../skills/seo-directory-submit/references/directories.md#mcptc) |
| Sito in cinese | [中文导航](../../skills/seo-directory-submit/references/directories.md#中文导航), [35 导航](../../skills/seo-directory-submit/references/directories.md#35-导航), [星云导航](../../skills/seo-directory-submit/references/directories.md#星云导航) |
| Progetto di web design | [Navbar Gallery](../../skills/seo-directory-submit/references/directories.md#navbar-gallery), [Footer](../../skills/seo-directory-submit/references/directories.md#footer), [HOVERSTAT.ES](../../skills/seo-directory-submit/references/directories.md#hoverstates) |

[Esplora le 61 directory](../../skills/seo-directory-submit/references/directories.md) · [Criteri di selezione (in inglese)](../../docs/guide.md#directory-selection)

Il catalogo comprende **3 API**, **18 moduli gestiti con Playwright** e **40 moduli gestiti dal browser dell’agente**. Le opzioni dipendono dal sito, dalle regole vigenti e dagli strumenti disponibili.

## Privacy e limiti

- **Solo opzioni gratuite.** L’agente evita le directory che richiedono pagamenti, registrazione, recapiti, link di ritorno o verifica umana. Usa solo materiali che hai il diritto di condividere.
- **Cronologia locale.** Ricevute e prove di pubblicazione restano in `~/.seo-directory-submit/`. Le ricerche possono rivelare il dominio. Ogni richiesta viene inviata direttamente alla directory scelta.
- **Riprendi sullo stesso dispositivo.** L’agente controlla cronologia e schede pubbliche per evitare duplicati. Conserva la cronologia se cambi dispositivo. [Come funziona il monitoraggio (in inglese)](../../docs/guide.md#tracking)
- **Pubblicazione, indicizzazione e posizionamento sono risultati distinti.** Non si garantiscono pubblicazioni né miglioramenti nel posizionamento. Rispetta le [norme antispam di Google](https://developers.google.com/search/docs/essentials/spam-policies).

## Contribuisci

[Proponi una directory gratuita](https://github.com/xwzhong/seo-directory-submit/issues/new?template=directory.md) · [Segnala un problema](https://github.com/xwzhong/seo-directory-submit/issues/new?template=bug.md) · [Guida per chi contribuisce](../../CONTRIBUTING.md) · [Sicurezza](../../SECURITY.md)

## Licenza

[MIT](../../LICENSE)

## Sostenitori

[sitesontop.com](https://sitesontop.com)
