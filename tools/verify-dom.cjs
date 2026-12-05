const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict'),path=require('node:path');
const root=path.resolve(__dirname,'../game'),elements={},events={},frames=[];
const calls=[];
const gradient={addColorStop(){}};
const context=new Proxy({createRadialGradient:()=>gradient},{get:(o,k)=>o[k]||((...args)=>{calls.push([k,...args]);}),set:(o,k,v)=>(calls.push(['set',k,v]),o[k]=v,true)});
function element(id){return elements[id]||(elements[id]={id,innerHTML:'',textContent:'',scrollTop:0,width:900,height:560,tagName:'DIV',addEventListener:(name,fn)=>{events[id+':'+name]=fn;},getContext:()=>context,getBoundingClientRect:()=>({x:0,y:0,left:0,top:0,width:900,height:560})});}
global.window=global;global.document={getElementById:element};global.location={search:'?seed=1'};
global.addEventListener=(name,fn)=>{events['window:'+name]=fn;};global.requestAnimationFrame=fn=>frames.push(fn);global.devicePixelRatio=1;
const scripts=[...fs.readFileSync(path.join(root,'index.html'),'utf8').matchAll(/<script defer src="([^"]+)"/g)].map(m=>m[1]);
for(const script of scripts)vm.runInThisContext(fs.readFileSync(path.join(root,script),'utf8'),{filename:script});
const W=Wakekeeper,s=W.state;
assert.equal(s.world.worlds.length,108);assert.match(element('resources').innerHTML,/FUEL/);assert.match(element('resources').innerHTML,/08:00/);
assert.match(element('instruments').innerHTML,/FIRST LIGHT/);assert.equal(frames.length,1);frames.shift()(1000);
events['window:keydown']({key:'d',target:{tagName:'CANVAS'},preventDefault(){},repeat:false});
assert.equal(s.keys.d,true);W.updateExpedition(s,.5);assert(s.ship.x>0);assert(s.fuel<60);
events['window:keyup']({key:'d'});assert.equal(s.keys.d,false);
s.ship.x=5500;s.ship.y=0;s.fuel=.1;W.drawInstruments(s,true);assert.match(element('instruments').innerHTML,/NO ROUTE HOME ON CURRENT FUEL/);
const first=s.world.worlds[0];s.fuel=50;W.applyDiscovery(s,first.sites[0],first);W.drawInstruments(s,true);
assert.match(element('instruments').innerHTML,/CHOOSE CURRENT ANCHOR/);assert.match(element('instruments').innerHTML,/data-anchor/);
W.chooseAnchor(s,s.choice.anchors[0]);assert.equal(s.currents.length,1);assert.equal(s.status,'playing');
s.scanTarget={id:'dock'};s.scanProgress=1;s.modifiers.currentWidth=30;
W.drawWorld(context,s,{width:900,height:560,camera:s.ship,scale:.72},5);
for(let i=0;i<12;i++){const world=s.world.worlds.find(w=>w.family===i);if(world){world.known=true;W.drawWorld(context,s,{width:900,height:560,camera:world,scale:.72},5);}}
// Canvas regressions: powered plume only; dock and modified scan use actual durations.
s.scanTarget={id:'dock'};s.scanProgress=1;s.thrusting=false;calls.length=0;
W.drawWorld(context,s,{width:900,height:560,camera:s.ship,scale:.72},5);
assert(!calls.some(c=>c[0]==='set'&&c[1]==='fillStyle'&&c[2]==='#58dded'),'coasting plume');
assert(calls.some(c=>c[0]==='arc'&&Math.abs(c[5]-Math.PI/2)<1e-8),'half dock ring');
s.scanTarget={x:200,y:200,id:'echo'};s.modifiers.scan=.5;s.scanProgress=.75;s.thrusting=true;calls.length=0;
W.drawWorld(context,s,{width:900,height:560,camera:s.ship,scale:.72},5);
assert(calls.some(c=>c[0]==='set'&&c[1]==='fillStyle'&&c[2]==='#58dded'),'thrust plume');
assert(calls.some(c=>c[0]==='arc'&&c[1]===200&&Math.abs(c[5]-Math.PI/2)<1e-8),'half modified scan ring');
assert(calls.some(c=>c[0]==='fillText'&&String(c[1]).startsWith('VIA CURRENTS')),'canvas route budget');
s.reversals=1;s.selected=first;calls.length=0;
W.drawWorld(context,s,{width:900,height:560,camera:s.ship,scale:.72},5);W.drawInstruments(s,true);
assert(calls.some(c=>c[0]==='fillText'&&String(c[1]).includes('MIRROR PREVIEW')),'mirror canvas preview');
assert.match(element('instruments').innerHTML,/HOMEWARD PLAN.* → /);
s.scanTarget=null;s.scanProgress=0;s.modifiers.scan=1;
for(const site of s.world.sites.filter(t=>t.coordinate)){W.applyDiscovery(s,site,s.world.worlds.find(w=>w.id===site.worldId));if(s.choice)W.chooseAnchor(s,s.choice.anchors[0]);}
s.ship.x=s.ship.y=0;s.ship.vx=s.ship.vy=0;s.keys={e:true};s.scanTarget=null;s.scanProgress=0;
for(let i=0;i<45;i++)W.updateExpedition(s,.05);assert.equal(s.status,'won');W.drawInstruments(s,true);
assert.match(element('instruments').innerHTML,/EXPEDITION RETURNED/);assert.match(element('instruments').innerHTML,/COORDINATES 3\/3/);assert.match(element('instruments').innerHTML,/REVIEW ATLAS/);
W.restart();assert.equal(W.state.status,'tutorial');assert.equal(W.state.coordinates.length,0);assert.equal(W.state.fuel,60);
console.log('PASS actual ordered scripts, main animation frame, keyboard intent, resource DOM, home warning, anchor choices, 12-family drawing, docking win DOM, restart. Mock DOM cannot verify actual browser layout or pixel output.');
