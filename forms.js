// Keep the teacher's copy of each workbook on the device.
const WorkbookFiles=(()=>{
 const bundled=typeof BundledWorkbooks==='undefined'?{}:BundledWorkbooks;
 const bundledKeys=Object.keys(bundled);
 let opening;
 function database(){
  if(!opening)opening=new Promise((resolve,reject)=>{
   if(!window.indexedDB){reject(Error('Template storage is unavailable in this browser.'));return;}
   const req=indexedDB.open('sesfolio.school-forms',1);
   req.onupgradeneeded=()=>req.result.createObjectStore('templates');
   req.onsuccess=()=>resolve(req.result);
   req.onerror=()=>reject(Error('The browser could not open template storage.'));
  });
  return opening;
 }
 async function use(mode,callback){
  const db=await database();
  return new Promise((resolve,reject)=>{
   const tx=db.transaction('templates',mode);
   const request=callback(tx.objectStore('templates'));
   tx.oncomplete=()=>resolve(request.result);
   tx.onerror=()=>reject(Error('The browser could not save or read these templates.'));
   tx.onabort=()=>reject(Error('Template storage was interrupted.'));
  });
 }
 async function file(key){
  if(Object.hasOwn(bundled,key)){
   const bytes=atob(bundled[key]);
   return Uint8Array.from(bytes,c=>c.charCodeAt(0)).buffer;
  }
  return use('readonly',store=>store.get(key));
 }
 async function keys(){
  return bundledKeys.length?bundledKeys:use('readonly',store=>store.getAllKeys());
 }
 async function saveAll(files){
  const connected=new Set();
  const skipped=[];
  for(const file of files){
   if(file.size>15e6){skipped.push(file.name);continue;}
   const source=await file.arrayBuffer();
   const hash=[...new Uint8Array(await crypto.subtle.digest('SHA-256',source))].map(byte=>byte.toString(16).padStart(2,'0')).join('');
   const match=Object.entries(FormMaps).find(([,form])=>form.hash===hash);
   if(!match){skipped.push(file.name);continue;}
   await use('readwrite',store=>store.put(source,match[0]));
   connected.add(match[0]);
  }
  return {count:connected.size,skipped};
 }
 return {file,keys,saveAll,bundledKeys};
})();

const schoolFormDefaults={region:'Region VI - Western Visayas',division:'Schools Division of Antique',city:'San Remigio, Antique',district:'District of San Remigio II',schoolId:'',head:'',adviser:'',septemberCutoff:''};
const formInfo=()=>({...schoolFormDefaults,...db.formInfo,school:teacher().school||SchoolForm.schoolName});
let loadedTemplates=[...WorkbookFiles.bundledKeys];
function formsPage(){
 const c=Attendance.activeClass(),info=formInfo();
 const profile=c.grade===''?'Choose a class in My classroom.':`${Grades.level(c.grade)} · ${c.section||'Choose a section'} · SY ${yearLabel(c.year)}`;
 const supported=c.grade!==''&&c.section&&+c.grade<=10&&c.year===2026;
 const roster=supported?Attendance.learners(c):[];
 const group=FormExport.sf9Key(c.grade);
 const subjectList=supported&&+c.grade>=2?Grades.catalog(c.grade,c.year,'strengthened').map(x=>x.name):[];
 const status=key=>loadedTemplates.includes(key)?'<span class="chip form-ready">Ready</span>':'<span class="chip">Needs template</span>';
 const download=supported?`<div class="columns form-downloads">
   <form class="panel pad stack" data-form="download-sf9">
    <div class="sectionhead"><h2>School Form 9</h2>${status(group)}</div>
    <p class="hint">${E(FormMaps[group].label)}. Includes one learner’s records and recorded attendance.</p>
    ${select('report-student','Learner','<option value="">Choose learner</option>'+roster.map(s=>`<option value="${E(s.code)}">${E(s.name)}</option>`).join(''),'required')}
    ${+c.grade<=1?btn('Record competency ratings','edit','form-progress','secondary'):''}
    ${submit('Download SF9 (.xlsx)')}
   </form>
   ${subjectList.length?`<form class="panel pad stack" data-form="download-ecr">
    <div class="sectionhead"><h2>Subject E-Class Record</h2><span id="ecr-template-state"></span></div>
    <p class="hint">Uses the selected subject and all three terms. Scanned results count when linked to a grading component. If possible points vary by learner, the workbook uses the equivalent score out of 100 for that component.</p>
    ${select('report-subject','Subject','<option value="">Choose subject</option>'+options(subjectList,''),'required')}
    ${submit('Download E-Class Record (.xlsx)')}
   </form>`:''}
  </div>`:`<div class="panel pad stack"><p class="hint">The supplied forms cover Kindergarten to Grade 10, SY 2026–2027.</p>${routeLink('Set up my classroom','classroom','school','btn secondary')}</div>`;
 main(head('School forms',profile,routeLink('Take attendance','attendance','check','btn secondary'))+download+
  section('Excel templates',`<div class="panel pad stack narrow">
   ${WorkbookFiles.bundledKeys.length?`<p class="hint">All ${WorkbookFiles.bundledKeys.length} templates are built into this draft. SESfolio chooses the right workbook from your grade and subject.</p>`:
    '<label class="field"><span>Connect the supplied Excel files</span><input id="form-templates" type="file" accept=".xlsx" multiple></label><p class="hint">Select the original workbooks together. They stay in this browser and can be reused for each download.</p>'}
   <p id="template-status" class="hint" role="status"></p><div id="template-list" class="template-status-list"></div></div>`)+
  section('School report details',`<form data-form="school-report-info" class="panel pad stack narrow"><div class="fields">
   ${input('report-region','Region',info.region)}${input('report-division','Schools division',info.division)}
   ${input('report-city','Municipality and province',info.city)}${input('report-district','District',info.district)}
   ${input('report-school-id','School ID',info.schoolId,'inputmode="numeric"')}${input('report-head','School head',info.head)}
   ${input('report-adviser','Adviser or teacher',info.adviser)}${+c.grade<=1?input('report-september','Last September date in Term 1',info.septemberCutoff,`type="date" min="${c.year}-09-01" max="${c.year}-09-30"`):''}
   </div>${+c.grade<=1?'<p class="hint">The Kindergarten and Grade 1 workbooks use two September attendance columns.</p>':''}${submit('Save details')}</form>`));
 refreshTemplateLabels();
 WorkbookFiles.keys().then(keys=>{loadedTemplates=keys;if(page==='forms')refreshTemplateLabels();}).catch(err=>{const status=$('#template-status');if(status)status.textContent=err.message;});
}
function refreshTemplateLabels(){
 const list=$('#template-list');if(!list)return;
 list.innerHTML=Object.entries(FormMaps).map(([key,v])=>`<div><span>${E(v.label)}</span><span class="${loadedTemplates.includes(key)?'form-ready':''}">${WorkbookFiles.bundledKeys.includes(key)?'Built in':loadedTemplates.includes(key)?'Connected':'Needs file'}</span></div>`).join('');
 const label=$('#ecr-template-state'),s=get('report-subject');
 if(label)label.innerHTML=s?`<span class="chip">${loadedTemplates.includes(FormExport.ecrKey(Attendance.activeClass().grade,s))?'Ready':'Needs template'}</span>`:'';
 const sf9=$('form[data-form="download-sf9"] .chip');
 if(sf9){const ready=loadedTemplates.includes(FormExport.sf9Key(Attendance.activeClass().grade));sf9.classList.toggle('form-ready',ready);sf9.textContent=ready?'Ready':'Needs template';}
}
async function attachTemplates(files){
 if(!files.length)return;
 const p=$('#template-status');if(p)p.textContent='Checking selected workbooks…';
 try{
  const {count,skipped}=await WorkbookFiles.saveAll(files);
  loadedTemplates=await WorkbookFiles.keys();
  if(page==='forms'){
   refreshTemplateLabels();
   const el=$('#template-status');
   if(el)el.textContent=`${count} template${count===1?'':'s'} connected.${skipped.length?' Use the original version for: '+skipped.join(', '):''}`;
  }
 }catch(e){if(p)p.textContent=e.message;}
}
async function saveReportInfo(){
 const next={region:get('report-region'),division:get('report-division'),city:get('report-city'),district:get('report-district'),schoolId:get('report-school-id'),head:get('report-head'),adviser:get('report-adviser'),septemberCutoff:get('report-september')};
 await change(d=>{d.formInfo={...d.formInfo,...next};});toast('Report details saved.');
}
async function downloadForm(mode,form){
 const c=Attendance.activeClass(),classRoster=Attendance.learners(c);
 const sf9=mode==='download-sf9',learner=classRoster.find(l=>l.code===get('report-student')),subject=get('report-subject');
 if(sf9&&!learner||!sf9&&!subject)throw Error('Choose a learner or subject first.');
 const key=sf9?FormExport.sf9Key(c.grade):FormExport.ecrKey(c.grade,subject),cfg=FormMaps[key];
 const button=form.querySelector('button[type=submit]');button.disabled=true;
 try{
  const source=await WorkbookFiles.file(key);
  if(!source)throw Error('Connect this original workbook first: '+cfg.label+'.');
  const data=loadDB();
  const changes=FormExport.build(key,c,sf9?[learner]:classRoster,formInfo(),data,{learner,subject});
  const blob=await XlsxTemplate.fill(source,changes);
  const link=document.createElement('a'),url=URL.createObjectURL(blob);
  link.href=url;link.download=('SESfolio-'+(sf9?'SF9-'+learner.name:'ECR-'+(key==='arts'?'MAPEH':subject))+'-'+c.year).replace(/[\\/:*?"<>|]/g,'-')+'.xlsx';
  link.click();setTimeout(()=>URL.revokeObjectURL(url),30000);
  toast('Excel workbook ready. Open it in Excel to calculate the template formulas.');
 }finally{button.disabled=false;}
}

let progressChoice={};
function competencyDialog(fromForm=false){
 const c=Attendance.activeClass(),key=FormExport.sf9Key(c.grade),cfg=FormMaps[key],students=Attendance.learners(c);
 const learner=fromForm?get('report-student'):get('progress-learner')||progressChoice.learner;
 if(!learner){toast('Choose a learner in School Form 9 first.');return;}
 const term=Number(get('progress-term'))||progressChoice.term||1;
 const list=cfg.competencies.filter(v=>v.term===term),areas=[...new Set(list.map(v=>v.subject))];
 const current=get('progress-area')||progressChoice.area;
 const area=areas.includes(current)?current:areas[0];
 const learnerName=students.find(s=>s.code===learner)?.name;
 progressChoice={learner,term,area};
 const saved=db.competencies?.[Attendance.classKey(c)]?.[learner]||{};
 const codes=key==='kinder'?['CO','DV','BG']:['A','B','C','D','E'];
 const names=Grades.ratings(c.grade);
 const ratings=list.filter(v=>v.subject===area).map((entry,index)=>`<div class="row competency-item"><span class="grow">${E(entry.label)}</span>${select('competency-'+index,'Rating','<option value="">Unrecorded</option>'+options(codes,saved[entry.id],code=>code+' · '+names[codes.indexOf(code)]),`data-competency="${E(entry.id)}"`)}</div>`).join('');
 modal('Competency ratings',`<form class="stack" data-form="competency"><h3>${E(learnerName)}</h3>
   <input type="hidden" id="progress-learner" value="${E(learner)}">
   <div class="fields">${select('progress-term','Term',options([1,2,3],term))}${select('progress-area','Learning area',options(areas,area))}</div>
   <p class="hint">Rate observed competencies. The SF9 or PACE template uses these entries.</p>
   <div class="attendance-list">${ratings}</div>${submit('Save ratings')}</form>`);
}
async function saveCompetencies(form,close=true){
 const c=Attendance.activeClass(),learner=get('progress-learner');
 const updates=[...form.querySelectorAll('[data-competency]')].map(field=>[field.dataset.competency,field.value]);
 await change(data=>{
  data.competencies??={};const byStudent=data.competencies[Attendance.classKey(c)]??={};
  const values=byStudent[learner]??={};
  for(const [id,v] of updates)if(v)values[id]=v;else delete values[id];
 });
 if(close){$('#modal').close();toast('Competency ratings saved.');}
}
