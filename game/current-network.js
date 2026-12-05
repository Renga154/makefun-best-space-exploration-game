(function (W) {
  'use strict';
  const distance = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);
  function getAnchor(s, id) {
    return id === 'home' ? s.world.home : s.world.worlds.find(w => w.id === id);
  }
  function currentGeometry(s, current) {
    const a = getAnchor(s, current.from), b = getAnchor(s, current.to);
    if (!a || !b) return null;
    const length = distance(a, b);
    return { a, b, dx: (b.x - a.x) / (length || 1), dy: (b.y - a.y) / (length || 1), length };
  }
  function updateCurrents(s, dt) {
    s.activeCurrent = null;
    let closest = Infinity;
    for (const current of s.currents) {
      const g = currentGeometry(s, current);
      if (!g || !g.length) continue;
      const along = (s.ship.x - g.a.x) * g.dx + (s.ship.y - g.a.y) * g.dy;
      if (along < -35 || along > g.length - 22) continue;
      const cross = (s.ship.x - g.a.x) * -g.dy + (s.ship.y - g.a.y) * g.dx;
      if (Math.abs(cross) < 76 + (s.modifiers.currentWidth || 0) && Math.abs(cross) < closest) {
        closest = Math.abs(cross);
        s.activeCurrent = current;
        s.currentVector = { x: g.dx, y: g.dy, cross };
      }
    }
  }
  function anchorsFor(s, world) {
    const range = 1100 + (s.modifiers.range || 0) + (s.nextLinkRange || 0);
    const candidates = [s.world.home].concat(s.world.worlds).filter(a => a.id !== world.id && a.known !== false && distance(world, a) <= range);
    candidates.sort((a, b) => distance(world, a) - distance(world, b));
    const result = [];
    const inward = candidates.find(a => (a.surveyed || a.id === 'home') && Math.hypot(a.x,a.y)<Math.hypot(world.x,world.y));
    if(inward)result.push(inward);
    const outward=candidates.find(a=>a.backbone&&a.x>world.x);
    if(outward)result.push(outward);
    // Dense decorative clusters must never hide the surveyed road back.
    const homeward = candidates.find(a => a.surveyed && Math.hypot(a.x,a.y) < Math.hypot(world.x,world.y));
    if (homeward && !result.includes(homeward)) result.push(homeward);
    const home = candidates.find(a => a.id === 'home');
    if (home && !result.includes(home)) result.push(home);
    for(const a of candidates)if(!result.includes(a)&&result.length<4)result.push(a);
    return result.slice(0,4);
  }
  function routePreview(s, target) {
    if (typeof target === 'string') target = getAnchor(s, target);
    if (!target) target = s.world.home;
    const leg = (distance, current) => W.flightLeg(s, distance, current);
    const direct = leg(distance(s.ship, target), false);
    const nodes = [s.ship, target];
    for (const c of s.currents) {
      for (const id of [c.from, c.to]) {
        const a = getAnchor(s, id);
        if (a && !nodes.some(n => n.id && n.id === a.id)) nodes.push(a);
      }
    }
    const links = new Set(s.currents.map(c => c.from + '>' + c.to));
    const costs = nodes.map(() => Infinity), times = nodes.map(() => Infinity), previous = nodes.map(() => -1), visited = new Set();
    costs[0] = 0; times[0] = 0;
    while (visited.size < nodes.length) {
      let at = -1;
      for (let i = 0; i < nodes.length; i++) if (!visited.has(i) && (at < 0 || costs[i] < costs[at])) at = i;
      if (at < 0 || !isFinite(costs[at]) || at === 1) break;
      visited.add(at);
      for (let next = 1; next < nodes.length; next++) {
        if (next === at || visited.has(next)) continue;
        const flow = links.has(nodes[at].id + '>' + nodes[next].id) || (at === 0 && s.activeCurrent && s.activeCurrent.to === nodes[next].id);
        const estimate = leg(distance(nodes[at], nodes[next]), flow);
        if (costs[at] + estimate.fuel < costs[next]) {
          costs[next] = costs[at] + estimate.fuel;
          times[next] = times[at] + estimate.time;
          previous[next] = at;
        }
      }
    }
    const path = []; let cursor = 1;
    while (cursor >= 0) { path.unshift(nodes[cursor]); cursor = previous[cursor]; }
    return { directFuel: direct.fuel, directTime: direct.time, fuel: costs[1], time: times[1], path };
  }
  function reverseCurrent(s, id) {
    if (!(s.reversals > 0)) return false;
    const current = s.currents.find(c => c.id === id);
    if (!current) return false;
    [current.from, current.to] = [current.to, current.from];
    s.reversals--;
    return true;
  }
  Object.assign(W, { getAnchor, currentGeometry, updateCurrents, anchorsFor, routePreview, reverseCurrent });
})(window.Wakekeeper = window.Wakekeeper || {});
