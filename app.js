'use strict';
const $=s=>document.querySelector(s),all=s=>[...document.querySelectorAll(s)];
const KEY='stride-local-v1:'+location.pathname.replace(/index\.html$/,'');
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const clamp=(n,a,b)=>Math.min(Math.max(n,a),b);
const localDate=()=>{const d=new Date(); return [d.getFullYear(),String(d.getMonth()+1).padStart(2,'0'),String(d.getDate()).padStart(2,'0')].join('-')};
const fmt=(s,opt={month:'short',day:'numeric'})=>new Date(s+'T12:00:00').toLocaleDateString('en-US',opt);
const longDate=s=>fmt(s,{weekday:'long',month:'long',day:'numeric'});
const icon=(k,n=19)=>`<svg aria-hidden="true" class="icon" width="${n}" height="${n}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.85" stroke-linecap="round" stroke-linejoin="round">${ICONS[k]||ICONS.Activity}</svg>`;
const btn=(act,content,cls='',label='',disabled=false)=>`<button type="button" class="${cls}" data-act="${act}" ${label?'aria-label="'+esc(label)+'" title="'+esc(label)+'"':''} ${disabled?'disabled':''}>${content}</button>`;
const badge=(k,color='mint')=>`<span class="badge ${color}">${icon(k,21)}</span>`;
const ext=(url,name)=>`<a href="${esc(url)}" target="_blank" rel="noopener noreferrer">${esc(name)} ${icon('ArrowUpRight',14)}</a>`;
const meta=(i,s)=>`<span class="meta">${icon(i,16)}${s}</span>`;
const typeIcon={Strength:'Dumbbell',Walking:'Footprints',Recovery:'Wind',Rest:'MoonStar'};
const typeColor={Strength:'mint',Walking:'sky',Recovery:'purple',Rest:'cream'};
const labels=['Breakfast','Lunch','Snack','Dinner'],foodIcons=['Sunrise','Soup','Apple','MoonStar'];
const tabs=[['Today','Sun'],['Plan','CalendarDays'],['Meals','Salad'],['Progress','ChartNoAxesColumn']];
const hasDayVideo=true;
const mod=$('#modal');
let today=dayOf(localDate()),idx=clamp(today,0,83),page='Today',planWeek=Math.floor(idx/7);
let profile={name:'',water:6},logs={},timerId=null,timerEnd=0,remaining=0,currentMove=0,toastId;
let lastSaved='',unavailable=false;
const record=(i=idx)=>logs[isoAt(i)]||{};
const entry=i=>logs[isoAt(i)]??={};
const current=()=>adjust(PLAN[idx],logs,today);
const summary=i=>aggregate(PLAN[i],record(i));
function warnStorage(){
 unavailable=true;
 $('#storage').innerHTML='Local saving is unavailable. Keep this tab open and download a backup from Progress before closing.'
}
try{
 lastSaved=localStorage.getItem(KEY)||'';
 if(lastSaved){const saved=JSON.parse(lastSaved);profile=saved.profile;logs=saved.logs}
 else{localStorage.setItem(KEY+'-test','1');localStorage.removeItem(KEY+'-test')}
}catch{warnStorage()}
function save(fromCloud=false){
 try{
  if(unavailable)return;
  if((localStorage.getItem(KEY)||'')!==lastSaved){
    unavailable=true;$('#storage').innerHTML='Another tab changed this log. Export a backup of this tab, then reload before continuing.';return
  }
  lastSaved=JSON.stringify({version:1,profile,logs});localStorage.setItem(KEY,lastSaved);
  if(!fromCloud)window.StrideSheets?.saved()
 }catch{warnStorage()}
}
function toast(s){$('#toast').textContent=s;$('#toast').hidden=false;clearTimeout(toastId);toastId=setTimeout(()=>$('#toast').hidden=true,3400)}
function close(){if(mod.open)mod.close();clearTimer();mod.innerHTML=''}
mod.addEventListener('cancel',()=>{clearTimer();mod.innerHTML=''});
mod.onclick=e=>{if(e.target===mod&&e.clientX!==0){const b=mod.getBoundingClientRect();if(e.clientX<b.left||e.clientX>b.right||e.clientY<b.top||e.clientY>b.bottom)close()}};
function dialog(title,body,kicker='',cls=''){
 clearTimer();
 mod.className=cls;
 mod.innerHTML=`<div class="dialog-head"><div>${kicker?'<div class="eyebrow">'+kicker+'</div>':''}<h2 id="dialogTitle">${title}</h2></div>${btn('close',icon('X',22),'round','Close')}</div><div class="dialog-body">${body}</div>`;
 if(!mod.open)mod.showModal();
 mod.scrollTop=0
}
function go(dest,i=idx){
 close();idx=clamp(i,0,83);page=dest;planWeek=Math.floor(idx/7);render();window.scrollTo(0,0)
}
function heading(title,tag,side=''){
 return `<div class="heading"><div><div class="eyebrow">${tag}</div><h1>${title}</h1></div>${side}</div>`
}
function milestone(){
 const left=dayOf(EVENT)-today;
 return btn('goals',icon('Flag',18)+`<span>${left>0?'<b>'+left+(left===1?' day':' days')+'</b> to wedding':left===0?'Wedding day':'12-week goal'}</span>`,'milestone')
}
function render(){
 $('#top').innerHTML=`<div class="wrap bar">${btn('tab:Today','<img alt="" src="assets/mark.svg">Stride','brand','Stride home')}<nav aria-label="Main">${tabs.map(([t,k])=>btn('tab:'+t,icon(k,18)+t,'navbtn '+(page===t?'selected':''))).join('')}</nav><div class="tools"><span id="sheetSignal"></span>${btn('guide',icon('CircleHelp',21),'help','Training guide') }${btn('settings',profile.name?esc([...profile.name][0].toUpperCase()):icon('UserRound',20),'avatar','Profile and settings')}</div></div>`;
 $('#top .selected')?.setAttribute('aria-current','page');
 $('#main').className='wrap';
 $('#main').innerHTML=(page==='Today'?dashboard:page==='Plan'?calendar:page==='Meals'?food:progress)();
 $('#foot').innerHTML=`<div class="wrap foot"><span id="syncFoot">${meta('LockKeyhole',unavailable?'Temporary session':'Saved in this browser')}</span><div>${btn('guide','Safety & sources','textbtn')}${btn('backup','Back up data','textbtn')}</div></div>`;
 window.StrideSheets?.paint();
}
function dateRange(w){const start=isoAt(w*7),end=isoAt(w*7+6);return fmt(start)+' – '+(start.slice(0,7)===end.slice(0,7)?Number(end.slice(-2)):fmt(end))}
function arrows(w,act){
 return `<div class="inline">${btn(act+':-1',icon('ChevronLeft',18),'arrow','Previous week',w===0)}${btn(act+':1',icon('ChevronRight',18),'arrow','Next week',w===11)}</div>`
}
function dayStrip(w){
 return `<div class="days">${PLAN.slice(w*7,w*7+7).map(d=>{
  const s=summary(d.index);
  const cls=d.index===idx?'chosen':d.index===today?'realday':'';
  return btn('date:'+d.index,`<small>${fmt(d.date,{weekday:'short'}).slice(0,2)}</small><b>${Number(d.date.slice(-2))}</b><i class="${s.status==='Complete'?'full':s.active?'some':d.items.length?'on':''}"></i>`,cls,longDate(d.date)+' · '+d.title+' · '+s.status)
 }).join('')}</div>`
}
function weekly(w){
 const week=PLAN.slice(w*7,w*7+7), active=week.filter(d=>d.items.length);
 const done=active.filter(d=>summary(d.index).status==='Complete').length, partial=active.filter(d=>summary(d.index).active).length-done;
 return `<section class="card week"><div class="row"><h2>Week ${w+1} <span class="muted light">of 12</span></h2>${arrows(w,'week')}</div><div class="muted small">${dateRange(w)} · ${PHASES[w]}</div>${dayStrip(w)}<div class="weekend"><div class="row small"><b>${done} of ${active.length} sessions complete</b>${partial?'<span>'+partial+' partial</span>':'<span class="muted">'+Math.round(100*done/active.length)+'%</span>'}</div><div class="track"><i style="width:${100*done/active.length}%"></i></div></div>${btn('tab:Plan','View training plan'+icon('ArrowRight',17),'textbtn')}</section>`
}
function hero(d,s){
 const future=idx>today,held=d.hold>=0;
 const label=held?'Review pause':!d.items.length?'Recovery tips':future?'Preview session':s.logged===s.total?'Review session':s.logged?'Resume workout':'Start workout';
 const action=held?'hold':!d.items.length?'rest':future?'preview':s.logged===s.total?'finish':'start';
 return `<section class="hero"><div class="eyebrow">${icon(typeIcon[d.type],17)} ${d.type}<i></i>Day ${String(idx+1).padStart(2,'0')}</div><h2>${d.title}</h2>
 <div class="spec">${d.items.length?meta('Clock3',d.minutes+' min')+meta('Layers',s.total+' exercises'):meta('Heart','No workout scheduled')}</div>
 ${btn(action,icon(action==='start'||action==='preview'?'Play':held?'ShieldCheck':'ArrowRight',18)+label,'primary lime')}</section>`
}
function exerciseRow(x,j,l){
 const rec=l.entries?.[x.id],state=rec?rec.actual>=x.target?'done':rec.actual===0?'skip':'part':'';
 const actual=rec?rec.actual+' / '+x.target+' '+x.unit:x.prescription;
 return `<div class="move row">
 ${btn('demo:'+j,motion(x.video,false)+icon('Play',10),'thumb','Watch '+x.name+' demo')}
 ${btn('log:'+j,`<strong>${x.name}</strong><span class="muted">${x.area} <i>·</i> ${actual}</span>`,'moveinfo')}
 ${rec?'<span class="result '+state+'">'+(state==='done'?'Done':state==='part'?'Partial':'Skipped')+'</span>':''}
 ${btn('log:'+j,icon(rec?'Pencil':idx>today?'ChevronRight':'Plus',17),'round',rec?'Edit '+x.name:idx>today?'View '+x.name:'Log '+x.name)}
 </div>`
}
function notes(d,s){
 if(!d.items.length)return `<section class="card pad"><h2>${idx===37?'Enjoy your wedding':'Time to recover'}</h2><p>${idx===37?'Be present, eat regular meals and enjoy the celebration.':'Keep your day easy. A little comfortable movement is optional. Let your muscles recover before the next session.'}</p>${btn('checkin','Log a check-in','outline','',idx>today)}</section>`;
 return `<section class="card list" id="moves"><div class="row sectionhead"><div><h2>Workout breakdown</h2><div class="muted small">${s.logged} of ${s.total} logged · Tap a picture for a demo</div></div>${btn('checkin',icon('SlidersHorizontal',16)+'Check-in','outline compact','Daily check-in',idx>today)}</div>
 ${d.reason?`<div class="notice ${d.hold>=0?'alert':''}">${icon(d.hold>=0?'ShieldCheck':'Activity',17)} <span>${d.reason}</span></div>`:''}
 ${idx===0&&hasDayVideo&&d.hold<0?btn('followAlong',icon('CirclePlay',21)+'Follow along with Day 1'+ '<span>28 min</span>','follow'):''}
 ${d.items.map((x,j)=>exerciseRow(x,j,record())).join('')}
 <div class="row listfoot">${btn('how','How targets adjust','textbtn')}${btn('finish',s.logged===s.total?'Review log':'Finish session','primary compact','',idx>today)}</div></section>`
}
function counter(key,k,color,name,sub){
 let n=record()[key]||0;
 return `<div class="habit">${badge(k,color)}<div><b>${name}</b><div class="muted small">${n} ${sub}</div></div><div class="inline">${btn('count:'+key+':-1',icon('Minus',15),'round mini','Remove one '+name,!n||idx>today)}${btn('count:'+key+':1',icon('Plus',15),'round mini','Add one '+name,idx>today||n>=48)}</div></div>`
}
function habits(){
 const l=record();
 return `<section class="card pad habits"><div class="row"><h2>Daily habits</h2>${btn('checkin',icon('Pencil',16),'arrow','Edit check-in',idx>today)}</div>
 ${counter('water','GlassWater','sky','Hydration','/ '+profile.water+' glasses')}
 ${counter('breaks','Footprints','cream','Desk breaks','/ 3 short walks')}
 <div class="habit">${badge('MoonStar','purple')}<div><b>Sleep</b><div class="muted small">${l.sleep!=null?l.sleep+' hours':'Aim for 7–8 hours'}</div></div>${btn('checkin',l.sleep!=null?'Edit':'Log','textbtn','Enter sleep',idx>today)}</div>
 <div class="habit">${badge('Zap')}<div><b>Energy</b><div class="muted small">${l.energy||'How do you feel?'}</div></div>${btn('checkin',l.energy?'Edit':'Log','textbtn','Record energy',idx>today)}</div></section>`
}
function menu(){return MEALS[idx%7]}
function foodQuick(){
 const m=menu(),eaten=record().meals||[],j=m.findIndex((_,i)=>!eaten.includes(i));
 return `<section class="card pad"><div class="row"><h2>Meal plan</h2><span class="muted small">${eaten.length} / 4</span></div>
 ${j>=0?`<div class="habit">${badge(foodIcons[j],'cream')}<div><b>${m[j].name}</b><div class="muted small">${labels[j]} · ${m[j].mins} min</div></div>${btn('recipe:'+j,icon('ChevronRight',17),'arrow','Read recipe')}</div>`:'<p>All four meals logged.</p>'}
 ${btn('tab:Meals','See all meals'+icon('ArrowRight',16),'textbtn')}</section>`
}
function dashboard(){
 const d=current(),s=summary(idx),isNow=idx===today;
 let name=esc(profile.name);
 const title=isNow?(name?'Good '+(new Date().getHours()<12?'morning':new Date().getHours()<17?'afternoon':'evening')+', '+name:'Today’s plan'):idx>today?'Upcoming workout':'Training history';
 return heading(title,longDate(d.date),isNow?milestone():btn('tab:Today',icon('CalendarClock',17)+'Back to today','outline'))+
 (today<0||today>83?'<div class="notice">This calendar runs from December 23, 2026 to March 16, 2027. You’re viewing the nearest plan date.</div>':'')+
 `<div class="dash">${hero(d,s)}${weekly(d.week-1)}<div class="left">${notes(d,s)}</div><aside>${habits()}${foodQuick()}<section class="card pad tip"><h3>${icon('ShieldCheck',19)} Train comfortably</h3><p>Leave two or three good reps in reserve. Stop if you feel pain. Never train through a sore knee or back.</p>${btn('guide','Read safety guide'+icon('ArrowRight',16),'textbtn')}</section></aside></div>`
}


function calendar(){
 const w=planWeek,week=PLAN.slice(w*7,w*7+7);
 return heading('Training plan','12 weeks · Dec 23, 2026 – Mar 16, 2027',btn('goals',icon('Target',18)+'My goals','outline'))+`<div class="twocol"><section class="card pad">
 <div class="row"><h2>Week ${w+1} · ${PHASES[w]}</h2>${arrows(w,'plan')}</div><p class="muted small">${dateRange(w)} · ${week.filter(d=>d.items.length).length} active days · Tap a day to open it</p>
 ${week.map(d=>{
  const s=summary(d.index),actual=adjust(d,logs,today);
  return btn('open:'+d.index,`<span class="caldate"><span>${fmt(d.date,{weekday:'short'})}</span><b>${Number(d.date.slice(-2))}</b></span>
  ${badge(typeIcon[d.type],typeColor[d.type])}<span class="grow"><strong>${d.title}</strong><span>${d.type}${d.items.length?' · '+actual.minutes+' min':''}${actual.hold>=0&&d.items.length?' · Paused':actual.changed?' · Adjusted':''}</span></span>
  <span class="small">${d.index===today?'Today':s.logged?s.status:''}</span>${icon('ChevronRight',16)}`,'calrow '+(d.index===today?'now':''))
 }).join('')}
 </section><aside><section class="card pad"><h2>Jump to week</h2><div class="weeks">${PHASES.map((s,i)=>btn('choose:'+i,(i+1)+'',i===w?'active':'',s)).join('')}</div>
 <p class="small">Each week starts on Wednesday. Week 6 leaves both celebration days free.</p>
 ${btn('weeknow','Current week'+icon('ArrowRight',16),'textbtn')}</section>
 <section class="card pad"><h2>Training rhythm</h2><p>Weeks 1–2 include two strength sessions, two walks and a mobility day. A third strength day replaces mobility in weeks 3–4 and 7–12.</p><p>Weeks 5–6 ease the load. Keep moving comfortably and leave missed work behind.</p>${btn('how','How targets adjust'+icon('ArrowRight',16),'textbtn')}</section></aside></div>`
}
function food(){
 const m=menu(),eaten=record().meals||[],total=m.reduce((a,x)=>a+x.protein,0),logged=m.reduce((a,x,i)=>a+(eaten.includes(i)?x.protein:0),0);
 return heading('Meal plan',longDate(isoAt(idx)),btn('foodguide',icon('BookOpen',17)+'Food guide','outline'))+`<div class="twocol">
 <section class="card pad"><div class="row"><h2>Indian vegetarian</h2>${arrows(Math.floor(idx/7),'week')}</div><p class="muted small">No eggs, onion or garlic · Includes dairy</p>
 ${dayStrip(Math.floor(idx/7))}
 <div class="row small"><b>${eaten.length} of 4 meals logged</b><span>Est. protein ${logged} / ${total} g</span></div>
 <div class="track"><i style="width:${100*logged/total}%"></i></div><div class="menu">
 ${m.map((r,j)=>`<div class="row meal">
 ${btn('recipe:'+j,badge(foodIcons[j],['cream','mint','sky','purple'][j])+`<span><small>${labels[j]}</small><strong>${r.name}</strong><span>${r.mins} min · About ${r.protein} g protein</span></span>`,'foodlink')}
 ${btn('eat:'+j,icon(eaten.includes(j)?'Check':'Plus',18),'round '+(eaten.includes(j)?'checked':''),eaten.includes(j)?'Undo meal':'Log meal',idx>today)}
 </div>`).join('')}</div><div class="muted small">Tap a meal for portions and cooking steps. Use + after eating. Estimates assume the listed portions.</div></section>
 <aside><section class="card pad"><h2>Prep ahead</h2><p>Keep plain rotis, cooked grains and beans on hand. Quick times assume the listed cooked ingredients are ready.</p>${btn('shopping',icon('ListChecks',18)+'Ingredient checklist','outline')}</section><section class="card pad tip"><h2>Craving a snack?</h2><p>${FOOD_NOTES[7]}</p><p>Trade one soda for sparkling water with lime. Put lunch on your calendar before work fills the day.</p>${btn('foodguide','Portions, swaps & safety'+icon('ArrowRight',15),'textbtn')}</section>${habits()}</aside></div>`
}
function recipe(j){
 const r=menu()[j],logged=record().meals?.includes(j);
 dialog(r.name,`<div class="spec">${meta('Clock3',r.mins+' min')+meta('UserRound','Serves 1')+meta('Leaf','About '+r.protein+' g protein')}</div>
 <h3>What you’ll need</h3><ul>${r.ingredients.map(s=>'<li>'+esc(s)+'</li>').join('')}</ul>
 <h3>Method</h3><ol>${r.steps.map(s=>'<li>'+esc(s)+'</li>').join('')}</ol>
 <p class="muted small">Use plain products free of egg, meat, fish, onion and garlic. Cooked staples are assumed ready. See the food guide for storage, swaps and estimates.</p>
 ${btn('eat:'+j,logged?'Undo meal log':'Log this meal','primary fullbtn','',idx>today)}`,labels[j])
}
function shopping(){

 dialog('Ingredient checklist',`<p>For one person across all four recipes. Repeat ingredients are listed separately by meal.</p>${menu().map((m,j)=>`<h3>${m.name}</h3>${m.ingredients.map((s,k)=>`<label class="shopping"><input type="checkbox" data-shop="${j*100+k}" ${record().shop?.includes(j*100+k)?'checked':''}>${esc(s)}</label>`).join('')}`).join('')}`,longDate(isoAt(idx)))
}
function foodGuide(){
 dialog('Your food guide',FOOD_NOTES.map(p=>'<p>'+esc(p)+'</p>').join('')+`<p>A glass here means about 237 ml. Six to eight glasses of fluid is a general guide. Drink regularly, adjusting for thirst, heat, exercise and medical advice.</p><details><summary>Nutrition & safety references</summary>${[...FOOD_SOURCES,{name:'NHS · Hydration',url:'https://www.nhs.uk/live-well/eat-well/food-guidelines-and-food-labels/water-drinks-nutrition/'}].map(x=>'<p>'+ext(x.url,x.name)+'</p>').join('')}</details>`)
}
function progress(){
 const rows=PLAN.filter(d=>d.index<=today),sessions=rows.filter(d=>summary(d.index).active),done=sessions.filter(d=>summary(d.index).status==='Complete').length;
 const minutes=rows.reduce((a,d)=>a+(record(d.index).minutes||0),0);
 const history=rows.filter(d=>{const l=record(d.index);return summary(d.index).logged||l.weight||l.waist||l.minutes!=null||l.notes||l.pain||l.energy}).reverse();
 const latest=key=>history.find(d=>record(d.index)[key]!=null);
 const card=(k,label,n,unit)=>`<div class="card stat">${icon(k,20)}<strong>${n} <small>${unit}</small></strong><span>${label}</span></div>`;
 const bars=PHASES.map((_,w)=>{const ds=PLAN.slice(w*7,w*7+7),full=ds.filter(d=>summary(d.index).status==='Complete').length,part=ds.filter(d=>summary(d.index).active).length-full;
  return btn('chart:'+w,`<span class="bartrack"><i style="height:${100*full/5}%"></i><em style="height:${100*part/5}%"></em></span><small>${w+1}</small>`,'barcol',`Week ${w+1}, ${full} complete, ${part} partial`)}).join('');
 return heading('Your progress','Training log · 12 weeks',btn('excel',icon('FileSpreadsheet',18)+'Export Excel','primary'))+
 `<section id="syncPanel" class="card" aria-label="Google Sheets sync"><p>Loading sync. If this stays visible, refresh or check that sync.js was uploaded.</p></section><div class="stats">${card('CircleCheck','Sessions complete',done,'/ 58')+card('Clock3','Time logged',minutes,'min')+card('Scale','Latest weight',latest('weight')?record(latest('weight').index).weight:'—','kg')+card('Ruler','Latest waist',latest('waist')?record(latest('waist').index).waist:'—','cm')}</div>
 <div class="twocol"><div class="stack"><section class="card pad"><div class="row"><h2>Weekly activity</h2><span class="small muted">Sessions</span></div><div class="graph">${bars}</div><div class="legend small"><span>Complete</span><span>Partial or in progress</span></div>
 <p class="muted small">Each bar holds five sessions. Week 6 has three planned. Tap a week to see details. Minutes come from your session summaries.</p></section>
 ${movementHistory()}<section class="card pad"><div class="row"><h2>History</h2>${btn('todaycheck','Log today','textbtn','',today<0||today>83)}</div>
 ${history.length?history.map(d=>{
  const l=record(d.index),s=summary(d.index);
  return btn('open:'+d.index,`<span class="grow"><strong>${fmt(d.date)} · ${d.title}</strong><span>${[s.logged?s.status:'Check-in',l.minutes!=null?l.minutes+' min':'',l.weight?l.weight+' kg':'',l.waist?l.waist+' cm':'',s.pain!=='None'?'Pain reported':''].filter(Boolean).join(' · ')}</span></span>${icon('ChevronRight',17)}`,'calrow')
 }).join(''):'<p>Log your first movement or check-in to start a history. A partial workout counts as activity.</p>'}</section></div>
 <aside><section class="card pad"><h2>Keep a copy</h2><p>Keep a backup before pairing or changing devices. If sync is off, only this browser holds your log. Disconnect sync before restoring a backup.</p>
 <div class="stack tight">${btn('backup',icon('Download',17)+'Download backup','outline')+btn('import',icon('Upload',17)+'Restore backup','outline')}</div>
 <p class="muted small">Use JSON for transfers and Excel for reports. Excel edits stay in Excel. Keep backups and exports private.</p></section>
 <section class="card pad"><h2>Measure what matters</h2><p>Compare your steady reps, comfortable walking time and how your clothes fit. Weighing in is optional. Pick the same time of day each week.</p>${btn('goals','Training goals'+icon('ArrowRight',16),'textbtn')}</section></aside></div>`
}


function num(id,title,value,min,max,step=1,required=false){
 return `<label>${title}<input id="${id}" name="${id}" type="number" inputmode="${step===1?'numeric':'decimal'}" min="${min}" max="${max}" step="${step}" value="${esc(value)}" ${required?'required':''}></label>`
}
function options(name,title,list,selected){
 return `<fieldset><legend>${title}</legend><div class="options">${list.map(s=>`<label><input type="radio" name="${name}" value="${s}" ${selected===s?'checked':''}><span>${s}</span></label>`).join('')}</div></fieldset>`
}
const submit=label=>`<button type="submit" class="primary fullbtn">${label}${icon('ArrowRight',17)}</button>`;
const painHint=`<div id="painHint" class="notice alert" hidden>Stop now and rest. Log only what you completed. Seek medical advice for persistent or recurring pain.</div>`;
const safetyText=`<p>Stop if you feel pain, dizziness or unusual shortness of breath. Speak with a clinician or physical therapist before training through persistent knee or back problems.</p><p>Get urgent care if your knee locks, gives way, is badly swollen or cannot bear weight. Severe sudden or rapidly worsening back pain needs urgent assessment.</p><p>Seek emergency help for chest pain, fainting, or back pain with new bladder or bowel changes, numbness around the groin or weakness in both legs.</p>`;
function checkin(){
 if(idx>today)return;
 const l=record();
 dialog('Daily check-in',`<form id="check">${options('energy','Energy right now',['Low','Okay','High'],l.energy)}
 ${options('pain','Any pain today?',PAIN,l.pain||'None')}${painHint}
 <div class="fields">${num('sleep','Sleep · hours',l.sleep,0,24,0.5)+num('water','Fluids · glasses',l.water,0,48)+num('weight','Weight · kg',l.weight,20,350,0.1)+num('waist','Waist · cm',l.waist,30,260,0.1)}</div>
 <p class="small muted">Measurements are optional. Low energy reduces the main work. Pain pauses your sessions. A desk break can be a two-minute walk.</p>
 <label>Notes<textarea name="notes" maxlength="400" placeholder="What felt good? What got in the way?">${esc(l.notes)}</textarea></label>
 ${submit('Save check-in')}</form>`,longDate(isoAt(idx)));
 syncPain()
}
function settings(){
 dialog('Profile & settings',`<form id="profile"><label>First name (optional)<input name="name" maxlength="25" autocomplete="given-name" placeholder="Personalize your greeting" value="${esc(profile.name)}"></label>
 ${num('water','Daily fluid reminder · glasses',profile.water,1,16,1,true)}
 <p>One glass is about 237 ml. Count water and other drinks. Adjust to your needs and medical advice.</p>
 ${submit('Save preferences')}</form><p>Stride stores a local log and, if you connect Google Sheets through Progress, syncs it to that sheet. If other people use your browser profile, they can see them. Back up regularly.</p>
 <div class="row">${btn('backup','Download backup','textbtn')}${btn('import','Restore backup','textbtn')}</div>`)
}
function preflight(){
 const d=current(),l=record();
 if(d.hold>=0)return hold();
 if(!d.items.length)return rest();
 if(idx>today)return preview();
 dialog('Ready to move?',`<form id="ready">
 <div class="spec">${meta('Clock3',d.minutes+' min')+meta('Layers',d.items.length+' exercises')}</div>
 ${options('energy','How’s your energy?',['Low','Okay','High'],l.energy||'Okay')}
 ${options('pain','Any pain before you start?',PAIN,l.pain||'None')}${painHint}
 <p class="small">Start gently and stop for pain. Rest 60–90 seconds between strength sets or longer as needed. Keep two or three reps in reserve. No need to match the video pace.</p>
 ${d.items.some(x=>x.video==='walk')?'<p class="small">Watch demos before walking. Use the safety clip and 0% incline on a treadmill. Stop the belt before using your phone.</p>':''}
 ${submit('Begin session')}</form>`,d.title)
}
function hold(){
 const d=current();
 dialog('Pause for recovery',`<div class="notice alert">A pain report on ${d.hold>=0?fmt(isoAt(d.hold)):'this day'} paused your training. Skip painful movements and rest today.</div>
 ${safetyText}
 ${d.hold>=0&&d.hold<idx&&idx<=today?`<form id="resume"><label class="shopping"><input required type="checkbox">I feel comfortable again and have medical guidance if needed.</label>${submit('Resume with lighter targets')}</form>`:'<p>You can reassess on a later day. Use the original log to correct a mistaken entry.</p>'}
 ${btn('guide','Safety & sources','textbtn')}`)
}
function preview(){
 const d=current();
 dialog(d.title,`<p>${longDate(d.date)} · ${d.minutes} min. This is a preview. Targets may change when you log earlier sessions.</p>
 ${d.items.map((x,j)=>btn('demo:'+j,`<span class="grow"><strong>${x.name}</strong><span>${x.prescription}</span></span>${icon('CirclePlay',19)}`,'calrow')).join('')}`)
}
function rest(){
 dialog('A day to recover',`<p>There’s no workout to make up. Keep meals regular, take short desk breaks if comfortable and protect your usual 7–8 hours of sleep.</p><p>Gentle walking is optional. If you have symptoms, follow your clinician’s advice.</p>${btn('tab:Meals','View meals','primary fullbtn')}`)
}
function demoArea(x){
 const v=VIDEOS[x.video];
 return `<div class="stage" id="stage">${motion(x.video,true)}${btn('play:'+x.video,icon('Play',14)+'Watch video','videobtn')}</div>
 <div class="row source"><span>Demo by ${esc(v.by)}</span>${ext(v.url,'YouTube')}</div>`
}
function technique(x){
 return `<p class="cue">${x.cue}</p><details><summary>Make it easier</summary><p>${x.easier} Stop for pain. If you change movements, record the original move as skipped and note the alternative in your check-in.</p></details>`
}
function showDemo(j){
 const d=current(),x=d.items[j];
 dialog(x.name,demoArea(x)+`<h3>${x.prescription} · ${x.area}</h3>`+technique(x)+`<p class="small muted">Follow your own plan for reps and time. Preview while stationary. Internet is required for the external video.</p>${btn('log:'+j,'Log exercise','primary fullbtn','',idx>today)}`,x.stage)
}
function followAlong(){
 if(current().hold>=0)return hold();
 dialog('Full-body foundations',`<div class="film"><video playsinline controls preload="metadata" aria-label="Day 1 exercise illustrations with cues and countdowns" src="assets/Stride_Day_1.mp4">Download the MP4 to play this session.</video></div>
 <p class="small">This 28-minute video follows Day 1’s original targets. Use the lower targets if your check-in has reduced them. Pause for extra rest and stop if anything hurts. All cues appear on screen.</p>
 <p class="small">Record each movement using the + buttons after watching. Stop the treadmill before touching your device.</p>
 <div class="row"><a href="assets/Stride_Day_1.mp4" download>Save video ${icon('Download',16)}</a>${btn('close','Back to log','outline compact')}</div>`,'Day 01 · Follow along','videoDialog')
}

function playVideo(key){
 const v=VIDEOS[key];
 if(!v)return;
 const id=new URL(v.url).searchParams.get('v');
 if(!['https:','http:'].includes(location.protocol)){window.open(v.url,'_blank','noopener,noreferrer');return}
 $('#stage').innerHTML=`<iframe src="https://www.youtube-nocookie.com/embed/${id}?playsinline=1&autoplay=1" title="${esc(v.name)}" allow="autoplay; encrypted-media; picture-in-picture" allowfullscreen></iframe>`;
 $('.source span').textContent='If unavailable, open on YouTube'
}
function clearTimer(){clearInterval(timerId);timerId=null;timerEnd=0}
function timerTick(){
 if(!$('#time'))return clearTimer();
 if(timerEnd)remaining=Math.max(0,Math.ceil((timerEnd-Date.now())/1000));
 $('#time').textContent=String(Math.floor(remaining/60)).padStart(2,'0')+':'+String(remaining%60).padStart(2,'0');
 if(!remaining){clearTimer();$('#time').textContent='Done'}
 $('#run').innerHTML=timerId?icon('Pause',15)+'Pause':icon('Play',15)+(remaining?'Start':'Repeat')
}
let duration;
function setTime(n){clearTimer();duration=n;remaining=n;timerTick()}
function runTimer(){
 if(timerId){timerTick();clearTimer()}
 else{if(!remaining)remaining=duration;timerEnd=Date.now()+remaining*1000;timerId=setInterval(timerTick,250)}
 timerTick()
}
function syncPain(){
 const v=$('#modal [name=pain]:checked')?.value;
 if(!v||!$('#painHint'))return;
 const stop=v!=='None';$('#painHint').hidden=!stop;
 if(stop)clearTimer();
 if($('#run')){$('#run').disabled=stop;timerTick()}
 const sub=$('#modal [type=submit]');
 if(sub&&sub.closest('form').id!=='check'){
  if(!sub.dataset.original)sub.dataset.original=sub.innerHTML;
  sub.innerHTML=stop?'Save & pause':sub.dataset.original
 }
}
function logMove(j,guided=false){
 if(idx>today)return showDemo(j);
 const d=current(),x=d.items[j],rec=record().entries?.[x.id];
 if(d.hold>=0&&!rec)return hold();
 currentMove=j;
 const timed=x.unit.includes('sec')||x.unit==='min';
 const secs=timed?x.n*(x.unit==='min'?60:1):60;
 const side=x.unit.includes('side');
 dialog(x.name,`${demoArea(x)}
 <div class="row target"><h3>${x.prescription}</h3><span class="muted small">${x.area}</span></div>
 ${technique(x)}
 <div class="timer"><span>${timed?'Work timer'+(side?' / side':x.sets>1?' / set':''):'Rest timer'}</span><b id="time"></b>
 <button type="button" class="outline compact" data-act="timer" id="run"></button>
 ${btn('reset',icon('RotateCcw',16),'arrow','Reset timer')}</div>
 <form id="move" data-guided="${guided?'yes':'no'}">
 <div class="row fieldrow">${num('actual','Total done · '+x.unit,rec?.actual,0,999,1,true)}
 ${btn('amount:'+x.target,'Full '+x.target,'outline compact')+btn('amount:0','Skip','outline compact')}</div>
 <p class="small muted counthelp">${side?'Enter the smaller side’s total across all sets.':'Add up all sets.'} Partial is fine. Enter 0 to skip.</p>
 ${options('effort','Effort',EFFORT,rec?.effort||'Steady')}
 ${options('pain','Any pain?',PAIN,rec?.pain||'None')}${painHint}
 ${submit(guided?'Save & continue':'Save exercise')}
 ${rec?btn('clearentry:'+j,'Remove this entry','textbtn centered'):''}</form>`,`${x.stage} · ${j+1} of ${d.items.length}`,'workout');
 setTime(secs);syncPain()
}
function nextMove(){
 const d=current();
 const j=d.items.findIndex(x=>!record().entries?.[x.id]);
 if(d.hold>=0)return hold();
 if(j===-1)return finish();
 logMove(j,true)
}
function finish(){
 if(idx>today)return;
 const d=current(),l=record(),s=summary(idx),unlogged=s.total-s.logged;
 dialog('Session summary',`<form id="finish"><div class="notice">${s.done} of ${s.total} targets met · ${s.logged} logged</div>
 ${unlogged?`<p>${unlogged} exercises are still unlogged. You can leave them blank or mark the rest as skipped.</p><label class="shopping"><input name="skip" type="checkbox">Record remaining exercises as zero</label>`:''}
 ${num('minutes','Actual workout minutes',l.minutes,0,600,1,true)}
 ${options('effort','Overall effort',EFFORT,l.effort||s.effort||'Steady')}
 <label>Session notes<textarea name="notes" maxlength="400" placeholder="What would you like to remember?">${esc(l.notes)}</textarea></label>
 ${submit('Save session')}</form>${unlogged&&d.hold<0?btn('next','Continue logging','textbtn centered'):''}`,d.title)
}
function completed(){
 const next=PLAN.slice(idx+1).find(d=>d.items.length),s=summary(idx);
 const d=next&&adjust(next,logs,today);
 dialog('Session saved',`<div class="notice">${s.status} · ${s.done} of ${s.total} targets met · ${record().minutes} min</div>
 ${d?`<h3>Next up · ${fmt(d.date)}</h3><p>${d.title} · ${d.hold>=0?'Paused':d.minutes+' min'}</p><p>${d.reason||'Keep the planned pace. Rest days stay free.'}</p>`:'<p>You’ve reached the last training day. Use Progress to review your log.</p>'}
 ${btn('tab:Progress','View progress','primary fullbtn')}`)
}


function goals(){
 dialog('Your training goals',`<p>Build a regular habit before January 29. Aim for five comfortable sessions each full week, feel steadier on walks and improve your push-up and squat control. Ease back in the week before your wedding.</p>
 <h3>Keep weight in perspective</h3><p>Rapid pre-wedding weight loss can work against strength and energy. Eat consistently. Use the optional waist and weight log for trends. Discuss any major weight goal with a registered dietitian or clinician first.</p>
 <p>Core work builds strength. Visible abs depend on many factors and you can’t target belly fat with a specific exercise. Body-type labels don’t set the plan. Energy, libido and body changes vary.</p>
 <h3>Keep building</h3><p>After the break, work gradually toward 150 minutes of moderate aerobic activity per week, plus at least two strength days. Easy recovery walks may be below moderate effort. Add short brisk walks on desk breaks as tolerated. One option is a 10-minute walk after two meals most days, gradually building up as comfortable.</p>
 <p>Bodyweight back work here focuses on control and posture. To increase pulling strength beyond this block, discuss a suitable resistance exercise with a trainer or physical therapist.</p>${btn('how','How the plan adjusts','textbtn')}`,'Milestone · January 29, 2027')
}
function how(){
 dialog('How targets adjust',`<p>Every date starts with a baseline. The calendar shows estimates for future days. Targets are saved as you log each move.</p>
 <h3>After a comfortable set</h3><p>Steady efforts track the weekly plan. A full, easy effort can add up to one rep per set, two seconds per hold or three walking minutes next time. Recovery and wedding weeks have gentler limits.</p>
 <h3>After a hard or incomplete day</h3><p>The next session’s main work drops by about a fifth. A recently missed target can lower the same movement further, based on how much you did. Warm-ups and cool-downs stay intact. Missed volume never carries over.</p>
 <h3>Low energy or pain</h3><p>Low energy reduces the work. Reporting pain pauses training until you reassess on a later day. There’s no automatic clearance. Resume only when comfortable and after any necessary medical evaluation.</p>
 <p>A week away from activity resets current targets toward the starting level. The plan ends March 16. Review the progress log before choosing your next block.</p>`)
}
function guide(){
 const sources=[
 ['CDC · Activity guidelines','https://www.cdc.gov/physical-activity-basics/guidelines/adults.html'],
 ['CDC · Gradual weight changes','https://www.cdc.gov/healthy-weight-growth/losing-weight/'],
 ['AAOS · Knee conditioning','https://orthoinfo.aaos.org/en/recovery/knee-conditioning-program/'],
 ['AAOS · Spine conditioning','https://orthoinfo.aaos.org/en/recovery/spine-conditioning-program/'],
 ['American Heart Association · Warm-up and cool-down','https://www.heart.org/en/healthy-living/exercise-and-physical-activity/fitness-basics/warm-up-cool-down'],
 ['NHS · Back pain','https://www.nhs.uk/conditions/back-pain/'],
 ['NHS · Knee pain','https://www.nhs.uk/symptoms/knee-pain/']];
 dialog('Training guide',`<h3>Before you begin</h3><p>This is a general fitness plan. If you have current, recurring or unexplained back or knee symptoms, get advice from a clinician or physical therapist before starting.</p>
 <p>Watch the demonstration before moving. Use the targets shown here. Keep movements controlled and breathe normally. Take 60–90 seconds between strength sets or longer if needed. Stop well before your form breaks down.</p>
 <p>Walk at 0% incline with the safety clip attached. Use a speed that lets you speak in sentences. Stop the treadmill completely before logging. A level walk on the ground also works.</p>
 <h3>When to stop</h3>${safetyText}
 <h3>How to log</h3><p>Use Start workout for guided steps, or tap a movement to log it directly. The timer is optional. Save actual reps or minutes for each exercise, then enter session minutes separately. For uneven sides, log the lower total.</p>
 <p>Targets follow your recent performance. If time is tight, do less and log what you managed. You can edit older days using Plan.</p>
 <details><summary>Sources and further reading</summary>${sources.map(([n,u])=>'<p>'+ext(u,n)+'</p>').join('')}${btn('foodguide','Nutrition sources','textbtn')}</details>
 <p class="small muted">The weekly schedule and adjustments are coaching choices. This tracker cannot assess injuries. Demos are external YouTube videos and may use a different pace. Offline diagrams show the movements in simplified form.</p>`)
}
function put(key,v,l){if(v===null||v==='')delete l[key];else l[key]=v}
function update(msg){save();close();render();if(msg)toast(msg)}
document.addEventListener('submit',e=>{
 e.preventDefault();
 const f=e.target,fd=new FormData(f),get=k=>fd.get(k),n=k=>get(k)===''?null:Number(get(k));
 if(f.id==='gs-form')return;
 if(f.id==='profile'){profile={name:get('name').trim(),water:n('water')};return update('Preferences saved')}
 if(idx>today)return;
 const l=entry(idx);
 if(f.id==='check'||f.id==='ready'){
  put('energy',get('energy'),l);l.pain=get('pain');
  if(f.id==='check'){
   for(const key of ['sleep','water','weight','waist'])put(key,n(key),l);
   l.notes=get('notes').trim()
  }
  update();
  if(painOf(l)!=='None')return hold();
  if(f.id==='ready')return nextMove();
  toast('Check-in saved')
 }else if(f.id==='resume'){
  if(current().hold>=idx)return;
  l.resumed=true;update('Reduced targets for your return')
 }else if(f.id==='move'){
  const x=current().items[currentMove],actual=n('actual');
  l.entries??={};
  l.entries[x.id]={actual,target:x.target,sets:x.sets,effort:actual===0?'':get('effort')||'Steady',pain:get('pain')};
  update();
  if(current().hold>=0)return hold();
  if(f.dataset.guided==='yes')return nextMove();
  if(summary(idx).logged===summary(idx).total&&l.minutes==null)return finish();
  toast(actual===0?'Skipped and logged':actual<x.target?'Partial saved · future targets adjusted':'Exercise saved')
 }else if(f.id==='finish'){
  if(get('skip')){
   l.entries??={};
   for(const x of current().items)l.entries[x.id]??={target:x.target,sets:x.sets,actual:0,effort:'',pain:'None'}
  }
  l.effort=get('effort');l.minutes=n('minutes');l.notes=get('notes').trim();
  update();completed()
 }
});
function toggleList(key,n){
 const l=entry(idx),list=l[key]??=[];
 if(list.includes(n))list.splice(list.indexOf(n),1);else list.push(n);
 save()
}
function validateBackup(s){
 const fail=()=>{throw new Error('Invalid backup')},obj=x=>x&&typeof x==='object'&&!Array.isArray(x);
 const number=(v,max=999,min=0)=>{if(!Number.isFinite(v)||v<min||v>max)fail()};
 const validStrings=(v,a)=>{if(!a.includes(v))fail()};
 if(!obj(s)||JSON.stringify(s).length>320000||Object.keys(s).some(k=>!['logs','version','profile'].includes(k))||s.version!==1||!obj(s.profile)||typeof s.profile.name!=='string'||s.profile.name.length>25||!obj(s.logs))fail();
 if(Object.keys(s.profile).some(k=>!['name','water'].includes(k)))fail();
 number(s.profile.water,16,1);
 for(const [date,l] of Object.entries(s.logs)){
  const d=PLAN.find(x=>x.date===date);
  if(!d||!obj(l))fail();
  for(const [k,v] of Object.entries(l)){
   if(['sleep','weight','waist','water','breaks','minutes'].includes(k))number(v);
   else if(['shop','meals'].includes(k)){if(!Array.isArray(v)||v.length>100)fail();v.forEach(x=>number(x,k==='shop'?399:3))}
   else if(k==='energy')validStrings(v,['Low','Okay','High']);
   else if(k==='pain')validStrings(v,PAIN);
   else if(k==='effort')validStrings(v,EFFORT);
   else if(k==='notes'){if(typeof v!=='string'||v.length>400)fail()}
   else if(k==='resumed'){if(typeof v!=='boolean')fail()}
   else if(k==='entries'&&obj(v)){
    for(const [id,x] of Object.entries(v)){
     if(!d.items.some(item=>item.id===id)||!obj(x))fail();
     if(Object.keys(x).some(k=>!['actual','target','pain','sets','effort'].includes(k)))fail();number(x.target,999,1);number(x.actual);validStrings(x.sets,[1,2]);validStrings(x.effort,['',...EFFORT]);validStrings(x.pain,PAIN)
    }
   }else fail()
  }
 }
 return s
}
let pending;
document.addEventListener('change',async e=>{
 const el=e.target;
 if(el.name==='pain')syncPain();
 if(el.id==='historySelect'){$('#movementHistory').outerHTML=movementHistory(el.value);$('#historySelect').focus({preventScroll:true})}
 if(el.dataset.shop)toggleList('shop',Number(el.dataset.shop));
 if(el.id==='import'&&el.files.length){
  try{
   const file=el.files[0];
   if(file.size>2000000)throw Error();
   pending=validateBackup(JSON.parse(await file.text()));
   dialog('Restore this backup?',`<p>This backup includes ${Object.keys(pending.logs).length} days with data. Restoring replaces this browser’s current Stride log and preferences.</p><div class="stack">${btn('backup','Back up current data','outline')}${btn('restore','Replace current log','primary')}</div>`)
  }catch{dialog('Backup could not be read','<p>Select a valid Stride JSON backup. Your current entries are unchanged.</p>')}
  el.value=''
 }
});
document.addEventListener('click',e=>{
 const b=e.target.closest('button[data-act]');
 if(!b||b.disabled)return;
 const [key,a,v]=b.dataset.act.split(':'),n=Number(a);
 const calls={close,followAlong,goals,guide,how,checkin,settings,hold,preview,rest,foodguide:foodGuide,shopping,start:preflight,next:nextMove,finish,timer:runTimer};
 if(Object.hasOwn(calls,key))return calls[key]();
 switch(key){
 case 'tab':return go(a,a==='Today'?today:idx);
 case 'date':case 'open':return go(key==='open'?'Today':page,n);
 case 'week':return go(page,idx+7*n);
 case 'plan':case 'choose':case 'chart':case 'weeknow':
   page='Plan';planWeek=clamp(key==='plan'?planWeek+n:key==='weeknow'?Math.floor(today/7):n,0,11);render();return;
 case 'todaycheck':idx=clamp(today,0,83);return checkin();
 case 'demo':return showDemo(n);
 case 'log':return logMove(n);
 case 'play':return playVideo(a);
 case 'reset':return setTime(duration);
 case 'amount':$('#actual').value=n;return;
 case 'clearentry':delete entry(idx).entries[current().items[n].id];return update('Exercise entry removed');
 case 'count':if(idx<=today){entry(idx)[a]=clamp((record()[a]||0)+Number(v),0,48);save();render()}return;
 case 'recipe':return recipe(n);
 case 'eat':if(idx<=today){toggleList('meals',n);close();render();toast(record().meals.includes(n)?'Meal logged':'Meal removed')}return;
 case 'backup':return download('Stride-backup-'+localDate()+'.json',new Blob([JSON.stringify({version:1,profile,logs},null,2)],{type:'application/json'}));
 case 'import':if(window.StrideSheets?.connected())return dialog('Disconnect before restoring','<p>Sync first, then use the settings button on the Google Sheets card to disconnect. Restore the backup locally. Pair again to merge it with the cloud log.</p>');return $('#import').click();
 case 'restore':if(pending){logs=pending.logs;profile=pending.profile;pending=null;update('Backup restored')}return;
 case 'excel':
    try{download('Stride-Log-'+localDate()+'.xlsx',excelLog(logs,today))}
    catch(err){console.error(err);toast('Export failed. Save a JSON backup and reopen the app.')}return
 }
});
function midnight(){
 const now=dayOf(localDate());
 if(today!==now&&!mod.open){
  if(idx===today)idx=clamp(now,0,83);
  today=now;planWeek=Math.floor(idx/7);render()
 }
}
setInterval(midnight,60000);
document.addEventListener('visibilitychange',()=>{if(!document.hidden)midnight()});
render();


// Compare like-for-like totals. Never add reps, minutes and holds together.
function movementHistory(selected='push'){
 const key=Object.hasOwn(MOVES,selected)?selected:'push';
 const [name,,,unit]=MOVES[key];
 const series=PLAN.filter(d=>d.index<=today&&record(d.index).entries?.[key]).slice(-10);
 const reading=d=>record(d.index).entries[key];
 const max=Math.max(1,...series.flatMap(d=>[reading(d).target,reading(d).actual]));
 return `<section class="card pad" id="movementHistory"><h2>Exercise history</h2>
 <label class="historylabel">Compare recent sets<select id="historySelect">${Object.entries(MOVES).map(([id,[label]])=>`<option value="${id}" ${key===id?'selected':''}>${label}</option>`).join('')}</select></label>
 ${series.length?`<div class="small muted">Actual / target · ${unit} · last ${series.length} logged</div>
 <div class="historybars">${series.map(d=>{
   const x=reading(d);
   return btn('open:'+d.index,`<span>${fmt(d.date)}</span><span class="miniBar"><i style="width:${x.actual/max*100}%"></i><em style="left:calc(${x.target/max*100}% - 2px)"></em></span><span>${x.actual} / ${x.target}</span>`,'valuebar',longDate(d.date)+' · '+x.actual+' of '+x.target+' '+unit+' · '+(x.effort||'Skipped'))
 }).join('')}</div><p class="small muted">The thin line marks the target. Compare comfortable efforts with similar form. Tap a row to see the day.</p>`:`<p class="small muted">Log a set of ${name.toLowerCase()} to see how your actual ${unit} compare with the target over time.</p>`}</section>`
}

