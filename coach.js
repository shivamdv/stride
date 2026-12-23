// Pure calculations. Each saved entry carries the target offered at log time.
const EFFORT=['Easy','Steady','Hard'], PAIN=['None','Knee','Back','Other'];
function painOf(log={}){
 const signals=[log.pain,...Object.values(log.entries||{}).map(x=>x.pain)];
 return signals.find(x=>x&&x!=='None')||'None'
}
function aggregate(day,log={}){
 const entries=log.entries||{},list=Object.values(entries);
 const total=day.items.length, logged=list.length;
 const done=list.filter(x=>x.actual>=x.target).length;
 const active=list.some(x=>x.actual>0);
 const status=!total?'Rest':!logged?'Unlogged':done===total?'Complete':logged<total?'In progress':active?'Partial':'Skipped';
 return {total,logged,done,active,status,pain:painOf(log),effort:log.effort||[...EFFORT].reverse().find(e=>list.some(x=>x.effort===e))||''}
}
function sessionsBefore(i,logs){
 return PLAN.slice(0,i).reverse().filter(d=>Object.keys(logs[d.date]?.entries||{}).length);
}
function holdDay(i,logs){
 for(let j=i;j>=0;j--){
  const l=logs[isoAt(j)];
  if(!l) continue;
  if(painOf(l)!=='None')return j;
  if(l.resumed)return -1;
 }
 return -1;
}
function adjust(day,logs,today){
 const i=day.index,log=logs[day.date]||{},history=sessionsBefore(i,logs);
 const prev=history[0], last=prev&&logs[prev.date];
 const hold=holdDay(i,logs), fatigue=log.energy==='Low';
 // An incomplete or difficult session lightens the next active day only.
 const caution=prev && !PLAN.slice(prev.index+1,i).some(d=>d.items.length)
    && (Object.values(last.entries).some(x=>x.effort==='Hard'||x.actual<x.target)||last.effort==='Hard'||last.energy==='Low'||aggregate(prev,last).logged<prev.items.length);
 const eased=!!(caution||fatigue||log.resumed||hold>=0);
 const recent=history.find(d=>aggregate(d,logs[d.date]).active);
 const restart=i<=today && (!recent||i-recent.index>7);
 const items=day.items.map(x=>{
   const rec=log.entries?.[x.id];
   if(rec)return dose(x,rec.sets,rec.target/rec.sets);
   if(['Warm-up','Cool-down'].includes(x.stage))return {...x};
   const match=history.find(d=>logs[d.date].entries[x.id] && (x.id!=='walk'||day.type===d.type));
   const lastMove=match&&logs[match.date].entries[x.id];
   let sets=x.sets,n=x.n;
   if(restart)n=Math.min(n,x.base);
   const step=x.unit==='min'?3:x.unit==='sec'?2:1;
   if(lastMove && i-match.index<=10){
     const {actual,target,effort,pain}=lastMove;
     const successful=actual>=target&&effort!=='Hard'&&pain==='None';
     const perSet=target/lastMove.sets;
     if(!successful){
       // Partial work sets a ceiling. No catch-up volume.
       const limit=actual>0?Math.max(1,Math.floor(Math.min(actual,target*0.85))):Math.max(1,Math.floor(target*0.65));
       if(limit<sets*3 && sets===2)sets=1;
       n=Math.min(n,Math.max(1,Math.floor(limit/sets)));
     }else{
       if(lastMove.sets<sets && perSet<x.base)sets=lastMove.sets;
       n=Math.min(n,perSet+step);
       if(lastMove.sets<sets)n=Math.min(n,Math.ceil((perSet+step)/sets));
       if(effort==='Easy' && n===x.n && !eased && !restart && ![5,6,7].includes(day.week)&& day.type!=='Recovery'){
         n=Math.min(n+step,perSet+step);
       }
     }
   }
   if(eased)n=Math.min(n,Math.max(1,Math.floor(x.n*0.8)));
   if((log.resumed||hold>=0) && sets===2)sets=1;
   return dose(x,sets,n)
 });
 const changed=items.filter((x,k)=>x.target!==day.items[k].target).length;
 let reason='';
 if(hold>=0)reason='Training is paused after a pain report. Rest and review symptoms before returning.';
 else if(log.resumed)reason='Easier return after a pause. Try a short, comfortable session only.';
 else if(fatigue)reason='Low energy today. The main work is lighter and you can stop early.';
 else if(caution&&changed)reason='Your last session was hard or incomplete. Today’s main targets are lighter.';
 else if(restart&&changed)reason='Starting again at a comfortable volume after time away.';
 else if(changed)reason='Targets reflect your recent reps, effort and any skipped work.';
 const baseWork=day.items.reduce((sum,x)=>sum+(!['Warm-up','Cool-down'].includes(x.stage)?1:0),0);
 const ratio=items.reduce((sum,x,k)=>sum+(!['Warm-up','Cool-down'].includes(x.stage)?x.target/day.items[k].target:0),0)/(baseWork||1);
 const minutes=day.items.length?Math.round(10+(day.minutes-10)*ratio):0;
 return {...day,items,minutes,reason,hold,changed}
}

