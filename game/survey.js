(function(W){
  'use strict';
  W.applyDiscovery=function(s,site,world){
    if(site.done)return false;site.done=true;
    world.known=true;
    for(const neighbour of s.world.worlds)if(Math.hypot(neighbour.x-world.x,neighbour.y-world.y)<850)neighbour.known=true;
    const rule=W.DiscoveryRules.find(r=>r.id===site.ruleId)||W.DiscoveryRules[0],v=Number(site.value===undefined?rule.value:site.value)||0;let effect='';
    switch(rule.kind){
      case 'fuel':{const before=s.fuel;s.fuel=Math.min(s.maxFuel,s.fuel+v);effect='FUEL +'+(s.fuel-before).toFixed(1)+' (deposit spent)';break;}
      case 'tide':s.tide+=v;effect='TIDE +'+v+'s';break;
      case 'capacity':s.maxFuel+=v;effect='FUEL CAPACITY +'+v;break;
      case 'efficiency':s.modifiers.thrust=Math.max(.35,s.modifiers.thrust-v);effect='THRUST COST −'+Math.round(v*100)+'% baseline';break;
      case 'reveal':{const targets=s.world.worlds.filter(w=>!w.known).sort((a,b)=>{const value=w=>w.sites.some(t=>t.coordinate||['fuel-spores','buried-reservoir','mirror-engine'].includes(t.ruleId))?0:1;return value(a)-value(b)||Math.hypot(a.x-world.x,a.y-world.y)-Math.hypot(b.x-world.x,b.y-world.y);}).slice(0,v);targets.forEach(w=>{w.revealed=true;w.known=true;});effect='DISTANT SIGNALS +'+targets.length+' (bright atlas markers)';break;}
      case 'scan':s.modifiers.scan=Math.max(.4,s.modifiers.scan-v/3);effect='SCAN DURATION −'+v+'s baseline';break;
      case 'range':s.modifiers.range+=v;effect='ANCHOR RANGE +'+v+'m';break;
      case 'speed':s.modifiers.speed+=v;effect='TOP SPEED +'+v+'m/s';break;
      case 'brake':s.modifiers.brake+=v;effect='BRAKE FORCE +'+Math.round(v*100)+'%';break;
      case 'reverse':s.reversals+=v;effect='CURRENT REVERSALS +'+v+' · select a link, press R';break;
      case 'linkRange':s.nextLinkRange=(s.nextLinkRange||0)+v;effect='NEXT LINK RANGE +'+v+'m';break;
      case 'currentBoost':s.modifiers.flow+=v;effect='FLOW GUIDANCE +'+Math.round(v*100)+'%';break;
      case 'currentWidth':s.modifiers.currentWidth+=v;effect='CURRENT WIDTH +'+v+'m';break;
      case 'linkDiscount':s.modifiers.linkDiscount=Math.min(.12,s.modifiers.linkDiscount+v);effect='CURRENT THRUST COST −'+Math.round(v*100)+'% baseline';break;
      case 'currentSpeed':s.modifiers.currentSpeed+=v;effect='FLOW SPEED +'+v+'m/s';break;
      default:effect=rule.description||'Finding recorded';
    }
    W.recordDiscovery(s,rule.name,effect);
    if(site.coordinate&&!s.coordinates.includes(site.coordinate)){s.coordinates.push(site.coordinate);W.recordDiscovery(s,'COORDINATE '+site.coordinate+' RECOVERED','NAVIGATION '+s.coordinates.length+'/3 · return to Home Lantern');}
    if(!world.surveyed){world.surveyed=true;s.choice={world,anchors:W.anchorsFor(s,world)};s.keys={};}return true;
  };
  W.chooseAnchor=function(s,anchor){
    if(!s.choice||!s.choice.anchors.some(a=>a.id===anchor.id))return;const world=s.choice.world;
    if(!s.currents.some(c=>c.origin===world.id)){s.currents.push({id:'wake-'+world.id,origin:world.id,from:world.id,to:anchor.id,color:W.WorldFamilies[world.family].color});W.recordDiscovery(s,world.name+' → '+anchor.name,'ONE-WAY CURRENT · flow fuel −95%');}
    s.choice=null;s.nextLinkRange=0;s.scanProgress=0;
    if(s.status==='tutorial'){s.status='playing';s.notice='THE TIDE HAS STARTED · follow the coordinate markers. Each world has two sites.';}
  };
  W.updateSurvey=function(s,dt){
    if(s.choice)return;const ship=s.ship;
    for(const world of s.world.worlds)if(Math.hypot(world.x-ship.x,world.y-ship.y)<850)world.known=true;
    if(Math.hypot(ship.x,ship.y)<115&&s.keys.e&&s.status==='playing'){
      if(!s.scanTarget||s.scanTarget.id!=='dock'){s.scanTarget={id:'dock'};s.scanProgress=0;}s.scanProgress+=dt;
      if(s.scanProgress>=2)W.finishExpedition(s,s.coordinates.length===3?'won':'returned',s.coordinates.length===3?'All three coordinates restored. The Lantern Reach remembers your road.':'Partial expedition banked. Recover all three coordinates for a complete return.');return;
    }
    let nearest=null,dist=Infinity;for(const site of s.world.sites){if(site.done)continue;const d=Math.hypot(ship.x-site.x,ship.y-site.y);if(d<dist){dist=d;nearest=site;}}
    const target=dist<145?nearest:null;if(s.scanTarget!==target){s.scanProgress=0;s.scanTarget=target;}
    if(target&&s.keys.e){s.scanProgress+=dt;if(s.scanProgress>=3*s.modifiers.scan){const world=s.world.worlds.find(w=>w.id===target.worldId);W.applyDiscovery(s,target,world);s.scanProgress=0;}}
    else s.scanProgress=Math.max(0,s.scanProgress-dt*2);
  };
})(window.Wakekeeper=window.Wakekeeper||{});
