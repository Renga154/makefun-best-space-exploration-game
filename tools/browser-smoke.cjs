const assert = require('node:assert/strict');
const {chromium} = require('/opt/hatch/skills/spaces/ts-runtime/dist/node_modules/playwright-core');
const fs = require('node:fs'), crypto = require('node:crypto');
(async()=>{
  const policy='/var/lib/hatch-browser/rootfs-base/usr/share/hatch/chromium/webgl-allowed-domains.txt';
  const browser=await chromium.launch({executablePath:'/opt/meta-chromium/chrome',headless:true,args:['--no-sandbox','--disable-dev-shm-usage','--hatch-webgl-allowed-domains-file='+policy,'--hatch-webgl-allowed-domains-sha256='+crypto.createHash('sha256').update(fs.readFileSync(policy)).digest('hex')]});
  const page=await browser.newPage({viewport:{width:1280,height:800}}),errors=[];
  page.on('pageerror',e=>errors.push(String(e)));
  await page.goto('file:///home/hatch/workspace/makefun-pilot/entry-space/game/index.html?seed=1');
  await page.waitForTimeout(400);
  assert.equal(await page.evaluate(()=>Wakekeeper.state.world.worlds.length),108);
  assert.equal(await page.evaluate(()=>Wakekeeper.state.status),'tutorial');
  await page.keyboard.down('d');await page.waitForTimeout(2700);await page.keyboard.up('d');
  await page.keyboard.down('Space');await page.waitForTimeout(700);await page.keyboard.up('Space');
  const flight=await page.evaluate(()=>({x:Wakekeeper.state.ship.x,fuel:Wakekeeper.state.fuel,tide:Wakekeeper.state.tide}));
  assert(flight.x>20);assert(flight.fuel<60);assert.equal(flight.tide,480);
  // Isolate survey and anchor interactions from flight precision, using live state and real key holds.
  await page.evaluate(()=>{const s=Wakekeeper.state,t=s.world.worlds[0].sites[0];s.ship.x=t.x;s.ship.y=t.y;s.ship.vx=s.ship.vy=0;});
  await page.keyboard.down('e');await page.waitForTimeout(3300);await page.keyboard.up('e');
  assert(await page.evaluate(()=>!!Wakekeeper.state.choice));
  const anchorCount=await page.locator('button[data-anchor]').count();
  assert(anchorCount>0&&anchorCount<=4);
  async function checkPanel(label){
    const box=await page.evaluate(()=>{const p=document.getElementById('instruments');return {height:p.clientHeight,scroll:p.scrollHeight,width:p.clientWidth,content:p.scrollWidth};});
    assert(box.scroll<=box.height+1,label+' vertical overflow '+JSON.stringify(box));
    assert(box.content<=box.width+1,label+' horizontal overflow '+JSON.stringify(box));
    return box;
  }
  await checkPanel('four-anchor choice');
  await page.screenshot({path:'/tmp/wakekeeper-awakening.png'});
  await page.locator('button[data-anchor]').first().click();
  assert.equal(await page.evaluate(()=>Wakekeeper.state.status),'playing');
  assert.equal(await page.evaluate(()=>Wakekeeper.state.currents.length),1);
  await page.evaluate(()=>{const W=Wakekeeper,s=W.state;s.paused=true;s.selected=s.world.worlds[0];s.reversals=1;W.drawInstruments(s,true);});
  await checkPanel('route and mirror preview');
  await page.screenshot({path:'/tmp/wakekeeper-mirror.png'});
  await page.evaluate(()=>{const W=Wakekeeper,s=W.state;for(const site of s.world.sites.filter(t=>t.coordinate)){const world=s.world.worlds.find(w=>w.id===site.worldId);W.applyDiscovery(s,site,world);if(s.choice)W.chooseAnchor(s,s.choice.anchors[0]);}s.ship.x=s.ship.y=s.ship.vx=s.ship.vy=0;s.paused=false;});
  await page.keyboard.down('e');await page.waitForTimeout(2400);await page.keyboard.up('e');
  assert.equal(await page.evaluate(()=>Wakekeeper.state.status),'won');
  const layout=await page.evaluate(()=>({overflow:document.documentElement.scrollWidth>innerWidth,canvas:document.getElementById('game').getBoundingClientRect().toJSON(),body:document.body.innerText.slice(0,400)}));
  assert.equal(layout.overflow,false);assert.deepEqual(errors,[]);
  console.log(JSON.stringify({flight,layout,errors,result:'PASS: controls, tutorial survey, anchors, coordinates, docking'},null,2));
  await browser.close();
})().catch(e=>{console.error(e);process.exit(1)});
