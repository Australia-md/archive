# SEO & AI-Search Audit — australia.md (28 October 2026)

**Audit mode:** Sampled audit (97 of 97 live sitemap URLs fetched; Tier 2 sitemap-guided sample, plus filesystem reconciliation of the 99 dental directories on `scheduling-branch`).
**Audit knowledge cutoff:** 2026-08-12 (`seo_updates.py` dataset `last_verified`; >60 days, see T6). Snippet-control and FAQ rules were spot-checked live against developers.google.com on 2026-10-28.
**Scoring method:** v1 deterministic (Critical −25, High −10, Medium −5, Low −2, low-confidence at half value).
**Business type:** Curated knowledge archive (OKF v0.1) with a local healthcare directory wedge (NSW dental, 99 suburb pages).
**Companion document:** `CTR-UPGRADE-ASSESSMENT.md` answers the five-task brief and holds the proposed diffs.

> Scores are claude-seo's internal heuristics, no third-party tool has access to Google's ranking data or can guarantee results (per Google's third-party SEO tools guidance). Validate against Search Console first-party data.

## Executive summary

| Category | Weight | Score | Status |
|---|---|---|---|
| Technical SEO | 22 % | 81 | scored |
| Content Quality | 23 % | 78 | scored |
| On-Page SEO | 20 % | 87.5 | scored |
| Schema / Structured Data | 10 % | 96 | scored |
| AI Search Readiness | 10 % | 91 | scored |
| Performance (CWV) | 10 % | — | not assessed: PSI rate-limited, no CrUX key |
| Images | 5 % | — | not assessed: no image pass run today |
| **Composite (weights renormalised over 85 %)** | | **85 / 100** | scored categories cover 85 % ≥ 60 % threshold |

Change since 27 September (92): the drop is mostly new findings, not regressions. Fixed since September: `.md` URLs removed from the sitemap, `llms.txt` / `llms-full.txt` published, all 97 live URLs in the sitemap. New today: sitemap drift has returned on the branch (18 unlisted dental suburb pages), identical `lastmod` values, the one-clinic thin-page pattern quantified (70 of 99 pages ≤ 2 clinics), a "Verified / AHPRA Unverified" wording conflict, and `data-nosnippet` absent.

### Top 5 issues
1. **Sitemap drift is structural** (T1, T2). 18 dental suburb pages unlisted on the branch; all `lastmod` values identical. No generator exists.
2. **70 of 99 dental pages list ≤ 2 clinics** (C1). The SERP answers the query; the page has little reason to be clicked.
3. **Trust wording conflict on YMYL pages** (O2). "Verified Clinics" in the hero vs "AHPRA Unverified" on 96 of 99 pages' cards.
4. **Undifferentiated titles** (O1). No clinic count, hours, Saturday or freshness signal; single-clinic pages omit the clinic name.
5. **`llms.txt` omits the 101 suburb concepts** (A1), the asset AI agents most need.

### Top 5 quick wins
1. Add `data-nosnippet` to every breadcrumb `<nav>` (99 dental + 12 hubs) and reconcile the hero label to "Checked {date}". Proposed in `proposed-diffs/02`, `/10`, `/07`.
2. Run the proposed `build-sitemap.mjs` (tested: 115 URLs, 99 distinct per-URL dates) and wire it into the nightly job via `npm run seo:build`.
3. Run the proposed `build-llms.mjs` (tested: 12 core + 101 dental concepts).
4. ~~Add `type:` to `docs/medical/dental/index.md`~~ — withdrawn: OKF reserves `index.md` as frontmatter-free, so the file was already conformant.
5. Add `<link rel="alternate" type="text/markdown">` to every `<head>` (backfill script does this).

## Technical SEO (81)
See `findings/technical.md`. Crawlability and status codes are clean (97/97 HTTP 200, self-canonicals, robots open to all major crawlers). The defects are governance: sitemap and llms files are hand-maintained artefacts in an otherwise generated system. No OKF conformance breach (an earlier note about `index.md` was withdrawn), one slug anomaly (`bondi-junction-2022`). Security headers remain impossible on GitHub Pages without a proxy.

## Content Quality (78)
See `findings/content.md`. Factual quality is high (no filler, dated sources, strict no-fabrication rules honoured). The weakness is quantity per page: 44 one-clinic and 26 two-clinic pages whose unique content is a few lines surrounded by shared boilerplate. Verification freshness is slipping (oldest concept checked 2 April 2026) because the generator only adds suburbs and never revisits.

## On-Page SEO (87.5)
See `findings/on-page.md`. Headings, descriptions and canonicals are correct. Titles are correct but inert. The "Verified" wording must be reconciled before any title change, otherwise the new titles inherit the ambiguity. The breadcrumb-as-snippet problem is unverified (no Search Console) but cheap to pre-empt.

## Schema (96)
See `findings/schema.md`. Already strong and strictly fact-grounded. Add `ItemList` and `Dataset.distribution`; expect no FAQ rich results.

## AI Search Readiness (91)
See `findings/ai-readiness.md`. Access and format are right; indexing of the suburb concepts and a head-level alternate link are missing.

## Performance — not assessed
See `findings/performance.md`. September lab figures (LCP < 0.5 s, CLS ≈ 0) are reference only.

## Additional findings (unscored)
See `findings/additional.md`: domain age 7 months, not in Common Crawl rankings, no GSC/GA4 credentials, and the §7 no-clinic-link policy as the CTR ceiling on one-clinic pages.

## Verification of proposed scripts
Run on a scratch copy of the repository (not on the working tree), 2026-10-28:
- `backfill-dental-pages.mjs`: 99 / 99 pages rewritten, 0 skipped; all 99 JSON-LD blocks parse; longest title 60 chars before brand; longest description 143 chars; `data-nosnippet`, `ItemList`, head alternate link, nav badge, reconciled hero label and answer-first paragraph present on 99 / 99; no page still reads "Verified Clinics".
- `build-sitemap.mjs`: 115 URLs (97 live + 18 unlisted dental suburbs), 1 file, 99 distinct `lastmod` values.
- `build-llms.mjs`: 12 core + 101 dental concepts; `llms-full.txt` 717 KB.
