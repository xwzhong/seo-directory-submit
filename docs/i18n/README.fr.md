# [SEO Directory Submit](https://github.com/xwzhong/seo-directory-submit)

<p align="center">
  <a href="../../README.md">🇺🇸&nbsp;English</a> | <a href="../../README.zh-CN.md">🇨🇳&nbsp;简体中文</a> | <a href="README.zh-Hant.md">🇭🇰&nbsp;繁體中文</a> | <a href="README.ja.md">🇯🇵&nbsp;日本語</a> | <a href="README.es.md">🇪🇸&nbsp;Español</a> | <a href="README.de.md">🇩🇪&nbsp;Deutsch</a><br>
  <strong>🇫🇷&nbsp;Français</strong> | <a href="README.pt.md">🇧🇷&nbsp;Português</a> | <a href="README.ru.md">🇷🇺&nbsp;Русский</a> | <a href="README.it.md">🇮🇹&nbsp;Italiano</a> | <a href="README.nl.md">🇳🇱&nbsp;Nederlands</a> | <a href="README.pl.md">🇵🇱&nbsp;Polski</a>
</p>

<p align="center">
  <a href="../../skills/seo-directory-submit/references/directories.md"><img src="https://img.shields.io/badge/directories-61-087F71" alt="Annuaires"></a>
  <a href="../../CHANGELOG.md"><img src="https://img.shields.io/badge/v1.0.0-preview-4C6380" alt="Version"></a>
  <a href="https://github.com/xwzhong/seo-directory-submit/actions/workflows/ci.yml"><img src="https://github.com/xwzhong/seo-directory-submit/actions/workflows/ci.yml/badge.svg" alt="Tests"></a>
  <a href="../../LICENSE"><img src="https://img.shields.io/badge/license-MIT-475569" alt="Licence"></a>
</p>

**Proposez votre site à des annuaires gratuits en une seule demande et vérifiez où il apparaît.**

Donnez votre nom de domaine à Codex, Claude Code ou Cursor. L’agent sélectionne les annuaires pertinents parmi [61 annuaires](../../skills/seo-directory-submit/references/directories.md), remplit les formulaires à partir de votre page d’accueil publique et vous fournit des liens vérifiables.

Aucun compte sur les annuaires, aucune adresse e-mail ni clé d’API à fournir. Reprenez là où vous en étiez sans tenir de tableau de suivi.

## Démarrage rapide

Installez la compétence avec [Skills CLI](https://github.com/vercel-labs/skills), Node.js 22.20 ou une version ultérieure et npm.

```sh
npx skills add xwzhong/seo-directory-submit -g
```

Remplacez `example.com` par un domaine que vous êtes autorisé à promouvoir et demandez ceci à votre agent.

```text
Propose example.com à des annuaires web gratuits.
```

**Vous préférez voir les possibilités avant tout envoi ?** Demandez « Quels annuaires conviennent à example.com ? Affiche un aperçu sans rien envoyer. » L’agent consulte votre page d’accueil sans soumettre de demande.

[Codex, Claude Code et Cursor](../../docs/guide.md#installation) · [ZIP pour WorkBuddy](../../docs/guide.md#workbuddy) · [Autres agents (guide en anglais)](../../docs/guide.md#agent-support)

> **Version préliminaire** · L’installation dans les clients et les envois réels restent à valider. L’agent doit pouvoir exécuter des commandes et accéder au réseau. Les formulaires nécessitent aussi un navigateur.

## Résultats obtenus

**Exemple de rapport** · `example.com` · 8 annuaires sélectionnés · Données fictives

| Résultat | Nombre | Détail |
|---|---:|---|
| Demandes envoyées | **5** | 2 fiches publiées et 3 en cours d’examen. |
| Sans envoi confirmé | **3** | 1 fiche existait déjà, 1 annuaire exigeait une connexion et 1 demande a expiré sans confirmation. |
| Fiches vérifiées | **3** | 2 fiches publiées après l’envoi et 1 fiche préexistante. |

Ouvrez les liens publics du rapport pour vérifier les fiches. Un accusé de réception confirme l’envoi. Seules les fiches publiques comptent comme publiées. Si l’envoi reste incertain, l’agent enregistre la tentative sans la répéter automatiquement.

## Autres demandes utiles

| Objectif | Demande |
|---|---|
| Essayer un annuaire | Propose example.com uniquement à TechTools Launchpad. |
| Reprendre | Continue à proposer example.com aux autres annuaires pertinents. |
| Consulter le suivi | Affiche le rapport enregistré pour example.com. |
| Vérifier les fiches | Quels annuaires référencent example.com ? Donne-moi les liens. |
| Automatiser le suivi | Vérifie chaque jour les demandes en attente pour example.com. |
| Suspendre | Suspends la vérification quotidienne pour example.com. |
| Partager | Exporte le rapport de example.com au format CSV. |

Le suivi quotidien est facultatif. À **10 h, heure locale**, l’agent vérifie les demandes en attente ou incertaines arrivées à échéance. Il ne renouvelle aucun envoi. [Planification et commandes (en anglais)](../../docs/guide.md#daily-checks)

## Où mon site peut-il apparaître ?

L’agent tient compte de la langue, du thème et des fonctionnalités. Cliquez sur le nom d’un annuaire pour voir les règles d’envoi et de vérification.

| Type de site | Annuaires possibles |
|---|---|
| Outil web gratuit | [PromoteIndex](../../skills/seo-directory-submit/references/directories.md#promoteindex), [The Free Tools Directory](../../skills/seo-directory-submit/references/directories.md#the-free-tools-directory), [Gratistack](../../skills/seo-directory-submit/references/directories.md#gratistack) |
| Produit d’IA | [CHAAAM](../../skills/seo-directory-submit/references/directories.md#chaaam), [RecoPilotAI](../../skills/seo-directory-submit/references/directories.md#recopilotai), [AI Tools Free Today](../../skills/seo-directory-submit/references/directories.md#ai-tools-free-today) |
| Serveur MCP public | [MCPALL](../../skills/seo-directory-submit/references/directories.md#mcpall), [MCPVault](../../skills/seo-directory-submit/references/directories.md#mcpvault), [mcp.tc](../../skills/seo-directory-submit/references/directories.md#mcptc) |
| Site en chinois | [中文导航](../../skills/seo-directory-submit/references/directories.md#中文导航), [35 导航](../../skills/seo-directory-submit/references/directories.md#35-导航), [星云导航](../../skills/seo-directory-submit/references/directories.md#星云导航) |
| Création web | [Navbar Gallery](../../skills/seo-directory-submit/references/directories.md#navbar-gallery), [Footer](../../skills/seo-directory-submit/references/directories.md#footer), [HOVERSTAT.ES](../../skills/seo-directory-submit/references/directories.md#hoverstates) |

[Voir les 61 annuaires](../../skills/seo-directory-submit/references/directories.md) · [Critères de sélection (en anglais)](../../docs/guide.md#directory-selection)

Le catalogue comprend **3 API**, **18 formulaires traités avec Playwright** et **40 formulaires gérés dans le navigateur de l’agent**. Les possibilités dépendent de votre site, des règles en vigueur et des outils disponibles.

## Confidentialité et limites

- **Options gratuites uniquement.** L’agent écarte les annuaires qui imposent un paiement, un compte, des coordonnées, un lien retour ou une vérification humaine. Utilisez uniquement des contenus que vous pouvez partager.
- **Historique local.** Les reçus et justificatifs sont enregistrés dans `~/.seo-directory-submit/`. Une consultation peut révéler votre domaine. Chaque envoi va directement à l’annuaire choisi.
- **Reprise sur le même appareil.** L’agent vérifie l’historique et les fiches publiques pour éviter les doublons. Conservez l’historique si vous changez d’appareil. [Fonctionnement du suivi (en anglais)](../../docs/guide.md#tracking)
- **Publication, indexation et classement sont trois résultats distincts.** Aucune publication ni amélioration du classement n’est garantie. Consultez les [règles antispam de Google](https://developers.google.com/search/docs/essentials/spam-policies).

## Contribuer

[Proposer un annuaire gratuit](https://github.com/xwzhong/seo-directory-submit/issues/new?template=directory.md) · [Signaler un problème](https://github.com/xwzhong/seo-directory-submit/issues/new?template=bug.md) · [Guide de contribution](../../CONTRIBUTING.md) · [Sécurité](../../SECURITY.md)

## Licence

[MIT](../../LICENSE)

## Soutiens

[sitesontop.com](https://sitesontop.com)
