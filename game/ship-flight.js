(function (W) {
  'use strict';
  function updateShip(s, dt) {
    const p = s.ship, keys = s.keys || {};
    const pressed = (...names) => names.some(name => keys[name]);
    let x = (pressed('d', 'D', 'ArrowRight', 'KeyD') ? 1 : 0) - (pressed('a', 'A', 'ArrowLeft', 'KeyA') ? 1 : 0);
    let y = (pressed('s', 'S', 'ArrowDown', 'KeyS') ? 1 : 0) - (pressed('w', 'W', 'ArrowUp', 'KeyW') ? 1 : 0);
    const length = Math.hypot(x, y), braking = pressed(' ', 'Space', 'Spacebar');
    if (length) { x /= length; y /= length; }
    const vector=s.activeCurrent && s.currentVector;
    // Counter-thrust breaks free of a one-way wake rather than trapping the tug.
    const flow = vector && !(length && x*vector.x+y*vector.y<-.25) && vector;
    const available = s.fuel > 0;
    const thrust = available && length > 0;
    s.thrusting = thrust;
    if (thrust) {
      p.vx += x * 83 * dt; p.vy += y * 83 * dt;
      p.angle += Math.atan2(Math.sin(Math.atan2(y, x) - p.angle), Math.cos(Math.atan2(y, x) - p.angle)) * Math.min(1, dt * 9);
      if (!flow) s.fuel = Math.max(0, s.fuel - W.Flight.burn * (s.modifiers.thrust || 1) * dt);
    }
    if (flow && !braking) {
      s.fuel = Math.max(0, s.fuel - W.Flight.burn * (s.modifiers.thrust || 1) * Math.max(.03, W.Flight.discount - (s.modifiers.linkDiscount || 0)) * dt);
      const speed = W.Flight.flow + (s.modifiers.currentSpeed || 0);
      const guidance = s.modifiers.flow || 1;
      const blend = Math.min(1, dt * 1.2 * guidance);
      p.vx += (flow.x * speed - p.vx) * blend;
      p.vy += (flow.y * speed - p.vy) * blend;
      p.vx += flow.y * flow.cross * dt * .45 * guidance;
      p.vy -= flow.x * flow.cross * dt * .45 * guidance;
      if (!length) p.angle = Math.atan2(flow.y, flow.x);
    }
    if (braking) {
      const damping = Math.exp(-4.4 * (s.modifiers.brake || 1) * dt);
      p.vx *= damping; p.vy *= damping;
      if (available && Math.hypot(p.vx, p.vy) > 3) s.fuel = Math.max(0, s.fuel - W.Flight.brakeBurn * dt);
    } else if (!flow) {
      const drag = available ? W.Flight.drag : .35;
      p.vx *= Math.exp(-drag * dt); p.vy *= Math.exp(-drag * dt);
    }
    const speed = Math.hypot(p.vx, p.vy), maximum = flow ? W.Flight.flow + (s.modifiers.currentSpeed || 0) : W.Flight.cruise + (s.modifiers.speed || 0);
    if (speed > maximum) { p.vx *= maximum / speed; p.vy *= maximum / speed; }
    p.x += p.vx * dt; p.y += p.vy * dt;
  }
  W.updateShip = updateShip;
})(window.Wakekeeper = window.Wakekeeper || {});
