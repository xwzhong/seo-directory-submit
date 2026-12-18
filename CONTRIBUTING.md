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

## Versioning

Increment the patch number by one for each new version published to GitHub (for example, `v1.0.0` to `v1.0.1`), unless the maintainer explicitly requests another increment. Never reuse a published version or move its tag. Rerunning CI on the same commit does not create a version.

1. Check the package version on `main` and any GitHub tags or releases. Apply the increment to documentation-only versions too. Update the skill's `package.json`, both root version entries in `package-lock.json`, `CHANGELOG.md`, the WorkBuddy archive names in the guides and all README version badges.
2. Rebuild the WorkBuddy ZIP and SHA-256 file. Verify the checksum and confirm that the tag, release notes and archive name match the package version.

## Release checks

Run the offline checks before pushing. Test the proposed change on a branch and wait for all six GitHub Actions jobs to pass before merging into `main`. Verify both Node.js versions on Linux, Windows and macOS for the exact release commit before publishing a tag or release.

If a hosted runner never starts, check the job annotations and rerun only the failed jobs after capacity returns. A queued, skipped or cancelled job does not count as a pass. For a test failure, fix the cause and verify the new commit. Check the workflow run itself, since a badge can still show an earlier result.

## Security

Use [SECURITY.md](SECURITY.md) for private reports.
