// Day zero and the two event days use local calendar dates, without UTC shifts.
const START='2026-12-23', EVENT='2027-01-29', DAY=86400000;
function isoAt(i){return new Date(Date.parse(START)+i*DAY).toISOString().slice(0,10)}
function dayOf(s){return Math.round((Date.parse(s)-Date.parse(START))/DAY)}
const PHASES=['Ease in','Find a rhythm','Build control','Build stamina','Ease back','Wedding week','Return gently','Build consistency','Add a rep','Hold your form','Build endurance','Review & repeat'];
// name, key cue, first-week per-set dose, counting unit, area, gentler variation
const MOVES={
  push:['Push-up','Brace from head to heels. Lower with elbows slightly back and press away without sagging.',6,'reps','Chest & arms','Use the wall version if a straight body line is hard to hold.'],
  wallpush:['Wall push-up','Hands at chest level. Keep heels down and body straight as you bend your elbows and press back.',10,'reps','Chest & arms','Step closer to the wall to reduce the load.'],
  squat:['Supported mini squat','Use a wall for balance. Move hips back a little and bend both knees slightly in line with toes. Press up through both feet.',8,'reps','Thighs & hips','Keep the bend small. Only go as far as comfortable.'],
  bridge:['Glute bridge','Lie on your back, knees bent and feet flat. Squeeze your glutes and lift hips without arching your back. Lower slowly.',8,'reps','Glutes & core','Try squeezing your glutes without lifting first.'],
  bird:['Bird dog','On hands and knees, keep hips level. Reach opposite arm and leg long, pause, return and switch sides.',4,'reps/side','Core & back','Move one arm at a time. Skip if kneeling bothers your knees.'],
  calf:['Calf raise','Stand tall with fingertips on a wall. Raise both heels, pause briefly and slowly lower.',10,'reps','Calves & ankles','Lift your heels only a little.'],
  slide:['Heel slide','Lie on your back. Slowly slide one heel toward your hips, then straighten gently. Alternate legs.',6,'reps/side','Knee mobility','Slide a shorter distance, keeping your heel down.'],
  abduction:['Standing hip abduction','Hold a wall for balance. Point toes forward and raise one leg slightly sideways without leaning. Lower slowly.',6,'reps/side','Outer hips','Keep your toes on the floor and slide your foot outward.'],
  squeeze:['Shoulder blade squeeze','Stand tall. Gently draw shoulder blades back and down for two seconds. Release without shrugging or arching.',8,'reps','Upper back','Keep your arms loose by your sides.'],
  clam:['Clamshell','Lie on one side, hips stacked and knees bent. Keep feet touching and lift the upper knee without rolling your pelvis. Switch sides.',6,'reps/side','Hips & glutes','Open only a few inches.'],
  prone:['Prone W raise','Lie face down, forehead supported. Bend elbows into a W. Draw shoulder blades together and lift arms slightly. Keep your chest down.',6,'reps','Upper back','Try a standing shoulder blade squeeze instead if lying down is awkward.'],
  deadbug:['Dead bug','Lie face up, arms up and knees above hips. Exhale and reach one arm and the opposite leg away while keeping your back still. Return and switch.',4,'reps/side','Deep core','Move just the arms, keeping both feet on the floor.'],
  plank:['Forearm plank','Elbows under shoulders. Keep your body in one line, brace gently and breathe. End before your hips drop.',12,'sec','Core & shoulders','Shorten the hold. Skip if your lower back feels strained.'],
  march:['Easy march','March gently in place. Keep steps low, shoulders relaxed and breathe easily. Gradually warm up.',5,'min','Warm-up','Take tiny steps or walk slowly on flat ground.'],
  warm:['Easy walk','Start at a comfortable stroll on a flat surface. Let your arms swing naturally. Increase pace slowly.',5,'min','Warm-up','Walk on level ground at home.'],
  walk:['Treadmill walk','Walk at 0% incline. Stay tall, look ahead and take natural steps. Use the safety clip. You should be able to speak in sentences.',15,'min','Endurance','A flat walk indoors or outside works just as well.'],
  cool:['Cool-down walk','Gradually slow to a very easy stroll, breathing normally. Let your heart rate settle before stopping.',5,'min','Cool-down','Slow down earlier if you need to.'],
  stretch:['Calf stretch','Face a wall with one foot back. Press back heel down, rear knee straight. Lean forward slightly until a gentle stretch, then switch.',20,'sec/side','Mobility','Shorten your stance. Avoid bouncing.']
};
function dose(item,sets,n){
  return {...item,sets,n,target:sets*n,prescription:(sets>1?sets+' × ':'')+n+' '+item.unit}
}
function buildDay(i){
 const week=1+Math.floor(i/7), d=i%7;
 const level=[0,1,2,3,1,0,1,2,3,4,5,5][week-1];
 let code=['A','W','B','L','R',week<=2?'M':'C','R'][d];
 if(week===5 && d===5)code='M';
 if(week===6)code=['L','R','R','R','M','A','R'][d];
 const type=({W:'Walking',L:'Walking',R:'Rest',M:'Recovery'})[code]||'Strength';
 const title=({A:'Full-body foundations',B:'Strength & stability',C:'Core & control',W:'Steady treadmill walk',L:'Easy endurance walk',M:'Mobility & posture',R:i===37?'Wedding day':i===38?'Celebration day':'Rest & recharge'})[code];
 const ids=({A:['march','squat','push','bridge','squeeze','bird','calf','cool'],B:['march','abduction','wallpush','clam','prone','deadbug','squat','cool'],C:['march','push','bridge','prone','calf','plank','abduction','cool'],W:['warm','walk','cool'],L:['warm','walk','cool'],M:['warm','slide','squeeze','abduction','walk','cool','stretch'],R:[]})[code];
 const items=ids.map(id=>{
   const [name,cue,base,unit,area,easier]=MOVES[id];
   let n=base, sets=1,stage='Strength',note='';
   if(id==='march'||id==='warm')stage='Warm-up';
   else if(id==='cool'||id==='stretch')stage='Cool-down';
   else if(id==='walk'){
      stage='Walking'; n=code==='M'?8:15+level*3+(code==='W'&&level?2:0);
      note=code==='W'&&level>0?' Aim for a steady, conversational pace.':' Keep this walk easy.';
   } else {
      if(type==='Recovery')stage='Mobility';
      sets=type==='Recovery'?1:2;
      n+=Math.ceil(level*(id==='plank'?2:unit.includes('side')?0.5:1));
   }
   return dose({id,name,cue:cue+note,unit,area,easier,stage,video:['warm','cool'].includes(id)?'walk':id,base},sets,n);
 });
 const minutes=type==='Strength'?28+level:type==='Recovery'?25:type==='Walking'?items[1].target+10:0;
 return {date:isoAt(i),index:i,week,type,code,title,minutes,items}
}
const PLAN=Array.from({length:84},(_,i)=>buildDay(i));
if(typeof module==='object') module.exports={PLAN,buildDay,isoAt,dayOf,dose};
