# Content quality — findings (2026-10-28)

| # | Severity | Confidence | Finding | Evidence |
|---|---|---|---|---|
| C1 | High | high | 70 of 99 dental pages list one or two clinics (44 × 1, 26 × 2). On a one-clinic page the user's need (name, address, phone) is fully satisfied by the SERP or local pack; the page competes against its own snippet and rich result. | clinic-card count distribution across `medical/dental/*/index.html` |
| C2 | Medium | high | Shared boilerplate (AHPRA verification section, data-sources table, FAQ "How do I verify…", footer) dominates one-clinic pages; the unique-text ratio is low. Adding one more identical module (the CDBS table) lowers it further unless page-specific content (nearby suburbs, clinic-specific facts) is added at the same time. | `evidence/content-macquarie-quality.json` repetition_score 22; template §9 minimum FAQ |
| C3 | Medium | high | Freshness: 14 dental pages and 6 category hubs show "Last verified: May 2026"; the oldest dental concept was checked 2026-04-02. No re-verification queue exists; the generator only adds new suburbs. | `grep -l 'May 2026'`; frontmatter dates |
| C4 | Low | medium | 8 category hubs under 250 words (carried from September; not re-measured today). | September `findings/content.md` |

Guardrail check (brief Task 3): the template already forbids inventing phone, hours, billing, practitioners or languages (§11), and the generated pages comply (e.g. Dr Sam Oh & Associates, Campsie: no `telephone`, no hours in JSON-LD because the source says "Not confirmed").

What works: zero filler and zero generic-AI patterns (quality 94/100 on the sampled page); every fact carries a source table and a dated verification line; no affiliate or commercial content (parasite risk low on all three sampled sections).
