function stopCamera(s=scanning){
 if(!s)return;
 clearTimeout(s.timer);
 s.token++;
 s.stream?.getTracks().forEach(track=>track.stop());
 s.stream=null;
 s.active=false;
 s.starting=false;
 s.sig='';
 s.clearFrames=0;
 const video=$('#camera');
 if(video)video.srcObject=null;
}

function scanState(a){
 return {aid:a.id,n:a.n,k:a.k,key:JSON.stringify(a.key),name:'',studentCode:'',token:0,timer:0,
  stream:null,active:false,starting:false,busy:false,sig:'',review:null,last:null,photo:'',
  waiting:null,clearFrames:0};
}

function scanner(id){
 const a=tests(id)||db.assessments.find(answerKeyReady)||db.assessments[0];
 if(!a){
  main(head('Sheet scanner','Create an assessment and complete its answer key before scanning.',routeLink('New assessment','new/10','plus','btn primary')));
  return;
 }
 scanning=scanState(a);
 scanPage();
}

function scanPage(){
 const s=scanning,a=tests(s.aid);
 const ready=answerKeyReady(a);
 const camera=ready?`<section class="panel">
  <div class="viewfinder"><video id="camera" playsinline muted></video><div class="scanborder" aria-hidden="true"><i></i><i></i><i></i><i></i></div>
  <div id="camera-intro">${I('scan')}<h3>Ready to scan</h3><p>Keep all four corner squares in view.</p></div>
  <div id="scan-result" role="status" aria-live="polite"></div></div>
  <div class="pad stack">
   <div role="status"><b id="scan-title">Camera is off</b><p id="scan-message" class="hint">Use a flat sheet in even light.</p></div>
   <div class="actions" id="scan-buttons"></div>
   <input type="file" accept="image/*" id="photo-file" hidden>
  </div></section>`:
  `<section class="panel pad stack"><h2>Answer key incomplete</h2><p>${answerKeyFor(a).filter(v=>v!==null).length} of ${a.n} answers set. Complete the key to grade sheets.</p><div>${routeLink('Complete answer key','edit/'+a.id,'edit','btn primary')}</div></section>`;
 const picker=db.assessments.map(test=>`<option value="${E(test.id)}" ${test.id===a.id?'selected':''}>${E(test.name+(answerKeyReady(test)?'':' · Key incomplete'))}</option>`).join('');
 main(head('Sheet scanner','Grade paper tests with the camera or an uploaded photo.')+`<div class="columns">${camera}
  <section class="panel pad stack scan-settings"><h2>Scan settings</h2>${select('scan-test','Assessment',picker)}
  ${ready?select('scan-student','Student roster',rosterOptions(s.studentCode,'Use shaded ID or enter name below'))+
   input('scan-name','Student name',s.name,'maxlength="80" placeholder="Optional when the ID is shaded"')+
   '<p class="hint">A shaded ID can match a student automatically. Scan one cut sheet at a time.</p>':''}
  <span class="chip">${a.n} points · A–${L[a.k-1]}</span><div>${btn('Print sheet','print','print/'+a.id)}</div></section>
  </div><div id="scan-review"></div>`);
 if(!ready)return;
 scanControls(s);
 if(s.last)showScanScore(s.last);
 if(s.review){
  scanStatus('Review required','Check the captured sheet before saving.');
  reviewUI();
 }
}

function scanStatus(title,message){
 const heading=$('#scan-title'),hint=$('#scan-message');
 if(heading&&heading.textContent!==title)heading.textContent=title;
 if(hint&&hint.textContent!==message)hint.textContent=message;
}

function showScanScore(record){
 $('#scan-result').innerHTML=`<div class="scorebanner"><strong>${record.score} / ${record.n}</strong></div>`;
}

function scanControls(s){
 const buttons=$('#scan-buttons');
 if(!buttons)return;
 const locked=s.busy||Boolean(s.review);
 $('#scan-test').disabled=locked||s.active||s.starting;
 $('#scan-student').disabled=locked;
 $('#scan-name').disabled=locked||Boolean(s.studentCode);
 if(s.starting)buttons.innerHTML=btn('Cancel','','stop');
 else if(s.active)buttons.innerHTML=btn('Stop camera','stop','stop');
 else if(locked)buttons.innerHTML='';
 else buttons.innerHTML=btn('Start camera','cam','camera','primary')+btn('Upload photo','up','upload');
}

function capture(source){
 const w=source.videoWidth||source.naturalWidth,h=source.videoHeight||source.naturalHeight;
 if(!w||!h)throw Error('The image is not ready. Try a clear photo.');
 const scale=Math.min(1,1500/Math.max(w,h)),canvas=document.createElement('canvas');
 canvas.width=Math.round(w*scale);
 canvas.height=Math.round(h*scale);
 const ctx=canvas.getContext('2d',{willReadFrequently:true});
 ctx.fillStyle='white';
 ctx.fillRect(0,0,canvas.width,canvas.height);
 ctx.drawImage(source,0,0,canvas.width,canvas.height);
 return {canvas,data:ctx.getImageData(0,0,canvas.width,canvas.height)};
}

function scheduleScan(s){
 clearTimeout(s.timer);
 if(s!==scanning||!s.active||s.review||s.busy)return;
 const token=s.token;
 s.timer=setTimeout(()=>readFrame(s,token),320);
}

async function startCamera(){
 const s=scanning;
 if(!s||s.starting||s.active||s.busy||s.review||!answerKeyReady(tests(s.aid)))return;
 s.starting=true;
 const token=++s.token;
 scanControls(s);
 scanStatus('Opening camera','Allow camera access when your phone asks.');
 try{
  if(!navigator.mediaDevices?.getUserMedia)throw Error('Open SESfolio over HTTPS in a phone browser, or upload a photo.');
  const stream=await navigator.mediaDevices.getUserMedia({audio:false,video:{facingMode:{ideal:'environment'},width:{ideal:1920},height:{ideal:1440}}});
  if(s!==scanning||s.token!==token){stream.getTracks().forEach(track=>track.stop());return;}
  s.stream=stream;
  const video=$('#camera');
  video.srcObject=stream;
  await video.play();
  if(s!==scanning||s.token!==token)return;
  s.starting=false;
  s.active=true;
  $('#camera-intro').hidden=true;
  scanControls(s);
  scanStatus('Scanning',s.waiting?'Lift the sheet, then show the next one.':'Hold all four corner squares in view.');
  scheduleScan(s);
 }catch(e){
  if(s!==scanning||s.token!==token)return;
  stopCamera(s);
  scanPage();
  scanStatus('Camera unavailable',e.name==='NotAllowedError'?'Allow camera access in browser settings or use Upload photo.':e.name==='NotFoundError'?'No camera is available. Use Upload photo.':e.message);
 }
}

function nextSheetVisible(s,result){
 if(!s.waiting)return true;
 if(result.error){
  s.sig='';
  s.clearFrames=result.sheetFound?0:s.clearFrames+1;
  if(s.clearFrames>=2){
   s.waiting=null;
   scanStatus('Scanning','Show the next sheet.');
  }
  return false;
 }
 s.clearFrames=0;
 // A different roster ID can identify the next sheet even during a quick swap.
 const nextCode=!result.idIssue&&result.studentCode;
 if(s.waiting.code&&nextCode&&nextCode!==s.waiting.code&&rosterById(nextCode))return true;
 s.sig='';
 return false;
}

async function readFrame(s,token){
 if(s!==scanning||s.token!==token||!s.active||s.busy||s.review)return;
 try{
  const video=$('#camera');
  if(video.readyState<2)return;
  const frame=capture(video),result=Sheets.read(frame.data,s.n,s.k,s.aid);
  if(!nextSheetVisible(s,result))return;
  if(result.error){
   s.sig='';
   scanStatus('Scanning',result.error);
   return;
  }
  const sig=JSON.stringify(result);
  if(sig===s.sig)await receive(s,result,frame.canvas);
  else{
   s.sig=sig;
   scanStatus('Sheet detected','Hold steady.');
  }
 }catch(e){
  if(s===scanning&&s.token===token){stopCamera(s);scanPage();scanStatus('Scan interrupted',e.message);}
 }finally{
  if(s.token===token)scheduleScan(s);
 }
}

async function photoScan(file){
 const s=scanning;
 if(!file||!s||s.busy||s.review||!answerKeyReady(tests(s.aid)))return;
 stopCamera(s);
 s.busy=true;
 const token=s.token,url=URL.createObjectURL(file);
 scanControls(s);
 scanStatus('Reading photo','Checking sheet markers and responses.');
 try{
  const img=new Image();
  img.src=url;
  await img.decode();
  if(s!==scanning||s.token!==token)return;
  const frame=capture(img),result=Sheets.read(frame.data,s.n,s.k,s.aid);
  if(result.error)throw Error(result.error);
  s.busy=false;
  await receive(s,result,frame.canvas);
 }catch(e){
  if(s===scanning&&s.token===token)scanStatus('Photo could not be graded',e.name==='EncodingError'?'Use a JPEG or PNG photo of the printed sheet.':e.message);
 }finally{
  s.busy=false;
  if(s===scanning)scanControls(s);
  URL.revokeObjectURL(url);
 }
}

async function receive(s,result,canvas){
 const matched=rosterById(result.studentCode);
 const conflict=Boolean(matched&&((s.studentCode&&s.studentCode!==matched.code)||(s.name.trim()&&!same(s.name,matched.name))));
 const identityIssue=result.idIssue?'The ID bubbles contain a faint, incomplete or multiple mark.':result.studentCode&&!matched?'Shaded ID '+result.studentCode+' is missing from the roster.':conflict?'The shaded ID belongs to '+matched.name+'. Confirm who took this test.':'';
 // Blank answers earn zero. Faint and multiple marks still need confirmation.
 const flags=result.flags.filter(flag=>flag.why!=='Blank');
 const code=identityIssue?'':(matched?.code||s.studentCode);
 if(!flags.length&&!identityIssue&&!code&&!s.name.trim()&&result.answers.every(answer=>answer===null)){
  scanStatus('No answers marked','Show a completed sheet or select the student to record a blank submission.');
  return;
 }
 if(s.active&&code&&s.last?.studentCode===code&&JSON.stringify(s.last.answers)===JSON.stringify(result.answers)){
  s.waiting={code:matched?.code||''};
  s.clearFrames=0;
  s.sig='';
  scanStatus('Scanning','Lift the sheet, then show the next one.');
  return;
 }
 s.review={...result,flags,id:uid(),resolved:{},identityIssue,identityReviewed:!identityIssue,code,cameraCode:matched?.code||''};
 scanControls(s);
 if(flags.length||identityIssue){
  s.photo=canvas.toDataURL('image/jpeg',.87);
  scanStatus('Review required',identityIssue||'Check uncertain marks before recording the score.');
  reviewUI();
 }else await saveScan();
}

function nextScan(s,code){
 s.review=null;
 s.photo='';
 s.sig='';
 s.clearFrames=0;
 s.waiting=s.active?{code}:null;
 s.name='';
 s.studentCode='';
 $('#scan-name').value='';
 $('#scan-student').value='';
 $('#scan-review').innerHTML='';
 scanControls(s);
 if(s.active){
  scanStatus('Scanning','Lift the sheet, then show the next one.');
  scheduleScan(s);
 }else scanStatus('Camera is off',s.last?'Start the camera or upload another photo.':'Use a flat sheet in even light.');
}

function discardScan(){
 const s=scanning;
 if(!s?.review||s.busy)return;
 nextScan(s,s.review.cameraCode);
}
function reviewUI(){
 const s=scanning,r=s.review,a=tests(s.aid);$('#scan-review').innerHTML=section('Review responses',`<div class="panel pad stack"><details><summary>View captured sheet</summary><a download="captured-sheet.jpg" href="${s.photo}"><img class="reviewphoto" src="${s.photo}" alt="Captured sheet"></a></details>${r.identityIssue?`<div class="stack"><p class="notice">${E(r.identityIssue)}</p>${select('confirm-student','Confirm student',rosterOptions(r.identityReviewed?r.code:''))}<label class="identity-option"><input type="checkbox" id="confirm-unlinked" ${r.identityReviewed&&!r.code?'checked':''}> Record using the typed name or an unlinked score</label></div>`:''}${r.flags.map(f=>`<div class="flag"><span><b>Question ${f.i+1}</b><small>${f.why}</small></span><div class="actions">${Array.from({length:a.k},(_,j)=>`<button class="bubble ${r.resolved[f.i]===j?'on':''}" data-cmd="review/${f.i}/${j}">${L[j]}</button>`).join('')}${btn('No credit','','review/'+f.i+'/blank',r.resolved[f.i]===null?'primary':'secondary')}</div></div>`).join('')}<div class="end">${btn('Discard capture','','discard-scan')}<button class="btn primary" data-cmd="save-scan" ${s.busy||!r.identityReviewed||r.flags.some(f=>!Object.hasOwn(r.resolved,f.i))?'disabled':''}>Save score</button></div></div>`);
}

async function saveScan(){
 const s=scanning,r=s?.review;
 if(!r||!r.identityReviewed||s.busy||r.flags.some(f=>!Object.hasOwn(r.resolved,f.i)))return;
 s.busy=true;
 const answers=r.answers.slice();
 for(const f of r.flags)answers[f.i]=r.resolved[f.i];
 let saved;
 try{
  await change(db=>{
   saved=db.records.find(v=>v.id===r.id);
   if(saved)return;
   const a=db.assessments.find(v=>v.id===s.aid);
   if(!answerKeyReady(a)||a.n!==s.n||a.k!==s.k||JSON.stringify(a.key)!==s.key){
    throw Error('The answer key changed. Reopen this assessment and scan again.');
   }
   const student=db.students?.find(v=>v.code===r.code);
   if(r.code&&!student)throw Error('This student could not be found.');
   const studentName=student?.name||s.name.trim();
   saved={id:r.id,studentCode:student?.code||'',aid:a.id,title:a.name,group:a.group||student?.section||'',school:a.school||'',
    subject:a.subject||'',grade:a.grade??'',named:!!studentName,
    student:studentName||'Student '+String(db.records.filter(v=>v.aid===a.id).length+1).padStart(3,'0'),
    at:Date.now(),answers,key:[...a.key],n:a.n,score:answers.reduce((score,v,i)=>score+(v===a.key[i]?1:0),0)};
   db.records.unshift(saved);
  });
 }catch(e){
  if(s===scanning){
   scanStatus('Score could not be saved',e.message);
   $('#scan-review').innerHTML=`<div class="panel pad actions">${btn('Retry save','check','save-scan')}${btn('Discard capture','','discard-scan')}</div>`;
  }
  return;
 }finally{
  s.busy=false;
 }
 if(s!==scanning)return;
 s.last=saved;
 showScanScore(saved);
 nextScan(s,r.cameraCode);
}
