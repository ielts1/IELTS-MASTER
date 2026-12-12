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
def letterrow(q,label,letters):
    btns=''.join('<button type="button" class="letter-btn no-hl" data-val="%s" onclick="selectLetter(%d,\'%s\',this)">%s</button>'%(L_,q,L_,L_) for L_ in letters)
    return '<div class="map-q-row markable"><span class="label"><span class="q-box">%d</span> %s</span><div class="letter-opts no-hl" data-q="%d">%s</div></div>'%(q,label,q,btns)
def box(title_,items): return '<div class="notes-card markable"><div class="heading">%s</div>'%title_+''.join(line('<b>%s.</b> %s'%(a,b)) for a,b in items)+'</div>'
p1=title('Questions 1–6')+BADGE+INS('Which hotel offers the following facilities?<br>Write the correct letter, <strong>A, B, C or D</strong>, next to Questions 1–6.<br><em>NB You may use any letter more than once.</em>')+\
 box('Hotels',[('A','Royal Hotel'),('B','Star Hotel'),('C','Winchester Hotel'),('D','All three hotels')])+\
 '<div class="notes-card">'+''.join(letterrow(q,l,'ABCD') for q,l in [(1,'Sea view'),(2,'Disabled access'),(3,'Indoor play area'),(4,'Choice of food'),(5,'Private dining room'),(6,'Group discount')])+'</div>'+\
 title('Questions 7–10',' style="margin-top:24px"')+INS('Complete the notes below.<br>Write <strong>ONE WORD ONLY</strong> for each answer.')+\
 '<div class="notes-card markable">'+sub('Things to do immediately')+line('Send a %s'%blank(7))+line('Make the %s to the Winchester Hotel'%blank(8))+sub('Things to do later')+line('Find out who needs help with %s'%blank(9))+line('Tell people not to bring any %s'%blank(10))+'</div>'
p2=title('Questions 11–14')+BADGE+INS('Choose the correct letter, <strong>A, B or C</strong>.')+\
 mcq(11,'People who act as hosts for Connections',[('A','are given a little money.'),('B','do not receive payment.'),('C','can apply for expenses.')])+\
 mcq(12,'Connections is for people from other countries who',[('A','have difficulty making friends.'),('B','are looking for temporary work.'),('C','can offer language support.')])+\
 mcq(13,'According to the speaker, what can a guest expect to do during their stay?',[('A','cook food for their host family.'),('B','explain their own family traditions.'),('C','discuss matters of personal interest.')])+\
 mcq(14,'According to the speaker, a long-term benefit of the Connections scheme could be',[('A','an increased understanding between cultures.'),('B','a programme of weekly visits.'),('C','more involvement from people of different communities.')])+\
 title('Questions 15–20',' style="margin-top:22px"')+INS('Complete the flow-chart below.<br>Choose <strong>SIX</strong> answers from the box and write the correct letter, <strong>A–H</strong>, next to Questions 15–20.')+\
 box('Box',[('A','acknowledgement'),('B','decision'),('C','identity'),('D','an interview'),('E','legal status'),('F','records'),('G','rejection'),('H','vetting')])+\
 '<div class="notes-card">'+''.join(letterrow(q,l,'ABCDEFGH') for q,l in [(15,'The applicant makes an initial phone call to the ______ department.'),(16,'The applicant sends in a reference to confirm his/her ______.'),(17,'The applicant returns the completed form with two photographs (one for ______ and one for the family).'),(18,'The applicant receives ______ within seven days.'),(19,'The applicant has ______ with a staff member.'),(20,'The applicant receives a final ______ in writing.')])+'</div>'
p3=title('Questions 21–24')+BADGE+INS('Choose the correct letter, <strong>A, B or C</strong>.')+\
 mcq(21,'The natural resources at Chumbe have increased since',[('A','more students have been involved in conservation.'),('B','the island gained protection under the law.'),('C','new species were brought in from other places.')])+\
 mcq(22,'What do we learn about the background to Chumbe’s education programme?',[('A','It was the idea of one of the Chumbe rangers.'),('B','It was privately funded for the first year.'),('C','It was designed to relate to the school curriculum.')])+\
 mcq(23,'The evaluation team reported that',[('A','some of the island’s resources still required better management.'),('B','both teachers and pupils had benefited from the field trips.'),('C','no changes to the education programme were necessary.')])+\
 mcq(24,'What materials have the Chumbe staff already produced?',[('A','a pack for students to use while they are on the field trip'),('B','a pack for teachers to use to follow up on the field trip'),('C','a pack to help teachers and students prepare for the field trip')])+\
 title('Questions 25–26',' style="margin-top:22px"')+INS('Choose <strong>TWO</strong> letters, <strong>A–E</strong>.')+\
 multi('25-26',25,26,'Which <strong>TWO</strong> topics does the presentation to schools include?',[('A','what to bring'),('B','nature reserve rules'),('C','how to get to Chumbe'),('D','first aid procedures'),('E','use of equipment')])+\
 title('Questions 27–28',' style="margin-top:22px"')+INS('Choose <strong>TWO</strong> letters, <strong>A–E</strong>.')+\
 multi('27-28',27,28,'Which <strong>TWO</strong> effects have changes to the education programme had?',[('A','Schools arrive on time more often.'),('B','Teachers have less preparation to do.'),('C','Pupils feel more confident.'),('D','The itinerary can be standardised.'),('E','The selection of pupils is easier.')])+\
 title('Questions 29–30',' style="margin-top:22px"')+INS('Choose <strong>TWO</strong> letters, <strong>A–E</strong>.')+\
 multi('29-30',29,30,'Which <strong>TWO</strong> things will Susan do during the rest of her stay?',[('A','read the evaluation report'),('B','take some photos'),('C','interview teachers'),('D','join one of the school groups'),('E','copy the materials pack')])
p4=title('Questions 31–40')+BADGE+INS('Complete the notes below.<br>Write <strong>ONE WORD ONLY</strong> for each answer.')+'<div class="notes-card markable"><div class="heading">Reintroducing the Beaver Population to Britain</div>'+\
 sub('Background')+line('Beavers were once native to Britain but were hunted extensively for their fur, meat, and a substance used in %s.'%blank(31))+line('One of the key concerns about reintroducing beavers is ensuring their long-term %s from illegal hunting and predators.'%blank(32))+line('The beaver’s %s plays an important role in regulating its body temperature and helping it swim efficiently.'%blank(33))+\
 sub('Ecological Impact')+line('The movement of beavers across different water systems is often compared to seasonal %s seen in other animal species.'%blank(34))+line('A secretion from beavers was historically used in %s production due to its strong scent.'%blank(35))+line('Some people opposed beaver reintroduction, claiming that their dam-building activities might cause %s for local communities.'%blank(36))+\
 sub('Environmental Benefits')+line('The presence of beavers in an area has been linked to an increase in %s as people visit to observe these animals.'%blank(37))+line('Beaver dams can help prevent %s by slowing down water flow and storing excess rainwater.'%blank(38))+line('The ponds created by beaver activity improve water quality by reducing %s levels, benefiting local ecosystems.'%blank(39))+line('Beavers contribute to biodiversity by creating habitats for fish, birds, and %s, which thrive in their modified environments.'%blank(40))+'</div>'

# replace panels
m=re.search(r'<div class="part-panel active" id="part1">.*?\n</div>\n\n</div></div>',s,re.S)
if not m: sys.exit('panels anchor')
panels='<div class="part-panel active" id="part1">\n%s\n</div>\n\n<div class="part-panel" id="part2">\n%s\n</div>\n\n<div class="part-panel" id="part3">\n%s\n</div>\n\n<div class="part-panel" id="part4">\n%s\n</div>\n\n</div></div>'%(p1,p2,p3,p4)
s=s[:m.start()]+panels+s[m.end():]

# answers
ANS="""const ANSWERS={
  1:['B'],2:['D'],3:['C'],4:['A'],5:['A'],6:['C'],7:['deposit'],8:['invitations','invitation'],9:['transport'],10:['presents','present','gifts','gift'],
  11:['B'],12:['A'],13:['C'],14:['A'],15:['H'],16:['C'],17:['F'],18:['A'],19:['D'],20:['B'],
  21:['B'],22:['C'],23:['B'],24:['C'],'25-26':['B','E'],'27-28':['A','C'],'29-30':['C','D'],
  31:['transport'],32:['protection'],33:['tail'],34:['migration'],35:['perfume'],36:['headaches'],37:['tourism'],38:['flood','flooding','floods'],39:['nitrogen'],40:['insects','insect']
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
EV=[(1,r"looks right out over the bay",'right out over the bay'),(2,r"Winchester would be fine",'Winchester would be fine'),(3,r"The Royal hasn't got anything",'The Winchester has one'),(4,r"only one where there'd be a choice","only one where there'd be a choice"),(5,r"only one that can provide that",'The Royal'),(6,r"good reduction",'reduction'),
 (7,r"Just a deposit",'deposit'),(8,r"buy some invitations",'invitations'),(9,r"want transport",'transport'),(10,r"doesn't want presents",'presents'),
 (11,r"all our hosts are unpaid",'unpaid'),(12,r"become quite lonely or isolated",'lonely or isolated'),(13,r"customs and way of life",'customs and way of life'),(14,r"more aware of the ways",'more aware of the ways'),
 (15,r"phone call to our vetting",'vetting'),(16,r"identity check",'identity'),(17,r"held in our records",'records'),(18,r"within a week",'within a week'),(19,r"interview team",'interview'),(20,r"hear the result from us",'hear the result'),
 (21,r"officially designated a nature reserve",'officially designated a nature reserve'),(22,r"link directly into the school's ecology",'link directly into the school'),(23,r"enjoyable and stimulating",'enjoyable and stimulating'),(24,r"produced for use in class prior",'produced for use in class prior to the field trips'),
 (25,r"how they have to behave",'how they have to behave'),(26,r"correct handling of snorkeling",'correct handling of snorkeling apparatus'),(27,r"feel better prepared",'feel better prepared'),(28,r"gauge the level",'gauge the level'),
 (29,r"I'd like to ask a few of the teachers",'ask a few of the teachers'),(30,r"participate in one of the field trips",'participate in one of the field trips'),
 (31,r"transport industries",'transport'),(32,r"offer beavers protection",'protection'),(33,r"their tail",'tail'),(34,r"display a type of migration",'migration'),(35,r"manufacturing of perfume",'perfume'),(36,r"leading to headaches",'headaches'),(37,r"stimulate tourism",'tourism'),(38,r"risk of flood",'flood'),(39,r"concentration of nitrogen",'nitrogen'),(40,r"Among the most abundant of these are insects",'insects')]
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
const GMAP={25:'25-26',26:'25-26',27:'27-28',28:'27-28',29:'29-30',30:'29-30'};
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
  [['25-26',25,26],['27-28',27,28],['29-30',29,30]].forEach(([g,q1,q2])=>{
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
rep("[18,19,20].forEach(q=>{","[1,2,3,4,5,6,15,16,17,18,19,20].forEach(q=>{")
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
s=s.replace('October 2026 Test 2','October 2026 Test 5').replace('audio/listening/test-2.mp3','audio/listening/test-5.mp3')
open(out,'w',encoding='utf-8').write(s)
print('ok',len(s))
