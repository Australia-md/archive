import re, json, sys, html, os
MD_DIR=os.environ.get('MD_DIR',os.path.expanduser('~/mnt/Australia/docs/medical/dental'))
REPO='/tmp/australia-git'
E=html.escape
MONTHS=['January','February','March','April','May','June','July','August','September','October','November','December']
def dstr(iso,short=False):
    y,m,d=map(int,iso.split('-')); n=MONTHS[m-1]; return f"{d} {n[:3] if short else n} {y}"
def unlink(s): return re.sub(r'\[([^\]]+)\]\([^)]+\)',r'\1',s)
W5=['Monday','Tuesday','Wednesday','Thursday','Friday']
HOURS={
 'Casino Dental':[(['Monday'],'08:00','17:00'),(['Tuesday','Wednesday','Thursday','Friday'],'08:00','17:30')],
 'Casino Public Dental Clinic':[(W5,'08:00','16:30')],
 'Cecil Hills Medical Centre':[(['Friday'],'09:30','14:30')],
 'Castle Hill Dental Care':[(['Monday','Tuesday','Wednesday'],'08:30','17:30'),(['Thursday'],'10:00','19:00'),(['Saturday'],'09:00','16:00')],
 'Castle Hill Family Dental Practice':[(['Monday','Tuesday','Thursday','Friday'],'09:00','17:00')],
 'Castle Hill Smiles':[(W5,'09:00','17:00')],
 'Clear Dental Castle Hill':[(W5+['Saturday'],'09:00','18:00')],
 'Dr Steven Lee Orthodontics Castle Hill':[(['Monday','Wednesday'],'13:00','17:00'),(['Tuesday','Thursday','Friday'],'08:30','17:00')],
 'Hills Dental & Implant Centre':[(W5,'09:00','18:00')],
 'Hills Dentistry':[(W5,'08:00','18:00'),(['Saturday'],'08:00','12:00')],
 'Hills Family Dental Practice':[(['Monday','Tuesday','Thursday'],'09:00','18:00'),(['Wednesday'],'09:00','13:30')],
 'The Village Dentist':[(['Monday'],'09:00','15:00'),(['Tuesday','Wednesday','Thursday'],'08:00','18:00'),(['Friday'],'08:00','14:00')],
}
HUB={'cecil-hills':['General'],'castle-cove':['General','Cosmetic'],'casino':['General','Cosmetic','Public'],'castle-hill':['General','Cosmetic','Orthodontics']}
def parse(path):
    t=open(path,encoding='utf-8').read()
    fm,body=re.match(r'---\n(.*?)\n---\n(.*)',t,re.S).groups()
    g=lambda k:re.search(r'^'+k+r':\s*"?([^"\n]+)"?',fm,re.M).group(1).strip()
    vm=re.search(r'verified:.*?at:\s*"?(\d{4}-\d{2}-\d{2})',fm,re.S)
    P=dict(suburb=g('suburb'),postcode=g('postcode'),state=g('state'),verified=vm.group(1) if vm else g('last_verified'))
    P['lga']=re.search(r'Council:\s*([^\n]+)',body).group(1).strip()
    ov=re.search(r'## Overview\s*\n\s*(.*?)\n',body,re.S).group(1)
    ov=re.sub(r'\*\*','',unlink(ov))
    m=re.search(r'\) is (.*?\.)(?:\s+[A-Z]|\s*$)',ov) or re.search(r'^[^.]*? is (.*?\.)(?:\s+[A-Z]|\s*$)',ov); P['desc']=m.group(1).rstrip('.')
    sect=re.search(r'## Dental Clinics[^\n]*\n(.*?)\n## AHPRA',body,re.S).group(1)
    clinics=[]
    for blk in re.split(r'\n### ','\n'+sect)[1:]:
        head,rest=blk.split('\n',1)
        name=unlink(re.sub(r'^\d+\.\s*','',head)).strip()
        f={k.strip('* '):v.strip() for k,v in re.findall(r'^\|\s*(\*\*[^|]+\*\*)\s*\|\s*(.*?)\s*\|$',rest,re.M)}
        sv=re.search(r'\*\*Services:\*\*\s*(.*)',rest); sv=sv.group(1).strip() if sv else ''
        pm=re.search(r'\*\*Registered Practitioners[^\n]*\n(.*?)\n\*\*Services',rest,re.S)
        pract=[];psrc=''
        if pm:
            for r in re.findall(r'^\|\s*(.*?)\s*\|\s*(.*?)\s*\|\s*(.*?)\s*\|\s*$',pm.group(1),re.M):
                if r[0].lower().startswith('practitioner') or set(r[0])<=set('-: '): continue
                pract.append(r)
            ps=re.search(r'Source:\s*(\S+)',pm.group(1)); psrc=ps.group(1) if ps else ''
        clinics.append(dict(name=name,addr=f.get('Address',''),phone=unlink(f.get('Phone','')),hours=f.get('Hours',''),services=sv,access=f.get('Access',''),billing=f.get('Billing',''),email=f.get('Email',''),wcheck=f.get('Website check',''),pract=pract,psrc=psrc))
    P['clinics']=clinics
    return P
def chips(sv):
    out=[]
    for seg in re.split(r'[;,]|\.\s+',sv):
        seg=re.sub(r'^\s*and\s+','',seg.strip().rstrip('.')).strip()
        if not seg or re.search(r'confirm',seg,re.I): continue
        out.append(seg[0].upper()+seg[1:])
    return out
def trunc_meta(P):
    n=len(P['clinics']); S,PC,ST=P['suburb'],P['postcode'],P['state'].upper()
    s=f"{n} dental clinic{'s' if n>1 else ''} in {S} {ST} {PC}."
    names=[]
    for c in P['clinics']:
        if len(s+' '+', '.join(names+[c['name']])+'.')<=155: names.append(c['name'])
        else: break
    if names and len(names)==n: s=s+' '+', '.join(names)+'.'
    else:
        # Drop names until " and more." fits, so the description never falls back to no clinic names.
        while names and len(s+' '+', '.join(names)+' and more.')>155: names.pop()
        if names: s=s+' '+', '.join(names)+' and more.'
    assert len(s)<=155; return s
