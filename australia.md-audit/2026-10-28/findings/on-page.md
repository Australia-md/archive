# On-page SEO — findings (2026-10-28)

| # | Severity | Confidence | Finding | Evidence |
|---|---|---|---|---|
| O1 | Medium | high | Dental titles follow one undifferentiated pattern (`Dental Clinics — {Suburb} NSW {Postcode} \| Australia.md`) carrying no decision trigger the data supports (clinic count, hours, Saturday, freshness date). 44 of 99 pages list a single clinic whose name never appears in the title. | all 99 `<title>` tags; `HTML_template.md` §2 |
| O2 | Medium | high | Trust-claim inconsistency on YMYL pages: hero label reads "{N} Verified Clinics · AHPRA Regulated" while the card badge on 96 of 99 pages reads "AHPRA Unverified". 0 of 102 sources contain `AHPRA Verified: Yes`. | `grep -L ahpra-unverified medical/dental/*/index.html` = 3; `grep -l 'AHPRA Verified: Yes' docs/medical/dental/*.md` = 0 |
| O3 | Medium | low | The breadcrumb trail is the first body text on every page and is not excluded from snippets (`data-nosnippet` absent). Google documents that snippets are "primarily created from the page content"; the user reports breadcrumbs appearing as snippets but Search Console is not connected, so this is unverified. | `grep -c data-nosnippet medical/dental/*/index.html` = 0; Google snippet docs fetched 2026-10-28 |
| O4 | Low | high | Two head serialisations exist: 18 pages in template attribute order, 81 pages re-serialised by an HTML parser (alphabetised attributes, `<meta content=… name=…>`). No ranking effect, but any tooling that edits heads must be attribute-order agnostic. | `grep -l 'name="description" content=' …` = 18; `grep -l 'content="[^"]*" name="description"' …` = 81 |

What works: exactly one `<h1>` per page; all 97 live meta descriptions unique and within 120–160 chars (September crawl); descriptions front-load suburb and postcode; no generic anchor text.
