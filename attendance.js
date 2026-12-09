const Attendance=(()=>{
 const localDate=()=>{
  const now=new Date(),local=new Date(now.getTime()-now.getTimezoneOffset()*60000);
  return local.toISOString().slice(0,10);
 };
 function activeClass(){
  const profile=teacher();
  return {grade:profile.grade,section:profile.group,year:Number(profile.year)};
 }
 const classKey=c=>JSON.stringify([String(c.grade),norm(c.section),Number(c.year)]);
 const dateInYear=(value,year)=>/^[0-9]{4}-[0-9]{2}-[0-9]{2}$/.test(value)&&value>=year+'-06-01'&&value<=(year+1)+'-04-30';
 function learners(c,data=db){
  return (data.students||[]).filter(s=>(s.grade===''||s.grade===undefined||String(s.grade)===String(c.grade))&&same(s.section,c.section))
    .slice().sort((a,b)=>a.name.localeCompare(b.name));
 }
 const monthNames=['Jun','Jul','Aug','Sep','Oct','Nov','Dec','Jan','Feb','Mar','Apr'];
 function totals(list,c,split=false,cutoff='',data=db,requireSplit=true){
  const rows=Object.entries(data.attendance?.[classKey(c)]||{}).filter(([date])=>dateInYear(date,c.year));
  if(split&&requireSplit&&rows.some(([date])=>date.slice(5,7)==='09')&&!cutoff){
   throw Error('Set the last September date of Term 1 to fill the two September columns in this form.');
  }
  const names=split?['Jun','Jul','Aug','Sep (Term 1)','Sep (Term 2)',...monthNames.slice(4)]:monthNames;
  const groups=names.map(label=>({label,classes:0,counts:{}}));
  for(const [date,marks] of rows){
   const month=Number(date.slice(5,7)),index=month>=6?month-6:month+6;
   const group=groups[index+(split&&(index>3||(index===3&&date>cutoff))?1:0)];
   if(!group)continue;
   group.classes++;
   for(const {code} of list){
    const a=group.counts[code]??={present:0,absent:0,unmarked:0};
    if(marks[code]==='P')a.present++;else if(marks[code]==='A')a.absent++;else a.unmarked++;
   }
  }
  return groups;
 }
 async function save(date,grades,fields){
  await change(data=>{
   data.attendance??={};
   const entries=data.attendance[classKey(grades)]??={};
   const pair=Object.entries(fields).filter(([,status])=>status==='P'||status==='A');
   if(pair.length)entries[date]=Object.fromEntries(pair);
   else delete entries[date];
  });
 }
 return {localDate,activeClass,classKey,dateInYear,learners,totals,save};
})();

let attendanceDate='';
function attendancePage(){
 const c=Attendance.activeClass();
 if(c.grade===''||!c.section){main(head('Attendance','Mark who is present each class day. Totals flow into your school forms.')+`<div class="panel"><div class="empty">${I('cal')}<strong>Set up your class first</strong><p>Choose your grade level, section and school year so attendance is saved to the right class.</p><div class="end center">${routeLink('Set up my class','classroom','school','btn primary')}</div></div></div>`);return;}
 const list=Attendance.learners(c),today=Attendance.localDate();
 if(!attendanceDate)attendanceDate=Attendance.dateInYear(today,c.year)?today:c.year+'-06-01';
 const marks=db.attendance?.[Attendance.classKey(c)]?.[attendanceDate]||{};
 const rendered=list.map((s,i)=>{const v=marks[s.code]||'';return `<div class="row attendance-row" data-mark="${v}"><span class="attnum">${i+1}</span><span class="grow"><b>${E(s.name)}</b><small>ID ${E(s.code)}</small></span><input type="hidden" data-attendance-code="${E(s.code)}" value="${E(v)}"><span class="pa" role="group" aria-label="Attendance for ${E(s.name)}"><button type="button" class="pbtn" data-cmd="mark/${i}/P" aria-pressed="${v==='P'}">${I('check')}<span>Present</span></button><button type="button" class="abtn" data-cmd="mark/${i}/A" aria-pressed="${v==='A'}">${I('close')}<span>Absent</span></button></span></div>`;}).join('');
 const content=list.length?`<form class="panel pad stack" data-form="attendance"><div class="fields">${input('attendance-date','Class date',attendanceDate,`type="date" min="${c.year}-06-01" max="${c.year+1}-04-30" required`)}<div class="actions attbar">${btn('Mark all present','check','attendance-present','secondary')}</div></div><p class="atttally" id="att-tally" aria-live="polite"></p><p class="hint">Tap a learner's button again to clear it.</p><div class="attendance-list">${rendered}</div>${submit('Save attendance')}</form>`: `<div class="panel">${empty('Add learners first','Create student records with the same grade and section as your classroom.')}</div>`;
 const months=Attendance.totals(list,c);
 const monthCards=months.filter(m=>m.classes).map(m=>{
  const incomplete=list.filter(s=>m.counts[s.code]?.unmarked).length;
  return `<div class="panel pad attendance-month"><b>${m.label}</b><span>${m.classes} class day${m.classes===1?'':'s'}</span><small>${incomplete?incomplete+' learners with unmarked days':'Attendance complete'}</small></div>`;
 }).join('');
 main(head('Attendance',`${Grades.level(c.grade)} · ${c.section} · SY ${yearLabel(c.year)}`,routeLink('School forms','forms','file','btn secondary'))+content+
  (monthCards?section('Recorded class days',`<div class="attendance-months">${monthCards}</div>`):''));attendanceTally();
}
async function submitAttendance(form){
 const c=Attendance.activeClass(),date=get('attendance-date');
 if(!Attendance.dateInYear(date,c.year))throw Error('Choose a date in the current school year.');
 const fields=Object.fromEntries([...form.querySelectorAll('[data-attendance-code]')].map(n=>[n.dataset.attendanceCode,n.value]));
 await Attendance.save(date,c,fields);
 attendancePage();toast('Attendance saved.');
}

function attendanceTally(){
 const el=document.getElementById('att-tally');if(!el)return;
 const v=[...document.querySelectorAll('[data-attendance-code]')].map(n=>n.value),p=v.filter(x=>x==='P').length,a=v.filter(x=>x==='A').length,u=v.length-p-a;
 el.innerHTML=`<span class="tp">${p} present</span><span class="ta">${a} absent</span><span class="tu">${u} not marked</span>`;
}
function markAttendance(i,value,toggle=true){
 const row=document.querySelectorAll('.attendance-row')[i];if(!row)return;
 const field=row.querySelector('[data-attendance-code]'),next=toggle&&field.value===value?'':value;
 field.value=next;row.dataset.mark=next;
 row.querySelector('.pbtn').setAttribute('aria-pressed',String(next==='P'));row.querySelector('.abtn').setAttribute('aria-pressed',String(next==='A'));
 attendanceTally();
}
