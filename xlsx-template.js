// Patch existing Open XML workbooks without rebuilding styles, drawings or formulas.
const XlsxTemplate=(()=>{
 const decoder=new TextDecoder(),encoder=new TextEncoder();
 const types={end:0x06054b50,name:0x02014b50,entry:0x04034b50};
 const crcTable=Uint32Array.from({length:256},(_,i)=>{
  for(let bit=0;bit<8;bit++)i=(i&1?0xedb88320:0)^(i>>>1);
  return i;
 });
 function crc32(bytes){
  let sum=0xffffffff;
  for(const byte of bytes)sum=(sum>>>8)^crcTable[(sum^byte)&255];
  return (sum^0xffffffff)>>>0;
 }
 const view=bytes=>new DataView(bytes.buffer,bytes.byteOffset,bytes.byteLength);
 const header=size=>view(new Uint8Array(size));
 function openZip(bytes){
  const data=view(bytes),u16=i=>data.getUint16(i,true),u32=i=>data.getUint32(i,true);
  let end=bytes.length-22;
  while(end>=Math.max(0,bytes.length-65557)&&(u32(end)!==types.end||end+22+u16(end+20)!==bytes.length))end--;
  if(end<0||bytes.length<22||u32(end)!==types.end||u16(end+4)||u16(end+6))throw Error('Invalid workbook ZIP archive.');
  const entries=new Map();
  let i=u32(end+16);
  for(let count=0;count<u16(end+10);count++){
   if(u32(i)!==types.name||u16(i+8)&1)throw Error('This workbook archive cannot be read.');
   const nameLength=u16(i+28),offset=u32(i+42),size=u32(i+20);
   if(u32(offset)!==types.entry)throw Error('A workbook ZIP entry is missing.');
   const start=offset+30+u16(offset+26)+u16(offset+28);
   const name=decoder.decode(bytes.subarray(i+46,i+46+nameLength));
   entries.set(name,{payload:bytes.subarray(start,start+size),method:u16(i+10),raw:u32(i+24),crc:u32(i+16)});
   i+=46+nameLength+u16(i+30)+u16(i+32);
  }
  return entries;
 }
 async function decode(entries,name){
  const e=entries.get(name);
  if(!e)throw Error('Missing workbook part: '+name);
  if(e.method===0)return e.payload;
  if(e.method!==8||e.raw>80e6)throw Error('Unsupported workbook ZIP entry.');
  const stream=new Blob([e.payload]).stream().pipeThrough(new DecompressionStream('deflate-raw'));
  const result=new Uint8Array(await new Response(stream).arrayBuffer());
  if(result.length!==e.raw||crc32(result)!==e.crc)throw Error('Workbook ZIP integrity check failed.');
  return result;
 }
 function writeZip(entries){
  const body=[],directory=[];
  let offset=0,directorySize=0;
  for(const [name,e] of entries){
   const filename=encoder.encode(name),local=header(30),central=header(46);
   local.setUint32(0,types.entry,true);
   local.setUint16(4,20,true);
   local.setUint16(6,0x800,true);
   local.setUint16(8,e.method,true);
   local.setUint16(12,0x21,true);
   local.setUint32(14,e.crc,true);
   local.setUint32(18,e.payload.length,true);
   local.setUint32(22,e.raw,true);
   local.setUint16(26,filename.length,true);
   central.setUint32(0,types.name,true);
   central.setUint16(4,20,true);
   new Uint8Array(central.buffer).set(new Uint8Array(local.buffer,4,26),6);
   central.setUint32(42,offset,true);
   body.push(local.buffer,filename,e.payload);
   directory.push(central.buffer,filename);
   offset+=30+filename.length+e.payload.length;
   directorySize+=46+filename.length;
  }
  const end=header(22);
  end.setUint32(0,types.end,true);
  end.setUint16(8,entries.size,true);
  end.setUint16(10,entries.size,true);
  end.setUint32(12,directorySize,true);
  end.setUint32(16,offset,true);
  return new Blob([...body,...directory,end.buffer],{type:'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'});
 }
 const parser=new DOMParser(),serializer=new XMLSerializer();
 const namespace='http://schemas.openxmlformats.org/spreadsheetml/2006/main';
 const relationship='http://schemas.openxmlformats.org/officeDocument/2006/relationships';
 const element=(doc,name)=>doc.createElementNS(namespace,name);
 const nodes=(p,n)=>[...p.getElementsByTagNameNS('*',n)];
 function column(cell){
  return cell.match(/^[A-Z]+/)[0].split('').reduce((v,l)=>v*26+l.charCodeAt(0)-64,0);
 }
 async function documentAt(zip,name){
  const doc=parser.parseFromString(decoder.decode(await decode(zip,name)),'application/xml');
  if(nodes(doc,'parsererror').length)throw Error('Invalid XML in workbook.');
  return doc;
 }
 function replacePart(zip,name,doc){
  const payload=encoder.encode(serializer.serializeToString(doc));
  zip.set(name,{payload,raw:payload.length,method:0,crc:crc32(payload)});
 }
 function fillSheet(doc,changes){
  const data=nodes(doc,'sheetData')[0],rows=new Map(nodes(data,'row').map(r=>[Number(r.getAttribute('r')),r]));
  const cells=new Map(nodes(data,'c').map(c=>[c.getAttribute('r'),c]));
  for(const [address,value] of changes){
   let cell=cells.get(address);
   const clear=value===null||value==='';
   if(!cell&&clear)continue;
   if(!cell){
    const rowNumber=Number(address.match(/\d+$/)[0]);
    let row=rows.get(rowNumber);
    if(!row){
     row=element(doc,'row');row.setAttribute('r',rowNumber);
     data.insertBefore(row,[...data.children].find(r=>Number(r.getAttribute('r'))>rowNumber)||null);
     rows.set(rowNumber,row);
    }
    cell=element(doc,'c');cell.setAttribute('r',address);
    row.insertBefore(cell,[...row.children].find(c=>c.hasAttribute('r')&&column(c.getAttribute('r'))>column(address))||null);
    cells.set(address,cell);
   }
   const formula=cell.getElementsByTagNameNS('*','f')[0];
   if(formula&&!(value&&typeof value==='object'&&value.formula))throw Error('Export would replace an existing formula at '+address+'.');
   for(const child of [...cell.children])if(['f','v','is'].includes(child.localName))child.remove();
   cell.removeAttribute('t');
   if(clear)continue;
   if(typeof value==='object'){
    const f=element(doc,'f');f.textContent=value.formula;cell.prepend(f);
    if(value.cache!==null&&value.cache!==undefined){
     const v=element(doc,'v');v.textContent=value.cache;if(typeof value.cache==='string')cell.setAttribute('t','str');cell.append(v);
    }
   }else if(typeof value==='number'){
    const v=element(doc,'v');v.textContent=value;cell.prepend(v);
   }else{
    cell.setAttribute('t','inlineStr');
    const inline=element(doc,'is'),t=element(doc,'t');
    t.setAttributeNS('http://www.w3.org/XML/1998/namespace','xml:space','preserve');
    t.textContent=value;inline.append(t);cell.prepend(inline);
   }
  }
 }
 async function fill(source,changes){
  const zip=openZip(new Uint8Array(source));
  const workbook=await documentAt(zip,'xl/workbook.xml'),rels=await documentAt(zip,'xl/_rels/workbook.xml.rels');
  const targets=new Map(nodes(rels,'Relationship').map(r=>[r.getAttribute('Id'),r.getAttribute('Target')]));
  const sheets=new Map(nodes(workbook,'sheet').map(s=>[s.getAttribute('name'),s.getAttributeNS(relationship,'id')]));
  for(const [name,values] of changes){
   const target=targets.get(sheets.get(name));if(!target)throw Error('Missing workbook sheet: '+name);
   const path=target.startsWith('/')?target.slice(1):'xl/'+target;
   const doc=await documentAt(zip,path);
   fillSheet(doc,values);replacePart(zip,path,doc);
  }
  const calc=nodes(workbook,'calcPr')[0];
  if(calc){calc.setAttribute('calcMode','auto');calc.setAttribute('fullCalcOnLoad','1');calc.setAttribute('forceFullCalc','1');}
  // Excel can rebuild this index after the template's lookup formulas change.
  const chain=nodes(rels,'Relationship').find(r=>r.getAttribute('Type')?.endsWith('/calcChain'));
  if(chain){
   const target=chain.getAttribute('Target'),part=target.startsWith('/')?target.slice(1):'xl/'+target;
   zip.delete(part);chain.remove();replacePart(zip,'xl/_rels/workbook.xml.rels',rels);
   const content=await documentAt(zip,'[Content_Types].xml');
   const override=nodes(content,'Override').find(n=>n.getAttribute('PartName')==='/'+part);
   if(override)override.remove();
   replacePart(zip,'[Content_Types].xml',content);
  }
  replacePart(zip,'xl/workbook.xml',workbook);
  return writeZip(zip);
 }
 return {fill};
})();
