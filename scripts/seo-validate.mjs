#!/usr/bin/env node
// scripts/seo-validate.mjs — run from the repo root: `npm run seo:validate`
//
// Release gate for the generated site. Every check here exists because the defect it
// catches actually shipped (or nearly shipped) once; see the "Lessons" note in
// HTML_template.md §14. The nightly job must not push when this exits non-zero, and CI
// (.github/workflows/seo-validate.yml) runs it on every pull request.
//
// Checks
//  1. Dental pages: JSON-LD parses; no unfilled template placeholders; clinic cards = source
//     clinics = hero-label count.
//  2. Claims vs source: "N with confirmed opening hours" and "N open on Saturdays" never exceed
//     what the source supports (disputed schedules and closed/appointment-only Saturdays excluded).
//  3. Snippet control: data-nosnippet only on <span>, <div> or <section> (Google ignores it
//     elsewhere); every breadcrumb <nav> sits inside a data-nosnippet wrapper.
//  4. Hub: every suburb directory has exactly one hub entry and every hub entry has a directory.
//  5. sitemap.xml: well-formed shape, every <loc> exists on disk, every indexable page is listed, no
//     duplicates, valid per-URL lastmod (not one date for everything). Pages matching SITEMAP_SKIP
//     (scripts/sitemap-policy.mjs) must not be listed.
//  6. llms.txt / llms-full.txt: every australia.md URL exists on disk; no relative Markdown links
//     in llms-full.txt (bodies are concatenated, so relative links would resolve wrongly).
//  8. Internal <a href> links are root-relative and point to a file that exists.
//  9. The national dental-cost block (CDBS, ADA items) shows only figures from data/medicare-constants.json,
//     with its verification date, ADA items labelled as ADA and paired with their 88-prefixed CDBS item.
// 12. No unverified "AHPRA-registered" / "verified" claims about clinics or dentists.
// 13. No FAQPage JSON-LD (FAQ rich results were removed from Google Search in May 2026).
// 11. Every nav version badge equals v{package.json version}.
// 10. The clinic comparison table and the "services listed" clause match the page's own clinic cards,
//     and nothing claims AHPRA registration.
// 14. Every dental page carries exactly one directory disclaimer inside <main> (not advice, no
//     bookings, mailto correction link) and it makes no "independent"/"not affiliated" claim.
//  7. OKF bundle (docs/): every non-reserved .md has frontmatter with a non-empty `type`;
//     index.md/log.md carry no frontmatter, except an `okf_version`-only block on docs/index.md.
// 15. /favicon.ico exists and the homepage links it; every indexable page has exactly one static
//     <h1> (outside <script>) and a twitter:card meta tag.
// 17. Live clinic website links: only the owner-approved clinics (HTML_template.md §7) carry
//     <a class="btn-view-profile">, with the approved URL; every other card keeps the disabled button.
//     A page regeneration dropped both approved links (2026-11-21); this keeps them from vanishing again.
// 16. Markdown tables in docs/: every row has the header's cell count. An unescaped | inside a cell
//     splits it, and the page generator then leaks the stray | into the HTML (belmore, 2026-11-21).
import { readFileSync, readdirSync, existsSync, statSync } from 'node:fs';
import { join, relative } from 'node:path';
import { SITEMAP_SKIP } from './sitemap-policy.mjs';
import { isGitIgnored } from './git-ignored.mjs';

const ROOT = process.cwd();
const ORIGIN = 'https://australia.md';
const DENTAL = join(ROOT, 'medical/dental');
const DOCS = join(ROOT, 'docs');
const failures = [];
const fail = (check, where, msg) => failures.push(`[${check}] ${where}: ${msg}`);
const read = (p) => readFileSync(p, 'utf8');

const HAS_TIME = /\d\s*(?:am|pm)|\d{1,2}:\d{2}/i;
const DISPUTED = /\b(?:conflict\w*|varied|vary|varies|differ\w*|inconsisten\w*|discrepan\w*)\b/i;
const satOpen = (h) => h.split(/[·;|,]/).some((s) => /\bSat(?:urday)?s?\b/i.test(s) && HAS_TIME.test(s) && !/appointment|closed|not confirmed/i.test(s));

const EXCLUDE = /^(node_modules|dist|_to_delete|australia\.md-audit|debugImage|worker|src|specs|docs|scripts)(\/|$)/;
function pages(dir = ROOT, out = []) {
  for (const n of readdirSync(dir)) {
    const p = join(dir, n), rel = relative(ROOT, p);
    if (n.startsWith('.') || EXCLUDE.test(rel) || isGitIgnored(rel)) continue;
    if (statSync(p).isDirectory()) pages(p, out); else if (n === 'index.html') out.push(rel);
  }
  return out;
}
const allPages = pages();
const urlOf = (rel) => (rel === 'index.html' ? `${ORIGIN}/` : `${ORIGIN}/${rel.replace(/index\.html$/, '')}`);
const isNoindex = (rel) => /<meta\b(?=[^>]*\bname=["']robots["'])[^>]*\bcontent=["'][^"']*\bnoindex\b/i.test(read(join(ROOT, rel)));

// ── 1 + 2: dental pages vs their sources ────────────────────────────────────
const slugs = readdirSync(DENTAL).filter((d) => existsSync(join(DENTAL, d, 'index.html'))).sort();
for (const slug of slugs) {
  const where = `medical/dental/${slug}`;
  const html = read(join(DENTAL, slug, 'index.html'));
  const ld = html.match(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/);
  if (!ld) fail('1', where, 'no JSON-LD block');
  else { try { JSON.parse(ld[1]); } catch (e) { fail('1', where, `JSON-LD does not parse (${e.message})`); } }
  const ph = html.match(/\{(?:Suburb|STATE|Postcode|N|Clinic Name|suburb-slug|meta-description|LGA|YYYY-MM-DD)\}/);
  if (ph) fail('1', where, `unfilled placeholder ${ph[0]}`);

  const md = readdirSync(join(DOCS, 'medical/dental')).find((f) => new RegExp(`^${slug}-[a-z]{2,3}\\.md$`).test(f));
  if (!md) { fail('1', where, 'no OKF source .md'); continue; }
  const src = read(join(DOCS, 'medical/dental', md));
  const sections = src.split(/^### \d+\. /m).slice(1);
  const hours = sections.map((s) => (s.match(/\*\*Hours\*\*\s*\|\s*([^|\n]*)/) || [])[1] || '');
  const cards = (html.match(/<article\b[^>]*class="clinic-card\b/g) || []).length;
  if (cards !== sections.length) fail('1', where, `${cards} clinic cards but source lists ${sections.length}`);
  const label = (html.match(/class="verified-label"[^>]*>(\d+) Clinics?/) || [])[1];
  if (label && Number(label) !== cards) fail('1', where, `hero label says ${label} clinics, page has ${cards}`);

  const answer = (html.match(/<p class="listing-answer">([\s\S]*?)<\/p>/) || [, ''])[1].replace(/<[^>]+>/g, '');
  const okHours = hours.filter((h) => HAS_TIME.test(h) && !DISPUTED.test(h)).length;
  const okSat = hours.filter((h) => !DISPUTED.test(h) && satOpen(h)).length;
  const claimedH = Number((answer.match(/(\d+) with confirmed opening hours/) || [])[1] || (/with confirmed opening hours/.test(answer) ? 1 : 0));
  const claimedS = Number((answer.match(/(\d+) open on Saturdays/) || [])[1] || (/including Saturday hours/.test(answer) ? 1 : 0));
  if (claimedH > okHours) fail('2', where, `claims ${claimedH} clinic(s) with confirmed hours; source supports ${okHours}`);
  if (claimedS > okSat) fail('2', where, `claims ${claimedS} clinic(s) open on Saturdays; source supports ${okSat}`);
}

// ── 3: snippet control (site-wide) ──────────────────────────────────────────
for (const rel of allPages) {
  const html = read(join(ROOT, rel));
  for (const m of html.matchAll(/<([a-z][a-z0-9-]*)\b[^>]*\bdata-nosnippet\b[^>]*>/gi)) {
    if (!['span', 'div', 'section'].includes(m[1].toLowerCase())) fail('3', rel, `data-nosnippet on <${m[1]}> is ignored by Google (use span/div/section)`);
  }
  for (const m of html.matchAll(/<nav\b(?=[^>]*aria-label="Breadcrumb")[^>]*>/g)) {
    if (!/<(?:div|span|section)\b[^>]*\bdata-nosnippet\b[^>]*>\s*$/.test(html.slice(Math.max(0, m.index - 120), m.index))) fail('3', rel, 'breadcrumb <nav> is not inside a data-nosnippet wrapper');
  }
  for (const [what, re] of [['site header', /<header\b(?=[^>]*(?:id="main-header"|class="[^"]*\b(?:nav-bar|site-header)\b))[^>]*>/g], ['site footer', /<footer\b(?=[^>]*(?:id="main-footer"|class="[^"]*\b(?:footer|site-footer)\b))[^>]*>/g]]) {
    for (const m of html.matchAll(re)) if (!/<(?:div|span|section)\b[^>]*\bdata-nosnippet\b[^>]*>\s*$/.test(html.slice(Math.max(0, m.index - 120), m.index))) fail('3', rel, `${what} is not inside a data-nosnippet wrapper`);
  }
}

// ── 4: hub completeness ─────────────────────────────────────────────────────
const hub = read(join(DENTAL, 'index.html'));
const hubLinks = [...hub.matchAll(/<a\b(?=[^>]*class="suburb-dir-link")[^>]*\bhref="(?:\/medical\/dental\/)?([a-z0-9-]+)\/"/g)].map((m) => m[1]);
for (const s of slugs) { const n = hubLinks.filter((h) => h === s).length; if (n !== 1) fail('4', 'medical/dental/index.html', `${s} appears ${n} times in the hub list (expected 1)`); }
for (const h of new Set(hubLinks)) if (!slugs.includes(h)) fail('4', 'medical/dental/index.html', `hub links to ${h}/ which has no page`);

// ── 5: sitemap ──────────────────────────────────────────────────────────────
const sm = read(join(ROOT, 'sitemap.xml'));
if (!/^<\?xml[^>]*\?>\s*<(urlset|sitemapindex)\b/.test(sm) || (sm.match(/<url>/g) || []).length !== (sm.match(/<\/url>/g) || []).length) fail('5', 'sitemap.xml', 'not a well-formed urlset/sitemapindex');
const locs = [...sm.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => m[1]);
const lastmods = [...sm.matchAll(/<lastmod>([^<]+)<\/lastmod>/g)].map((m) => m[1]);
if (new Set(locs).size !== locs.length) fail('5', 'sitemap.xml', 'duplicate <loc> entries');
for (const loc of locs) {
  if (!loc.startsWith(`${ORIGIN}/`)) { fail('5', 'sitemap.xml', `foreign URL ${loc}`); continue; }
  const path = loc.slice(ORIGIN.length + 1);
  if (path.endsWith('.md') || !existsSync(join(ROOT, path, path === '' ? 'index.html' : 'index.html'))) fail('5', 'sitemap.xml', `${loc} has no index.html on disk${path.endsWith('.md') ? ' (raw .md does not belong in the sitemap)' : ''}`);
}
for (const rel of allPages) {
  const listed = locs.includes(urlOf(rel));
  const noindex = isNoindex(rel);
  const skipped = SITEMAP_SKIP.test(rel);
  if (noindex && listed) fail('5', 'sitemap.xml', `${urlOf(rel)} is marked noindex but is listed`);
  else if (skipped && listed) fail('5', 'sitemap.xml', `${urlOf(rel)} matches SITEMAP_SKIP (scripts/sitemap-policy.mjs) but is listed`);
  if (!noindex && !skipped && !listed) fail('5', 'sitemap.xml', `${urlOf(rel)} is missing`);
}
if (lastmods.some((d) => !/^\d{4}-\d{2}-\d{2}$/.test(d))) fail('5', 'sitemap.xml', 'lastmod not in YYYY-MM-DD form');
if (locs.length > 10 && new Set(lastmods).size < 2) fail('5', 'sitemap.xml', 'every URL has the same lastmod (Google ignores that)');

// ── 6: llms files ───────────────────────────────────────────────────────────
for (const f of ['llms.txt', 'llms-full.txt']) {
  const t = read(join(ROOT, f));
  for (const u of new Set([...t.matchAll(/https:\/\/australia\.md\/([^\s)"'<>]*)/g)].map((m) => m[1].replace(/[.,;:]+$/, '')))) {
    const p = u.split('#')[0];
    const ok = p === '' || existsSync(join(ROOT, p)) && (p.endsWith('/') ? existsSync(join(ROOT, p, 'index.html')) : true);
    if (!ok) fail('6', f, `links to https://australia.md/${u}, which does not exist`);
  }
}
const full = read(join(ROOT, 'llms-full.txt'));
const relLinks = [...full.matchAll(/\]\(([^)\s]+)/g)].map((m) => m[1]).filter((h) => !/^(?:[a-z][a-z0-9+.-]*:|#|\/)/i.test(h));
if (relLinks.length) fail('6', 'llms-full.txt', `${relLinks.length} relative link(s), e.g. ${relLinks[0]}`);

// ── 7: OKF bundle conformance ───────────────────────────────────────────────
function mdFiles(dir, out = []) { for (const n of readdirSync(dir)) { const p = join(dir, n); if (statSync(p).isDirectory()) mdFiles(p, out); else if (n.endsWith('.md')) out.push(p); } return out; }
for (const f of mdFiles(DOCS)) {
  const rel = relative(ROOT, f), name = rel.split('/').pop();
  const raw = read(f);
  const fm = raw.match(/^---\r?\n([\s\S]*?)\r?\n---/);
  if (name === 'index.md' || name === 'log.md') {
    if (!fm) continue;
    const keys = [...fm[1].matchAll(/^(\w+):/gm)].map((m) => m[1]);
    if (!(rel === 'docs/index.md' && keys.every((k) => k === 'okf_version'))) fail('7', rel, 'reserved file must not carry frontmatter (only okf_version on the bundle-root index.md)');
    continue;
  }
  if (!fm) { fail('7', rel, 'no YAML frontmatter'); continue; }
  if (!/^type:\s*"?[^"\s][^"\n]*"?\s*$/m.test(fm[1])) fail('7', rel, 'frontmatter has no non-empty `type`');
}

// ── 8: internal links are root-relative and resolve ─────────────────────────
// Bing resolves relative links against the slash-less page URL, which turned hub links into ~49
// /medical/{suburb} 404s and /medical/'s "dental/" into /dental (Oct 2026).
for (const rel of [...allPages, ...(existsSync(join(ROOT, '404.html')) ? ['404.html'] : [])]) {
  const html = read(join(ROOT, rel));
  const seen = new Set();
  for (const m of html.matchAll(/<a\b[^>]*?\bhref="([^"]*)"/g)) {
    const href = m[1];
    if (!href || seen.has(href) || /^(?:[a-z][a-z0-9+.-]*:|#)/i.test(href)) continue;
    seen.add(href);
    if (!href.startsWith('/')) { fail('8', rel, `relative link href="${href}" — use a root-relative path`); continue; }
    const path = decodeURI(href.split(/[?#]/)[0]);
    if (!existsSync(path.endsWith('/') ? join(ROOT, path, 'index.html') : join(ROOT, path))) fail('8', rel, `internal link ${href} points to nothing on disk`);
  }
}

// ── 9: national dental-cost reference block matches data/medicare-constants.json ──
// The block may only state figures from the constants file (each with a source and date), must
// label ADA item numbers as ADA (not Medicare) and pair each with its 88-prefixed CDBS item.
const KFILE = join(ROOT, 'data/medicare-constants.json');
const K = existsSync(KFILE) ? JSON.parse(read(KFILE)) : null;
if (!K) fail('9', 'data/medicare-constants.json', 'missing');
else {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(K.last_verified || '')) fail('9', 'data/medicare-constants.json', 'last_verified must be YYYY-MM-DD');
  for (const sec of ['cdbs', 'ada_items']) if (!(K[sec]?.sources || []).length || K[sec].sources.some((s) => !/^https:\/\//.test(s.url))) fail('9', 'data/medicare-constants.json', `${sec} needs https sources`);
  for (const i of K.ada_items?.items || []) if (i.cdbs !== `88${i.ada}`) fail('9', 'data/medicare-constants.json', `ADA ${i.ada} must map to CDBS 88${i.ada}, not ${i.cdbs}`);
  const allowed = new Set((K.cdbs?.caps || []).map((c) => '$' + Number(c.amount_aud).toLocaleString('en-AU')));
  // Suburb pages carry only a short link block (no figures) — the shared table lives once on the costs page.
  for (const slug of slugs) {
    const where = `medical/dental/${slug}`;
    const blk = (read(join(DENTAL, slug, 'index.html')).match(/<!-- dental-reference:start[\s\S]*?<!-- dental-reference:end -->/) || [''])[0];
    if (!blk) { fail('9', where, 'dental-costs link block missing'); continue; }
    if (!blk.includes('href="/medical/dental-costs/"')) fail('9', where, 'link block must link /medical/dental-costs/');
    if (/\$\d|<table/.test(blk)) fail('9', where, 'suburb pages must not repeat the national cost table or figures (it lives on /medical/dental-costs/)');
  }
  const COSTS = 'medical/dental-costs/index.html';
  if (!existsSync(join(ROOT, COSTS))) fail('9', COSTS, 'missing — run npm run seo:build');
  else {
    const page = read(join(ROOT, COSTS));
    const blk = (page.match(/<!-- dental-reference:start[\s\S]*?<!-- dental-reference:end -->/) || [''])[0];
    if (!blk) fail('9', COSTS, 'national dental-cost reference block missing');
    for (const amt of page.replace(/<script[\s\S]*?<\/script>/g, '').match(/\$\d[\d,]*/g) || []) if (!allowed.has(amt)) fail('9', COSTS, `amount ${amt} is not in data/medicare-constants.json`);
    if (!blk.includes(`datetime="${K.last_verified}"`)) fail('9', COSTS, 'reference block does not show the constants last_verified date');
    // "They are not Medicare item numbers" is the correct statement; anything else calling them Medicare codes fails.
    if (/(?<!not )Medicare (?:standard|item) (?:code|number)/i.test(blk)) fail('9', COSTS, 'ADA item numbers must not be called Medicare codes');
    for (const i of K.ada_items.items) if (!new RegExp(`<th scope="row">${i.ada}</th><td>[^<]*</td><td>${i.cdbs}</td>`).test(blk)) fail('9', COSTS, `ADA ${i.ada} / CDBS ${i.cdbs} row missing or altered`);
  }
}

// ── 10: comparison table and services clause agree with the page's own clinic cards ──
for (const slug of slugs) {
  const where = `medical/dental/${slug}`;
  const html = read(join(DENTAL, slug, 'index.html'));
  const cards = [...html.matchAll(/<article\b(?=[^>]*class="clinic-card)[^>]*>([\s\S]*?)<\/article>/g)].map((m) => ({
    name: ((m[1].match(/class="clinic-name"[^>]*>([^<]+)</) || [])[1] || '').trim(),
    prac: [...m[1].matchAll(/class="practitioner-name"[^>]*>([^<]+)</g)].map((x) => x[1].trim()),
    svc: [...m[1].matchAll(/class="service-chip"[^>]*>([^<]+)</g)].map((x) => x[1].trim()),
  }));
  const cmp = (html.match(/<!-- clinic-compare:start[\s\S]*?<!-- clinic-compare:end -->/) || [''])[0];
  if (cards.length >= 2 && !cmp) fail('10', where, 'comparison table missing (page has 2+ clinics)');
  if (cards.length < 2 && cmp) fail('10', where, 'comparison table present on a single-clinic page');
  if (cmp) {
    const rows = [...cmp.matchAll(/<tr><th scope="row"><a href="#clinic-\d+">([^<]+)<\/a><\/th><td>([^<]*)<\/td><td>([\s\S]*?)<\/td><\/tr>/g)];
    if (rows.length !== cards.length) fail('10', where, `comparison table has ${rows.length} rows for ${cards.length} clinics`);
    rows.forEach((r, i) => {
      const c = cards[i]; if (!c) return;
      if (r[1].trim() !== c.name) fail('10', where, `row ${i + 1} names "${r[1]}" but card ${i + 1} is "${c.name}"`);
      if (c.svc.length && r[2] !== c.svc.join(', ')) fail('10', where, `row ${i + 1} services differ from the card`);
      if (c.prac.length && r[3] !== c.prac.join(', ')) fail('10', where, `row ${i + 1} practitioners differ from the card`);
      if (!c.prac.length && !/AHPRA register/.test(r[3])) fail('10', where, `row ${i + 1} must point to the AHPRA register when no practitioner is named`);
    });
    if (/AHPRA[- ]registered|AHPRA[- ]verified/i.test(cmp)) fail('10', where, 'comparison table must not claim AHPRA registration (no source states AHPRA Verified: Yes)');
  }
  const ans = (html.match(/<p class="listing-answer">([\s\S]*?)<\/p>/) || [, ''])[1].replace(/<[^>]+>/g, '');
  const sm = ans.match(/Services listed by (?:this clinic|these clinics) include (.+?)\. Clinic details/);
  if (sm) {
    // Remove every service the cards list (longest first, since labels can contain "and"); only separators may remain.
    const chips = [...new Set(cards.flatMap((c) => c.svc.map((x) => x.replace(/&amp;/g, '&').toLowerCase())))].sort((a, b) => b.length - a.length);
    let rest = sm[1].replace(/&amp;/g, '&').toLowerCase();
    for (const ch of chips) rest = rest.split(ch).join(' ');
    if (rest.replace(/,|\band\b|\s/g, '') !== '') fail('10', where, `services clause names something no clinic card lists ("${rest.replace(/\s+/g, ' ').trim()}")`);
  }
}

// ── 11: one site version, from package.json ──────────────────────────────────
// Badges were hand-typed and drifted (v2.0 home, v2.4.1 dental, v1.1.0 categories) while the
// real release was 2.0.0. package.json "version" is now the only source.
const SITE_VERSION = JSON.parse(read(join(ROOT, 'package.json'))).version;
if (!/^\d+\.\d+\.\d+$/.test(SITE_VERSION || '')) fail('11', 'package.json', `version "${SITE_VERSION}" is not semver`);
for (const rel of allPages) {
  for (const m of read(join(ROOT, rel)).matchAll(/<span\b[^>]*class="nav-badge"[^>]*>([^<]*)<\/span>/g)) {
    if (m[1].trim() !== `v${SITE_VERSION}`) fail('11', rel, `version badge "${m[1].trim()}" — must be v${SITE_VERSION} (package.json)`);
  }
}

// ── 12: no unverified AHPRA registration claims ──────────────────────────────
// No source says "AHPRA Verified: Yes"; calling clinics/dentists "AHPRA-registered" or "verified" is a
// factual claim the data cannot support (older meta descriptions and JSON-LD did exactly that).
for (const rel of allPages.filter((r) => r.startsWith('medical/'))) {
  const html = read(join(ROOT, rel));
  const slug = (rel.match(/^medical\/dental\/([^/]+)\/index\.html$/) || [])[1];
  const src = slug && readdirSync(join(DOCS, 'medical/dental')).find((f) => new RegExp(`^${slug}-[a-z]{2,3}\\.md$`).test(f));
  if (src && /AHPRA Verified:\s*Yes/i.test(read(join(DOCS, 'medical/dental', src)))) continue;
  const hit = html.match(/\bAHPRA[- ](?:registered|verified)\b|\bverified AHPRA\b/i);
  if (hit) fail('12', rel, `claims "${hit[0]}" but no source states AHPRA Verified: Yes`);
}

// ── 13: no FAQPage JSON-LD (Google removed FAQ rich results in May 2026) ─────────
for (const rel of allPages) if (/"@type":\s*"FAQPage"/.test(read(join(ROOT, rel)))) fail('13', rel, 'FAQPage JSON-LD is no longer used by Google Search; keep the visible FAQ and drop the markup');

// ── 14: directory disclaimer + correction link on every dental page ────────────
// Pages stated data freshness but never the site's role (reference only, not advice, no bookings),
// and gave practitioners no way to report an error.
for (const slug of slugs) {
  const where = `medical/dental/${slug}/index.html`;
  const html = read(join(DENTAL, slug, 'index.html'));
  const blocks = html.match(/<!-- listing-disclaimer:start[\s\S]*?<!-- listing-disclaimer:end -->/g) || [];
  if (blocks.length !== 1) { fail('14', where, `${blocks.length} directory disclaimer blocks (expected 1; run npm run seo:build)`); continue; }
  const b = blocks[0];
  const main = html.match(/<main\b[^>]*>([\s\S]*?)<\/main>/);
  if (!main || !main[1].includes(b)) fail('14', where, 'directory disclaimer must sit inside <main>, after the clinic cards');
  if (!/not medical or dental advice/.test(b)) fail('14', where, 'disclaimer must state the page is not medical or dental advice');
  if (!/does not take bookings/.test(b)) fail('14', where, 'disclaimer must state that Australia.md does not take bookings');
  if (!/href="mailto:corrections@australia\.md\?subject=[^"]+"/.test(b)) fail('14', where, 'correction link must be a mailto:corrections@australia.md link with a subject');
  const claim = b.match(/\b(?:independent|not affiliated|unaffiliated|no affiliation)\b/i);
  if (claim) fail('14', where, `disclaimer must not claim "${claim[0]}" (state only checkable facts about the site's role)`);
}

// ── 15: site favicon; static H1 and Twitter Card on every indexable page ───────
// The site shipped with no favicon at all (/favicon.ico 404), and the Fable 5.2 road-rules game
// rendered its only <h1> from JavaScript, so crawlers saw a page with no H1 and no Twitter Card
// (SE Ranking audit, Nov 2026).
if (!existsSync(join(ROOT, 'favicon.ico'))) fail('15', 'favicon.ico', 'missing at the site root (browsers and crawlers request /favicon.ico)');
if (!/<link\b(?=[^>]*\brel="(?:shortcut )?icon")[^>]*\bhref="\/favicon\.ico"/.test(read(join(ROOT, 'index.html')))) fail('15', 'index.html', 'homepage needs <link rel="icon" href="/favicon.ico">');
for (const rel of allPages) {
  if (isNoindex(rel)) continue;
  const html = read(join(ROOT, rel)).replace(/<script\b[\s\S]*?<\/script>/gi, '');
  const h1 = (html.match(/<h1\b/gi) || []).length;
  if (h1 !== 1) fail('15', rel, `${h1} <h1> elements in the static HTML (expected exactly 1; script-rendered headings do not count)`);
  if (!/<meta\b(?=[^>]*\bname="twitter:card")[^>]*\bcontent="[^"]+"/.test(html)) fail('15', rel, 'no <meta name="twitter:card">');
}

// ── 16: Markdown tables in docs/ have a consistent cell count ──────────────────
// GFM splits a row on every unescaped |, even inside a code span; the dental page parser
// (scripts/dental-pages/a.py) splits on every | as well.
const cells = (line) => line.trim().replace(/^\|/, '').replace(/(?<!\\)\|$/, '').split(/(?<!\\)\|/).length;
const SEP = /^\s*\|?\s*:?-{3,}:?\s*(\|\s*:?-{3,}:?\s*)*\|?\s*$/;
for (const f of mdFiles(DOCS)) {
  const rel = relative(ROOT, f), lines = read(f).split('\n');
  let fence = false;
  for (let i = 0; i < lines.length; i++) {
    if (/^\s*```/.test(lines[i])) fence = !fence;
    if (fence || !/^\s*\|/.test(lines[i]) || !SEP.test(lines[i + 1] || '')) continue;
    const n = cells(lines[i]);
    let j = i + 2;
    for (; j < lines.length && /^\s*\|/.test(lines[j]); j++) {
      const m = cells(lines[j]);
      if (m !== n) fail('16', `${rel}:${j + 1}`, `table row has ${m} cells, header has ${n} (an unescaped | inside a cell?)`);
    }
    i = j - 1;
  }
}

// ── 17: owner-approved clinic website links (HTML_template.md §7) ────────────
const APPROVED_LINKS = { chatswood: { 'K Family Dental': 'https://kfamilydental.com.au' }, 'blackburn-3130': { 'Smile To Go': 'https://smiletogo.com.au' } };
for (const slug of slugs) {
  const where = `medical/dental/${slug}`, approved = APPROVED_LINKS[slug] || {}, seen = new Set();
  for (const card of read(join(DENTAL, slug, 'index.html')).match(/<article\b[^>]*class="clinic-card\b[\s\S]*?<\/article>/g) || []) {
    const name = (card.match(/<h2 class="clinic-name">([^<]*)<\/h2>/) || [, ''])[1].replace(/&amp;/g, '&').trim();
    const href = (card.match(/<a\b(?=[^>]*class="btn-view-profile")[^>]*\bhref="([^"]*)"/) || [])[1];
    if (approved[name]) {
      seen.add(name);
      if (href !== approved[name]) fail('17', where, `${name} must link ${approved[name]} from its Visit Website button (owner-approved, HTML_template.md §7); found ${href || 'the disabled button'}`);
    } else if (href) fail('17', where, `${name} has a live website link (${href}) but is not an owner-approved exception (HTML_template.md §7)`);
  }
  for (const name of Object.keys(approved)) if (!seen.has(name)) fail('17', where, `owner-approved clinic ${name} has no card on this page`);
}

// ── 18: dental meta description (HTML_template.md §2) ───────────────────────
// Casino (Nov 2026) shipped "6 dental clinics in Casino NSW 2470." with no clinic name, because the
// generator dropped every name when " and more." did not fit. The description must be ≤155 chars,
// identical in description / og:description / twitter:description, and name at least one clinic.
const ent = (s) => s.replace(/&amp;/g, '&').replace(/&quot;/g, '"').replace(/&#39;|&#x27;/g, "'").replace(/&lt;/g, '<').replace(/&gt;/g, '>');
const metaOf = (html, attr, key) => (html.match(new RegExp(`<meta\\b(?=[^>]*\\b${attr}="${key}")[^>]*\\bcontent="([^"]*)"`)) || [])[1];
for (const slug of slugs) {
  const where = `medical/dental/${slug}`, html = read(join(DENTAL, slug, 'index.html'));
  const d = metaOf(html, 'name', 'description'), og = metaOf(html, 'property', 'og:description'), tw = metaOf(html, 'name', 'twitter:description');
  if (d === undefined) { fail('18', where, 'no meta description'); continue; }
  if (og !== d || tw !== d) fail('18', where, 'description, og:description and twitter:description differ');
  const text = ent(d);
  if ([...text].length > 155) fail('18', where, `meta description is ${[...text].length} chars (max 155)`);
  const names = [...html.matchAll(/<h2 class="clinic-name">([^<]*)<\/h2>/g)].map((m) => ent(m[1]).trim());
  if (names.length && !names.some((n) => text.includes(n))) fail('18', where, 'meta description names no clinic from the page');
  // Box Hill 3128 and Blackburn 3130 (VIC) shipped "… NSW 3128." because the generator hard-coded NSW.
  const mdf = readdirSync(join(DOCS, 'medical/dental')).find((f) => new RegExp(`^${slug}-[a-z]{2,3}\\.md$`).test(f));
  const fm = mdf ? (read(join(DOCS, 'medical/dental', mdf)).match(/^---\n([\s\S]*?)\n---/) || [, ''])[1] : '';
  const st = (fm.match(/^state:\s*"?([a-z]{2,3})"?\s*$/mi) || [])[1], pc = (fm.match(/^postcode:\s*"?(\d{4})"?\s*$/m) || [])[1];
  if (st && pc && !text.includes(` ${st.toUpperCase()} ${pc}`)) fail('18', where, `meta description does not say "${st.toUpperCase()} ${pc}" (source state/postcode)`);
}

// ── Report ──────────────────────────────────────────────────────────────────
if (failures.length) {
  console.log(`seo:validate FAILED — ${failures.length} problem(s):`);
  for (const f of failures) console.log('  ' + f);
  process.exit(1);
}
console.log(`seo:validate passed — ${slugs.length} dental pages, ${allPages.length} site pages, ${locs.length} sitemap URLs checked.`);
