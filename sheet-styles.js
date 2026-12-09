// Four printable answer-sheet styles that share the Navy Blocks scan geometry.
// Corner squares, the code strip, bubble centres and the student ID grid never move,
// so every style scans exactly like the standard Navy Blocks sheet.
const SheetStyles=(()=>{
 const H=Sheets.compactHeight,E=Sheets.escape,L=Sheets.letters;
 const bold='font-weight="700"',semi='font-weight="600"',mid='text-anchor="middle"',endA='text-anchor="end"';
 const T=(x,y,s,size,a='')=>`<text x="${x}" y="${y}" font-size="${size}" ${a}>${E(s)}</text>`;
 const R=(x,y,w,h,r,fill,stroke='none',sw=1,extra='')=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${fill}" stroke="${stroke}" stroke-width="${sw}" ${extra}/>`;
 const line=(x1,y1,x2,y2,c,w=1,extra='')=>`<path d="M${x1} ${y1}L${x2} ${y2}" stroke="${c}" stroke-width="${w}" ${extra}/>`;
 const fit=(v,px,w)=>String(v).length*px*.6>w?`textLength="${w}" lengthAdjust="spacingAndGlyphs"`:'';
 const head=(x,y,label,size,width,fill)=>`<g fill="${fill}">${(typeof PrintHeading==='function'&&PrintHeading(label,x,y,size,width))||T(x,y,label,size*.63,`${bold} ${fit(label,size*.63,width)}`)}</g>`;
 const crestImg=(logo,x,y,s)=>logo?`<image xmlns:xlink="http://www.w3.org/1999/xlink" x="${x}" y="${y}" width="${s}" height="${s}" href="${E(logo)}" xlink:href="${E(logo)}" preserveAspectRatio="xMidYMid meet"/>`:'';
 const bubble=(x,y,r,filled,letter,stroke,ink,sw)=>`<circle cx="${x}" cy="${y}" r="${r}" fill="${filled?'#1c1c1c':'#fff'}" stroke="${stroke}" stroke-width="${sw??(r>=12?1.6:r>=8?1.25:1.05)}"/>`+(letter&&!filled?T(x,y+r*.33,letter,r*.9,`${mid} ${bold} fill="${ink}"`):'');
 // Fixed scan parts
 const markers=()=>Sheets.anchors.map(([x,y])=>R(x-10,Sheets.compactY(y)-10,20,20,0,'#000')).join('');
 const bits=(n,k,id)=>[...Sheets.signature(n,k,id,'navy')].map((b,i)=>b==='1'?R(132.5+15*i,Sheets.compactY(169)-4.5,9,9,0,'#000'):'').join('');
 const grid=SchoolForm.compactIdGrid;
 function idBlock(shaded,o){
  const labels=grid[0].map(([x],d)=>T(x,809,d,9,`${mid} ${bold} fill="${o.ink}"`)).join('');
  const dots=grid.map((row,i)=>T(417,row[0][1]+3,i+1,9,`${mid} ${bold} fill="${o.ink}"`)+row.map(([x,y],d)=>bubble(x,y,4.9,shaded[i]===String(d),'',o.stroke,o.ink,1)).join('')).join('');
  return R(41,793,678,71,o.r,o.bg,o.border||'none',1.2,o.dash?'stroke-dasharray="5 4"':'')+R(400,796,312,65,Math.max(0,o.r-2),'#fff',o.inner,1)+
   T(56,820,o.title,12.5,`${bold} fill="${o.ink}"`)+T(56,838,o.sub1,10.6,`fill="${o.ink}"`)+(o.sub2?T(56,852,o.sub2,10,`fill="${o.muted}" font-style="italic"`):'')+labels+dots;
 }
 function answerCards(n,k,filled,o){
  const {cols,rows,left,top,height,header,width,gutter,pitch,radius,options}=Sheets.navyBlocks(n,k),dense=cols===4;
  return Array.from({length:cols},(_,c)=>{
   const x=left+c*width,w=width-gutter,s=c*rows,e=s+rows,col=o.colors?o.colors[c%o.colors.length]:null;
   const body=options.slice(s,e).map((row,i)=>{
    const y=row[0][1],num=s+i+1,size=dense?11.5:n<=20?17:14;
    const stripe=o.stripe&&i%2===1?R(x+1.5,y-pitch/2,w-3,pitch,0,o.stripe):'';
    const sep=o.rule&&i<rows-1?line(x+8,y+pitch/2,x+w-8,y+pitch/2,o.rule,.55,o.ruleDash?'stroke-dasharray="2 3"':''):'';
    const label=o.numPill?`<circle cx="${x+(dense?15:22)}" cy="${y}" r="${dense?8.5:Math.min(13,pitch*.36)}" fill="${col?col.pill:o.pill}"/>`+T(x+(dense?15:22),y+size*.33,num,size*(dense?.85:.8),`${mid} ${bold} fill="${col?col.ink:o.num}"`):T(x+(dense?15:22),y+size*.35,num,size,`${mid} ${bold} fill="${o.num}"`);
    return stripe+sep+label+row.map(([cx],j)=>bubble(cx,y,radius,filled[num-1]===j,L[j],col?col.stroke:o.stroke,col?col.ink:o.letter,o.sw)).join('');
   }).join('');
   const title=o.title(s+1,e);
   const card=R(x,top,w,height,o.r,col?col.bg:o.cardBg,col?col.border:o.border,o.borderW||1,o.dashCard?'stroke-dasharray="4 3"':'');
   const hd=o.headStyle==='bar'?R(x,top,w,header,o.r?Math.min(o.r,6):0,col?col.head:o.head)+(o.r?R(x,top+header-6,w,6,0,col?col.head:o.head):'')+T(x+w/2,top+18,title,dense?11.5:13.5,`${mid} ${bold} fill="${o.headInk}" letter-spacing=".08em"`)
    :o.headStyle==='underline'?T(x+10,top+18,title,dense?11:13,`${bold} fill="${o.headInk}" letter-spacing=".1em"`)+line(x+8,top+header-1,x+w-8,top+header-1,o.headInk,1.3)
    :R(x+8,top+5,Math.min(w-16,dense?120:150),header-8,10,col?col.head:o.head)+T(x+8+Math.min(w-16,dense?120:150)/2,top+header/2+5.2,title,dense?10.5:12,`${mid} ${bold} fill="${col?col.headInk:o.headInk}" letter-spacing=".05em"`);
   return card+hd+body;
  }).join('');
 }
 const range=(a,b)=>`${a}–${b}`;

 // 1 · CLASSIC EXAM — black and white, saves ink, photocopies cleanly
 function classic({n,k,id='',name='Answer sheet',school},logo,filled=[],shaded=''){
  const ink='#111',grey='#6b6b6b',hair='#b9b9b9';
  const header=crestImg(logo,53,30,52)+
   `<g text-anchor="middle">${T(400,50,'Republic of the Philippines · Department of Education',10.5,`fill="${grey}" letter-spacing=".04em"`)}</g>`+
   head(400-Math.min(560,school.length*10.6)/2,74,school.toUpperCase(),25,Math.min(560,school.length*10.6),ink)+
   line(120,86,680,86,ink,.8)+line(120,89,680,89,ink,.4)+
   head(380-Math.min(560,name.length*14.4)/2,121,name.toUpperCase(),34,Math.min(560,name.length*14.4),ink)+
   T(380,135,`${n} items · Choices A–${L[k-1]}`,10.5,`${mid} fill="${grey}"`);
  const f=[['Name',41,360],['Grade & Section',411,175],['Date',596,123]].map(([l,x,w])=>T(x,186,l+':',11.5,`${semi} fill="${ink}"`)+line(x+(l.length*6.4+12),188,x+w,188,ink,.8)).join('')+
   T(41,212,'Teacher:',11.5,`${semi} fill="${ink}"`)+line(98,214,400,214,ink,.8)+
   R(560,196,159,30,0,'#fff',ink,1.4)+T(572,216,'SCORE',11,`${bold} fill="${ink}" letter-spacing=".12em"`)+T(707,216,`/ ${n}`,12,`${endA} ${bold} fill="${ink}"`)+line(625,219,680,219,ink,.6);
  const ins=R(41,233,678,55,0,'#fff',ink,1,'stroke-dasharray="1 0"')+T(55,253,'DIRECTIONS',11,`${bold} fill="${ink}" letter-spacing=".14em"`)+
   T(55,271,'Use a pencil. Shade the circle of your answer completely. Erase cleanly to change.',11.4,`fill="${ink}"`)+
   T(55,284,'Do not write on the black squares or the code strip.',10.4,`fill="${grey}"`)+
   T(651,252,'Correct',9.5,`${mid} ${bold} fill="${ink}"`)+bubble(626,268,8,false,'A','#222',ink)+bubble(651,268,8,true,'','#222',ink)+bubble(676,268,8,false,'C','#222',ink);
  const ans=answerCards(n,k,filled,{r:0,cardBg:'#fff',border:ink,borderW:1.1,headStyle:'bar',head:'#111',headInk:'#fff',title:(a,b)=>`ITEMS ${range(a,b)}`,stripe:'#f2f2f2',rule:null,stroke:'#333',letter:'#222',num:ink});
  const idb=idBlock(shaded,{r:0,bg:'#fff',border:ink,inner:hair,ink,muted:grey,stroke:'#333',title:'FOR TEACHER USE',sub1:'Shade one digit per row',sub2:'for the learner ID.'});
  const foot=T(44,879,'SESfolio · Classic',10.5,`${bold} fill="${ink}"`)+T(717,879,'Keep all four corner squares clear.',10,`${endA} fill="${grey}"`);
  return wrap(header+bits(n,k,id)+f+ins+ans+idb+foot,'Georgia, \'Times New Roman\', serif','Classic answer sheet');
 }

 // 2 · NAVY BOLD — strong header band, easy-to-follow stripes
 function navyBold({n,k,id='',name='Answer sheet',school},logo,filled=[],shaded=''){
  const navy='#10244a',navy2='#1d3f7c',gold='#f2b43a',pale='#eef3fb',ink='#14213a';
  const header=R(52,27,656,72,10,navy)+`<circle cx="94" cy="63" r="29" fill="#fff"/>`+crestImg(logo,69,38,50)+
   head(136,62,school.toUpperCase(),27,450,'#fff')+T(136,84,'Sinundolan, San Remigio, Antique',11.5,'fill="#b9c8e4"')+
   R(600,48,94,30,15,gold)+T(647,68,`${n} ITEMS`,12.5,`${mid} ${bold} fill="${navy}"`)+
   head(41,132,name.toUpperCase(),38,520,navy)+T(719,131,`Choices A–${L[k-1]}`,12,`${endA} ${semi} fill="${navy2}"`);
  const widths=[286,74,150,138],labels=['NAME','GRADE','SECTION','SCORE'];let x=41;
  const f=labels.map((l,i)=>{const w=widths[i],sc=i===3,r=R(x,172,w,46,8,sc?navy:'#fff',sc?'none':'#c9d5ea',1.3)+T(x+11,186,l,9.5,`${bold} letter-spacing=".14em" fill="${sc?gold:navy2}"`)+(sc?line(x+11,208,x+w-48,208,'#ffffff88',1)+T(x+w-11,210,`/ ${n}`,13,`${endA} ${bold} fill="#fff"`):line(x+11,208,x+w-11,208,'#8ea2c2',1));x+=w+10;return r;}).join('');
  const ins=R(41,229,678,59,10,pale)+R(41,229,6,59,3,gold)+head(59,253,'TAKE A BREATH. YOU’VE GOT THIS!',21,430,navy)+
   T(59,274,'Read each question  ·  Shade one circle  ·  Check your work',12,`fill="${ink}"`)+
   T(647,249,'Shade like this',9.8,`${mid} ${bold} fill="${navy2}"`)+bubble(620,267,8,false,'A',navy2,navy2)+bubble(647,267,8,true,'',navy2,navy2)+bubble(674,267,8,false,'C',navy2,navy2);
  const ans=answerCards(n,k,filled,{r:8,cardBg:'#fff',border:'#c9d5ea',borderW:1.2,headStyle:'bar',head:navy,headInk:'#fff',title:(a,b)=>`QUESTIONS ${range(a,b)}`,stripe:'#f4f7fc',rule:null,stroke:navy2,letter:navy2,num:navy});
  const idb=idBlock(shaded,{r:10,bg:pale,inner:'#c9d5ea',ink:navy,muted:'#4e5a6e',stroke:navy2,title:'Teacher only · Learner ID',sub1:'Shade one digit in each row.',sub2:'Leave blank if you will type the name.'});
  const foot=T(44,879,'SESfolio · Navy Bold',11,`${bold} fill="${navy}"`)+T(717,879,'Keep all four corner squares clear.',10.5,`${endA} fill="${navy2}"`);
  return wrap(header+bits(n,k,id)+f+ins+ans+idb+foot,'Avenir Next, Segoe UI, Noto Sans, Arial, sans-serif','Navy Bold answer sheet');
 }

 // 3 · BRIGHT PRIMARY — friendly colours for Grades 1–3, roomy write-in fields
 function bright({n,k,id='',name='Answer sheet',school},logo,filled=[],shaded=''){
  const ink='#2b2540',muted='#6a6380';
  const cols=[{bg:'#f1fbf6',border:'#a9dcc1',head:'#2f9e6a',headInk:'#fff',pill:'#d6f1e3',ink:'#1d6b47',stroke:'#2f9e6a'},
   {bg:'#f1f6fe',border:'#aac6f0',head:'#3a78d6',headInk:'#fff',pill:'#d9e6fb',ink:'#24539c',stroke:'#3a78d6'},
   {bg:'#fff6ee',border:'#f3c9a3',head:'#e07a2c',headInk:'#fff',pill:'#fde3cd',ink:'#9a4c12',stroke:'#e07a2c'},
   {bg:'#f7f2fd',border:'#cdb9ef',head:'#7c55c9',headInk:'#fff',pill:'#e8ddf8',ink:'#55349a',stroke:'#7c55c9'}];
  const star=(cx,cy,r,fill)=>{let d='';for(let i=0;i<10;i++){const a=-Math.PI/2+i*Math.PI/5,rr=i%2?r*.45:r;d+=(i?'L':'M')+(cx+rr*Math.cos(a)).toFixed(1)+' '+(cy+rr*Math.sin(a)).toFixed(1);}return `<path d="${d}Z" fill="${fill}"/>`;};
  const header=R(52,27,656,72,22,'#fff7e0','#f6d98a',1.5)+crestImg(logo,66,35,56)+
   head(134,62,school.toUpperCase(),24,420,ink)+T(134,84,'Sinundolan, San Remigio, Antique',11.5,`fill="${muted}"`)+
   star(618,52,12,'#f2b43a')+star(648,70,9,'#e07a2c')+star(676,48,8,'#3a78d6')+
   head(41,132,name.toUpperCase(),36,470,'#3a2f7a')+R(588,110,131,26,13,'#3a2f7a')+T(653.5,127.5,`${n} questions`,12,`${mid} ${bold} fill="#fff"`);
  const f=R(41,171,400,48,16,'#fff','#d9d2ea',1.6)+T(58,187,'My name is',10.5,`${bold} fill="${muted}"`)+line(58,208,425,208,'#b7aed0',1.2,'stroke-dasharray="3 3"')+
   R(451,171,128,48,16,'#fff','#d9d2ea',1.6)+T(466,187,'Grade & Section',10.5,`${bold} fill="${muted}"`)+line(466,208,565,208,'#b7aed0',1.2,'stroke-dasharray="3 3"')+
   R(589,171,130,48,16,'#ffe9b0')+T(604,187,'My score',10.5,`${bold} fill="#8a5a00"`)+line(604,208,668,208,'#c89a3a',1.2)+T(707,210,`/ ${n}`,14,`${endA} ${bold} fill="#6b4504"`);
  const ins=R(41,229,678,59,18,'#f1f6fe')+`<circle cx="74" cy="258.5" r="18" fill="#fff"/>`+
   `<path d="M66 266l-3 8 8-3 15-15-5-5z" fill="#f2b43a" stroke="#3a2f7a" stroke-width="1.6" stroke-linejoin="round"/><path d="M81 251l5 5" stroke="#3a2f7a" stroke-width="1.6"/>`+
   head(102,254,'KAYA MO ’YAN! YOU CAN DO IT!',20,380,'#24539c')+T(102,275,'Read slowly. Color ONE circle for each number. Color it dark and full.',11.6,`fill="${ink}"`)+
   T(651,250,'Like this',10,`${mid} ${bold} fill="#24539c"`)+bubble(626,268,8,false,'A','#3a78d6','#24539c')+bubble(651,268,8,true,'','#3a78d6','#24539c')+bubble(676,268,8,false,'C','#3a78d6','#24539c');
  const ans=answerCards(n,k,filled,{r:14,colors:cols,headStyle:'pill',title:(a,b)=>`NUMBERS ${range(a,b)}`,rule:'#00000014',numPill:true,stroke:'#555',letter:'#555',num:ink});
  const idb=idBlock(shaded,{r:16,bg:'#faf8ff',border:'#d9d2ea',dash:true,inner:'#e3dcf2',ink:'#3a2f7a',muted,stroke:'#7c55c9',title:'For teacher',sub1:'Learner ID: shade one digit per row.',sub2:''});
  const foot=T(44,879,'SESfolio · Bright',11,`${bold} fill="#3a2f7a"`)+T(717,879,'Keep all four corner squares clear.',10.5,`${endA} fill="${muted}"`);
  return wrap(header+bits(n,k,id)+f+ins+ans+idb+foot,'Avenir Next Rounded, Nunito, Segoe UI, Arial Rounded MT Bold, Arial, sans-serif','Bright answer sheet');
 }

 // 4 · BAYANIHAN — Filipino + English directions, flag-colour accents
 function bayanihan({n,k,id='',name='Answer sheet',school},logo,filled=[],shaded=''){
  const blue='#0b3a8c',red='#c8202f',sun='#f5c518',ink='#1a2238',muted='#55607a',pale='#f3f6fc';
  const ray=(cx,cy)=>Array.from({length:8},(_,i)=>{const a=i*Math.PI/4;return line(cx+9*Math.cos(a),cy+9*Math.sin(a),cx+15*Math.cos(a),cy+15*Math.sin(a),sun,2.6,'stroke-linecap="round"');}).join('')+`<circle cx="${cx}" cy="${cy}" r="6.5" fill="${sun}"/>`;
  const header=R(52,27,656,5,2,blue)+R(52,32,656,5,0,red)+
   crestImg(logo,56,44,50)+head(120,70,school.toUpperCase(),25,470,blue)+T(120,90,'Sinundolan, San Remigio, Antique · Kagawaran ng Edukasyon',11,`fill="${muted}"`)+ray(684,66)+
   head(41,131,name.toUpperCase(),36,470,ink)+T(719,116,'Bilang ng tanong',9.5,`${endA} ${semi} fill="${muted}"`)+T(719,133,`${n} · A–${L[k-1]}`,15,`${endA} ${bold} fill="${red}"`);
  const fl=[['Pangalan','Name',41,250],['Baitang','Grade',301,110],['Seksiyon','Section',421,150],['Iskor','Score',581,138]];
  const f=fl.map(([fil,en,x,w],i)=>{const sc=i===3;return R(x,171,w,47,6,sc?'#fff8dc':'#fff',sc?'#ecd27a':'#cfd8ea',1.2)+T(x+10,186,fil,10.5,`${bold} fill="${sc?'#7a5a00':blue}"`)+T(x+10+fil.length*6.2+6,186,'/ '+en,9.5,`fill="${muted}" font-style="italic"`)+line(x+10,207,x+w-(sc?44:10),207,'#8a97b4',1)+(sc?T(x+w-10,209,`/ ${n}`,12.5,`${endA} ${bold} fill="#7a5a00"`):'');}).join('');
  const ins=R(41,229,678,59,6,pale)+R(41,229,4,59,0,red)+
   T(56,248,'PANUTO',10.5,`${bold} fill="${red}" letter-spacing=".14em"`)+T(150,248,'Basahin nang mabuti ang bawat tanong. Itiman nang buo ang isang bilog lamang.',11.4,`fill="${ink}"`)+
   T(56,266,'DIRECTIONS',10.5,`${bold} fill="${blue}" letter-spacing=".14em"`)+T(150,266,'Read each question carefully. Shade one circle completely.',11.4,`fill="${ink}" font-style="italic"`)+
   T(56,281,'Galingan mo! · Do your best!',10,`${bold} fill="${muted}"`)+
   T(651,248,'Halimbawa',9.6,`${mid} ${bold} fill="${blue}"`)+bubble(626,266,8,false,'A',blue,blue)+bubble(651,266,8,true,'',blue,blue)+bubble(676,266,8,false,'C',blue,blue);
  const ans=answerCards(n,k,filled,{r:6,cardBg:'#fff',border:'#cfd8ea',borderW:1.1,headStyle:'underline',headInk:blue,title:(a,b)=>`TANONG ${range(a,b)}`,rule:'#dfe5f1',ruleDash:true,stroke:blue,letter:blue,num:red});
  const idb=idBlock(shaded,{r:6,bg:pale,inner:'#cfd8ea',ink:blue,muted,stroke:blue,title:'Para sa guro · For the teacher',sub1:'Itiman ang isang numero bawat hanay.',sub2:'Shade one digit per row for the learner ID.'});
  const foot=R(52,872,320,2,1,blue)+R(372,872,336,2,1,red)+T(44,887,'SESfolio · Bayanihan',10.5,`${bold} fill="${blue}"`)+T(717,887,'Huwag sulatan ang mga itim na parisukat.',10,`${endA} fill="${muted}"`);
  return wrap(header+bits(n,k,id)+f+ins+ans+idb+foot,'Segoe UI, Noto Sans, Arial, sans-serif','Bayanihan answer sheet');
 }

 // shared helpers for the extra styles
 const fieldRow=(n,o)=>{let x=41;return o.fields.map(([label,w],i)=>{const sc=i===o.fields.length-1,r=R(x,172,w,46,o.r,sc?o.scoreBg:o.fieldBg,sc?o.scoreBorder:o.fieldBorder,o.fieldW||1.2)+T(x+11,187,label,o.labelSize||10,`${bold} fill="${sc?o.scoreInk:o.labelInk}" ${o.spaced?'letter-spacing=".12em"':''}`)+line(x+11,208,x+w-(sc?46:11),208,o.lineInk,o.lineW||1,o.lineDash?'stroke-dasharray="3 3"':'')+(sc?T(x+w-11,210,`/ ${n}`,13,`${endA} ${bold} fill="${o.scoreInk}"`):'');x+=w+10;return r;}).join('');};
 const example=(o,label)=>T(651,o.y-17,label,9.8,`${mid} ${bold} fill="${o.ink}"`)+bubble(626,o.y,8,false,'A',o.stroke,o.ink,o.sw)+bubble(651,o.y,8,true,'',o.stroke,o.ink,o.sw)+bubble(676,o.y,8,false,'C',o.stroke,o.ink,o.sw);

 // 5 · PAD PAPER — looks like the familiar ruled pad paper
 function padPaper({n,k,id='',name='Answer sheet',school},logo,filled=[],shaded=''){
  const blue='#6aa2d6',red='#d8453b',ink='#1f2a44',muted='#5b6782';
  const header=crestImg(logo,56,34,48)+head(116,62,school.toUpperCase(),23,470,ink)+T(116,82,'Sinundolan, San Remigio, Antique',11,`fill="${muted}"`)+
   line(52,99,708,99,blue,.9)+line(110,27,110,99,red,1)+
   head(41,132,name.toUpperCase(),35,480,'#22356b')+T(719,131,`${n} items · A–${L[k-1]}`,12.5,`${endA} ${bold} fill="${red}"`);
  const f=fieldRow(n,{fields:[['Name',290],['Grade',80],['Section',150],['Score',128]],r:2,fieldBg:'#fff',fieldBorder:blue,scoreBg:'#fff',scoreBorder:red,scoreInk:red,labelInk:'#22356b',lineInk:blue,lineW:1});
  const ins=R(41,229,678,59,2,'#fff',blue,1)+line(97,229,97,288,red,1.1)+T(69,266,'✎',22,`${mid} fill="${red}"`)+
   T(110,251,'Directions',12,`${bold} fill="${ink}"`)+T(110,270,'Shade one circle for each item using a pencil. Erase completely to change.',11.6,`fill="${ink}"`)+
   T(110,284,'Write neatly. Keep the paper clean and flat.',10.3,`fill="${muted}"`)+example({y:268,ink:'#22356b',stroke:'#22356b'},'Sample');
  const ans=answerCards(n,k,filled,{r:2,cardBg:'#fff',border:blue,borderW:1,headStyle:'underline',headInk:'#22356b',title:(a,b)=>`ITEMS ${range(a,b)}`,rule:blue,stroke:'#2b3f73',letter:'#2b3f73',num:red});
  const g=Sheets.navyBlocks(n,k),margins=g.cols===4?'':Array.from({length:g.cols},(_,c)=>line(g.left+c*g.width+40,g.top+g.header,g.left+c*g.width+40,g.top+g.height,red,1)).join('');
  const idb=idBlock(shaded,{r:2,bg:'#fff',border:blue,inner:blue,ink:'#22356b',muted,stroke:'#2b3f73',title:'For the teacher',sub1:'Learner ID: shade one digit per row.',sub2:''});
  const foot=T(44,879,'SESfolio · Pad Paper',10.5,`${bold} fill="#22356b"`)+T(717,879,'Keep all four corner squares clear.',10,`${endA} fill="${muted}"`);
  return wrap(header+bits(n,k,id)+f+ins+ans+margins+idb+foot,'Segoe UI, Noto Sans, Arial, sans-serif','Pad Paper answer sheet');
 }

 // 6 · MINIMAL TEAL — calm, modern, very light on ink
 function minimal({n,k,id='',name='Answer sheet',school},logo,filled=[],shaded=''){
  const teal='#0f7c7a',ink='#1d2733',muted='#6b7685',hair='#dfe3e8';
  const header=crestImg(logo,52,36,40)+T(102,54,school.toUpperCase(),13,`${bold} fill="${ink}" letter-spacing=".14em"`)+T(102,72,'Sinundolan, San Remigio, Antique',11,`fill="${muted}"`)+
   T(708,54,'ANSWER SHEET',10.5,`${endA} ${bold} fill="${teal}" letter-spacing=".2em"`)+T(708,72,`${n} items · A–${L[k-1]}`,11,`${endA} fill="${muted}"`)+
   head(41,128,name,36,560,ink)+R(41,134,48,3,1.5,teal);
  const f=fieldRow(n,{fields:[['NAME',300],['GRADE',70],['SECTION',140],['SCORE',138]],r:10,fieldBg:'#fff',fieldBorder:hair,scoreBg:'#e6f3f2',scoreBorder:'#e6f3f2',scoreInk:teal,labelInk:muted,lineInk:'#c5ccd4',spaced:true,labelSize:9});
  const ins=R(41,229,678,59,10,'#f7f8fa')+T(57,252,'How to answer',13,`${bold} fill="${ink}"`)+
   T(57,272,'Read the question  ·  Shade one circle fully  ·  Review before passing',11.6,`fill="${muted}"`)+example({y:266,ink:teal,stroke:teal},'Example');
  const ans=answerCards(n,k,filled,{r:12,cardBg:'#fff',border:hair,borderW:1.1,headStyle:'underline',headInk:teal,title:(a,b)=>`${a} – ${b}`,rule:'#eef0f3',stroke:'#4a5563',letter:'#4a5563',num:muted});
  const idb=idBlock(shaded,{r:12,bg:'#f7f8fa',inner:hair,ink,muted,stroke:'#4a5563',title:'Teacher use',sub1:'Learner ID · one digit per row',sub2:''});
  const foot=T(44,879,'SESfolio',10.5,`${bold} fill="${teal}"`)+T(717,879,'Keep the corner squares clear',10,`${endA} fill="${muted}"`);
  return wrap(header+bits(n,k,id)+f+ins+ans+idb+foot,'Segoe UI, Noto Sans, Helvetica, Arial, sans-serif','Minimal answer sheet');
 }

 // 7 · CHALKBOARD — classroom blackboard header with a wooden frame
 function chalkboard({n,k,id='',name='Answer sheet',school},logo,filled=[],shaded=''){
  const board='#21463a',wood='#a86f3c',chalk='#f4f1e6',ink='#1e3329',muted='#56685f';
  const header=R(52,27,656,100,8,wood)+R(58,33,644,88,4,board)+`<circle cx="98" cy="62" r="24" fill="${chalk}"/>`+crestImg(logo,77,41,42)+
   head(134,60,school.toUpperCase(),22,420,chalk)+T(134,80,'Sinundolan, San Remigio, Antique',11,'fill="#bcd2c6"')+
   line(134,92,560,92,'#ffffff40',1,'stroke-dasharray="6 4"')+head(134,115,name.toUpperCase(),24,420,'#ffe08a')+
   R(588,54,98,44,6,'none','#ffffff70',1.3,'stroke-dasharray="3 3"')+T(637,73,`${n} items`,13,`${mid} ${bold} fill="${chalk}"`)+T(637,90,`A–${L[k-1]}`,11,`${mid} fill="#bcd2c6"`)+
   R(300,121,160,6,2,'#8a5a2e');
  const f=fieldRow(n,{fields:[['NAME',290],['GRADE',80],['SECTION',140],['SCORE',138]],r:6,fieldBg:'#fff',fieldBorder:'#c9d8cf',scoreBg:board,scoreBorder:board,scoreInk:'#ffe08a',labelInk:board,lineInk:'#9fb4a8',spaced:true});
  const ins=R(41,229,678,59,6,'#eef4f0')+R(41,229,6,59,3,wood)+head(59,254,'EYES ON YOUR OWN PAPER!',20,420,board)+
   T(59,275,'Read carefully · Shade one circle per item · Use a pencil',12,`fill="${ink}"`)+example({y:267,ink:board,stroke:board},'Shade like this');
  const ans=answerCards(n,k,filled,{r:6,cardBg:'#fff',border:'#c9d8cf',borderW:1.2,headStyle:'bar',head:board,headInk:chalk,title:(a,b)=>`ITEMS ${range(a,b)}`,stripe:'#f3f7f4',stroke:'#2f5a4b',letter:'#2f5a4b',num:board});
  const idb=idBlock(shaded,{r:6,bg:'#eef4f0',inner:'#c9d8cf',ink:board,muted,stroke:'#2f5a4b',title:'Teacher only · Learner ID',sub1:'Shade one digit in each row.',sub2:''});
  const foot=T(44,879,'SESfolio · Chalkboard',10.5,`${bold} fill="${board}"`)+T(717,879,'Keep all four corner squares clear.',10,`${endA} fill="${muted}"`);
  return wrap(header+bits(n,k,id)+f+ins+ans+idb+foot,'Segoe UI, Noto Sans, Arial, sans-serif','Chalkboard answer sheet');
 }

 // 8 · SAMPAGUITA — garden green with the national flower
 function sampaguita({n,k,id='',name='Answer sheet',school},logo,filled=[],shaded=''){
  const green='#2f6b3f',leaf='#7bb07a',pale='#f1f7ee',ink='#1f3324',muted='#5d6f60';
  const flower=(cx,cy,r)=>Array.from({length:5},(_,i)=>{const a=-Math.PI/2+i*2*Math.PI/5;return `<ellipse cx="${(cx+r*.62*Math.cos(a)).toFixed(1)}" cy="${(cy+r*.62*Math.sin(a)).toFixed(1)}" rx="${r*.5}" ry="${r*.32}" transform="rotate(${(a*180/Math.PI).toFixed(0)} ${(cx+r*.62*Math.cos(a)).toFixed(1)} ${(cy+r*.62*Math.sin(a)).toFixed(1)})" fill="#fff" stroke="#c9dcc3" stroke-width="1"/>`;}).join('')+`<circle cx="${cx}" cy="${cy}" r="${r*.22}" fill="#f2c94c"/>`;
  const leafP=(x,y,rot,s)=>`<path d="M0 0C${6*s} ${-8*s} ${18*s} ${-8*s} ${24*s} 0C${18*s} ${8*s} ${6*s} ${8*s} 0 0Z" fill="${leaf}" transform="translate(${x} ${y}) rotate(${rot})"/>`;
  const header=R(52,27,656,74,16,pale,'#cfe3c8',1.3)+crestImg(logo,64,35,58)+head(134,62,school.toUpperCase(),24,400,green)+T(134,84,'Sinundolan, San Remigio, Antique',11.5,`fill="${muted}"`)+
   leafP(600,72,-30,1.3)+leafP(640,60,20,1.1)+leafP(660,82,-10,1)+flower(612,52,14)+flower(668,58,11)+flower(642,86,9)+
   head(41,132,name.toUpperCase(),35,470,ink)+R(596,111,123,25,12.5,green)+T(657.5,128,`${n} items · A–${L[k-1]}`,11.5,`${mid} ${bold} fill="#fff"`);
  const f=fieldRow(n,{fields:[['Name',290],['Grade',80],['Section',140],['Score',138]],r:12,fieldBg:'#fff',fieldBorder:'#cfe3c8',scoreBg:'#fff6d8',scoreBorder:'#efd98c',scoreInk:'#6b5300',labelInk:green,lineInk:'#a9c4a3',labelSize:10.5});
  const ins=R(41,229,678,59,14,pale)+flower(70,258.5,15)+head(96,254,'GROW A LITTLE EVERY DAY!',20,400,green)+
   T(96,275,'Read each question. Shade one circle completely. Check your answers.',11.8,`fill="${ink}"`)+example({y:267,ink:green,stroke:green},'Like this');
  const ans=answerCards(n,k,filled,{r:12,cardBg:'#fff',border:'#cfe3c8',borderW:1.3,headStyle:'pill',head:green,headInk:'#fff',title:(a,b)=>`ITEMS ${range(a,b)}`,stripe:'#f6faf4',rule:null,numPill:true,pill:'#e3f0de',stroke:green,letter:green,num:green});
  const idb=idBlock(shaded,{r:14,bg:pale,inner:'#cfe3c8',ink:green,muted,stroke:green,title:'For the teacher',sub1:'Learner ID: shade one digit per row.',sub2:''});
  const foot=T(44,879,'SESfolio · Sampaguita',10.5,`${bold} fill="${green}"`)+T(717,879,'Keep all four corner squares clear.',10,`${endA} fill="${muted}"`);
  return wrap(header+bits(n,k,id)+f+ins+ans+idb+foot,'Segoe UI, Noto Sans, Arial, sans-serif','Sampaguita answer sheet');
 }

 // 9 · LARGE PRINT — high contrast for learners who need clearer print
 function largePrint({n,k,id='',name='Answer sheet',school},logo,filled=[],shaded=''){
  const ink='#000',yellow='#ffd23f';
  const header=crestImg(logo,54,32,46)+head(112,64,school.toUpperCase(),26,480,ink)+R(52,80,656,4,0,ink)+
   head(41,131,name.toUpperCase(),40,450,ink)+R(560,104,159,32,4,yellow,ink,2)+T(639.5,126,`${n} ITEMS · A–${L[k-1]}`,14,`${mid} ${bold} fill="${ink}"`);
  const f=fieldRow(n,{fields:[['NAME',290],['GRADE',80],['SECTION',140],['SCORE',138]],r:4,fieldBg:'#fff',fieldBorder:ink,fieldW:2,scoreBg:yellow,scoreBorder:ink,scoreInk:ink,labelInk:ink,lineInk:ink,lineW:1.4,labelSize:12});
  const ins=R(41,229,678,59,4,'#fff',ink,2)+T(57,255,'SHADE ONE CIRCLE.',18,`${bold} fill="${ink}"`)+T(57,278,'Fill it in dark and full.',14,`fill="${ink}"`)+example({y:265,ink,stroke:ink,sw:1.6},'LIKE THIS');
  const ans=answerCards(n,k,filled,{r:4,cardBg:'#fff',border:ink,borderW:2,headStyle:'bar',head:ink,headInk:yellow,title:(a,b)=>`${range(a,b)}`,stripe:'#fff7d1',stroke:ink,letter:ink,num:ink,sw:1.8});
  const idb=idBlock(shaded,{r:4,bg:'#fff',border:ink,inner:ink,ink,muted:'#333',stroke:ink,title:'TEACHER ONLY',sub1:'Learner ID: one digit per row.',sub2:''});
  const foot=T(44,879,'SESfolio · Large Print',11,`${bold} fill="${ink}"`)+T(717,879,'Keep corner squares clear.',11,`${endA} ${bold} fill="${ink}"`);
  return wrap(header+bits(n,k,id)+f+ins+ans+idb+foot,'Verdana, Segoe UI, Arial, sans-serif','Large print answer sheet');
 }

 // 10 · PAD PAPER with the CLASSIC EXAM header (chosen design)
 function padClassic({n,k,id='',name='Answer sheet',school},logo,filled=[],shaded=''){
  const blue='#6aa2d6',red='#d8453b',ink='#111',navy='#22356b',grey='#6b6b6b',muted='#5b6782';
  const b=SchoolForm.crestBox,sw=Math.min(560,school.length*10.6),tw=Math.min(560,name.length*14.4);
  const header=crestImg(logo,b.x,b.y,b.width)+
   `<g text-anchor="middle">${T(400,50,'Republic of the Philippines · Department of Education',10.5,`fill="${grey}" letter-spacing=".04em"`)}</g>`+
   head(400-sw/2,74,school.toUpperCase(),25,sw,ink)+line(124,86,680,86,ink,.8)+line(124,89,680,89,ink,.4)+
   head(380-tw/2,121,name.toUpperCase(),34,tw,ink)+T(380,135,`${n} items · Choices A–${L[k-1]}`,10.5,`${mid} fill="${grey}"`);
  const f=fieldRow(n,{fields:[['Name',290],['Grade',80],['Section',150],['Score',128]],r:2,fieldBg:'#fff',fieldBorder:blue,scoreBg:'#fff',scoreBorder:red,scoreInk:red,labelInk:navy,lineInk:blue,lineW:1});
  const ins=R(41,229,678,59,2,'#fff',blue,1)+line(97,229,97,288,red,1.1)+T(69,266,'✎',22,`${mid} fill="${red}"`)+
   T(110,251,'Directions',12,`${bold} fill="${ink}"`)+T(110,270,'Shade one circle for each item using a pencil. Erase completely to change.',11.6,`fill="${ink}"`)+
   T(110,284,'Write neatly. Keep the paper clean and flat.',10.3,`fill="${muted}"`)+example({y:268,ink:navy,stroke:navy},'Sample');
  const ans=answerCards(n,k,filled,{r:2,cardBg:'#fff',border:blue,borderW:1,headStyle:'underline',headInk:navy,title:(a,b)=>`ITEMS ${range(a,b)}`,rule:blue,stroke:'#2b3f73',letter:'#2b3f73',num:red});
  const g=Sheets.navyBlocks(n,k),margins=g.cols===4?'':Array.from({length:g.cols},(_,c)=>line(g.left+c*g.width+40,g.top+g.header,g.left+c*g.width+40,g.top+g.height,red,1)).join('');
  const idb=idBlock(shaded,{r:2,bg:'#fff',border:blue,inner:blue,ink:navy,muted,stroke:'#2b3f73',title:'For the teacher',sub1:'Learner ID: shade one digit per row.',sub2:''});
  const foot=T(44,879,'SESfolio · Pad Paper',10.5,`${bold} fill="${navy}"`)+T(717,879,'Keep all four corner squares clear.',10,`${endA} fill="${muted}"`);
  return wrap(header+bits(n,k,id)+f+ins+ans+margins+idb+foot,'Segoe UI, Noto Sans, Arial, sans-serif','Pad Paper answer sheet');
 }
 function wrap(inner,font,label){
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 760 ${H}" width="760" height="${H}" role="img" aria-label="${label}"><rect width="760" height="${H}" fill="#fff"/><g font-family="${font}">${inner}${markers()}</g></svg>`;
 }
 const list=[['classic','Classic Exam',classic],['navy-bold','Navy Bold',navyBold],['bright','Bright Primary',bright],['bayanihan','Bayanihan',bayanihan],['pad-paper','Pad Paper',padPaper],['minimal','Minimal Teal',minimal],['chalkboard','Chalkboard',chalkboard],['sampaguita','Sampaguita',sampaguita],['large-print','Large Print',largePrint],['pad-classic','Pad Paper',padClassic]];
 function render(style,a,logo,filled,shaded){const f=(list.find(s=>s[0]===style)||list[1])[2];return f({...a,school:a.school||SchoolForm.schoolName},logo===null?null:logo||SchoolCrest,filled,shaded);}
 return {list:list.map(([id,name])=>({id,name})),render};
})();

// Printed sheets use the teacher's chosen design. Navy Blocks stays available as the original.
const SheetDesigns=[['pad-classic','Pad Paper'],['navy','Navy Blocks (original)']];
(()=>{const navyRender=SchoolForm.render;
 SchoolForm.render=(a,logo,filled,shaded)=>{const style=(typeof db!=='undefined'&&db.sheetStyle)||'pad-classic';
  return style==='navy'?navyRender(a,logo,filled,shaded):SheetStyles.render(style,a,logo,filled,shaded);};})();
