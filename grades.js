const Grades=(()=>{
 const years=[2026,2027,2028], groupWeights={core:[20,50,30],applied:[20,60,20],tech:[15,65,20],field:[15,70,15],research:[40,60,0],immersion:[20,80,0],oldCore:[25,50,25],oldAcademic:[25,45,30],oldCapstone:[35,40,25],oldSkills:[20,60,20]};
 const groups={core:'Core / academic',applied:'MAPEH, EPP/TLE or arts, sports and wellness',tech:'TechPro elective',field:'Field exposure, arts apprenticeship or creative production',research:'Research or design and innovation',immersion:'Work immersion',oldCore:'Original SHS · core',oldAcademic:'Original SHS · academic track',oldCapstone:'Original SHS · academic culminating subject',oldSkills:'Original SHS · TVL, sports or arts and design'};
 const limits=[0,468,935,1401,1868,2335,2801,3268,3734,4201,4667,5134,5601,6067,6534,7000,7118,7236,7354,7472,7590,7708,7826,7944,8062,8180,8298,8416,8534,8652,8770,8888,9006,9124,9242,9360,9478,9596,9714,9832,9950];
 const labels={ww:'Written / oral works',pt:'Product / performance tasks',wc:'Written · cognitive',wa:'Written · affective',pc:'Performance · cognitive',pa:'Performance · affective',pb:'Performance · behavioral',st1:'Summative test 1',st2:'Summative test 2',te:'Term examination',ex:'School-assessed examination percentage'};
 const level=g=>Number(g)===0?'Kindergarten':'Grade '+g;
 const descriptive=c=>Number(c.grade)<=Math.min(3,Number(c.year)-2025);
 const ratings=g=>Number(g)===0?['Consistent','Developing','Beginning']:['Advancing','Benchmarking','Connecting','Developing','Emerging'];
 function catalog(grade,year,track){
  if(grade==='')return [];const g=Number(grade),s=(name,group='core')=>({name,group}),names=a=>a.map(n=>s(n));
  if(g===0)return names(['Sensory perceptual and motor development','Socio-emotional development','Cognitive development','Language, literacy and communication development']);
  if(g===1)return names(['Language','Reading and Literacy','Mathematics','GMRC','Makabansa']);
  if(g<=3)return names(['English','Filipino','Mathematics','GMRC','Makabansa',...(g===3?['Science']:[])]);
  if(g<=10)return [...names(['English','Filipino','Mathematics','Science','Araling Panlipunan',g<=6?'GMRC':'Values Education']),s(g<=6?'EPP':'TLE','applied'),s('Music and Arts','applied'),s('Physical Education and Health','applied')];
  if(g===12&&Number(year)===2026&&track==='legacy')return[s('Media and Information Literacy','oldCore'),s('Physical Education and Health','oldCore'),s('Practical Research 2','oldAcademic'),s('Work Immersion','oldCapstone')];
  return [...(g===11?names(['Effective Communication / Mabisang Komunikasyon','Life and Career Skills','General Mathematics','General Science','Pag-aaral ng Kasaysayan at Lipunang Pilipino']):[]),s('Contemporary Literature 1'),s('Research 1','research'),s('Research 2','research'),s('Design and Innovation','research'),s('Field Exposure','field'),s('Arts Apprenticeship','field'),s('Creative Production and Innovation','field'),...(g===12?[s('Work Immersion','immersion')]:[])];
 }
 function plan(c,official=false){
  if(descriptive(c))return [];
  const [w,p,ex]=groupWeights[c.group]||groupWeights.core;
  const domains=Number(c.grade)>=4&&Number(c.grade)<=10&&['GMRC','Values Education'].includes(c.subject);
  const a=domains?[['wc',10],['wa',10],['pc',10],['pa',10],['pb',30]]:[['ww',w],['pt',p]];
  if(ex){if(Number(c.grade)<=3&&official)a.push(['ex',ex]);else if(c.group==='field')a.push(['te',ex]);else a.push(['st1',ex*.3],['st2',ex*.3],['te',ex*.4]);}
  return a.map(([key,weight])=>({key,label:labels[key],weight}));
 }
 function totals(entry={},records=[]){
  const has=x=>x!==''&&x!==undefined&&x!==null;let raw=Number(entry.raw||0),max=Number(entry.max||0);
  if(has(entry.raw)!==has(entry.max)||!Number.isFinite(raw)||!Number.isFinite(max)||raw<0||raw>max||(has(entry.max)&&max<=0))return {error:true};
  for(const id of entry.scans||[]){const r=records.find(v=>v.id===id);if(!r)return {error:true};raw+=r.score;max+=r.n;}
  return {raw,max};
 }
 function numeric(c,t,records=[]){
  if(descriptive(c)||t.offered===false)return {ready:false};
  let v=0;for(const b of plan(c,t.officialExam)){const a=totals(t.entries?.[b.key],records);if(a.error||!a.max)return {ready:false,error:a.error};v+=b.weight*a.raw/a.max;}
  const hundredths=Math.round((v+Number.EPSILON*100)*100),grade=Number(c.year)===2026?59+limits.filter(n=>n<=hundredths).length:Math.round(v+1e-10);
  return {ready:true,initial:hundredths/100,grade,descriptor:grade>=90?'Advancing':grade>=80?'Benchmarking':grade>=75?'Connecting':grade>=65?'Developing':'Emerging'};
 }
 function final(c,records=[]){const terms=c.terms.filter(t=>t.offered!==false).map(t=>numeric(c,t,records));return terms.length&&terms.every(t=>t.ready)?Math.round(terms.reduce((s,t)=>s+t.grade,0)/terms.length):null;}
 return {years,groups,groupWeights,level,descriptive,ratings,catalog,plan,totals,numeric,final};
})();
