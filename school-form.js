const SchoolForm=(()=>{
 const schoolName='SINUNDOLAN ELEMENTARY SCHOOL';
 const address='Sinundolan, San Remigio, Antique';
 const height=Sheets.compactHeight;
 const crestBox={x:55,y:33,width:58,height:58};
 // Keep the old ID positions for sheets that teachers have already printed.
 const idGrid=Array.from({length:4},(_,row)=>Array.from({length:10},(_,digit)=>[400+31*digit,221+24*row]));
 const modernIdGrid=Array.from({length:4},(_,row)=>Array.from({length:10},(_,digit)=>[385+33*digit,250+27*row]));
 const primaryIdGrid=Array.from({length:4},(_,row)=>Array.from({length:10},(_,digit)=>[441+28*digit,871+18*row]));
 const skyIdGrid=Array.from({length:4},(_,row)=>Array.from({length:10},(_,digit)=>[444+27*digit,914+12*row]));
 const compactIdGrid=Array.from({length:4},(_,row)=>Array.from({length:10},(_,digit)=>[444+27*digit,818+12*row]));
 const ink='#162e43',blue='#213a64',pale='#edf5fc',line='#cad9e8',gold='#ffebbc';
 const E=Sheets.escape;
 const bold='font-weight="600"',middle='text-anchor="middle"',end='text-anchor="end"';
 const text=(x,y,label,size,attrs='')=>`<text x="${x}" y="${y}" font-size="${size}" ${attrs}>${E(label)}</text>`;
 const rect=(x,y,w,h,r,fill,stroke='none')=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${fill}" stroke="${stroke}"/>`;
 const fit=(value,px,w)=>String(value).length*px*.61>w?`textLength="${w}" lengthAdjust="spacingAndGlyphs"`:'';
 function display(x,y,label,size,width,fill=ink){
  return `<g fill="${fill}">${PrintHeading(label,x,y,size,width)||text(x,y,label,size*.63,`${bold} ${fit(label,size*.63,width)}`)}</g>`;
 }
 function rule(x,y,end,color=line,width=.9){
  return `<path d="M${x} ${y}H${end}" stroke="${color}" stroke-width="${width}"/>`;
 }
 function circle(x,y,r,filled,letter=''){
  const outline=`<circle cx="${x}" cy="${y}" r="${r}" fill="${filled?'#202932':'#fff'}" stroke="${blue}" stroke-width="${r>=12?1.65:r>=8?1.25:1.05}"/>`;
  return outline+(letter&&!filled?text(x,y+r*.33,letter,r*.92,`${middle} ${bold} fill="${blue}"`):'');
 }
 function heading(name,school,n,k,logo){
  const start=128;
  const {x,y,width,height}=crestBox;
  const crest=logo?`<image xmlns:xlink="http://www.w3.org/1999/xlink" x="${x}" y="${y}" width="${width}" height="${height}" href="${E(logo)}" xlink:href="${E(logo)}" preserveAspectRatio="xMidYMid meet"/>`:'';
  return [
   rect(41,27,678,69,2,'#fff',line),crest,
   display(start,62,school.toUpperCase(),28,570),
   text(start,82,address,12,`fill="${blue}"`),
   display(42,134,name.toUpperCase(),40,501),
   rect(570,110,137,24,4,gold),
   text(638.5,126,`${n} points · A–${Sheets.letters[k-1]}`,11.5,`${bold} ${middle}`),
   rule(41,140,719,blue,1.3)
  ].join('');
 }
 function fields(n){
  const widths=[272,79,149,148],labels=['NAME','GRADE','SECTION','SCORE'];
  let x=41;
  return labels.map((label,i)=>{
   const w=widths[i],score=i===3;
   const result=rect(x,171,w,47,3,score?gold:'#fff',score?'none':line)+
    display(x+10,189,label,16.5,w-20)+rule(x+10,205,x+w-(score?47:10),'#6d8297',1)+
    (score?text(x+w-10,207,`/ ${n}`,12,`${end} ${bold}`):'');
   x+=w+10;
   return result;
  }).join('');
 }
 function instructions(k){
  const examples=Array.from({length:Math.min(3,k)},(_,j)=>circle(619+j*27,265,8,j===1,Sheets.letters[j])).join('');
  return rect(41,229,678,59,3,pale)+display(55,252,'Take a breath. You’ve got this!',23,492)+
   text(55,273,'Read each question. Shade one circle. Check your work.',12.4)+
   text(646,248,'Example',10.6,`${middle} ${bold} fill="${blue}"`)+examples;
 }
 function answers(n,k,filled){
  const {cols,rows,left,top,height,header,width,gutter,pitch,radius,options}=Sheets.navyBlocks(n,k);
  const dense=cols===4;
  return Array.from({length:cols},(_,col)=>{
   const x=left+col*width,cardWidth=width-gutter,start=col*rows,end=start+rows;
   const labelX=x+(dense?15:22);
   const body=options.slice(start,end).map((row,i)=>{
    const y=row[0][1],num=start+i+1;
    const size=dense?11.5:n<=20?17:14;
    return (i<rows-1?rule(x+7,y+pitch/2,x+cardWidth-7,line,.52):'')+
     text(labelX,y+size*.35,num,size,`${middle} ${bold} fill="${blue}"`)+
     row.map(([cx],j)=>circle(cx,y,radius,filled[num-1]===j,Sheets.letters[j])).join('');
   }).join('');
   const title=`QUESTIONS ${start+1}–${end}`;
   return rect(x,top,cardWidth,height,3,'#fff',line)+rect(x,top,cardWidth,header,2,blue)+
    display(x+10,top+19,title,dense?14:17,cardWidth-20,'#fff')+body;
  }).join('');
 }
 function studentId(shaded){
  const labels=compactIdGrid[0].map(([x],digit)=>text(x,809,digit,9,`${middle} ${bold}`)).join('');
  const digits=compactIdGrid.map((row,i)=>text(417,row[0][1]+3,i+1,9,`${middle} ${bold}`)+
   row.map(([x,y],digit)=>circle(x,y,4.9,shaded[i]===String(digit))).join('')).join('');
  return rect(41,793,678,71,7,pale)+rect(400,796,312,65,6,'#fff',line)+
   text(54,822,'Teacher only',12.5,bold)+text(54,840,'Shade one digit in each row of the student ID.',11)+labels+digits;
 }
 function render({n,k,id='',name='Answer sheet',school=schoolName},logo='',filled=[],shaded=''){
  const displaySchool=school||schoolName;
  // A null logo reserves the crest position for the PDF canvas.
  const crest=logo===null?null:logo||SchoolCrest;
  const markers=Sheets.anchors.map(([x,y])=>rect(x-10,Sheets.compactY(y)-10,20,20,0,'#000')).join('');
  const bits=[...Sheets.signature(n,k,id,'navy')].map((bit,i)=>bit==='1'?rect(132.5+15*i,Sheets.compactY(169)-4.5,9,9,0,'#000'):'').join('');
  const footer=text(44,879,'SESfolio',12,`${bold} fill="${blue}"`)+text(717,879,'Keep all four corner squares clear.',10.5,`${end} fill="${blue}"`);
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 760 ${height}" width="760" height="${height}" role="img" aria-label="Navy Blocks answer sheet"><rect width="760" height="${height}" fill="#fff"/><g font-family="Avenir Next, Segoe UI, Noto Sans, Arial, sans-serif" fill="${ink}">${heading(name,displaySchool,n,k,crest)}${bits}${fields(n)}${instructions(k)}${answers(n,k,filled)}${studentId(String(shaded))}${footer}${markers}</g></svg>`;
 }
 return {render,idGrid,modernIdGrid,primaryIdGrid,skyIdGrid,compactIdGrid,schoolName,crestBox,height};
})();
