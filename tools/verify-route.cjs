/* Full physical expedition: only ordinary key intent and anchor choices mutate play. */
const assert = require('node:assert/strict');
global.window=global;
for(const name of ['flight-model','discovery-data','world-families','generate-world','journal','expedition-state','current-network','ship-flight','survey'])require('../game/'+name+'.js');
const W=Wakekeeper;
function expedition(seed){
  const s=W.createExpedition(seed),spine=s.world.worlds.filter(w=>w.backbone);
  let frames=0;
  function frame(keys){
    s.keys=keys;W.updateExpedition(s,1/60);frames++;
    assert(s.status!=='failed','physical route failed: '+s.reason);
    assert(frames<480*60,'physical flight exceeded eight minutes');
    assert(s.fuel>=0,'fuel underflow');
  }
  function move(x,y){
    for(let n=0;n<60*45;n++){
      const dx=x-s.ship.x,dy=y-s.ship.y,d=Math.hypot(dx,dy),speed=Math.hypot(s.ship.vx,s.ship.vy);
      if(d<9&&speed<5)return;
      const wanted=Math.min(125,d*1.8),vx=d?wanted*dx/d:0,vy=d?wanted*dy/d:0;
      const keys={};
      if(d<35&&speed>Math.max(8,d*1.5)){keys.Space=true;}
      else{
        if(vx-s.ship.vx>6)keys.d=true;if(vx-s.ship.vx< -6)keys.a=true;
        if(vy-s.ship.vy>6)keys.s=true;if(vy-s.ship.vy< -6)keys.w=true;
      }
      frame(keys);
    }
    throw Error('navigation stuck near '+x+','+y+' at '+JSON.stringify(s.ship));
  }
  function scan(site){
    move(site.x,site.y-45);
    for(let i=0;i<60*8&&!site.done;i++)frame({Space:true,e:true});
    assert(site.done,'scan did not complete: '+site.id+' target '+JSON.stringify(s.scanTarget));
  }
  for(let i=0;i<spine.length;i++){
    const world=spine[i];scan(world.sites[0]);
    assert(s.choice,'first survey must offer a physical current anchor');
    const anchor=i?spine[i-1]:s.world.home;
    assert(s.choice.anchors.some(a=>a.id===anchor.id),'guaranteed previous anchor absent');
    W.chooseAnchor(s,anchor);
    if(world.sites[1].coordinate)scan(world.sites[1]);
    console.log('seed',seed,'survey',i+1,'coordinates',s.coordinates.length,'fuel',s.fuel.toFixed(1),'elapsed',s.elapsed.toFixed(1));
  }
  assert.equal(s.coordinates.length,3);
  assert.equal(s.currents.length,12);
  // Enter the final link and let real current guidance carry the ship through every junction.
  const r=W.routePreview(s,'home');
  console.log('FRONTIER',JSON.stringify({seed,arrivalFuel:+s.fuel.toFixed(2),tide:+s.tide.toFixed(2),directFuel:+r.directFuel.toFixed(2),chainFuel:+r.fuel.toFixed(2),directTime:r.directTime,chainTime:r.time}));
  assert(s.fuel>=15&&s.fuel<=35,'arrival fuel tension');
  assert(s.tide>=180&&s.tide<=360,'frontier tide tension');
  assert(r.directTime<r.time,'direct chord is faster than the curved current chain');
  assert(r.directFuel>s.fuel,'direct home must exceed remaining fuel');
  assert(r.fuel>=8&&r.fuel<=14&&r.fuel<s.fuel,'chain must cost 8–14 and be survivable');
  move(spine.at(-1).x,spine.at(-1).y);
  for(let n=0;n<60*8&&!s.activeCurrent;n++)frame({s:true});
  assert(s.activeCurrent,'ordinary sideways thrust must enter the current');
  for(let n=0;n<60*180&&s.ship.x>95;n++)frame({});
  assert(s.ship.x<=95,'homeward current chain did not reach docking range');
  for(let n=0;n<60*8&&s.status==='playing';n++)frame({Space:true,e:true});
  assert.equal(s.status,'won','all coordinates must end in a complete homecoming');
  assert(s.elapsed<480);
  console.log('PHYSICAL RETURN VERIFIED',JSON.stringify({seed,coordinates:s.coordinates.length,surveys:W.surveyedCount(s),currents:s.currents.length,elapsed:+s.elapsed.toFixed(2),fuel:+s.fuel.toFixed(2),tide:+s.tide.toFixed(2),frames}));
}
for(const seed of [1,42,2026])expedition(seed);
