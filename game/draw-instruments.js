(function(W){
  'use strict';
  const esc=x=>String(x).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  W.formatTime=t=>Math.floor(Math.max(0,t)/60).toString().padStart(2,'0')+':'+Math.floor(Math.max(0,t)%60).toString().padStart(2,'0');
  const fuel=n=>n.toFixed(1),btn=(action,text)=>'<button data-action="'+action+'">'+text+'</button>';
  function routeRow(label,cost,time,good){return '<div class="route '+(good?'good':'')+'"><span>'+label+'</span><b>'+fuel(cost)+' F / '+W.formatTime(time)+'</b></div>';}
  W.drawInstruments=function(s,force){
    const resources=document.getElementById('resources');
    resources.innerHTML='<div class="resource '+(s.fuel<15?'danger':'')+'"><small>FUEL</small><strong>'+Math.floor(s.fuel)+'<em>/'+s.maxFuel.toFixed(0)+'</em></strong></div><div class="resource '+(s.tide<120?'danger':'')+'"><small>TIDE'+(s.status==='tutorial'?' · WAITING':'')+'</small><strong>'+W.formatTime(s.tide)+'</strong></div><div class="resource"><small>COORDINATES</small><strong>'+s.coordinates.length+'<em>/3</em></strong></div>';
    const home=W.routePreview(s,s.world.home),selected=s.selected||s.world.worlds[0],route=W.routePreview(s,selected),terminal=['won','failed','returned'].includes(s.status);
    let html='<div class="eyebrow">WICK / TUNING-FORK SURVEY TUG</div>';
    if(terminal&&!s.atlasReview){
      html+='<div class="result"><h3>'+(s.status==='won'?'EXPEDITION RETURNED':s.status==='returned'?'PARTIAL RETURN':'SIGNAL LOST')+'</h3><p>'+esc(s.reason)+'</p><p>COORDINATES '+s.coordinates.length+'/3<br>'+W.surveyedCount(s)+' worlds surveyed · '+s.currents.length+' currents<br>Tide remaining '+W.formatTime(s.tide)+'</p>'+btn('restart','NEW EXPEDITION')+btn('atlas','REVIEW ATLAS')+'</div>';
    }else if(s.choice){
      const w=s.choice.world,f=W.WorldFamilies[w.family];html+='<h3>CURRENT AWAKENING</h3><p>'+esc(f.name.toUpperCase())+' · '+esc(w.name)+'</p><div class="notice">'+esc(s.journal[s.journal.length-1].effect)+'<br>CHOOSE CURRENT ANCHOR · clock paused</div>';
      for(const a of s.choice.anchors){const dist=Math.hypot(w.x-a.x,w.y-a.y),d=W.flightLeg(s,dist,false),c=W.flightLeg(s,dist,true),direct=d.fuel,current=c.fuel;html+='<button class="anchor" data-anchor="'+a.id+'">'+(Math.hypot(a.x,a.y)<Math.hypot(w.x,w.y)?'HOMEWARD':'OUTWARD')+' · '+esc(a.name)+' <span class="cost-pill">'+fuel(current)+' F</span><small>DIRECT '+fuel(direct)+' F / '+W.formatTime(d.time)+' · CURRENT '+fuel(current)+' F / '+W.formatTime(c.time)+'</small></button>';}
    }else{
      html+='<h3>'+esc(selected.name)+'</h3><p>'+(selected.id==='home'?'HOME LANTERN · hold E within the beacon to dock':esc(W.WorldFamilies[selected.family].name.toUpperCase())+' · BAND '+(selected.depth+1)+' · '+selected.sites.filter(x=>x.done).length+'/2 SITES')+'</p>';
      html+=routeRow('DIRECT',route.directFuel,route.directTime,false)+routeRow('VIA CURRENTS',route.fuel,route.time,true);
      html+='<p>HOMEWARD PLAN</p>'+routeRow('DIRECT HOME',home.directFuel,home.directTime,false)+routeRow('CURRENT CHAIN',home.fuel,home.time,true);
      if(home.fuel>s.fuel)html+='<div class="warning">NO ROUTE HOME ON CURRENT FUEL</div>';
      if(s.status==='tutorial')html+='<div class="notice">FIRST LIGHT<br>Fly right to Singing Reef. Brake near a site ring; hold E for 3 seconds. Choose where its current flows. Tide starts afterward.</div>';
      else html+='<p>'+esc(s.notice)+'</p>';
      if(s.scanTarget)html+='<div class="notice">'+(s.scanTarget.id==='dock'?'HOLD E · DOCK':s.scanTarget.coordinate?'HOLD E · RECOVER COORDINATE '+s.scanTarget.coordinate:'HOLD E · SURVEY SITE '+(s.scanTarget.index+1))+'<div class="progress"><i style="width:'+Math.min(100,s.scanProgress/W.scanDuration(s)*100)+'%"></i></div></div>';
      html+=btn(s.paused?'resume':'pause',s.paused?'RESUME FLIGHT [P]':'PAUSE / INSPECT [P]')+btn('home','PLOT HOME [H]');
      if(s.reversals){const flip=s.currents.find(c=>c.from===selected.id);
        if(flip){const after=W.routePreview({...s,activeCurrent:s.activeCurrent===flip?null:s.activeCurrent,currents:s.currents.map(c=>c===flip?{...c,from:c.to,to:c.from}:c)},s.world.home);html+='<div class="notice">REVERSAL PREVIEW · '+s.reversals+' CHARGE'+(s.reversals>1?'S':'')+'<br>AFTER [R] '+esc(W.getAnchor(s,flip.to).name)+' → '+esc(W.getAnchor(s,flip.from).name)+'<br>HOMEWARD PLAN '+fuel(home.fuel)+' → '+fuel(after.fuel)+' F ('+(after.fuel<home.fuel?'SAVES ':'ADDS ')+fuel(Math.abs(after.fuel-home.fuel))+' F)</div>';}
        html+=btn('reverse','REVERSE CURRENT [R] · '+s.reversals);}
    }
    html+='<div class="rule"></div><h2>ATLAS / LANTERN REACH</h2><canvas class="atlas" id="atlas" width="540" height="230" aria-label="Atlas: click a world to plot it"></canvas><p>'+s.world.systems.length+' SYSTEMS · '+s.world.worlds.length+' WORLDS<br>'+W.surveyedCount(s)+' SURVEYED · '+s.world.sites.filter(x=>x.done).length+'/'+s.world.sites.length+' SITES · '+s.currents.length+' CURRENTS</p>'+btn('logs',s.showLog?'CLOSE FINDINGS':'ALL FINDINGS')+btn('restart','NEW EXPEDITION');
    if(s.showLog)html+='<div class="notice">'+s.journal.slice().reverse().map(j=>'<p><b>'+esc(j.title)+'</b><br>'+esc(j.effect)+'</p>').join('')+'</div>';
    // Preserve scroll position while updating readings.
    const panel=document.getElementById('instruments'),scroll=panel.scrollTop;if(panel.innerHTML!==html)panel.innerHTML=html;panel.scrollTop=scroll;
    W.drawAtlas(document.getElementById('atlas'),s);
    document.getElementById('journal').innerHTML=s.journal.slice(-3).reverse().map(j=>'<div class="entry"><strong>'+esc(j.title)+'</strong>'+esc(j.effect)+'</div>').join('');
    document.getElementById('scene-note').textContent=s.choice?'CURRENT AWAKENING / CHOOSE A DIRECTION':terminal?'LANTERN REACH / EXPEDITION ARCHIVE':s.paused?'ROUTE INSPECTION / CLOCK PAUSED':s.activeCurrent?'RIDING A ONE-WAY WAKE / FUEL COST −95%':s.status==='tutorial'?'FIRST LIGHT / THE TIDE IS WAITING':'SURVEY THE REACH / RETURN BEFORE THE TIDE';
    document.getElementById('status').textContent=s.notice;
  };
  W.drawAtlas=function(canvas,s){
    const ctx=canvas.getContext('2d'),ww=canvas.width,hh=canvas.height;
    const map=a=>({x:22+a.x/6000*(ww-44),y:hh/2+a.y/1800*(hh-30)});
    ctx.fillStyle='#07121d';ctx.fillRect(0,0,ww,hh);ctx.lineWidth=1;
    for(const c of s.currents){const a=map(W.getAnchor(s,c.from)),b=map(W.getAnchor(s,c.to));ctx.strokeStyle='#75d2b4';ctx.beginPath();ctx.moveTo(a.x,a.y);ctx.lineTo(b.x,b.y);ctx.stroke();}
    for(const w of s.world.worlds.filter(w=>w.known)){const a=map(w);ctx.fillStyle=w.revealed?'#fff5ad':w.surveyed?'#a3edce':'#3b6275';ctx.beginPath();ctx.arc(a.x,a.y,w.revealed?4:2,0,Math.PI*2);ctx.fill();}
    for(const site of s.world.sites.filter(x=>x.coordinate&&!x.done&&W.getAnchor(s,x.worldId).known)){const a=map(site);ctx.strokeStyle='#ffc777';ctx.strokeRect(a.x-5,a.y-5,10,10);ctx.fillStyle='#ffc777';ctx.font='12px Arial';ctx.fillText(site.coordinate,a.x+7,a.y+4);}
    const home=map(s.world.home);ctx.fillStyle='#fff3b0';ctx.fillRect(home.x-4,home.y-4,8,8);
    const p=map(s.ship);ctx.fillStyle='#ffffff';ctx.beginPath();ctx.arc(p.x,p.y,4,0,Math.PI*2);ctx.fill();
    if(s.selected){const a=map(s.selected);ctx.strokeStyle='#f1eed2';ctx.strokeRect(a.x-6,a.y-6,12,12);}
    canvas.onclick=e=>{const r=canvas.getBoundingClientRect(),x=(e.clientX-r.left)/r.width*ww,y=(e.clientY-r.top)/r.height*hh;let best=null,d=Infinity;for(const a of [s.world.home,...s.world.worlds.filter(w=>w.known)]){const p=map(a),dd=Math.hypot(x-p.x,y-p.y);if(dd<d){d=dd;best=a;}}if(best){s.selected=best;s.paused=true;W.drawInstruments(s,true);}};
  };
})(window.Wakekeeper=window.Wakekeeper||{});
