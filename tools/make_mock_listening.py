#!/usr/bin/env python3
"""usage: make_mock_listening.py <source listening html> <N> -> www/mock/listening/test-NN.html (mock mode: 32 min, hidden audio controls, autoplay, postMessage result)"""
import sys,re
src,N=sys.argv[1],int(sys.argv[2]);NN='%02d'%N
s=open(src,encoding='utf-8').read()
def rep(a,b,count=1):
    global s
    if a not in s: sys.exit('ANCHOR NOT FOUND: '+a[:70])
    s=s.replace(a,b,count)
CSS=open('/home/claude/ielts-mestrr-/tools/mock_listening.css').read()
rep('</style>',CSS+'\n</style>')
# top bar: remove exit/clear, show mock label
s,n1=re.subn(r'(<div class="topbar" id="topbar">\s*)<div style="display:flex;align-items:center">.*?</div>',r'\1<div style="display:flex;align-items:center"><span style="font-weight:800;font-size:13px;opacity:.9">MOCK · Listening</span></div>',s,count=1,flags=re.S)
if not n1: sys.exit('topbar anchor')
rep('id="timerText">60:00','id="timerText">32:00')
rep('timeLeft=60*60','timeLeft=32*60')
rep('onclick="submitTest()"','onclick="mockSubmit()"')
s,n2=re.subn(r'<span class="audio-status" id="audioStatus">[^<]*</span>','<span class="audio-status" id="audioStatus">Loading audio…</span>',s,count=1)
if not n2: sys.exit('audioStatus')
s,n3=re.subn(r'<audio id="audio"[^>]*></audio>','<button id="mkStartAudio" type="button">▶ Start audio</button><audio id="audio" preload="metadata"></audio>',s,count=1)
if not n3: sys.exit('audio tag')
MOCKJS='''
/* ---- MOCK TEST MODE ---- */
const MOCK=true;
const MOCK_AUDIO_BASE='../../audio/'+(new URLSearchParams(location.search).get('a')||'Test %d');
function loadMockAudio(a){
  const exts=['.mp3','.m4a','.wav','.ogg'];let i=0;
  const tryNext=()=>{
    if(i>=exts.length){document.getElementById('audioStatus').textContent='Audio file not found. Ask the admin to upload it to the audio folder.';return}
    a.src=encodeURI(MOCK_AUDIO_BASE+exts[i++]);a.load();
  };
  a.onerror=()=>{tryNext()};
  tryNext();
}
function mockSubmit(){if(confirm('Submit the Listening test now? You cannot come back to it.'))submitTest(true)}
function __mockResumeInit(){}
'''%N
MOCKJS+=open(__import__('os').path.join(__import__('os').path.dirname(__file__),'mock_resume.js'),encoding='utf-8').read()
rep('let listeningHighlightRanges=[];','let listeningHighlightRanges=[];'+MOCKJS)
# error listener in init -> mock loader
s,n4=re.subn(r"a\.addEventListener\('error',\(\)=>\{document\.getElementById\('audioStatus'\)\.textContent='[^']*'\}\);\s*a\.load\(\);","loadMockAudio(a);",s,count=1)
if not n4: sys.exit('init audio anchor')
# onAudioReady: autoplay, no pause
rep("document.getElementById('audioStatus').textContent='Audio ready ✓';","""const st=document.getElementById('audioStatus');st.textContent='🔊 Audio is playing';
    if(!window.__autoPlayed){window.__autoPlayed=1;
      a.addEventListener('pause',()=>{if(!a.ended&&!window.__subm){a.play().catch(()=>{})}});
      a.addEventListener('ended',()=>{st.textContent='Audio finished'});
      a.play().catch(()=>{st.textContent='Tap to start the audio';const b=document.getElementById('mkStartAudio');b.style.display='block';b.onclick=()=>{a.play().then(()=>{b.style.display='none';st.textContent='🔊 Audio is playing'}).catch(()=>{})}});
    }""")
# submit: no confirm, post result
rep("function submitTest(auto=false){\n  if(!auto&&!confirm('Submit your answers now?'))return;","function submitTest(auto=false){")
rep("results={total,wrong,skip,detail};","""results={total,wrong,skip,detail};
  if(MOCK){
    window.__subm=true;
    const byPart={1:0,2:0,3:0,4:0};
    for(let q=1;q<=40;q++){if(detail[q]&&detail[q].correct&&!detail[q].skip)byPart[q<=10?1:q<=20?2:q<=30?3:4]++}
    try{const au=document.getElementById('audio');au.pause();au.removeAttribute('src');au.load()}catch(e){}
    document.body.innerHTML='<div style="padding:40px 20px;text-align:center;font-family:system-ui;color:#334155">Saving your answers…</div>';
    try{parent.postMessage({imaster:'mockmod',mod:'listening',total,wrong,skip,byPart,band:getBand(total),detail,elapsed:Math.floor((Date.now()-startTime)/1000)},'*')}catch(e){}
    return;
  }""")
open('/home/claude/ielts-mestrr-/www/mock/listening/test-%s.html'%NN,'w',encoding='utf-8').write(s)
print('written test-%s.html'%NN)
