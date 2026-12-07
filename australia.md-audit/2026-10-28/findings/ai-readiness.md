# AI search readiness (GEO) — findings (2026-10-28)

| # | Severity | Confidence | Finding | Evidence |
|---|---|---|---|---|
| A1 | Medium | high | `llms.txt` (2.6 KB) lists the 12 category concepts and the dental hub only. The 101 suburb OKF concepts, the site's largest machine-readable asset, are not indexed for agents. | `llms.txt` live 200; `evidence/llms-txt.json` |
| A2 | Low | high | No `<link rel="alternate" type="text/markdown">` in `<head>`; the only pointer to the source `.md` is a footer link, which many extractors truncate before reaching. | campsie `<head>` |
| A3 | Low | high | `llms.txt` / `llms-full.txt` are hand-maintained with no generator; they will drift exactly as the sitemap did. | no script in `package.json` |

What works: robots.txt explicitly allows GPTBot, ClaudeBot, PerplexityBot, Google-Extended, Applebot-Extended; every page already ships a `rel="alternate" type="text/markdown"` footer link; raw `.md` is served with `content-type: text/markdown`; content leads with extractable, entity-dense sentences.

Note: `llms.txt` is ignored by Google Search; its value is for agent routing and citation, not rankings.
