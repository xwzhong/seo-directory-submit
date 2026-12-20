# Changelog

## 1.0.11 (2026-12-20)

- Added Surf.sk, Lisää linkki, 1st.com.tr and Waslat after confirmed live submissions, bringing the catalog to 82 free routes.
- Use verified language-specific homepages for these four forms. Check published links separately from submission receipts.

## 1.0.10 (2026-12-20)

- Added Linki.hu, Best-Links.ru and Morfeo.cz after live acknowledgments, bringing the catalog to 78 free submission routes.
- Check the relevant localized website and existing entries before submitting through an agent browser. Verify public listings separately from editorial acknowledgments.

## 1.0.9 (2026-12-20)

- Added AI Web Directory and built.indie, bringing the catalog to 75 free routes. Check generated previews against a real language version of the website before submission.
- Preview the homepage through the built.indie API and verify live products through both public search and the product endpoint.
- Keep moderation receipts pending until the sitemap and public detail page confirm the destination. Skip ambiguous matches and respect retry limits.

## 1.0.8 (2026-12-20)

- Added NETCITY LINK, The Vibing Library and 四好导航, bringing the catalog to 73 free routes.
- Verify 四好导航 against its public directory map and keep private receipt credentials out of reports.
- Check NETCITY search results and the primary website on the public detail page independently of the screenshot queue.
- Check The Vibing Library by domain and name before sending a suggestion. Keep pending receipts separate from public listings and discard private review links.

## 1.0.7 (2026-12-20)

- Added the Yesaas website form, bringing the catalog to 70 free routes.
- Check both the profile and the exact domain search before submitting a single site. Skip subdomains other than www to avoid listing a different site.
- Verify the public profile's canonical URL and primary website link independently of the submission receipt.

## 1.0.6 (2026-12-20)

- Find Listed Startups products on a fresh install when the directory misses a domain search. Use a compact domain label as a search hint and confirm the website on the public record.

## 1.0.5 (2026-12-20)

- Added Listed Startups and Canopy Launches for a total of 69 free routes.
- Check product identity before publishing to Listed Startups, even if domain search is empty. Verify the public product independently.
- Verify Canopy permalinks against its public API. Canopy keeps the latest 500 listings.

## 1.0.4 (2026-12-20)

- Added the Listicle API and four browser routes for Site Stumble, Startup Alternatives, Bazhong and デザインのこと. The catalog now includes 67 directories.
- Check public detail pages for the intended destination. Use sitemap entries to find candidates when a directory search lags behind publication.
- Recognize a same-site Chinese language option for Bazhong. Keep the original homepage language for other directories.

## 1.0.3 (2026-12-19)

- Corrected the free submission counts in the English and Simplified Chinese guides. The catalog includes 32 previously reviewed routes and 30 with a provider-stated free option, for 62 in total.
- Added a regression check that compares both guides with the catalog. Submission behavior and directory rules are unchanged.
- Updated the README version badges and distinguished the published WorkBuddy ZIP from a local build.

## 1.0.2 (2026-12-19)

- Updated both guides to count all four official API routes in the 62-directory catalog.
- Recognize two-way messaging apps on TechTools Launchpad when the homepage clearly describes messaging and replies. Tool-only routes keep their existing eligibility checks.
- Moved Sharely to the agent browser because its external form can show a success message without confirming delivery. The catalog now has 4 API routes, 17 Playwright forms and 41 agent-browser routes.
- Added a Windows scheduler check on disposable CI runners with an empty ledger.
- Added regression tests for matching, unrelated content and independent language requirements.

## 1.0.1 (2026-12-19)

- Centered the project title in all 12 README editions and made each version badge match the package version.
- Clarified runtime requirements, patch version increments and pre-release checks.
- Updated the WorkBuddy package version and installation guides. The 62 directory routes are unchanged.

## 1.0.0 (initial repository snapshot)

- Added a single-domain Agent Skill with English and Chinese prompts.
- Included 62 directories with evidence of free submission across 4 APIs, 18 Playwright forms and 40 client-browser routes.
- Added Sites on Top as the first route with domain-only JSON submission, exact public detail checks and duplicate handling.
- Added per-directory free access and content permission checks, public reference discovery and a required client review before reserving a form.
- Separated positive receipts, ambiguous attempts and public listing evidence.
- Added local SQLite history, CSV export and opt-in daily verification.
- Prepared a WorkBuddy ZIP builder, offline fixtures and CI configuration.
