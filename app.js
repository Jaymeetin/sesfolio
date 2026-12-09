'use strict';
const $=sel=>document.querySelector(sel),E=Sheets.escape,L=Sheets.letters;
const paths={home:'<rect x="3" y="3" width="7" height="7" rx="1.5"/><rect x="14" y="3" width="7" height="7" rx="1.5"/><rect x="3" y="14" width="7" height="7" rx="1.5"/><rect x="14" y="14" width="7" height="7" rx="1.5"/>',file:'<path d="M6 3h8l4 4v14H6zM14 3v5h4M9 12h6m-6 4h4"/>',scan:'<path d="M8 3H4a1 1 0 0 0-1 1v4m13-5h4a1 1 0 0 1 1 1v4M3 16v4a1 1 0 0 0 1 1h4m13-5v4a1 1 0 0 1-1 1h-4M5 12h14"/>',book:'<path d="M3 4h7a3 3 0 0 1 2 1.3A3 3 0 0 1 14 4h7v15h-7a3 3 0 0 0-2 1.3A3 3 0 0 0 10 19H3zM12 5v15"/>',layers:'<path d="m12 3 9 5-9 5-9-5 9-5Zm-9 9 9 5 9-5m-18 4 9 5 9-5"/>',check:'<path d="m4 12 5 5L20 6"/>',user:'<circle cx="12" cy="8" r="3.4"/><path d="M5 20v-2a7 7 0 0 1 14 0v2"/>',plus:'<path d="M12 5v14M5 12h14"/>',cam:'<path d="M3 8h5l2-3h4l2 3h5v12H3z"/><circle cx="12" cy="13.5" r="3.5"/>',right:'<path d="m9 5 7 7-7 7"/>',back:'<path d="m15 5-7 7 7 7"/>',menu:'<path d="M3 6h18M3 12h18M3 18h18"/>',close:'<path d="m6 6 12 12M18 6 6 18"/>',print:'<path d="M7 8V3h10v5M7 16H4V9h16v7h-3M7 13h10v8H7z"/>',down:'<path d="M12 3v12m-5-5 5 5 5-5M4 16v4h16v-4"/>',up:'<path d="M12 16V4m-5 5 5-5 5 5M4 16v4h16v-4"/>',edit:'<path d="m4 16 12-12 4 4L8 20l-5 1z"/>',calc:'<rect x="5" y="2.5" width="14" height="19" rx="2"/><path d="M8 7h8m-8 4h1m3 0h1m3 0h.1M8 15h1m3 0h1m3 0h.1"/>',help:'<circle cx="12" cy="12" r="9"/><path d="M9 9a3 3 0 1 1 5 2c-1.5 1.2-2 1.5-2 3m0 3h.01"/>',phone:'<rect x="6" y="2" width="12" height="20" rx="2.5"/><path d="M10 5h4m-3 14h2"/>',chart:'<path d="M4 20h17M7 16v-4m5 4V6m5 10V9"/>',clock:'<circle cx="12" cy="12" r="9"/><path d="M12 6v6l4 2"/>',school:'<path d="m2 9 10-6 10 6-10 6-10-6Zm4 3v5c4 3 8 3 12 0v-5m3-2v6"/>',stop:'<rect x="5" y="5" width="14" height="14" rx="2"/>',users:'<circle cx="9" cy="8" r="3.2"/><path d="M3 20v-1.5a6 6 0 0 1 12 0V20M16 5.2a3 3 0 0 1 0 5.6M18 14.4a5.5 5.5 0 0 1 3 4.9V20"/>',cal:'<rect x="3" y="5" width="18" height="16" rx="2"/><path d="M3 10h18M8 3v4m8-4v4m-8.5 7.5 2.5 2.5 5-5"/>',spark:'<path d="M12 3v3m0 12v3M3 12h3m12 0h3M5.6 5.6l2.1 2.1m8.6 8.6 2.1 2.1M5.6 18.4l2.1-2.1m8.6-8.6 2.1-2.1"/>'};
const I=k=>`<svg viewBox="0 0 24 24" class="icon" aria-hidden="true">${paths[k]||''}</svg>`;
const btn=(label,icon,action,cls='secondary')=>`<button type="button" class="btn ${cls}" data-cmd="${E(action)}">${icon?I(icon):''}${E(label)}</button>`;
const routeLink=(label,to,icon='',cls='link')=>`<a class="${cls}" href="#${E(to)}">${icon?I(icon):''}${E(label)}</a>`;
const head=(t,subtitle='',action='')=>`<div class="pagehead"><div><h1>${E(t)}</h1>${subtitle?`<p>${E(subtitle)}</p>`:''}</div>${action}</div>`;
const section=(t,body,extra='')=>`<section class="block"><div class="sectionhead"><h2>${E(t)}</h2>${extra}</div>${body}</section>`;
const empty=(t,text)=>`<div class="empty">${I('book')}<strong>${E(t)}</strong><p>${E(text)}</p></div>`;
const options=(values,v,f=x=>x)=>values.map(x=>`<option value="${E(x)}" ${String(x)===String(v)?'selected':''}>${E(f(x))}</option>`).join('');
const input=(id,label,value='',attrs='')=>`<label class="field"><span>${E(label)}</span><input id="${id}" value="${E(value)}" ${attrs}></label>`;
const select=(id,label,opts,attrs='')=>`<label class="field"><span>${E(label)}</span><select id="${id}" ${attrs}>${opts}</select></label>`;
const get=id=>document.getElementById(id)?.value?.trim()??'';
const submit=t=>`<div class="end"><button class="btn primary" type="submit">${I('check')}${E(t)}</button></div>`;
const yearLabel=y=>`${y}–${Number(y)+1}`,levels=Array.from({length:13},(_,i)=>i),gradeOpts=g=>'<option value="">Choose grade level</option>'+options(levels,g,Grades.level);
const uid=()=>crypto.randomUUID(), clone=v=>JSON.parse(JSON.stringify(v)), norm=s=>String(s??'').trim().replace(/\s+/g,' ').toLocaleLowerCase(),same=(a,b)=>norm(a)===norm(b);
const date=t=>new Date(t).toLocaleDateString(undefined,{month:'short',day:'numeric',year:'numeric'});
const STORE='markfolio.workspace.v1',policyURL='https://www.deped.gov.ph/2026/06/04/june-4-2026-do-015-s-2026-revised-guidelines-on-classroom-assessment-grading-system-and-awards-and-recognition-for-the-k-to-12-basic-education-program/';
const fresh=()=>({assessments:[{id:'practice',name:'Practice quiz',group:'',n:10,k:4,key:[0,1,2,3,0,2,1,3,2,0],sample:true,created:0}],records:[],gradeRecords:[]});
function loadDB(){const raw=localStorage.getItem(STORE),s=raw?JSON.parse(raw):fresh();if(!Array.isArray(s.assessments)||!Array.isArray(s.records))throw Error('Saved data is unavailable.');s.gradeRecords??=[];return s;}
let db,storageError=false;try{db=loadDB();}catch{db=fresh();storageError=true;}
let page='',arg='',draft=null,scanning=null,workGrade=null,termIdx=0,pendingScan='',installEvent=null,timer=0,submitting=false;
const teacher=()=>({school:SchoolForm.schoolName,group:'',grade:'',year:2026,track:'strengthened',...db.teacher});
const tests=id=>db.assessments.find(a=>a.id===id),scans=id=>db.records.filter(r=>r.aid===id),named=r=>r.named===true||(r.named===undefined&&!/^Student \d+$/.test(r.student));
function offerings(g,y,track){const list=Grades.catalog(g,y,track);for(const c of db.gradeRecords)if(String(c.grade)===String(g)&&+c.year===+y&&c.track===track&&!list.some(v=>same(v.name,c.subject)))list.push({name:c.subject,group:c.group});return list;}
function subjects(g,y,track,v,more=false){return '<option value="">Choose subject</option>'+options(offerings(g,y,track).map(s=>s.name),v)+(more&&Number(g)>=11?'<option value="__custom">Other school offering…</option>':'');}
async function change(fn){
 if(storageError)throw Error('Allow browser storage to save your work.');
 const write=()=>{const data=loadDB();fn(data);localStorage.setItem(STORE,JSON.stringify(data));db=data;};
 if(navigator.locks)await navigator.locks.request(STORE,write);else write();
}
function toast(msg){const t=$('#toast');t.textContent=msg;t.classList.add('on');clearTimeout(timer);timer=setTimeout(()=>t.classList.remove('on'),3500);}
function modal(title,body){const el=$('#modal');if(el.open)el.close();el.innerHTML=`<header><h2>${E(title)}</h2><button class="iconbtn" data-cmd="close" aria-label="Close">${I('close')}</button></header><div class="modalbody">${body}</div>`;el.showModal();}
function main(html){$('#main').innerHTML=(storageError?'<p class="notice">This browser could not open the saved workspace. Enable site storage to record grades.</p>':'')+html;}
function go(to){if(location.hash==='#'+to)render();else location.hash='#'+to;}
const navs=[['overview','Home','home'],['assessments','Assessments','file'],['scanner','Sheet scanner','scan'],['gradebook','Score history','book'],['grades','Grade calculator','calc'],['library','Answer sheets','layers'],['classroom','My classroom','school'],['students','Students','user'],['attendance','Attendance','check'],['forms','School forms','file'],['statistics','Statistics','chart']];
const navGroups=[['Daily',['overview','attendance','students']],['Tests & scanning',['assessments','scanner','library','gradebook','statistics']],['Grades & reports',['grades','forms']],['Setup',['classroom']]];
function nav(){
 const sel=['assessment','new','edit'].includes(page)?'assessments':page, p=teacher(),byId=id=>navs.find(v=>v[0]===id),item=([id,name,ic])=>`<a class="navlink ${sel===id?'active':''}" href="#${id}" ${sel===id?'aria-current="page"':''}>${I(ic)}<span>${name}</span></a>`;
 const group=navGroups.find(g=>g[1].includes(sel))?.[0]||'Daily',cls=p.grade===''?'':[Grades.level(p.grade),p.group].filter(Boolean).join(' · ');
 $('#sidebar').innerHTML=`<a class="brand" href="#overview"><img src="icon.svg" alt=""><span class="brandtext">SES<span>folio</span></span></a><nav aria-label="Workspace">${navGroups.map(([label,ids])=>`<small class="navlabel">${E(label)}</small>${ids.map(id=>item(byId(id))).join('')}`).join('')}</nav><div class="sidefoot"><button class="navlink" data-cmd="install">${I('phone')}<span>Install on phone</span></button><button class="navlink" data-cmd="guide">${I('help')}<span>Scanning guide</span></button><a class="profile" href="#classroom"><span class="avatar">${I('user')}</span><span><b>${E(cls||'Set up your class')}</b><small>${E(p.school||'Personal workspace')}</small></span></a></div>`;
 $('#bar').innerHTML=`<div class="crumb"><button class="iconbtn mobile" data-cmd="menu" aria-label="Open menu">${I('menu')}</button><span class="desktop crumbgroup">${E(group)}</span><i class="desktop">/</i><b>${E(byId(sel)?.[1]||'Home')}</b></div><span class="device" title="Your records stay in this browser on this device"><i></i>Saved on this device</span>`;
 $('#bottom').innerHTML=[['overview','Home','home'],['attendance','Attendance','check'],['scanner','Scan','scan'],['grades','Grades','calc']].map(([id,t,ic])=>`<a href="#${id}" class="${id==='scanner'?'middle ':''}${sel===id?'chosen':''}"><span>${I(ic)}</span>${t}</a>`).join('')+`<button data-cmd="menu"><span>${I('menu')}</span>More</button>`;
 document.title=`${byId(sel)?.[1]||'Home'} · SESfolio`;
}
function menu(open){document.body.classList.toggle('menu-open',open);$('#scrim').hidden=!open;}
function paperArt(){
 const rows=Array.from({length:22},(_,r)=>`<div class="art-row"><small>${r+1}</small>${Array.from({length:4},(_,j)=>`<i class="${(r*7+Math.floor(r/2))%4===j?'marked':''}"></i>`).join('')}</div>`).join('');
 return `<div class="art" aria-hidden="true"><div class="art-stage"><div class="paperback"></div><div class="art-paper"><b>SESfolio</b><div class="tinytitle">Answer sheet</div><div class="art-key">A　B　C　D</div><div class="art-grid">${rows}</div></div><div class="corners"><i></i><i></i><i></i><i></i><div class="beam"></div></div><span class="art-ok">${I('check')}</span></div></div>`;
}
function weekly(){
 const days=[];for(let i=6;i>=0;i--){const d=new Date();d.setHours(0,0,0,0);d.setDate(d.getDate()-i);const end=new Date(d);end.setDate(end.getDate()+1);days.push({label:d.toLocaleDateString(undefined,{weekday:'short'}),n:db.records.filter(r=>r.at>=d&&r.at<end).length});}
 const peak=Math.max(1,...days.map(v=>v.n));return `<div class="activity panel"><div class="sectionhead"><h3>Scanning activity</h3><span class="chip">Last 7 days</span></div><div class="bars">${days.map((v,i)=>`<div class="day" title="${v.label}: ${v.n} scans"><b>${v.n}</b><div><i style="height:${v.n/peak*100}%" class="${i===6?'today':''}"></i></div><small>${v.label}</small></div>`).join('')}</div></div>`;
}
function miniature(n){
 const theme=Sheets.sizes.indexOf(n)%6;
 const dots=Array.from({length:n>20?20:10},(_,r)=>'<div>'+Array.from({length:4},(_,x)=>`<i class="${(x+r)%5===0?'filled':''}"></i>`).join('')+'</div>').join('');
 return `<div class="thumb theme${theme}" aria-hidden="true"><div class="minipaper"><b></b><div class="minigrid ${n>20?'two':''}">${dots}</div></div></div>`;
}
const template=n=>`<a class="template" href="#new/${n}">${miniature(n)}<span>${n} points ${I('right')}</span></a>`;
function listTests(arr){return `<div class="panel">${arr.map(a=>`<a class="row" href="#assessment/${a.id}"><span class="tileicon">${I('file')}</span><span class="grow"><b>${E(a.name)}</b><small>${E(a.sample?'Example assessment':a.subject||a.group||date(a.created))}</small></span><span class="secondarymeta">${a.n} points · A–${L[a.k-1]}</span><span class="rowright">${scans(a.id).length} scanned</span>${I('right')}</a>`).join('')}</div>`;}
function todayAttendance(){
 const c=Attendance.activeClass();if(c.grade===''||!c.section)return {ready:false};
 const list=Attendance.learners(c),marks=db.attendance?.[Attendance.classKey(c)]?.[Attendance.localDate()]||{};
 const present=list.filter(s=>marks[s.code]==='P').length,absent=list.filter(s=>marks[s.code]==='A').length;
 return {ready:true,total:list.length,present,absent,unmarked:list.length-present-absent};
}
function setupSteps(){
 const p=teacher();
 return [
  {done:p.grade!==''&&!!p.group,t:'Set up your class',d:'Choose your grade level and section.',to:'classroom'},
  {done:(db.students||[]).length>0,t:'Add your learners',d:'Type in your class list once.',to:'students'},
  {done:db.assessments.some(a=>!a.sample),t:'Make your first test',d:'Set the answer key and print sheets.',to:'new/10'},
  {done:db.records.length>0,t:'Check papers with your phone',d:'Point the camera at a shaded sheet.',to:'scanner'}];
}
function overview(){
 const p=teacher(),now=new Date(),hour=now.getHours(),greet=hour<12?'Good morning':hour<18?'Good afternoon':'Good evening';
 const cls=p.grade===''?'':[Grades.level(p.grade),p.group].filter(Boolean).join(' · ');
 const steps=setupSteps(),doneN=steps.filter(v=>v.done).length;
 const checklist=doneN<steps.length?`<section class="setup panel"><div class="setuphead"><div><h2>Get your class ready</h2><p>${doneN} of ${steps.length} steps done. Each one takes only a minute.</p></div><div class="meter" role="img" aria-label="${doneN} of ${steps.length} done"><i style="width:${doneN/steps.length*100}%"></i></div></div><ol class="steps">${steps.map((v,i)=>`<li class="${v.done?'done':''}"><a href="#${v.to}"><span class="stepnum">${v.done?I('check'):i+1}</span><span class="grow"><b>${E(v.t)}</b><small>${E(v.done?'Done':v.d)}</small></span>${v.done?'':I('right')}</a></li>`).join('')}</ol></section>`:'';
 const acts=[['attendance','cal','Take attendance','Mark who is present today','a1'],['new/10','plus','Make a test','Answer key and printable sheet','a2'],['scanner','cam','Check papers','Score sheets with the camera','a3'],['grades','calc','Compute grades','Term and final grades','a4'],['forms','file','School forms','SF9 and E-Class Record','a5'],['library','print','Print answer sheets','Blank 10 to 100 items','a6']];
 const t=todayAttendance();
 const att=!t.ready?`<div class="todaycard panel"><span class="tileicon">${I('cal')}</span><div class="grow"><b>Attendance today</b><small>Set up your class to start taking attendance.</small></div>${routeLink('Set up class','classroom','','btn secondary smallbtn')}</div>`:!t.total?`<div class="todaycard panel"><span class="tileicon">${I('cal')}</span><div class="grow"><b>Attendance today</b><small>Add learners to ${E(cls)} first.</small></div>${routeLink('Add learners','students','','btn secondary smallbtn')}</div>`:`<div class="todaycard panel"><span class="tileicon">${I('cal')}</span><div class="grow"><b>Attendance today</b><small>${t.unmarked===t.total?'Not taken yet':`${t.present} present · ${t.absent} absent${t.unmarked?` · ${t.unmarked} unmarked`:''}`}</small></div>${routeLink(t.unmarked===t.total?'Take attendance':'Open','attendance','','btn '+(t.unmarked===t.total?'primary':'secondary')+' smallbtn')}</div>`;
 main(`<div class="welcome"><div class="welcome-title"><div><small>${E(now.toLocaleDateString(undefined,{weekday:'long',month:'long',day:'numeric'}))} · SY ${E(yearLabel(p.year))}</small><h1>${greet}, Teacher!</h1></div></div>${routeLink(cls||'Set up your class','classroom','school','chipbtn')}</div>`+checklist+
 section('What would you like to do?',`<div class="quick">${acts.map(([to,ic,ti,d,c])=>`<a class="qa ${c}" href="#${to}"><span class="qaicon">${I(ic)}</span><b>${E(ti)}</b><small>${E(d)}</small></a>`).join('')}</div>`)+
 section('Today',`<div class="todaygrid">${att}${weekly()}</div>`)+
 section('Class at a glance',`<div class="snapshot">${[['assessments','file','Tests made',db.assessments.filter(a=>!a.sample).length],['gradebook','scan','Papers checked',db.records.length],['students','users','Learners',(db.students||[]).length],['grades','calc','Subject records',db.gradeRecords.length]].map(([id,ic,t,v],i)=>`<a class="snap c${i}" href="#${id}"><span>${I(ic)}</span><strong>${v}</strong><b>${t}</b></a>`).join('')}</div>`)+
 section('Recent tests',listTests(db.assessments.slice(0,3)),routeLink('View all','assessments')));
}
function library(){main(head('Answer sheet library','Choose a sheet size to create a test or print a blank copy.')+`<div class="library">${Sheets.sizes.map(n=>`<div class="panel">${template(n)}<div class="libfoot">${btn('Print blank sheet','print','blank/'+n,'flat')}</div></div>`).join('')}</div>`);}
const validKeyChoice=(v,k)=>Number.isInteger(v)&&v>=0&&v<k;
const answerKeyFor=(a,n=a.n,k=a.k)=>Array.from({length:n},(_,i)=>validKeyChoice(a.key?.[i],k)?a.key[i]:null);
const answerKeyReady=a=>Boolean(a&&Array.isArray(a.key)&&a.key.length===a.n&&answerKeyFor(a).every(v=>v!==null));
const headerFields=(name,school)=>input('test-title','Test name',name,'required maxlength="80"')+input('test-school','School name',school,'maxlength="100" placeholder="School name"');
function printForm(a){printOptions(a);}
function headings(id){const a=tests(id);modal('Score sheet headings',`<form data-form="headings" data-id="${id}" class="stack">${headerFields(a.name,a.school??teacher().school)}<p class="hint">The student-name line stays blank on every printed copy.</p>${submit('Save headings')}</form>`);}
function editor(){
 const p=teacher(),copy=arg.startsWith('copy-'),a=page==='edit'?tests(arg):copy?tests(arg.slice(5)):null;
 if(page==='edit'&&(!a||scans(a.id).length)){go(a?'assessment/'+a.id:'assessments');return;}
 const n=Sheets.sizes.includes(+arg)?+arg:10;
 draft=a?{...clone(a),...(copy?{id:uid(),name:a.name+' (copy)',created:Date.now(),sample:false}:{})}:{id:uid(),name:'',school:p.school,group:p.group,grade:p.grade,subject:'',k:4,n,key:Array(n).fill(null),created:Date.now()};
 draft.key=answerKeyFor(draft);
 const d=draft;main(head(page==='edit'?'Edit assessment':'New assessment','Print the sheet anytime. Complete the answer key before scanning.',btn('Print / PDF','print','print-draft'))+`<form data-form="assessment" class="stack"><div class="panel pad stack"><div class="fields">${headerFields(d.name,d.school??p.school)}</div><div class="fields">${select('test-grade','Grade level',gradeOpts(d.grade??p.grade))}${select('test-subject','Subject',subjects(d.grade??p.grade,p.year,p.track,d.subject))}${input('test-section','Class or section',d.group||'','maxlength="60"')}${select('test-size','Sheet size',options(Sheets.sizes,d.n,n=>n+' points'))}${select('test-choices','Choices per question',options([2,3,4,5],d.k,k=>`${k} choices (A–${L[k-1]})`))}</div></div><div class="panel pad"><div class="sectionhead"><h2>Answer key</h2><span id="keycount" class="chip"></span></div><div id="keygrid"></div></div><div id="form-error" role="alert"></div>${submit('Save assessment')}</form>`);drawKey();
}
function drawKey(){const d=draft;$('#keygrid').innerHTML=d.key.map((v,i)=>`<div class="keyrow" role="group" aria-label="Question ${i+1}"><small>${i+1}</small>${Array.from({length:d.k},(_,j)=>`<button type="button" class="bubble ${j===v?'on':''}" data-cmd="key/${i}/${j}" aria-label="Question ${i+1}, ${L[j]}" aria-pressed="${v===j}">${L[j]}</button>`).join('')}</div>`).join('');$('#keycount').textContent=`${d.key.filter(v=>v!=null).length} of ${d.n} set`;}
async function saveTest(){
 const d=draft;Object.assign(d,{name:get('test-title'),school:get('test-school'),grade:get('test-grade'),subject:get('test-subject'),group:get('test-section')});
 if(!d.name)throw Error('Enter a test name.');
 await change(s=>{if(s.records.some(r=>r.aid===d.id))throw Error('The answer key is locked after grading. Duplicate this test to change it.');s.assessments=[{...d,sample:false},...s.assessments.filter(a=>a.id!==d.id)];});go('assessment/'+d.id);toast('Assessment saved.');
}
function printDraft(){
 if(!draft)return;
 printForm({...draft,id:page==='edit'?draft.id:'',name:get('test-title')||'Answer sheet',school:get('test-school')});
}
function detail(a){
 if(!a){go('assessments');return;}
 const arr=scans(a.id),ready=answerKeyReady(a),key=answerKeyFor(a);
 const action=ready?routeLink('Scan sheets','scanner/'+a.id,'scan','btn primary'):'';
 main(head(a.name,[a.school,a.subject,a.n+' points','A–'+L[a.k-1]].filter(Boolean).join(' · '),action)+
  `<div class="columns"><section class="panel"><div class="pad sectionhead"><h2>Answer sheet</h2><div class="actions">${btn('Headings','edit','headings/'+a.id)}${btn('Print / PDF','print','print/'+a.id,'primary')}</div></div><div class="paperpreview redesigned-preview">${SchoolForm.render(a,db.schoolLogo||SchoolCrest)}</div></section><section class="panel pad stack"><h2>Answer key</h2>${ready?'':`<p class="notice">${key.filter(v=>v!==null).length} of ${a.n} answers set. Complete the key to scan sheets.</p>`}<div class="answers">${key.map((v,i)=>`<span>${i+1}. <b>${L[v]||'–'}</b></span>`).join('')}</div>${routeLink(arr.length?'Duplicate key':ready?'Edit key':'Complete answer key',arr.length?'new/copy-'+a.id:'edit/'+a.id,'edit','btn secondary')}</section></div>`+
  section('Recorded scores',scoreTable(arr),routeLink('Statistics','statistics/'+a.id,'chart')));
}
function scoreTable(arr){return `<div class="panel scroll">${arr.length?`<table><thead><tr><th>Student</th><th>Test</th><th>Score</th><th>Percent</th><th>Date</th></tr></thead><tbody>${arr.map(r=>`<tr><td><button class="link" data-cmd="record/${r.id}">${E(r.student)}</button>${r.studentCode?`<small class="score-id">ID ${E(r.studentCode)}</small>`:''}</td><td>${E(r.title)}</td><td>${r.score}/${r.n}</td><td>${Math.round(100*r.score/r.n)}%</td><td>${date(r.at)}</td></tr>`).join('')}</tbody></table>`:empty('No scores yet','Scan a completed answer sheet to record a score.')}</div>`;}
function gradebook(){const a=tests(arg),rows=a?scans(a.id):db.records;main(head('Score history','Results saved in this browser on this device.','<div class="actions">'+routeLink('Statistics','statistics'+(a?'/'+a.id:''),'chart','btn secondary')+(rows.length?btn('Export CSV','down','csv'):'')+'</div>')+`<div class="filter">${select('score-filter','Assessment','<option value="">All assessments</option>'+db.assessments.map(v=>`<option value="${v.id}" ${a?.id===v.id?'selected':''}>${E(v.name)}</option>`).join(''))}</div>`+scoreTable(rows));}
function scoreDetails(id){const r=db.records.find(v=>v.id===id);if(!r)return;modal('Score details',`<div class="stack"><div class="scorebanner"><div><b>${E(r.student)}</b><small>${E(r.title)}</small></div><strong>${r.score}/${r.n}</strong></div><div class="actions">${btn('Score image','down','image/'+id,'primary')}${btn('Use in grade calculator','calc','fromscan/'+id)}</div><details><summary>Responses and correct answers</summary><div class="answers">${r.answers.map((v,i)=>`<span class="${v===r.key[i]?'correct':'miss'}">${i+1}. ${L[v]||'–'} ${v===r.key[i]?'✓':'('+L[r.key[i]]+')'}</span>`).join('')}</div></details>${r.studentCode?routeLink("Edit name in student roster","students","user"):`<form class="stack" data-form="rename" data-id="${r.id}">${input('student-rename','Student name',r.student,'required maxlength="80"')}${submit('Save name')}</form>`}</div>`);}
function scoreImage(id){
 const r=db.records.find(v=>v.id===id);if(!r)return;
 if(!named(r)){modal('Name for score image',`<form class="stack" data-form="image-name" data-id="${id}">${input('student-rename','Student name','','required maxlength="80"')}${submit('Create score image')}</form>`);return;}
 const canvas=document.createElement('canvas');canvas.width=1080;canvas.height=820;const ctx=canvas.getContext('2d');
 const bg=ctx.createLinearGradient(0,0,1080,820);bg.addColorStop(0,'#e8f8ff');bg.addColorStop(1,'#8ecbf0');ctx.fillStyle=bg;ctx.fillRect(0,0,1080,820);
 function box(x,y,w,h,r,color){ctx.fillStyle=color;ctx.beginPath();ctx.roundRect(x,y,w,h,r);ctx.fill();}
 box(58,62,964,696,40,'#fff');ctx.textAlign='center';ctx.fillStyle='#2476aa';ctx.font='bold 38px Arial';ctx.fillText('SESfolio',540,160);ctx.fillStyle='#133453';ctx.font='bold 62px Arial';ctx.fillText(r.student,540,300,840);ctx.font='bold 140px Arial';ctx.fillText(`${r.score} / ${r.n}`,540,500,840);box(400,578,280,90,45,'#ffdfb4');ctx.fillStyle='#754619';ctx.font='bold 52px Arial';ctx.fillText(`${Math.round(100*r.score/r.n)}%`,540,641);
 const url=canvas.toDataURL('image/png');modal('Student score image',`<div class="stack"><img class="scoreimg" src="${url}" alt="Score for ${E(r.student)}, ${r.score} of ${r.n}"><div class="end"><a class="btn primary" href="${url}" download="SESfolio-score.png">${I('down')}Save PNG</a></div><p class="hint">You can also touch and hold the image on iPhone to save it to Photos.</p></div>`);
}
