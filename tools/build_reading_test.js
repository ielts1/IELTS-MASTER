#!/usr/bin/env node
// usage: node tools/build_reading_test.js tools/new_tests/<slug>.json <N>
// spec = {id,title,passage:[...],questions:[...],groups:[...],explain:{"n":{ans,question,explanation,tip}}}
// Builds www/reading/test-NN.html from the engine in www/reading/test-92.html and validates the data.
const fs=require('fs'),path=require('path');
const root=path.join(__dirname,'..');
const [spec,N]=process.argv.slice(2);if(!spec||!N){console.error('usage');process.exit(1)}
const S=JSON.parse(fs.readFileSync(spec,'utf8'));
const NN=String(N).padStart(2,'0');
const norm=s=>String(s).replace(/\s+/g,' ').trim();
const errs=[],warn=[];
if(!/^pdf-[a-z0-9-]+$/.test(S.id))errs.push('id must be pdf-kebab-case');
const P=S.passage.map(norm);
const nums=S.questions.map(q=>q.number).sort((a,b)=>a-b);
nums.forEach((n,i)=>{if(i&&n!==nums[i-1]+1)errs.push('non-contiguous at '+n)});
if(new Set(nums).size!==nums.length)errs.push('duplicate numbers');
for(const q of S.questions){
 if(!q.text||!q.type||q.answer===undefined)errs.push('Q'+q.number+' incomplete');
 if(q.ngNote!==(q.answer==='NOT GIVEN'))errs.push('Q'+q.number+' ngNote mismatch');
 if(q.answer!=='NOT GIVEN'){
  if(!q.evidence)errs.push('Q'+q.number+' missing evidence');
  else if(!P.some(p=>p.includes(norm(q.evidence))))errs.push('Q'+q.number+' evidence NOT found verbatim in passage: '+q.evidence.slice(0,60));
 }
}
for(const g of S.groups){
 if(g.instructionSource!=='source-pdf')errs.push('group '+g.start+' instructionSource');
 const c=S.questions.filter(q=>q.number>=g.start&&q.number<=g.end).length;
 if(c!==g.end-g.start+1)errs.push('group range mismatch '+g.start+'-'+g.end);
}
let cover=0;S.groups.forEach(g=>cover+=g.end-g.start+1);if(cover!==S.questions.length)errs.push('groups do not cover all questions');
const ex=S.explain||{};
for(const q of S.questions){const e=ex[String(q.number)];if(!e)warn.push('no explanation for Q'+q.number);else if(!e.explanation)warn.push('empty explanation Q'+q.number)}
if(errs.length){console.error('ERRORS:\n'+errs.join('\n'));process.exit(2)}
const tpl=fs.readFileSync(path.join(root,'www/reading/test-92.html'),'utf8');
const i=tpl.search(/const TESTS = \[\s*\{/),j=tpl.indexOf('let current',i);
const T=[{id:S.id,source:'Recent Exam Test',title:S.title,durationMinutes:60,passage:S.passage,questions:S.questions,groups:S.groups}];
let out=tpl.slice(0,i)+'const TESTS = '+JSON.stringify(T).replace(/<\/script/gi,'<\\/script')+';\n'+tpl.slice(j);
out=out.replace(/<title>[^<]*<\/title>/,()=>'<title>IELTS REP Test '+NN+': '+S.title.replace(/[<&]/g,'')+'</title>');
out=out.replace(/chooseTestTime\("[^"]*"\);/,()=>'chooseTestTime("'+S.id+'");');
const a=out.indexOf('window.EXPLAIN_DATA=');const b=out.indexOf('</script>',a);
out=out.slice(0,a)+'window.EXPLAIN_DATA='+JSON.stringify(ex).replace(/<\/script/gi,'<\\/script')+';\n'+out.slice(b);
fs.writeFileSync(path.join(root,'www/reading/test-'+NN+'.html'),out);
console.log('built test-'+NN+'.html  questions:',S.questions.length,' warnings:',warn.length?warn.join('; '):'none');
