"""Rebuild www/data/para.js: re-split the (already Unicode) Paraphrasing text into real lessons
by the PDF's own headings (steps, numbered sections, rules).  Input: /tmp/para_full.txt = old
chunks joined in order."""
import re,json
L=open('/tmp/para_full.txt').read().split('\n')
def up(s):
    a=[c for c in s if c.isalpha() and c.isascii()]
    return len(a)>=3 and sum(c.isupper() for c in a)/len(a)>0.75
def plain(s):return re.sub(r'\*\*','',s).strip()
def kind(s):
    p=plain(s)
    if not p or len(p)>125:return None
    m=re.match(r'^STEP\s*(\d)\s*[:–—\-]+\s*(.+)$',p)
    if m and up(m.group(2)):return ('step',int(m.group(1)),m.group(2).strip(' –:-'))
    if re.match(r'^STEP\s*\d\s*(CHECKLIST|MASTER|[–—-]\s*FINAL)',p) and up(p):return ('sec',0,p)
    m=re.match(r'^RULE\s*(\d+)\s*[—–-]\s*(.+)$',p)
    if m and up(m.group(2)):return ('sec',0,p)
    m=re.match(r'^(\d{1,2})\.\s*(.+)$',p)
    if m and up(m.group(2)) and not re.search(r'[a-z]{3}\s+[a-z]{3}',m.group(2)):return ('sec',0,p)
    if re.match(r'^(MASTER EXAMPLE|FINAL BAND|THE “DO NOT|LONG BAND|ANOTHER BAND|COMMON STRUCTURAL|ADVANCED SENTENCE|BAND 8–9 ANTONYMIC)',p) and up(p):return ('sec',0,p)
    if re.match(r'^LEVEL\s*\d\s*[—–-]',p) and up(p):return ('sec',0,p)
    m=re.match(r'^(?:RULE\s*)?(\d{1,2})\s*[.\-–—]*\s*(?:RULE\s*)?11\b',p)
    return None
START=124 # lines before = introduction
out=[];cur=None;step=''
def flush():
    global cur
    if cur and ''.join(cur['b']).strip():
        out.append({'t':cur['t'],'x':'\n'.join(cur['b']).strip('\n')})
    cur=None
# intro lessons
intro1='\n'.join(L[0:61]).strip();intro2='\n'.join(L[61:START]).strip()
out.append({'t':'What is Paraphrasing?','x':intro1})
out.append({'t':'Golden Rule & the 8 Paths','x':intro2})
i=START
while i<len(L):
    k=kind(L[i]);s=L[i]
    if k:
        if k[0]=='step':
            sn=7 if 'ANTONYMIC' in k[2].upper() else k[1]
            step='Step %d · %s'%(sn,k[2].title().replace('Ielts','IELTS'))
            title=step+' (Overview)'
            flush();cur={'t':title,'b':[]}
        else:
            t=plain(s)
            t=t.title().replace('Ielts','IELTS').replace('Band 8–9','Band 8–9')
            flush();cur={'t':(re.sub(r'^Step (\d) · .*','\\g<0>',step) and step.split(' · ')[0]+' · ' if step else '')+t,'b':[]}
    else:
        if cur is None:cur={'t':'Lesson','b':[]}
        cur['b'].append(s)
    i+=1
flush()
# merge: drop "(Overview)" title when empty overview body is tiny -> merge into next
res=[]
for x in out:
    if res and len(res[-1]['x'])<60 and res[-1]['t'].endswith('(Overview)'):
        pass
    res.append(x)
# antonym step: keep as lesson. Strip first heading line duplicate not needed.
BN='\u0980-\u09FF'
def sp(s):
    s=re.sub('(['+BN+'])([A-Za-z])',r'\1 \2',s)
    s=re.sub('([A-Za-z\\)\\.\\?])(['+BN+'])',r'\1 \2',s)
    return s
def unwrap(s):
    ls=s.split('\n');o=[]
    for l in ls:
        if o and o[-1].strip() and l.strip():
            a=o[-1].rstrip();b=l.strip()
            if len(a)>=60 and not re.search(r'[.?!।:)”"\u2192]$',a) and re.match(r'^[a-z\u0980-\u09FF)(,]',b) and not b.startswith(('•','-','**')):
                o[-1]=a+' '+b;continue
        o.append(l)
    return '\n'.join(o)
for x in res:x['x']=unwrap(sp(x['x']))
for x in res:
    x['t']=re.sub(r'(\d\.)\s*“',r'\1 “',x['t']);x['t']=re.sub(r'\s*→\s*',' → ',x['t']);x['t']=x['t'].replace('” →','” →')
for n,x in enumerate(res):x['n']=n+1

SMALL={'of','to','in','the','a','an','and','or','that','as','on','for','by','is','are','be','it','with','from','at'}
def tc(s):
    s=s.replace('Ñ','–')
    ws=re.split(r'(\s+)',s);o=[]
    for k,w in enumerate(ws):
        lw=re.sub(r'[^A-Za-z]','',w).lower()
        if lw in SMALL and k>0 and not re.search(r'[·:]\s*$',''.join(ws[:k])):
            w=re.sub(r'[A-Za-z]+',lambda m:m.group(0).lower(),w,count=1)
        o.append(w)
    s=''.join(o);s=s.replace('“ ','“').replace('Ielts','IELTS').replace('Ai ','AI ')
    return s
fixed=[]
for x in res:
    ti=x['t']
    if ti.startswith('Step 1 · Final Rules'):ti='Step 1 · Final Rules'
    if ti.startswith('Step 8 · Antonymic'):ti=ti.replace('Step 8','Step 7')
    if ti.startswith('Step 8 · Multiple-Method'):ti='Step 8 · Combine Multiple Methods'
    if ti.startswith('Step 2 · Word-Class Transformation (Overview)') and fixed and fixed[-1]['t'].startswith('Step 2 · Word-Class'):
        fixed[-1]['x']=(fixed[-1]['x']+'\n'+x['x']).strip();continue
    if ti.endswith('(Overview)'):ti=ti.replace(' (Overview)','')
    ti=tc(ti);ti=re.sub(r'^(Step \d) · \1 ',r'\1 · ',ti);ti=re.sub(r'(\d\.)\s+the ',r'\1 The ',ti);x['t']=ti;fixed.append(x)
res=fixed
print(len(res))
for x in res:print(x['n'],len(x['x']),x['t'][:80])
json.dump(res,open('/tmp/para_new.json','w'),ensure_ascii=False)
open('www/data/para.js','w').write('window.D_para='+json.dumps([{'t':x['t'],'x':x['x']} for x in res],ensure_ascii=False)+';')
print('chars',sum(len(x['x']) for x in res),len('\n'.join(L)))
