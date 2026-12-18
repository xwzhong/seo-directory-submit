# Contributing

Open a directory issue for a new rule or changed terms. Link to the provider's public form and terms. State any language, topic, attribution, free-tier, rate or scheduling limits. Pause unclear routes.

1. Edit [directories.json](skills/seo-directory-submit/references/directories.json). Keep stable IDs and document the evidence for a free submission route. Add an explicit mode, public lookup, required metadata, scope, receipt, evidence rule, review date, fee evidence, consent class, terms link where available and recheck interval.
2. Prefer a documented public API. Use a form only if automation fits the rules. Skip gates involving accounts, contact details, backlinks, unavailable assets, payment, CAPTCHA or unsupported consent. Distinguish provider permission to automate from the right to display and edit listing material. Record a public source for ordinary display licenses. Keep unconfirmed fees and broader rights out of the published catalog. Accept required images only from verified, authorized public sources. Never propose bypasses.
3. Add offline fixtures for duplicate listings, positive receipts, uncertain outcomes, policy blocks, timeouts and public evidence. Do not send test submissions to live directories or include real-world ledgers.
4. Regenerate the index, run the checks and review the ZIP file list. The packaging script uses Python 3.10+ and the standard library.

```sh
npm ci --prefix skills/seo-directory-submit --ignore-scripts --no-audit --no-fund
node --test tests/skill.test.mjs
python scripts/package.py --render
git diff --check
```

The installer needs registry access. Fixtures use local data. No deployment or live submission is part of CI. A release needs an explicit decision after client installation, API checks and controlled acceptance. Attach the generated ZIP and its SHA-256 file to the matching version.

Use [SECURITY.md](SECURITY.md) for private reports.
