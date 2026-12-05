/* Numerical integration checks: no browser or external dependency required. */
const assert = require('node:assert/strict');
global.window = global;
require('../game/flight-model.js');
require('../game/current-network.js');
require('../game/ship-flight.js');
const W = Wakekeeper;
function fixture() {
  return {
    world: {home: {id:'home', x:0, y:0}, worlds:[{id:'a',x:650,y:0,known:true},{id:'b',x:1300,y:0,known:true},{id:'far',x:1900,y:0,known:true}]},
    ship:{x:650,y:0,vx:0,vy:0,angle:0}, fuel:60,
    modifiers:{thrust:1,brake:1,flow:1,range:0,speed:0,currentWidth:0,currentSpeed:0,linkDiscount:0},
    currents:[{id:'ah',from:'a',to:'home'}],keys:{},reversals:1
  };
}
function advance(s, seconds) {
  for(let i=0;i<seconds*60;i++){W.updateCurrents(s,1/60);W.updateShip(s,1/60);}
}
const s=fixture();
W.updateCurrents(s,0);
const route=W.routePreview(s,'home');
assert(route.fuel<route.directFuel*.3,'directed current receives the fuel discount');
s.fuel=0;advance(s,1);
assert(s.ship.x<620,'zero-fuel tug rides an active current');
assert(W.reverseCurrent(s,'ah'),'reversal is granted');
assert.equal(s.reversals,0);
assert.equal(s.currents[0].from,'home');
assert(!W.reverseCurrent(s,'ah'),'reversal cannot be farmed');
const stranded=fixture();stranded.currents=[];stranded.fuel=0;stranded.ship.vx=150;advance(stranded,15);
assert(Math.hypot(stranded.ship.vx,stranded.ship.vy)<3,'zero-fuel drift reaches the finite failure threshold');
const normal=fixture();normal.currents=[];normal.keys.d=true;advance(normal,5);
const fast=fixture();fast.currents=[];fast.keys.d=true;fast.modifiers.speed=30;advance(fast,5);
assert(fast.ship.vx>normal.ship.vx+25,'top-speed discovery changes flight');
const brake=fixture();brake.currents=[];brake.ship.vx=150;brake.keys.Space=true;advance(brake,.5);
const strongBrake=fixture();strongBrake.currents=[];strongBrake.ship.vx=150;strongBrake.keys.Space=true;strongBrake.modifiers.brake=2;advance(strongBrake,.5);
assert(strongBrake.ship.vx<brake.ship.vx*.3,'brake discovery changes stopping force');
assert(brake.fuel<60&&brake.fuel>59.9,'braking has a small finite fuel price');
const efficient=fixture();efficient.currents=[];efficient.keys.d=true;efficient.modifiers.thrust=.5;advance(efficient,1);
const inefficient=fixture();inefficient.currents=[];inefficient.keys.d=true;advance(inefficient,1);
assert(Math.abs((60-efficient.fuel)*2-(60-inefficient.fuel))<1e-8,'efficiency changes actual thrust cost');
const narrow=fixture();narrow.ship.y=90;W.updateCurrents(narrow,0);assert(!narrow.activeCurrent);
narrow.modifiers.currentWidth=20;W.updateCurrents(narrow,0);assert(narrow.activeCurrent,'width discovery expands the physical current');
const boosted=fixture();boosted.modifiers.currentSpeed=30;advance(boosted,2);
const baseline=fixture();advance(baseline,2);
assert(Math.abs(boosted.ship.vx)>Math.abs(baseline.ship.vx)+20,'current-speed discovery changes travel speed');
const guided=fixture();guided.modifiers.flow=2;advance(guided,.3);
const unguided=fixture();advance(unguided,.3);
assert(Math.abs(guided.ship.vx)>Math.abs(unguided.ship.vx),'flow discovery improves guidance');
const discounted=fixture();discounted.modifiers.linkDiscount=.05;discounted.keys.a=true;advance(discounted,.5);
const fullPrice=fixture();fullPrice.keys.a=true;advance(fullPrice,.5);
assert(discounted.fuel>fullPrice.fuel,'link discount reduces actual fuel consumption');
assert(W.routePreview(discounted,'home').fuel<W.routePreview(fullPrice,'home').fuel,'route price uses discovered discount');
const ranged=fixture();const origin=ranged.world.worlds[0];
assert(!W.anchorsFor(ranged,origin).some(a=>a.id==='far'));
ranged.nextLinkRange=200;
assert(W.anchorsFor(ranged,origin).some(a=>a.id==='far'),'one-use resonator expands anchor choices');
const chain=fixture();chain.ship.x=1300;chain.currents.push({id:'ba',from:'b',to:'a'});W.updateCurrents(chain,0);
assert(W.routePreview(chain,'home').path.length>=3,'directed multi-hop chain beats direct return');
chain.fuel=0;advance(chain,12);
assert(chain.ship.x<350,'zero-fuel chain crosses a junction without turning back');
console.log('Flight verification passed: thrust, drift, brake pricing, currents, chain, reversal, and all integrated flight modifiers.');
