(function (W) {
  'use strict';
  // All route readouts and flight integration share these baseline units.
  W.Flight = Object.freeze({ burn: 2.4, drag: .22, cruise: 100, flow: 90, discount: .05, brakeBurn: .045 });
  W.flightLeg = function (s, distance, current) {
    const speed = (current ? W.Flight.flow : W.Flight.cruise) + (s.modifiers[current ? 'currentSpeed' : 'speed'] || 0);
    const discount = current ? Math.max(.03, W.Flight.discount - (s.modifiers.linkDiscount || 0)) : 1;
    return { fuel: distance / speed * W.Flight.burn * (s.modifiers.thrust || 1) * discount + (distance > 20 ? .15 : 0), time: distance / speed + (distance > 20 ? 2 : 0) };
  };
  W.scanDuration = function (s) { return s.scanTarget && s.scanTarget.id === 'dock' ? 2 : 3 * s.modifiers.scan; };
})(window.Wakekeeper = window.Wakekeeper || {});
