# Performance (CWV) — not assessed (2026-10-28)

PageSpeed Insights returned "PSI rate limit exceeded (240 QPM / 25,000 QPD)" for both strategies (`evidence/performance-pagespeed.json`) and no CrUX API key is configured (`google_auth.py --check` → tier −1). The category is dropped from today's composite and its weight renormalised.

Reference only (September 2026 Playwright lab run, unscored today): LCP 456 ms desktop / 464 ms mobile, CLS 0.004 / 0.000, TTFB 9 ms, 6.8 KB transfer. Nothing in today's proposed diffs adds a blocking resource; the calculator is ~1.5 KB of deferred vanilla JS.
