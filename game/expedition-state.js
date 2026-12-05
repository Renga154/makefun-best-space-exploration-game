(function(W){
  'use strict';
  W.createExpedition=function(seed){
    const world=W.generateReach(seed);
    const s={world,seed,ship:{x:0,y:0,vx:0,vy:0,angle:0},fuel:60,maxFuel:80,tide:480,
      status:'tutorial',keys:{},currents:[],journal:[],coordinates:[],reversals:0,
      modifiers:{thrust:1,brake:1,flow:1,scan:1,range:0,speed:0,currentWidth:0,currentSpeed:0,linkDiscount:0},
      selected:world.worlds[0],scanProgress:0,scanTarget:null,choice:null,paused:false,atlasReview:false,
      camera:{x:0,y:0},scale:0.72,elapsed:0,notice:'FIRST LIGHT · Survey the near reef. The tide waits for your first current.'};
    W.recordDiscovery(s,'Home Lantern','Departure fuel: 60 / 80. Recover three coordinates, then hold E at home.');return s;
  };
  W.finishExpedition=function(s,status,reason){s.status=status;s.reason=reason;s.paused=false;s.choice=null;s.keys={};};
  W.updateExpedition=function(s,dt){
    if(s.paused||s.choice||!['tutorial','playing'].includes(s.status))return;
    if(s.status==='playing'){s.tide=Math.max(0,s.tide-dt);s.elapsed+=dt;}
    W.updateCurrents(s,dt);W.updateShip(s,dt);W.updateSurvey(s,dt);
    if(s.tide<=0)W.finishExpedition(s,'failed','The stellar tide closed the Reach. Your findings survive in the recovery log.');
    if(s.fuel<=0&&!s.activeCurrent&&Math.hypot(s.ship.vx,s.ship.vy)<3&&Math.hypot(s.ship.x,s.ship.y)>125)
      W.finishExpedition(s,'failed','Fuel exhausted outside a current. Coasting could carry you no farther.');
  };
})(window.Wakekeeper=window.Wakekeeper||{});
