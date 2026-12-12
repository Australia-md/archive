from b import *
import shutil
def render(P,slug,ver):
    S,ST,PC=P['suburb'],P['state'].upper(),P['postcode']; n=len(P['clinics']); v=P['verified']
    sfx=f"{slug}-{P['state']}"; url=f"https://australia.md/medical/dental/{slug}/"
    if n>1: title=f"Dentists in {S} {ST} {PC} — {n} Clinics Compared | Australia.md"
    else:
        title=f"Dentist in {S} {ST} {PC} — {P['clinics'][0]['name']} | Australia.md"
        if len(title)>70: title=f"Dentist in {S} {ST} {PC} — 1 Clinic Listed | Australia.md"
    meta=trunc_meta(P); cl='clinic' if n==1 else 'clinics'
    ld=jsonld(P,slug,title,v)
    pins=[]; cols=min(n,5); rows=(n-1)//cols+1
    for i in range(n):
        r,k=divmod(i,cols); inrow=min(cols,n-r*cols)
        x=200+(k-(inrow-1)/2)*52; y=170+(r-(rows-1)/2)*52
        pins.append(f'        <circle cx="{x:.0f}" cy="{y:.0f}" r="13" fill="#888"/><text x="{x:.0f}" y="{y+4:.0f}" text-anchor="middle" fill="#fff" font-size="11" font-family="Inter, sans-serif" font-weight="600">{i+1}</text>')
    rows_li='\n'.join(f'        <li class="map-clinic-row" data-clinic="{i}">\n          <span class="map-pin-badge">{i}</span>\n          <span class="map-clinic-info">\n            <span class="map-clinic-name">{E(c["name"])}</span>\n            <span class="map-clinic-suburb">{E(c["addr"])}</span>\n          </span>\n        </li>' for i,c in enumerate(P['clinics'],1))
    cards=''.join(card(i,c) for i,c in enumerate(P['clinics'],1))
    return f'''<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <meta name="description" content="{E(meta)}" />
  <title>{E(title)}</title>
  <link rel="canonical" href="{url}" />
  <link rel="alternate" type="text/markdown" href="https://australia.md/docs/medical/dental/{sfx}.md" title="OKF source (Markdown)" />

  <!-- Open Graph -->
  <meta property="og:type" content="website" />
  <meta property="og:site_name" content="Australia.md" />
  <meta property="og:title" content="{E(title)}" />
  <meta property="og:description" content="{E(meta)}" />
  <meta property="og:url" content="{url}" />
  <meta property="og:image" content="https://australia.md/og-default.png" />
  <meta property="og:image:width" content="1200" />
  <meta property="og:image:height" content="630" />

  <!-- Twitter Card -->
  <meta name="twitter:card" content="summary_large_image" />
  <meta name="twitter:title" content="{E(title)}" />
  <meta name="twitter:description" content="{E(meta)}" />
  <meta name="twitter:image" content="https://australia.md/og-default.png" />

  <script type="application/ld+json">
{ld}
  </script>

  <link rel="preconnect" href="https://fonts.googleapis.com" />
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin />
  <link href="https://fonts.googleapis.com/css2?family=Space+Grotesk:wght@400;500;600;700&family=Inter:wght@300;400;500;600&display=swap" rel="stylesheet" integrity="sha384-1PT8sISk9zQ7SDVmmf11t7IlDJN8vvTQWzVqT4Qd4F9XLIIfHQsj8UH8VCMF5gT" crossorigin="anonymous" />
  <link rel="stylesheet" href="../../../style.css" />
  <link rel="stylesheet" href="../listing.css" />
  <script>document.documentElement.classList.add('js');</script>
</head>
<body class="listing-page">
<header class="nav-bar" id="main-header">
  <nav class="nav-inner" aria-label="Main navigation">
    <a href="../../../index.html" class="nav-logo" aria-label="Australia.md Home">
      <span class="logo-mark">AU</span>
      <span class="logo-text">Australia<span class="logo-dot">.md</span></span>
    </a>
    <ul class="nav-links" id="nav-links">
      <li><a href="../../../index.html#categories" class="nav-link">Directory</a></li>
      <li><a href="../../../submit/" class="nav-link">Contribute</a></li>
    </ul>
    <div class="nav-actions">
      <span class="nav-badge">v{ver}</span>
      <a href="../../../docs/medical/dental/{sfx}.md" class="nav-raw-md" rel="alternate" type="text/markdown" aria-label="View the raw Markdown source of this page (for AI agents and LLMs)">Raw .md</a>
      <a href="https://github.com/Australia-md/archive" class="btn-github" target="_blank" rel="noopener noreferrer" aria-label="View on GitHub">
        <svg class="github-icon" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
          <path d="{GH}"/>
        </svg>
        GitHub
      </a>
      <button class="nav-mobile-toggle" id="mobile-toggle" aria-label="Toggle mobile menu" aria-expanded="false" aria-controls="nav-links">
        <span class="burger-line"></span><span class="burger-line"></span><span class="burger-line"></span>
      </button>
    </div>
  </nav>
</header>

<div class="listing-header-wrap">
  <div class="listing-header-content">
    <nav class="listing-breadcrumb" aria-label="Breadcrumb">
      <a href="../../../index.html" class="lbc-item">Australia.md</a>
      <span class="lbc-sep" aria-hidden="true">/</span>
      <a href="../../" class="lbc-item">Medical Directory</a>
      <span class="lbc-sep" aria-hidden="true">/</span>
      <a href="../" class="lbc-item">Dental</a>
      <span class="lbc-sep" aria-hidden="true">/</span>
      <span class="lbc-item lbc-current">{S} {ST} {PC}</span>
    </nav>
    <div class="medical-symbol-header">
      <svg class="medical-symbol-svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round" role="img" aria-label="Dental symbol">
        <path d="M12 2c-2.5 0-5 1.5-5 4 0 1.5.5 3 1 4.5C8.5 12 8 14 8 16c0 2 1 4 2 4 .5 0 1-.5 1.5-2 .5-1.5.5-2 .5-2s0 .5.5 2c.5 1.5 1 2 1.5 2 1 0 2-2 2-4 0-2-.5-4-.5-5.5.5-1.5 1-3 1-4.5 0-2.5-2.5-4-5-4z"/>
      </svg>
      <div class="listing-eyebrow">Dental · {S} · {ST} {PC}</div>
      <img src="../../../assets/images/flag-australia.png" class="hero-flag" alt="Australian flag" width="30" height="15" style="margin-left:auto" loading="lazy" />
    </div>
    <h1 class="listing-title">{'Dentists' if n>1 else 'Dentist'} in<br/>{S} {ST}</h1>
    <div class="listing-verified-row" role="group" aria-label="Verification status">
      <svg class="verified-shield" viewBox="0 0 20 20" fill="currentColor" aria-hidden="true">
        <path fill-rule="evenodd" d="M10 1l2.39 4.84L18 6.9l-4 3.9.94 5.46L10 13.77l-4.94 2.6L6 10.8 2 6.9l5.61-.06L10 1z" clip-rule="evenodd"/>
      </svg>
      <span class="verified-label">{n} {'Clinic' if n==1 else 'Clinics'} · {S} · Postcode {PC} · Checked {dstr(v,True)}</span>
    </div>
    <p class="listing-answer"><strong>{n} dental {cl}</strong> {'is' if n==1 else 'are'} listed in <strong>{S} {ST} {PC}</strong>. Clinic details were checked against public sources on <time datetime="{v}">{dstr(v)}</time>.</p>
    <p class="listing-intro">
      <strong>{S}</strong> (postcode {PC}) is {E(P['desc'])}. The {n} dental {'practice' if n==1 else 'practices'} below {'is' if n==1 else 'are'} listed from public sources; practitioners must hold registration with the <strong>Dental Board of Australia</strong> under AHPRA. Last verified: <time datetime="{v}">{dstr(v)}</time>.
    </p>
    <div class="listing-filter-row" role="toolbar" aria-label="Sort and filter options">
      <span class="filter-label">Sort by</span>
      <div class="sort-tabs" role="radiogroup" aria-label="Sort order">
        <button class="sort-tab active" data-sort="nearest" role="radio" aria-checked="true">Nearest</button>
        <button class="sort-tab" data-sort="alpha" role="radio" aria-checked="false">Alphabetical</button>
        <button class="sort-tab" data-sort="recent" role="radio" aria-checked="false">Recently Updated</button>
      </div>
      <button class="btn-refine" id="btn-refine" aria-expanded="false">
        <svg viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.5" aria-hidden="true"><path stroke-linecap="round" stroke-linejoin="round" d="M3 5h14M6 10h8M9 15h2"/></svg>
        Refine Filters
      </button>
    </div>
  </div>
</div>

<div class="listing-body">
<main class="clinic-list">
{cards}</main>
<aside class="listing-sidebar" aria-label="Map and clinic directory">
  <div class="sidebar-map-wrap">
    <div class="sidebar-map">
      <svg viewBox="0 0 400 340" class="suburb-map-svg" role="img" aria-label="Schematic map of {S} showing numbered clinic positions" xmlns="http://www.w3.org/2000/svg">
        <rect width="400" height="340" fill="#0d1f12"/>
        <line x1="0" y1="170" x2="400" y2="170" stroke="#142014" stroke-width="6"/>
        <line x1="200" y1="0" x2="200" y2="340" stroke="#142014" stroke-width="6"/>
{chr(10).join(pins)}
        <text x="30" y="310" fill="#2a3e2f" font-size="9" font-family="Inter, sans-serif" font-weight="500" letter-spacing="0.08em">{S.upper()} {PC} · {E(P['lga']).upper()} · {ST}</text>
      </svg>
    </div>
    <div class="map-clinic-list" id="map-clinic-list" role="group" aria-label="Quick clinic reference for {S}">
      <div class="map-clinic-list-title">Clinics in {S}</div>
      <ul>
{rows_li}
      </ul>
    </div>
    <div class="map-data-note">
      <strong>Data last verified:</strong> <time datetime="{v}">{dstr(v)}</time>. Practitioner rosters change; always confirm directly with the clinic or via AHPRA.
    </div>
  </div>
</aside>
</div>

<section class="faq-section" aria-labelledby="faq-heading">
  <div class="faq-inner">
    <h2 id="faq-heading" class="faq-title">Frequently Asked Questions</h2>
    <details class="faq-item">
      <summary class="faq-question">How do I verify a dentist's AHPRA registration in {S}?</summary>
      <div class="faq-answer">
        <p>Visit the <a href="https://www.dentalboard.gov.au/" target="_blank" rel="noopener noreferrer">Dental Board of Australia</a>, click <strong>Look up practitioners</strong>, and search by the practitioner's name. The public register shows current registration status, conditions and any disciplinary history.</p>
      </div>
    </details>
  </div>
</section>

<footer class="footer" id="main-footer">
  <div class="footer-inner">
    <div class="footer-brand">
      <a href="../../../index.html" class="nav-logo footer-logo"><span class="logo-mark">AU</span><span class="logo-text">Australia<span class="logo-dot">.md</span></span></a>
      <p class="footer-tagline">The official digital sovereign archive. Curating the continent's data for future generations with integrity and precision.</p>
    </div>
    <div class="footer-cols">
      <nav class="footer-col" aria-label="Archive links">
        <div class="footer-col-title">Archive</div>
        <ul class="footer-list">
          <li><a href="../../" class="footer-link">Medical Directory</a></li>
          <li><a href="../" class="footer-link">Dental Directory</a></li>
          <li><a href="#" class="footer-link">IT &amp; AI</a></li>
          <li><a href="#" class="footer-link">Heritage</a></li>
        </ul>
      </nav>
      <nav class="footer-col" aria-label="Connect links">
        <div class="footer-col-title">Connect</div>
        <ul class="footer-list">
          <li><a href="#" class="footer-link">Tourism</a></li>
          <li><a href="#" class="footer-link">Economy</a></li>
          <li><a href="https://github.com/Australia-md/archive" class="footer-link" target="_blank" rel="noopener noreferrer">GitHub</a></li>
        </ul>
      </nav>
      <nav class="footer-col" aria-label="Legal links">
        <div class="footer-col-title">Legal</div>
        <ul class="footer-list">
          <li><a href="#" class="footer-link">Privacy</a></li>
          <li><a href="#" class="footer-link">Terms</a></li>
          <li><a href="#" class="footer-link">Licences</a></li>
        </ul>
      </nav>
    </div>
  </div>
  <div class="footer-bottom">
    <span class="footer-copy">&copy; <span id="current-year"></span> Australia.md — Open-Source Sovereign Archive. AGPL-3.0 / Commercial.</span>
    <span class="footer-source"><a href="../../../docs/medical/dental/{sfx}.md" class="footer-source-link" rel="alternate" type="text/markdown" aria-label="View source Markdown for {S} {ST} dental page">View source (Markdown)</a></span>
    <span class="footer-built-by">Built by <a href="https://www.rxai.com.au" class="footer-rxai-link" target="_blank" rel="nofollow noopener noreferrer">RxAI</a></span>
    <div class="footer-accents" aria-hidden="true"><span class="footer-accent-green"></span><span class="footer-accent-gold"></span></div>
  </div>
</footer>

<script src="../../../main.js"></script>
<script src="../listing.js"></script>
</body>
</html>
'''
def hub_li(P,slug):
    n=len(P['clinics']); cs=f"{n} clinic{'s' if n>1 else ''}"; S,ST,PC=P['suburb'],P['state'].upper(),P['postcode']
    ch=''.join(f'\n      <span class="suburb-dir-chip">{c}</span>' for c in HUB[slug])
    return f'''<li>
  <a href="/medical/dental/{slug}/" class="suburb-dir-link" aria-label="View dental clinics in {S} {ST} {PC} — {cs}">
    <span class="suburb-dir-info">
      <span class="suburb-dir-name">{S}</span>
      <span class="suburb-dir-meta">{ST} {PC} &nbsp;&middot;&nbsp; {cs} &nbsp;&middot;&nbsp; {E(P['lga'])}</span>
    </span>
    <span class="suburb-dir-chips">{ch}
    </span>
    <svg class="suburb-dir-arrow" width="16" height="16" viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true">
      <path stroke-linecap="round" stroke-linejoin="round" d="M7 5l5 5-5 5"/>
    </svg>
  </a>
</li>
'''
if __name__=='__main__':
    ver=json.load(open(REPO+'/package.json'))['version']
    for fn in sys.argv[1:]:
        P=parse(f'{MD_DIR}/{fn}.md'); slug=fn.rsplit('-',1)[0]
        out=f'{REPO}/medical/dental/{slug}/index.html'
        os.makedirs(os.path.dirname(out),exist_ok=True)
        open(out,'w',encoding='utf-8').write(render(P,slug,ver))
        shutil.copy(f'{MD_DIR}/{fn}.md',f'{REPO}/docs/medical/dental/{fn}.md')
        hp=REPO+'/medical/dental/index.html'; t=open(hp,encoding='utf-8').read()
        m=re.search(r'<ul class="suburb-dir-list" data-state="'+P['state']+r'"[^>]*>',t); assert m,'hub ul'
        if f'href="/medical/dental/{slug}/"' not in t:
            t=t[:m.end()]+'\n'+hub_li(P,slug)+t[m.end():]; open(hp,'w',encoding='utf-8').write(t)
        print(fn,len(P['clinics']),P['lga'],P['verified'],'|',P['desc'][:70])
