#!/usr/bin/env python3
"""Inject theme.css/theme.js into every reading test page (idempotent). Usage: apply_reading_theme.py [files...]"""
import glob,os,re,sys
V='10'
d=os.path.join(os.path.dirname(os.path.abspath(__file__)),'..','www','reading')
files=sys.argv[1:] or sorted(glob.glob(os.path.join(d,'*.html')))
n=0
for f in files:
    t=open(f,encoding='utf-8').read()
    t=re.sub(r'\s*<link rel="stylesheet" href="theme\.css[^"]*">','',t)
    t=re.sub(r'\s*<script src="theme\.js[^"]*"></script>','',t)
    t=t.rstrip()+'\n<link rel="stylesheet" href="theme.css?v=%s">\n<script src="theme.js?v=%s"></script>\n'%(V,V)
    open(f,'w',encoding='utf-8').write(t);n+=1
print('patched',n)
