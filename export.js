// No network or library runtime needed. Package the template XML as a ZIP (stored).
function zipWorkbook(parts){
 const enc=new TextEncoder(),segments=[],central=[];
 let offset=0,size=0;
 const lookup=Array.from({length:256},(_,n)=>{
  for(let k=0;k<8;k++)n=(n&1)?(0xedb88320^(n>>>1)):n>>>1;
  return n>>>0
 });
 const pack=(...fields)=>{
  const a=new Uint8Array(fields.reduce((n,f)=>n+(Array.isArray(f)?4:2),0)),view=new DataView(a.buffer);
  let p=0;
  for(const f of fields){
   if(Array.isArray(f)){view.setUint32(p,f[0],true);p+=4}
   else {view.setUint16(p,f,true);p+=2}
  }
  return a
 };
 for(const [path,xml] of Object.entries(parts)){
  const name=enc.encode(path),data=enc.encode(xml);
  let crc=0xffffffff;
  for(const byte of data)crc=(crc>>>8)^lookup[(crc^byte)&255];
  const info=[20,0,0,0,0x5d97,[crc^0xffffffff],[data.length],[data.length],name.length,0];
  const local=pack([0x04034b50],...info),dir=pack([0x02014b50],20,...info,0,0,0,[0],[offset]);
  segments.push(local,name,data); central.push(dir,name);
  offset+=local.length+name.length+data.length;size+=dir.length+name.length
 }
 const n=central.length/2;
 return new Blob([...segments,...central,pack([0x06054b50],0,0,n,n,[size],[offset],0)],{type:'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'})
}
function excelLog(logs,today){
 const files={...XLSX_PARTS},ns='http://schemas.openxmlformats.org/spreadsheetml/2006/main';
 const file=i=>'xl/worksheets/sheet'+i+'.xml';
 const docs=[1,2,3].map(i=>new DOMParser().parseFromString(files[file(i)],'application/xml'));
 const cells=docs.map(doc=>new Map(Array.from(doc.getElementsByTagNameNS(ns,'c')).map(c=>[c.getAttribute('r'),c])));
 function write(sheet,addr,val){
  if(val==null||val==='')return;
  const c=cells[sheet-1].get(addr);
  if(!c)throw Error('Template mismatch at '+sheet+'!'+addr);
  const v=c.ownerDocument.createElementNS(ns,c.prefix?c.prefix+':v':'v');
  c.setAttribute('t',typeof val==='number'?'n':'str');
  v.textContent=String(val).replace(/[\u0000-\u0008\u000b\u000c\u000e-\u001f]/g,'');
  c.replaceChildren(v)
 }
 let r=6;
 for(const day of PLAN){
  const log=logs[day.date]||{},sheetRow=6+day.index;
  const stats=aggregate(day,log),effective=adjust(day,logs,today);
  write(2,'G'+sheetRow,log.minutes);
  write(2,'H'+sheetRow,stats.effort);
  if(stats.logged||log.pain)write(2,'I'+sheetRow,stats.pain);
  write(2,'J'+sheetRow,[log.notes,log.energy?'Energy '+log.energy:'',log.resumed?'Easier return':''].filter(Boolean).join(' · '));
  effective.items.forEach((item,k)=>{
   const rec=log.entries?.[item.id];
   if(item.target!==day.items[k].target||item.sets!==day.items[k].sets){
    write(3,'G'+r,item.target);
    write(3,'D'+r,item.prescription)
   }
   if(rec){
    write(3,'H'+r,rec.actual);
    write(3,'I'+r,rec.effort);
    write(3,'J'+r,rec.pain);
   }
   r++
  })
 }
 docs.forEach((doc,k)=>{
   for(const f of doc.getElementsByTagNameNS(ns,'f')){
    const cached=f.parentElement.getElementsByTagNameNS(ns,'v')[0];
    if(cached)cached.remove()
   }
   files[file(k+1)]=new XMLSerializer().serializeToString(doc);
 });
 return zipWorkbook(files)
}
function download(name,blob){
 const a=document.createElement('a');
 a.href=URL.createObjectURL(blob);a.download=name;
 document.body.append(a);a.click();a.remove();
 setTimeout(()=>URL.revokeObjectURL(a.href),30000)
}

