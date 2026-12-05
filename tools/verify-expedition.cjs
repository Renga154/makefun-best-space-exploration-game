/* Headless integration checks: no DOM, browser, rendering, or external packages. */
'use strict';
const fs=require('node:fs'),vm=require('node:vm'),path=require('node:path'),assert=require('node:assert/strict');
const context={console,Math,Set,Map};context.window=context;vm.createContext(context);
for(const file of ['flight-model','discovery-data','world-families','generate-world','journal','current-network','ship-flight','expedition-state','survey'])vm.runInContext(fs.readFileSync(path.join(__dirname,'../game',file+'.js'),'utf8'),context,{filename:file+'.js'});
const W=context.Wakekeeper;let passed=0,failed=0;
function check(name,fn){try{fn();passed++;console.log('PASS '+name);}catch(error){failed++;console.error('FAIL '+name+': '+error.message);}}
function fresh(){return W.createExpedition(1);}
function effect(s,id){const site=s.world.sites.find(x=>x.ruleId===id);assert.ok(site,'rule assigned '+id);const world=s.world.worlds.find(w=>w.id===site.worldId);W.applyDiscovery(s,site,world);return site;}
function scan(s,site){s.ship.x=site.x;s.ship.y=site.y;s.ship.vx=s.ship.vy=0;s.keys={e:true};W.updateSurvey(s,3.01);}
check('1000 seeds: exact counts, unique sites, all rules/families, connected and viable',()=>{for(let seed=0;seed<1000;seed++){const r=W.generateReach(seed);assert.equal(r.systems.length,36);assert.equal(r.worlds.length,108);assert.equal(r.sites.length,216);assert.equal(new Set(r.sites.map(s=>s.id)).size,216);assert.equal(new Set(r.sites.map(s=>s.ruleId)).size,18);assert.equal(new Set(r.worlds.map(w=>w.family)).size,12);assert.equal(r.validation.ok,true);assert.equal(r.validation.connectedAnchors,109);}});
check('scarce deposits, fog, curved spine and four strategic anchors',()=>{
  const s=fresh(),spine=s.world.worlds.filter(w=>w.backbone);
  assert.equal(s.world.worlds.filter(w=>w.sites.some(t=>W.DiscoveryRules.find(r=>r.id===t.ruleId).kind==='fuel')).length,5);
  assert.equal(spine.filter(w=>w.sites.some(t=>t.ruleId==='fuel-spores')).length,4);
  assert(s.world.worlds.some(w=>!w.known));
  assert(s.world.worlds.filter(w=>w.known).every(w=>Math.hypot(w.x,w.y)<850));
  assert(new Set(spine.map(w=>w.y)).size>10);
  assert(spine.every(w=>Math.abs(w.y)<=450));
  for(const w of spine){w.known=true;w.surveyed=true;const anchors=W.anchorsFor(s,w);assert(anchors.length<=4);assert.equal(new Set(anchors.map(a=>a.id)).size,anchors.length);}
});
check('observatory reveals nearest unknown valuable signals',()=>{
  const s=fresh(),world=s.world.worlds[0],site=s.world.sites.find(t=>t.ruleId==='observatory');
  const before=s.world.worlds.filter(w=>!w.known);
  const high=before.filter(w=>w.sites.some(t=>t.coordinate||['fuel-spores','buried-reservoir','mirror-engine'].includes(t.ruleId))).sort((a,b)=>Math.hypot(a.x-world.x,a.y-world.y)-Math.hypot(b.x-world.x,b.y-world.y));
  W.applyDiscovery(s,{...site,done:false,value:2},world);
  assert(high.slice(0,2).every(w=>w.known&&w.revealed));
});
check('teaching survey freezes tide, starts it only after anchor selection',()=>{const s=fresh();W.updateExpedition(s,1);assert.equal(s.tide,480);scan(s,s.world.worlds[0].sites[0]);assert.ok(s.choice);assert.equal(s.status,'tutorial');W.chooseAnchor(s,s.world.home);assert.equal(s.status,'playing');assert.equal(s.currents.length,1);W.updateExpedition(s,1);assert.equal(s.tide,479);});
check('second site grants finding without a second current or choice',()=>{const s=fresh(),w=s.world.worlds[0];scan(s,w.sites[0]);W.chooseAnchor(s,s.world.home);scan(s,w.sites[1]);assert.equal(w.sites[1].done,true);assert.equal(s.currents.length,1);assert.equal(s.choice,null);});
check('finite fuel deposit cannot be farmed',()=>{const s=fresh();s.fuel=20;const site=effect(s,'fuel-spores');assert.equal(s.fuel,56);const n=s.journal.length;assert.equal(W.applyDiscovery(s,site,s.world.worlds[0]),false);assert.equal(s.fuel,56);assert.equal(s.journal.length,n);});
check('all three coordinates recovered once, home dock wins',()=>{const s=fresh();s.status='playing';for(const site of s.world.sites.filter(x=>x.coordinate)){const w=s.world.worlds.find(w=>w.id===site.worldId);W.applyDiscovery(s,site,w);s.choice=null;}assert.equal(s.coordinates.length,3);s.ship.x=s.ship.y=0;s.keys={e:true};W.updateSurvey(s,2.01);assert.equal(s.status,'won');});
check('early home dock explicitly returns incomplete expedition',()=>{const s=fresh();s.status='playing';s.keys={e:true};W.updateSurvey(s,2.01);assert.equal(s.status,'returned');assert.match(s.reason,/Partial/);});
check('tide expiration produces failure',()=>{const s=fresh();s.status='playing';s.tide=.01;W.updateExpedition(s,.02);assert.equal(s.status,'failed');});
check('empty fuel away from current produces failure; zero fuel in current rides',()=>{const s=fresh();s.status='playing';s.ship.x=1500;s.fuel=0;W.updateExpedition(s,.1);assert.equal(s.status,'failed');const a=fresh(),w=a.world.worlds[0];a.status='playing';a.currents=[{id:'test',from:w.id,to:'home',origin:w.id}];a.ship.x=350;a.ship.y=w.y*.7;a.fuel=0;W.updateExpedition(a,.1);assert.equal(a.status,'playing');assert.ok(a.ship.vx<0);});
check('every authored discovery modifies simulation state and records numbers',()=>{for(const rule of W.DiscoveryRules){const s=fresh();s.fuel=10;const before=JSON.stringify({fuel:s.fuel,maxFuel:s.maxFuel,tide:s.tide,modifiers:s.modifiers,reversals:s.reversals,world:s.world.worlds.map(w=>w.revealed),nextLinkRange:s.nextLinkRange});effect(s,rule.id);const after=JSON.stringify({fuel:s.fuel,maxFuel:s.maxFuel,tide:s.tide,modifiers:s.modifiers,reversals:s.reversals,world:s.world.worlds.map(w=>w.revealed),nextLinkRange:s.nextLinkRange});assert.notEqual(after,before,rule.id+' has no effect');assert.match(s.journal[s.journal.length-1].effect,/\d/,rule.id+' journal lacks numerical effect');}});
check('depth-scaled concrete site values are applied',()=>{const s=fresh();s.fuel=1;const site=s.world.sites.find(x=>x.ruleId==='fuel-spores'&&x.depth===3);W.applyDiscovery(s,site,s.world.worlds.find(w=>w.id===site.worldId));assert.ok(Math.abs(s.fuel-(1+site.value))<.001);});
check('resonator extends next anchor range and is consumed once',()=>{const s=fresh(),w=s.world.worlds[0];s.world.worlds.forEach(x=>x.known=false);const far={id:'test-far',x:w.x+1300,y:w.y,known:true};s.world.worlds.push(far);assert.ok(!W.anchorsFor(s,w).some(x=>x.id===far.id));s.nextLinkRange=350;const anchors=W.anchorsFor(s,w);assert.ok(anchors.some(x=>x.id===far.id),'extension should expose an anchor beyond1100');s.choice={world:w,anchors};W.chooseAnchor(s,far);assert.equal(s.nextLinkRange,0);});
check('current width finding changes navigable corridor',()=>{const s=fresh(),w=s.world.worlds[0];s.currents=[{id:'test',from:w.id,to:'home'}];s.ship.x=300;s.ship.y=w.y*.6+85*Math.hypot(w.x,w.y)/w.x;W.updateCurrents(s,0);assert.equal(s.activeCurrent,null);s.modifiers.currentWidth=16;W.updateCurrents(s,0);assert.ok(s.activeCurrent);});
check('speed finding increases ordinary top speed',()=>{const a=fresh(),b=fresh();a.keys=b.keys={d:true};b.modifiers.speed=12;for(let i=0;i<300;i++){W.updateShip(a,.02);W.updateShip(b,.02);}assert.ok(b.ship.vx>a.ship.vx+5);});
check('sail increases flow speed; siphon reduces current thrust cost',()=>{const a=fresh(),b=fresh();a.activeCurrent=b.activeCurrent={id:'test'};a.currentVector=b.currentVector={x:1,y:0,cross:0};a.keys=b.keys={d:true};b.modifiers.currentSpeed=10;b.modifiers.linkDiscount=.05;for(let i=0;i<100;i++){W.updateShip(a,.02);W.updateShip(b,.02);}assert.ok(b.ship.vx>a.ship.vx);assert.ok(b.fuel>a.fuel);});
check('scan requires a three-second hold and choices pause the tide',()=>{const s=fresh(),site=s.world.worlds[0].sites[0];s.ship.x=site.x;s.ship.y=site.y;s.keys={e:true};W.updateSurvey(s,2.9);assert.equal(site.done,false);W.updateSurvey(s,.11);assert.equal(site.done,true);s.status='playing';const tide=s.tide;W.updateExpedition(s,10);assert.equal(s.tide,tide);});
check('mirror reversal is finite and changes directional route estimates',()=>{const s=fresh(),w=s.world.worlds[0];s.currents=[{id:'test',from:w.id,to:'home',origin:w.id}];s.ship.x=w.x;s.ship.y=w.y;const before=W.routePreview(s,s.world.home).fuel;assert.equal(W.reverseCurrent(s,'test'),false);s.reversals=1;assert.equal(W.reverseCurrent(s,'test'),true);assert.equal(s.reversals,0);assert.equal(s.currents[0].from,'home');assert.ok(W.routePreview(s,s.world.home).fuel>before);assert.equal(W.reverseCurrent(s,'test'),false);});
console.log(JSON.stringify({passed,failed}));process.exitCode=failed?1:0;
