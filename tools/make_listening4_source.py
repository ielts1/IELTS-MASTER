#!/usr/bin/env python3
"""Builds the Test 3 listening SOURCE html (same format as the user's Test 2 html, plus MCQ / choose-two / map letters)
from the Test 2 source + data below. Then run make_mock_listening.py on the output.
usage: make_listening3_source.py <test2 source html> <test1 source html (for css)> <map.png> <transcript.txt> <out.html>"""
import sys,re,json,base64,io
from PIL import Image
t2,t1,mapimg,trf,out=sys.argv[1:6]
s=open(t2,encoding='utf-8').read()
t1s=open(t1,encoding='utf-8').read()
def rep(a,b,count=1):
    global s
    if a not in s: sys.exit('ANCHOR NOT FOUND: '+a[:80])
    s=s.replace(a,b,count)

def blank(q,w=None):
    st=' style="min-width:%dpx"'%w if w else ''
    return '<span class="q-box">%d</span><input class="blank" data-q="%d" type="text" autocomplete="off" spellcheck="false"%s>'%(q,q,st)
def line(t): return '<div class="note-line">%s</div>'%t
def sub(t,small=False): return '<div class="subheading"%s>%s</div>'%(' style="font-size:13px;margin-top:8px"' if small else '',t)
def mcq(q,text,opts):
    h='<div class="mcq-block" data-q="%d"><div class="mcq-q"><span class="q-box">%d</span> %s</div>'%(q,q,text)
    for L,t in opts: h+='<label class="mcq-option" onclick="selectMCQ(this,%d,\'%s\')"><span class="letter">%s</span><span class="text">%s</span></label>'%(q,L,L,t)
    return h+'</div>'
def multi(g,q1,q2,text,opts):
    h='<div class="multi-block" data-group="%s"><div class="mcq-q"><span class="q-box">%d</span><span class="q-box">%d</span> %s</div>'%(g,q1,q2,text)
    for L,t in opts: h+='<label class="multi-option" onclick="toggleMulti(this,\'%s\',\'%s\')"><span class="check">✓</span><span class="text">%s. %s</span></label>'%(g,L,L,t)
    return h+'</div>'
def title(t,extra=''): return '<div class="section-title"%s>%s</div>'%(extra,t)
INS=lambda t:'<div class="instructions markable">%s</div>'%t
BADGE='<div class="section-meta"><span class="practice-badge">Practice this section only</span></div>'

# ---------------- Part 1
def tcell(q,w=None): return blank(q,w)
p1=title('Questions 1–6')+BADGE+INS('Complete the table below.<br>Write <strong>ONE WORD AND/OR A NUMBER</strong> for each answer.')+\
 '<div class="notes-card markable" style="overflow-x:auto"><div class="heading">Beechen Festival</div><table class="ftable"><thead><tr><th>Date</th><th>Time</th><th>Activity</th><th>Place</th><th>Comments</th></tr></thead><tbody>'+\
 '<tr><td>June 19th</td><td>7 p.m.</td><td>Concert</td><td>The %s</td><td></td></tr>'%blank(1)+\
 '<tr><td>June 20th</td><td>%s p.m.</td><td>Tour</td><td>Meet at the %s</td><td>Includes a visit to an old flour mill</td></tr>'%(blank(2),blank(3))+\
 '<tr><td>June 21st</td><td>All day</td><td>Children’s %s competition</td><td>Beechen Community Centre</td><td>Bring a %s</td></tr>'%(blank(4),blank(5))+\
 '<tr><td>June 21st</td><td>Evening</td><td>Fireworks</td><td>By the %s</td><td></td></tr>'%blank(6)+'</tbody></table></div>'+\
 title('Questions 7–10',' style="margin-top:24px"')+INS('Complete the notes below.<br>Write <strong>ONE WORD AND/OR A NUMBER</strong> for each answer.')+\
 '<div class="notes-card markable">'+line('This year, activities end by %s p.m.'%blank(7))+line('There won’t be any %s in the town centre this year.'%blank(8))+line('The festival’s web address is www. %s .com.'%blank(9))+line('Festival organisers would like to receive %s.'%blank(10))+'</div>'
# ---------------- Part 2
b64=io.BytesIO(); im=Image.open(mapimg).convert('RGB'); im.save(b64,'JPEG',quality=88,optimize=True)
img='data:image/jpeg;base64,'+base64.b64encode(b64.getvalue()).decode()
def letterrow(q,label,letters):
    btns=''.join('<button type="button" class="letter-btn no-hl" data-val="%s" onclick="selectLetter(%d,\'%s\',this)">%s</button>'%(L_,q,L_,L_) for L_ in letters)
    return '<div class="map-q-row markable"><span class="label"><span class="q-box">%d</span> %s</span><div class="letter-opts no-hl" data-q="%d">%s</div></div>'%(q,label,q,btns)
p2=title('Questions 11–12')+BADGE+INS('Choose <strong>TWO</strong> letters, <strong>A–E</strong>.')+\
 multi('11-12',11,12,'Which <strong>TWO</strong> items will participants receive when they check in?',[('A','A class list'),('B','A face towel'),('C','A name tag'),('D','A shoe bag'),('E','A water bottle')])+\
 title('Questions 13–14',' style="margin-top:22px"')+INS('Choose <strong>TWO</strong> letters, <strong>A–E</strong>.')+\
 multi('13-14',13,14,'Which <strong>TWO</strong> activities will be hosted in the first afternoon and evening?',[('A','Costume making'),('B','A musical show'),('C','An informal dance'),('D','A talk on dance history'),('E','A dance test')])+\
 title('Questions 15–20',' style="margin-top:22px"')+INS('Label the map below.<br>Write the correct letter, <strong>A–J</strong>, next to Questions 15–20.')+'<div class="notes-card"><div class="map-wrap"><img src="%s" alt="Community centre plan"></div>'%img+\
 ''.join(letterrow(q,l,'ABCDEFGHIJ') for q,l in [(15,'Shower room'),(16,'Bunkroom'),(17,'Games room'),(18,'Reception'),(19,'Medical centre'),(20,'Store')])+'</div>'
# ---------------- Part 3
p3=title('Questions 21–22')+BADGE+INS('Choose <strong>TWO</strong> letters, <strong>A–E</strong>.')+\
 multi('21-22',21,22,'What <strong>TWO</strong> problems do the students identify with “learning videos”?',[('A','Babies lose interest too quickly.'),('B','Babies need to explore things.'),('C','Babies want to be with other babies.'),('D','Babies’ eyes may be damaged.'),('E','Babies should have contact with adults.')])+\
 title('Questions 23–24',' style="margin-top:22px"')+INS('Choose <strong>TWO</strong> letters, <strong>A–E</strong>.')+\
 multi('23-24',23,24,'When discussing the “present research”, Maia is surprised that <strong>TWO</strong> things:',[('A','Ordinary people have altered their habits.'),('B','The findings are very detailed.'),('C','Most babies behave the same way.'),('D','Boys and girls like different toys.'),('E','The methodology has been criticised.')])+\
 title('Questions 25–26',' style="margin-top:22px"')+INS('Choose <strong>TWO</strong> letters, <strong>A–E</strong>.')+\
 multi('25-26',25,26,'What <strong>TWO</strong> things impress the students about the bilingual experiment in Spain?',[('A','The long-term effects of the lessons'),('B','The large number of research subjects'),('C','The fact that the children enjoyed themselves'),('D','The fact that teachers had the same training'),('E','The response of schools to the findings')])+\
 title('Questions 27–30',' style="margin-top:22px"')+INS('What was the finding of each of the following research studies?<br>Choose <strong>FOUR</strong> answers from the box and write the correct letter, <strong>A–F</strong>, next to Questions 27–30.')+\
 '<div class="notes-card markable"><div class="heading">Findings</div>'+''.join(line('<b>%s.</b> %s'%(a,b)) for a,b in [('A','Babies understand cause and effect.'),('B','Babies like physical exercise.'),('C','Babies like their actions to be copied.'),('D','Babies are excited by surprises.'),('E','Babies recognise basic grammar.'),('F','Babies like to help other people.')])+'</div>'+\
 '<div class="notes-card">'+''.join(letterrow(q,l,'ABCDEF') for q,l in [(27,'Dr Pritchard’s study'),(28,'The three-year-olds study'),(29,'Professor Michelson’s study'),(30,'The United States study')])+'</div>'
# ---------------- Part 4
p4=title('Questions 31–40')+BADGE+INS('Complete the notes below.<br>Write <strong>ONE WORD ONLY</strong> for each answer.')+'<div class="notes-card markable"><div class="heading">Australian Crocodiles</div>'+\
 sub('Research methods')+line('This research is world-leading because %s is used in the study.'%blank(31))+line('In previous studies, the tests were done with %s.'%blank(32))+line('Problem of the old device: always losing %s.'%blank(33))+\
 line('The crocodiles are not easily captured, as they are cautious and try to avoid being followed by %s.'%blank(34))+line('A tracking device is attached to the %s of the crocodile.'%blank(35))+\
 sub('Relocation of crocodiles')+line('Scientists relocate the crocodiles by using a %s.'%blank(36))+line('Relocated crocodiles follow the most %s route home.'%blank(37))+line('Crocodiles can find their way because they have the ability to %s.'%blank(38))+\
 sub('Conclusions')+line('The crocodiles find their direction by using their senses to the %s.'%blank(39))+line('Crocodiles have the same migration system as %s.'%blank(40))+'</div>'

# replace panels
m=re.search(r'<div class="part-panel active" id="part1">.*?\n</div>\n\n</div></div>',s,re.S)
if not m: sys.exit('panels anchor')
panels='<div class="part-panel active" id="part1">\n%s\n</div>\n\n<div class="part-panel" id="part2">\n%s\n</div>\n\n<div class="part-panel" id="part3">\n%s\n</div>\n\n<div class="part-panel" id="part4">\n%s\n</div>\n\n</div></div>'%(p1,p2,p3,p4)
s=s[:m.start()]+panels+s[m.end():]

# answers
ANS="""const ANSWERS={
  1:['theater','theatre'],2:['4.30','4:30','430','4 30','04.30'],3:['station'],4:['cooking'],5:['plate'],6:['river'],7:['11.15','11:15','1115','11 15'],8:['parking'],9:['events'],10:['feedback'],
  '11-12':['A','D'],'13-14':['C','D'],15:['C'],16:['E'],17:['I'],18:['F'],19:['D'],20:['B'],
  '21-22':['B','E'],'23-24':['B','C'],'25-26':['A','D'],27:['C'],28:['F'],29:['A'],30:['E'],
  31:['satellites','satellite'],32:['radio'],33:['signals','signal'],34:['humans','human'],35:['head'],36:['helicopter'],37:['direct'],38:['navigate'],39:['sun'],40:['birds','bird']
};"""
m=re.search(r'const ANSWERS=\{.*?\n\};',s,re.S)
if not m: sys.exit('ANSWERS anchor')
s=s[:m.start()]+ANS+s[m.end():]

# transcript
raw=open(trf,encoding='utf-8').read()
a=raw.index('AUDIO SCRIPT'); b=raw.index('ANSWER KEY')
body=raw[a:b]
paras=[];cur=''
for ln in body.split('\n'):
    ln=ln.strip().replace('\x0c','')
    if not ln: continue
    cur=(cur+' '+ln).strip()
    if re.search(r'[.?!\]]$',cur) and not re.search(r'\b(Mr|Dr|St)\.$',cur):
        paras.append(cur);cur=''
if cur: paras.append(cur)
sents=[]
for p in paras:
    if p=='---': continue
    for x in re.split(r'(?<=[.?!])\s+(?=[A-Z\[\'"])',p):
        x=x.strip()
        if x: sents.append(x)
# evidence: (q, regex of sentence, answer text to bold)
EV=[(1,r"in the theat",'theater'),(2,r"four thirty",'four thirty'),(3,r"at the station",'station'),(4,r"cooking instead",'cooking'),(5,r"a plate",'plate'),(6,r"next to the river",'river'),(7,r"eleven fifteen",'eleven fifteen'),(8,r"parking in the town cent",'parking'),(9,r"www\.events",'events'),(10,r"give feedback",'feedback'),
 (11,r"class list",'class list'),(12,r"shoe bag",'shoe bag'),(13,r"informal dance",'informal dance'),(14,r"development of dance",'development of dance'),
 (15,r"shower room is on your left",'shower room'),(16,r"second room to your left",'second room to your left'),(17,r"games room with dart",'games room'),(18,r"reception is located",'reception'),(19,r"right opposite the reception",'right opposite the reception'),(20,r"grab a snack at the store",'store'),
 (21,r"babies ought to have playtime",'playtime'),(25,r"long-term benefit",'long-term benefit'),(27,r"Pritchard monitored",'Pritchard'),(28,r"study of three-year-olds",'three-year-olds'),(31,r"satellite",'satellite'),(32,r"radio",'radio'),(33,r"signals",'signals'),(34,r"humans",'humans'),(35,r"attached to the head",'head'),(36,r"helicopter",'helicopter'),(37,r"direct route",'direct'),(38,r"navigate",'navigate'),(39,r"\bsun\b",'sun'),(40,r"birds",'birds')]
import html as H
lines=[];t=3.0;used=set()
for sx in sents:
    sx2=re.sub(r"\bO207\b","0207",sx) if False else sx
    h=H.escape(sx2,quote=False).replace("'","&#39;") if False else H.escape(sx2,quote=False)
    tags=[]
    for q,rx,ans in EV:
        if q in used: continue
        if re.search(rx,sx):
            used.add(q)
            i=h.lower().find(H.escape(ans,quote=False).lower())
            if i>=0: h=h[:i]+'<strong>'+h[i:i+len(ans)]+'</strong>'+h[i+len(ans):]
            tags.append(q)
    if tags:
        h="<span class='answer-evidence'>%s</span> "%h+' '.join("<span class='q-evidence-tag'>Q%d</span>"%q for q in tags)
    lines.append({'t':int(t),'html':h})
    w=len(sx.split());t+=max(1.2,w/2.6)
    if re.search(r'(look at questions|check your answers)',sx,re.I): t+=25 if 'look at' in sx else 40
missing=[q for q,_,_ in EV if q not in used]
print('evidence missing:',missing)
TR='const TRANSCRIPTS = '+json.dumps({'1':lines},ensure_ascii=False)+';'
m=re.search(r'const TRANSCRIPTS = \{.*?\};\n',s,re.S)
if not m: sys.exit('TR anchor')
s=s[:m.start()]+TR+'\n'+s[m.end():]

# css
css=re.findall(r'/\* MCQ \*/.*?\.mcq-option \.text \{[^}]*\}',t1s,re.S)[0]
mcss=re.search(r'\.multi-block \{.*?\.multi-option\.wrong-opt \.check \{[^}]*\}',t1s,re.S)
if not mcss: sys.exit('multi css')
FT='.ftable{width:100%;border-collapse:collapse;font-size:14px}.ftable th,.ftable td{border:1px solid #e2e8f0;padding:7px 8px;text-align:left;vertical-align:top}.ftable th{background:#f1f5f9;font-size:13px}.ftable .blank{min-width:64px!important;width:84px;font-size:14px;padding:5px 7px}.ftable .q-box{margin:0 3px}'
rep('</style>',FT+css+'\n'+mcss.group(0)+'\n</style>')
# js
JS="""
const GMAP={11:'11-12',12:'11-12',13:'13-14',14:'13-14',21:'21-22',22:'21-22',23:'23-24',24:'23-24',25:'25-26',26:'25-26'};
function selectMCQ(el,q,val){
  if(isReview)return;
  el.closest('.mcq-block').querySelectorAll('.mcq-option').forEach(o=>o.classList.remove('selected'));
  el.classList.add('selected');userAns[q]=val;updateAnswered();
}
function toggleMulti(el,group,val){
  if(isReview)return;
  const block=el.closest('.multi-block');
  if(el.classList.contains('selected'))el.classList.remove('selected');
  else{if(block.querySelectorAll('.multi-option.selected').length>=2)return;el.classList.add('selected')}
  const vals=Array.from(block.querySelectorAll('.multi-option.selected')).map(o=>o.querySelector('.text').textContent.trim()[0]).sort();
  userAns[group]=vals;updateAnswered();
}
function updateAnswered(){
  document.querySelectorAll('.blank').forEach(inp=>{
    if(inp.value.trim())userAns[inp.dataset.q]=inp.value.trim(); else delete userAns[inp.dataset.q];
  });
  document.querySelectorAll('.q-num-btn').forEach(btn=>{
    const q=parseInt(btn.dataset.q);let a;
    const g=GMAP[q];if(g){a=!!(userAns[g]&&userAns[g].length>0)}else a=!!userAns[q];
    btn.classList.toggle('answered',a&&!isReview);
  });
}
"""
m=re.search(r'function updateAnswered\(\)\{.*?\n\}\n',s,re.S)
if not m: sys.exit('updateAnswered anchor')
s=s[:m.start()]+JS.lstrip('\n')+s[m.end():]
# submitTest scoring
a=s.index('  for(let q=1;q<=40;q++){\n    const u=userAns[q]; const ok=isCorrect(q,u||\'\');')
bnd=s.index("  results={total,wrong,skip,detail};")
SC="""  for(let q=1;q<=40;q++){
    if(GMAP[q])continue;
    const u=userAns[q]; const ok=isCorrect(q,u||'');
    const skipped=!u||!String(u).trim();
    detail[q]={user:u||'',correct:ok,key:ANSWERS[q],skip:skipped};
    if(skipped)skip++; else if(ok)total++; else wrong++;
  }
  [['11-12',11,12],['13-14',13,14],['21-22',21,22],['23-24',23,24],['25-26',25,26]].forEach(([g,q1,q2])=>{
    const u=userAns[g]||[]; const k=ANSWERS[g]; let got=0;
    k.forEach(c=>{if(u.includes(c))got++});
    total+=got; const skipped=u.length===0;
    if(skipped)skip+=2; else wrong+=(2-got);
    detail[g]={user:u,correct:got===2,key:k,marks:got,skip:skipped};
    detail[q1]={user:u.join(', ')||'',correct:u.includes(k[0]),key:k,skip:skipped};
    detail[q2]={user:u.join(', ')||'',correct:u.includes(k[1]),key:k,skip:skipped};
  });
"""
s=s[:a]+SC+s[bnd:]
# review
rep("[18,19,20].forEach(q=>{","[15,16,17,18,19,20,27,28,29,30].forEach(q=>{")
REV="""  document.querySelectorAll('.mcq-block').forEach(blk=>{
    const q=blk.dataset.q; const d=results.detail[q]; if(!d)return;
    blk.querySelectorAll('.mcq-option').forEach(o=>{
      const L=o.querySelector('.letter').textContent.trim();
      if(L===d.key[0])o.classList.add('correct-opt');
      if(d.user===L){o.classList.add('selected'); if(!d.correct)o.classList.add('wrong-opt')}
      o.style.pointerEvents='none';
    });
  });
  document.querySelectorAll('.multi-block').forEach(blk=>{
    const d=results.detail[blk.dataset.group]; if(!d)return;
    const us=new Set(d.user||[]), cs=new Set(d.key);
    blk.querySelectorAll('.multi-option').forEach(o=>{
      const L=o.querySelector('.text').textContent.trim()[0];
      if(cs.has(L))o.classList.add('correct-opt');
      if(us.has(L)){o.classList.add('selected'); if(!cs.has(L))o.classList.add('wrong-opt')}
      o.style.pointerEvents='none';
    });
  });
"""
rep("  document.querySelectorAll('.q-num-btn').forEach(btn=>{\n    const q=parseInt(btn.dataset.q); btn.classList.remove('answered');",REV+"  document.querySelectorAll('.q-num-btn').forEach(btn=>{\n    const q=parseInt(btn.dataset.q); btn.classList.remove('answered');")
# names
s=s.replace('October 2026 Test 2','October 2026 Test 4').replace('audio/listening/test-2.mp3','audio/listening/test-4.mp3')
open(out,'w',encoding='utf-8').write(s)
print('ok',len(s))
