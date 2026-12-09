import re,sys,json
sys.path.insert(0,'.')
from bijoy import conv
t=open(sys.argv[1]).read().replace('\f','\n')
lines=[l.rstrip() for l in t.split('\n')]
lines=[l for l in lines if not re.match(r'^\s*\d+\|Page\s*$',l)]
# locate headers in order
pos=[];cur=0
for n in range(1,101):
    for i in range(cur,len(lines)):
        m=re.match(r'^\s*0?%d\.\s+(\S.*)$'%n,lines[i])
        if m and (n>1 or True):
            # guard: should be followed by Question or text, preceded by blank
            if i==0 or lines[i-1].strip()=='' or n==1:
                pos.append((i,n,m.group(1).strip()));cur=i+1;break
    else:
        print('missing',n)
out=[]
for k,(i,n,title) in enumerate(pos):
    end=pos[k+1][0] if k+1<len(pos) else len(lines)
    seg=lines[i+1:end]
    # question
    j=0
    while j<len(seg) and not seg[j].strip():j+=1
    q=[]
    while j<len(seg) and seg[j].strip():
        q.append(seg[j].strip());j+=1
        if q[-1].endswith('?'):break
    qt=' '.join(q);qt=re.sub(r'^Question:\s*','',qt)
    paras=[];kws=[];buf=[];inkw=False;curkw=None
    def flush():
        global buf
        if buf: paras.append(' '.join(buf).strip());buf=[]
    for l in seg[j:]:
        s=l.strip()
        if not s:continue
        if re.match(r'^Key\s*Words\s*:?$',s):
            flush();inkw=True;kws.append([]);continue
        if s.startswith('•') or s.startswith('●'):
            if not inkw:
                inkw=True;
                if not kws:kws.append([])
            body=s.lstrip('•● ').strip()
            m=re.match(r'^(.+?)\s+[=—–-]\s+(.+)$',body)
            if m:
                r=m.group(2).strip();df=''
                mm=re.match(r'^(.+?)\s+[—–]\s+(.+)$',r)
                if mm:r,df=mm.group(1),mm.group(2)
                kws[-1].append([m.group(1).strip(),conv(r)]+([df] if df else []))
            else:kws[-1].append([body,''])
            continue
        if inkw:
            # continuation of bullet or new paragraph?
            if re.match(r'^[A-Z"“‘\'0-9]',s) and re.search(r'[a-z]{3,}',s) and len(s.split())>3:
                inkw=False;buf=[s]
            else:
                if kws[-1]:kws[-1][-1][1]=(kws[-1][-1][1]+' '+conv(s)).strip()
            continue
        buf.append(s)
    flush()
    out.append({'n':n,'t':re.sub(r'^Essay\s*[–-]\s*','',title),'q':qt,'p':paras,'k':[x for g in kws for x in g]})
bad=[o['n'] for o in out if len(o['p'])<3 or not o['k'] or not o['q']]
print(len(out),'bad:',bad)
json.dump(out,open('/tmp/wr.json','w'),ensure_ascii=False,indent=0)
print(sum(len(o['k']) for o in out),'vocab', sum(len(o['p']) for o in out),'paras')
