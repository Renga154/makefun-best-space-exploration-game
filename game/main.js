(function(W){
  'use strict';
  W.startGame=function(){
    const query=new URLSearchParams(location.search);let seed=Number(query.get('seed')||1),s=W.createExpedition(seed);
    const canvas=document.getElementById('game'),ctx=canvas.getContext('2d');let last=0,hud=0;
    W.state=s;W.restart=function(){s=W.createExpedition(++seed);W.state=s;W.drawInstruments(s,true);};
    W.bindControls(canvas,()=>s,W.restart);W.drawInstruments(s,true);
    function frame(now){
      const dt=Math.min(.05,(now-last)/1000||0);last=now;W.updateExpedition(s,dt);
      const box=canvas.getBoundingClientRect(),ratio=Math.min(window.devicePixelRatio||1,2),width=box.width,height=box.height;
      if(canvas.width!==Math.round(width*ratio)||canvas.height!==Math.round(height*ratio)){canvas.width=Math.round(width*ratio);canvas.height=Math.round(height*ratio);}
      ctx.setTransform(ratio,0,0,ratio,0,0);
      const focus=s.choice?s.choice.world:s.ship,look=s.status==='tutorial'?160:0;
      const targetX=focus.x+look,targetY=focus.y;s.camera.x+=(targetX-s.camera.x)*Math.min(1,dt*4);s.camera.y+=(targetY-s.camera.y)*Math.min(1,dt*4);
      W.drawWorld(ctx,s,{width,height,camera:s.camera,scale:s.scale},now/1000);
      if(now-hud>180){W.drawInstruments(s);hud=now;}
      requestAnimationFrame(frame);
    }
    requestAnimationFrame(frame);
  };
  W.startGame();
})(window.Wakekeeper=window.Wakekeeper||{});
