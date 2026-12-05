(function(W){
  'use strict';
  W.bindControls=function(canvas,getState,restart){
    window.addEventListener('keydown',e=>{
      if(e.target.tagName==='BUTTON'&&['Enter',' '].includes(e.key))return;
      const s=getState(),key=e.key.length===1?e.key.toLowerCase():e.key;
      if([' ','ArrowLeft','ArrowRight','ArrowUp','ArrowDown','Tab'].includes(key))e.preventDefault();
      if(e.repeat)return;s.keys[key]=true;
      if(key==='p'||key==='Escape'){s.paused=!s.paused;s.keys={};}
      if(key==='h'){s.selected=s.world.home;s.paused=true;}
      if(key==='r')W.reverseSelected(s);
      if(key==='n')restart();
    });
    window.addEventListener('keyup',e=>{const s=getState();s.keys[e.key.length===1?e.key.toLowerCase():e.key]=false;});
    window.addEventListener('blur',()=>{const s=getState();s.keys={};s.paused=true;});
    canvas.addEventListener('click',e=>{
      const s=getState(),r=canvas.getBoundingClientRect(),x=(e.clientX-r.left-r.width/2)/s.scale+s.camera.x,y=(e.clientY-r.top-r.height/2)/s.scale+s.camera.y;
      const anchors=s.choice?s.choice.anchors:[s.world.home,...s.world.worlds.filter(w=>w.known)];
      let nearest=null,best=Infinity;
      for(const a of anchors){const d=Math.hypot(a.x-x,a.y-y);if(d<best){best=d;nearest=a;}}
      if(nearest&&best<130){if(s.choice)W.chooseAnchor(s,nearest);else{s.selected=nearest;s.paused=true;}}
      else if(!s.choice){s.paused=!s.paused;s.keys={};}
      W.drawInstruments(s,true);
    });
    canvas.addEventListener('wheel',e=>{e.preventDefault();const s=getState();s.scale=Math.max(.25,Math.min(1.2,s.scale*(e.deltaY>0?.9:1.1)));},{passive:false});
    document.getElementById('instruments').addEventListener('pointerover',e=>{const b=e.target.closest('button[data-anchor]');getState().hoverAnchor=b?b.dataset.anchor:null;});
    document.getElementById('instruments').addEventListener('pointerleave',()=>{getState().hoverAnchor=null;});
    document.getElementById('instruments').addEventListener('click',e=>{
      const b=e.target.closest('button');if(!b)return;const s=getState();
      if(b.dataset.anchor){W.chooseAnchor(s,W.getAnchor(s,b.dataset.anchor));}
      if(b.dataset.action==='resume'){s.paused=false;s.atlasReview=false;}
      if(b.dataset.action==='pause')s.paused=!s.paused;
      if(b.dataset.action==='restart')restart();
      if(b.dataset.action==='home'){s.selected=s.world.home;s.paused=true;}
      if(b.dataset.action==='reverse')W.reverseSelected(s);
      if(b.dataset.action==='atlas'){s.atlasReview=!s.atlasReview;}
      if(b.dataset.action==='logs'){s.showLog=!s.showLog;s.paused=true;}
      W.drawInstruments(getState(),true);
    });
  };
  W.reverseSelected=function(s){
    const current=s.currents.find(c=>c.from===(s.selected&&s.selected.id))||s.activeCurrent;
    if(current&&W.reverseCurrent(s,current.id)){W.recordDiscovery(s,'Mirror engine fired','REVERSED '+W.getAnchor(s,current.from).name+' → '+W.getAnchor(s,current.to).name+' · charges −1');}
    else s.notice='Select a surveyed current source. A Mirror Engine supplies one reversal charge.';
  };
})(window.Wakekeeper=window.Wakekeeper||{});
