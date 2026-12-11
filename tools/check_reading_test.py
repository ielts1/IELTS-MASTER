#!/usr/bin/env python3
# usage: python3 tools/check_reading_test.py N   (needs: cd www && python3 -m http.server 8765)
import sys
from playwright.sync_api import sync_playwright
n=sys.argv[1].zfill(2)
JS="""()=>{const miss=[];for(const q of current.questions){const g=groupFor(q.number);const n=q.number;
 if(g&&g.correctAnswers){const v=g.correctAnswers[n-g.start];const e=document.querySelector('[data-multi-q="'+g.start+'"][value="'+v+'"]');if(e)e.click();else miss.push(n);continue}
 const r=document.querySelector('input[type=radio][name="q-'+n+'"][value="'+q.answer+'"]');if(r){r.click();continue}
 const c=document.querySelector('input[data-q="'+n+'"], select[data-q="'+n+'"]');if(c){c.value=q.answer;c.dispatchEvent(new Event('input',{bubbles:true}));c.dispatchEvent(new Event('change',{bubbles:true}));continue}
 miss.push(n)}return miss}"""
with sync_playwright() as p:
    b=p.chromium.launch();pg=b.new_page(viewport={'width':430,'height':900});e=[]
    pg.on('pageerror',lambda x:e.append(str(x)))
    pg.goto('http://localhost:8765/reading/test-%s.html'%n);pg.wait_for_timeout(1200)
    pg.click('text=Practice Mode');pg.fill('input[placeholder="Enter your name"]','T');pg.click('#imsGo');pg.wait_for_timeout(1200)
    miss=pg.evaluate(JS)
    pg.evaluate("submitTest()");pg.wait_for_timeout(1000)
    res=pg.evaluate("(document.body.innerText.match(/(\\d+) \\/ (\\d+)/)||[''])[0]")
    pg.click('text=Detailed Report');pg.wait_for_timeout(1500)
    bulbs=pg.evaluate("document.querySelectorAll('.explain-bulb').length")
    hl=pg.evaluate("document.querySelectorAll('.ans-hl').length")
    tot=pg.evaluate("current.questions.length")
    print('test-%s: result %s | controls missing: %s | highlights %d | bulbs %d | questions %d | page errors: %s'%(n,res,miss,hl,bulbs,tot,e))
    ok = res.split(' / ')[0]==res.split(' / ')[-1] and not miss and not e and bulbs>0
    print('PASS' if ok else 'FAIL');b.close();sys.exit(0 if ok else 1)
