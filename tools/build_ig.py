#!/usr/bin/env python3
"""Build www/data/ig.js from /tmp/ig/pages.json (made by ig_extract.py)."""
import json,re,sys
src=sys.argv[1] if len(sys.argv)>1 else '/tmp/ig/pages.json'
out=sys.argv[2] if len(sys.argv)>2 else 'www/data/ig.js'
P=json.load(open(src))
def fix(t):
    t=t.replace('доступ','প্রবেশযোগ্য').replace('Ñ',' – ').replace('Ç','ড্ড')
    t=re.sub(r'(?<=[a-z])Day(?=[a-z])','unit',t)
    t=re.sub(r'(?<=[a-z])Day\b','unit',t)
    t=re.sub(r'(?<=[ঀ-৿]) – (?=[ঀ-৿])','ু',t)
    t=re.sub(r'([A-Za-z0-9])- (?=[ঀ-৿])',r'\1-',t)
    t=re.sub(r'([A-Za-z0-9])- ',r'\1-',t) if False else t
    t=t.replace('|','।').replace(' ,',',').replace(' ।','।').replace('ছঁা','ছাঁ')
    t=re.sub(r'\s+',' ',t).strip()
    t=re.sub(r'\bSpeaking\b','Writing',t) if False else t
    return t
lines=[]  # (page,b,x,text)
for i,pg in enumerate(P,1):
    for l in pg:
        t=l['t']
        if 'Shakhawoat' in t or re.match(r'^\d+\s*\|\s*P',t): continue
        t=fix(t)
        if t: lines.append((i,l['b'],l['x'],t))
# merge continuation lines -> blocks (kind,lvl,text,x)
TERM=re.compile(r'[.?!।)]$')
blocks=[]
def lvl(x): return 0 if x<45 else 1
for pg,b,x,t in lines:
    heading=(b and x>=150) or re.match(r'^(LENS \d+|QUESTION \d+|PART \d|[A-Z][A-Z0-9 &,+\'—-]{12,}$|(?i:day) \d+)',t) and b
    if heading:
        blocks.append(('H',0,t,x)); continue
    if blocks and blocks[-1][0] in('b','p'):
        k,l,pt,px=blocks[-1]
        cont=False
        if not b and not TERM.search(pt): cont=True
        elif not b and t[:1].islower(): cont=True
        elif not b and k=='b' and re.match(r'^\d+\.',pt) and not t[:1].isupper() and not t[:1]=='(' : cont=True
        if b and k=='b' and x>=45 and l==1 and not TERM.search(pt) and False: cont=True
        if cont and not (k=='b' and re.match(r'^\d+\.[^:]*$',pt) and t[:1].isupper()):
            blocks[-1]=(k,l,pt+' '+t,px); continue
    if t.startswith('• '): blocks.append(('b' if b else 'p',1,t,x)); continue
    blocks.append(('b' if b else 'p',lvl(x),t,x))
# drop leading cover/title noise
def clean(bs): return [[k,l,t] for k,l,t,x in bs]
# split into stages/parts
stages=[]
def newstage(t,d=''):
    s={'t':t,'d':d,'p':[]}; stages.append(s); return s
def newpart(s,t):
    p={'t':t,'b':[]}; s['p'].append(p); return p
cur_s=None;cur_p=None
def is_idx(t,pat): return re.match(pat,t)
# define stage entry points by heading text
stage_defs=[]
i=0
for k,l,t,x in blocks:
    if k=='H':
        if t.startswith('THE ART OF IDEA'):
            cur_s=newstage('The Art of Idea Generation','আইডিয়া জেনারেশনের মূল ধারণা'); cur_p=newpart(cur_s,'Introduction'); continue
        if t.startswith('THE 8-LENS') or t.startswith('THE 8 LENS'):
            cur_s=newstage('The 8-Lens System','৮টি লেন্স দিয়ে আইডিয়া বের করুন'); cur_p=None; continue
        if re.match(r'^LENS \d+',t):
            cur_p=newpart(cur_s,t.title().replace('Lens','Lens').replace('Lens 0','Lens 0')); continue
        if t.startswith('QUESTION ANALYSIS'):
            cur_s=newstage('Question Analysis & Argument Planning','প্রশ্ন বিশ্লেষণ ও যুক্তি সাজানো'); cur_p=newpart(cur_s,'Overview'); continue
        if t.startswith('PART 4'):
            cur_s=None; continue
        if re.match(r'^QUESTION \d+',t):
            n=int(re.match(r'^QUESTION (\d+)',t).group(1))
            g=(n-1)//13
            name='Cambridge Idea Bank %d (Q%02d–Q%02d)'%(g+1,g*13+1,min(52,g*13+13))
            if not cur_s or not cur_s['t'].startswith('Cambridge Idea Bank %d'%(g+1)):
                cur_s=newstage(name,'Cambridge IELTS-এর প্রশ্ন ধরে আইডিয়া')
            cur_p=newpart(cur_s,'Question %02d — %s'%(n,t.split('—',1)[1].strip())); continue
        if t.startswith('FROM IDEAS TO BODY'):
            cur_s=newstage('From Ideas to Body Paragraphs','আইডিয়া থেকে বডি প্যারাগ্রাফ'); cur_p=newpart(cur_s,'Overview'); continue
        if t.startswith('COMMON IDEA GENERATION'):
            cur_s=newstage('Common Idea Generation Mistakes','সাধারণ ভুলগুলো'); cur_p=newpart(cur_s,'Overview'); continue
        if t.startswith('PART 7'):
            cur_s=newstage('Practice Workshop','নিজে প্র্যাকটিস করুন'); cur_p=newpart(cur_s,'Practice Questions'); continue
        m=re.match(r'^day (\d+)\s*[:|।]\s*(.*)$',t,re.I)
        if m:
            cur_s=newstage('Day %s: %s'%(m.group(1),re.sub(r'\s*\(.*$','',m.group(2)).strip().title() if m.group(2).isupper() else re.sub(r'\s*\(.*$','',m.group(2)).strip()),'টপিকভিত্তিক আইডিয়া ও ভোকাবুলারি'); 
            cur_p=newpart(cur_s,'Ideas'); continue
        if cur_s and cur_s['t'].startswith('Day') and re.match(r'(?i)^(key vocab|collocations|phrasal|idioms|smart)',t):
            cur_p=newpart(cur_s,t); continue
        if cur_s is None: continue
        # other centered heading: new part / or block
        cur_p['b'].append(['b',0,t]); continue
    if cur_s is None or cur_p is None and cur_s is None: continue
    if cur_p is None: continue
    cur_p['b'].append([k,l,t])
# parts within lens/steps stages and numbered-heading stages: split at numbered bold level-0 headings for these stages
def split_numbered(s,pat):
    newp=[]
    for p in s['p']:
        cp=None
        for k,l,t in p['b']:
            if k=='b' and l==0 and re.match(pat,t):
                cp={'t':t,'b':[]}; newp.append(cp); continue
            if cp is None:
                cp={'t':p['t'],'b':[]}; newp.append(cp)
            cp['b'].append([k,l,t])
    s['p']=newp
for s in stages:
    if s['t'].startswith('The Art'): split_numbered(s,r'^\d\. ')
    if s['t'].startswith('Question Analysis'): split_numbered(s,r'^\d\. ')
    if s['t'].startswith('From Ideas'): split_numbered(s,r'^\d\. ')
    if s['t'].startswith('Common'): split_numbered(s,r'^\d\. ')
    if s['t'].startswith('Practice W'): split_numbered(s,r'^\d\. Practice Question')
    # drop empty/noise parts
    s['p']=[p for p in s['p'] if p['b']]
    if s['t'].startswith('The Art') and len(s['p'])>0 and s['p'][0]['t']=='Introduction' and s['p'][0]['b'][0][2].startswith('1.'): pass
for s in stages:
    for p in s['p']:
        # strip numbering from part titles for numbered items
        p['t']=re.sub(r'^\d\.\s*','',p['t']) if re.match(r'^\d\. ',p['t']) and not s['t'].startswith('Practice W') else p['t']
        p['b']=[b for b in p['b'] if not (b[2].startswith('Topic-Wise Ideas'))]
for s in stages:
    seen={}
    for p in s['p']:
        t=p['t']; seen[t]=seen.get(t,0)+1
        if seen[t]>1: p['t']=t+' '+str(seen[t])
    if s['t'].startswith('Day'):
        for p in s['p']:
            if p['t'].isupper(): p['t']=p['t'].title().replace('+','&')
for s in stages:
    for p in s['p']:
        if s['t'].startswith('Day'): p['t']=re.sub(r'\s*\(.*$','',p['t']).strip() or p['t']
js='window.D_ig='+json.dumps({'stages':stages},ensure_ascii=False,separators=(',',':'))+';'
open(out,'w').write(js)
print(len(stages),'stages',sum(len(s['p']) for s in stages),'parts',len(js)//1024,'KB')
for s in stages: print(s['t'],len(s['p']),[p['t'][:22] for p in s['p']][:8])
