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
p1=title('Questions 1–10')+BADGE+INS('Complete the notes below.<br>Write <strong>ONE WORD AND/OR A NUMBER</strong> for each answer.')+'<div class="notes-card markable"><div class="heading">Australian Overseas Relocation Agency</div>'+\
 sub('Personal information')+line('Name: Helen Green')+line('Current address: 42 %s Road, Kew, <strong>London</strong>'%blank(1))+line('Telephone: %s'%blank(2,150))+\
 line('Relocation to: Brisbane')+line('Employer: Kirkby Technology')+line('Will move in: early %s'%blank(3))+\
 sub('Accommodation')+line('type of accommodation required at first: a central %s'%blank(4))+line('preferred location: near a %s'%blank(5))+line('client will need %s for the accommodation'%blank(6))+\
 sub('Schooling')+line("client's son: to go into grade %s"%blank(7))+line('type of school: high school, preferably %s'%blank(8))+line("client to send the child's %s"%blank(9))+\
 sub('The client would also like:')+line('information about a chess club for her son')+line('to play in a %s'%blank(10))+'</div>'
# ---------------- Part 2
b64=io.BytesIO(); im=Image.open(mapimg).convert('RGB'); im.save(b64,'JPEG',quality=88,optimize=True)
img='data:image/jpeg;base64,'+base64.b64encode(b64.getvalue()).decode()
def maprow(q,label):
    btns=''.join('<button type="button" class="letter-btn no-hl" data-val="%s" onclick="selectLetter(%d,\'%s\',this)">%s</button>'%(L,q,L,L) for L in 'ABCDEFGH')
    return '<div class="map-q-row markable"><span class="label"><span class="q-box">%d</span> %s</span><div class="letter-opts no-hl" data-q="%d">%s</div></div>'%(q,label,q,btns)
p2=title('Questions 11–15')+BADGE+INS('Label the map below.<br>Write the correct letter, <strong>A–H</strong>, next to Questions 11–15.')+'<div class="notes-card"><div class="map-wrap"><img src="%s" alt="Bibliostack – Ground Floor map"></div>'%img+\
 ''.join(maprow(q,l) for q,l in [(11,'Seating area'),(12,'Cushions'),(13,'Computer bench'),(14,'Café bar'),(15,'Newspapers')])+'</div>'+\
 title('Questions 16–20','  style="margin-top:24px"'.replace('  ',' '))+INS('Choose the correct letter, <strong>A</strong>, <strong>B</strong> or <strong>C</strong>.')+\
 mcq(16,'The bookshop aims to',[('A','sell as many books as possible.'),('B','create an energetic environment.'),('C','attract people to remain in the shop.')])+\
 mcq(17,'Children’s books are located',[('A','ground floor.'),('B','highest level.'),('C','midway up.')])+\
 mcq(18,'For parents to relax, the bookshop provides',[('A','trained floor staff to take care of children.'),('B','a free nursery service.'),('C','professional child care.')])+\
 mcq(19,'The aim of the regular book reading is',[('A','to sell more books.'),('B','to bring authors together.'),('C','to generate income by charging for tickets.')])+\
 mcq(20,'Participants at the poetry workshops were able to',[('A','have their work published.'),('B','become professional poets.'),('C','receive feedback and encouragement from an expert.')])
# ---------------- Part 3
p3=title('Questions 21–26')+BADGE+INS('Choose the correct letter, <strong>A</strong>, <strong>B</strong> or <strong>C</strong>.')+\
 mcq(21,'Adele read the article about Bitublocks because',[('A','it’ll help her write an assignment.'),('B','she has to present it at a seminar.'),('C','it’s on her dissertation topic.')])+\
 mcq(22,'What does Adele think is the most innovative aspect of the manufacture of Bitublocks?',[('A','It uses entirely recycled materials.'),('B','It does not involve a chemical reaction.'),('C','It is such a simple process.')])+\
 mcq(23,'Ray was surprised to read that the Bitublocks are so',[('A','stable.'),('B','light.'),('C','absorbent.')])+\
 mcq(24,'What do both Adele and Ray say about the manufacture of Bitublocks?',[('A','Existing methods are used.'),('B','Cheap materials are used.'),('C','Only local materials are used.')])+\
 mcq(25,'What insight did Ray get from reading about the hospital building?',[('A','how quickly UK building projects are growing'),('B','how poor UK construction materials are'),('C','how much material the UK construction industry uses')])+\
 mcq(26,'Adele thinks the research into the hospital was included in the article to show',[('A','how much recycled material is currently used.'),('B','ways to improve the levels of recycling.'),('C','problems caused when using recycled materials.')])+\
 title('Questions 27–28',' style="margin-top:22px"')+INS('Choose <strong>TWO</strong> letters, <strong>A–E</strong>.')+\
 multi('27-28',27,28,'Which <strong>TWO</strong> things make Veggieblocks different from Bitublocks?',[('A','They are cheaper to produce.'),('B','They have a more acceptable colour.'),('C','They are simpler to manufacture.'),('D','They have problems with their smell.'),('E','They can be more easily covered.')])+\
 title('Questions 29–30',' style="margin-top:22px"')+INS('Choose <strong>TWO</strong> letters, <strong>A–E</strong>.')+\
 multi('29-30',29,30,'Which <strong>TWO</strong> things about the future of the construction industry do Adele and Ray agree on?',[('A','Architects will be willing to use new materials.'),('B','Bitublocks will have a major impact.'),('C','The industry will change very fast.'),('D','Veggieblocks will become very popular.'),('E','Financial incentives will be an important influence.')])
# ---------------- Part 4
p4=title('Questions 31–40')+BADGE+INS('Complete the notes below.<br>Write <strong>ONE WORD ONLY</strong> for each answer.')+'<div class="notes-card markable"><div class="heading">African Clawed Frog (Xenopus Laevis)</div>'+\
 sub('Description')+line('They have no tongue or external ears.')+line('Their skin is %s'%blank(31))+line('The mucus on their skin is for %s'%blank(32))+line('Male frogs are %s the size of female frogs.'%blank(33))+\
 sub('Habitats')+line('They prefer %s water.'%blank(34))+line('They live in oases or glacier-covered lakes.')+line('They live in a condition with a high level of %s'%blank(35))+line('In the condition of drought, they can survive in %s for a long period of time.'%blank(36))+\
 sub('Diet')+line('They use the sense of %s to capture food.'%blank(37))+line('They use their claws to tear apart ample food.')+line('They use their front feet and a unique %s system when feeding.'%blank(38))+\
 sub('Other information')+line('People in some states of the USA regard them as %s'%blank(39))+line('The mucus on their skin has %s properties.'%blank(40))+'</div>'

# replace panels
m=re.search(r'<div class="part-panel active" id="part1">.*?\n</div>\n\n</div></div>',s,re.S)
if not m: sys.exit('panels anchor')
panels='<div class="part-panel active" id="part1">\n%s\n</div>\n\n<div class="part-panel" id="part2">\n%s\n</div>\n\n<div class="part-panel" id="part3">\n%s\n</div>\n\n<div class="part-panel" id="part4">\n%s\n</div>\n\n</div></div>'%(p1,p2,p3,p4)
s=s[:m.start()]+panels+s[m.end():]

# answers
ANS="""const ANSWERS={
  1:['station'],2:['02079460385','0207 9460385'],3:['august'],4:['apartment'],5:['park'],6:['furniture'],7:['8','eight'],8:['private'],9:['report'],10:['band'],
  11:['C'],12:['F'],13:['D'],14:['A'],15:['H'],
  16:['C'],17:['B'],18:['C'],19:['A'],20:['C'],
  21:['B'],22:['B'],23:['C'],24:['A'],25:['C'],26:['A'],
  '27-28':['B','D'],'29-30':['A','E'],
  31:['smooth'],32:['protection'],33:['half'],34:['still'],35:['salt'],36:['mud'],37:['smell'],38:['pump'],39:['pest'],40:['antibiotic']
};"""
m=re.search(r'const ANSWERS=\{.*?\n\};',s,re.S)
if not m: sys.exit('ANSWERS anchor')
s=s[:m.start()]+ANS+s[m.end():]

# transcript
raw=open(trf,encoding='utf-8').read()
a=raw.index('Part one.'); b=raw.index('Answer key')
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
EV=[(1,r"42 Station Road",'Station'),(2,r"O207 9460385",'O207 9460385'),(3,r"beginning of August",'August'),(4,r"apartment that's fairly central",'apartment'),(5,r"close to a park",'park'),(6,r"hire some for you",'hire some'),
 (7,r"repeats? grade 8",'grade 8'),(8,r"private school",'private'),(9,r"copy of your son's report",'report'),(10,r"find a band",'band'),
 (11,r"main seating area",'main seating area'),(12,r"piles of colored cushions",'cushions'),(13,r"computer bench",'computer bench'),(14,r"small café bar",'café bar'),(15,r"stand where we keep a selection of local and national newspapers",'newspapers'),
 (16,r"draw people in",'draw people in'),(17,r"very top level",'very top level'),(18,r"qualified nursery staff",'qualified nursery staff'),(19,r"We don't make a charge",'part of it being read aloud'),(20,r"kind and encouraging",'kind and encouraging'),
 (21,r"summary of the article for next week's seminar",'summary of the article for next week\'s seminar'),(22,r"no need for a chemical reaction",'no need for a chemical reaction'),(23,r"water absorption tests",'water absorption tests'),(24,r"haven't had to develop any new methods",'any new methods'),
 (25,r"so much more material is used by builders",'so much more material is used by builders'),(26,r"already quite high levels of recycling",'already quite high levels of recycling'),
 (27,r"quite smelly",'smelly'),(28,r"pleasant light beige",'pleasant light beige'),(29,r"Architects are a different matter",'Architects'),(30,r"tax breaks",'tax breaks'),
 (31,r"smooth skin",'smooth'),(32,r"skin protection",'protection'),(33,r"half as big",'half'),(34,r"still water",'still'),(35,r"high salt levels",'salt'),(36,r"burrow themselves into mud",'mud'),(37,r"sense of smell",'smell'),(38,r"pump system",'pump'),(39,r"seen as a type of pest",'pest'),(40,r"properties of antibiotic",'antibiotic')]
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
rep('</style>',css+'\n'+mcss.group(0)+'\n</style>')
# js
JS="""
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
    if(q>=27&&q<=30){const g=q<=28?'27-28':'29-30';a=!!(userAns[g]&&userAns[g].length>0)}else a=!!userAns[q];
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
    if(q>=27&&q<=30)continue;
    const u=userAns[q]; const ok=isCorrect(q,u||'');
    const skipped=!u||!String(u).trim();
    detail[q]={user:u||'',correct:ok,key:ANSWERS[q],skip:skipped};
    if(skipped)skip++; else if(ok)total++; else wrong++;
  }
  [['27-28',27,28],['29-30',29,30]].forEach(([g,q1,q2])=>{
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
rep("[18,19,20].forEach(q=>{","[11,12,13,14,15].forEach(q=>{")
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
s=s.replace('October 2026 Test 2','October 2026 Test 3').replace('audio/listening/test-2.mp3','audio/listening/test-3.mp3')
open(out,'w',encoding='utf-8').write(s)
print('ok',len(s))
