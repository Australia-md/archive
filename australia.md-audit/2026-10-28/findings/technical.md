# Technical SEO — findings (2026-10-28)

Scope: live site (`main`, 97 sitemap URLs, all HTTP 200 per `evidence/crawl.json`) and repository `scheduling-branch` (99 dental directories on disk, 18 uncommitted).

| # | Severity | Confidence | Finding | Evidence |
|---|---|---|---|---|
| T1 | High | high | 18 dental suburb pages exist on disk but are absent from `sitemap.xml` (81 suburb URLs + hub listed vs 99 directories). The September audit found 42 missing. Drift recurs because the sitemap is hand-edited and the nightly generator does not touch it. | `grep -c medical/dental/ sitemap.xml` = 82 (incl. hub); `ls -d medical/dental/*/` = 99; generated sitemap adds exactly 18 dental URLs |
| T2 | Medium | high | All 97 `<lastmod>` values are the identical hand-set date `2026-09-28`. Google ignores lastmod when values are not credible per URL. | `grep -o '<lastmod>[^<]*' sitemap.xml \| uniq -c` → 97 × 2026-09-28 |
| T3 | — | — | **Withdrawn 2026-10-28.** This said `docs/medical/dental/index.md` lacked `type`. That is wrong: OKF (v0.1 §6, v0.2 §8) reserves `index.md` as a frontmatter-free directory listing. The file was conformant; the frontmatter added in commit b0cc3b0 was removed in 4cd6a19. | OKF SPEC v0.1 @4c40ef1 line 278; v0.2 §8 |
| T4 | Low | high | Slug anomaly: directory `medical/dental/bondi-junction-2022/` carries a postcode in the URL, unlike the other 98. | `ls medical/dental` |
| T5 | Low | high | No HSTS, CSP, X-Content-Type-Options or Referrer-Policy headers (GitHub Pages cannot set them). Carried from September; unchanged. | `evidence/robots.json` headers |
| T6 | Info | — | Rule dataset `last_verified` 2026-08-12 is more than 60 days old; recent Google documentation changes may not be reflected. Snippet-control and FAQ-eligibility rules used in this audit were spot-checked live against developers.google.com on 2026-10-28. | `seo_updates.py --since 2025 --json` |

What works: self-referential canonicals on every page; robots.txt allows all major search and AI crawlers with a 1 s crawl delay; zero 4xx/5xx across the 97 live URLs; `.md` URLs no longer in the sitemap (fixed since September); `llms.txt` and `llms-full.txt` now live (HTTP 200).

Not assessed (requires deterministic crawl): orphan pages, internal-link graph, redirect chains, crawl depth.
