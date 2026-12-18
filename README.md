# SEO Directory Submit

[![License](https://img.shields.io/badge/license-MIT-blue.svg)](LICENSE)
[![Version](https://img.shields.io/badge/v1.0.0-unreleased-lightgrey)](CHANGELOG.md)
[![Tests](https://github.com/xwzhong/seo-directory-submit/actions/workflows/ci.yml/badge.svg)](https://github.com/xwzhong/seo-directory-submit/actions/workflows/ci.yml)

[English](README.md) · [简体中文](README.zh-CN.md)

Submit one website to relevant free directories using its domain. The skill reads public site metadata, finds matching directories in a maintained catalog, checks for duplicates and tracks each submission and listing locally.

**Development preview.** The catalog includes 61 directories with evidence of a free submission option. Client installation and live acceptance testing are still pending.

## Quick start

With the skill installed, ask your agent to submit a public website you are authorized to promote. Replace the example with your domain.

```text
Submit example.com to free website directories.
```

The domain is the only input. You do not need to provide an email address, phone number, account, description, category, API key or image. The agent skips directories when required information cannot be obtained safely. To see matches before sending anything, ask for a preview.

## Installation

Use Node.js 22.20+ with npm and a client that can run commands and access the network. The first network operation installs pinned runtime dependencies in your home directory using `npm ci --ignore-scripts`. Form automation uses an installed Chrome, Edge or compatible Chromium. No browser is downloaded.

### Skills CLI

Install globally with [Vercel Skills CLI](https://github.com/vercel-labs/skills).

```sh
npx skills add xwzhong/seo-directory-submit -g
```

Or choose one agent.

```sh
npx skills add xwzhong/seo-directory-submit -g -a codex
npx skills add xwzhong/seo-directory-submit -g -a claude-code
npx skills add xwzhong/seo-directory-submit -g -a cursor
```

For a local checkout, run `npx skills add . -g` in the repository root. For manual installation copy the entire [skill folder](skills/seo-directory-submit) to a supported location such as `~/.agents/skills/seo-directory-submit/` or `~/.claude/skills/seo-directory-submit/`. Reload the agent.

### WorkBuddy

Build from source with `python scripts/package.py` or use the ZIP and matching SHA-256 file from the release when published. Check the digest, then [upload the skill](https://www.codebuddy.cn/docs/workbuddy/From-Beginner-to-Expert-Guide/Function-Description/Skills-Market) using `dist/seo-directory-submit-v1.0.0.zip`. The archive contains `SKILL.md` at its root. Manual installation uses the complete folder in the client's skills directory.

## Supported agents

The skill follows the [Agent Skills specification](https://agentskills.io/specification). Check the [current CLI agent list](https://github.com/vercel-labs/skills/blob/main/docs/agents.md) for identifiers and paths.

| Status | Clients |
|---|---|
| Tested end to end | Pending |
| Priority targets | Codex, Claude Code, Cursor, WorkBuddy |
| Other compatibility targets | GitHub Copilot, Gemini CLI, OpenCode, Windsurf, Cline, Antigravity, Kiro CLI |
| Additional targets | CodeBuddy, Qwen Code, Kimi Code CLI, Qoder, Trae, OpenClaw, Roo Code, Amp, Goose |

Recognizing a skill only establishes discovery. API access requires the runtime and outbound HTTPS. Web forms also need a browser. Some routes depend on the agent's browser tools. Sandboxes, permissions and scheduler access vary.

## Usage examples

| Goal | Ask the agent |
|---|---|
| Preview matches | Preview free directories for example.com without submitting. |
| Local progress | Show submission progress for example.com. |
| Check public listings | Which directories list example.com now? |
| Continue | Submit example.com to remaining eligible directories. |
| Limit scope | Only submit example.com to TechTools Launchpad. |
| Export | Export the directory records for example.com as CSV. |
| Schedule | Enable daily listing checks for example.com. |
| Stop | Stop daily listing checks for example.com. |

From the installed skill folder, these are the equivalent building blocks. Only `submit` below sends submissions. A preview reads the homepage. Verification contacts directory services.

```sh
node scripts/cli.mjs list
node scripts/cli.mjs dry-run example.com
node scripts/cli.mjs submit example.com --only techtools,sharely
node scripts/cli.mjs verify example.com
node scripts/cli.mjs status example.com
node scripts/cli.mjs export example.com
```

## How it works

1. Normalize one full hostname, follow permitted HTTPS redirects and inspect the canonical URL, indexing directives and page metadata.
2. Match the site's language, subject and features to the catalog. Skip self-submission and mismatches.
3. Check the local ledger and public directory. Reserve the attempt in SQLite before a write.
4. In catalog order, use a documented API or an isolated browser. The agent can complete eligible client-browser forms when tools are available.
5. Save the receipt separately from published evidence. Close temporary browser sessions and report totals, links and reasons for skips.

## Supported directories

The [directory catalog](skills/seo-directory-submit/references/directories.md) covers **61 directories**. Each entry describes its scope, required fields, duplicate checks, receipt signals, public listing evidence and recheck interval.

| Route | Entries | Examples |
|---|---:|---|
| API | 3 | TechTools Launchpad, PromoteIndex, Seventh Feed |
| Playwright form | 18 | Sharely, LinkWith, The Free Tools Directory |
| Client browser | 40 | RecoPilotAI, MCPVault, Gratistack |

For **32 directories**, previous reviews identified a free submission path. **29 more** explicitly advertise a free option. The agent checks the live requirements before submitting. Some directories accept only specific languages or types of website. The catalog size does not predict how many will accept a particular site.

### Content permissions

When you ask to submit a site you are authorized to promote, the agent may agree to ordinary display and editing for the listing, as in [The Free Tools Directory](https://thefreetoolsdirectory.com/terms). It skips unrelated marketing, rights transfers, unverifiable personal statements and any route requiring new platform authorization.

A directory may require artwork. The agent can use a verified, authorized public icon, cover or screenshot if the browser supports it. It skips the route if rights, provenance or privacy are unclear. Optional contact and artwork fields stay empty. Source repositories, documentation and feeds must be linked publicly by the site.

The CLI alone leaves client-browser routes for the agent. The agent verifies the free path, eligibility, permissions and duplicates before a single reservation. Actual availability depends on the domain, current terms, site changes and browser permissions. [TuringLinks](https://turinglinks.com/terms) prohibits automated bulk submissions. Only a single relevant URL is in scope.

## Submission tracking

SQLite history lives in `~/.seo-directory-submit/submissions.sqlite`. Each full hostname and directory ID has one current record and an event history. CSV exports go to the same private folder. A scoped run reports the selected directories. `status` shows the whole catalog.

- **Submitted** requires a positive receipt. **Unsubmitted** includes existing listings without a receipt, skips, refusals and uncertain deliveries. Together they equal the total.
- **Listed** counts previously verified public entries. The report separates pre-existing entries, listings seen after acceptance and those without a clear attribution. Check the last result for stale evidence.
- **Pending** means accepted without a confirmed listing or a final rejection. Uncertain deliveries are held for verification. Continuing a run never resends a recorded acceptance or uncertain attempt.

An HTTP 200, an editorial queue, a private preview or a draft alone cannot establish publication.

## Scheduled verification

Off by default. At 10:00 local time Windows Task Scheduler, a macOS LaunchAgent or a Linux user systemd timer checks only due, unresolved attempts. No automatic resubmission occurs. The operating system must allow scheduling for the user. Run `enable` to resume or update a moved installation. Remove schedules before uninstalling.

```sh
node scripts/cli.mjs schedule example.com enable
node scripts/cli.mjs schedule example.com status
node scripts/cli.mjs schedule example.com pause
node scripts/cli.mjs schedule example.com remove
```

## Privacy and security

Directory lookups may disclose the domain. Each submission goes directly from your computer to the selected directory. No centralized submission history is sent. Public metadata may be published by the directory.

Keys returned by providers use Windows DPAPI, macOS Keychain or Linux Secret Service via `secret-tool`. If storage fails, the key is discarded and the report warns you. Treat exports as private. See [Security](SECURITY.md).

## Limitations and FAQ

**Why was a directory skipped?** A website may be irrelevant, a form may have changed, or a provider may require login, human verification, a backlink or payment. The skill does not bypass restrictions. Review the recorded reason.

**Can the skill find all previous submissions?** Public lookups can be incomplete. Keep the local ledger and check earlier project records before submitting from another device. Skip cases with uncertain delivery.

**Will rankings improve?** Directory publication, search indexing and search ranking are separate outcomes. No placement count or ranking change is guaranteed. Submit only relevant websites and follow [Google's spam policies](https://developers.google.com/search/docs/essentials/spam-policies).

## Contributing

See [Contributing](CONTRIBUTING.md) for catalog rules, offline fixtures and packaging. Read the [changelog](CHANGELOG.md) for release status.

## License

[MIT](LICENSE)

## Supporters

[sitesontop.com](https://sitesontop.com)
