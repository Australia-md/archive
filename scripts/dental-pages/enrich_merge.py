"""Merge researched enrichment JSON into the Australia copy of a dental source .md.
Usage: python3 enrich_merge.py <suburb>-<state> ...
Sidecar: ~/mnt/Australia/data/dental-enrichment/<suburb>-<state>.json
{ "clinics": { "<exact clinic name as in the md ###>": {
    "website": "https://..." | null,
    "practitioners": [ {"name":"Dr Jane Smith","qualification":"BDS","notes":""} ],
    "practitioners_source": "https://...",
    "hours": "Mon-Fri 9am-5pm ..." | null, "hours_source": "https://...",
    "billing": "Fees apply; HICAPS; CDBS bulk billing listed" | null, "billing_source": "https://..." } } }
Only fields with a value are applied; null/absent fields leave the md untouched."""
import re,sys,json,os
# A | inside a table cell splits the row (GFM and the page parser in a.py); fold it into a comma.
cell=lambda s: re.sub(r'\s*\|\s*',', ',str(s)).strip(', ')
ROOT=os.path.expanduser('~/mnt/Australia')
for key in sys.argv[1:]:
    mdp=f'{ROOT}/docs/medical/dental/{key}.md'; sc=json.load(open(f'{ROOT}/data/dental-enrichment/{key}.json'))
    t=open(mdp,encoding='utf-8').read(); head,body=t.split('\n## Dental Clinics',1)
    sect,rest=re.split(r'\n## AHPRA',body,1)[0],'\n## AHPRA'+re.split(r'\n## AHPRA',body,1)[1]
    parts=re.split(r'(\n### )',sect); out=[parts[0]]; srcs=set()
    for i in range(1,len(parts),2):
        blk=parts[i+1]; first,after=blk.split('\n',1)
        name=re.sub(r'\[([^\]]+)\]\([^)]+\)',r'\1',re.sub(r'^\d+\.\s*','',first)).strip()
        e=sc['clinics'].get(name)
        if e:
            if e.get('hours'):
                after=re.sub(r'(\|\s*\*\*Hours\*\*\s*\|)[^\n]*',lambda m:f"{m.group(1)} {cell(e['hours'])} |",after,count=1)
            if e.get('billing') and '**Billing**' not in after:
                after=re.sub(r'(\|\s*\*\*Hours\*\*\s*\|[^\n]*\n)',lambda m:m.group(1)+f"| **Billing** | {cell(e['billing'])} |\n",after,count=1)
            if e.get('email') and '**Email**' not in after:
                after=re.sub(r'(\|\s*\*\*Phone\*\*\s*\|[^\n]*\n)',lambda mm:mm.group(1)+f"| **Email** | {cell(e['email'])} |\n",after,count=1)
            wc=e.get('web_check')
            if e.get('website') and '**Website**' not in after:
                after=re.sub(r'(\|\s*\*\*Phone\*\*\s*\|[^\n]*\n(?:\|\s*\*\*Email\*\*[^\n]*\n)?)',lambda mm:mm.group(1)+f"| **Website** | {cell(e['website'])} |\n",after,count=1)
            if wc and wc.get('reachable') and '**Website check**' not in after:
                ba=wc.get('blocked_agents') or []
                rb=('robots.txt not found' if wc.get('robots_txt')!='found' else ('robots.txt blocks: '+', '.join(ba) if ba else 'robots.txt does not block AI crawlers'))
                txt=f"{(wc.get('cms') or 'Not identified')+' site' if (wc.get('cms') or 'Not identified')!='Not identified' else 'CMS not identified'} · {rb} · llms.txt {'found' if wc.get('llms_txt') else 'not found'}"+(' · bot challenge shown' if wc.get('bot_challenge') else '')+f" (checked {wc.get('checked_at','')})"
                after=re.sub(r'(\|\s*\*\*Website\*\*[^\n]*\n)',lambda mm:mm.group(1)+f"| **Website check** | {cell(txt)} |\n",after,count=1)
            pr=e.get('practitioners') or []
            if pr:
                tbl='\n'.join(f"| {cell(p['name'])} | {cell(p.get('qualification') or '—')} | {cell(p.get('notes') or '—')} |" for p in pr)
                new=f"**Registered Practitioners (named on clinic website; AHPRA registration not verified):**\n\n| Practitioner | Qualification | Notes |\n|---|---|---|\n{tbl}\n\nSource: {e.get('practitioners_source','')}\n\n"
                after=re.sub(r'\*\*Registered Practitioners[^\n]*\n.*?(?=\*\*Services)',lambda m:new,after,count=1,flags=re.S)
            for k in ('website','practitioners_source','hours_source','billing_source','email_source'):
                if e.get(k): srcs.add((name,e[k]))
        out.append(parts[i]+first+'\n'+after)
    sect2=''.join(out)
    if srcs and '| Source | URL |' in rest:
        rows=''.join(f"| {cell(n)} — enrichment source | {cell(u)} |\n" for n,u in sorted(srcs) if u not in rest)
        rest=re.sub(r'(\| Source \| URL \|\n\|---\|---\|\n(?:\|.*\|\n)*)',lambda m:m.group(1)+rows,rest,count=1)
    open(mdp,'w',encoding='utf-8').write(head+'\n## Dental Clinics'+sect2+rest)
    print('merged',key,len(sc['clinics']),'clinic entries')
