#!/usr/bin/env python3
"""Inject theme.css/theme.js into every reading test page (idempotent). Usage: apply_reading_theme.py [files...]"""
import glob,os,re,sys
V='14'
d=os.path.join(os.path.dirname(os.path.abspath(__file__)),'..','www','reading')
files=sys.argv[1:] or sorted(glob.glob(os.path.join(d,'*.html')))
n=0
for f in files:
    t=open(f,encoding='utf-8').read()
    t=re.sub(r'\s*<link rel="stylesheet" href="theme\.css[^"]*">','',t)
    t=re.sub(r'\s*<script src="theme\.js[^"]*"></script>','',t)
    t=re.sub(r'<style id="imPre">.*?</style>\s*','',t,flags=re.S)
    pre='<style id="imPre">html,body{background:#fff!important}body:not(.im-started)>*:not(#imStart){visibility:hidden!important}</style>'
    t=t.replace('</head>',pre+'\n</head>',1)
    t=t.rstrip()+'\n<link rel="stylesheet" href="theme.css?v=%s">\n<script src="theme.js?v=%s"></script>\n'%(V,V)
    open(f,'w',encoding='utf-8').write(t);n+=1
print('patched',n)
