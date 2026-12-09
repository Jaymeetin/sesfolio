const Sheets=(()=>{
  const sizes=[10,20,30,40,50,100],letters='ABCDE',anchors=[[28,30],[732,30],[732,970],[28,970]];
  const compactHeight=900, compactScale=(compactHeight-60)/940;
  const compactY=y=>30+(y-30)*compactScale;
  const navyPrefix='10011101';
  const escape=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  function redesigned(n,k){
    const cols=n<=20?1:n<=50?2:4, rows=n/cols, width=686/cols, left=37;
    const radius={10:[29,13],20:[25,8.9],30:[20,11],40:[19,9],50:[18,7.8],100:[8.4,7.8]}[n];
    const pitch=(912-426)/(rows-1);
    const columnWidth=width-(cols===1?132:cols===2?72:33);
    const inset=cols===1?106:cols===2?60:31;
    const options=Array.from({length:n},(_,i)=>Array.from({length:k},(_,j)=>{
      const x=left+Math.floor(i/rows)*width+inset+(j+.5)*columnWidth/k;
      return [x,426+i%rows*pitch];
    }));
    return {cols,rows,left,width,radius,pitch,options};
  }
  function skyCards(n,k,compact=false){
    const cols=n===100?4:n===10?1:2,rows=n/cols;
    const totalWidth=compact&&cols===1?614:678;
    const left=(760-totalWidth)/2,top=compact?240:283,height=compact?547:600,header=compact?22:25;
    const width=totalWidth/cols,pitch=(height-header)/rows;
    const gutter=cols===1?0:8,labelWidth=cols===4?32:cols===2?48:78;
    const choicesWidth=width-gutter-labelWidth-12;
    const step=compact&&cols===1?Math.min(104,choicesWidth/k):choicesWidth/k;
    const inset=compact?(choicesWidth-step*k)/2:0;
    const radius=Math.min(cols===4?9.4:cols===2?18:compact?21.5:23,pitch*(compact?.43:.4),step*.39);
    const options=Array.from({length:n},(_,i)=>Array.from({length:k},(_,j)=>[
      left+Math.floor(i/rows)*width+labelWidth+inset+(j+.5)*step,
      top+header+(i%rows+.5)*pitch
    ]));
    return {cols,rows,left,top,height,header,width,gutter,pitch,radius,options};
  }
  function navyBlocks(n,k){
    const cols=n===100?4:2,rows=n/cols;
    const left=41,top=301,height=486,header=27,gutter=cols===4?8:14;
    const width=(678+gutter)/cols,pitch=(height-header)/rows;
    const labelWidth=cols===4?33:49,step=(width-gutter-labelWidth-12)/k;
    const radius=Math.min(cols===4?9.2:18,pitch*.43,step*.39);
    const options=Array.from({length:n},(_,i)=>Array.from({length:k},(_,j)=>[
      left+Math.floor(i/rows)*width+labelWidth+(j+.5)*step,
      top+header+(i%rows+.5)*pitch
    ]));
    return {cols,rows,left,top,height,header,width,gutter,pitch,radius,options};
  }
  function layout(n,k,schoolForm=false){
    if(schoolForm==='navy')return navyBlocks(n,k).options;
    if(schoolForm==='sky-cards'||schoolForm==='compact')return skyCards(n,k,schoolForm==='compact').options;
    if(schoolForm==='primary')return Array.from({length:n},(_,i)=>Array.from({length:k},(_,j)=>[162+493*j/(k-1),300+514*i/(n-1)]));
    if(schoolForm==='redesigned')return redesigned(n,k).options;
    const cols=n<=20?1:n<=50?2:4,rows=Math.ceil(n/cols),slot=688/cols,step=Math.min(43,(slot-49)/k),pitch=Math.min(47,(schoolForm?563:630)/Math.max(rows-1,1));
    return Array.from({length:n},(_,i)=>Array.from({length:k},(_,j)=>[36+Math.floor(i/rows)*slot+(slot-(k-1)*step)/2+12+j*step,(schoolForm?354:257)+i%rows*pitch]));
  }
  function tag(id){if(!id)return 0;let h=2166136261;for(const c of id)h=Math.imul(h^c.charCodeAt(0),16777619);return (h>>>0)%65535+1;}
  const bits=(v,n)=>v.toString(2).padStart(n,'0');
  const versions={navy:'111',compact:'111','sky-cards':'110',redesigned:'101',primary:'101'};
  const signature=(n,k,id,schoolForm=false)=>(schoolForm==='navy'?navyPrefix:schoolForm==='primary'?'11001001':'10110110')+bits(sizes.indexOf(n),3)+bits(k-2,2)+bits(tag(id),16)+(versions[schoolForm]||(schoolForm?'010':'011'));
  function svg(n,k,id='',name='Answer sheet',filled=[],school=''){
    const text=(x,y,label,size,attrs='')=>`<text x="${x}" y="${y}" font-size="${size}" ${attrs}>${escape(label)}</text>`;
    const fit=(s,size)=>s.length*size*.63>615?'textLength="615" lengthAdjust="spacingAndGlyphs"':'';
    const parts=['<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 760 1000" width="760" height="1000" aria-label="Printable answer sheet" role="img"><rect width="760" height="1000" fill="white"/><g fill="#172536" font-family="Arial,sans-serif">'];
    for(const [x,y] of anchors)parts.push(`<rect x="${x-10}" y="${y-10}" width="20" height="20" fill="black"/>`);
    parts.push(text(60,42,'SESfolio',16,'font-weight="bold"'),text(700,42,`${n} points · A–${letters[k-1]}`,15,'text-anchor="end"'),text(60,70,school||'School: ____________________________________',17,fit(school,17)),text(60,102,name,23,'font-weight="bold" '+fit(name,23)),text(60,135,'Student name',15),'<path d="M165 136H700" stroke="#8899a5"/>');
    [...signature(n,k,id)].forEach((v,i)=>{if(v==='1')parts.push(`<rect x="${132.5+15*i}" y="164.5" width="9" height="9" fill="black"/>`);});
    parts.push(text(380,202,'Fill one bubble completely for each question.',14,'text-anchor="middle"'));
    layout(n,k).forEach((row,i)=>{
      parts.push(text(row[0][0]-21,row[0][1]+4,i+1,13,'font-weight="bold" text-anchor="end"'));
      row.forEach(([x,y],j)=>{if(y===257)parts.push(text(x,236,letters[j],13,'font-weight="bold" text-anchor="middle"'));parts.push(`<circle cx="${x}" cy="${y}" r="7.7" fill="${filled[i]===j?'#111':'white'}" stroke="#3e4953" stroke-width="1.15"/>`);});
    });
    parts.push(text(60,963,'SESfolio answer sheet',13),text(700,963,'Keep all four corner squares visible.',12,'text-anchor="end"'),'</g></svg>');return parts.join('');
  }
  function transform(target){
    const m=[];anchors.forEach(([x,y],i)=>{const [u,v]=target[i];m.push([x,y,1,0,0,0,-u*x,-u*y,u],[0,0,0,x,y,1,-v*x,-v*y,v]);});
    for(let c=0;c<8;c++){
      let p=c;for(let r=c+1;r<8;r++)if(Math.abs(m[r][c])>Math.abs(m[p][c]))p=r;[m[p],m[c]]=[m[c],m[p]];
      const divisor=m[c][c];if(Math.abs(divisor)<1e-8)return null;
      for(let j=c;j<9;j++)m[c][j]/=divisor;
      for(let r=0;r<8;r++)if(r!==c){const f=m[r][c];for(let j=c;j<9;j++)m[r][j]-=f*m[c][j];}
    }
    const h=m.map(r=>r[8]);return(x,y)=>{const d=x*h[6]+y*h[7]+1;return[(x*h[0]+y*h[1]+h[2])/d,(x*h[3]+y*h[4]+h[5])/d];};
  }
  function markers(gray,w,h){
    const stride=w+1,sum=new Float64Array(stride*(h+1)),mask=new Uint8Array(w*h),r=Math.max(12,Math.round(Math.min(w,h)*.035));
    for(let y=0;y<h;y++){let s=0;for(let x=0;x<w;x++){s+=gray[y*w+x];sum[(y+1)*stride+x+1]=sum[y*stride+x+1]+s;}}
    for(let y=0;y<h;y++){const top=Math.max(0,y-r),bot=Math.min(h,y+r+1);for(let x=0;x<w;x++){const l=Math.max(0,x-r),rt=Math.min(w,x+r+1),mean=(sum[bot*stride+rt]-sum[top*stride+rt]-sum[bot*stride+l]+sum[top*stride+l])/((rt-l)*(bot-top));mask[y*w+x]=gray[y*w+x]<Math.min(187,mean-27);}}
    const queue=new Int32Array(w*h),found=[];
    for(let i=0;i<mask.length;i++)if(mask[i]){
      let a=0,b=1,l=w,r=0,t=h,d=0,sx=0,sy=0;queue[0]=i;mask[i]=0;
      while(a<b){const p=queue[a++],x=p%w,y=(p/w)|0;l=Math.min(l,x);r=Math.max(r,x);t=Math.min(t,y);d=Math.max(d,y);sx+=x;sy+=y;
        if(x&&mask[p-1]){mask[p-1]=0;queue[b++]=p-1;}if(x<w-1&&mask[p+1]){mask[p+1]=0;queue[b++]=p+1;}
        if(y&&mask[p-w]){mask[p-w]=0;queue[b++]=p-w;}if(y<h-1&&mask[p+w]){mask[p+w]=0;queue[b++]=p+w;}}
      const bw=r-l+1,bh=d-t+1;if(b>=25&&b<w*h*.006&&bw>4&&bh>4&&bw/bh>.46&&bw/bh<2.16&&b/(bw*bh)>.47&&l&&t&&r<w-1&&d<h-1)found.push({x:sx/b,y:sy/b,area:b,quality:(b/(bw*bh))**3*Math.min(bw/bh,bh/bw)**1.5});
    }
    // Filled response ovals can have more ink than a corner marker.
    // Reserve room for compact squares and candidates near each diagonal extreme.
    const candidates=new Set(found.slice().sort((a,b)=>b.area*b.quality-a.area*a.quality).slice(0,14));
    for(const [dx,dy] of [[1,1],[1,-1],[-1,1],[-1,-1]]){
      const toward=p=>dx*(p.x/w-.5)+dy*(p.y/h-.5)+.12*Math.min(1,p.quality);
      found.slice().sort((a,b)=>toward(b)-toward(a)).slice(0,2).forEach(p=>candidates.add(p));
    }
    return [...candidates].sort((a,b)=>b.area-a.area);
  }
  function read(img,n,k,id){
    const {width:w,height:h,data}=img,g=new Uint8Array(w*h);for(let i=0;i<g.length;i++)g[i]=(77*data[4*i]+150*data[4*i+1]+29*data[4*i+2])>>8;
    const points=markers(g,w,h),sample=([x,y])=>g[Math.max(0,Math.min(h-1,Math.round(y)))*w+Math.max(0,Math.min(w-1,Math.round(x)))],len=points.length;
    for(let a=0;a<len-3;a++)for(let b=a+1;b<len-2;b++)for(let c=b+1;c<len-1;c++)for(let d=c+1;d<len;d++){
      if(points[d].area<points[a].area*.26)break;
      const q=[points[a],points[b],points[c],points[d]],cx=q.reduce((s,v)=>s+v.x,0)/4,cy=q.reduce((s,v)=>s+v.y,0)/4;
      q.sort((u,v)=>Math.atan2(u.y-cy,u.x-cx)-Math.atan2(v.y-cy,v.x-cx));
      const area=q.reduce((s,v,j)=>s+(v.x*q[(j+1)%4].y-v.y*q[(j+1)%4].x)/2,0),expected=q.reduce((s,v)=>s+v.area,0)/4*704*940/400;
      if(area<w*h*.085||area<expected*.6||area>expected*1.55)continue;
      for(let r=0;r<4;r++){
        const map=transform(q.map((_,j)=>[q[(j+r)%4].x,q[(j+r)%4].y]));if(!map)continue;
        const normalized=(x,y)=>sample(map(x,y)),black=anchors.reduce((s,[x,y])=>s+normalized(x,y),0)/4;
        let code='';for(let j=0;j<32;j++){const x=137+j*15,white=(normalized(x,157)+normalized(x,181))/2;code+=(normalized(x,169)+normalized(x-2,169)+normalized(x+2,169))/3<(white+black)/2?'1':'0';}
        const version=code.slice(-3);
        const navy=code.startsWith(navyPrefix)&&version==='111';
        const primary=code.startsWith('11001001')&&version==='101';
        if(!navy&&!primary&&(!code.startsWith('10110110')||!['010','011','101','110','111'].includes(version)))continue;
        const compact=version==='111',sky=compact||version==='110',modern=!primary&&version==='101';
        const schoolForm=navy?'navy':primary?'primary':compact?'compact':sky?'sky-cards':modern?'redesigned':version==='010';
        if(code!==signature(n,k,id,schoolForm)&&code!==signature(n,k,'',schoolForm))return{error:'The printed sheet does not match the selected test or format.',sheetFound:true};
        const at=compact?(x,y)=>normalized(x,30+(y-30)/compactScale):normalized;
        const answers=[],flags=[];
        const rankMarks=(opts,radii,ringRadius=0,centerLimit=20)=>opts.map(([x,y],j)=>{
            const [dxRef,dyRef]=radii||[9.7,10.5];
            const white=(at(x-dxRef,y)+at(x+dxRef,y)+at(x,y-dyRef)+at(x,y+dyRef))/4;
            let inside=0,count=0;
            if(ringRadius){
              // The printed letter occupies the center. Measure the ring of pencil around it.
              for(let i=0;i<16;i++){const angle=i*Math.PI/8;inside+=at(x+ringRadius*Math.cos(angle),y+ringRadius*Math.sin(angle));count++;}
            }else{
              for(let dy=-4;dy<=4;dy+=2)for(let dx=-4;dx<=4;dx+=2)if(dx*dx+dy*dy<=centerLimit){inside+=at(x+dx,y+dy);count++;}
            }
            return {j,v:(white-inside/count)/Math.max(50,white-black)};
          }).sort((a,b)=>b.v-a.v);
        const skyLayout=navy?navyBlocks(n,k):sky?skyCards(n,k,compact):null, radius=skyLayout?.radius;
        const outside=radius+(compact?1.7:2.7);
        const sampleOffset=sky?[outside,compact?Math.min(outside,skyLayout.pitch/2):outside]:primary?[18,18]:modern?redesigned(n,k).radius.map(v=>v+2.8):undefined;
        (skyLayout?.options??layout(n,k,schoolForm)).forEach((opts,i)=>{
          const rank=rankMarks(opts,sampleOffset,sky?radius*.68:primary?10:0);
          const why=rank[0].v<.28?'Blank':rank[1].v>.27?'Multiple marks':rank[0].v<.48?'Faint mark':'';
          answers.push(why?null:rank[0].j);if(why)flags.push({i,why});
        });
        let studentCode='',idIssue=false;
        if(schoolForm){
          const grid=compact?SchoolForm.compactIdGrid:sky?SchoolForm.skyIdGrid:primary?SchoolForm.primaryIdGrid:modern?SchoolForm.modernIdGrid:SchoolForm.idGrid;
          const picks=grid.map(row=>rankMarks(row,sky?[8,6.3]:primary?[9.6,8]:modern?[13.8,10.7]:undefined,0,navy?8:20));
          if(picks.some(rank=>rank[0].v>=.28)){
            idIssue=picks.some(rank=>rank[0].v<.48||rank[1].v>.27);
            if(!idIssue)studentCode=picks.map(rank=>rank[0].j).join('');
          }
        }
        return {answers,flags,studentCode,idIssue};
      }
    }
    return {error:'Hold the sheet flat with all four black corner squares visible.'};
  }
  return {sizes,letters,escape,layout,redesigned,skyCards,navyBlocks,anchors,compactHeight,compactY,signature,svg,read};
})();
