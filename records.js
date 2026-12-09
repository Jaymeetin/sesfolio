const program=(g,y)=>String(g)==='12'&&Number(y)===2026;
const programs=v=>'<option value="">Choose curriculum</option>'+options(['legacy','strengthened'],v,t=>t==='legacy'?'Original SHS curriculum':'Strengthened SHS pilot');
const policyLink=`<p class="source"><a href="${policyURL}" target="_blank" rel="noopener">DepEd Order 015, s. 2026</a> · Tables 7–12 and Annex D</p>`;
function classroom(){
 const p=teacher();main(head('My classroom','Select the grade you teach to load its subjects and grading rules.')+`<form data-form="teacher" class="panel pad stack narrow"><div class="fields">${input('school-name','School name',p.school,'maxlength="100"')}${input('class-section','Class or section',p.group,'maxlength="60"')}${select('class-grade','Grade handled',gradeOpts(p.grade),'required')}${select('class-year','School year',options(Grades.years,p.year,yearLabel))}</div><div id="class-track-wrap"></div><div id="areas"></div>${submit('Save classroom')}</form>`+section('Phone installation',btn('Install guide','phone','install')));classPreview(p.track);
}
function classPreview(track=''){
 const g=get('class-grade'),y=get('class-year');$('#class-track-wrap').innerHTML=program(g,y)?select('class-track','Grade 12 curriculum',programs(track),'required'):'';
 const list=offerings(g,y,track);$('#areas').innerHTML=g!==''&&(!program(g,y)||track)?`<h3>${Number(g)===0?'Learning domains':Number(g)>=11?'Subject suggestions':'Subjects'}</h3><div class="tags">${list.map(v=>`<span>${E(v.name)}</span>`).join('')}</div>${Number(g)>=11?'<p class="hint">Add your school’s other electives when creating a subject record.</p>':''}`:'';
}
function gradeList(){
 workGrade=null;pendingScan='';const p=teacher();main(head('Grade calculator','Compute term and final grades from classroom work and scanned scores.',btn('New subject record','plus','add-grade','primary'))+`<div class="context panel"><span class="tileicon">${I('school')}</span><span class="grow"><b>${p.grade===''?'Choose your grade level':Grades.level(p.grade)}</b><small>${E([p.school,p.group,'SY '+yearLabel(p.year)].filter(Boolean).join(' · '))}</small></span>${routeLink('Edit classroom','classroom')}</div>`+section('Learner records',`<div class="panel">${db.gradeRecords.length?db.gradeRecords.map(c=>`<a class="row" href="#grades/${c.id}"><span class="tileicon">${I('calc')}</span><span class="grow"><b>${E(c.student)}</b><small>${E([c.subject,Grades.level(c.grade),c.section,yearLabel(c.year)].filter(Boolean).join(' · '))}</small></span><b>${Grades.final(c,db.records)??''}</b>${I('right')}</a>`).join(''):empty('No subject records yet','Create a record for a learner to enter classwork or link a scanned score.')}</div>`)+policyLink);
}
function setupGrade(rid=''){
 const p=teacher(),r=db.records.find(v=>v.id===rid);pendingScan=rid;
 const g=r?.grade!==undefined&&r.grade!==''?r.grade:p.grade;
 modal('New subject record',`<form data-form="new-grade" class="stack"><div class="fields">${input('gr-name','Student name',r&&named(r)?r.student:'','required maxlength="80"')}${input('gr-ref','Learner reference (optional)','','maxlength="60"')}${select('gr-grade','Grade level',gradeOpts(g),'required')}${select('gr-year','School year',options(Grades.years,p.year,yearLabel))}</div>${input('gr-section','Class or section',r?.group||p.group,'maxlength="60"')}<div id="gr-track-wrap"></div><div id="gr-offers"></div><div id="gr-types"></div>${submit('Open record')}</form>`);
 setupOffers(String(g)===String(p.grade)?p.track:'',r?.subject||'');
}
function setupOffers(track='',subject=''){const g=get('gr-grade'),y=get('gr-year');$('#gr-track-wrap').innerHTML=program(g,y)?select('gr-track','Grade 12 curriculum',programs(track),'required'):'';$('#gr-offers').innerHTML=select('gr-subject',g==='0'?'Learning domain':'Subject',subjects(g,y,track,subject,true),'required');setupType();}
function setupType(){const g=get('gr-grade'),y=get('gr-year'),track=get('gr-track')||'strengthened',v=get('gr-subject');const old=program(g,y)&&track==='legacy',keys=Object.keys(Grades.groups).filter(k=>k.startsWith('old')===old);const group=offerings(g,y,track).find(s=>s.name===v)?.group||keys[0];$('#gr-types').innerHTML=Number(g)>=11&&v?`<div class="stack">${v==='__custom'?input('gr-custom','Subject offered by your school','','required maxlength="80"'):''}${select('gr-group','Subject weight group',options(keys,group,k=>Grades.groups[k]))}</div>`:'';}
async function saveSetup(){
 const grade=Number(get('gr-grade')),year=Number(get('gr-year')),track=program(grade,year)?get('gr-track'):'strengthened',subject=get('gr-subject')==='__custom'?get('gr-custom'):get('gr-subject');
 const source=db.records.find(r=>r.id===pendingScan);
 const matches=roster().filter(s=>same(s.name,get('gr-name'))&&(!s.section||same(s.section,get('gr-section'))));
 const studentCode=source?.studentCode&&same(source.student,get('gr-name'))?source.studentCode:matches.length===1?matches[0].code:'';
 const c={id:uid(),studentCode,student:get('gr-name'),ref:get('gr-ref'),school:teacher().school,section:get('gr-section'),year,grade,track,subject,group:get('gr-group')||offerings(grade,year,track).find(v=>v.name===subject)?.group||'core',terms:Array.from({length:3},()=>({entries:{},rating:'',note:'',offered:true})),rev:0};
 if(get('gr-grade')===''||!c.student||!subject||!track)throw Error('Choose a learner, grade, subject and curriculum where shown.');
 let id=c.id;await change(s=>{const existing=s.gradeRecords.find(v=>['student','ref','school','section','year','grade','track','subject'].every(k=>same(v[k],c[k])));if(existing)id=existing.id;else s.gradeRecords.unshift(c);});
 $('#modal').close();workGrade=null;termIdx=0;go('grades/'+id);
}
function gradeRecord(id){
 const saved=db.gradeRecords.find(v=>v.id===id);if(!saved){gradeList();return;}if(workGrade?.id!==id){workGrade=clone(saved);termIdx=0;}
 const c=workGrade,t=c.terms[termIdx],desc=Grades.descriptive(c);
 main(head(c.student,[c.subject,Grades.level(c.grade),c.section,yearLabel(c.year)].filter(Boolean).join(' · '),btn('Learner summary','chart','summary'))+`<div class="tabs">${c.terms.map((v,i)=>`<button data-cmd="term/${i}" class="${i===termIdx?'active':''}">Term ${i+1}</button>`).join('')}</div><div class="columns"><form data-form="grade-entry" class="panel pad stack"><div class="sectionhead"><h2>${desc?'Learning progress':'Component scores'}</h2><span class="chip">Term ${termIdx+1}</span></div>${+c.grade>=11?`${input('gr-units','Official subject units',c.units||'','type="number" min="0.01" step="any"')}<label class="tick"><input type="checkbox" id="offered" ${t.offered!==false?'checked':''}>Subject is taught this term</label>`:''}${t.offered===false?'<p class="hint">This term is excluded from the final subject grade.</p>':desc?`${select('gr-rating','Teacher-selected descriptor','<option value="">Choose descriptor</option>'+options(Grades.ratings(c.grade),t.rating))}<label class="field"><span>Evidence and next steps</span><textarea id="gr-note" rows="4" maxlength="2200">${E(t.note)}</textarea></label>`:components(c,t)}<div id="grade-status" class="hint"></div>${submit('Save record')}</form><aside class="panel pad stack" id="grade-result" aria-live="polite"></aside></div>${policyLink}`);
 gradeResult();if(pendingScan){const rid=pendingScan;pendingScan='';if(!desc&&t.offered!==false)linkScan(rid);}
}
function components(c,t){
 return `<p class="hint">Enter totals for other classwork. Linked scans are counted separately. Leave missing scores blank.</p>${+c.grade<=3?`<label class="tick"><input type="checkbox" id="official" ${t.officialExam?'checked':''}> Use the school’s assessed examination percentage</label>`:''}<div class="comp header"><span>Component</span><span>Earned</span><span>Possible</span></div><div>${Grades.plan(c,t.officialExam).map(v=>{
 const e=t.entries[v.key]||{},links=(e.scans||[]).map(id=>db.records.find(r=>r.id===id)).filter(Boolean);
 return `<div class="compunit"><div class="comp"><span><b>${E(v.label)}</b><small>${+v.weight.toFixed(2)}% of initial grade</small></span>${['raw','max'].map(k=>`<input class="num" type="number" step="any" min="${k==='max'?'0.000001':'0'}" data-component="${v.key}" data-part="${k}" aria-label="${v.label} ${k==='max'?'possible':'earned'}" value="${E(e[k]??'')}">`).join('')}</div>${links.map(r=>`<div class="linked">${I('scan')}<span>${E(r.title)} · ${r.score}/${r.n}</span><button type="button" data-cmd="unlink/${v.key}/${r.id}" aria-label="Remove linked score">${I('close')}</button></div>`).join('')}</div>`;
 }).join('')}</div>${btn('Link a scanned score','scan','link-scan')}`;
}
function gradeResult(){
 const c=workGrade,t=c.terms[termIdx],desc=Grades.descriptive(c),r=Grades.numeric(c,t,db.records);
 const value=t.offered===false?'Not offered':desc?t.rating||'Awaiting observation':r.ready?String(r.grade):'Incomplete';
 const message=t.offered===false?'':desc?'Teacher judgment from the evidence recorded.':r.ready?`${r.descriptor} · Initial grade ${r.initial.toFixed(2)}`:r.error?'Check earned and possible points.':'Complete the required components to see a term grade.';
 $('#grade-result').innerHTML=`<div class="gradehero"><small>${desc?'Learning progress':'Term grade'}</small><strong>${E(value)}</strong><p>${E(message)}</p></div><h3>Term summary</h3><div class="term-lines">${c.terms.map((v,i)=>`<div><span>Term ${i+1}</span><b>${v.offered===false?'Not offered':desc?E(v.rating||'Pending'):Grades.numeric(c,v,db.records).grade??'Pending'}</b></div>`).join('')}</div>${desc?'':`<div class="sectionhead"><b>Final subject grade</b><b>${Grades.final(c,db.records)??'Pending'}</b></div><p class="hint">${+c.year===2026?'Adjusted transmutation table for SY 2026–2027.':'Zero-based grading.'}</p>`}`;
}
function linkScan(preset=''){
 const c=workGrade,t=c.terms[termIdx];const used=new Set([...db.gradeRecords.filter(v=>v.id!==c.id),c].flatMap(v=>v.terms.flatMap(t=>Object.values(t.entries).flatMap(e=>e.scans||[]))));
 const rows=db.records.filter(r=>!used.has(r.id)&&(r.studentCode&&c.studentCode?r.studentCode===c.studentCode:same(r.student,c.student)||r.id===preset)&&(r.grade===undefined||r.grade===''||+r.grade===+c.grade)&&(!r.subject||same(r.subject,c.subject))&&(!r.group||!c.section||same(r.group,c.section))&&(!r.school||!c.school||same(r.school,c.school)));
 modal('Link a scanned score',rows.length?`<form data-form="link-scan" class="stack"><p class="hint">${E(c.student)} · ${E(c.subject)} · Term ${termIdx+1}</p>${select('link-id','Recorded score',rows.map(r=>`<option value="${r.id}" ${r.id===preset?'selected':''}>${E(r.student)} · ${E(r.title)} · ${r.score}/${r.n} · ${date(r.at)}</option>`).join(''))}${select('link-key','Count toward',Grades.plan(c,t.officialExam).filter(v=>v.key!=='ex').map(v=>`<option value="${v.key}">${E(v.label)}</option>`).join(''))}<p class="hint">Exclude this scan from any totals entered by hand.</p>${submit('Link score')}</form>`:empty('No matching unused scans','Match the name, subject and class on the scan. Each scan can count once.'));
}
async function saveGrade(){
 const c=workGrade;
 for(const t of c.terms){if(t.offered===false)continue;for(const p of Grades.plan(c,t.officialExam))if(Grades.totals(t.entries[p.key],db.records).error)throw Error('Check earned and possible points before saving.');}
 await change(s=>{const at=s.gradeRecords.findIndex(v=>v.id===c.id);if(at<0||s.gradeRecords[at].rev!==c.rev)throw Error('This record changed in another tab. Reopen it to load its latest version.');
 const ids=new Set(s.gradeRecords.filter(v=>v.id!==c.id).flatMap(v=>v.terms.flatMap(t=>Object.values(t.entries).flatMap(e=>e.scans||[]))));
 for(const t of c.terms)for(const e of Object.values(t.entries))for(const id of e.scans||[]){if(ids.has(id))throw Error('This scan already contributes to a record.');ids.add(id);}
 s.gradeRecords[at]={...clone(c),rev:(c.rev||0)+1};});workGrade.rev=(workGrade.rev||0)+1;gradeRecord(c.id);toast('Subject record saved.');
}
function learnerSummary(){
 const c=workGrade,desc=Grades.descriptive(c),senior=Number(c.grade)>=11,peers=db.gradeRecords.map(v=>v.id===c.id?c:v).filter(v=>['student','ref','grade','year','school','section','track'].every(k=>same(v[k],c[k])));
 let rows=peers.map(v=>({name:v.subject,final:Grades.final(v,db.records),units:Number(v.units)||0})),avg=null;
 if(!desc&&!senior){
  rows=Grades.catalog(c.grade,c.year,c.track).map(v=>rows.find(s=>s.name===v.name)||{name:v.name,final:null});
  if(+c.grade>=4){
   const pair=['Music and Arts','Physical Education and Health'].map(n=>peers.find(s=>s.subject===n));
   const grades=pair.every(Boolean)?[0,1,2].map(i=>pair.map(s=>Grades.numeric(s,s.terms[i],db.records))):[];
   const m=grades.length&&grades.every(g=>g.every(v=>v.ready))?Math.round(grades.reduce((sum,[a,b])=>sum+(a.grade+b.grade)/2,0)/3):null;
   rows=rows.filter(v=>!['Music and Arts','Physical Education and Health'].includes(v.name));rows.push({name:'MAPEH',final:m});
  }
  if(rows.every(v=>v.final!==null))avg=Math.round(rows.reduce((s,v)=>s+v.final,0)/rows.length);
 }else if(senior&&rows.every(v=>v.final!==null&&v.units>0))avg=Math.round(rows.reduce((s,v)=>s+v.final*v.units,0)/rows.reduce((s,v)=>s+v.units,0));
 modal('Learner summary',`<div class="stack"><h3>${E(c.student)}</h3><p class="hint">${E([Grades.level(c.grade),c.section,yearLabel(c.year)].filter(Boolean).join(' · '))}</p><div class="term-lines">${rows.map(v=>`<div><span>${E(v.name)}${senior&&v.units?' · '+v.units+' units':''}</span><b>${desc?'Descriptive':v.final??'Pending'}</b></div>`).join('')}</div>${desc?'':`<div class="gradehero"><small>${senior?'Unit-weighted average of recorded subjects':'General average'}</small><strong>${avg??'Pending'}</strong><p>${senior?'Include every enrolled subject and its official units for a general average.':'All required learning areas must have final grades.'}</p></div>`}</div>`);
}
