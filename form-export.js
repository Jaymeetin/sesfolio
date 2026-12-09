const FormExport=(()=>{
 const quote=s=>"'"+s.replaceAll("'","''")+"'";
 const letters=i=>{let s='';for(;i;i=Math.floor((i-1)/26))s=String.fromCharCode(65+(i-1)%26)+s;return s;};
 const typeForGrade=grade=>'grade'+Math.min(Number(grade),4);
 function sf9Key(grade){return String(grade)==='0'?'kinder':typeForGrade(grade);}
 function ecrKey(grade,subject){
  if(['Music and Arts','Physical Education and Health','MAPEH'].includes(subject))return 'arts';
  if(['EPP','TLE'].includes(subject))return 'tech';
  return Number(grade)>=4&&['GMRC','Values Education'].includes(subject)?'values':'core';
 }
 const dateNumber=value=>{
  if(!value)return '';
  const valueMs=Date.parse(value+'T00:00:00Z');
  return Number.isFinite(valueMs)?Math.round(valueMs/86400000)+25569:'';
 };
 function learnerRecords(data,learner,c){
  const sameName=(data.students||[]).filter(s=>same(s.name,learner.name)&&same(s.section,learner.section));
  const matches=(data.gradeRecords||[]).filter(r=>
   Number(r.grade)===Number(c.grade)&&Number(r.year)===c.year&&same(r.section,c.section)&&
   (r.studentCode?r.studentCode===learner.code:sameName.length===1&&same(r.student,learner.name)));
  const result=new Map();
  for(const g of matches){
   if(result.has(g.subject))throw Error('Resolve duplicate subject records for '+learner.name+' in '+g.subject+'.');
   result.set(g.subject,g);
  }
  return result;
 }
 function monthFormula(sheet,col,last,first,selector,cache){
  const lookup=quote(sheet)+'!$C$'+first+':$C$'+last;
  const vals=quote(sheet)+'!$'+col+'$'+first+':$'+col+'$'+last;
  const index='INDEX('+vals+',MATCH('+selector+','+lookup+',0))';
  return {formula:`IFERROR(IF(OR(${selector}="",ISBLANK(${index})),"",${index}),"")`,cache};
 }
 function reportAttendance(cfg,key,sf9,sets,months,learner,w){
  const dataSheet=cfg.attendance, rows=cfg.attendanceRows,last=Object.values(rows).reduce((a,b)=>Math.max(a,b)),first=Object.values(rows).reduce((a,b)=>Math.min(a,b));
  const learnerRow=rows[w],selector=cfg.learnerCell;
  for(let i=0;i<months.length;i++){
   const month=months[i],counts=month.counts[learner.code],present=month.classes&&counts&&!counts.unmarked?counts.present:'';
   sets.set(dataSheet,cfg.attendanceCols[i]+learnerRow,present);
   if(cfg.splitSeptember){
    const kinder=key==='kinder',index=i+(kinder?82:25),presentCell=(kinder?'P':'Q')+index,absenceCell=(kinder?'Q':'R')+index;
    sets.set(dataSheet,cfg.attendanceCols[i]+116,month.classes||'');
    sets.set(sf9,'O'+index,{formula:`IF(${quote(dataSheet)}!${cfg.attendanceCols[i]}116="","",${quote(dataSheet)}!${cfg.attendanceCols[i]}116)`,cache:month.classes||''});
    sets.set(sf9,presentCell,monthFormula(dataSheet,cfg.attendanceCols[i],last,first,selector,present));
    sets.set(sf9,absenceCell,{formula:`IF(OR(O${index}="",${presentCell}=""),"",O${index}-${presentCell})`,cache:present===''?'':month.classes-present});
   }else{
    const col=letters(i+18);
    sets.set(sf9,col+'5',month.classes||'');
    sets.set(sf9,col+'7',monthFormula(dataSheet,cfg.attendanceCols[i],last,first,selector,present));
   }
  }
  if(cfg.splitSeptember){
   const kinder=key==='kinder',end=kinder?94:37,begin=kinder?82:25,pCol=kinder?'P':'Q',aCol=kinder?'Q':'R';
   sets.set(sf9,aCol+end,{formula:`IF(COUNT(${aCol}${begin}:${aCol}${end-1})=0,"",SUM(${aCol}${begin}:${aCol}${end-1}))`});
   sets.set(sf9,pCol+end,{formula:`IF(COUNT(${pCol}${begin}:${pCol}${end-1})=0,"",SUM(${pCol}${begin}:${pCol}${end-1}))`});
  }
 }
 function makeSet(){
  const map=new Map();
  return {map,set(sheet,cell,value){if(!map.has(sheet))map.set(sheet,new Map());map.get(sheet).set(cell,value);}};
 }
 function rosterSlots(sets,list,cfg,meta,c,subject){
  const ecr=cfg.type==='ecr',entries=new Map(),counters={Male:10,Female:10};
  const set=(cell,value)=>sets.set('INPUT DATA',cell,value??'');
  for(const s of list){
   if(!counters[s.sex])throw Error('Add the school-record sex for '+s.name+' under Students.');
   const row=++counters[s.sex];
   const maxSlot=Number(c.grade)===0?59:60;
   if(row>maxSlot)throw Error('This template has only '+(maxSlot-10)+' spaces for '+s.sex.toLowerCase()+' learners.');
   const nameColumn=ecr?(s.sex==='Male'?'K':'N'):(s.sex==='Male'?'L':'Q');
   entries.set(s.code,nameColumn+row);
   set(nameColumn+row,s.name);
   if(!ecr){
    set((s.sex==='Male'?'M':'R')+row,s.lrn||'');set((s.sex==='Male'?'N':'S')+row,dateNumber(s.birth));
   }
  }
  if(ecr){
   for(const [a,v] of Object.entries({E10:meta.region,E11:meta.division,E13:meta.schoolId,E14:meta.school,E15:yearLabel(c.year),E16:meta.head,E23:meta.adviser,E24:subject,E25:Number(c.grade),E26:c.section}))set(a,v);
  }else{
   for(const [a,v] of Object.entries({F10:meta.region,F11:meta.division,F12:meta.city,F13:meta.district,F15:meta.schoolId,F16:meta.school,F18:yearLabel(c.year),F19:meta.head,F26:meta.adviser,F27:Number(c.grade)||'Kindergarten',F28:c.section}))set(a,v);
  }
  return entries;
 }
 function ecrTerms(cfg,key,sets,list,slots,data,c,subject){
  const byLearner=new Map(list.map(l=>[l.code,learnerRecords(data,l,c)]));
  for(const [sheet,rows] of Object.entries(cfg.terms)){
   const term=Number(sheet.match(/\d/)[0])-1;
   const area=key==='arts'?(sheet.endsWith('M and A')?'Music and Arts':'Physical Education and Health'):subject;
   const grades=list.map(l=>[l,byLearner.get(l.code).get(area)?.terms[term]]);
   for(const [component,col] of Object.entries(cfg.components)){
    const scores=grades.flatMap(([learner,t])=>{
     if(!t||t.offered===false||(t.officialExam&&['st1','st2','te'].includes(component)))return [];
     const v=Grades.totals(t.entries[component],data.records);
     return v.max&&!v.error?[[learner,v]]:[];
    });
    if(!scores.length)continue;
    const max=scores[0][1].max,common=scores.every(([,n])=>n.max===max);
    sets.set(sheet,col+cfg.maxRow,common?max:100);
    for(const [learner,v] of scores)sets.set(sheet,col+rows[slots.get(learner.code)],common?v.raw:100*v.raw/v.max);
   }
  }
 }
 function schoolHeading(key,cfg,sets,meta){
  const sf9=cfg.sf9;
  const cells=key==='kinder'?['C7','C8','C10','C11','C13']:key==='grade1'?['C5','C6','C7','C8','C10']:['B7','B8','B9','B10','B12'];
  [meta.region,meta.division,meta.district,meta.city,meta.school].forEach((value,i)=>sets.set(sf9,cells[i],value));
 }
 function textEvidence(grades,term,part){
  return [...grades.values()].flatMap(g=>{
   const v=g.terms[term]?.[part];return v?[g.subject+': '+v]:[];
  }).join('\n').slice(0,2400);
 }
 function numericReport(key,cfg,sets,grades,data){
  const layouts={
   grade2:['Filipino','English','Mathematics','GMRC','Makabansa'],
   grade3:['Filipino','English','Mathematics','Science','GMRC','Makabansa'],
   grade4:['Filipino','English','Mathematics','Science','Araling Panlipunan','GMRC','EPP','MAPEH','Music and Arts','Physical Education and Health']
  };
  const names=layouts[key],start=key==='grade4'?32:33,summaryCols=['F','G','H'],termValues=new Map();
  for(const [i,subject] of names.entries()){
   const row=start+i,entry=grades.get(subject)||grades.get({GMRC:'Values Education',EPP:'TLE'}[subject]);
   const terms=summaryCols.map((col,t)=>{
    const sheet='TERM '+(t+1)+' SUMMARY',rows=Object.values(cfg.terms[sheet]),min=Math.min(...rows),max=Math.max(...rows);
    const from=cfg.subjects[subject],result=entry?Grades.numeric(entry,entry.terms[t],data.records):null;
    if(subject==='MAPEH'){
     const a=grades.get('Music and Arts'),b=grades.get('Physical Education and Health');
     const left=a?Grades.numeric(a,a.terms[t],data.records):null,right=b?Grades.numeric(b,b.terms[t],data.records):null;
     const [mapehA,mapehB]=[col+(row+1),col+(row+2)];
     const score=left?.ready&&right?.ready?Math.round((left.grade+right.grade)/2):'';
     sets.set(cfg.sf9,col+row,{formula:`IF(COUNT(${mapehA},${mapehB})<2,"",ROUND(AVERAGE(${mapehA},${mapehB}),0))`,cache:score});return score;
    }
    const score=result?.ready?result.grade:'';
    sets.set(cfg.sf9,col+row,monthFormula(sheet,from,max,min,cfg.learnerCell,score));return score;
   });
   const final=terms.every(Number.isFinite)?Math.round(terms.reduce((a,b)=>a+b,0)/3):'';
   sets.set(cfg.sf9,'I'+row,{formula:`IF(COUNT(F${row}:H${row})<3,"",ROUND(AVERAGE(F${row}:H${row}),0))`,cache:final});
   termValues.set(row,final);
  }
  const includedNames=key==='grade4'?8:names.length, included=Array.from({length:includedNames},(_,i)=>termValues.get(start+i));
  const general=included.every(Number.isFinite)?Math.round(included.reduce((a,b)=>a+b,0)/includedNames):'';
  const range=`I${start}:I${start+includedNames-1}`;
  sets.set(cfg.sf9,'I'+(start+names.length),{formula:`IF(COUNT(${range})<${includedNames},"",ROUND(AVERAGE(${range}),0))`,cache:general});
 }
 function writeCompetencies(key,cfg,sets,slot,data,c,learner){
  const marks=data.competencies?.[Attendance.classKey(c)]?.[learner.code]||{};
  const isKinder=key==='kinder',report=isKinder?cfg.sf9:'PACE - GRADE 1',selector=isKinder?cfg.learnerCell:'G6';
  for(const item of cfg.competencies||[]){
   const rows=cfg.competencyRows[item.sheet],row=rows[slot],validRows=Object.values(rows),value=marks[item.id]||'';
   if(!row)continue;
   if(value)sets.set(item.sheet,item.col+row,value);
   for(const addr of item.reports)sets.set(report,addr,monthFormula(item.sheet,item.col,Math.max(...validRows),Math.min(...validRows),selector,value));
  }
 }
 function writeReport(key,cfg,sets,list,slots,meta,data,c,learner){
  const grades=learnerRecords(data,learner,c),slot=slots.get(learner.code);
  const report=cfg.sf9;
  sets.set(report,cfg.learnerCell,learner.name);
  schoolHeading(key,cfg,sets,meta);
  if(key==='grade1')sets.set('PACE - GRADE 1','G6',learner.name);
  if(key==='kinder'){
   for(const cell of cfg.examples||[])sets.set(cfg.attendance,cell,'');
   for(const [cell,value] of Object.entries({E5:meta.region,J5:meta.division,E6:meta.school,J6:meta.schoolId,N6:yearLabel(c.year)}))sets.set(cfg.attendance,cell,value);
   sets.set(cfg.attendance,'C'+cfg.attendanceRows[slot],learner.name);
  }
  for(const [sheet,rows] of Object.entries(cfg.terms)){
   const row=rows[slot];
   const term=Number(sheet.match(/\d/)[0])-1;
   if(key==='grade1'){
    sets.set(sheet,'N'+row,textEvidence(grades,term,'rating'));
    sets.set(sheet,'Q'+row,textEvidence(grades,term,'note'));
   }
   for(const [subject,col] of Object.entries(cfg.subjects)){
    const g=grades.get(subject);
    if(!g)continue;
    const result=Grades.numeric(g,g.terms[term],data.records);
    if(result.ready)sets.set(sheet,col+row,result.grade);
   }
  }
  if(cfg.subjects.Filipino)numericReport(key,cfg,sets,grades,data);
  writeCompetencies(key,cfg,sets,slot,data,c,learner);
  const months=Attendance.totals(list,c,cfg.splitSeptember,meta.septemberCutoff,data);
  reportAttendance(cfg,key,report,sets,months,learner,slot);
 }
 function build(key,c,list,meta,data,{learner=null,subject=''}={}){
  const cfg=FormMaps[key],sets=makeSet();
  if(!cfg||c.year!==2026||+c.grade>10)throw Error('These Excel templates are for Kindergarten to Grade 10 in SY 2026–2027.');
  if(!list.length)throw Error('Add learners to this classroom first.');
  const slots=rosterSlots(sets,list,cfg,meta,c,subject);
  if(cfg.type==='ecr')ecrTerms(cfg,key,sets,list,slots,data,c,subject);
  else writeReport(key,cfg,sets,list,slots,meta,data,c,learner);
  return sets.map;
 }
 return {build,sf9Key,ecrKey,learnerRecords};
})();
