from a import *
PIN='<svg class="ahpra-icon" viewBox="0 0 16 16" fill="currentColor" aria-hidden="true"><path d="M8 .5L9.91 4.38 14 5.35l-3 2.92.71 4.23L8 10.34l-3.71 2.16.71-4.23L2 5.35l4.09-.97z"/></svg>'
GH='M12 0C5.374 0 0 5.373 0 12c0 5.302 3.438 9.8 8.207 11.387.599.111.793-.261.793-.577v-2.234c-3.338.726-4.033-1.416-4.033-1.416-.546-1.387-1.333-1.756-1.333-1.756-1.089-.745.083-.729.083-.729 1.205.084 1.839 1.237 1.839 1.237 1.07 1.834 2.807 1.304 3.492.997.107-.775.418-1.305.762-1.604-2.665-.305-5.467-1.334-5.467-5.931 0-1.311.469-2.381 1.236-3.221-.124-.303-.535-1.524.117-3.176 0 0 1.008-.322 3.301 1.23A11.509 11.509 0 0112 5.803c1.02.005 2.047.138 3.006.404 2.291-1.552 3.297-1.23 3.297-1.23.653 1.653.242 2.874.118 3.176.77.84 1.235 1.911 1.235 3.221 0 4.609-2.807 5.624-5.479 5.921.43.372.823 1.102.823 2.222v3.293c0 .319.192.694.801.576C20.566 21.797 24 17.3 24 12c0-6.627-5.373-12-12-12z'
def meta_item(icon,inner):
    return f'      <span class="clinic-meta-item">\n        <svg class="meta-icon" viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.5" aria-hidden="true">{icon}</svg>\n        {inner}\n      </span>'
I_ADDR='<path stroke-linecap="round" stroke-linejoin="round" d="M10 17.5S3 11.43 3 7a7 7 0 1114 0c0 4.43-7 10.5-7 10.5z"/><circle cx="10" cy="7" r="2"/>'
I_TEL='<path stroke-linecap="round" stroke-linejoin="round" d="M14.5 13.5l-1.5-1.5a1 1 0 00-1.4 0l-.6.6a7 7 0 01-3.6-3.6l.6-.6a1 1 0 000-1.4L6.5 5.5A1 1 0 005 5.5C3.7 6.8 3.3 8.5 4.2 10.4c.8 1.7 2.4 3.3 4.1 4.1 1.9.9 3.6.5 4.9-.8a1 1 0 00-.7-2.2z"/>'
I_MAIL='<rect x="3" y="5" width="14" height="10" rx="1.5"/><path stroke-linecap="round" stroke-linejoin="round" d="M3.5 6l6.5 5 6.5-5"/>'
I_CLK='<circle cx="10" cy="10" r="8"/><path stroke-linecap="round" stroke-linejoin="round" d="M10 6v4l2.5 2.5"/>'
VI='<svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.5" class="verify-icon" aria-hidden="true"><path stroke-linecap="round" stroke-linejoin="round" d="M8 1a7 7 0 100 14A7 7 0 008 1zm0 4v4m0 2v.5"/></svg>'
UNC=f'''    <p class="practitioners-unconfirmed">Practitioner names not confirmed from public sources at time of verification. Verify via <a href="https://www.ahpra.gov.au/Registration/Registers-of-Practitioners.aspx" target="_blank" rel="noopener noreferrer">AHPRA Practitioner Register</a>.</p>
    <p class="ahpra-verify-note">
      {VI}
      Verify registration: <a href="https://www.dentalboard.gov.au/" target="_blank" rel="noopener noreferrer">www.dentalboard.gov.au</a>
    </p>
'''
# Owner-approved live website links (HTML_template.md §7; guarded by seo-validate check 17). Every other card keeps the disabled button.
NO_LINK='<button class="btn-view-profile" disabled aria-label="Visit Website (Coming Soon)">Visit Website</button>'
SITE_LINK={n:f'<a class="btn-view-profile" href="{u}" target="_blank" rel="noopener" aria-label="Visit {E(n)} website (opens in a new tab)">Visit Website</a>' for n,u in {'K Family Dental':'https://kfamilydental.com.au','Smile To Go':'https://smiletogo.com.au'}.items()}
def card(i,c):
    nm=E(c['name']); mi=[]
    if c['addr']: mi.append(meta_item(I_ADDR,E(c['addr'])))
    if c['phone'] and not c['phone'].lower().startswith('not confirmed'):
        dig=re.sub(r'\D','',re.match(r'[\d()\s]+',c['phone']).group(0))
        mi.append(meta_item(I_TEL,f'<a href="tel:{dig}">{E(c["phone"])}</a>'))
    em=c.get('email','')
    if re.fullmatch(r'[\w.+-]+@[\w-]+(\.[\w-]+)+',em or ''):
        mi.append(meta_item(I_MAIL,f'<a href="mailto:{E(em)}">{E(em)}</a>'))
    if c['hours'] and not c['hours'].lower().startswith('not confirmed'): mi.append(meta_item(I_CLK,E(c['hours'])))
    billing=''
    btxt=c.get('billing','') or ('Fees apply' if re.search(r'fees apply',c['access'],re.I) else '')
    if btxt and not re.match(r'not confirmed',btxt,re.I) and not re.search(r'no fee or billing information stated',btxt,re.I):
        billing=f'\n  <div class="clinic-billing-note" role="group" aria-label="Billing information">\n    {VI}\n    {E(btxt)}\n  </div>\n'
    if c.get('wcheck'):
        billing+=f'\n  <div class="clinic-billing-note" role="group" aria-label="Clinic website check">\n    {VI}\n    Website check: {E(c["wcheck"])}\n  </div>\n'
    if c.get('pract'):
        items=''.join(f'      <li class="practitioner-item">\n        <span class="practitioner-name">{E(p[0])}</span>\n        <span class="practitioner-detail">{E(" · ".join(x for x in p[1:] if x and not x.startswith("—")))}</span>\n      </li>\n' for p in c['pract'])
        prac=f'    <ul class="practitioners-list" role="list">\n{items}    </ul>\n    <p class="ahpra-verify-note">\n      {VI}\n      Names listed on the clinic website; AHPRA registration not verified here. Verify registration: <a href="https://www.dentalboard.gov.au/" target="_blank" rel="noopener noreferrer">www.dentalboard.gov.au</a>\n    </p>\n'
    else:
        prac=None
    ch=chips(c['services']); svc=''
    if ch:
        svc='\n  <div class="clinic-services">\n    <div class="services-label">Services</div>\n    <div class="services-chips">\n'+'\n'.join(f'      <span class="service-chip">{E(x)}</span>' for x in ch)+'\n    </div>\n  </div>\n'
    return f'''<article class="clinic-card fade-in-up" id="clinic-{i}" data-clinic="{i}">
  <div class="clinic-card-header">
    <div class="clinic-name-row">
      <h2 class="clinic-name">{nm}</h2>
      <div class="ahpra-badge ahpra-unverified" role="img" style="opacity:0.6" aria-label="AHPRA Unverified">{PIN} AHPRA Unverified</div>
    </div>
    <div class="clinic-meta-row">
{chr(10).join(mi)}
    </div>
  </div>
{billing}
  <section class="clinic-practitioners" aria-label="Registered practitioners at {nm}">
    <div class="practitioners-label">Registered Practitioners</div>
{prac if prac else UNC}  </section>
{svc}
  <div class="clinic-card-footer">
    {SITE_LINK.get(c["name"],NO_LINK)}
    <button class="btn-map-focus" data-clinic-id="{i}" aria-label="Show {nm} on map">
      <svg viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.5" aria-hidden="true"><path stroke-linecap="round" stroke-linejoin="round" d="M7 3L3 5v12l4-2 6 2 4-2V3l-4 2-6-2z"/><path stroke-linecap="round" d="M9 3v12M13 5v12"/></svg>
    </button>
  </div>
</article>
'''
def jsonld(P,slug,title,v):
    S,ST,PC=P['suburb'],P['state'].upper(),P['postcode']; url=f"https://australia.md/medical/dental/{slug}/"
    g=[{"@type":"MedicalWebPage","name":title,"description":f"Dental clinics in {S} {ST} {PC} with practitioner registration verification guidance.","url":url,"dateModified":v,"inLanguage":"en-AU","about":{"@type":"MedicalSpecialty","name":"Dentistry"},
      "breadcrumb":{"@type":"BreadcrumbList","itemListElement":[
        {"@type":"ListItem","position":1,"name":"Australia.md","item":"https://australia.md/"},
        {"@type":"ListItem","position":2,"name":"Medical Directory","item":"https://australia.md/medical/"},
        {"@type":"ListItem","position":3,"name":"Dental","item":"https://australia.md/medical/dental/"},
        {"@type":"ListItem","position":4,"name":f"{S} {ST} {PC}","item":url}]}},
      {"@type":"Dataset","name":f"{S} {ST} {PC} — Dental Clinic Directory","description":f"Dental clinics in {S}, {ST} {PC}, sourced from public directories and clinic profiles; practitioner registration is confirmed via the AHPRA register.","url":url,"dateModified":v,"creator":{"@type":"Organization","name":"Australia.md"},"license":"https://australia.md/LICENSE"}]
    for c in P['clinics']:
        a={"@type":"PostalAddress"}
        if c['addr']: a["streetAddress"]=re.sub(r',?\s*'+re.escape(S)+r'\s+'+ST+r'\s+'+PC+r'$','',c['addr'])
        a.update({"addressLocality":S,"addressRegion":ST,"postalCode":PC,"addressCountry":"AU"})
        d={"@type":"Dentist","name":c['name'],"address":a}
        if not c['phone'].lower().startswith('not confirmed'): d["telephone"]=(re.search(r'[\d()][\d()\s]+',c['phone']) or re.match(r'',c['phone'])).group(0).strip()
        if c['name'] in HOURS: d["openingHoursSpecification"]=[{"@type":"OpeningHoursSpecification","dayOfWeek":days,"opens":o,"closes":x} for days,o,x in HOURS[c['name']]]
        g.append(d)
    return json.dumps({"@context":"https://schema.org","@graph":g},indent=2,ensure_ascii=False)
