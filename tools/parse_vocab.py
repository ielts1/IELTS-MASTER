import re,json,collections
f='/mnt/user-data/attachments/fd6987ed-6892-55df-a952-1c26e0a11368/a09be6ef-attachment.txt'
L=[l.rstrip() for l in open(f,encoding='utf-8').read().split('\n')]
E=[];warn=[];sec='';i=0
def clean(m):return re.sub(r'[।\s]+$','',m.strip())
while i<len(L):
    l=L[i].strip()
    if not l: i+=1;continue
    m=re.match(r'^(\d+)\.\s+(.+?)\s+—\s+(.+?)\s+—\s+(.+?)\s+—\s+(.+)$',l)
    if m:E.append(dict(w=m.group(2),p=m.group(3),m=clean(m.group(4)),e=m.group(5).strip(),s=sec,src='B'));i+=1;continue
    m=re.match(r'^(\d+)\.\s+(.+)$',l)
    if m and i+1<len(L) and L[i+1].strip().startswith('উচ্চারণ:'):
        w=m.group(2).strip();p=L[i+1].split(':',1)[1].strip();mm='';ex=''
        j=i+2
        while j<len(L) and j<i+5 and L[j].strip() and not re.match(r'^\d+\.\s',L[j].strip()):
            t=L[j].strip()
            if t.startswith('অর্থ:'):mm=t.split(':',1)[1]
            elif t.startswith('Example:'):ex=t.split(':',1)[1].strip()
            j+=1
        E.append(dict(w=w,p=p,m=clean(mm),e=ex,s=sec,src='A'));i=j;continue
    m=re.match(r'^([^—:]+?)\s+—\s+(.+?)\s+—\s+(.+)$',l)
    if m and not l.startswith('Example'):
        ex='';j=i+1
        while j<len(L) and not L[j].strip():j+=1
        if j<len(L) and L[j].strip().startswith('Example:'):ex=L[j].strip().split(':',1)[1].strip();i=j
        else: warn.append(('noex',l))
        E.append(dict(w=m.group(1).strip(),p=m.group(2).strip(),m=clean(m.group(3)),e=ex,s=sec,src='C'));i+=1;continue
    if l.startswith('Example:'):warn.append(('orphan',i+1,l[:90]));i+=1;continue
    if not re.match(r'^\d+\.',l):sec=l
    else:warn.append(('unparsed',i+1,l[:80]))
    i+=1
