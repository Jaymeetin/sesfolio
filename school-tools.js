const roster=()=>db.students||[];
const rosterById=id=>roster().find(s=>s.code===id);
function rosterOptions(selected='',label='Choose a student'){
 return '<option value="">'+E(label)+'</option>'+roster().slice().sort((a,b)=>a.name.localeCompare(b.name)).map(s=>`<option value="${E(s.code)}" ${s.code===selected?'selected':''}>${E(s.name)} · ${s.code}${s.section?' · '+E(s.section):''}</option>`).join('');
}
function studentPage(){
 main(head('Students','Add a learner to assign a permanent four-digit ID for the answer sheet.',btn('Add student','plus','student-add','primary'))+`<div class="panel">${roster().length?roster().slice().sort((a,b)=>a.name.localeCompare(b.name)).map(s=>`<div class="row"><span class="tileicon">${I('user')}</span><span class="grow"><b>${E(s.name)}</b><small>${E(s.section||'')}</small></span><b class="student-code">${E(s.code)}</b>${btn('Edit','edit','student-edit/'+s.code,'flat')}</div>`).join(''):empty('No students yet','Add students before scanning to match their shaded IDs automatically.')}</div><p class="hint school-help">Each ID has four digits. Give students all four digits so they can shade one digit in each row.</p>`);
}
function studentForm(code=''){
 const s=rosterById(code);
 modal(s?'Edit student':'Add student',`<form class="stack" data-form="student" data-code="${code}">
  ${input('student-full-name','Student name',s?.name||'','required maxlength="80"')}
  <div class="fields">${input('student-section','Class or section',s?.section??teacher().group,'maxlength="60"')}
  ${select('student-grade','Grade level',gradeOpts(s?.grade??teacher().grade))}
  ${select('student-sex','Sex on school record','<option value="">Choose for Excel forms</option>'+options(['Male','Female'],s?.sex))}
  ${input('student-birth','Birth date',s?.birth||'','type="date"')}
  ${input('student-lrn','DepEd LRN',s?.lrn||'','inputmode="numeric" pattern="[0-9]{12}" maxlength="12"')}</div>
  <p class="hint">The Excel forms use the sex, LRN and birth date from the learner’s school record.</p>
  ${s?`<span class="student-code">${E(s.code)}</span>`:''}${submit('Save student')}</form>`);
}
async function saveStudent(code){
 const name=get('student-full-name'),section=get('student-section');if(!name)throw Error('Enter the student’s name.');
 const lrn=get('student-lrn'),fields={name,section,grade:get('student-grade'),sex:get('student-sex'),birth:get('student-birth'),lrn};
 if(lrn&&!/^\d{12}$/.test(lrn))throw Error('Use the official 12-digit LRN.');
 let assigned=code;
 await change(data=>{
   data.students??=[];
   if(code){
     const student=data.students.find(s=>s.code===code);if(!student)throw Error('This student could not be found.');
     Object.assign(student,fields);
     data.records.filter(r=>r.studentCode===code).forEach(r=>{r.student=name;});
     data.gradeRecords.filter(r=>r.studentCode===code).forEach(r=>{r.student=name;r.rev=(r.rev||0)+1;});
     return;
   }
   const next=Math.max(0,...data.students.map(s=>Number(s.code)))+1;
   if(next>9999)throw Error('All four-digit IDs have been assigned.');
   assigned=String(next).padStart(4,'0');
   data.students.push({code:assigned,...fields});
 });
 $('#modal').close();if(page==='students')studentPage();toast(`Saved ${name} · ID ${assigned}`);
}
let printing=null;
function a4Design(copies,sheet){
 const [w,h]=copies===2?[297,210]:[210,297],cols=copies===1?1:2,rows=copies===4?2:1;
 const cellW=(w-14)/cols,cellH=(h-14)/rows;
 const ratio=760/SchoolForm.height;
 const width=Math.min(cellW-5,(cellH-5)*ratio),height=width/ratio;
 const positions=Array.from({length:copies},(_,i)=>{
  const x=7+(i%cols)*cellW+(cellW-width)/2,y=7+Math.floor(i/cols)*cellH+(cellH-height)/2;
  return {x,y,scale:width/760};
 });
 const artwork=sheet.slice(sheet.indexOf('>')+1,sheet.lastIndexOf('</svg>'));
 const panels=positions.map(({x,y,scale})=>`<g transform="translate(${x} ${y}) scale(${scale})">${artwork}</g>`).join('');
 const guides=(cols>1?`<path d="M${w/2} 7V${h-7}"/>`:'')+(rows>1?`<path d="M7 ${h/2}H${w-7}"/>`:'');
 const svg=`<svg xmlns="http://www.w3.org/2000/svg" width="${w}mm" height="${h}mm" viewBox="0 0 ${w} ${h}" role="img" aria-label="A4 Navy Blocks answer sheet preview"><rect width="${w}" height="${h}" fill="white"/><g stroke="#83949e" stroke-width=".24" stroke-dasharray="1.5 1" fill="none">${guides}</g>${panels}</svg>`;
 return {w,h,svg,positions};
}
function printOptions(a){
 if(!a)return;
 printing=a;
 modal('Print answer sheets',`<div class="stack" id="paper-options"><div class="fields">${select('sheet-style','Sheet design',options(SheetDesigns.map(v=>v[0]),db.sheetStyle||'pad-classic',v=>SheetDesigns.find(d=>d[0]===v)[1]))}${select('paper-copies','Copies per A4 page',options([1,2,4],1,v=>v===1?'1 copy · portrait':v===2?'2 copies · landscape':'4 copies · portrait'))}<label class="field"><span>School logo</span><input id="school-logo" type="file" accept="image/png,image/jpeg,image/webp"><small class="hint" id="logo-status">${db.schoolLogo?'Custom logo saved':'Sinundolan school crest included'}</small></label></div><div id="a4-preview"></div><p class="hint" id="paper-tip"></p><div class="end">${btn('Print','print','paper-print')}${btn('Download PDF','down','paper-pdf','primary')}</div></div>`);
 updatePaper();
}
function currentA4(logo=db.schoolLogo||SchoolCrest){return a4Design(Number(get('paper-copies'))||1,SchoolForm.render(printing,logo));}
function updatePaper(){
 $('#a4-preview').innerHTML=currentA4().svg;
 const copies=Number(get('paper-copies'))||1;
 $('#paper-tip').textContent=copies===1?'Print at Actual size (100%). Keep all four corner squares.':`${copies===4&&printing.n===100?'The 100-point bubbles are compact in this layout. ':''}Print at Actual size (100%), then cut on the dotted lines and scan one sheet at a time.`;
}
async function importLogo(file){
 if(!file)return;
 const objectURL=URL.createObjectURL(file);
 try{
  const img=new Image();img.src=objectURL;await img.decode();
  const ratio=Math.min(1,400/Math.max(img.naturalWidth,img.naturalHeight)),c=document.createElement('canvas');
  c.width=Math.max(1,Math.round(img.naturalWidth*ratio));c.height=Math.max(1,Math.round(img.naturalHeight*ratio));c.getContext('2d').drawImage(img,0,0,c.width,c.height);
  const logo=c.toDataURL('image/png');
  await change(d=>{d.schoolLogo=logo;});
  if($('#logo-status')){$('#logo-status').textContent='School logo saved';updatePaper();}
 }finally{URL.revokeObjectURL(objectURL);}
}
function pdfFile(jpeg,pixels,width,height){
 const enc=new TextEncoder(),parts=[],offsets=[0];let length=0;
 const add=v=>{const b=typeof v==='string'?enc.encode(v):v;parts.push(b);length+=b.length;};
 const object=(n,body,stream)=>{offsets.push(length);add(`${n} 0 obj\n${body}`);if(stream){add('\nstream\n');add(stream);add('\nendstream');}add('\nendobj\n');};
 add('%PDF-1.4\n');
 object(1,'<< /Type /Catalog /Pages 2 0 R >>');
 object(2,'<< /Type /Pages /Kids [3 0 R] /Count 1 >>');
 object(3,`<< /Type /Page /Parent 2 0 R /MediaBox [0 0 ${width} ${height}] /Resources << /XObject << /Sheet 4 0 R >> >> /Contents 5 0 R >>`);
 object(4,`<< /Type /XObject /Subtype /Image /Width ${pixels.w} /Height ${pixels.h} /ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /DCTDecode /Length ${jpeg.length} >>`,jpeg);
 const content=enc.encode(`q\n${width} 0 0 ${height} 0 0 cm\n/Sheet Do\nQ\n`);
 object(5,`<< /Length ${content.length} >>`,content);
 const xref=length;add(`xref\n0 6\n0000000000 65535 f \n${offsets.slice(1).map(n=>String(n).padStart(10,'0')+' 00000 n \n').join('')}trailer\n<< /Size 6 /Root 1 0 R >>\nstartxref\n${xref}\n%%EOF\n`);
 return new Blob(parts,{type:'application/pdf'});
}
async function decodeImage(src){
 const img=new Image();
 img.src=src;
 await img.decode();
 return img;
}
async function downloadPDF(){
 const {svg,w,h,positions}=currentA4(null),copies=Number(get('paper-copies')),test=printing;
 const logo=db.schoolLogo||SchoolCrest;
 const source=URL.createObjectURL(new Blob([svg],{type:'image/svg+xml;charset=utf-8'}));
 try{
  const [img,crest]=await Promise.all([decodeImage(source),decodeImage(logo)]);
  const canvas=document.createElement('canvas'),px={w:Math.round(w*300/25.4),h:Math.round(h*300/25.4)};
  canvas.width=px.w;canvas.height=px.h;
  const ctx=canvas.getContext('2d',{alpha:false});
  ctx.drawImage(img,0,0,px.w,px.h);
  // Draw each crest directly so PDF export doesn't rely on SVG image loading.
  const box=SchoolForm.crestBox;
  const fit=Math.min(box.width/crest.naturalWidth,box.height/crest.naturalHeight);
  const crestW=crest.naturalWidth*fit,crestH=crest.naturalHeight*fit;
  for(const {x,y,scale} of positions){
   const left=x+(box.x+(box.width-crestW)/2)*scale;
   const top=y+(box.y+(box.height-crestH)/2)*scale;
   ctx.drawImage(crest,left*px.w/w,top*px.h/h,crestW*scale*px.w/w,crestH*scale*px.h/h);
  }
  const jpeg=await new Promise((resolve,reject)=>canvas.toBlob(b=>b?resolve(b):reject(Error('Could not create the PDF.')),'image/jpeg',.96));
  const pdf=pdfFile(new Uint8Array(await jpeg.arrayBuffer()),px,(w*72/25.4).toFixed(3),(h*72/25.4).toFixed(3));
  const url=URL.createObjectURL(pdf),a=document.createElement('a');a.href=url;a.download=`${test.name.replace(/[^\p{L}\p{N}]+/gu,'-').slice(0,45)||'SESfolio'}-A4-${copies}up.pdf`;a.click();setTimeout(()=>URL.revokeObjectURL(url),30000);
 }finally{URL.revokeObjectURL(source);}
}
async function printPaper(){
 const logo=db.schoolLogo||SchoolCrest;
 const {svg,w,h}=currentA4(logo),output=$('#printout');
 await decodeImage(logo);
 output.innerHTML=`<style>@page{size:A4 ${w>h?'landscape':'portrait'};margin:0}@media print{#printout{width:${w}mm;height:${h}mm}#printout svg{max-height:none;width:${w}mm;height:${h}mm}}</style>${svg}`;
 const dialog=$('#modal');dialog.close();
 window.print();
}
function statistics(a,rows){
 const seen=new Set(),results=rows.slice().sort((a,b)=>b.at-a.at).filter(r=>{if(!r.studentCode)return true;if(seen.has(r.studentCode))return false;seen.add(r.studentCode);return true;});
 if(!results.length)return null;
 const scores=results.map(r=>100*r.score/r.n).sort((a,b)=>a-b),n=scores.length;
 const groups=[['0–49%',x=>x<50],['50–59%',x=>x>=50&&x<60],['60–69%',x=>x>=60&&x<70],['70–79%',x=>x>=70&&x<80],['80–89%',x=>x>=80&&x<90],['90–100%',x=>x>=90]];
 const items=Array.from({length:a.n},(_,i)=>({i:i+1,correct:results.filter(r=>r.answers?.[i]===(r.key||a.key)[i]).length}));
 return {n,mean:scores.reduce((s,p)=>s+p,0)/n,median:(scores[Math.floor((n-1)/2)]+scores[Math.ceil((n-1)/2)])/2,low:scores[0],high:scores.at(-1),groups:groups.map(([label,pred])=>[label,scores.filter(pred).length]),items};
}
function statisticsPage(id=''){
 const a=tests(id)||db.assessments.find(x=>scans(x.id).length)||db.assessments[0];
 const v=a?statistics(a,scans(a.id)):null;
 const picker=a?`<div class="filter">${select('stat-assessment','Assessment',options(db.assessments.map(a=>a.id),a.id,id=>tests(id).name))}</div>`:'';
 const percent=x=>`${x.toFixed(1)}%`;
 const charts=v?`<div class="snapshot stat-numbers">${[['Scored sheets',v.n],['Mean',percent(v.mean)],['Median',percent(v.median)],['Range',`${percent(v.low)} – ${percent(v.high)}`]].map(([title,value])=>`<div class="panel pad"><small>${title}</small><strong>${value}</strong></div>`).join('')}</div><div class="school-chart columns"><div class="panel pad stack"><h2>Score distribution</h2>${v.groups.map(([label,n])=>chartBar(label,n,v.n)).join('')}</div><div class="panel pad stack"><h2>Question accuracy</h2><p class="hint">Correct responses per question, lowest accuracy first.</p><div class="items-chart stack">${v.items.sort((a,b)=>a.correct-b.correct||a.i-b.i).map(r=>chartBar(`Q${r.i}`,r.correct,v.n,percent(100*r.correct/v.n))).join('')}</div></div></div><p class="hint school-help">Uses the latest result per linked student ID for this assessment. Unlinked sheets count individually.</p>`:`<div class="panel">${empty('No scored sheets','Scan completed answer sheets for this assessment to see class statistics.')}</div>`;
 main(head('Assessment statistics','Review class results and find questions that need more practice.')+picker+charts);
}
function chartBar(label,n,total,value=String(n)){
 return `<div class="graph-line"><b>${label}</b><span><i style="width:${100*n/total}%"></i></span><strong>${value}</strong></div>`;
}
async function schoolAction(action,x){
 switch(action){
  case 'student-add':studentForm();return true;
  case 'student-edit':studentForm(x);return true;
  case 'paper-print':await printPaper();return true;
  case 'paper-pdf':await downloadPDF();return true;
  default:return false;
 }
}
function schoolChange(el){
 switch(el.id){
  case 'paper-copies':updatePaper();return true;
  case 'sheet-style':change(d=>{d.sheetStyle=el.value;}).then(updatePaper);return true;
  case 'school-logo':importLogo(el.files?.[0]).catch(()=>showError(Error('Choose a PNG, JPEG or WebP image of the school logo.')));return true;
  case 'stat-assessment':go('statistics/'+el.value);return true;
  case 'confirm-student':
  case 'confirm-unlinked': {
   const r=scanning?.review;if(!r)return true;
   r.code=el.id==='confirm-student'?el.value:'';
   r.identityReviewed=Boolean(r.code||(el.id==='confirm-unlinked'&&el.checked));
   reviewUI();return true;
  }
  case 'scan-student':if(scanning){scanning.studentCode=el.value;scanning.name=rosterById(el.value)?.name||'';$('#scan-name').value=scanning.name;$('#scan-name').disabled=Boolean(el.value);}return true;
  default:return false;
 }
}
async function schoolSubmit(form){if(form.dataset.form!=='student')return false;await saveStudent(form.dataset.code);return true;}
