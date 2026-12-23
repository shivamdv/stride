// Pass validated Stride v1 snapshots. A missing base means first pairing.
// Resolve only contested values by choice. Confirm conflicts before committing.
function mergeStride(base, local, remote, choice) {
  const conflicts = [];
  const own = (obj, key) => obj && Object.prototype.hasOwnProperty.call(obj, key) ? obj[key] : undefined;
  const children = (values, key) => values.map(obj => own(obj, key));
  const keys = values => Array.from(new Set(values.flatMap(obj => Object.keys(obj || {}))))
    .filter(k => k !== '__proto__' && k !== 'prototype' && k !== 'constructor').sort();
  const keep = ([b, l, r]) => b === undefined ? l !== undefined || r !== undefined : l !== undefined && r !== undefined;
  const put = (obj, key, v) => { if (v !== undefined) obj[key] = v; };
  const choose = (path, [b, l, r]) => {
    if (l === r || r === b) return l;
    if (l === b) return r;
    conflicts.push(path);
    return choice === 'remote' ? r : l;
  };
  const profiles = children([base, local, remote], 'profile');
  const profile = {};
  for (const k of ['name', 'water']) {
    profile[k] = choose('profile.' + k, children(profiles, k).map(v =>
      v === undefined ? (k === 'name' ? '' : 6) : v));
  }
  // Fixed field order makes whole-entry comparisons independent of key order.
  function encode(x) {
    if (x === undefined) return undefined;
    const rec = {};
    for (const k of ['actual', 'target', 'sets', 'effort', 'pain']) rec[k] = own(x, k);
    return JSON.stringify(rec);
  }
  function symptoms(day) {
    const entries = own(day, 'entries');
    const signs = [own(day, 'pain'), ...keys([entries]).map(id => own(own(entries, id), 'pain'))];
    return signs.filter(v => v && v !== 'None');
  }
  const allLogs = children([base, local, remote], 'logs');
  const logs = {};
  let aware = [true, true];
  for (const date of keys(allLogs)) {
    const days = children(allLogs, date);
    const path = 'logs.' + date + '.';
    const day = {};
    for (const key of ['breaks', 'effort', 'energy', 'minutes', 'notes', 'pain', 'resumed', 'sleep', 'waist', 'water', 'weight']) {
      put(day, key, choose(path + key, children(days, key)));
    }
    for (const key of ['meals', 'shop']) {
      const lists = children(days, key);
      const [b, l, r] = lists.map(v => new Set(v || []));
      // Additions from either device survive. Either device can untick a prior item.
      const items = Array.from(new Set([...l, ...r])).filter(i => !b.has(i) || (l.has(i) && r.has(i)));
      if (items.length || keep(lists)) day[key] = items.sort((a, b) => a - b);
    }
    const groups = children(days, 'entries');
    const entries = {};
    for (const id of keys(groups)) {
      const rec = choose(path + 'entries.' + id, children(groups, id).map(encode));
      if (rec !== undefined) entries[id] = JSON.parse(rec);
    }
    if (Object.keys(entries).length || keep(groups)) day.entries = entries;
    // A resume on one device may predate a pain report made offline on the other.
    const signs = symptoms(day);
    if (signs.length) {
      aware = days.slice(1).map(d => signs.every(s => symptoms(d).includes(s)));
    } else if (day.resumed) {
      if (!aware.some((seen, i) => seen && own(days[i + 1], 'resumed'))) {
        if (!conflicts.includes(path + 'resumed')) conflicts.push(path + 'resumed');
        if (!own(days[choice === 'remote' ? 2 : 1], 'resumed')) delete day.resumed;
      }
      if (day.resumed) aware = [true, true];
    }
    if (Object.keys(day).length || keep(days)) logs[date] = day;
  }
  return {data: {version: 1, profile, logs}, conflicts};
}

// Google Sheets sync for Stride. This file contains no deployment URL or credential.
// A pairing code is generated and registered only through the owner's Sheet.
window.StrideSheets=(()=>{
 const key=KEY+'|sheets-v1';
 const copy=data=>JSON.parse(JSON.stringify(data));
 const doc=()=>copy({version:1,profile,logs});
 const canonical=o=>JSON.stringify(o,(k,v)=>v&&typeof v==='object'&&!Array.isArray(v)?
   Object.fromEntries(Object.keys(v).sort().map(x=>[x,v[x]])):v);
 const same=(a,b)=>canonical(a)===canonical(b);
 const parse=s=>{
   const m=/^STRIDE1\.(phone|laptop)\.([a-zA-Z0-9_-]{20,256})\.([a-f0-9]{64})$/.exec(s.replace(/\s+/g,''));
   if(!m)throw Error('format');
   return {device:m[1],id:m[2],secret:m[3],base:null,rev:-1,checked:0}
 };
 const messages={
   format:'Paste the entire code that begins with STRIDE1. Use the Stride sync menu in your Google Sheet to create it.',
   denied:'This code is incorrect or revoked. Disconnect and pair again using a fresh code from the sheet.',
   storage:'Check the Stride tabs in Sheets. Run setupStride again if a report tab is missing. Your local entries are safe.',
   clock:'Check the date and time on this device, then try again.',
   busy:'Google is busy. Stride will retry automatically.',
   invalid:'Stride could not validate this log. Save a backup and check for an updated script.',
   network:'Could not confirm a reply. Check your internet connection and the web app’s “Anyone” setting. Stride will retry.',
   badreply:'Could not verify the reply. Check the deployed Apps Script version and the pairing code.',
   offline:'Offline. Any changes stay here until this page is online again.',
   stale:'Another tab changed the data or connection. Back up any unsaved edits, then reload this tab.',
   browser:'This browser cannot save sync data. Download a backup before closing.',
   unsupported:'Open your HTTPS GitHub Pages website in a current browser to pair.',
   older:'The Sheet is older than the last confirmed sync. Back up both versions and review the Sheet before pairing again.'
 };
 let config=null, disk='', timer=0, running=false,changed=false, blocked=false;
 let issue='', clash=null, deferred=false, failures=0;
 const hex=b=>Array.from(new Uint8Array(b),x=>x.toString(16).padStart(2,'0')).join('');
 async function ask(c,q){
   if(!window.crypto?.subtle||!window.isSecureContext)throw Error('unsupported');
   const enc=new TextEncoder();
   const hKey=await crypto.subtle.importKey('raw',enc.encode(c.secret),{name:'HMAC',hash:'SHA-256'},false,['sign','verify']);
   const nonce=hex(crypto.getRandomValues(new Uint8Array(16)));
   const payload=JSON.stringify({...q,time:Date.now(),nonce});
   const mac=hex(await crypto.subtle.sign('HMAC',hKey,enc.encode('request\n'+c.device+'\n'+payload)));
   const abort=new AbortController(),timeout=setTimeout(()=>abort.abort(),45000);
   try{
     // Plain text keeps this a simple CORS POST. Content Service redirects to
     // script.googleusercontent.com. Do not use opaque no-cors "success".
     const response=await fetch('https://script.google.com/macros/s/'+c.id+'/exec',{
       method:'POST',headers:{'Content-Type':'text/plain;charset=UTF-8'},
       body:JSON.stringify({device:c.device,payload,mac}),redirect:'follow',
       credentials:'omit',referrerPolicy:'no-referrer',signal:abort.signal
     });
     if(!response.ok||response.type==='opaque')throw Error('network');
     const env=await response.json();
     if(env.error==='denied')throw Error('denied');
     if(typeof env.payload!=='string'||!/^[a-f0-9]{64}$/.test(env.mac))throw Error('badreply');
     const tag=Uint8Array.from(env.mac.match(/../g),s=>parseInt(s,16));
     if(!await crypto.subtle.verify('HMAC',hKey,tag,enc.encode('response\n'+c.device+'\n'+env.payload)))throw Error('badreply');
     const out=JSON.parse(env.payload);
     if(out?.nonce!==nonce)throw Error('badreply');
     if(out.error)throw Error(out.error);
     if(!Number.isSafeInteger(out.rev)||out.rev<0)throw Error('badreply');
     if(out.rev<q.rev)throw Error('older');
     if(out.kind==='snapshot')validateBackup(out.data);
     else if(q.op==='write'?out.kind!=='saved'||out.rev!==q.rev+1:out.kind!=='current'||out.rev!==q.rev)throw Error('badreply');
     return out
   }finally{clearTimeout(timeout)}
 }
 function fresh(){
  if(unavailable||blocked)return false;
  try{
   if((localStorage.getItem(key)||'')===disk&&(localStorage.getItem(KEY)||'')===lastSaved)return true;
   blocked=true;issue='stale'
  }catch{blocked=true;issue='browser'}
  paint();return false
 }
 function persist(c){
   try{
    const next=c?JSON.stringify(c):'';
    if(c)localStorage.setItem(key,next);else localStorage.removeItem(key);
    disk=next;config=c
   }catch{blocked=true;issue='browser';paint();throw Error('browser')}
 }
 const dirty=()=>config&&(!config.base||!same(doc(),config.base));
 function status(){
   if(unavailable)return 'Browser storage unavailable';
   if(blocked)return messages[issue]||messages.browser;
   if(!config)return 'Saved on this device';
   if(clash)return 'Conflicting edits need review';
   if(deferred)return 'Finish this form to merge updates';
   if(running)return 'Syncing with Google Sheets…';
   if(issue)return (dirty()?'Changes pending. ':'')+(messages[issue]||messages.network);
   if(dirty())return 'Saved locally · waiting to sync';
   if(!config.checked)return 'Connecting…';
   return 'Synced · '+new Date(config.checked).toLocaleString(undefined,{month:'short',day:'numeric',hour:'numeric',minute:'2-digit'})
 }
 function card(){
  const connected=!!config, warn=issue||clash||unavailable||blocked;
  return `<div class="sheets-row"><div class="sheets-icon">${icon(warn?'CircleAlert':connected?'Cloud':'Database',24)}</div>
    <div class="sheets-copy"><h2>Google Sheets</h2><p role="status">${connected?'<b>'+esc(config.device==='phone'?'Phone':'Laptop')+'</b> · ':''}${esc(status())}</p></div>
    <div class="sheets-btns">
    ${connected?btn(clash?'gs-review':'gs-now',icon(clash?'CircleAlert':'RotateCcw',16)+(clash?'Review changes':'Sync now'),'primary compact','',running||blocked||unavailable)+btn('gs-details',icon('Settings2',18),'round','Manage sync'):btn('gs-connect','Connect Google Sheets','primary compact','',unavailable||blocked)}
    </div></div>`
 }
 function paint(){
  const box=$('#syncPanel');if(box){box.classList.toggle('sync-alert',!!issue||!!clash||unavailable);box.innerHTML=card()}
  const foot=$('#syncFoot');if(foot)foot.innerHTML=btn('gs-progress',icon(config?'Cloud':'LockKeyhole',16)+(config?(issue||clash?'Check sync':running?'Syncing…':dirty()?'Sync pending':'Sheets connected'):'Saved in this browser'),'textbtn');
  const indicator=$('#sheetSignal');
  if(indicator)indicator.innerHTML=config?btn('gs-progress',icon(issue||clash?'CircleAlert':'Cloud',20),'sync-dot '+(issue||clash?'warn':running||dirty()?'pending':'ok'),status()):'';
 }
 function schedule(ms=900){
  clearTimeout(timer);if(!config||blocked||unavailable||clash)return;
  if(running){changed=true;return}
  if(document.hidden&&!dirty()&&ms>=10000)return;
  timer=setTimeout(sync,ms);
 }
 function applied(base,data,rev) {
   if(!fresh())return;
   const diff=!same(doc(),data);
   if(diff){
     profile=copy(data.profile);logs=copy(data.logs);
     save(true);
     if(unavailable){paint();return}
   }
   persist({...config,base:copy(base),rev,checked:Date.now()});
   clash=null;issue='';deferred=false;
   if(diff)render();
   paint();
   if(dirty())schedule(50)
 }
 function mergeRemote(out){
   const result=mergeStride(config.base,doc(),out.data);
   if(result.conflicts.length){
     clash={rev:out.rev,remote:out.data,paths:result.conflicts};
     toast('Two devices changed the same data. Review it in Progress.');
     paint();return;
   }
   // Never replace the record backing an open form. A fresh request on close
   // also includes the changes the user may be typing right now.
   if(mod.open&&!same(result.data,doc())){deferred=true;paint();return}
   applied(out.data,result.data,out.rev)
 }
 function saved(){
   if(!config)return;
   changed=true;
   if(clash){clash=null;issue=''}
   if(!blocked&&issue!=='denied')schedule(750);
   paint()
 }
 async function sync(){
   clearTimeout(timer);
   if(!config||!fresh()||clash)return;
   if(running){changed=true;return}
   if(deferred&&mod.open)return;
   deferred=false;
   if(navigator.onLine===false){issue='offline';paint();return}
   running=true;changed=false;issue='';paint();
   const current=config, send=!!(current.base&&dirty()), outgoing=doc();
   try{
     const result=await ask(current,send?{op:'write',rev:current.rev,data:outgoing}:{op:'read',rev:current.rev});
     if(current!==config||!fresh())return;
     failures=0;
     if(result.kind==='snapshot')mergeRemote(result);
     else persist({...current,base:send?outgoing:current.base,rev:result.rev,checked:Date.now()})
   }catch(e){
     if(config===current){failures++;issue=Object.hasOwn(messages,e.message)?e.message:'network'}
   }finally{
     running=false;paint();
     if(config&&!blocked&&!clash&&!deferred&&!['older','denied','invalid','badreply','unsupported'].includes(issue))
       schedule(issue?Math.min(120000,4000*2**Math.min(5,failures)):(changed||dirty())?250:45000);
   }
 }
 function connect(){
   if(config||!fresh())return;
   dialog('Connect Google Sheets',`<p>In your private spreadsheet, open <b>Stride sync → Pair laptop</b> or <b>Pair phone</b>. Choose <b>Create pairing code</b> and paste the complete code below.</p>
    <form id="gs-form" autocomplete="off"><label>Private pairing code<input id="gs-token" type="password" required spellcheck="false" autocomplete="off" autocapitalize="none" placeholder="STRIDE1.…"></label>
    <div class="notice alert" hidden id="gs-error" role="alert"></div>
    <label class="shopping"><input type="checkbox" required>Sync my workouts, symptoms, check-ins, meals, measurements, profile and notes with this sheet. I trust this browser and site.</label>
    <button class="primary" type="submit">Connect & merge</button></form>
    <p class="small">The first sync combines existing records. You’ll be asked about conflicting edits. Keep the device code private. This browser will remember it.</p>${btn('backup','Download a local backup first','textbtn')}`,'Private training log');
   $('#gs-form').onsubmit=async e=>{
    e.preventDefault();e.stopPropagation();
    const form=e.target, button=form.querySelector('button[type=submit]'),msg=form.querySelector('#gs-error');
    button.disabled=true;button.textContent='Verifying connection…';msg.hidden=true;
    try{
     const c=parse($('#gs-token').value);
     const result=await ask(c,{op:'read',rev:-1});
     if(!form.isConnected||!mod.open)return;
     if(!fresh())throw Error('stale');
     if(result.kind!=='snapshot')throw Error('badreply');
     persist(c);close();failures=0;issue='';mergeRemote(result);
     if(!clash)toast(dirty()?'Connected. Sending your entries…':'Google Sheets connected');
     if(!clash)schedule(dirty()?80:45000)
    }catch(e){
     button.disabled=false;button.textContent='Connect & merge';
     msg.hidden=false;msg.textContent=messages[e.message]||messages.network
    }
   }
 }
 function details(){
  if(!config)return connect();
  dialog('Google Sheets sync',`<p>${esc(status())}</p><p>Paired as <b>${esc(config.device)}</b>. Stride pushes edits automatically and checks the sheet when you return or about every 45 seconds while visible. Keep this page open until it says <b>Synced</b>.</p>
   <p>Edit progress in Stride. The generated report tabs refresh from the saved log. You can lose manual changes to those tabs.</p>
   <p>Disconnecting removes the pairing code here and keeps your local log. To disable the code everywhere, choose <b>Stride sync → Revoke ${esc(config.device)}</b> in the spreadsheet.</p>
   <div class="stack tight">${btn('backup','Download backup','outline')+btn('gs-disconnect','Disconnect this browser','outline','',running)}</div>`)
 }
 function review(){
   if(!clash)return;
   const pick=(v,path)=>path.split('.').reduce((x,k)=>x?.[k],v);
   const show=v=>v===undefined?'No entry':v&&typeof v==='object'?v.actual+' of '+v.target+' · '+(v.effort||'Skipped')+' · Pain '+v.pain:String(v);
   const list=clash.paths.map(path=>{
     const parts=path.split('.'),last=parts.at(-1),label=parts[0]==='logs'?parts[1]+' · '+(parts[2]==='entries'?MOVES[last][0]:last):'Profile · '+last;
     return `<div class="gs-diff"><strong>${esc(label)}</strong><div>This device · ${esc(show(pick(doc(),path)))}</div><div>Google Sheets · ${esc(show(pick(clash.remote,path)))}</div></div>`
   }).join('');
   dialog('Review both versions',`<p>Choose which version to use for the differences below. All other changes are merged. Download a backup first if you want to keep both versions.</p>${list}
     <div class="stack tight">${btn('backup','Back up this device','textbtn')+btn('gs-local','Use this device for differences','primary')+btn('gs-remote','Use Sheets for differences','outline')}</div>`)
 }
 function resolve(choice){
   if(!clash||!fresh())return;
   const m=mergeStride(config.base,doc(),clash.remote,choice);
   close();applied(clash.remote,m.data,clash.rev);schedule(80)
 }
 document.addEventListener('click',e=>{
   const k=e.target.closest('[data-act]')?.dataset.act;
   if(!k?.startsWith('gs-'))return;
   if(k==='gs-progress'){go('Progress',clamp(today,0,83));return}
   if(k==='gs-connect')connect();
   if(k==='gs-details')details();
   if(k==='gs-now')sync();
   if(k==='gs-review')review();
   if(k==='gs-local'||k==='gs-remote')resolve(k.slice(3));
   if(k==='gs-disconnect')dialog('Disconnect this browser?',`<p>${dirty()?'There are local changes that may not have reached the sheet. ':''}Your log stays on this browser. Use the sheet menu to revoke the key as well.</p>${btn('gs-forget','Disconnect','primary fullbtn')}`);
   if(k==='gs-forget'&&fresh()){
    clearTimeout(timer);persist(null);clash=null;deferred=false;issue='';failures=0;close();render();toast('Disconnected. Local data kept.')
   }
 });
 mod.addEventListener('close',()=>{if(deferred&&!mod.open)schedule(50)});
 const visible=()=>{if(config&&!document.hidden&&!['denied','older','badreply'].includes(issue))schedule(350)};
 document.addEventListener('visibilitychange',()=>{
    if(document.hidden){if(!dirty())clearTimeout(timer)}
    else visible()
 });
 window.addEventListener('online',visible);
 window.addEventListener('focus',visible);
 window.addEventListener('storage',e=>{
   if(e.key===key&&e.newValue&&config&&disk!==e.newValue){
     // Repeated successful reads in another tab can update only the time.
     try{
       const next=JSON.parse(e.newValue);
       if(same({...config,checked:0},{...next,checked:0})){
         config.checked=next.checked;disk=e.newValue;paint();return
       }
     }catch{}
   }
   if((e.key===key||e.key===KEY||e.key===null)&&!unavailable)fresh()
 });
 function start(){
   try{
     disk=localStorage.getItem(key)||'';
     if(disk){
       const c=JSON.parse(disk);
       parse(['STRIDE1',c.device,c.id,c.secret].join('.'));
       if(c.base)validateBackup(c.base);
       if(!lastSaved){c.rev=-1;c.base=null;c.checked=0}
       config=c;
     }
   }catch{blocked=true;issue='browser'}
   paint();if(config)schedule(150)
 }
 return {paint,saved,start,connected:()=>!!config};
})();
StrideSheets.start();
