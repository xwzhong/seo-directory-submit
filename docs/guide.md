# SEO Directory Submit user guide

[Back to the README](../README.md) · **English** · [简体中文](guide.zh-CN.md)

[Installation](#installation) · [Agent support](#agent-support) · [Directory selection](#directory-selection) · [Tracking](#tracking) · [Daily checks](#daily-checks) · [CLI](#cli) · [FAQ](#faq)

## Installation

Use Node.js 22.20 or later, npm, and an agent with shell access. The first network operation installs pinned dependencies under `~/.seo-directory-submit/` using `npm ci --ignore-scripts`. The skill uses an existing Chrome, Edge, or compatible Chromium for Playwright forms. It does not download a browser.

Choose **one** installation method. Reload your agent after installation.

### Skills CLI

Install globally and select your agents in the [Skills CLI](https://github.com/vercel-labs/skills).

```sh
npx skills add xwzhong/seo-directory-submit -g
```

To target just one client, use the corresponding command.

| Client | Global install |
|---|---|
| Codex | `npx skills add xwzhong/seo-directory-submit -g -a codex` |
| Claude Code | `npx skills add xwzhong/seo-directory-submit -g -a claude-code` |
| Cursor | `npx skills add xwzhong/seo-directory-submit -g -a cursor` |

For a local checkout, run `npx skills add . -g` in the repository root.

### WorkBuddy

1. Download [the v1.0.2 skill ZIP](https://github.com/xwzhong/seo-directory-submit/releases/download/v1.0.2/seo-directory-submit-v1.0.2.zip) and its [SHA-256 checksum](https://github.com/xwzhong/seo-directory-submit/releases/download/v1.0.2/seo-directory-submit-v1.0.2.zip.sha256) from the release.
2. Compare the digest and check that the ZIP contains `SKILL.md` at its root. To build v1.0.11 from this checkout, run `python scripts/package.py` with Python 3.10+ in the repository root. The command produces `dist/seo-directory-submit-v1.0.11.zip` and its `.sha256` file.
3. In WorkBuddy, open **技能 → 添加技能 → 上传技能** and select the skill ZIP. See [WorkBuddy’s upload guide](https://www.codebuddy.cn/docs/workbuddy/From-Beginner-to-Expert-Guide/Function-Description/Skills-Market).

### Manual copy

Copy the entire [skill folder](../skills/seo-directory-submit) to the location your client reads, such as `~/.agents/skills/seo-directory-submit/` or `~/.claude/skills/seo-directory-submit/`. Keep the scripts, references, and dependency lockfile together.

## Agent support

The skill follows the [Agent Skills specification](https://agentskills.io/specification). Use the [Skills CLI directory](https://github.com/vercel-labs/skills/blob/main/docs/agents.md) for supported agent names and installation paths.

| Client | Verification in v1.0.2 |
|---|---|
| Codex | Skills CLI installation and native skill discovery verified on Windows. |
| Cursor | Skills CLI installation verified. In-editor execution is unverified. |
| Claude Code | Skills CLI installation checked. Signed-in execution is unverified. |
| WorkBuddy | ZIP contents and CLI startup checked. In-app import and execution are unverified. |
| Other compatibility targets | GitHub Copilot, Gemini CLI, OpenCode, Windsurf, Cline, Antigravity, Kiro CLI |
| Additional targets | CodeBuddy, Qwen Code, Kimi Code CLI, Qoder, Trae, OpenClaw, Roo Code, Amp, Goose |

Live tests confirmed public listings on Sites on Top, Listicle, Listed Startups, Canopy Launches, Yesaas, NETCITY LINK, built.indie and 1st.com.tr. Site Stumble, Startup Alternatives, Bazhong, デザインのこと, The Vibing Library, 四好导航, AI Web Directory, Linki.hu, Best-Links.ru, Morfeo.cz, Surf.sk, Lisää linkki and Waslat acknowledged submissions for review. These tests cover a subset of the 82 directories. A client that discovers the skill still needs permission to run Node.js, use HTTPS, save local history, and operate a browser for applicable routes. Scheduled verification also requires access to the local scheduler. If your Windows account cannot register a task, run the read-only verification command manually.

For a first look, ask “Preview which free directories match example.com without submitting.” Replace the example with your site. A preview checks the homepage and local rules. Final eligibility depends on the live form and terms.

## Directory selection

The [catalog](../skills/seo-directory-submit/references/directories.md) records **50 previously reviewed free routes** and **32 more with a provider-stated free option**. Some providers offer paid upgrades. The agent uses only the free path.

[Listed Startups](https://listedstartups.com/docs/agents) can publish products immediately. The skill validates the product URL before publication and checks the public record by slug. [Canopy Launches](https://canopystack.dev/launches) keeps the newest 500 entries, asks search engines to skip the directory and marks links nofollow. A confirmed listing can expire.

[built.indie](https://built.indie.pit.world/help) can publish a product immediately. The skill sends just the homepage URL for preview and launch. A listing counts only when public search and the product API agree on a live entry for that homepage. No badge or ownership claim is required.

For [Surf.sk](https://www.surf.sk/pridaj-stranku), [Lisää linkki](https://lisaalinkki.fi/ohjeet/) and [1st.com.tr](https://1st.com.tr/oner), check the Slovak, Finnish or Turkish homepage first. Surf.sk asks for a title, URL and category. Lisää linkki asks for a title, tags and a short description after the URL. 1st.com.tr needs just the URL. Verify each public listing separately using a catalog result, a published link or a public profile with a matching visit link. [Waslat](https://waslat.com/user/create-sites) accepts Arabic suggestions. Look up the public title as well as the domain and verify the website link on the directory profile.

[Linki.hu](https://linki.hu/ajanlas) accepts a domain for Hungarian readers. [Best-Links.ru](https://best-links.ru/add/) accepts a URL with a short Russian recommendation. [Morfeo.cz](https://www.morfeo.cz/pridat-projekt/nova) prepares a Czech draft for review. Check the localized site, then search for the name and domain before sending. For Linki.hu and Best-Links.ru, use a public category page as evidence if the entry has left the recent list. For Morfeo.cz, verify both the catalog card and its profile’s website link.

[AI Web Directory](https://aiwebdir.com/submit) generates a preview. Submit only when the title, description and detected language match the site. For a multilingual site, verify the actual page in that language. A moderation receipt stays pending until the directory sitemap and the main website link on the public detail page confirm the listing.

[四好导航](https://www.4hao.com/submit) accepts a Chinese description of a site available in Chinese. Keep its private lookup credential in OS-protected storage. Check the [public directory map](https://www.4hao.com/sitemap) for a direct homepage link.

[NETCITY LINK](https://link.netcity.co.kr/submit.php) generates a thumbnail of the submitted site. A capture job confirms registration. The skill verifies the main website link on the public detail page separately.

[The Vibing Library](https://vibing.inc/for-agents) reviews creative web tools and community suggestions. The skill checks the domain and project name before sending. It counts a listing only when the public search result and detail record agree on the homepage and library page.

[Yesaas](https://yesaas.com/submit/) groups subdomains into one profile. The skill supports a two-label domain such as example.org, with or without www. It checks the profile and searches for the exact domain before submitting. It verifies the public profile separately. The [terms](https://yesaas.com/terms/) prohibit automated bulk submissions. Submit one website only and leave ratings and reviews untouched.

1. The skill checks the public HTTPS homepage, redirects, canonical URL and indexing directives. It extracts the name, description, language and relevant site features.
2. It matches the site to directory requirements. For example, a free tool can qualify for PromoteIndex. MCPVault looks for a public MCP server repository linked by the site.
3. It checks local attempts and public evidence before sending. If the agent needs to operate the form itself, it also confirms eligibility, pricing and permissions in the browser.
4. The skill records the attempt in SQLite before submission. A conflicting record blocks another attempt. It saves the receipt and checks separately for a public entry.

| Route | Directories | What runs |
|---|---:|---|
| Official API | 8 | Node.js sends the provider’s required public fields. |
| Playwright | 20 | An isolated browser session handles supported forms. |
| Agent browser | 54 | The agent checks and completes eligible forms with its browser tools. The CLI marks these forms for the agent to handle. |

### Content and permissions

Use a site you’re authorized to promote. Ordinary consent to display, format or edit an authorized listing is allowed. A platform may separately restrict automation. For example, [TuringLinks](https://turinglinks.com/terms) bars automated bulk submissions. Skip any route whose rules cannot be met.

Optional contact and artwork fields stay blank. Required images must come from a verified, authorized public source and meet the provider’s limits. A public URL alone does not establish reuse rights. The agent skips private screenshots, unverifiable claims, extra marketing rights and transfers of ownership. Where CC0 applies, the material must already carry that dedication.

### Sites on Top

This route sends only a domain. When selected alone, the provider checks the public homepage directly. The skill first checks `GET /api/v1/sites/{domain}`. Only a JSON `404 not_found` with `next=submit` permits a new `POST /api/v1/submissions`. An HTML error or disabled API never authorizes a submission.

A `201` with `created=true` is a new receipt. A `200` with `created=false` means the entry already exists. Both require independent proof on the exact public detail page. A `403` can follow a negative public lookup because hidden records remain protected. Respect refusals and rate limits. After a timeout or incomplete review, check status without resending. Never switch to the website form.

## Tracking

The private ledger is `~/.seo-directory-submit/submissions.sqlite`. Each full hostname and directory ID has one current record plus event history. Subdomains have separate histories. The local `status` command covers the entire catalog. A run with `--only` reports only that selection.

| Measure | What counts |
|---|---|
| Submitted | The provider gave a positive receipt. Some entries may still await a decision. |
| Not submitted | No confirmed submission. This includes skips, pre-existing listings without a receipt, and uncertain deliveries. |
| Listed | A public entry or published directory API record matches the site. A private draft, HTTP 200, or receipt alone is insufficient. |
| Pending | A confirmed submission still lacks a public listing or final decision. |
| Uncertain | Delivery could not be confirmed. The attempt is held for verification. |

**Submitted + not submitted = directories selected.** Listings overlap those groups. The report separates pre-existing listings, listings observed after acceptance, and entries whose origin is unclear. Check the latest verification result if a previously confirmed link becomes unavailable.

CSV exports stay in the same private folder. Before changing devices, retain your records and review earlier submissions. A directory’s public search may be incomplete. The skill stores provider management keys through Windows DPAPI, macOS Keychain, or Linux Secret Service. If secure storage fails, it discards the key and reports a warning. See [Security](../SECURITY.md).

## Daily checks

Ask “Enable daily listing checks for example.com.” Verification runs at **10 AM local time** for due pending and uncertain attempts only. It never initiates a new submission.

| Windows | macOS | Linux |
|---|---|---|
| Task Scheduler | LaunchAgent | User systemd timer |

Ask to show, pause, resume, or remove the schedule for a domain. Use `enable` to resume or update a moved installation. Remove schedules before uninstalling the skill.

## CLI

Run these commands from the [installed skill directory](../skills/seo-directory-submit). Replace `example.com` with your own domain.

**Read and export** · `list`, `status`, and `export` work locally. `dry-run` fetches the homepage. `verify` contacts directories.

```sh
node scripts/cli.mjs list
node scripts/cli.mjs dry-run example.com
node scripts/cli.mjs status example.com
node scripts/cli.mjs verify example.com
node scripts/cli.mjs export example.com
```

**Submit** · This command can publish information. Use `--only` to select IDs from the catalog. Omit that flag to consider the full catalog. The same flag works for previews and verification.

```sh
node scripts/cli.mjs submit example.com --only sitesontop
node scripts/cli.mjs submit example.com --only sitesontop,vellum
```

**Schedule** · Choose one action.

| Action | Command |
|---|---|
| Enable or resume | `node scripts/cli.mjs schedule example.com enable` |
| Inspect | `node scripts/cli.mjs schedule example.com status` |
| Pause | `node scripts/cli.mjs schedule example.com pause` |
| Remove | `node scripts/cli.mjs schedule example.com remove` |

## FAQ

**Why did the preview show more matches than the final report?** The live form may have changed. A fee, sign-in, mandatory email, backlink, CAPTCHA, or missing browser capability can block a route. Check the per-directory reason.

**What happens if the agent stops mid-submission?** The reservation survives a restart. Ask the agent to verify the site, then continue. The skill avoids resending confirmed or uncertain attempts.

**Can I use this for a list of domains?** Work with one authorized website at a time. Choose relevant directories and respect their terms. Publication does not guarantee indexing or search ranking.
