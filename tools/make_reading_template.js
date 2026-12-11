// Builds templates/reading/READING_TEMPLATE.html from www/reading/test-91.html (same engine) + sample data covering every question type.
const fs=require('fs'),path=require('path');
const root=path.join(__dirname,'..');
const src=fs.readFileSync(path.join(root,'www/reading/test-91.html'),'utf8');
const P=[
"A Honey bees live in highly organised colonies that may contain as many as fifty thousand individuals. Each colony has a single queen, a few hundred male drones and a large workforce of sterile females. The queen's only task is to lay eggs, which she does at a rate of up to two thousand a day during the summer months.",
"B Worker bees change jobs as they age. In the first three weeks of adult life they stay inside the hive, cleaning cells, feeding larvae and building wax comb. Only after this period do they begin to forage for nectar and pollen, a dangerous task that shortens their lives considerably. A summer worker rarely survives longer than six weeks.",
"C The best known feature of bee behaviour is the waggle dance. When a forager finds a rich source of food, she returns to the hive and performs a figure-of-eight movement on the vertical comb. The angle of the straight central run shows the direction of the food relative to the sun, while the length of the run indicates its distance. Karl von Frisch received a Nobel Prize in 1973 for decoding this system.",
"D Honey itself is made from nectar, which workers pass from mouth to mouth until much of its water has evaporated. The thickened liquid is then stored in wax cells and sealed with a cap. A colony needs about twenty kilograms of honey to survive the winter, so beekeepers must be careful not to take too much.",
"E In recent years, beekeepers in many countries have reported unusually high colony losses. Scientists have suggested several causes, including parasitic mites, pesticides and the loss of wild flowers. No single explanation has been proved, and most researchers believe that a combination of pressures is responsible. Some governments have introduced restrictions on certain pesticides as a precaution.",
"F Despite these problems, interest in beekeeping is growing, particularly in cities. Rooftop hives are now common in London and New York, and urban honey is often sold at a premium. Experts warn, however, that too many hives in a small area can leave bees short of food, because city parks contain only a limited number of flowering plants."
];
const TF=[{letter:'TRUE',text:'TRUE'},{letter:'FALSE',text:'FALSE'},{letter:'NOT GIVEN',text:'NOT GIVEN'}];
const YN=[{letter:'YES',text:'YES'},{letter:'NO',text:'NO'},{letter:'NOT GIVEN',text:'NOT GIVEN'}];
const L=(a)=>a.map((t,i)=>({letter:'ABCDEFGH'[i],text:t}));
const PAR=L(['A','B','C','D','E','F']);
const HEAD=[['i','The problem of falling numbers'],['ii','How bees pass on information'],['iii','A division of labour by age'],['iv','Making and storing the food supply'],['v','A growing hobby in towns and cities'],['vi','The structure of the colony'],['vii','The history of beekeeping']];
const Q=[],G=[];
function g(start,end,qt,instr,extra){G.push(Object.assign({start,end,title:start==end?`Question ${start}`:`Questions ${start}–${end}`,questionType:qt,instructionSource:'source-pdf',instruction:instr},extra||{}))}
function q(number,text,type,answer,evidence,options,extra){Q.push(Object.assign({number,text,options:options||[],type,answer,ngNote:answer==='NOT GIVEN',evidence:answer==='NOT GIVEN'?null:evidence},extra||{}))}
// 1-3 TFNG
g(1,3,'true_false_not_given','Do the following statements agree with the information given in Reading Passage 1?\nIn boxes 1–3 on your answer sheet, write\nTRUE if the statement agrees with the information\nFALSE if the statement contradicts the information\nNOT GIVEN if there is no information on this');
q(1,'A colony may contain tens of thousands of bees.','tfng','TRUE','Each colony has a single queen, a few hundred male drones and a large workforce of sterile females.',TF);
q(2,'Worker bees begin foraging as soon as they emerge as adults.','tfng','FALSE','Only after this period do they begin to forage for nectar and pollen',TF);
q(3,'Drones are able to produce their own honey.','tfng','NOT GIVEN',null,TF);
// 4-6 YNNG
g(4,6,'yes_no_not_given','Do the following statements agree with the views of the writer in Reading Passage 1?\nIn boxes 4–6 on your answer sheet, write\nYES if the statement agrees with the views of the writer\nNO if the statement contradicts the views of the writer\nNOT GIVEN if it is impossible to say what the writer thinks about this');
q(4,'Scientists have found one clear cause of colony losses.','yesno','NO','No single explanation has been proved',YN);
q(5,'Beekeepers should take care not to remove too much honey.','yesno','YES','so beekeepers must be careful not to take too much',YN);
q(6,'City beekeeping should be banned.','yesno','NOT GIVEN',null,YN);
// 7-9 matching information
g(7,9,'matching_information','Reading Passage 1 has six paragraphs, A–F.\nWhich paragraph contains the following information?\nWrite the correct letter, A–F, in boxes 7–9 on your answer sheet.\nNB You may use any letter more than once.');
q(7,'a reference to an award for scientific work','matching_paragraphs','C','Karl von Frisch received a Nobel Prize in 1973 for decoding this system.',PAR);
q(8,'a warning about overcrowding in a small area','matching_paragraphs','F','too many hives in a small area can leave bees short of food',PAR);
q(9,'the number of eggs the queen can lay','matching_paragraphs','A','up to two thousand a day during the summer months',PAR);
// 10-12 matching headings
g(10,12,'matching_headings','Reading Passage 1 has six paragraphs, A–F.\nChoose the correct heading for paragraphs B, C and D from the list of headings below.\nWrite the correct number, i–vii, in boxes 10–12 on your answer sheet.');
q(10,'Paragraph B →','matching_headings','iii','Worker bees change jobs as they age.',HEAD);
q(11,'Paragraph C →','matching_headings','ii','The best known feature of bee behaviour is the waggle dance.',HEAD);
q(12,'Paragraph D →','matching_headings','iv','Honey itself is made from nectar',HEAD);
// 13-15 matching features
const PPL=L(['Karl von Frisch','A London beekeeper','A government','An urban expert']);
g(13,15,'matching_features','Look at the following statements and the list of people below.\nMatch each statement with the correct person, A–D.\nWrite the correct letter, A–D, in boxes 13–15 on your answer sheet.',{options:PPL});
q(13,'decoded the way bees communicate','matching_features','A','Karl von Frisch received a Nobel Prize in 1973 for decoding this system.',PPL);
q(14,'has limited the use of some chemicals','matching_features','C','Some governments have introduced restrictions on certain pesticides as a precaution.',PPL);
q(15,'warns that food may be scarce for city bees','matching_features','D','Experts warn, however, that too many hives in a small area can leave bees short of food',PPL);
// 16-17 sentence endings
const END=L(['rely on scent to find the hive.','spend their early adult life inside the hive.','can only live in warm climates.','are blamed for the loss of wild flowers.']);
g(16,17,'matching_sentence_endings','Complete each sentence with the correct ending, A–D.\nWrite the correct letter, A–D, in boxes 16–17 on your answer sheet.');
q(16,'Young worker bees…','matching_sentence_endings','B','In the first three weeks of adult life they stay inside the hive',END);
q(17,'Hive-keeping in a crowded area…','matching_sentence_endings','D','too many hives in a small area can leave bees short of food',END,{});
// 18-19 MCQ single
g(18,19,'multiple_choice','Choose the correct letter, A, B, C or D.\nWrite the correct letter in boxes 18–19 on your answer sheet.');
q(18,'What does the angle of the central run of the waggle dance show?','mcq','B','The angle of the straight central run shows the direction of the food relative to the sun',L(['The quality of the food.','The direction of the food.','The size of the colony.','The time of day.']));
q(19,'How long does a summer worker bee usually live?','mcq','C','A summer worker rarely survives longer than six weeks.',L(['About two weeks.','About three weeks.','No more than six weeks.','Several months.']));
// 20-21 choose TWO
const TWO=L(['Honey is made in the stomach of the queen.','Workers pass nectar from mouth to mouth.','A colony needs around twenty kilograms of honey for winter.','Honey cells are left uncovered.','Drones feed the larvae.']);
g(20,21,'multiple_choice','Choose TWO letters, A–E.\nWrite the correct letters in boxes 20 and 21 on your answer sheet.\nWhich TWO of the following statements about honey are true?',{correctAnswers:['B','C']});
q(20,'Which TWO of the following statements about honey are true?','mcq','B','which workers pass from mouth to mouth',TWO);
q(21,'Which TWO of the following statements about honey are true?','mcq','C','A colony needs about twenty kilograms of honey to survive the winter',TWO);
// 22-23 sentence completion
g(22,23,'sentence_completion','Complete the sentences below.\nChoose ONE WORD ONLY from the passage for each answer.\nWrite your answers in boxes 22–23 on your answer sheet.');
q(22,'The queen\'s only task is to lay ................... .','completion','eggs','The queen\'s only task is to lay eggs');
q(23,'Foraging is a ................... task that shortens the life of a worker.','completion','dangerous','a dangerous task that shortens their lives considerably');
// 24-25 short answer
g(24,25,'short_answer','Answer the questions below.\nChoose NO MORE THAN TWO WORDS from the passage for each answer.\nWrite your answers in boxes 24–25 on your answer sheet.');
q(24,'What shape does a dancing bee move in? 24. ____________','completion','figure-of-eight','performs a figure-of-eight movement on the vertical comb');
q(25,'What do rooftop hives sell at a premium? 25. ____________','completion','urban honey','urban honey is often sold at a premium');
// 26-28 summary completion (tokens)
g(26,28,'summary_completion','Complete the summary below.\nChoose NO MORE THAN TWO WORDS from the passage for each answer.\nWrite your answers in boxes 26–28 on your answer sheet.',{summaryText:'Bee colonies contain one {{26}}, some drones and many workers. Workers first stay inside, where they build wax {{27}}, and later search for food. Beekeepers worry about colony {{28}} in many countries.',renderMode:'numbered_tokens'});
q(26,'26. Bee colonies contain one 26. ----------','completion','queen','Each colony has a single queen');
q(27,'27. Workers build wax 27. ----------','completion','comb','building wax comb');
q(28,'28. Beekeepers worry about colony 28. ----------','completion','losses','unusually high colony losses');
// 29-30 summary with word bank
const BANK=L(['pesticides','nectar','mites','flowers','winter','hives']);
g(29,30,'summary_completion','Complete the summary using the list of words, A–F, below.\nWrite the correct letter, A–F, in boxes 29–30 on your answer sheet.');
q(29,'Bees collect 29. __________ from plants to make honey.','matching_options','B','Honey itself is made from nectar',BANK);
q(30,'Some governments have restricted certain 30. __________ as a precaution.','matching_options','A','restrictions on certain pesticides',BANK);
// 31-33 note completion
g(31,33,'note_completion','Complete the notes below.\nChoose ONE WORD ONLY from the passage for each answer.\nWrite your answers in boxes 31–33 on your answer sheet.',{summaryTitle:'Honey production',summaryTitleStyle:'center-bold',summaryText:'Raw material\n• {{31}} collected from flowers\n\nProcess\n• passed from mouth to mouth\n• water {{32}}\n• stored in wax cells\n\nWinter needs\n• about 20 kilograms of {{33}}',summaryBoldPhrases:['Honey production','Raw material','Process','Winter needs']});
q(31,'Raw material: 31. ____________ collected from flowers','completion','nectar','Honey itself is made from nectar');
q(32,'Process: water 32. ____________','completion','evaporated','until much of its water has evaporated');
q(33,'Winter needs: about 20 kilograms of 33. ____________','completion','honey','A colony needs about twenty kilograms of honey');
// 34-36 table completion
g(34,36,'table_completion','Complete the table below.\nChoose ONE WORD ONLY from the passage for each answer.\nWrite your answers in boxes 34–36 on your answer sheet.',{tableData:{headers:['Bee','Role','Detail'],rows:[['Queen','Lays eggs',{q:34,prefix:'Up to two thousand a day in ',suffix:''}],['Worker','Forages and builds',{q:35,prefix:'Sterile ',suffix:''}],['Drone','Male',{q:36,prefix:'Only a few ',suffix:' in a colony'}]]}});
q(34,'Queen — Detail: 34. __________','table_completion','summer','up to two thousand a day during the summer months');
q(35,'Worker — Detail: Sterile 35. __________','table_completion','females','a large workforce of sterile females');
q(36,'Drone — Detail: Only a few 36. __________ in a colony','table_completion','hundred','a few hundred male drones');
// 37-39 flow chart
g(37,39,'flow_chart_completion','Complete the flow-chart below.\nChoose ONE WORD ONLY from the passage for each answer.\nWrite your answers in boxes 37–39 on your answer sheet.',{summaryText:'How a forager shares information\n1. A forager finds a rich source of {{37}}.\n2. She returns to the hive and performs a {{38}} on the comb.\n3. The length of the central run shows the {{39}} of the food.'});
q(37,'A forager finds a rich source of 37. __________.','completion','food','When a forager finds a rich source of food');
q(38,'She returns to the hive and performs a 38. __________ on the comb.','completion','dance','The best known feature of bee behaviour is the waggle dance.');
q(39,'The length of the central run shows the 39. __________ of the food.','completion','distance','the length of the run indicates its distance');
const T=[{id:'template-sample',source:'TEMPLATE',title:'Sample: The Honey Bee (all question types)',durationMinutes:60,passage:P,questions:Q,groups:G}];
let out=src;
const i=out.indexOf('const TESTS'),j=out.indexOf('let current',i);
const banner=`/* ======================= IELTS MASTER READING TEMPLATE =======================
 Only THIS block (const TESTS = [...]) changes between tests. Everything else in the file is the engine and MUST NOT be edited.
 See READING_MESSAGE.txt for the full rules. The separate block window.EXPLAIN_DATA (just before the theme script) holds the optional 💡 explanations.
 ============================================================================= */\n`;
out=out.slice(0,i)+banner+'const TESTS = '+JSON.stringify(T,null,1).replace(/\n\s+/g,' ').replace(/\{ "id"/,'{\n "id"')+';\n'+out.slice(j);
out=out.replace(/chooseTestTime\("[^"]*"\);/,'chooseTestTime("template-sample");');
out=out.replace('theme.js?v=14','theme.js?v=15').replace(/<title>[^<]*<\/title>/,'<title>IELTS REP Test XX: TITLE HERE</title>');
const EX={
 "1":{ans:"TRUE",question:"একটি কলোনিতে কি হাজার হাজার মৌমাছি থাকতে পারে?",explanation:"প্যাসেজের প্রথম অনুচ্ছেদে বলা হয়েছে a colony may contain as many as fifty thousand individuals — অর্থাৎ পঞ্চাশ হাজার পর্যন্ত। তাই বক্তব্যটি টেক্সটের সাথে মেলে।",tip:"tens of thousands = fifty thousand-এর paraphrase।"},
 "2":{ans:"FALSE",question:"শ্রমিক মৌমাছি কি প্রাপ্তবয়স্ক হওয়ামাত্র খাবার সংগ্রহ শুরু করে?",explanation:"প্রথম তিন সপ্তাহ তারা হাইভের ভেতরে কাজ করে। Only after this period বলে বোঝানো হয়েছে খাবার সংগ্রহ শুরু হয় তার পরে। তাই বক্তব্যটি ভুল।",tip:"as soon as / only after — সময়ের শব্দ দেখলে সাবধান।"},
 "3":{ans:"NOT GIVEN",question:"ড্রোন কি নিজে মধু তৈরি করতে পারে?",explanation:"প্যাসেজে ড্রোনের সংখ্যা বলা হয়েছে, কিন্তু তারা মধু বানাতে পারে কি না তা কোথাও বলা নেই। তাই NOT GIVEN।",tip:"তথ্য না থাকলে নিজের জ্ঞান দিয়ে উত্তর দিও না।"}
};
const exScript='<script>\n/* Optional 💡 explanations: key = question number. Fields: ans, question, explanation (Bengali), tip. Delete this whole block if there are none. */\nwindow.EXPLAIN_DATA='+JSON.stringify(EX,null,1)+';\n</script>\n';
const theme=fs.readFileSync(path.join(root,'www/reading/theme.js'),'utf8').replace(/<\/script>/g,'<\\/script>');
out=out.replace('<script src="theme.js?v=15"></script>',()=>exScript+'<script>/* shared reading UI (start screen, bulbs). Do not edit. */\n'+theme+'\n</script>');
fs.writeFileSync(path.join(root,'templates/reading/READING_TEMPLATE.html'),out);
console.log('ok',out.length,Q.length);
