# SEO Directory Submit

[![Directories](https://img.shields.io/badge/directories-61-087F71)](skills/seo-directory-submit/references/directories.md)
[![Version](https://img.shields.io/badge/v1.0.0-preview-4C6380)](CHANGELOG.md)
[![Tests](https://github.com/xwzhong/seo-directory-submit/actions/workflows/ci.yml/badge.svg)](https://github.com/xwzhong/seo-directory-submit/actions/workflows/ci.yml)
[![License](https://img.shields.io/badge/license-MIT-475569)](LICENSE)

**English** · [简体中文](README.zh-CN.md) · [Browse directories](skills/seo-directory-submit/references/directories.md) · [User guide](docs/guide.md)

**Submit your site to free directories with one prompt. See which listings go live.**

Give Codex, Claude Code, or Cursor your domain. Your agent checks for matches across [61 directories](skills/seo-directory-submit/references/directories.md), fills out forms from your public homepage, and returns links you can verify.

No directory accounts, email, or API keys required. Pick up where you left off without keeping a spreadsheet.

## Quick start

Install with the [Skills CLI](https://github.com/vercel-labs/skills) using Node.js 22.20+ and npm.

```sh
npx skills add xwzhong/seo-directory-submit -g
```

In your agent, replace `example.com` with a domain you’re authorized to promote.

```text
Submit example.com to free website directories.
```

**Prefer to look first?** Ask “Which directories fit example.com? Preview only.” The agent reads your homepage without submitting anything.

[Codex, Claude Code & Cursor](docs/guide.md#installation) · [WorkBuddy ZIP](docs/guide.md#workbuddy) · [Other agents](docs/guide.md#agent-support)

> **Preview status** · Client installation and live submission testing are pending. Your agent needs shell and network access. Web forms also need browser access.

## What you get back

**Sample report** · `example.com` · 8 selected directories · Illustrative data

| Result | Count | What happened |
|---|---:|---|
| Submitted | **5** | 2 listings went live and 3 are under review. |
| Not submitted | **3** | 1 was already listed, 1 required a login, and 1 timed out before delivery could be confirmed. |
| Verified listings | **3** | 2 published after submission plus 1 pre-existing listing. |

Open the public links in your report to check the listings yourself. A receipt confirms submission. Only a public entry counts as listed. If delivery is uncertain, the agent saves the attempt and won’t send it again automatically.

## What to ask next

| When you want to… | Ask your agent |
|---|---|
| Start small | “Only submit example.com to TechTools Launchpad.” |
| Resume after a break | “Continue submitting example.com to the remaining eligible directories.” |
| Read saved progress | “Show the submission report for example.com.” |
| Check for new listings | “Which directories list example.com now? Show me the links.” |
| Follow up automatically | “Check pending listings for example.com every day.” |
| Stop daily checks | “Pause daily checks for example.com.” |
| Share the results | “Export the directory report for example.com as CSV.” |

Daily checks are opt-in. At **10 AM local time**, they revisit pending or uncertain entries that are due for review. They never resubmit. [Scheduling and CLI commands](docs/guide.md#daily-checks)

## Where can my site be listed?

The agent matches by language, topic, and features. Follow a directory name to see its submission and verification rules.

| Your site | Examples the agent can consider |
|---|---|
| Free web tool | [PromoteIndex](skills/seo-directory-submit/references/directories.md#promoteindex), [The Free Tools Directory](skills/seo-directory-submit/references/directories.md#the-free-tools-directory), [Gratistack](skills/seo-directory-submit/references/directories.md#gratistack) |
| AI product | [CHAAAM](skills/seo-directory-submit/references/directories.md#chaaam), [RecoPilotAI](skills/seo-directory-submit/references/directories.md#recopilotai), [AI Tools Free Today](skills/seo-directory-submit/references/directories.md#ai-tools-free-today) |
| Public MCP server | [MCPALL](skills/seo-directory-submit/references/directories.md#mcpall), [MCPVault](skills/seo-directory-submit/references/directories.md#mcpvault), [mcp.tc](skills/seo-directory-submit/references/directories.md#mcptc) |
| Chinese-language site | [中文导航](skills/seo-directory-submit/references/directories.md#中文导航), [35 导航](skills/seo-directory-submit/references/directories.md#35-导航), [星云导航](skills/seo-directory-submit/references/directories.md#星云导航) |
| Web design showcase | [Navbar Gallery](skills/seo-directory-submit/references/directories.md#navbar-gallery), [Footer](skills/seo-directory-submit/references/directories.md#footer), [HOVERSTAT.ES](skills/seo-directory-submit/references/directories.md#hoverstates) |

[Explore all 61 directories](skills/seo-directory-submit/references/directories.md) · [How eligibility works](docs/guide.md#directory-selection)

The catalog includes **3 APIs**, **18 Playwright forms**, and **40 forms handled by the agent’s browser**. Availability depends on your site, current directory rules, and your agent’s tools.

## Privacy and limits

- **Free submissions only.** The agent skips directories that require payment, registration, contact details, a backlink, or human verification. It uses only material you have permission to share.
- **History stays local.** Receipts and listing evidence live in `~/.seo-directory-submit/`. Directory lookups may disclose your domain. Each submission goes directly to the selected directory.
- **Resume on the same machine.** The agent checks saved attempts and public entries to avoid duplicates. Keep your history when switching devices. [How tracking works](docs/guide.md#tracking)
- **Directory listings, search indexing, and rankings are separate outcomes.** No placement or ranking is guaranteed. Follow [Google’s spam policies](https://developers.google.com/search/docs/essentials/spam-policies).

## Contributing

[Suggest a free directory](https://github.com/xwzhong/seo-directory-submit/issues/new?template=directory.md) · [Report a broken submission](https://github.com/xwzhong/seo-directory-submit/issues/new?template=bug.md) · [Contributor guide](CONTRIBUTING.md) · [Security](SECURITY.md)

## License

[MIT](LICENSE)

## Supporters

[sitesontop.com](https://sitesontop.com)
