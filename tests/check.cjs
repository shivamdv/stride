// Run from a checkout with Node.js 18+. No dependencies or personal records.
const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict'),path=require('node:path');
const source=['plan','coach','meals','videos','motion'].map(name=>fs.readFileSync(path.join(__dirname,'..',name+'.js'),'utf8')).join('\n');
const {PLAN,MEALS,VIDEOS,adjust,aggregate,holdDay,motion,isoAt}=vm.runInNewContext(source+'\n;({PLAN,MEALS,VIDEOS,adjust,aggregate,holdDay,motion,isoAt})');
assert.equal(PLAN.length,84);
assert.equal(new Set(PLAN.map(d=>d.date)).size,84);
assert.equal(PLAN.filter(d=>d.items.length).length,58);
assert.equal(PLAN.flatMap(d=>d.items).length,345);
assert.equal(PLAN[37].date,'2027-01-29');
assert.equal(PLAN[38].date,'2027-01-30');
assert.equal(PLAN.at(-1).date,'2027-03-16');
for(const i of [37,38])assert.equal(PLAN[i].items.length,0);
assert.equal(MEALS.length,7);
for (const m of MEALS){
 assert.equal(m.length,4);
 for(const r of m){
   assert(!/\b(egg|eggs|onion|garlic|fish|meat|chicken|mutton|pork|seafood)\b/i.test(r.ingredients.join(' ')));
   assert(r.steps.length>=2 && r.protein>0 && r.mins>0)
 }
}
const sample=(d,effort='Steady')=>({entries:Object.fromEntries(d.items.map(x=>[x.id,{sets:x.sets,target:x.target,actual:x.target,effort,pain:'None'}]))});
const first=PLAN[0],log=sample(first);
assert.equal(aggregate(first).status,'Unlogged');
assert.equal(aggregate(first,log).status,'Complete');
assert.equal(adjust(PLAN[1],{[first.date]:log},1).items[1].target,15);
const record=log.entries.squat;
record.actual=9;record.effort='Hard';
const logs={[first.date]:log};
assert.equal(aggregate(first,log).status,'Partial');
assert.equal(adjust(PLAN[1],logs,1).items[1].target,12);
assert(adjust(PLAN[2],logs,2).items.find(x=>x.id==='squat').target<=9);
record.actual=0;
assert(adjust(PLAN[2],logs,2).items.find(x=>x.id==='squat').target<record.target);
record.pain='Knee';
assert.equal(holdDay(7,logs),0);
logs[isoAt(2)]={resumed:true};
assert.equal(holdDay(2,logs),-1);
assert.equal(adjust(PLAN[2],logs,2).items.find(x=>x.id==='squat').sets,1);
assert.equal(adjust(PLAN[0],{[first.date]:{energy:'Low'}},0).items[2].target,8);
assert.equal(adjust(PLAN[0],logs,2).items[1].target,16);
assert.equal(adjust(PLAN[2],{[first.date]:sample(first,'Easy')},2).items.find(x=>x.id==='squat').target,18);
for(let w=0;w<12;w++)assert.equal(PLAN.slice(w*7,w*7+7).filter(d=>d.items.length).length,w===5?3:5);
for(const d of PLAN){
 assert.equal(new Set(d.items.map(x=>x.id)).size,d.items.length);
 if(d.items.length){
  assert(d.minutes>=25);assert.equal(d.items[0].stage,'Warm-up');assert.equal(d.items.at(-1).stage,'Cool-down');
  if(d.type==='Strength')assert.notEqual(PLAN[d.index-1]?.type,'Strength')
 }
 for(const x of d.items){
  assert.equal(x.target,x.sets*x.n);
  assert(VIDEOS[x.video]?.url.startsWith('https://www.youtube.com/watch?v='));
  assert(motion(x.video).includes('<svg'));
 }
}
for(const effort of ['Hard','Steady','Easy']){
 const history={};
 for(const d of PLAN){
  const modified=adjust(d,history,d.index);
  for(const x of modified.items)assert(x.n>0&&Number.isInteger(x.n)&&x.target>0);
  if(d.items.length)history[d.date]=sample(modified,effort);
 }
}
console.log('Verified 84 days, 345 exercise targets, video mappings, 28 recipes, recovery and adaptation rules.');
