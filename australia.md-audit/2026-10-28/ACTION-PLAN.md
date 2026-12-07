# Action plan — australia.md (28 October 2026)

Composite 85 / 100. Everything below is proposed; nothing has been applied to the site. Diffs are in `proposed-diffs/`.

## Phase 1 — Week 1 (governance and zero-risk CTR hygiene)
1. **Decide the "verified" vocabulary** (O2). Recommended: "verified" = checked against public sources on a dated day; never "AHPRA-verified". Update `HTML_template.md` §6 label and the brief's title formula accordingly. Owner: project. Effort: 30 min.
2. **Adopt `scripts/build-sitemap.mjs` + `scripts/build-llms.mjs`** and `npm run seo:build` (`proposed-diffs/05`, `/06`, `/11`). Add the command to the nightly agent's post-write step. Effort: 1 h.
3. **Apply titles, descriptions, `data-nosnippet`, head alternate link, nav badge, `ItemList`, the reconciled hero label and the answer-first paragraph** to the 99 existing pages with `scripts/backfill-dental-pages.mjs` (`proposed-diffs/07`, tested 99/99). Append `proposed-diffs/04` to `medical/dental/listing.css` in the same commit, otherwise the new badge and paragraph render unstyled. Review the dry-run title list before the real run. Effort: 1.5 h.
4. **Amend `HTML_template.md`** with `proposed-diffs/01` and `/02` so new pages ship the same way. Effort: 1 h.
5. ~~Fix OKF conformance on `docs/medical/dental/index.md`~~ — withdrawn; `index.md` must stay frontmatter-free under OKF.
6. **Connect Google Search Console** (property + API credentials for `claude-seo`). Without it, no CTR claim can be tested. Effort: 30 min.
7. **Start the re-verification queue now**: the new descriptions print "Checked {date}" in the SERP, so the 14 May-dated and older pages advertise staleness until re-checked. Have the nightly agent alternate "new suburb" with "oldest `last_verified` suburb". Never edit a date without re-checking. Effort: scheduling change.

## Phase 2 — Weeks 2–3 (information gain)
8. **Nearby Suburbs module** (§9a) on every page with ≤ 3 clinics, built from existing frontmatter. This is the real anti-thin fix. Effort: generator rule + backfill, 3 h.
9. **CDBS reference module + estimator** (§9b, `proposed-diffs/03`, `/04`, `/08`). Fill `data/medicare-constants.json` from Services Australia with a `last_verified` date first; the module renders "Verify at source" for any null. Effort: 4 h incl. verification.

## Phase 3 — Month 2 (reach)
10. **Scale page count**, the only impressions lever: raise generator cadence and add a second specialty route before a GP route (which would unlock the MBS module, §9c).
11. **Decide the §7 clinic-link policy** with eyes open: it is the CTR ceiling on one-clinic pages. Options: keep (authority stance), or allow one `nofollow` outbound link per clinic to the AHPRA/Healthdirect profile already cited in the source.
12. **Bilingual glossary** (`proposed-diffs/09`): 5 seed terms, human-reviewed translations, hreflang trio.

## Phase 4 — Ongoing
13. After 28 days of GSC data, compare CTR by title variant (N = 1 vs N ≥ 2 formulas) and by presence of the Nearby module.
14. Re-run `seo_updates.py` before each audit; the rule dataset is already >60 days old.
15. Re-run this audit after Phase 1 to confirm sitemap/llms drift is closed (expect Technical ≥ 90).
