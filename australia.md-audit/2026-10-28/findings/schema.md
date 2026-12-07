# Schema / structured data — findings (2026-10-28)

Present on every dental page: `MedicalWebPage` (with nested `BreadcrumbList`), `Dataset`, `FAQPage`, one `Dentist` per clinic with `PostalAddress`, and `telephone` / `openingHoursSpecification` only when the source has them. All sampled JSON-LD parses.

| # | Severity | Confidence | Finding | Evidence |
|---|---|---|---|---|
| S1 | Low | high | No `ItemList` ties the `Dentist` entities to the page as a list; `MedicalWebPage` has no `mainEntity`. | `grep -c ItemList medical/dental/*/index.html` = 0 |
| S2 | Low | high | `Dataset` declares no `distribution`, although a machine-readable `.md` distribution exists for every page. | campsie JSON-LD |
| S3 | Info | — | `FAQPage` markup will not produce SERP rich results: Google limits FAQ rich results to well-known authoritative government and health websites (Search Central changelog, Aug 2023, re-fetched 2026-10-28). Keep for answer engines; do not count on it for CTR. | `fetch/faq.html` |
| S4 | Info | — | Brief asks for `MedicalClinic`/`Physician`; `Dentist` is the correct, more specific subtype and is already used. `geo`, `priceRange`, `aggregateRating` must stay absent — none is in the source. | template §3d |
