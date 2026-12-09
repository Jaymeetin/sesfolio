function render(){
 stopCamera();scanning=null;menu(false);if($('#modal').open)$('#modal').close();if(!storageError)try{db=loadDB();}catch{storageError=true;}
 const route=location.hash.slice(1).replace(/^\//,'').split('/');page=route[0]||'overview';arg=route[1]||'';
 if(![...navs.map(v=>v[0]),'new','edit','assessment'].includes(page))page='overview';
 nav();window.scrollTo(0,0);switch(page){
 case 'attendance':attendancePage();break;case 'forms':formsPage();break;case 'students':studentPage();break;case 'statistics':statisticsPage(arg);break;case 'overview':overview();break;case 'assessments':main(head('Assessments','Choose a test to print sheets, view its answer key, or scan.',routeLink('New assessment','new/10','plus','btn primary'))+listTests(db.assessments));break;
 case 'new':case 'edit':editor();break;case 'assessment':detail(tests(arg));break;case 'library':library();break;case 'classroom':classroom();break;case 'gradebook':gradebook();break;case 'grades':arg?gradeRecord(arg):gradeList();break;case 'scanner':scanner(arg);break;}
}
let offlineSetupFailed=false;

function installGuide(){
 const standalone=window.matchMedia('(display-mode:standalone)').matches||navigator.standalone;
 modal('Install on your phone',`<div class="stack">
  <p id="offline-status" class="notice" role="status"></p>
  ${standalone?'<p>SESfolio is open as an installed web app.</p>':''}
  <div><h3>Android · Chrome</h3><p>Open SESfolio in Chrome. Tap the three-dot menu, then <b>Add to Home screen</b> or <b>Install and create shortcut</b>, and choose <b>Install</b>.</p></div>
  <div><h3>iPhone · Safari</h3><p>Open SESfolio in Safari. Tap <b>Share</b>, then <b>Add to Home Screen</b>. Turn on <b>Open as Web App</b> if shown, then tap <b>Add</b>.</p></div>
  <p class="hint">Open the home-screen app while connected and wait for “Ready for offline use” here before disconnecting. Your classroom records are saved in the app on this device.</p>
  ${installEvent&&!standalone?btn('Install SESfolio','down','prompt-install','primary'):''}</div>`);
 showOfflineStatus();
}

async function showOfflineStatus(){
 const status=$('#offline-status');
 if(!status)return;
 const unavailable='Offline setup is incomplete. Reopen SESfolio in Chrome or Safari while connected and check again.';
 if(!('serviceWorker' in navigator)||!$('link[rel="manifest"]')){
  status.textContent='Open the SESfolio website in Chrome or Safari to set up offline use.';
  return;
 }
 const worker=navigator.serviceWorker.controller;
 if(!worker){
  status.textContent=offlineSetupFailed||!navigator.onLine?unavailable:'Preparing the app and Excel templates for offline use…';
  return;
 }
 status.textContent='Checking offline availability…';
 const ready=await new Promise(resolve=>{
  const channel=new MessageChannel();
  const timer=setTimeout(()=>finish(false),5000);
  function finish(value){clearTimeout(timer);channel.port1.close();resolve(value);}
  channel.port1.onmessage=event=>finish(event.data===true);
  try{worker.postMessage('check-offline-assets',[channel.port2]);}
  catch{finish(false);}
 });
 if(worker===navigator.serviceWorker.controller)status.textContent=ready?'Ready for offline use':unavailable;
}
function csv(){const rows=tests(arg)?scans(arg):db.records;const safe=x=>{let s=String(x??'');if(/^\s*[=+@\-\t\r]/.test(s))s="'"+s;return '"'+s.replaceAll('"','""')+'"';};const values=[['Student','Student ID','Class','Test','Subject','Score','Possible','Percent','Graded at','Answers'],...rows.map(r=>[r.student,r.studentCode||'',r.group,r.title,r.subject||'',r.score,r.n,Math.round(100*r.score/r.n)+'%',new Date(r.at).toISOString(),r.answers.map(x=>L[x]||'-').join(' ')])];const u=URL.createObjectURL(new Blob(['\uFEFF'+values.map(v=>v.map(safe).join(',')).join('\r\n')],{type:'text/csv;charset=utf-8'}));const a=document.createElement('a');a.href=u;a.download='SESfolio-scores.csv';a.click();setTimeout(()=>URL.revokeObjectURL(u),1000);}
async function action(cmd,b){
 const [k,x,y]=cmd.split('/');if(await schoolAction(k,x))return;switch(k){
 case 'form-progress':progressChoice={};competencyDialog(true);break;
 case 'attendance-present':document.querySelectorAll('.attendance-row').forEach((row,i)=>markAttendance(i,'P',false));break;
 case 'mark':markAttendance(+x,y);break;
 case 'menu':menu(!document.body.classList.contains('menu-open'));break;
 case 'close':$('#modal').close();break;case 'install':installGuide();break;
 case 'prompt-install':if(installEvent){const e=installEvent;installEvent=null;$('#modal').close();await e.prompt();await e.userChoice;}break;
 case 'guide':modal('Scanning guide',`<ol class="guide"><li>Choose a test and print its answer sheet. Keep all four black corner squares intact.</li><li>Have each learner fill one bubble per question. A shaded student ID can match them to the roster.</li><li>Complete the answer key, then start the camera. Hold all four corner squares in view.</li><li>After the score appears, lift the sheet and show the next one. Review uncertain marks when prompted.</li></ol>`);break;
 case 'blank':modal(`${x}-point answer sheet`,`<form class="stack" data-form="blank" data-n="${+x}">${headerFields('Answer sheet',teacher().school)}${select('blank-choices','Choices per question',options([2,3,4,5],4,k=>`A–${L[k-1]}`))}<p class="hint">Matches any ${+x}-point key with the same number of choices.</p>${submit('Print blank sheet')}</form>`);break;
 case 'headings':headings(x);break;case 'print':printForm(tests(x));break;case 'print-draft':printDraft();break;
 case 'key':draft.key[+x]=+y;b.parentElement.querySelectorAll('.bubble').forEach((v,j)=>{v.classList.toggle('on',j===+y);v.setAttribute('aria-pressed',String(j===+y));});$('#keycount').textContent=`${draft.key.filter(v=>v!=null).length} of ${draft.n} set`;$('#form-error').textContent='';break;
 case 'record':scoreDetails(x);break;case 'image':scoreImage(x);break;case 'csv':csv();break;case 'fromscan':setupGrade(x);break;
 case 'add-grade':setupGrade();break;case 'summary':learnerSummary();break;
 case 'term':termIdx=+x;gradeRecord(workGrade.id);break;case 'link-scan':linkScan();break;
 case 'unlink':{const e=workGrade.terms[termIdx].entries[x];e.scans=e.scans.filter(v=>v!==y);gradeRecord(workGrade.id);$('#grade-status').textContent='Unsaved changes';break;}
 case 'camera':await startCamera();break;case 'stop':stopCamera();scanPage();break;case 'upload':$('#photo-file').click();break;
 case 'discard-scan':discardScan();break;
 case 'review':scanning.review.resolved[+x]=y==='blank'?null:+y;reviewUI();break;case 'save-scan':await saveScan();break;
 }
}
function showError(e){const t=$('#form-error');if(t&&!$('#modal').open){t.className='warn';t.textContent=e.message;}else if($('#modal').open){let msg=$('#modal-error');if(!msg){msg=document.createElement('p');msg.id='modal-error';msg.className='warn';msg.setAttribute('role','alert');$('.modalbody').prepend(msg);}msg.textContent=e.message;}else toast(e.message);}
document.addEventListener('click',e=>{const el=e.target.closest('[data-cmd]');if(el&&!el.disabled)action(el.dataset.cmd,el).catch(showError);if(e.target.id==='scrim')menu(false);if(e.target.closest('#sidebar a'))menu(false);});
document.addEventListener('input',e=>{const el=e.target;if(el.id==='scan-name'&&scanning)scanning.name=el.value;
 if(!workGrade||page!=='grades')return;const t=workGrade.terms[termIdx];if(el.dataset.component){const ent=t.entries[el.dataset.component]??={};ent[el.dataset.part]=el.value;}else if(el.id==='gr-note')t.note=el.value;else if(el.id==='gr-units')workGrade.units=el.value;else return;$('#grade-status').textContent='Unsaved changes';gradeResult();});
document.addEventListener('change',e=>{
 const el=e.target;if(schoolChange(el))return;switch(el.id){
 case 'progress-term':case 'progress-area':saveCompetencies(el.closest('form'),false).then(()=>competencyDialog()).catch(showError);break;
 case 'attendance-date':attendanceDate=el.value;attendancePage();break;
 case 'form-templates':{const files=[...el.files];el.value='';attachTemplates(files);break;}
 case 'report-subject':refreshTemplateLabels();break;
 case 'class-grade':case 'class-year':case 'class-track':classPreview(get('class-track'));break;
 case 'test-grade':$('#test-subject').innerHTML=subjects(el.value,teacher().year,teacher().track,'');break;
 case 'test-size':case 'test-choices':draft.n=+get('test-size');draft.k=+get('test-choices');draft.key=answerKeyFor(draft);drawKey();break;
 case 'score-filter':go('gradebook'+(el.value?'/'+el.value:''));break;
 case 'scan-test':go('scanner/'+el.value);break;case 'photo-file':{const f=el.files[0];el.value='';photoScan(f).catch(showError);break;}
 case 'gr-grade':case 'gr-year':case 'gr-track':setupOffers(get('gr-track'));break;case 'gr-subject':setupType();break;
 case 'gr-rating':workGrade.terms[termIdx].rating=el.value;$('#grade-status').textContent='Unsaved changes';gradeResult();break;
 case 'official':case 'offered':workGrade.terms[termIdx][el.id==='official'?'officialExam':'offered']=el.checked;gradeRecord(workGrade.id);$('#grade-status').textContent='Unsaved changes';break;
 }
});
document.addEventListener('submit',async e=>{
 const f=e.target;if(!f.dataset.form)return;e.preventDefault();if(submitting)return;submitting=true;
 try{if(await schoolSubmit(f))return;switch(f.dataset.form){
 case 'attendance':await submitAttendance(f);break;
 case 'competency':await saveCompetencies(f);break;
 case 'school-report-info':await saveReportInfo();break;
 case 'download-ecr':case 'download-sf9':await downloadForm(f.dataset.form,f);break;
 case 'assessment':await saveTest();break;
 case 'headings':{const name=get('test-title'),school=get('test-school');if(!name)throw Error('Enter the test name.');await change(s=>Object.assign(s.assessments.find(v=>v.id===f.dataset.id),{name,school}));$('#modal').close();detail(tests(f.dataset.id));toast('Printed headings saved.');break;}
 case 'blank':{const a={n:+f.dataset.n,k:+get('blank-choices'),id:'',name:get('test-title')||'Answer sheet',school:get('test-school')};$('#modal').close();printForm(a);break;}
 case 'teacher':{const grade=get('class-grade'),year=+get('class-year'),track=program(grade,year)?get('class-track'):'strengthened';if(grade===''||!track)throw Error('Choose a grade level and curriculum.');const p={grade,year,track,group:get('class-section'),school:get('school-name')};await change(s=>{s.teacher=p;});go('overview');toast('Classroom saved.');break;}
 case 'new-grade':await saveSetup();break;case 'grade-entry':await saveGrade();break;
 case 'link-scan':{const ent=workGrade.terms[termIdx].entries[get('link-key')]??={};ent.scans??=[];if(!ent.scans.includes(get('link-id')))ent.scans.push(get('link-id'));$('#modal').close();gradeRecord(workGrade.id);$('#grade-status').textContent='Scan linked · save this record';break;}
 case 'rename':case 'image-name':{const name=get('student-rename'),id=f.dataset.id;if(!name)throw Error('Enter the student name.');await change(s=>{Object.assign(s.records.find(v=>v.id===id),{student:name,named:true});});$('#modal').close();if(page==='gradebook')gradebook();if(page==='assessment')detail(tests(arg));if(f.dataset.form==='image-name')scoreImage(id);else toast('Student name saved.');break;}
 }}catch(err){showError(err);}finally{submitting=false;}
});
window.addEventListener('hashchange',render);window.addEventListener('pagehide',()=>stopCamera());
document.addEventListener('visibilitychange',()=>{if(document.hidden&&scanning&&(scanning.starting||scanning.active)){stopCamera();scanPage();}});
window.addEventListener('storage',e=>{if(e.key===STORE&&!['grades','new','edit','scanner','classroom','attendance','forms'].includes(page)&&!$('#modal').open)render();});
window.addEventListener('beforeinstallprompt',e=>{e.preventDefault();installEvent=e;});window.addEventListener('appinstalled',()=>{installEvent=null;toast('SESfolio was installed.');});
if('serviceWorker' in navigator&&['https:','http:'].includes(location.protocol)&&$('link[rel="manifest"]')){
 navigator.serviceWorker.addEventListener('controllerchange',showOfflineStatus);
 window.addEventListener('load',async()=>{
  try{
   const registration=await navigator.serviceWorker.register('./sw.js');
   const installing=registration.installing;
   if(installing)installing.addEventListener('statechange',()=>{
    if(installing.state==='redundant'&&!navigator.serviceWorker.controller){
     offlineSetupFailed=true;
     showOfflineStatus();
    }
   });
  }catch{
   offlineSetupFailed=true;
   showOfflineStatus();
  }
 });
}
render();
