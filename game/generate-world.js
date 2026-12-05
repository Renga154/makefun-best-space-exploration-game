(function (W) {
  'use strict';
  function seeded(seed) {
    let n = Number(seed) >>> 0;
    return function () {n += 0x6D2B79F5; let t=n; t=Math.imul(t^(t>>>15),t|1);t^=t+Math.imul(t^(t>>>7),t|61);return ((t^(t>>>14))>>>0)/4294967296;};
  }
  function generateReach(seed) {
    const random=seeded(seed), worlds=[],sites=[],systems=[];
    const phase=random()*Math.PI*2;
    const spineY=Array.from({length:12},(_,i)=>Math.sin(i*1.35+phase)*360);
    const home={id:'home',name:'Home Lantern',x:0,y:0,radius:65,known:true};
    const prefixes=['Singing','Pale','Folded','Glass','Sleeping','Amber','Scarlet','Quiet','Last'];
    // Twelve spine anchors are deliberately independent of decorative randomization.
    // Every other system is a short branch off one of these anchors.
    for(let s=0;s<36;s++) {
      const depth=Math.floor(s/9),local=s%9,spine=depth*3+local%3,branch=Math.floor(local/3);
      const x=500+spine*450+(branch? (random()-.5)*100:0);
      const y=spineY[spine]+(branch===0?0:(branch===1?500:-500));
      const system={id:'system-'+s,name:['Inner','Middle','Far','Last'][depth]+' Lantern '+(spine+1),depth,x,y,worlds:[]};
      for(let p=0;p<3;p++) {
        const id='world-'+s+'-'+p, family=(s*3+p+1)%12;
        const world={id,systemId:system.id,name:prefixes[spine%prefixes.length]+' '+W.WorldFamilies[family].name,x:x+(p===0?0:(p===1?-180:180)),y:y+(p===0?0:(p===1?220:-220)),radius:42+Math.floor(random()*20),family,depth,known:Math.hypot(x,y)<850,surveyed:false,sites:[],backbone:branch===0&&p===0};
        world.known=Math.hypot(world.x,world.y)<850;world.anchor={id,x:world.x,y:world.y};
        if(s===0&&p===0)world.name='Singing Reef';
        if(s===0&&p===1)world.name='Glass Reach';
        for(let index=0;index<2;index++) {
          let ruleId=W.DiscoveryRules[(s*6+p*2+index)%18].id;
          if(world.backbone)ruleId=index===0?([0,3,6,9].includes(spine)?'fuel-spores':'observatory'):'magnetic-keel';
          if(!world.backbone && ['fuel-spores','buried-reservoir'].includes(ruleId))ruleId='tide-lens';
          if(s===33&&p===0&&index===0)ruleId='buried-reservoir';
          if(world.backbone&&spine===8&&index===0)ruleId='mirror-engine';
          const coordinate=world.backbone&&index===1&&[3,7,11].includes(spine)?[3,7,11].indexOf(spine)+1:0;
          const angle=index===0?Math.PI:0;
          const rule=W.DiscoveryRules.find(r=>r.id===ruleId);
          const value=world.backbone&&rule.kind==='fuel'?36:['reverse','reveal'].includes(rule.kind)?rule.value:Math.round(rule.value*(1+depth*.1)*100)/100;
          const site={id:id+'-site-'+index,worldId:id,index,x:world.x+Math.cos(angle)*(world.radius+16),y:world.y+Math.sin(angle)*(world.radius+16),ruleId,coordinate,done:false,depth,value};
          sites.push(site);world.sites.push(site);
        }
        worlds.push(world);system.worlds.push(id);
      }
      systems.push(system);
    }
    const reach={seed,systems,worlds,sites,home,counts:{systems:systems.length,worlds:worlds.length,sites:sites.length,rules:W.DiscoveryRules.length,families:W.WorldFamilies.length}};
    reach.validation=validateReach(reach);
    if(!reach.validation.ok)throw new Error('Unreachable Lantern Reach: '+reach.validation.errors.join(', '));
    return reach;
  }
  function validateReach(reach) {
    const errors=[],all=[reach.home,...reach.worlds],seen=new Set(['home']),queue=[reach.home];
    while(queue.length){const a=queue.shift();for(const b of all)if(!seen.has(b.id)&&Math.hypot(a.x-b.x,a.y-b.y)<=1100){seen.add(b.id);queue.push(b);}}
    if(reach.systems.length!==36||reach.worlds.length!==108||reach.sites.length!==216)errors.push('content cardinality');
    if(new Set(reach.sites.map(s=>s.id)).size!==216)errors.push('duplicate site IDs');
    if(new Set(reach.sites.map(s=>s.ruleId)).size!==18)errors.push('discovery rule coverage');
    if(new Set(reach.worlds.map(w=>w.family)).size!==12)errors.push('family coverage');
    if([0,1,2,3].some(depth=>reach.systems.filter(s=>s.depth===depth).length!==9))errors.push('depth band cardinality');
    if(seen.size!==109)errors.push('disconnected anchor graph');
    if(reach.worlds.some(w=>w.sites.length!==2))errors.push('world without two sites');
    const spine=reach.worlds.filter(w=>w.backbone),coords=reach.sites.filter(s=>s.coordinate);
    if(coords.length!==3||new Set(coords.map(s=>s.coordinate)).size!==3)errors.push('coordinate placement');
    if(spine[0].sites[0].ruleId!=='fuel-spores')errors.push('early fuel');
    let previous=reach.home,totalDistance=0;
    for(const world of spine){const d=Math.hypot(world.x-previous.x,world.y-previous.y);totalDistance+=d;if(d>1100)errors.push('homeward link out of range');previous=world;}
    // Conservative full-thrust budget, finite deposits, and a powered current return.
    const flight=W.Flight;
    let fuel=60,minimumFuel=60;previous=reach.home;
    for(const world of spine){fuel-=Math.hypot(world.x-previous.x,world.y-previous.y)*flight.burn/flight.cruise+1;minimumFuel=Math.min(minimumFuel,fuel);fuel=Math.min(80,fuel+world.sites.filter(s=>s.ruleId==='fuel-spores').reduce((n,s)=>n+s.value,0));previous=world;}
    const returnFuel=totalDistance/flight.flow*flight.burn*flight.discount+4;
    if(minimumFuel<=0||fuel<returnFuel)errors.push('fuel infeasible');
    const seconds=totalDistance/flight.cruise+totalDistance/flight.flow+spine.length*8+18;
    if(seconds>480)errors.push('tide infeasible');
    return {ok:errors.length===0,errors,connectedAnchors:seen.size,backboneWorlds:spine.map(w=>w.id),coordinateSites:coords.map(s=>s.id),minimumFuel:Math.round(minimumFuel*100)/100,estimatedReturnFuel:Math.ceil(returnFuel),estimatedSeconds:Math.ceil(seconds),assumptions:{fuelPerUnit:flight.burn/flight.cruise,speed:flight.cruise,currentDiscount:1-flight.discount,scanSeconds:3,anchorRange:1100}};
  }
  W.generateReach=generateReach;W.validateReach=validateReach;
})(window.Wakekeeper = window.Wakekeeper || {});
