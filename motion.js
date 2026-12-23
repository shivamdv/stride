// Original form diagrams. Coordinates are anatomical landmarks projected into a 132 × 90 frame.
// All poses share the same drawing methods. Native SVG interpolates joint positions offline.
function motion(id, animate = false) {
  const names = {
    march: 'March in place', wallpush: 'Wall push-up', squat: 'Supported mini squat',
    push: 'Floor push-up', bridge: 'Glute bridge', calf: 'Calf raise', stretch: 'Calf stretch',
    bird: 'Bird dog', deadbug: 'Dead bug', slide: 'Heel slide', abduction: 'Side leg raise',
    squeeze: 'Shoulder blade squeeze from behind', clam: 'Clamshell', plank: 'Forearm plank',
    prone: 'Prone W from above', walk: 'Walking posture'
  };
  if (id === 'warm' || id === 'cool') id = 'walk';
  if (!Object.prototype.hasOwnProperty.call(names, id)) return '';
  const navy='#112f3d', dark='#0a2331', shade='#325663', light='#537781',
        teal='#0d877e', tealLite='#18a69a', tealDeep='#086960', skin='#da9268',
        skinHi='#efaf7e', skinLo='#b97151', white='#f7fcf8', mint='#7cd7bb';
  const {cos, sin, hypot, sqrt, PI} = Math, rad=PI / 180;
  const add=([x,y],[a,b])=>[x+a,y+b], sub=([x,y],[a,b])=>[x-a,y-b];
  const mul=([x,y],t)=>[t*x,t*y], perp=([x,y])=>[-y,x];
  const mix=(a,b,t)=>add(a,mul(sub(b,a),t));
  const dir=(a,b)=>mul(sub(b,a),1/(hypot(...sub(b,a))||1));
  const degrees=(a,b)=>Math.atan2(b[1]-a[1],b[0]-a[0])/rad - 90;
  const fmt=n=>+(n.toFixed(2)), xy=p=>p.map(fmt).join(' ');
  // Choose the bend on the anatomically appropriate side of a two-link chain.
  function joint(a,b,l,side) {
    const mid=mix(a,b,.5), length=hypot(...sub(b,a))*.5;
    return add(mid,mul(perp(dir(a,b)),side*sqrt(Math.max(0,l*l-length*length))));
  }
  const drawFrame = t => {
    const parts=[];
    let s=1;
    function path(d,fill,stroke='none',width=0,opacity=1) {
      parts.push({d,a:'fill="'+fill+'"'+(width?' stroke="'+stroke+'" stroke-width="'+fmt(width)+'"':'')+(opacity===1?'':' opacity="'+opacity+'"')});
    }
    const line=(a,b,w,c,o=1)=>path('M'+xy(a)+'L'+xy(b),'none',c,w*s,o);
    const dot=(a,r,c)=>line(a,a,2*r,c);
    const poly=(points,c,o=1)=>path('M'+points.map(xy).join('L')+'Z',c,'none',0,o);
    const ground=(x1,x2,y)=>line([x1,y],[x2,y],1.45,shade,.3);
    function wall(x) {
      ground(x-54,x+2,83);
      line([x,12],[x,83],2.2,shade,.42);
      for(let i=0;i<5;i++) line([x+2,21+i*12],[x+6,17+i*12],1.5,shade,.18);
    }
    function arrow(a,b,k=1) {
      const f=dir(a,b), n=perp(f), base=sub(b,mul(f,4.3*k));
      line(a,base,1.65*k/s,teal,.86);
      poly([add(base,mul(n,2.85*k)),b,sub(base,mul(n,2.85*k))],teal,.86);
    }
    function local(root,angle,mirror=1) {
      const u=angle*rad, c=cos(u)*s, d=sin(u)*s;
      return (x,y)=>[root[0]+mirror*x*c-y*d,root[1]+mirror*x*d+y*c];
    }
    function limb(a,b,ra,rb,c) {
      const n=mul(perp(dir(a,b)),s);
      poly([add(a,mul(n,ra)),add(b,mul(n,rb)),sub(b,mul(n,rb)),sub(a,mul(n,ra))],c);
      dot(a,ra,c); dot(b,rb,c);
    }
    function shoe(a,angle=0,far=false,front=0) {
      const p=local(a,angle,front||1), w=front?4.7:8.1;
      line(p(0,-1.6),p(0,.5),3.75,far?'#cadad3':white);
      poly([p(-2.4,-.8),p(.6,.3),p(2.2,-.5),p(w-2,1.6),p(w,2),p(w+.3,4.3),p(-2.7,4.3)],far?shade:navy);
      line(p(-2.3,4),p(w,4),1.05,far?teal:tealLite);
      line(p(1,2.3),p(3.3,1.3),.85,far?light:mint);
    }
    function leg(h,k,a,foot=0,far=false,front=0) {
      const cloth=far?shade:navy, calf=mix(k,a,.3);
      limb(k,calf,2.75,2.9,cloth);
      limb(calf,a,2.9,1.68,cloth);
      limb(h,k,4.4,2.85,cloth);
      limb(h,mix(h,k,.65),4.8,3.8,far?'#294957':dark);
      line(mix(h,k,.12),mix(h,k,.47),1.05,far?light:tealLite);
      shoe(a,foot,far,front);
    }
    function arm(q,e,h,far=false,handAngle=null) {
      const flesh=far?skinLo:skin;
      limb(q,e,2.9,2.1,flesh);
      limb(e,h,2.28,1.49,flesh);
      const p=handAngle===null?add(h,mul(dir(e,h),2*s)):local(h,handAngle)(2,0);
      line(h,p,3.65,far?skinLo:skinHi);
      if(!far) line(mix(e,h,.75),mix(e,h,.86),3.9,navy);
      limb(q,mix(q,e,.35),3.95,3.25,far?tealDeep:tealLite);
    }
    function torso(q,h,front=false) {
      const p=local(q,degrees(q,h)), width=front?9:6, len=hypot(...sub(h,q))/s;
      const d='M'+xy(p(-width,-1.4))+'Q'+xy(p(-1,-5))+ ' '+xy(p(width,-1.4))+
              'Q'+xy(p(width+.65,4))+' '+xy(p(width-1.3,10))+'L'+xy(p(width-.7,len-1.2))+
              'Q'+xy(p(0,len+.25))+' '+xy(p(-width+.45,len-.7))+'L'+xy(p(-width+1.4,11))+'Z';
      path(d,teal);
      poly([p(-width+.3,2),p(-width+1.2,11),p(-width+.45,len-.7),p(-width+3,len-.65),p(-width+2.75,11)],tealDeep);
      line(p(-width+.55,len-1.5),p(width-.65,len-2),.83,tealLite);
      if(!front) {
        line(p(3.2,2.8),p(4.4,1.8),.85,white);
        line(p(3.3,4.4),p(5.2,2.9),.85,mint);
      }
      line(p(-2,-2.35),p(2,-2.35),1.4,tealDeep);
    }
    function head(q,angle=0,view='side') {
      const p=local(q,angle);
      line(p(0,-3.9),p(0,-7.9),4.9,skinLo);
      dot(p(0,-10),5.24,skin);
      if (view==='side') {
        poly([p(.7,-12.5),p(4.85,-11.2),p(6.2,-8.7),p(5.15,-8.45),p(4.45,-5.65),p(2.6,-5.4),p(-.5,-6.8)],skin);
        path('M'+xy(p(-4,-6.3))+'Q'+xy(p(-8,-15.2))+' '+xy(p(-.5,-15.6))+
          'L'+xy(p(2.6,-15.25))+'L'+xy(p(5.7,-16.2))+'Q'+xy(p(7.5,-11.5))+' '+xy(p(1.45,-12.1))+
          'L'+xy(p(.3,-9.4))+'L'+xy(p(-1.5,-9.6))+'L'+xy(p(-1.6,-6.55))+'Z',dark);
        dot(p(-1,-9.45),1.36,skinHi);
        dot(p(3.46,-10.25),.54,dark);
      } else {
        line(p(-5.05,-9.35),p(5.05,-9.35),2.9,skin);
        if (view==='back') {
          dot(p(0,-10.9),5.65,dark);
          line(p(-2.2,-7.6),p(2.2,-7.6),4.15,dark);
        } else {
          path('M'+xy(p(-5,-9))+'Q'+xy(p(-7.6,-17.7))+' '+xy(p(2.7,-15.4))+'L'+xy(p(5,-16.2))+
            'L'+xy(p(5.3,-9.1))+'L'+xy(p(3.7,-12))+'L'+xy(p(-3,-11.6))+'Z',dark);
          dot(p(-2.2,-9.78),.53,dark); dot(p(2.2,-9.78),.53,dark);
          line(p(-1,-7.3),p(1,-7.3),.5,skinLo);
        }
      }
    }
    const u=cos(t*PI/2), v=Math.abs(u);
    if (['wallpush','squat','calf','stretch'].includes(id)) {
      const reach=id==='wallpush', calf=id==='calf', squat=id==='squat', stretch=id==='stretch';
      const x=reach?83:squat?90:calf?85:90;
      wall(x);
      let a,k,h,q,hand,angle=0;
      if(reach) {
        a=[43,78]; const lean=10+15*v;
        q=local(a,lean)(0,-58); h=mix(a,q,.61); k=mix(a,h,.48); hand=[x-2,28];
      } else if(squat) {
        a=[64,78]; k=[64+6*v,60.8+1.2*v]; h=[64-7*v,43+6.45*v];
        q=[65,21+7*v]; hand=[x-2,26];
      } else if(calf) {
        angle=38*v; a=[57+4.25*v,78-4.1*v]; k=add(a,[0,-17]);
        h=add(a,[0,-35]); q=add(a,[0,-56]); hand=[x-2,26];
        arrow([44,75],[44,61]);
      } else {
        a=[34,78]; h=[54,48]; k=mix(a,h,.48); q=[64,27]; hand=[x-2,28];
      }
      const shift=[-3,-1];
      if(stretch) leg(h,[79,61],[71,78],0,true);
      else leg(add(h,shift),add(k,shift),add(a,shift),angle,true);
      const elbow=joint(q,hand,13.35,1);
      arm(add(q,shift),add(elbow,shift),add(hand,[0,-3]),true,-90);
      leg(h,k,a,angle);
      torso(q,h);
      head(q,reach?degrees(q,h):squat?6*v:stretch?9:0);
      arm(q,elbow,hand,false,-90);
    } else if(id==='abduction') {
      wall(37); ground(36,100,83);
      const q=[60,21], h=[60,43], a=[55,78], right=[64,43], angle=30*v;
      leg([56,43],[55,61],a,0,false,-1);
      leg(right,local(right,-angle)(0,18),local(right,-angle)(0,35),0,false,1);
      torso(q,h,true); head(q,0,'front');
      arm([52,22],[48,34],[39,27],false,-90);
      arm([68,22],[72,34],[67,42]);
      arrow([83,62],[94,56]);
    } else if(id==='squeeze' || id==='prone') {
      const prone=id==='prone';
      s=prone?1.27:1.76;
      const q=prone?[44,45]:[66,35], h=prone?[72,45]:[66,75], angle=prone?-90:0;
      const p=local(q,angle);
      if(prone) {
        for(const side of [-1,1]) {
          leg(p(side*3.3,22),p(side*4.3,39),p(side*4.9,56),-60,false,side);
          const elbow=p(side*17.5,8), hand=p(side*23,-3);
          line(p(side*8,3),add(elbow,[1,3.8]),5,navy,.13);
          line(add(elbow,[1,3.8]),add(hand,[1,3.8]),4,navy,.13);
        }
        line([30,36],[30,54],9,shade,.22);
      } else {
        poly([[51,73],[81,73],[82,87],[50,87]],navy);
      }
      torso(q,h,true); head(q,angle,'back');
      for(const side of [-1,1]) {
        if(prone) {
          arm(p(side*8.1,0),p(side*(17.5+v),8-v),p(side*(23+1.7*v),-3.4-1.1*v));
        } else {
          arm(p(side*(9-v),.6+v),p(side*(14-2*v),12),p(side*(19-2*v),2.2));
        }
        line(p(side*(5.3-1.5*v),3.1),p(side*(4.2-1.4*v),7.9),1.3,tealDeep);
        const start=p(side*6.25,5.4), stop=p(side*(1.9-1*v),5.4);
        const tip=dir(start,stop), base=sub(stop,mul(tip,2.1*s)), n=mul(perp(tip),1.46*s);
        line(start,base,1,mint); poly([add(base,n),stop,sub(base,n)],mint);
      }
    } else if(id==='walk'||id==='march') {
      const walk=id==='walk', a=[65,78], hip=[65,43+(walk?1.2*v:0)], q=add(hip,[walk?1:0,-22]);
      if(walk) {
        line([27,84],[104,84],3.2,shade,.58);
        line([32,84],[41,84],1.4,mint);
        line([91,84],[99,84],1.4,mint);
      } else ground(42,92,83);
      for(const far of [true,false]) {
        const sign=far?-1:1, f=u*sign, lift=Math.max(0,f), swing=Math.max(0,sign*sin(PI*t/2));
        const ankle=walk?[65-f*12-5*swing,78-9.5*swing-3*lift]:add(a,[11*lift,-10*lift]);
        const knee=joint(hip,ankle,17.65,-1);
        leg(hip,knee,ankle,walk?22*lift+25*swing:10*lift,far);
      }
      for(const far of [true,false]) {
        const f=u*(far?1:-1), e=local(q,-33*f)(0,13), h=local(e,-42*f-33)(0,12.25);
        if(!far) { torso(q,hip); head(q); }
        arm(q,e,h,far);
      }
    } else if (id==='push'||id==='plank') {
      s=1.31; ground(13,122,70);
      const plank=id==='plank', a=[19,58], drop=plank?9:26-20*v;
      const q=[19+sqrt(76*76-drop*drop),58-drop], h=mix(a,q,.61);
      const hand=plank?[111,67]:[91,67];
      const e=plank?[q[0],67]:joint(q,hand,17.55,1);
      const offset=[-3,-1.2];
      leg(add(h,offset),mix(add(h,offset),a,.49),add(a,offset),76,true);
      arm(add(q,offset),add(e,offset),add(hand,offset),true,0);
      leg(h,mix(h,a,.49),a,76);
      torso(q,h); head(q,degrees(q,h));
      arm(q,e,hand,false,0);
    } else if(id==='bridge' || id==='slide' || id==='deadbug') {
      const bridge=id==='bridge', dead=id==='deadbug';
      s=1.27;
      const q=bridge?[38,63]:dead?[42,63]:[32,63], h=bridge?[38+sqrt(28*28-10*10*v*v),63-10*v]:add(q,[28,0]);
      ground(9,122,71);
      for(const far of [true,false]) {
        const shift=far?[-2,-1]:[0,0], k0=add(h,shift);
        const fraction=far?Math.max(0,u):Math.max(0,-u);
        let knee, ankle, angle;
        if(bridge) {
          ankle=add([95,65],shift); knee=joint(k0,ankle,22.5,-1); angle=0;
        } else if(dead) {
          knee=local(k0,78*fraction)(0,-17.55);
          ankle=local(knee,-3*fraction)(17.45,0); angle=-72;
        } else {
          ankle=add([104-27*fraction,65],shift);
          knee=joint(k0,ankle,22.1,-1); angle=-80+67*fraction;
        }
        leg(k0,knee,ankle,angle,far);
      }
      for(const far of [true,false]) {
        if(!far) {torso(q,h); head(q,-90);}
        if(dead) {
          const frac=far?Math.max(0,-u):Math.max(0,u);
          const e=local(q,-70*frac)(0,-12.85), hand=local(q,-70*frac)(0,-25.7);
          arm(q,e,hand,far);
        } else {
          arm(q,[q[0]+15,67],[q[0]+30,68],far,0);
        }
      }
      if(bridge) arrow([66,36],[66,22]);
      if(!bridge&&!dead) arrow([102,79],[81,79]);
    } else if(id==='bird') {
      s=1.1;
      const h=[57,39], q=[82,35]; ground(12,118,64);
      for(const far of [true,false]) {
        const f=far?Math.max(0,u):Math.max(0,-u), k=local(h,89*f)(0,19);
        const a=local(k,0)(-19,0);
        const reach=far?Math.max(0,-u):Math.max(0,u);
        const e=local(q,-102*reach)(0,12), hand=local(q,-100*reach)(0,24.5);
        if(!far) {torso(q,h);head(add(q,[0,1.4]),90);}
        leg(h,k,a,161-25*f,far);
        arm(q,e,hand,far,0);
      }
    } else if(id==='clam') {
      s=1.3;
      const q=[34,53], h=[63,53], a=[102,51];
      ground(12,119,72);
      arm(q,[24,65],[19,52],true,-65);
      leg(h,[82,67],a,-31,true);
      leg(h,[82,63-21*v],a,-31);
      torso(q,h); head(q,-83,'front');
      arm(q,[43,40],[56,48]);
      arrow([81,34],[81,21]);
    }
    return parts;
  };
  const still=!animate || ['plank','stretch'].includes(id) ||
    (typeof matchMedia==='function' && matchMedia('(prefers-reduced-motion: reduce)').matches);
  const bilateral=['walk','march','bird','deadbug','slide'].includes(id);
  const count=still?0:id==='walk'?16:bilateral?8:4;
  const frames=Array.from({length:count+1},(_,i)=>drawFrame(count?i*(bilateral?4:2)/count:0));
  const seconds=({walk:1.75,march:2,bird:7,deadbug:7,slide:6,squeeze:4,prone:4})[id]||3.6;
  const artwork=frames[0].map(({d,a},idx)=>{
    const values=frames.map(frame=>frame[idx].d);
    const anim=values.some(value=>value!==d)?'<animate attributeName="d" dur="'+seconds+'s" values="'+values.join(';')+'" repeatCount="indefinite"/>':'';
    return '<path '+a+' d="'+d+'">'+anim+'</path>';
  }).join('');
  return '<svg class="motion" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 132 90" role="img" aria-label="'+names[id]+' form illustration" stroke-linecap="round" stroke-linejoin="round">'+artwork+'</svg>';
}
